import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI, Modality, Type } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

if (process.env.VERCEL !== '1') {
  dotenv.config({ override: true });
}

export const app = express();
const ttsCache = new Map<string, { mimeType: string; buffer: Buffer }>();
const storyTtsCache = new Map<
  string,
  {
    audioBase64: string;
    mimeType: string;
    provider: string;
    wordTimings: { offsetMs: number; durationMs: number; text: string }[];
  }
>();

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

const FURIGANA_RULE =
  'ATURAN FURIGANA WAJIB: Setiap huruf/kata Kanji dalam teks bahasa Jepang WAJIB diberi bacaan hiragana di dalam tanda kurung tepat setelah kanjinya, contoh: 日本語(にほんご)を勉強(べんきょう)します。毎日(まいにち)会社(かいしゃ)へ行(い)きます。 Jangan beri kurung pada hiragana/katakana.';

function stripFuriganaServer(text: string): string {
  return text.replace(/([0-9０-９]*[\u4E00-\u9FFF\u3400-\u4DBF々ヶ]+)[(（]([ぁ-んァ-ンー]+)[)）]/g, '$1');
}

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
${FURIGANA_RULE}
- "japanese": Balasan percakapan dalam bahasa Jepang alami dengan furigana pada setiap kanji (boleh disertai penjelasan Indonesia singkat hanya jika pengguna bertanya dalam bahasa Indonesia).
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
      }:\n"${text}"\n\n${FURIGANA_RULE}`,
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
${FURIGANA_RULE}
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

app.post('/api/evaluate-kaiwa', async (req, res) => {
  try {
    const { transcript, fromBab, toBab, bunpouFocus, apiKey, model } = req.body as {
      transcript: string;
      fromBab: number;
      toBab: number;
      bunpouFocus?: string[];
      apiKey?: string;
      model?: string;
    };

    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({ apiKey: key });

    const evalModel = model || 'gemini-3.5-flash';
    const response = await ai.models.generateContent({
      model: evalModel,
      contents: `Kamu adalah guru bahasa Jepang (Sakura-sensei) yang mengevaluasi hasil latihan percakapan suara (Voice Kaiwa) pelajar Indonesia.

Rentang target materi: Minna no Nihongo Bab ${fromBab} sampai Bab ${toBab}.
${bunpouFocus?.length ? `Target bunpou bab aktif:\n${bunpouFocus.map((b) => `- ${b}`).join('\n')}` : ''}

Transkrip sesi suara:
${transcript}

Tugasmu:
1. Beri skor keseluruhan (overallScore), kelancaran (fluencyScore), dan ketepatan tata bahasa/bunpou Bab ${fromBab}–${toBab} (bunpouScore) — SEMUA dalam skala bilangan bulat 0 sampai 100.
2. Tulis ringkasan evaluasi ramah dan membangun dalam bahasa Indonesia (summary).
3. Sebutkan pola bunpou dari Bab ${fromBab}–${toBab} yang berhasil digunakan pengguna (bunpouUsed).
4. Berikan 1–4 koreksi/saran kalimat dari ucapan pengguna (corrections): "userSaid" (apa yang diucapkan user), "betterJapanese" (kalimat Jepang yang lebih natural/tepat dengan furigana pada setiap kanji!), dan "explanation" (penjelasan singkat dalam bahasa Indonesia).
5. Ekstrak 3–5 kosakata penting dari sesi ini (vocabulary).
${FURIGANA_RULE}`,
      config: {
        ...(evalModel.includes('lite') ? {} : { thinkingConfig: { thinkingBudget: 0 } }),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.NUMBER },
            fluencyScore: { type: Type.NUMBER },
            bunpouScore: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            bunpouUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
            corrections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  userSaid: { type: Type.STRING },
                  betterJapanese: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ['userSaid', 'betterJapanese', 'explanation'],
              },
            },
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
          required: [
            'overallScore',
            'fluencyScore',
            'bunpouScore',
            'summary',
            'bunpouUsed',
            'corrections',
            'vocabulary',
          ],
        },
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal mengevaluasi sesi Kaiwa.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/susun-kalimat', async (req, res) => {
  try {
    const {
      fromBab,
      toBab,
      count = 5,
      direction = 'id-to-jp',
      syllabusSummary,
      apiKey,
      model,
    } = req.body as {
      fromBab: number;
      toBab: number;
      count?: number;
      direction?: 'id-to-jp' | 'jp-to-id';
      syllabusSummary: string;
      apiKey?: string;
      model?: string;
    };

    const clampedCount = Math.max(3, Math.min(15, Number(count) || 5));
    const dir: 'id-to-jp' | 'jp-to-id' = direction === 'jp-to-id' ? 'jp-to-id' : 'id-to-jp';
    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({ apiKey: key });

    const directionRules =
      dir === 'id-to-jp'
        ? `ARAH KUIS: INDONESIA → JEPANG (Menyusun kalimat bahasa Jepang).
