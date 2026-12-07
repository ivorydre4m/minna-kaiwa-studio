import {
  BunpouPatternDetail,
  ChapterBunpouGuide,
  GrammarExample,
  ParticleGuideItem,
} from './types';
import { SfxKind } from '../services/storySfx';
import { stripFurigana } from '../components/FuriganaText';

export type StoryAccent = 'blue' | 'green' | 'orange' | 'purple';

export interface StoryNarrationSegment {
  text: string; // Spoken text (id-ID or ja-JP)
  caption: string; // Displayed karaoke subtitle
  lang: 'id' | 'ja';
  revealBeat: number; // Reveals elements with beat <= activeBeat
  sfx?: SfxKind;
}

export interface HookTilesPayload {
  topRow: { jp: string; sub: string; accent?: StoryAccent }[];
  bottomRow?: { jp: string; sub: string; accent?: StoryAccent }[];
  questionPill: string;
  answerPill: string;
  highlightBlocks: { jp: string; sub: string; accent: StoryAccent }[];
}

export interface SpatialDiagramPayload {
  centerLabel: string;
  speakerLabel: string;
  listenerLabel: string;
  koText: string;
  soText: string;
  aText: string;
  doText: string;
}

export interface TimelineDiagramPayload {
  startLabel: string;
  startJp: string;
  endLabel: string;
  endJp: string;
  deadlineNote?: string;
  sampleJp: string;
  sampleRomaji: string;
  sampleId: string;
}

export interface CompareSpotlightPayload {
  left: {
    badge: string;
    title: string;
    accent: StoryAccent;
    points: string[];
    exampleJp: string;
    exampleId: string;
  };
  right: {
    badge: string;
    title: string;
    accent: StoryAccent;
    points: string[];
    exampleJp: string;
    exampleId: string;
  };
  trapCheck?: {
    goodJp: string;
    goodSub: string;
    badJp: string;
    badSub: string;
  };
}

export interface KoSoADoStepPayload {
  cards: { jp: string; romaji: string; meaning: string; accent: StoryAccent }[];
  trapAlert?: {
    title: string;
    goodJp: string;
    goodSub: string;
    badJp: string;
    badSub: string;
  };
  formulaPairs?: {
    accent: StoryAccent;
    leftJp: string;
    rightJp: string;
    romaji: string;
    meaning: string;
    emoji: string;
  }[];
  dialog?: {
    contextPills?: string[];
    speakerA: string;
    speakerB?: string;
    propEmoji?: string;
    qJp: string;
    qRomaji: string;
    qId: string;
    hintPill?: string;
    aJp?: string;
    aRomaji?: string;
    aId?: string;
  };
}

export interface FormulaLessonPayload {
  kicker: string;
  patternJp: string;
  meaning: string;
  formulaTokens: string[];
  explanation: string;
  example?: GrammarExample;
  secondExample?: GrammarExample;
  caution?: string;
}

export interface TeFormGroupsPayload {
  groups: {
    accent: StoryAccent;
    title: string;
    rule: string;
    examples: { from: string; to: string }[];
  }[];
  exceptionNote: string;
}

export interface SummaryMatrixPayload {
  columns: { label: string; sub?: string; accent?: StoryAccent }[];
  rows: { rowLabel: string; cells: { text: string; sub?: string; accent?: StoryAccent }[] }[];
  footerTip: string;
}

export type VisualStoryScene =
  | {
      id: string;
      stepNumber?: number;
      accent: StoryAccent;
      badgeText: string;
      kind: 'hook-tiles';
      payload: HookTilesPayload;
      segments: StoryNarrationSegment[];
    }
  | {
      id: string;
      stepNumber?: number;
      accent: StoryAccent;
      badgeText: string;
      kind: 'spatial-diagram';
      payload: SpatialDiagramPayload;
      segments: StoryNarrationSegment[];
    }
  | {
      id: string;
      stepNumber?: number;
      accent: StoryAccent;
      badgeText: string;
      kind: 'timeline-diagram';
      payload: TimelineDiagramPayload;
      segments: StoryNarrationSegment[];
    }
  | {
      id: string;
      stepNumber?: number;
      accent: StoryAccent;
      badgeText: string;
      kind: 'compare-spotlight';
      payload: CompareSpotlightPayload;
      segments: StoryNarrationSegment[];
    }
  | {
      id: string;
      stepNumber?: number;
      accent: StoryAccent;
      badgeText: string;
      kind: 'kosoado-step';
      payload: KoSoADoStepPayload;
      segments: StoryNarrationSegment[];
    }
  | {
      id: string;
      stepNumber?: number;
      accent: StoryAccent;
      badgeText: string;
      kind: 'formula-lesson';
      payload: FormulaLessonPayload;
      segments: StoryNarrationSegment[];
    }
  | {
      id: string;
      stepNumber?: number;
      accent: StoryAccent;
      badgeText: string;
      kind: 'te-form-groups';
      payload: TeFormGroupsPayload;
      segments: StoryNarrationSegment[];
    }
  | {
      id: string;
      stepNumber?: number;
      accent: StoryAccent;
      badgeText: string;
      kind: 'summary-matrix';
      payload: SummaryMatrixPayload;
      segments: StoryNarrationSegment[];
    };

export interface VisualStoryDeck {
  id: string;
  topBadge: string;
  title: string;
  subtitle: string;
  totalSteps: number;
  scenes: VisualStoryScene[];
}

const ACCENTS: StoryAccent[] = ['blue', 'green', 'orange', 'purple'];

function shortenText(text: string, maxLen = 135): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const firstSent = clean.split(/(?<=[.!?])\s+/)[0];
  if (firstSent && firstSent.length >= 30 && firstSent.length <= maxLen + 25) {
    return firstSent;
  }
  return clean.slice(0, maxLen).replace(/\s+\S*$/, '') + '...';
}

