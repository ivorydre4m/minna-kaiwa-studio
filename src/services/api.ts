import {
  AiGrammarExplanation,
  KaiwaEvaluation,
  MensetsuEvaluation,
  SusunDirection,
  SusunQuestion,
} from '../data/types';
import { stripFurigana } from '../components/FuriganaText';

export interface ChatApiResponse {
  japanese: string;
  romaji: string;
  indonesian: string;
  correction: string;
  vocabulary: { word: string; reading: string; meaning: string }[];
}

export interface TranslateApiResponse {
  japanese: string;
  romaji: string;
  note: string;
}

export async function checkServerHealth(): Promise<{ ok: boolean; hasServerKey: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, hasServerKey: false };
    return await res.json();
  } catch {
    return { ok: false, hasServerKey: false };
  }
}

export async function requestLiveToken(apiKey?: string): Promise<{
  token: string;
  isEphemeral: boolean;
}> {
  const res = await fetch('/api/live-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: apiKey || '' }),
  });
  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'Gagal mendapatkan token sesi suara real-time.');
  }
  return data;
}

export async function sendChatTurn(params: {
  messages: { role: 'user' | 'assistant'; text: string }[];
  systemInstruction: string;
  apiKey?: string;
  model?: string;
}): Promise<ChatApiResponse> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menghubungi AI.');
  return data;
}

export async function translateIndoToJap(params: {
  text: string;
  maxBab?: number;
  apiKey?: string;
}): Promise<TranslateApiResponse> {
  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menerjemahkan.');
  return data;
}

export async function extractVocabFromTranscript(params: {
  transcript: string;
  apiKey?: string;
}): Promise<{ word: string; reading: string; meaning: string }[]> {
  const res = await fetch('/api/extract-vocab', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) return [];
  return data.vocabulary || [];
}

export async function evaluateMensetsu(params: {
  transcript: string;
  questionsAsked: string[];
  apiKey?: string;
  model?: string;
}): Promise<MensetsuEvaluation> {
  const res = await fetch('/api/evaluate-mensetsu', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal mengevaluasi wawancara.');
  return data;
}

export async function evaluateKaiwa(params: {
  transcript: string;
  fromBab: number;
  toBab: number;
  bunpouFocus?: string[];
  apiKey?: string;
  model?: string;
}): Promise<KaiwaEvaluation> {
  const res = await fetch('/api/evaluate-kaiwa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal mengevaluasi sesi Kaiwa.');
  return data;
}

export async function generateSusunQuestions(params: {
  fromBab: number;
  toBab: number;
  count: number;
  direction: SusunDirection;
  syllabusSummary: string;
  apiKey?: string;
  model?: string;
}): Promise<SusunQuestion[]> {
  const res = await fetch('/api/susun-kalimat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal membuat soal susun kalimat.');
  return data.questions || [];
}

export async function explainGrammarWithAi(params: {
  query: string;
  apiKey?: string;
  model?: string;
}): Promise<AiGrammarExplanation> {
  const res = await fetch('/api/explain-grammar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal mendapatkan penjelasan AI.');
  return data;
}

let currentAudioEl: HTMLAudioElement | null = null;
const clientTtsCache = new Map<string, string>();

function fallbackWebSpeech(text: string, rate = 1.0): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const jpVoice = voices.find((v) => v.lang.startsWith('ja'));
  if (jpVoice) utterance.voice = jpVoice;
  window.speechSynthesis.speak(utterance);
}

/**
 * Plays Japanese speech.
 * When preferOffline is true (used in 0-quota rapid drills like Henkan / Kotoba / Partikel),
 * uses instant zero-quota browser Web Speech API first, falling back to /api/tts if unavailable.
 */
export async function speakJapanese(
  text: string,
  rate = 1.0,
  preferOffline = false
): Promise<void> {
  const clean = stripFurigana(text).trim();
  if (typeof window === 'undefined' || !clean) return;

  if (currentAudioEl) {
    currentAudioEl.pause();
    currentAudioEl = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  const economyMode = localStorage.getItem('minnakaiwa_tts_economy') === 'true';
  if ((preferOffline || economyMode) && 'speechSynthesis' in window) {
    fallbackWebSpeech(clean, rate);
    return;
  }

  const voiceName = localStorage.getItem('minnakaiwa_voice') || 'Aoede';
  const apiKey = localStorage.getItem('minnakaiwa_api_key') || '';
  const cacheKey = `${voiceName}::${clean}`;

  try {
    let audioUrl = clientTtsCache.get(cacheKey);
    if (!audioUrl) {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, voiceName, apiKey }),
      });
      if (!res.ok) throw new Error('TTS API fallback');
      const blob = await res.blob();
      audioUrl = URL.createObjectURL(blob);
      clientTtsCache.set(cacheKey, audioUrl);
    }

    const audio = new Audio(audioUrl);
    audio.playbackRate = Math.max(0.5, Math.min(1.5, rate));
    currentAudioEl = audio;
    await audio.play();
  } catch {
    fallbackWebSpeech(clean, rate);
  }
}

export interface StoryAudioClip {
  audioUrl: string;
  provider: string;
  wordTimings: { offsetMs: number; durationMs: number; text: string }[];
}

const storyAudioClientCache = new Map<string, Promise<StoryAudioClip | null>>();

export function fetchStoryAudio(params: {
  text: string;
  lang: 'id' | 'ja';
  gender: 'male' | 'female';
}): Promise<StoryAudioClip | null> {
  const clean = stripFurigana(params.text).trim();
  if (!clean) return Promise.resolve(null);

  const key = `${params.gender}::${params.lang}::${clean}`;
  const existing = storyAudioClientCache.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<StoryAudioClip | null> => {
    try {
      const apiKey = localStorage.getItem('minnakaiwa_api_key') || '';
      const res = await fetch('/api/story-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clean,
          lang: params.lang,
          gender: params.gender,
          apiKey,
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        provider?: string;
        wordTimings?: { offsetMs: number; durationMs: number; text: string }[];
      };
      if (!data.audioBase64) return null;

      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(blob);

      return {
        audioUrl,
        provider: data.provider || 'neural',
        wordTimings: data.wordTimings || [],
      };
    } catch {
      storyAudioClientCache.delete(key);
      return null;
    }
  })();

  if (storyAudioClientCache.size > 120) {
    const oldest = storyAudioClientCache.keys().next().value;
    if (oldest) storyAudioClientCache.delete(oldest);
  }
  storyAudioClientCache.set(key, promise);
  return promise;
}

/**
 * Plays natural Neural Japanese voice (ja-JP-NanamiNeural / ja-JP-KeitaNeural, 0 Gemini quota!)
 * via /api/story-tts, with seamless fallback to offline Web Speech API if unreachable.
 */
export async function speakJapaneseNeural(
  text: string,
  rate = 1.0,
  gender: 'male' | 'female' = 'female'
): Promise<void> {
  const clean = stripFurigana(text).trim();
  if (typeof window === 'undefined' || !clean) return;

  if (currentAudioEl) {
    currentAudioEl.pause();
    currentAudioEl = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  try {
    const clip = await fetchStoryAudio({ text: clean, lang: 'ja', gender });
    if (clip?.audioUrl) {
      const audio = new Audio(clip.audioUrl);
      audio.playbackRate = Math.max(0.55, Math.min(1.4, rate));
      currentAudioEl = audio;
      await audio.play();
      return;
    }
  } catch {
    // fallback below
  }

  fallbackWebSpeech(clean, rate);
}
