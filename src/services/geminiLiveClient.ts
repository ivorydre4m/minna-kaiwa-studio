import { EndSensitivity, GoogleGenAI, Modality } from '@google/genai';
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

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    parts.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
  }
  return btoa(parts.join(''));
}

function downsampleToPcm16Buffer(
  buffer: Float32Array,
  sourceRate: number,
  targetRate: number
): ArrayBuffer {
  const ratio = sourceRate > targetRate ? sourceRate / targetRate : 1;
  const outLen = Math.floor(buffer.length / ratio);
  const pcm16 = new Int16Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const srcIdx = Math.min(Math.floor(i * ratio), buffer.length - 1);
    const s = Math.max(-1, Math.min(1, buffer[srcIdx]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return pcm16.buffer;
}

function pcm16Base64ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const samples = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    samples[i] = int16[i] / 32768;
  }
  return samples;
}

// 160ms jitter buffer at turn start comfortably absorbs network jitter (0 underruns / 0 choppiness)
const JITTER_BUFFER_SEC = 0.16;
const VOLUME_THROTTLE_MS = 100;

export class GeminiLiveVoiceClient {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private session: any = null;
  private micStream: MediaStream | null = null;
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private fallbackProcessor: ScriptProcessorNode | null = null;
  private silentGain: GainNode | null = null;
  private activeSources = new Set<AudioBufferSourceNode>();
  private nextPlayTime = 0;
  private muted = false;
  private pushToTalkMode = false;
  private userTalking = false;
  private sentAudioInTurn = false;
  private pttTailTimer: number | null = null;
  private active = false;
  private setupCompleted = false;
  private pendingInitialPrompt: string | null = null;
  private currentModel = 'gemini-3.1-flash-live-preview';
  private chunksReceived = 0;
  private lastVolumeEmit = 0;
  private isPlayingAudio = false;