function splitFormulaToTokens(formula: string): string[] {
  const primary = formula.split('|')[0].trim();
  const raw = primary
    .split(/\s*\+\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (raw.length >= 2 && raw.length <= 6) return raw;
  return [primary];
}

// =========================================================================
// 1. ICONIC HAND-CRAFTED STORY: KO-SO-A-DO (Exact contoh.mp4 flow!)
// =========================================================================
export function buildKoSoADoStory(): VisualStoryDeck {
  return {
    id: 'featured-kosoado',
    topBadge: '👉 KO-SO-A-DO',
    title: 'Rumus Ajaib KO-SO-A-DO (Bab 2 & 3)',
    subtitle: 'これ・ここ・この・こちら dalam 4 langkah mudah',
    totalSteps: 4,
    scenes: [
      {
        id: 'ks-hook',
        accent: 'blue',
        badgeText: '✨ Pengenalan Pola',
        kind: 'hook-tiles',
        payload: {
          topRow: [
            { jp: 'これ', sub: 'kore', accent: 'blue' },
            { jp: 'それ', sub: 'sore', accent: 'green' },
            { jp: 'あれ', sub: 'are', accent: 'orange' },
            { jp: 'どれ', sub: 'dore', accent: 'purple' },
          ],
          bottomRow: [
            { jp: 'ここ', sub: 'koko', accent: 'blue' },
            { jp: 'そこ', sub: 'soko', accent: 'green' },
            { jp: 'あそこ', sub: 'asoko', accent: 'orange' },
            { jp: 'どこ', sub: 'doko', accent: 'purple' },
          ],
          questionPill: '😮 mirip semua?!',
          answerPill: '✨ polanya gampang banget',
          highlightBlocks: [
            { jp: 'こ', sub: 'ko', accent: 'blue' },
            { jp: 'そ', sub: 'so', accent: 'green' },
            { jp: 'あ', sub: 'a', accent: 'orange' },
            { jp: 'ど', sub: 'do', accent: 'purple' },
          ],
        },
        segments: [
          {
            text: 'これ、それ、あれ、どれ。',
            caption: 'KORE, SORE, ARE, DORE.',
            lang: 'ja',
            revealBeat: 0,
            sfx: 'pop',
          },
          {
            text: 'ここ、そこ、あそこ、どこ。',
            caption: 'KOKO, SOKO, ASOKO, DOKO.',
            lang: 'ja',
            revealBeat: 1,
            sfx: 'pop',
          },
          {
            text: 'Kedengarannya mirip semua kan? Tapi sebenarnya polanya gampang banget!',
            caption: 'KEDENGARANNYA MIRIP SEMUA KAN? TAPI POLANYA GAMPANG BANGET!',
            lang: 'id',
            revealBeat: 2,
            sfx: 'chime',
          },
          {
            text: 'Namanya KO-SO-A-DO.',
            caption: 'NAMANYA KO-SO-A-DO!',
            lang: 'id',
            revealBeat: 3,
            sfx: 'success',
          },
        ],
      },
      {
        id: 'ks-jarak',
        accent: 'orange',
        badgeText: '🔑 Kuncinya: JARAK',
        kind: 'spatial-diagram',
        payload: {
          centerLabel: 'Aturan Jarak Pembicara',
          speakerLabel: 'aku (yang ngomong)',
          listenerLabel: 'kamu (lawan bicara)',
          koText: 'こ dekat aku',
          soText: 'そ dekat kamu',
          aText: 'あ jauh dari dua-duanya',
          doText: '❓ ど = buat bertanya',
        },
        segments: [
          {
            text: 'Kuncinya ada di jarak antara kamu dan lawan bicara.',
            caption: 'KUNCINYA ADA DI JARAK.',
            lang: 'id',
            revealBeat: 0,
            sfx: 'whoosh',
          },
          {
            text: 'Ko artinya dekat sama yang ngomong.',
            caption: 'KO = DEKAT SAMA YANG NGOMONG.',
            lang: 'id',
            revealBeat: 1,
            sfx: 'pop',
          },
          {
            text: 'So artinya dekat sama lawan bicara.',
            caption: 'SO = DEKAT SAMA LAWAN BICARA.',
            lang: 'id',
            revealBeat: 2,
            sfx: 'pop',
          },
          {
            text: 'A artinya jauh dari dua-duanya.',
            caption: 'A = JAUH DARI DUA-DUANYA.',
            lang: 'id',
            revealBeat: 3,
            sfx: 'pop',
          },
          {
            text: 'Dan Do dipakai buat bertanya.',
            caption: 'DAN DO BUAT BERTANYA!',
            lang: 'id',
            revealBeat: 4,
            sfx: 'chime',
          },
        ],
      },
      {
        id: 'ks-step1',
        stepNumber: 1,
        accent: 'blue',
        badgeText: '📦 #1 · BENDA',
        kind: 'kosoado-step',
        payload: {
          cards: [
            { jp: 'これ', romaji: 'kore', meaning: 'ini', accent: 'blue' },
            { jp: 'それ', romaji: 'sore', meaning: 'itu', accent: 'green' },
            { jp: 'あれ', romaji: 'are', meaning: 'itu (di sana)', accent: 'orange' },
            { jp: 'どれ', romaji: 'dore', meaning: 'yang mana?', accent: 'purple' },
          ],
          dialog: {
            speakerA: 'A',
            speakerB: 'B',
            propEmoji: '✏️',
            qJp: 'これは何(なん)ですか？',
            qRomaji: 'Kore wa nan desu ka?',
            qId: 'Ini apa?',
            hintPill: '👉 pulpen dekat A → B jawab pakai それ',
            aJp: 'それはペンです。',
            aRomaji: 'Sore wa pen desu.',
            aId: 'Itu pulpen.',
          },
        },
        segments: [
          {
            text: 'Pertama, untuk menunjuk benda. Kore ini, sore itu, are itu di sana, dore yang mana.',
            caption: 'PERTAMA, BUAT BENDA: KORE, SORE, ARE, DORE.',
            lang: 'id',
            revealBeat: 0,
            sfx: 'pop',
          },
          {
            text: 'これは何ですか？',
            caption: 'KORE WA NAN DESU KA? (INI APA?)',
            lang: 'ja',
            revealBeat: 1,
            sfx: 'pop',
          },
          {
            text: 'Kalau bendanya dekat lawan bicara, jawabnya pakai sore.',
            caption: 'BENDA DEKAT LAWAN BICARA → JAWAB PAKAI SORE!',
            lang: 'id',
            revealBeat: 2,
            sfx: 'chime',
          },
          {
            text: 'それはペンです。',
            caption: 'SORE WA PEN DESU. (ITU PULPEN.)',
            lang: 'ja',
            revealBeat: 3,
            sfx: 'success',
          },
        ],
      },
      {
        id: 'ks-step2',
        stepNumber: 2,
        accent: 'green',
        badgeText: '📍 #2 · TEMPAT',
        kind: 'kosoado-step',
        payload: {
          cards: [
            { jp: 'ここ', romaji: 'koko', meaning: 'di sini', accent: 'blue' },
            { jp: 'そこ', romaji: 'soko', meaning: 'di situ', accent: 'green' },
            { jp: 'あそこ', romaji: 'asoko', meaning: 'di sana', accent: 'orange' },
            { jp: 'どこ', romaji: 'doko', meaning: 'di mana?', accent: 'purple' },
          ],
          trapAlert: {
            title: 'Perhatikan!',
            goodJp: 'あそこ',
            goodSub: 'asoko (benar)',
            badJp: 'あこ',
            badSub: 'ako (salah)',
          },
          dialog: {
            speakerA: 'A',
            speakerB: 'B',
            propEmoji: '🚻',
            qJp: 'トイレはどこですか？',
            qRomaji: 'Toire wa doko desu ka?',
            qId: 'Toiletnya di mana?',
            aJp: 'あそこです。',
            aRomaji: 'Asoko desu.',
            aId: 'Di sana.',
          },
        },
        segments: [
          {
            text: 'Kedua, buat tempat. Koko di sini, soko di situ, asoko di sana, doko di mana.',
            caption: 'KEDUA, BUAT TEMPAT: KOKO, SOKO, ASOKO, DOKO.',
            lang: 'id',
            revealBeat: 0,
            sfx: 'pop',
          },
          {
            text: 'Perhatikan ya! Yang jauh itu asoko, bukan ako.',
            caption: 'PERHATIKAN: YANG JAUH ITU ASOKO, BUKAN AKO!',
            lang: 'id',
            revealBeat: 1,
            sfx: 'alert',
          },
          {
            text: 'トイレはどこですか？',
            caption: 'TOIRE WA DOKO DESU KA? (TOILETNYA DI MANA?)',
            lang: 'ja',
            revealBeat: 2,
            sfx: 'pop',
          },
          {
            text: 'あそこです。',
            caption: 'ASOKO DESU. (DI SANA.)',
            lang: 'ja',
            revealBeat: 3,
            sfx: 'success',
          },
        ],
      },
      {
        id: 'ks-step3',
        stepNumber: 3,
        accent: 'orange',
        badgeText: '🔗 #3 · + KATA BENDA',
        kind: 'kosoado-step',
        payload: {
          cards: [
            { jp: 'この', romaji: 'kono', meaning: '... ini', accent: 'blue' },
            { jp: 'その', romaji: 'sono', meaning: '... itu', accent: 'green' },
            { jp: 'あの', romaji: 'ano', meaning: '... sana', accent: 'orange' },
            { jp: 'どの', romaji: 'dono', meaning: '... mana?', accent: 'purple' },
          ],
          formulaPairs: [
            {
              accent: 'blue',
              leftJp: 'この',
              rightJp: '本(ほん)',
              romaji: 'kono hon',
              meaning: 'buku ini',
              emoji: '📕',
            },
            {
              accent: 'orange',
              leftJp: 'あの',
              rightJp: '人(ひと)',
              romaji: 'ano hito',
              meaning: 'orang itu',
              emoji: '🧑',
            },
          ],
          trapAlert: {
            title: 'WAJIB diikuti kata benda!',
            goodJp: 'この本(ほん)',
            goodSub: 'benar',
            badJp: 'この。',
            badSub: 'sendirian (salah)',
          },
        },
        segments: [
          {
            text: 'Ketiga, kalau mau langsung ditempel ke kata benda, pakai kono, sono, ano, dono.',
            caption: 'DITEMPEL KE KATA BENDA: KONO, SONO, ANO, DONO.',
            lang: 'id',
            revealBeat: 0,
            sfx: 'pop',
          },
          {
            text: 'この本。あの人。',
            caption: 'KONO HON (BUKU INI) · ANO HITO (ORANG ITU).',
            lang: 'ja',
            revealBeat: 1,
            sfx: 'chime',
          },
          {
            text: 'Ingat! Kono dan teman-temannya harus selalu diikuti kata benda, tidak boleh berdiri sendiri.',
            caption: 'INGAT: KONO/SONO/ANO WAJIB DIIKUTI KATA BENDA!',
            lang: 'id',
            revealBeat: 2,
            sfx: 'alert',
          },
        ],
      },
      {
        id: 'ks-step4',
        stepNumber: 4,
        accent: 'purple',
        badgeText: '🙇 #4 · VERSI SOPAN',
        kind: 'kosoado-step',
        payload: {
          cards: [
            { jp: 'こちら', romaji: 'kochira', meaning: 'sini / ini', accent: 'blue' },
            { jp: 'そちら', romaji: 'sochira', meaning: 'situ / itu', accent: 'green' },
            { jp: 'あちら', romaji: 'achira', meaning: 'sana', accent: 'orange' },
            { jp: 'どちら', romaji: 'dochira', meaning: 'mana?', accent: 'purple' },
          ],
          dialog: {
            contextPills: ['🏪 di toko', '🏢 tempat kerja'],
            speakerA: 'Staf',
            qJp: 'こちらへどうぞ。',
            qRomaji: 'Kochira e douzo.',
            qId: 'Silakan, lewat sini.',
          },
        },
        segments: [
          {
            text: 'Keempat, versi sopannya. Kochira, sochira, achira, dochira. Sering dipakai di toko atau tempat kerja.',
            caption: 'VERSI SOPAN: KOCHIRA, SOCHIRA, ACHIRA, DOCHIRA.',
            lang: 'id',
            revealBeat: 0,
            sfx: 'pop',
          },
          {
            text: 'こちらへどうぞ。',
            caption: 'KOCHIRA E DOUZO. (SILAKAN, LEWAT SINI.)',
            lang: 'ja',
            revealBeat: 1,
            sfx: 'chime',
          },
        ],
      },
      {
        id: 'ks-summary',
        accent: 'blue',
        badgeText: '📌 RANGKUMAN',
        kind: 'summary-matrix',
        payload: {
          columns: [
            { label: 'こ', sub: 'dekat aku', accent: 'blue' },
            { label: 'そ', sub: 'dekat kamu', accent: 'green' },
            { label: 'あ', sub: 'jauh', accent: 'orange' },
            { label: 'ど', sub: 'tanya', accent: 'purple' },
          ],
          rows: [
            {
              rowLabel: 'benda',
              cells: [
                { text: 'これ', accent: 'blue' },
                { text: 'それ', accent: 'green' },
                { text: 'あれ', accent: 'orange' },
                { text: 'どれ', accent: 'purple' },
              ],
            },
            {
              rowLabel: 'tempat',
              cells: [
                { text: 'ここ', accent: 'blue' },
                { text: 'そこ', accent: 'green' },
                { text: 'あそこ', accent: 'orange' },
                { text: 'どこ', accent: 'purple' },
              ],
            },
            {
              rowLabel: '+ benda',
              cells: [
                { text: 'この', accent: 'blue' },
                { text: 'その', accent: 'green' },
                { text: 'あの', accent: 'orange' },
                { text: 'どの', accent: 'purple' },
              ],
            },
            {
              rowLabel: 'sopan',
              cells: [
                { text: 'こちら', accent: 'blue' },
                { text: 'そちら', accent: 'green' },
                { text: 'あちら', accent: 'orange' },
                { text: 'どちら', accent: 'purple' },
              ],
            },
          ],
          footerTip: 'Ingat awalan こ・そ・あ・ど, lalu ganti ujungnya sesuai kebutuhan!',
        },
        segments: [
          {
            text: 'Jadi rumusnya sederhana: Ko dekat aku, So dekat kamu, A jauh dari kita berdua, Do buat bertanya.',
            caption: 'KO DEKAT AKU · SO DEKAT KAMU · A JAUH · DO TANYA.',
            lang: 'id',
            revealBeat: 0,
            sfx: 'pop',
          },
          {
            text: 'Tinggal ganti ujungnya sesuai kebutuhan: benda, tempat, kata benda, atau versi sopan!',
            caption: 'TINGGAL GANTI UJUNGNYA SESUAI KEBUTUHAN!',
            lang: 'id',
            revealBeat: 1,
            sfx: 'success',
          },
        ],
      },
    ],
  };
}

// =========================================================================
// SPECIAL VISUAL DIAGRAM HELPERS FOR ICONIC TOPICS
// =========================================================================
function createWaGaSpotlightScene(): VisualStoryScene {
  return {
    id: 'special-wa-ga',
    accent: 'blue',
    badgeText: '⚡ Bedanya は vs が',
    kind: 'compare-spotlight',
    payload: {
      left: {
        badge: 'は (wa)',
        title: 'Sorot Info di BELAKANG',
        accent: 'blue',
        points: ['Menandai topik besar kalimat', 'Fokus pada keterangan setelah は'],
        exampleJp: 'アリさんは学生(がくせい)です。',
        exampleId: 'Adapun Ari, dia itu SISWA.',
      },
      right: {
        badge: 'が (ga)',
        title: 'Sorot Subjek di DEPAN',
        accent: 'green',
        points: ['Menunjuk pelaku/benda spesifik', 'Wajib dengan 好き・上手・ある・わかる'],
        exampleJp: 'アリさんが来(き)ました。',
        exampleId: 'ARI-lah yang datang (bukan orang lain).',
      },
      trapCheck: {
        goodJp: '日本語(にほんご)が好(す)きです',
        goodSub: 'pakai が (benar)',
        badJp: '日本語(にほんご)を好(す)きです',
        badSub: 'pakai を (salah)',
      },
    },
    segments: [
      {
        text: 'Ini dia beda utama partikel wa dan ga. Wa menyorot informasi di belakangnya, sedangkan ga menyorot subjek di depannya.',
        caption: 'WA SOROT INFO BELAKANG · GA SOROT SUBJEK DEPAN.',
        lang: 'id',
        revealBeat: 0,
        sfx: 'pop',
      },
      {
        text: 'Ingat jebakan umum! Kata suka, pandai, mengerti, dan ada, semuanya wajib pakai partikel ga, bukan o.',
        caption: 'SUKI / JOUZU / WAKARU WAJIB PAKAI が, BUKAN を!',
        lang: 'id',
        revealBeat: 1,
        sfx: 'alert',
      },
    ],
  };
}

function createNiDeSpotlightScene(): VisualStoryScene {
  return {
    id: 'special-ni-de',
    accent: 'orange',
    badgeText: '📍 Bedanya に vs で',
    kind: 'compare-spotlight',
    payload: {
      left: {
        badge: 'に (ni)',
        title: 'Titik DIAM / Tujuan / Jam',
        accent: 'blue',
        points: ['Lokasi keberadaan (あります・います)', 'Tujuan pergi & jam spesifik (６時に)'],
        exampleJp: '部屋(へや)に猫(ねこ)がいます。',
        exampleId: 'Di kamar ada kucing (diam/berada).',
      },
      right: {
        badge: 'で (de)',
        title: 'Tempat AKSI / Alat',
        accent: 'orange',
        points: ['Tempat melakukan aktivitas aktif', 'Alat, kendaraan, atau bahasa (箸で)'],
        exampleJp: '部屋(へや)で勉強(べんきょう)します。',
        exampleId: 'Belajar di kamar (ada aksi/kegiatan).',
      },
      trapCheck: {
        goodJp: 'レストランで食(た)べます',
        goodSub: 'aksi makan → で',
        badJp: 'レストランに食(た)べます',
        badSub: 'salah pakai に',
      },
    },
    segments: [
      {
        text: 'Cara paling gampang membedakan ni dan de: kalau cuma berada atau tujuan, pakai ni. Kalau ada aksi atau kegiatan di tempat itu, pakai de!',
        caption: 'DIAM / TUJUAN = に · ADA AKSI / ALAT = で.',
        lang: 'id',
        revealBeat: 0,
        sfx: 'pop',
      },
      {
        text: 'Contohnya: makan di restoran adalah aktivitas, jadi wajib pakai resutoran de tabemasu!',
        caption: 'RESUTORAN DE TABEMASU (AKSI → PAKAI で)!',
        lang: 'id',
        revealBeat: 1,
        sfx: 'alert',
      },
    ],
  };
}

function createKaraMadeTimelineScene(): VisualStoryScene {
  return {
    id: 'special-kara-made',
    accent: 'green',
    badgeText: '⏱️ Garis Waktu から ～ まで',
    kind: 'timeline-diagram',
    payload: {
      startLabel: 'Titik Awal (Dari)',
      startJp: '８時(はちじ)から',
      endLabel: 'Titik Akhir (Sampai)',
      endJp: '５時(ごじ)まで',
      deadlineNote: '⚡ Beda まで vs までに: まで = terus berlangsung sampai selesai | までに = batas deadline maksimal!',
      sampleJp: '仕事(しごと)は８時(はちじ)から５時(ごじ)までです。',
      sampleRomaji: 'Shigoto wa hachi-ji kara go-ji made desu.',
      sampleId: 'Pekerjaan dari jam 8 sampai jam 5.',
    },
    segments: [
      {
        text: 'Bayangkan sebuah garis waktu. Titik mulainya ditandai dengan kara, dan titik akhirnya ditandai dengan made.',
        caption: 'TITIK AWAL = から (DARI) ━━▶ TITIK AKHIR = まで (SAMPAI).',
        lang: 'id',
        revealBeat: 0,
        sfx: 'pop',
      },
      {
        text: '仕事は８時から５時までです。',
        caption: 'SHIGOTO WA HACHI-JI KARA GO-JI MADE DESU.',
        lang: 'ja',
        revealBeat: 1,
        sfx: 'chime',
      },
      {
        text: 'Hati-hati juga: kalau ada deadline pengumpulan tugas, pakai madeni, bukan made biasa!',
        caption: 'BATAS DEADLINE PAKAI までに (PALING LAMBAT)!',
        lang: 'id',
        revealBeat: 2,
        sfx: 'alert',
      },
    ],
  };
}

function createDakeShikaSpotlightScene(): VisualStoryScene {
  return {
    id: 'special-dake-shika',
    accent: 'purple',
    badgeText: '⚖️ だけ vs しか',
    kind: 'compare-spotlight',
    payload: {
      left: {
        badge: 'だけ (dake)',
        title: 'Hanya (Netral + Positif)',
        accent: 'green',
        points: ['Diikuti kalimat POSITIF atau negatif', 'Nuansa netral / faktual'],
        exampleJp: '水(みず)だけ飲(の)みます。',
        exampleId: 'Hanya minum air.',
      },
      right: {
        badge: 'しか (shika)',
        title: 'Cuma... (WAJIB Negatif!)',
        accent: 'purple',
        points: ['WAJIB ditutup bentuk NEGATIF (ません/ない)', 'Nuansa merasa kurang / sedikit sekali'],
        exampleJp: '千円(せんえん)しかありません。',
        exampleId: 'Cuma punya 1000 yen (merasa kurang).',
      },
    },
    segments: [
      {
        text: 'Sama-sama berarti hanya, tapi aturannya beda! Dake bisa dipakai di kalimat positif, sedangkan shika WAJIB ditutup bentuk negatif!',
        caption: 'だけ = POSITIF · しか = WAJIB NEGATIF (ません/ない)!',
        lang: 'id',
        revealBeat: 0,
        sfx: 'alert',
      },
    ],
  };
}

function createTeFormGroupsScene(): VisualStoryScene {
  return {
    id: 'special-te-groups',
    accent: 'purple',
    badgeText: '🔥 Rumus Cepat て形 (3 Golongan)',
    kind: 'te-form-groups',
    payload: {
      groups: [
        {
          accent: 'blue',
          title: 'Golongan 1 (Ubah akhiran sebelum ます)',
          rule: 'い・ち・り → って | み・び・に → んで | き → いて | ぎ → いで | し → して',
          examples: [
            { from: '買(か)います', to: '買(か)って' },
            { from: '飲(の)みます', to: '飲(の)んで' },
            { from: '書(か)きます', to: '書(か)いて' },
          ],
        },
        {
          accent: 'green',
          title: 'Golongan 2 (Paling Gampang!)',
          rule: 'Buang ます → langsung ganti て',
          examples: [
            { from: '食(た)べます', to: '食(た)べて' },
            { from: '見(み)ます', to: '見(み)て' },
          ],
        },
        {
          accent: 'orange',
          title: 'Golongan 3 (Hafalkan 2 kata ini)',
          rule: 'します → して | 来(き)ます → 来(き)て',
          examples: [
            { from: '勉強(べんきょう)します', to: '勉強(べんきょう)して' },
            { from: '来(き)ます', to: '来(き)て' },
          ],
        },
      ],
      exceptionNote: '⚠️ Pengecualian G1: 行(い)きます bukan いいて, tapi 行(い)って!',
    },
    segments: [
      {
        text: 'Bentuk-Te adalah kunci paling penting di bahasa Jepang. Bagi kata kerja menjadi 3 golongan.',
        caption: 'BENTUK-TE (て形): BAGI KATA KERJA JADI 3 GOLONGAN!',
        lang: 'id',
        revealBeat: 0,
        sfx: 'pop',
      },
      {
        text: 'Golongan 1 berubah sesuai bunyi sebelum masu: i-chi-ri jadi tte, mi-bi-ni jadi nde, ki jadi ite, gi jadi ide, shi jadi shite.',
        caption: 'G1: いちり→って · みびに→んで · き→いて · ぎ→いで · し→して.',
        lang: 'id',
        revealBeat: 1,
        sfx: 'pop',
      },
      {
        text: 'Golongan 2 paling gampang, tinggal ubah masu jadi te. Golongan 3 cuma shite dan kite. Ingat pengecualian: ikimasu jadi itte!',
        caption: 'G2: ます→て · G3: して/きて · PENGECUALIAN: 行(い)って!',
        lang: 'id',
        revealBeat: 2,
        sfx: 'alert',
      },
    ],
  };
}

// =========================================================================
// 2. UNIVERSAL AUTOMATIC STORY COMPILER FOR ANY MINNA CHAPTER (BAB 1–50)
// =========================================================================
function compilePatternToScene(
  pat: BunpouPatternDetail,
  idx: number,
  bab: number
): VisualStoryScene {
  const accent = ACCENTS[idx % ACCENTS.length];
  const ex1 = pat.examples[0];
  const ex2 = pat.examples[1];
  const formulaTokens = splitFormulaToTokens(pat.formula);
  const cleanPattern = stripFurigana(pat.pattern);
  const shortExpl = shortenText(pat.explanation, 130);

  const segments: StoryNarrationSegment[] = [
    {
      text: `Pola ke-${idx + 1}: ${cleanPattern}. Artinya, ${pat.meaning}.`,
      caption: `POLA #${idx + 1}: ${cleanPattern} (${pat.meaning.toUpperCase()})`,
      lang: 'id',
      revealBeat: 0,
      sfx: 'pop',
    },
    {
      text: shortExpl,
      caption: shortExpl.toUpperCase(),
      lang: 'id',
      revealBeat: 1,
      sfx: 'whoosh',
    },
  ];

  if (ex1) {
    segments.push({
      text: stripFurigana(ex1.japanese),
      caption: `${ex1.romaji.toUpperCase()} — "${ex1.indonesian.toUpperCase()}"`,
      lang: 'ja',
      revealBeat: 2,
      sfx: 'chime',
    });
  }

  if (pat.note) {
    const shortNote = shortenText(pat.note, 120);
    segments.push({
      text: `Catatan penting: ${shortNote}`,
      caption: `⚠️ PERHATIAN: ${shortNote.toUpperCase()}`,
      lang: 'id',
      revealBeat: 3,
      sfx: 'alert',
    });
  } else if (ex1) {
    segments.push({
      text: `Artinya: ${ex1.indonesian}.`,
      caption: `ARTINYA: "${ex1.indonesian.toUpperCase()}"`,
      lang: 'id',
      revealBeat: 3,
      sfx: 'pop',
    });
  }

  return {
    id: `bab-${bab}-pat-${idx}`,
    stepNumber: idx + 1,
    accent,
    badgeText: `📘 #${idx + 1} · POLA BAB ${bab}`,
    kind: 'formula-lesson',
    payload: {
      kicker: `Minna Bab ${bab} · Pola ${idx + 1}`,
      patternJp: pat.pattern,
      meaning: pat.meaning,
      formulaTokens,
      explanation: pat.explanation,
      example: ex1,
      secondExample: ex2,
      caution: pat.note,
    },
    segments,
  };
}

export function buildChapterStory(chapter: ChapterBunpouGuide): VisualStoryDeck {
  const scenes: VisualStoryScene[] = [];

  // Scene 0: Hook Overview
  const previewPatterns = chapter.patterns.slice(0, 4);
  scenes.push({
    id: `bab-${chapter.chapter}-hook`,
    accent: 'blue',
    badgeText: `📘 BAB ${chapter.chapter} · ${chapter.level}`,
    kind: 'hook-tiles',
    payload: {
      topRow: previewPatterns.slice(0, 2).map((p, i) => ({
        jp: p.pattern,
        sub: shortenText(p.meaning, 28),
        accent: ACCENTS[i % 4],
      })),
      bottomRow:
        previewPatterns.length > 2
          ? previewPatterns.slice(2, 4).map((p, i) => ({
              jp: p.pattern,
              sub: shortenText(p.meaning, 28),
              accent: ACCENTS[(i + 2) % 4],
            }))
          : undefined,
      questionPill: `🎯 ${chapter.patterns.length} Pola Inti Bab ${chapter.chapter}`,
      answerPill: `✨ ${chapter.title}`,
      highlightBlocks: chapter.patterns.slice(0, 4).map((_, i) => ({
        jp: `#${i + 1}`,
        sub: `Pola ${i + 1}`,
        accent: ACCENTS[i % 4],
      })),
    },
    segments: [
      {
        text: `Yuk pahami Minna no Nihongo Bab ${chapter.chapter}: ${chapter.title}.`,
        caption: `MINNA BAB ${chapter.chapter}: ${chapter.title.toUpperCase()}`,
        lang: 'id',
        revealBeat: 0,
        sfx: 'pop',
      },
      {
        text: shortenText(chapter.summary, 130),
        caption: shortenText(chapter.summary, 110).toUpperCase(),
        lang: 'id',
        revealBeat: 2,
        sfx: 'chime',
      },
      {
        text: `Ada ${chapter.patterns.length} pola utama yang bakal kita bedah satu per satu!`,
        caption: `ADA ${chapter.patterns.length} POLA UTAMA — YUK BEDAH SATU PER SATU!`,
        lang: 'id',
        revealBeat: 3,
        sfx: 'success',
      },
    ],
  });

  // Special custom diagram injection for iconic chapters!
  if (chapter.chapter === 2 || chapter.chapter === 3) {
    scenes.push({
      id: `bab-${chapter.chapter}-spatial`,
      accent: 'orange',
      badgeText: '🔑 Kunci Jarak KO-SO-A-DO',
      kind: 'spatial-diagram',
      payload: {
        centerLabel: 'Aturan Jarak Pembicara',
        speakerLabel: 'aku (yang ngomong)',
        listenerLabel: 'kamu (lawan bicara)',
        koText: 'こ dekat aku',
        soText: 'そ dekat kamu',
        aText: 'あ jauh dari dua-duanya',
        doText: '❓ ど = buat bertanya',
      },
      segments: [
        {
          text: 'Sebelum masuk pola Bab ini, ingat kunci jarak KO-SO-A-DO!',
          caption: 'INGAT KUNCI JARAK KO-SO-A-DO!',
          lang: 'id',
          revealBeat: 0,
          sfx: 'whoosh',
        },
        {
          text: 'Ko dekat aku, So dekat kamu, A jauh dari kita berdua, dan Do untuk bertanya.',
          caption: 'KO DEKAT AKU · SO DEKAT KAMU · A JAUH · DO TANYA!',
          lang: 'id',
          revealBeat: 4,
          sfx: 'chime',
        },
      ],
    });
  } else if (chapter.chapter === 4) {
    scenes.push(createKaraMadeTimelineScene());
  } else if (chapter.chapter === 14) {
    scenes.push(createTeFormGroupsScene());
  }

  // Per-pattern scenes
  chapter.patterns.forEach((pat, idx) => {
    scenes.push(compilePatternToScene(pat, idx, chapter.chapter));
  });

  // Final Summary Matrix
  scenes.push({
    id: `bab-${chapter.chapter}-summary`,
    accent: 'green',
    badgeText: `📌 RANGKUMAN BAB ${chapter.chapter}`,
    kind: 'summary-matrix',
    payload: {
      columns: [
        { label: 'Pola Bunpou', accent: 'blue' },
        { label: 'Arti / Fungsi', accent: 'green' },
      ],
      rows: chapter.patterns.map((p, idx) => ({
        rowLabel: `#${idx + 1}`,
        cells: [
          { text: p.pattern, accent: ACCENTS[idx % 4] },
          { text: shortenText(p.meaning, 42) },
        ],
      })),
      footerTip: `Selesai! Kamu sudah merangkum seluruh ${chapter.patterns.length} pola Minna Bab ${chapter.chapter}.`,
    },
    segments: [
      {
        text: `Ini dia rangkuman lengkap Bab ${chapter.chapter}. Lihat semua polanya dalam satu tabel!`,
        caption: `RANGKUMAN LENGKAP BAB ${chapter.chapter} (${chapter.patterns.length} POLA)`,
        lang: 'id',
        revealBeat: 0,
        sfx: 'pop',
      },
      {
        text: 'Kalau sudah paham, langsung praktikkan di Studio Kaiwa atau Kuis Latihan!',
        caption: 'SIAP PRAKTIK DI STUDIO KAIWA & KUIS LATIHAN!',
        lang: 'id',
        revealBeat: 1,
        sfx: 'success',
      },
    ],
  });

  return {
    id: `chapter-${chapter.chapter}`,
    topBadge: `📘 BAB ${chapter.chapter} · ${chapter.level}`,
    title: `Bab ${chapter.chapter}: ${chapter.title}`,
    subtitle: `${chapter.patterns.length} pola bunpou lengkap dengan contoh & audio`,
    totalSteps: chapter.patterns.length,
    scenes,
  };
}

// Focused mini-story for a single Bunpou Pattern card
export function buildSinglePatternStory(
  chapter: ChapterBunpouGuide,
  patternIdx: number
): VisualStoryDeck {
  const pat = chapter.patterns[patternIdx] || chapter.patterns[0];
  const lessonScene = compilePatternToScene(pat, patternIdx, chapter.chapter);
  lessonScene.stepNumber = 1;

  const summaryScene: VisualStoryScene = {
    id: `single-pat-summary-${chapter.chapter}-${patternIdx}`,
    stepNumber: 2,
    accent: 'green',
    badgeText: '📌 INTI POLA',
    kind: 'summary-matrix',
    payload: {
      columns: [
        { label: 'Bagian', accent: 'blue' },
        { label: 'Ringkasan', accent: 'green' },
      ],
      rows: [
        { rowLabel: 'Pola', cells: [{ text: pat.pattern, accent: 'blue' }, { text: pat.meaning }] },
        { rowLabel: 'Rumus', cells: [{ text: pat.formula, accent: 'orange' }, { text: `Bab ${chapter.chapter} (${chapter.level})` }] },
      ],
      footerTip: pat.note || 'Coba buat 1 kalimat sendiri memakai pola ini di Studio Kaiwa!',
    },
    segments: [
      {
        text: `Ringkasnya: ${stripFurigana(pat.pattern)} berarti ${pat.meaning}.`,
        caption: `RINGKASNYA: ${stripFurigana(pat.pattern)} = ${pat.meaning.toUpperCase()}`,
        lang: 'id',
        revealBeat: 0,
        sfx: 'success',
      },
    ],
  };

  return {
    id: `pattern-${chapter.chapter}-${patternIdx}`,
    topBadge: `📘 BAB ${chapter.chapter} · POLA ${patternIdx + 1}`,
    title: stripFurigana(pat.pattern),
    subtitle: pat.meaning,
    totalSteps: 2,
    scenes: [lessonScene, summaryScene],
  };
}

// =========================================================================
// 3. UNIVERSAL AUTOMATIC STORY COMPILER FOR ALL 22 PARTICLES
// =========================================================================
export function buildParticleStory(particle: ParticleGuideItem): VisualStoryDeck {
  const scenes: VisualStoryScene[] = [];

  // Hook Scene
  scenes.push({
    id: `pt-${particle.id}-hook`,
    accent: 'purple',
    badgeText: `⚡ PARTIKEL 「${particle.particle}」`,
    kind: 'hook-tiles',
    payload: {
      topRow: [
        { jp: particle.particle, sub: `dibaca "${particle.reading}"`, accent: 'blue' },
        { jp: particle.level, sub: `${particle.usages.length} fungsi inti`, accent: 'green' },
      ],
      questionPill: `🤔 Kapan pakai 「${particle.particle}」?`,
      answerPill: `✨ ${shortenText(particle.shortSummary, 48)}`,
      highlightBlocks: particle.usages.slice(0, 4).map((u, i) => ({
        jp: `#${i + 1}`,
        sub: u.babRef,
        accent: ACCENTS[i % 4],
      })),
    },
    segments: [
      {
        text: `Yuk bedah tuntas partikel ${particle.reading}!`,
        caption: `BEDAH TUNTAS PARTIKEL 「${particle.particle}」 (${particle.reading.toUpperCase()})`,
        lang: 'id',
        revealBeat: 0,
        sfx: 'pop',
      },
      {
        text: shortenText(particle.overview, 145),
        caption: shortenText(particle.shortSummary, 95).toUpperCase(),
        lang: 'id',
        revealBeat: 2,
        sfx: 'chime',
      },
      {
        text: `Ada ${particle.usages.length} fungsi utama yang wajib kamu kuasai.`,
        caption: `ADA ${particle.usages.length} FUNGSI UTAMA PARTIKEL 「${particle.particle}」!`,
        lang: 'id',
        revealBeat: 3,
        sfx: 'success',
      },
    ],
  });

  // Special visual diagram for iconic particle contrasts!
  if (particle.id === 'wa' || particle.id === 'ga') {
    scenes.push(createWaGaSpotlightScene());
  } else if (particle.id === 'ni' || particle.id === 'de') {
    scenes.push(createNiDeSpotlightScene());
  } else if (particle.id === 'kara' || particle.id === 'made-madeni') {
    scenes.push(createKaraMadeTimelineScene());
  } else if (particle.id === 'dake-shika') {
    scenes.push(createDakeShikaSpotlightScene());
  }

  // Per-usage scenes
  particle.usages.forEach((usage, idx) => {
    const accent = ACCENTS[idx % ACCENTS.length];
    const ex1 = usage.examples[0];
    const ex2 = usage.examples[1];
    const cleanTitle = usage.title.replace(/^\d+\.\s*/, '');
    const shortExpl = shortenText(usage.explanation, 130);

    const segments: StoryNarrationSegment[] = [
      {
        text: `Fungsi ke-${idx + 1}: ${cleanTitle}.`,
        caption: `FUNGSI #${idx + 1}: ${cleanTitle.toUpperCase()}`,
        lang: 'id',
        revealBeat: 0,
        sfx: 'pop',
      },
      {
        text: shortExpl,
        caption: shortExpl.toUpperCase(),
        lang: 'id',
        revealBeat: 1,
        sfx: 'whoosh',
      },
    ];

    if (ex1) {
      segments.push({
        text: stripFurigana(ex1.japanese),
        caption: `${ex1.romaji.toUpperCase()}`,
        lang: 'ja',
        revealBeat: 2,
        sfx: 'chime',
      });
      segments.push({
        text: `Artinya: ${ex1.indonesian}.`,
        caption: `ARTINYA: "${ex1.indonesian.toUpperCase()}"`,
        lang: 'id',
        revealBeat: 3,
        sfx: 'pop',
      });
    }

    scenes.push({
      id: `pt-${particle.id}-usage-${idx}`,
      stepNumber: idx + 1,
      accent,
      badgeText: `⚡ #${idx + 1} · ${usage.babRef}`,
      kind: 'formula-lesson',
      payload: {
        kicker: `Partikel 「${particle.particle}」 · ${usage.babRef}`,
        patternJp: cleanTitle,
        meaning: `Dipakai saat: ${cleanTitle}`,
        formulaTokens: splitFormulaToTokens(usage.formula),
        explanation: usage.explanation,
        example: ex1,
        secondExample: ex2,
        caution: idx === particle.usages.length - 1 ? particle.comparisonNote?.detail : undefined,
      },
      segments,
    });
  });

  // Final Summary Matrix
  scenes.push({
    id: `pt-${particle.id}-summary`,
    accent: 'green',
    badgeText: `📌 RANGKUMAN 「${particle.particle}」`,
    kind: 'summary-matrix',
    payload: {
      columns: [
        { label: 'Fungsi', accent: 'blue' },
        { label: 'Rumus', accent: 'orange' },
      ],
      rows: particle.usages.map((u, idx) => ({
        rowLabel: `#${idx + 1}`,
        cells: [
          { text: u.title.replace(/^\d+\.\s*/, ''), accent: ACCENTS[idx % 4] },
          { text: shortenText(u.formula, 38) },
        ],
      })),
      footerTip:
        particle.comparisonNote?.title ||
        `Langsung uji pemahamanmu di Latihan Partikel Cloze (0-Kuota)!`,
    },
    segments: [
      {
        text: `Itulah ${particle.usages.length} fungsi utama partikel ${particle.reading}. Langsung coba latihannya di Partikel Cloze ya!`,
        caption: `${particle.usages.length} FUNGSI PARTIKEL 「${particle.particle}」 — SIAP COBA KUIS CLOZE!`,
        lang: 'id',
        revealBeat: 0,
        sfx: 'success',
      },
    ],
  });

  return {
    id: `particle-${particle.id}`,
    topBadge: `⚡ PARTIKEL 「${particle.particle}」`,
    title: `Partikel 「${particle.particle}」 (${particle.reading})`,
    subtitle: `${particle.usages.length} fungsi utama · ${particle.level}`,
    totalSteps: particle.usages.length,
    scenes,
  };
}
