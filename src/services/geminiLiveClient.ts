import { GoogleGenAI, Modality } from '@google/genai';
import { requestLiveToken } from './api';

export type LiveConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'error'
  | 'disconnected';

export interface LiveTranscriptEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface GeminiLiveCallbacks {
  onStatusChange: (status: LiveConnectionStatus, detail?: string) => void;
  onTranscript: (role: 'user' | 'assistant', chunk: string, isTurnComplete?: boolean) => void;
  onVolumeChange?: (level: number, source: 'mic' | 'ai') => void;
  onAudioStats?: (stats: { chunksReceived: number; isPlaying: boolean }) => void;
  onError: (message: string) => void;
}

/**
 * Downsamples Float32 PCM audio from sourceSampleRate to targetSampleRate (16kHz)
 * so Windows/macOS microphones with 44.1kHz or 48kHz native rates work cleanly with Gemini Live API.
 */
function downsampleBuffer(
  buffer: Float32Array,
  sourceRate: number,
  targetRate: number
): Float32Array {
  if (sourceRate === targetRate || sourceRate < targetRate) {
    return buffer;
  }
  const ratio = sourceRate / targetRate;
  const newLength = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

function float32ToPcm16Base64(float32Array: Float32Array): string {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function pcm16Base64ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const samples = new Float32Array(bytes.byteLength / 2);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = view.getInt16(i * 2, true) / 32768;
  }
  return samples;
}

export class GeminiLiveVoiceClient {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private session: any = null;
  private micStream: MediaStream | null = null;
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private silentGain: GainNode | null = null;
  private activeSources = new Set<AudioBufferSourceNode>();
  private nextPlayTime = 0;
  private muted = false;
  private active = false;
  private chunksReceived = 0;

