import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI, Modality, Type } from '@google/genai';

if (process.env.VERCEL !== '1') {
  dotenv.config({ override: true });
}

export const app = express();
const ttsCache = new Map<string, { mimeType: string; buffer: Buffer }>();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function readEnvKey(): string {
  if (process.env.VERCEL !== '1') {
    dotenv.config({ override: true });
  }
  const key = process.env.GEMINI_API_KEY?.trim() || '';
  return key === 'your_gemini_api_key_here' ? '' : key;
}

function resolveApiKey(bodyKey?: string): string {
  const key = (bodyKey && bodyKey.trim()) || readEnvKey();
  if (!key) {
    throw new Error(
      'Gemini API Key belum diatur. Silakan isi GEMINI_API_KEY di Environment Variables Vercel / file .env, atau masukkan lewat menu Pengaturan.'
    );
  }
  return key;
}

function wrapPcmL16ToWav(pcmBuffer: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

const TTS_FALLBACK_MODELS = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
];

app.get('/api/health', (_req, res) => {
  const hasServerKey = Boolean(readEnvKey());
  res.json({ ok: true, hasServerKey });
});

/**
 * Mints a short-lived, single-use Ephemeral Auth Token for Gemini Live API
 * so the real GEMINI_API_KEY never leaves the server in production (Vercel).
 */