  async connect(options: {
    apiKey?: string;
    systemInstruction: string;
    voiceName?: string;
    model?: string;
    initialPrompt?: string;
    pushToTalk?: boolean;
    callbacks: GeminiLiveCallbacks;
  }): Promise<void> {
    const {
      apiKey = '',
      systemInstruction,
      voiceName = 'Aoede',
      callbacks,
      initialPrompt,
      pushToTalk = false,
    } = options;
    const VALID_LIVE_MODELS = [
      'gemini-3.1-flash-live-preview',
      'gemini-2.5-flash-native-audio-latest',
      'gemini-3.8-live',
      'gemini-4-live',
    ];
    const model =
      options.model && VALID_LIVE_MODELS.includes(options.model)
        ? options.model
        : 'gemini-3.1-flash-live-preview';
    this.currentModel = model;
    this.pendingInitialPrompt = initialPrompt || null;
    this.pushToTalkMode = pushToTalk;
    this.userTalking = false;
    // In Push-to-Talk mode, start muted so audio only flows while user holds/activates mic!
    this.muted = pushToTalk;

    // Unlock AudioContext immediately inside user gesture
    try {
      this.outputCtx = new AudioContext({ sampleRate: 24000, latencyHint: 'interactive' });
      if (this.outputCtx.state === 'suspended') {
        await this.outputCtx.resume();
      }
      this.nextPlayTime = this.outputCtx.currentTime;
    } catch {
      this.outputCtx = new AudioContext();
    }

    this.chunksReceived = 0;
    this.isPlayingAudio = false;
    this.setupCompleted = false;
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

    callbacks.onStatusChange('connecting', 'Menyiapkan koneksi suara real-time...');

    try {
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
      const supportsThinkingBudget =
        model.includes('2.5') || model.includes('3.1');

      this.session = await ai.live.connect({
        model,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction,
          ...(supportsThinkingBudget ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          realtimeInputConfig: {
            automaticActivityDetection: pushToTalk
              ? { disabled: true }
              : {
                  endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_HIGH,
                  silenceDurationMs: 400,
                },
          },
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
            callbacks.onStatusChange('connecting', 'Menyiapkan konfigurasi audio...');
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onmessage: (msg: any) => {
            if (!this.active) return;

            // Wait for server setupComplete BEFORE streaming mic audio or sending initial prompt!
            if (msg?.setupComplete && !this.setupCompleted) {
              this.setupCompleted = true;
              callbacks.onStatusChange(
                'connected',
                this.pushToTalkMode
                  ? 'Tersambung (Push-to-Talk) — Tahan tombol atau Spasi saat bicara'
                  : 'Tersambung — Silakan bicara'
              );
              this.startMicCapture(callbacks).catch(() => {});
              this.flushInitialPrompt();
              return;
            }

            const serverContent = msg?.serverContent;
            if (!serverContent) return;

            if (serverContent.interrupted) {
              this.stopScheduledAudio();
              if (this.isPlayingAudio) {
                this.isPlayingAudio = false;
                callbacks.onAudioStats?.({ chunksReceived: this.chunksReceived, isPlaying: false });
              }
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

      this.flushInitialPrompt();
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

  private flushInitialPrompt(): void {
    if (!this.active || !this.setupCompleted || !this.session || !this.pendingInitialPrompt) return;
    const text = this.pendingInitialPrompt;
    this.pendingInitialPrompt = null;
    try {
      if (this.currentModel.includes('2.5')) {
        this.session.sendClientContent({
          turns: [{ role: 'user', parts: [{ text }] }],
          turnComplete: true,
        });
      } else {
        // Plain text input works cleanly even when automaticActivityDetection is disabled;
        // wrapping text inside activityStart/activityEnd triggers 1007 Precondition check failed.
        this.session.sendRealtimeInput({ text });
      }
    } catch {
      // ignore
    }
  }

  /**
   * Push-to-Talk: Opens the mic and sends explicit activityStart so the AI
   * listens patiently without ever interrupting mid-sentence.
   */
  beginUserTurn(): void {
    if (!this.active || !this.setupCompleted || !this.session || !this.pushToTalkMode) return;
    if (this.pttTailTimer !== null) {
      window.clearTimeout(this.pttTailTimer);
      this.pttTailTimer = null;
    }
    if (this.userTalking) return;

    // Stop any residual AI playback immediately so user can speak cleanly
    this.stopScheduledAudio();
    this.isPlayingAudio = false;
    this.userTalking = true;
    this.sentAudioInTurn = false;
    this.muted = false;

    try {
      this.session.sendRealtimeInput({ activityStart: {} });
    } catch {
      // ignore transient errors
    }
  }

  /**
   * Push-to-Talk: Keeps a brief 180ms tail buffer so the final syllable is never clipped,
   * then mutes mic and sends explicit activityEnd so the AI replies right away.
   */
  endUserTurn(): void {
    if (!this.active || !this.setupCompleted || !this.session || !this.pushToTalkMode) return;
    if (!this.userTalking) return;

    if (this.pttTailTimer !== null) {
      window.clearTimeout(this.pttTailTimer);
    }

    this.pttTailTimer = window.setTimeout(() => {
      this.pttTailTimer = null;
      if (!this.active || !this.session || !this.userTalking) return;

      // Guard against accidental ultra-short taps before any PCM chunk was transmitted
      if (!this.sentAudioInTurn) {
        const silentPcm = new ArrayBuffer(3200); // 100ms silent 16kHz PCM16
        try {
          this.session.sendRealtimeInput({
            audio: {
              data: arrayBufferToBase64(silentPcm),
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } catch {
          // ignore
        }
      }

      this.muted = true;
      this.userTalking = false;
      this.sentAudioInTurn = false;
      try {
        this.session.sendRealtimeInput({ activityEnd: {} });
      } catch {
        // ignore
      }
    }, 180);
  }

  private emitThrottledVolume(
    level: number,
    source: 'mic' | 'ai',
    callbacks: GeminiLiveCallbacks
  ): void {
    const now = performance.now();
    if (now - this.lastVolumeEmit < VOLUME_THROTTLE_MS) return;
    this.lastVolumeEmit = now;
    callbacks.onVolumeChange?.(level, source);
  }

  private sendPcmChunk(pcmBuffer: ArrayBuffer): void {
    if (!this.active || !this.setupCompleted || !this.session || this.muted) return;
    const base64 = arrayBufferToBase64(pcmBuffer);
    try {
      this.session.sendRealtimeInput({
        audio: {
          data: base64,
          mimeType: 'audio/pcm;rate=16000',
        },
      });
      this.sentAudioInTurn = true;
    } catch {
      // ignore transient errors when closing
    }
  }

  private async startMicCapture(callbacks: GeminiLiveCallbacks): Promise<void> {
    if (!this.micStream) return;
    this.inputCtx = new AudioContext({ latencyHint: 'interactive' });
    if (this.inputCtx.state === 'suspended') {
      await this.inputCtx.resume().catch(() => {});
    }

    const source = this.inputCtx.createMediaStreamSource(this.micStream);
    this.silentGain = this.inputCtx.createGain();
    this.silentGain.gain.value = 0;

    // Prefer dedicated off-main-thread AudioWorklet to eliminate stutter & reduce latency
    if (this.inputCtx.audioWorklet) {
      try {
        await this.inputCtx.audioWorklet.addModule('/audio-worklet-processor.js');
        if (!this.active || !this.inputCtx) return;

        this.workletNode = new AudioWorkletNode(this.inputCtx, 'pcm16-downsample-processor', {
          processorOptions: { targetRate: 16000 },
        });

        this.workletNode.port.onmessage = (e) => {
          if (!this.active || this.muted) return;
          const { pcm16, rms } = e.data as { pcm16: ArrayBuffer; rms: number };
          this.emitThrottledVolume(Math.min(1, rms * 6), 'mic', callbacks);
          this.sendPcmChunk(pcm16);
        };

        source.connect(this.workletNode);
        this.workletNode.connect(this.silentGain);
        this.silentGain.connect(this.inputCtx.destination);
        return;
      } catch {
        // Fall through to ScriptProcessor fallback
      }
    }

    // Fallback: ScriptProcessorNode with smaller 2048 buffer
    const nativeRate = this.inputCtx.sampleRate;
    this.fallbackProcessor = this.inputCtx.createScriptProcessor(2048, 1, 1);
    this.fallbackProcessor.onaudioprocess = (event) => {
      if (!this.active || !this.session || this.muted) return;
      const inputData = event.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let i = 0; i < inputData.length; i += 4) {
        sum += inputData[i] * inputData[i];
      }
      const rms = Math.sqrt(sum / (inputData.length / 4));
      this.emitThrottledVolume(Math.min(1, rms * 6), 'mic', callbacks);
      const pcmBuf = downsampleToPcm16Buffer(inputData, nativeRate, 16000);
      this.sendPcmChunk(pcmBuf);
    };

    source.connect(this.fallbackProcessor);
    this.fallbackProcessor.connect(this.silentGain);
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
    const step = Math.max(1, Math.floor(samples.length / 128));
    let count = 0;
    for (let i = 0; i < samples.length; i += step) {
      sum += samples[i] * samples[i];
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sum / count) : 0;
    this.emitThrottledVolume(Math.min(1, rms * 4.5), 'ai', callbacks);

    const source = this.outputCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.outputCtx.destination);

    this.chunksReceived += 1;
    this.activeSources.add(source);

    // Only notify UI when playback transitions or every 8 chunks (prevents React re-render stutter!)
    if (!this.isPlayingAudio || this.chunksReceived % 8 === 0) {
      this.isPlayingAudio = true;
      callbacks.onAudioStats?.({ chunksReceived: this.chunksReceived, isPlaying: true });
    }

    source.onended = () => {
      this.activeSources.delete(source);
      if (this.activeSources.size === 0) {
        this.isPlayingAudio = false;
        callbacks.onAudioStats?.({ chunksReceived: this.chunksReceived, isPlaying: false });
        callbacks.onVolumeChange?.(0, 'ai');
      }
    };

    const now = this.outputCtx.currentTime;
    // Apply 120ms jitter buffer ONLY when starting a fresh playback burst; queue subsequent chunks seamlessly back-to-back!
    const startAt = this.nextPlayTime <= now + 0.005 ? now + JITTER_BUFFER_SEC : this.nextPlayTime;
    source.start(startAt);
    this.nextPlayTime = startAt + audioBuffer.duration;
  }

  private stopScheduledAudio(): void {
    for (const src of this.activeSources) {
      try {
        src.stop();
      } catch {
        // ignore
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
    this.setupCompleted = false;
    this.isPlayingAudio = false;
    this.userTalking = false;
    if (this.pttTailTimer !== null) {
      window.clearTimeout(this.pttTailTimer);
      this.pttTailTimer = null;
    }
    this.stopScheduledAudio();
    if (this.workletNode) {
      this.workletNode.port.onmessage = null;
      this.workletNode.disconnect();
      this.workletNode = null;
    }
    if (this.fallbackProcessor) {
      this.fallbackProcessor.disconnect();
      this.fallbackProcessor = null;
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