  async connect(options: {
    apiKey?: string;
    systemInstruction: string;
    voiceName?: string;
    model?: string;
    initialPrompt?: string;
    callbacks: GeminiLiveCallbacks;
  }): Promise<void> {
    const { apiKey = '', systemInstruction, voiceName = 'Aoede', callbacks, initialPrompt } = options;
    const model = options.model || 'gemini-2.5-flash-native-audio-latest';

    // Create & unlock AudioContext IMMEDIATELY inside user gesture before any await
    // so browser autoplay policies never block AI voice playback!
    try {
      this.outputCtx = new AudioContext({ sampleRate: 24000 });
      if (this.outputCtx.state === 'suspended') {
        await this.outputCtx.resume();
      }
      this.nextPlayTime = this.outputCtx.currentTime;
    } catch {
      this.outputCtx = new AudioContext();
    }

    this.chunksReceived = 0;
    callbacks.onStatusChange('connecting', 'Meminta izin mikrofon...');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(
          'Mikrofon tidak terdeteksi oleh browser. Pastikan mikrofon terpasang dan halaman diakses via localhost atau HTTPS.'
        );
      }

      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? `Mikrofon belum siap: ${err.message}`
          : 'Mikrofon/headset belum terdeteksi atau izin ditolak browser.';
      callbacks.onError(msg);
      callbacks.onStatusChange('error');
      this.cleanup();
      return;
    }

    callbacks.onStatusChange('connecting', 'Menyiapkan token aman & menyambung...');

    try {
      // Use direct key if user entered one in Settings; otherwise mint a secure Ephemeral Token from server
      let ai: GoogleGenAI;
      if (apiKey.trim()) {
        ai = new GoogleGenAI({ apiKey: apiKey.trim() });
      } else {
        const { token } = await requestLiveToken();
        ai = new GoogleGenAI({
          apiKey: token,
          httpOptions: { apiVersion: 'v1alpha' },
        });
      }
      this.active = true;

      this.session = await ai.live.connect({
        model,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction,
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            if (!this.active) return;
            callbacks.onStatusChange('connected', 'Tersambung — Silakan bicara');
            this.startMicCapture(callbacks);
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onmessage: (msg: any) => {
            if (!this.active) return;
            const serverContent = msg?.serverContent;
            if (!serverContent) return;

            if (serverContent.interrupted) {
              this.stopScheduledAudio();
              callbacks.onAudioStats?.({ chunksReceived: this.chunksReceived, isPlaying: false });
            }

            if (serverContent.inputTranscription?.text) {
              callbacks.onTranscript('user', serverContent.inputTranscription.text, false);
            }

            if (serverContent.outputTranscription?.text) {
              callbacks.onTranscript('assistant', serverContent.outputTranscription.text, false);
            }

            const parts = serverContent.modelTurn?.parts || [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                this.enqueueAudio(part.inlineData.data, callbacks);
              }
            }

            if (serverContent.turnComplete) {
              callbacks.onTranscript('assistant', '', true);
            }
          },
          onerror: (e: unknown) => {
            const detail = e instanceof Error ? e.message : 'Koneksi Gemini Live terputus.';
            callbacks.onError(detail);
            callbacks.onStatusChange('error');
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onclose: (e: any) => {
            if (this.active) {
              const reason = e?.reason ? ` (${e.reason})` : '';
              callbacks.onStatusChange('disconnected', `Sesi suara berakhir${reason}`);
              this.cleanup();
            }
          },
        },
      });

      if (initialPrompt && this.session) {
        this.session.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: initialPrompt }] }],
          turnComplete: true,
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? `Gagal menyambung Gemini Live API: ${err.message}`
          : 'Gagal menyambung ke Gemini Live API.';
      callbacks.onError(msg);
      callbacks.onStatusChange('error');
      this.cleanup();
    }
  }

  private startMicCapture(callbacks: GeminiLiveCallbacks): void {
    if (!this.micStream) return;
    this.inputCtx = new AudioContext();
    if (this.inputCtx.state === 'suspended') {
      this.inputCtx.resume().catch(() => {});
    }

    const source = this.inputCtx.createMediaStreamSource(this.micStream);
    this.processor = this.inputCtx.createScriptProcessor(4096, 1, 1);

    // Route through a muted GainNode so ScriptProcessor fires without echoing mic to speakers!
    this.silentGain = this.inputCtx.createGain();
    this.silentGain.gain.value = 0;

    const nativeRate = this.inputCtx.sampleRate;

    this.processor.onaudioprocess = (event) => {
      if (!this.active || !this.session || this.muted) return;
      const inputData = event.inputBuffer.getChannelData(0);

      let sum = 0;
      for (let i = 0; i < inputData.length; i++) {
        sum += inputData[i] * inputData[i];
      }
      const rms = Math.sqrt(sum / inputData.length);
      callbacks.onVolumeChange?.(Math.min(1, rms * 6), 'mic');

      const pcm16k = downsampleBuffer(inputData, nativeRate, 16000);
      const base64 = float32ToPcm16Base64(pcm16k);
      try {
        this.session.sendRealtimeInput({
          audio: {
            data: base64,
            mimeType: 'audio/pcm;rate=16000',
          },
        });
      } catch {
        // Ignore transient send errors when closing
      }
    };

    source.connect(this.processor);
    this.processor.connect(this.silentGain);
    this.silentGain.connect(this.inputCtx.destination);
  }

  private enqueueAudio(base64Pcm: string, callbacks: GeminiLiveCallbacks): void {
    if (!this.outputCtx) return;
    if (this.outputCtx.state === 'suspended') {
      this.outputCtx.resume().catch(() => {});
    }

    const samples = pcm16Base64ToFloat32(base64Pcm);
    const audioBuffer = this.outputCtx.createBuffer(1, samples.length, 24000);
    audioBuffer.getChannelData(0).set(samples);

    let sum = 0;
    const step = Math.max(1, Math.floor(samples.length / 256));
    let count = 0;
    for (let i = 0; i < samples.length; i += step) {
      sum += samples[i] * samples[i];
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sum / count) : 0;
    callbacks.onVolumeChange?.(Math.min(1, rms * 4.5), 'ai');

    const source = this.outputCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.outputCtx.destination);

    this.chunksReceived += 1;
    this.activeSources.add(source);
    callbacks.onAudioStats?.({ chunksReceived: this.chunksReceived, isPlaying: true });

    source.onended = () => {
      this.activeSources.delete(source);
      if (this.activeSources.size === 0) {
        callbacks.onAudioStats?.({ chunksReceived: this.chunksReceived, isPlaying: false });
        callbacks.onVolumeChange?.(0, 'ai');
      }
    };

    const now = this.outputCtx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextPlayTime);
    source.start(startAt);
    this.nextPlayTime = startAt + audioBuffer.duration;
  }

  private stopScheduledAudio(): void {
    for (const src of this.activeSources) {
      try {
        src.stop();
      } catch {
        // ignore already stopped
      }
    }
    this.activeSources.clear();
    if (this.outputCtx) {
      this.nextPlayTime = this.outputCtx.currentTime;
    }
  }

  sendTextMessage(text: string): void {
    if (!this.session || !this.active) return;
    this.session.sendClientContent({
      turns: [{ role: 'user', parts: [{ text }] }],
      turnComplete: true,
    });
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  disconnect(): void {
    this.active = false;
    try {
      this.session?.close();
    } catch {
      // ignore
    }
    this.cleanup();
  }

  private cleanup(): void {
    this.active = false;
    this.stopScheduledAudio();
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }
    if (this.silentGain) {
      this.silentGain.disconnect();
      this.silentGain = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    if (this.inputCtx) {
      this.inputCtx.close().catch(() => {});
      this.inputCtx = null;
    }
    if (this.outputCtx) {
      this.outputCtx.close().catch(() => {});
      this.outputCtx = null;
    }
    this.session = null;
  }
}