- "promptText": Kalimat soal dalam bahasa Indonesia yang jelas.
- "correctTokens": Array 4 sampai 8 potongan kata/partikel BAHASA JEPANG yang bila digabungkan berurutan membentuk "japaneseSentence".
- ${FURIGANA_RULE} Terapkan furigana ini pada setiap elemen "correctTokens" dan "japaneseSentence"! Contoh correctTokens: ["私(わたし)は", "毎朝(まいあさ)", "６時(ろくじ)", "に", "起(お)きます"].`
        : `ARAH KUIS: JEPANG → INDONESIA (Menyusun terjemahan bahasa Indonesia).
- "promptText": Kalimat soal dalam BAHASA JEPANG lengkap dengan furigana pada setiap kanji (sama dengan "japaneseSentence").
- "correctTokens": Array 4 sampai 8 potongan kata/frasa BAHASA INDONESIA yang bila digabungkan dengan spasi membentuk "indonesianSentence" yang natural. Contoh correctTokens: ["Saya", "bangun", "pada jam 6", "setiap pagi"].
- ${FURIGANA_RULE} Terapkan furigana pada "promptText" dan "japaneseSentence"!`;

    const promptBody = `Buat ${clampedCount} soal latihan "Susun Kalimat" (ala Duolingo word tiles) khusus untuk pelajar Indonesia yang belajar Minna no Nihongo Bab ${fromBab} sampai Bab ${toBab}.

Silabus & Bunpou Aktif:
${syllabusSummary}

ATURAN WAJIB:
1. HANYA gunakan kosakata & bunpou dari Bab ${fromBab}–${toBab} (jangan memakai grammar di atas Bab ${toBab}!).
2. ${directionRules}
3. Selalu sertakan "bab" (nomor bab target), "bunpouPattern" (nama pola kalimat singkat), "japaneseSentence" (kalimat Jepang lengkap ber-furigana), "indonesianSentence" (kalimat Indonesia lengkap), "romaji", dan "explanation" (penjelasan bunpou singkat dalam bahasa Indonesia).`;

    const primaryModel = model || 'gemini-3.5-flash';
    const candidateModels = Array.from(
      new Set([primaryModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash'])
    );

    let responseText = '';
    let lastErr: unknown = null;

    for (const m of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: m,
          contents: promptBody,
          config: {
            ...(m.includes('lite') ? {} : { thinkingConfig: { thinkingBudget: 0 } }),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      bab: { type: Type.NUMBER },
                      bunpouPattern: { type: Type.STRING },
                      promptText: { type: Type.STRING },
                      correctTokens: { type: Type.ARRAY, items: { type: Type.STRING } },
                      japaneseSentence: { type: Type.STRING },
                      indonesianSentence: { type: Type.STRING },
                      romaji: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                    },
                    required: [
                      'bab',
                      'bunpouPattern',
                      'promptText',
                      'correctTokens',
                      'japaneseSentence',
                      'indonesianSentence',
                      'romaji',
                      'explanation',
                    ],
                  },
                },
              },
              required: ['questions'],
            },
          },
        });
        responseText = response.text || '{"questions":[]}';
        break;
      } catch (err) {
        lastErr = err;
      }
    }

    if (!responseText) {
      throw lastErr || new Error('Gagal membuat soal susun kalimat.');
    }

    const parsed = JSON.parse(responseText);
    const questions = (parsed.questions || []).map(
      (q: Record<string, unknown>, idx: number) => ({
        ...q,
        direction: dir,
        id: `susun-${Date.now()}-${idx}`,
      })
    );
    res.json({ questions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal membuat soal susun kalimat.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/explain-grammar', async (req, res) => {
  try {
    const { query, apiKey, model } = req.body as {
      query: string;
      apiKey?: string;
      model?: string;
    };

    if (!query || !query.trim()) {
      res.status(400).json({ error: 'Pertanyaan grammar kosong.' });
      return;
    }

    const key = resolveApiKey(apiKey);
    const ai = new GoogleGenAI({ apiKey: key });

    const primaryModel = model || 'gemini-3.5-flash';
    const candidates = Array.from(
      new Set([primaryModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash'])
    );

    const prompt = `Kamu adalah guru bahasa Jepang profesional (Sakura-sensei) untuk pelajar Indonesia berbasis kurikulum Minna no Nihongo Bab 1–50.
