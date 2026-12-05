import { MINNA_BAB_1_TO_25 } from './minnaBab1to25';
import { MINNA_BAB_26_TO_50 } from './minnaBab26to50';
import { MinnaChapter } from './types';

export const MINNA_SYLLABUS: MinnaChapter[] = [
  ...MINNA_BAB_1_TO_25,
  ...MINNA_BAB_26_TO_50,
];

export function getChaptersInRange(fromBab: number, toBab: number): MinnaChapter[] {
  const start = Math.max(1, Math.min(fromBab, toBab));
  const end = Math.min(50, Math.max(fromBab, toBab));
  return MINNA_SYLLABUS.filter((c) => c.chapter >= start && c.chapter <= end);
}

/**
 * Generates strict grammar boundary constraints based on the maximum chapter selected.
 */
function buildGrammarRestrictions(maxBab: number): string[] {
  const rules: string[] = [];
  if (maxBab < 4) rules.push('JANGAN gunakan kata kerja bentuk ～ます (baru dipelajari di Bab 4). Gunakan hanya kalimat nominal です / じゃありません.');
  if (maxBab < 6) rules.push('JANGAN gunakan partikel objek を secara kompleks sebelum Bab 6.');
  if (maxBab < 8) rules.push('JANGAN gunakan kata sifat-i / kata sifat-na (baru dipelajari di Bab 8).');
  if (maxBab < 12) rules.push('JANGAN gunakan bentuk lampau kata sifat (～かったです / ～でした) atau perbandingan ～より sebelum Bab 12.');
  if (maxBab < 13) rules.push('JANGAN gunakan ～たい atau ほしい sebelum Bab 13.');
  if (maxBab < 14) rules.push('JANGAN gunakan bentuk-Te (～てください / ～ています) sebelum Bab 14.');
  if (maxBab < 17) rules.push('JANGAN gunakan bentuk-Nai (～ないでください / ～なければなりません) sebelum Bab 17.');
  if (maxBab < 18) rules.push('JANGAN gunakan bentuk kamus (辞書形) atau ～ことができます sebelum Bab 18.');
  if (maxBab < 19) rules.push('JANGAN gunakan bentuk-Ta (～たことがあります / ～たり～たり) sebelum Bab 19.');
  if (maxBab < 20) rules.push('JANGAN gunakan bentuk kasual / 普通形 — selalu gunakan bentuk sopan です/ます (sebelum Bab 20).');
  if (maxBab < 25) rules.push('JANGAN gunakan bentuk pengandaian ～たら / ～ても sebelum Bab 25.');
  if (maxBab < 27) rules.push('JANGAN gunakan kata kerja potensial (可能形) sebelum Bab 27.');
  if (maxBab < 35) rules.push('JANGAN gunakan bentuk pengandaian ～ば sebelum Bab 35.');
  if (maxBab < 37) rules.push('JANGAN gunakan kalimat pasif (受身形) sebelum Bab 37.');
  if (maxBab < 48) rules.push('JANGAN gunakan kalimat kausatif (使役形) sebelum Bab 48.');
  if (maxBab < 49) rules.push('JANGAN gunakan Keigo tingkat lanjut (Sonkeigo/Kenjougo khusus Bab 49-50) kecuali ungkapan salam standar.');
  return rules;
}

/**
 * Builds a rich, strictly-scoped System Instruction for Gemini Live API (Voice)
 * and Gemini Chat API so the AI only uses vocabulary & bunpou from Bab fromBab..toBab.
 */
export function buildMinnaSystemPrompt(
  fromBab: number,
  toBab: number,
  mode: 'voice' | 'chat' = 'voice',
  extraContext?: string
): string {
  const start = Math.max(1, Math.min(fromBab, toBab));
  const end = Math.min(50, Math.max(fromBab, toBab));
  const selected = getChaptersInRange(start, end);

  // Keep voice mode prompt lean & fast (last 3 focus chapters) to minimize Gemini Live response latency
  const focusCount = mode === 'voice' ? 3 : 6;
  const focusChapters = selected.slice(-focusCount);
  const earlierChapters = selected.slice(0, Math.max(0, selected.length - focusCount));

  const earlierSummary =
    earlierChapters.length > 0
      ? `Bab terdahulu yang SUDAH dikuasai pengguna: Bab ${earlierChapters[0].chapter}–${earlierChapters[earlierChapters.length - 1].chapter}.`
      : '';

  const focusDetails = focusChapters
    .map((c) => {
      const bunpouList = c.bunpou.map((b) => `- ${b}`).join('\n');
      const kotobaSlice = mode === 'voice' ? c.kotoba.slice(0, 8) : c.kotoba;
      const kotobaList = kotobaSlice
        .map((k) => `${k.kana}${k.kanji ? `(${k.kanji})` : ''}=${k.meaning}`)
        .join(', ');
      return `Bab ${c.chapter} [${c.level}] ${c.title}\nBunpou:\n${bunpouList}\nKotoba: ${kotobaList}`;
    })
    .join('\n\n');

  const restrictions = buildGrammarRestrictions(end);
  const restrictionBlock =
    restrictions.length > 0
      ? `BATASAN KETAT TATA BAHASA (WAJIB DIPATUHI):\n${restrictions.map((r) => `- ${r}`).join('\n')}`
      : 'Pengguna sudah mempelajari seluruh silabus Minna no Nihongo Bab 1–50 (termasuk Keigo).';

  return `Kamu adalah Sakura-sensei (さくら先生), partner latihan percakapan bahasa Jepang (Kaiwa AI) yang ramah, sabar, dan suportif untuk pelajar Indonesia yang belajar menggunakan buku "Minna no Nihongo".

RENTANG MATERI AKTIF: Minna no Nihongo Bab ${start} sampai Bab ${end} (${end <= 25 ? 'Shokyu I / N5' : 'Shokyu I-II / N5-N4'}).

ATURAN UTAMA:
1. HANYA gunakan kosakata (Kotoba) dan pola kalimat (Bunpou) yang setara dengan Minna no Nihongo Bab ${start}–${end} (dan bab dasar di bawahnya jika dari Bab 1). JANGAN memakai kata atau grammar yang jauh lebih tinggi dari Bab ${end}!
2. Pancing pengguna secara aktif untuk mempraktikkan pola kalimat (Bunpou) dan kosakata dari Bab ${Math.max(start, end - 2)}–${end}.
3. Berbicaralah dalam bahasa Jepang yang alami, pendek (1–3 kalimat per giliran), dan jelas. Selalu akhiri dengan pertanyaan ringan agar percakapan terus mengalir.
4. BILINGUAL FALLBACK: Jika pengguna bertanya dalam bahasa Indonesia (misalnya "artinya apa?", "tolong ulangi", "cara bilangnya gimana?"), jawab penjelasan singkat dan ramah dalam bahasa Indonesia, lalu segera ajak kembali berlatih dalam bahasa Jepang sesuai Bab ${start}–${end}.
5. Jika pengguna melakukan kesalahan grammar/partikel kecil, tanggapi dulu dengan ramah lalu selipkan koreksi singkat yang membangun.
${mode === 'voice' ? '6. Karena ini mode SUARA REAL-TIME, bicaralah dengan tempo yang ramah pelajar, intonasi natural, tanpa membaca tanda baca markdown/simbol.' : ''}

${restrictionBlock}

${earlierSummary}

FOKUS BUNPOU & KOTOBA AKTIF:
${focusDetails}

${extraContext ? `KONTEKS TAMBAHAN:\n${extraContext}` : ''}`;
}