app.post('/api/live-token', async (req, res) => {
  try {
    const { apiKey } = (req.body || {}) as { apiKey?: string };
    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: { apiVersion: 'v1alpha' },
    });

    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        httpOptions: { apiVersion: 'v1alpha' },
      },
    });

    if (!token?.name) {
      throw new Error('Gagal membuat Ephemeral Token untuk Gemini Live.');
    }

    res.json({ token: token.name, isEphemeral: true });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Gagal membuat token sesi suara real-time.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, systemInstruction, apiKey, model } = req.body as {
      messages: { role: 'user' | 'assistant'; text: string }[];
      systemInstruction: string;
      apiKey?: string;
      model?: string;
    };

    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({ apiKey: key });

    const contents = (messages || []).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    }));

    const selectedModel = model || 'gemini-3.5-flash';
    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config: {
        ...(selectedModel.includes('lite') ? {} : { thinkingConfig: { thinkingBudget: 0 } }),
        systemInstruction: `${systemInstruction}

PENTING: Balas dalam format JSON yang valid sesuai skema.
- "japanese": Balasan percakapan dalam bahasa Jepang alami (boleh disertai penjelasan Indonesia singkat hanya jika pengguna bertanya dalam bahasa Indonesia).
- "romaji": Transliterasi romaji dari balasan bahasa Jepang.
- "indonesian": Terjemahan bahasa Indonesia yang natural.
- "correction": Jika ada kesalahan grammar/partikel pada pesan terakhir pengguna, berikan koreksi ramah dalam bahasa Indonesia (kosongkan string "" jika sudah bagus).
- "vocabulary": Ekstrak 2–4 kosakata atau frasa penting dari percakapan ini (word, reading hiragana/romaji, meaning bahasa Indonesia).`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            japanese: { type: Type.STRING },
            romaji: { type: Type.STRING },
            indonesian: { type: Type.STRING },
            correction: { type: Type.STRING },
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  reading: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                },
                required: ['word', 'reading', 'meaning'],
              },
            },
          },
          required: ['japanese', 'romaji', 'indonesian', 'correction', 'vocabulary'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan pada server AI.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/translate', async (req, res) => {
  try {
    const { text, maxBab, apiKey } = req.body as {
      text: string;
      maxBab?: number;
      apiKey?: string;
    };

    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({ apiKey: key });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Terjemahkan kalimat bahasa Indonesia berikut ke bahasa Jepang yang natural dan sopan${
        maxBab ? ` (sebisa mungkin sesuai level Minna no Nihongo sampai Bab ${maxBab})` : ''
      }:\n"${text}"`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            japanese: { type: Type.STRING },
            romaji: { type: Type.STRING },
            note: { type: Type.STRING },
          },
          required: ['japanese', 'romaji', 'note'],
        },
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal menerjemahkan.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/extract-vocab', async (req, res) => {
  try {
    const { transcript, apiKey } = req.body as {
      transcript: string;
      apiKey?: string;
    };
    if (!transcript || transcript.trim().length < 4) {
      res.json({ vocabulary: [] });
      return;
    }

    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({ apiKey: key });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Ekstrak maksimal 6 kosakata/frasa bahasa Jepang paling penting dari transkrip percakapan berikut untuk dipelajari pengguna Indonesia:\n\n${transcript}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  reading: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                },
                required: ['word', 'reading', 'meaning'],
              },
            },
          },
          required: ['vocabulary'],
        },
      },
    });

    res.json(JSON.parse(response.text || '{"vocabulary":[]}'));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal mengekstrak kosakata.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/evaluate-mensetsu', async (req, res) => {
  try {
    const { transcript, questionsAsked, apiKey, model } = req.body as {
      transcript: string;
      questionsAsked: string[];
      apiKey?: string;
      model?: string;
    };

    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({ apiKey: key });

    const evalModel = model || 'gemini-3.5-flash';
    const response = await ai.models.generateContent({
      model: evalModel,
      contents: `Kamu adalah penguji wawancara kerja Jepang (Mensetsu-kan) senior yang mengevaluasi latihan wawancara kandidat Indonesia.

Daftar pertanyaan yang disiapkan:
${questionsAsked.map((q, i) => `${i + 1}. ${q}`).join('\n')}

Transkrip sesi wawancara:
${transcript}

Berikan evaluasi jujur, membangun, dan detail dalam bahasa Indonesia (dengan contoh frasa perbaikan dalam bahasa Jepang).
PENTING: overallScore, politenessScore, dan clarityScore WAJIB berupa angka bulat dalam skala 0 sampai 100 (misalnya 78, 85, 90 — BUKAN skala 1–10).`,
      config: {
        ...(evalModel.includes('lite') ? {} : { thinkingConfig: { thinkingBudget: 0 } }),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.NUMBER },
            politenessScore: { type: Type.NUMBER },
            clarityScore: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedPhrases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  japanese: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                },
                required: ['japanese', 'meaning'],
              },
            },
          },
          required: [
            'overallScore',
            'politenessScore',
            'clarityScore',
            'summary',
            'strengths',
            'improvements',
            'recommendedPhrases',
          ],
        },
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal mengevaluasi wawancara.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/tts', async (req, res) => {
  try {
    const { text, voiceName, apiKey } = req.body as {
      text: string;
      voiceName?: string;
      apiKey?: string;
    };

    if (!text || !text.trim()) {
      res.status(400).json({ error: 'Teks kosong.' });
      return;
    }

    const cleanText = text.trim();
    const voice = voiceName || 'Aoede';
    const cacheKey = `${voice}::${cleanText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', cached.mimeType);
      res.send(cached.buffer);
      return;
    }

    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({ apiKey: key });

    let lastError: unknown = null;
    for (const ttsModel of TTS_FALLBACK_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: ttsModel,
          contents: cleanText,
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voice,
                },
              },
            },
          },
        });

        const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (!inlineData?.data) {
          throw new Error(`Model ${ttsModel} tidak mengembalikan audio.`);
        }

        const rawBuffer = Buffer.from(inlineData.data, 'base64');
        const rawMime = (inlineData.mimeType || 'audio/wav').toLowerCase();

        let buffer: Buffer = rawBuffer;
        let mimeType = 'audio/wav';
        if (rawMime.includes('l16') || rawMime.includes('pcm')) {
          const rateMatch = rawMime.match(/rate=(\d+)/);
          const rate = rateMatch ? Number(rateMatch[1]) : 24000;
          buffer = wrapPcmL16ToWav(rawBuffer, rate, 1);
        } else if (rawMime.startsWith('audio/')) {
          mimeType = rawMime;
        }

        if (ttsCache.size > 80) {
          const firstKey = ttsCache.keys().next().value;
          if (firstKey) ttsCache.delete(firstKey);
        }
        ttsCache.set(cacheKey, { mimeType, buffer });

        res.setHeader('Content-Type', mimeType);
        res.setHeader('X-TTS-Model', ttsModel);
        res.send(buffer);
        return;
      } catch (err) {
        lastError = err;
      }
    }

    const message =
      lastError instanceof Error ? lastError.message : 'Semua model TTS sedang mencapai batas kuota.';
    res.status(500).json({ error: message });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal menghasilkan audio TTS.';
    res.status(500).json({ error: message });
  }
});

export default app;