Jelaskan secara LENGKAP, MUDAH DIPAHAMI, dan DETAIL dalam bahasa Indonesia pertanyaan berikut:
"${query.trim()}"

ATURAN:
1. Berikan "title" yang jelas, "summary" ringkas namun mendalam, "formula" (rumus sambungan), "keyPoints" (3–5 poin kunci / fungsi penggunaan / perbedaan nuansa), "examples" (3–4 contoh kalimat alami), dan "commonMistake" (kesalahan umum pelajar Indonesia yang harus dihindari).
2. ${FURIGANA_RULE} Terapkan furigana wajib pada setiap "japanese" di "examples"!`;

    let text = '';
    let lastErr: unknown = null;

    for (const m of candidates) {
      try {
        const response = await ai.models.generateContent({
          model: m,
          contents: prompt,
          config: {
            ...(m.includes('lite') ? {} : { thinkingConfig: { thinkingBudget: 0 } }),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                formula: { type: Type.STRING },
                keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                examples: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      japanese: { type: Type.STRING },
                      romaji: { type: Type.STRING },
                      indonesian: { type: Type.STRING },
                    },
                    required: ['japanese', 'romaji', 'indonesian'],
                  },
                },
                commonMistake: { type: Type.STRING },
              },
              required: ['title', 'summary', 'formula', 'keyPoints', 'examples', 'commonMistake'],
            },
          },
        });
        text = response.text || '';
        break;
      } catch (err) {
        lastErr = err;
      }
    }

    if (!text) {
      throw lastErr || new Error('Gagal menjelaskan materi grammar.');
    }

    res.json(JSON.parse(text));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal menjelaskan materi grammar.';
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

    const cleanText = stripFuriganaServer(text.trim());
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

/**
 * Natural human-like Neural TTS for Visual Story Animation Player (0 Gemini API quota!).
 * Primary: Microsoft Edge Neural Voices (id-ID-ArdiNeural / id-ID-GadisNeural / ja-JP-KeitaNeural / ja-JP-NanamiNeural)
 * with exact WordBoundary timestamps for millisecond-synced karaoke subtitles.
 * Fallback: Gemini Neural TTS if Edge TTS is unreachable.
 */
app.post('/api/story-tts', async (req, res) => {
  try {
    const {
      text,
      lang = 'id',
      gender = 'male',
      apiKey,
    } = req.body as {
      text: string;
      lang?: 'id' | 'ja';
      gender?: 'male' | 'female';
      apiKey?: string;
    };

    if (!text || !text.trim()) {
      res.status(400).json({ error: 'Teks kosong.' });
      return;
    }

    const cleanText = stripFuriganaServer(text.trim())
      .replace(/[<>]/g, ' ')
      .replace(/&/g, ' dan ')
      .replace(/\s+/g, ' ')
      .trim();

    const voiceId =
      lang === 'ja'
        ? gender === 'female'
          ? 'ja-JP-NanamiNeural'
          : 'ja-JP-KeitaNeural'
        : gender === 'female'
        ? 'id-ID-GadisNeural'
        : 'id-ID-ArdiNeural';

    const cacheKey = `${voiceId}::${cleanText}`;
    const cached = storyTtsCache.get(cacheKey);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.json(cached);
      return;
    }

    // Tier 1: Edge Neural TTS (0 Gemini quota, natural human intonation + word timestamps)
    try {
      const tts = new MsEdgeTTS({ connectionTimeoutMs: 7000, synthesisTimeoutMs: 12000 });
      try {
        await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, {
          wordBoundaryEnabled: true,
        });

        // Slight +4% conversational tempo for Indonesian mentor feel
        const prosody = lang === 'id' ? { rate: '+4%', pitch: '+1Hz' } : { rate: '+0%' };
        const { audioStream, metadataStream } = tts.toStream(cleanText, prosody);

        const audioChunks: Buffer[] = [];
        const wordTimings: { offsetMs: number; durationMs: number; text: string }[] = [];

        audioStream.on('data', (chunk: Buffer) => {
          audioChunks.push(chunk);
        });

        metadataStream?.on('data', (raw: Buffer) => {
          try {
            const parsed = JSON.parse(raw.toString()) as {
              Metadata?: {
                Type?: string;
                Data?: { Offset?: number; Duration?: number; text?: { Text?: string } };
              }[];
            };
            for (const item of parsed.Metadata || []) {
              if (item.Type === 'WordBoundary' && item.Data) {
                wordTimings.push({
                  offsetMs: Math.round((item.Data.Offset || 0) / 10000),
                  durationMs: Math.round((item.Data.Duration || 0) / 10000),
                  text: item.Data.text?.Text || '',
                });
              }
            }
          } catch {
            // ignore malformed metadata chunk
          }
        });

        await new Promise<void>((resolve, reject) => {
          audioStream.on('end', () => resolve());
          audioStream.on('error', (err) => reject(err));
        });

        const mp3Buf = Buffer.concat(audioChunks);
        if (mp3Buf.length < 200) {
          throw new Error('Audio Edge TTS terlalu pendek.');
        }

        const payload = {
          audioBase64: mp3Buf.toString('base64'),
          mimeType: 'audio/mpeg',
          provider: `edge:${voiceId}`,
          wordTimings,
        };

        if (storyTtsCache.size > 160) {
          const oldest = storyTtsCache.keys().next().value;
          if (oldest) storyTtsCache.delete(oldest);
        }
        storyTtsCache.set(cacheKey, payload);

        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.json(payload);
        return;
      } finally {
        tts.close();
      }
    } catch (edgeErr) {
      console.warn('[story-tts] Edge Neural fallback:', edgeErr instanceof Error ? edgeErr.message : edgeErr);
    }

    // Tier 2: Gemini Neural TTS Fallback (if API key available)
    const key = (apiKey && apiKey.trim()) || readEnvKey();
    if (key) {
      const ai = new GoogleGenAI({ apiKey: key });
      const gemVoice = gender === 'female' ? 'Aoede' : 'Puck';
      for (const ttsModel of TTS_FALLBACK_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: ttsModel,
            contents: cleanText,
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: gemVoice },
                },
              },
            },
          });
          const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          if (!inlineData?.data) continue;

          const rawBuffer = Buffer.from(inlineData.data, 'base64');
          const rawMime = (inlineData.mimeType || 'audio/wav').toLowerCase();
          let finalBuf: Buffer = rawBuffer;
          let mimeType = 'audio/wav';
          if (rawMime.includes('l16') || rawMime.includes('pcm')) {
            const rateMatch = rawMime.match(/rate=(\d+)/);
            const rate = rateMatch ? Number(rateMatch[1]) : 24000;
            finalBuf = wrapPcmL16ToWav(rawBuffer, rate, 1);
          } else if (rawMime.startsWith('audio/')) {
            mimeType = rawMime;
          }

          const payload = {
            audioBase64: finalBuf.toString('base64'),
            mimeType,
            provider: `gemini:${ttsModel}`,
            wordTimings: [],
          };
          storyTtsCache.set(cacheKey, payload);
          res.json(payload);
          return;
        } catch {
          // try next model
        }
      }
    }

    res.status(503).json({ error: 'Neural TTS sementara tidak tersedia, gunakan suara browser.' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal membuat narasi audio.';
    res.status(500).json({ error: message });
  }
});

export default app;
