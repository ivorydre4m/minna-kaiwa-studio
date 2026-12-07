import {
  AISATSU_LIST,
  DAYS_OF_WEEK,
  HIRAGANA_BASIC,
  HIRAGANA_DAKUTEN,
  KANA_ROW_META,
  KATAKANA_BASIC,
  KATAKANA_DAKUTEN,
  KanaEntry,
  KanaRowId,
} from './dariAwalData';
import { getFlatKotobaList } from './kotobaExtractor';
import {
  HENKAN_VERBS,
  VERB_FORM_META,
  VerbFormKey,
  conjugateVerb,
  generateVerbDistractors,
} from './henkanData';
import { PARTICLE_CLOZE_QUIZ } from './particleQuizData';
import { KANJI_613_LIST } from './kanji613Data';

export interface DariAwalExamQuestion {
  id: string;
  badge: string;
  prompt: string;
  subPrompt?: string;
  audioText?: string;
  isLargeKana?: boolean;
  options: string[];
  answer: string;
  explanation: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickUniqueDistractors(correct: string, pool: string[], count = 3): string[] {
  const unique = Array.from(new Set(pool.filter((p) => p && p !== correct)));
  return shuffle(unique).slice(0, count);
}

/**
 * Generates a focused mini-quiz for specific Hiragana or Katakana rows (e.g. Baris A + Baris KA).
 */
export function generateKanaMiniQuiz(
  script: 'hiragana' | 'katakana',
  rowIds: KanaRowId[],
  count = 8
): DariAwalExamQuestion[] {
  const fullPool = script === 'hiragana' ? HIRAGANA_BASIC : KATAKANA_BASIC;
  const activePool =
    rowIds.length > 0 ? fullPool.filter((k) => rowIds.includes(k.row)) : fullPool;
  const source = activePool.length >= 4 ? activePool : fullPool;

  const picked = shuffle(source).slice(0, Math.min(count, source.length));
  const rowLabelMap = new Map(KANA_ROW_META.map((r) => [r.id, r.label]));

  return picked.map((item, idx) => {
    const mode = idx % 3; // 0: char->romaji, 1: romaji->char, 2: audio->char
    if (mode === 0) {
      const distractors = pickUniqueDistractors(
        item.romaji,
        fullPool.map((k) => k.romaji)
      );
      return {
        id: `mini-${script}-${idx}-${item.char}`,
        badge: `Baca · ${rowLabelMap.get(item.row) || ''}`,
        prompt: item.char,
        subPrompt: 'Pilih cara baca (Romaji) yang tepat:',
        audioText: item.char,
        isLargeKana: true,
        options: shuffle([item.romaji, ...distractors]),
        answer: item.romaji,
        explanation: `${item.char} dibaca "${item.romaji}". Tips ingat: ${item.mnemonic}`,
      };
    }

    if (mode === 1) {
      const distractors = pickUniqueDistractors(
        item.char,
        source.length >= 6 ? source.map((k) => k.char) : fullPool.map((k) => k.char)
      );
      return {
        id: `mini-${script}-${idx}-${item.char}`,
        badge: `Cari Huruf · ${rowLabelMap.get(item.row) || ''}`,
        prompt: `"${item.romaji.toUpperCase()}"`,
        subPrompt: `Manakah huruf ${script === 'hiragana' ? 'Hiragana' : 'Katakana'} untuk bunyi ini?`,
        audioText: item.char,
        options: shuffle([item.char, ...distractors]),
        answer: item.char,
        explanation: `Bunyi "${item.romaji}" ditulis ${item.char}. Contoh kata: ${item.exampleWord.jp} (${item.exampleWord.meaning}).`,
      };
    }

    // Listening mode
    const distractors = pickUniqueDistractors(
      item.char,
      source.length >= 6 ? source.map((k) => k.char) : fullPool.map((k) => k.char)
    );
    return {
      id: `mini-${script}-${idx}-${item.char}`,
      badge: `Dengar Suara · ${rowLabelMap.get(item.row) || ''}`,
      prompt: '🔊 Dengarkan bunyi huruf ini',
      subPrompt: 'Klik tombol speaker lalu pilih huruf yang diucapkan:',
      audioText: item.char,
      options: shuffle([item.char, ...distractors]),
      answer: item.char,
      explanation: `Suara tadi adalah ${item.char} (${item.romaji}). Tips: ${item.mnemonic}`,
    };
  });
}

function buildKanaStageExam(script: 'hiragana' | 'katakana'): DariAwalExamQuestion[] {
  const basic: KanaEntry[] = script === 'hiragana' ? HIRAGANA_BASIC : KATAKANA_BASIC;
  const dakuten = script === 'hiragana' ? HIRAGANA_DAKUTEN : KATAKANA_DAKUTEN;
  const label = script === 'hiragana' ? 'Hiragana' : 'Katakana';
  const questions: DariAwalExamQuestion[] = [];

  // 1) 3 char -> romaji (include lookalike traps for Katakana!)
  const trapChars = script === 'katakana' ? ['シ', 'ツ', 'ソ', 'ン', 'ク', 'タ', 'ワ', 'ウ'] : ['ぬ', 'め', 'ね', 'れ', 'わ', 'る', 'ろ', 'さ', 'き'];
  const trapPool = basic.filter((k) => trapChars.includes(k.char));
  const pickedRead = [
    ...shuffle(trapPool).slice(0, 2),
    ...shuffle(basic.filter((k) => !trapChars.includes(k.char))).slice(0, 1),
  ];

  for (const item of pickedRead) {
    questions.push({
      id: `s-${script}-read-${item.char}`,
      badge: `Baca ${label}`,
      prompt: item.char,
      subPrompt: `Bagaimana cara membaca huruf ${label} ini?`,
      audioText: item.char,
      isLargeKana: true,
      options: shuffle([item.romaji, ...pickUniqueDistractors(item.romaji, basic.map((b) => b.romaji))]),
      answer: item.romaji,
      explanation: `${item.char} = "${item.romaji}". ${item.mnemonic}`,
    });
  }

  // 2) 2 romaji -> char
  const pickedFind = shuffle(basic.filter((b) => !pickedRead.includes(b))).slice(0, 2);
  for (const item of pickedFind) {
    questions.push({
      id: `s-${script}-find-${item.char}`,
      badge: `Pilih ${label}`,
      prompt: `"${item.romaji.toUpperCase()}"`,
      subPrompt: `Pilih huruf ${label} yang tepat untuk bunyi di atas:`,
      audioText: item.char,
      options: shuffle([item.char, ...pickUniqueDistractors(item.char, basic.map((b) => b.char))]),
      answer: item.char,
      explanation: `Bunyi "${item.romaji}" ditulis ${item.char} (contoh: ${item.exampleWord.jp} = ${item.exampleWord.meaning}).`,
    });
  }

  // 3) 2 Dakuten/Handakuten questions
  const pickedDak = shuffle(dakuten.filter((d) => !d.romaji.includes('('))).slice(0, 2);
  for (const d of pickedDak) {
    questions.push({
      id: `s-${script}-dak-${d.char}`,
      badge: 'Dakuten / Handakuten',
      prompt: d.char,
      subPrompt: `Tanda (゛/゜) mengubah bunyinya menjadi...`,
      audioText: d.char,
      isLargeKana: true,
      options: shuffle([d.romaji, ...pickUniqueDistractors(d.romaji, dakuten.filter((x) => !x.romaji.includes('(')).map((x) => x.romaji))]),
      answer: d.romaji,
      explanation: `${d.char} (${d.baseHint}) dibaca "${d.romaji}".`,
    });
  }

  // 4) 1 Listening question
  const listenItem = shuffle(basic)[0];
  questions.push({
    id: `s-${script}-listen-${listenItem.char}`,
    badge: 'Tes Dengar Suara',
    prompt: '🔊 Dengarkan pelafalan huruf berikut',
    subPrompt: `Pilih huruf ${label} yang sesuai dengan audio:`,
    audioText: listenItem.char,
    options: shuffle([listenItem.char, ...pickUniqueDistractors(listenItem.char, basic.map((b) => b.char))]),
    answer: listenItem.char,
    explanation: `Huruf yang diucapkan adalah ${listenItem.char} (${listenItem.romaji}).`,
  });

  // 5) 2 Whole Word Reading questions
  const wordCandidates = shuffle(basic.filter((b) => b.exampleWord.jp.length >= 2 && b.exampleWord.jp.length <= 6)).slice(0, 2);
  const allWordRomajis = basic.map((b) => `${b.exampleWord.romaji} (${b.exampleWord.meaning})`);
  for (const w of wordCandidates) {
    const ans = `${w.exampleWord.romaji} (${w.exampleWord.meaning})`;
    questions.push({
      id: `s-${script}-word-${w.exampleWord.jp}`,
      badge: `Baca Kata ${label}`,
      prompt: w.exampleWord.jp,
      subPrompt: 'Baca kata utuh di atas dan pilih bacaan + artinya:',
      audioText: w.exampleWord.jp,
      isLargeKana: true,
      options: shuffle([ans, ...pickUniqueDistractors(ans, allWordRomajis)]),
      answer: ans,
      explanation: `${w.exampleWord.jp} dibaca "${w.exampleWord.romaji}", artinya "${w.exampleWord.meaning}".`,
    });
  }

  return shuffle(questions);
}

function buildStage3Exam(): DariAwalExamQuestion[] {
  const qs: DariAwalExamQuestion[] = [];

  // 5 Aisatsu questions
  const pickedAisatsu = shuffle(AISATSU_LIST).slice(0, 5);
  for (let i = 0; i < pickedAisatsu.length; i++) {
    const a = pickedAisatsu[i];
    if (i % 2 === 0) {
      qs.push({
        id: `s3-aisatsu-meaning-${i}`,
        badge: 'Salam (Aisatsu)',
        prompt: a.jp,
        subPrompt: `(${a.romaji}) — Apa arti salam ini?`,
        audioText: a.jp,
        options: shuffle([a.meaning, ...pickUniqueDistractors(a.meaning, AISATSU_LIST.map((x) => x.meaning))]),
        answer: a.meaning,
        explanation: `${a.jp} (${a.romaji}) artinya "${a.meaning}" — digunakan: ${a.situation}.`,
      });
    } else {
      qs.push({
        id: `s3-aisatsu-sit-${i}`,
        badge: 'Situasi Salam',
        prompt: a.situation,
        subPrompt: 'Ucapan bahasa Jepang apa yang tepat untuk situasi di atas?',
        audioText: a.jp,
        options: shuffle([a.jp, ...pickUniqueDistractors(a.jp, AISATSU_LIST.map((x) => x.jp))]),
        answer: a.jp,
        explanation: `Untuk "${a.situation}", ucapkan ${a.jp} (${a.romaji}) = ${a.meaning}.`,
      });
    }
  }

  // 3 Number & Time trap questions
  const numberQs: Omit<DariAwalExamQuestion, 'id'>[] = [
    {
      badge: 'Jam Jebakan',
      prompt: 'Jam 4 dalam bahasa Jepang dibaca...',
      subPrompt: 'Hati-hati! Jam 4 tidak memakai "yonji" maupun "shiji".',
      audioText: 'よじ',
      options: shuffle(['よじ (yoji)', 'よんじ (yonji)', 'しじ (shiji)', 'ごじ (goji)']),
      answer: 'よじ (yoji)',
      explanation: 'Jam 4 wajib dibaca よじ (yoji), bukan yonji atau shiji.',
    },
    {
      badge: 'Jam Jebakan',
      prompt: 'Jam 9 dalam bahasa Jepang dibaca...',
      subPrompt: 'Jam 9 memakai bacaan khusus!',
      audioText: 'くじ',
      options: shuffle(['くじ (kuji)', 'きゅうじ (kyuuji)', 'しちじ (shichiji)', 'はちじ (hachiji)']),
      answer: 'くじ (kuji)',
      explanation: 'Jam 9 wajib dibaca くじ (kuji), dan Jam 7 dibaca しちじ (shichiji).',
    },
    {
      badge: 'Angka Besar',
      prompt: 'Bagaimana membaca 10.000 dalam bahasa Jepang?',
      audioText: 'いちまん',
      options: shuffle(['いちまん (ichiman)', 'まん (man)', 'じゅうせん (juusen)', 'ひゃくせん (hyakusen)']),
      answer: 'いちまん (ichiman)',
      explanation: 'Berbeda dengan ひゃく (100) dan せん (1.000), angka 10.000 wajib memakai いち → いちまん.',
    },
    {
      badge: 'Perkenalan Diri',
      prompt: 'Kalimat pembuka paling pertama saat berkenalan dengan orang baru adalah...',
      audioText: 'はじめまして',
      options: shuffle(['はじめまして', 'ただいま', 'ごちそうさまでした', 'おやすみなさい']),
      answer: 'はじめまして',
      explanation: 'はじめまして (Hajimemashite) = "Salam kenal", selalu diucapkan di awal perkenalan.',
    },
  ];
  shuffle(numberQs)
    .slice(0, 3)
    .forEach((q, idx) => qs.push({ ...q, id: `s3-num-${idx}` }));

  // 2 Days of week questions
  const pickedDays = shuffle(DAYS_OF_WEEK).slice(0, 2);
  for (const d of pickedDays) {
    qs.push({
      id: `s3-day-${d.kana}`,
      badge: 'Nama Hari',
      prompt: `${d.kana} (${d.kanji})`,
      subPrompt: 'Hari apakah ini?',
      audioText: d.kana,
      options: shuffle([d.meaning, ...pickUniqueDistractors(d.meaning, DAYS_OF_WEEK.map((x) => x.meaning))]),
      answer: d.meaning,
      explanation: `${d.kanji} (${d.kana} / ${d.romaji}) adalah hari ${d.meaning}.`,
    });
  }

  return shuffle(qs);
}

function makeKotobaQuestions(minBab: number, maxBab: number, count: number): DariAwalExamQuestion[] {
  const all = getFlatKotobaList();
  const pool = all.filter((k) => k.bab >= minBab && k.bab <= maxBab && k.meaning.length <= 42);
  const picked = shuffle(pool).slice(0, count);
  const allMeanings = all.map((k) => k.meaning);

  return picked.map((item, idx) => ({
    id: `kotoba-${minBab}-${maxBab}-${idx}-${item.id}`,
    badge: `Kotoba Bab ${item.bab}`,
    prompt: item.kanji ? `${item.kanji}（${item.kana}）` : item.kana,
    subPrompt: 'Pilih arti bahasa Indonesia yang tepat:',
    audioText: item.kana,
    options: shuffle([item.meaning, ...pickUniqueDistractors(item.meaning, allMeanings)]),
    answer: item.meaning,
    explanation: `${item.kanji ? `${item.kanji} (${item.kana})` : item.kana} = "${item.meaning}" (Minna Bab ${item.bab}).`,
  }));
}

function makeParticleQuestions(minBab: number, maxBab: number, count: number): DariAwalExamQuestion[] {
  const pool = PARTICLE_CLOZE_QUIZ.filter((p) => p.bab >= minBab && p.bab <= maxBab);
  const source = pool.length >= count ? pool : PARTICLE_CLOZE_QUIZ;
  const picked = shuffle(source).slice(0, count);

  return picked.map((p, idx) => ({
    id: `partikel-${p.id}-${idx}`,
    badge: `Partikel Bab ${p.bab}`,
    prompt: p.sentenceWithBlank,
    subPrompt: `"${p.indonesian}" — Pilih partikel yang tepat untuk ___:`,
    audioText: p.fullSentence.replace(/\([^)]*\)/g, ''),
    options: shuffle([...p.options]),
    answer: p.answer,
    explanation: p.explanation,
  }));
}

function makeHenkanQuestions(
  minBab: number,
  maxBab: number,
  forms: VerbFormKey[],
  count: number
): DariAwalExamQuestion[] {
  const pool = HENKAN_VERBS.filter((v) => v.bab >= minBab && v.bab <= maxBab);
  const source = pool.length >= count ? pool : HENKAN_VERBS;
  const picked = shuffle(source).slice(0, count);

  return picked.map((verb, idx) => {
    const form = forms[idx % forms.length];
    const meta = VERB_FORM_META[form];
    const correct = conjugateVerb(verb, form);
    const distractors = generateVerbDistractors(verb, form, correct);
    return {
      id: `henkan-${verb.masu}-${form}-${idx}`,
      badge: `Henkan · ${meta.label}`,
      prompt: `${verb.kanjiDisplay} → ${meta.jp}`,
      subPrompt: `Ubah "${verb.meaning}" (${verb.masu}, Gol. ${verb.group}) ke ${meta.label}:`,
      audioText: correct,
      options: shuffle([correct, ...distractors]),
      answer: correct,
      explanation: `${verb.masu} (Gol. ${verb.group}) → ${meta.label} adalah "${correct}". Aturan: ${meta.ruleHint}`,
    };
  });
}

function makeKanji613Questions(count: number): DariAwalExamQuestion[] {
  const picked = shuffle(KANJI_613_LIST).slice(0, count);
  const allReadings = KANJI_613_LIST.map((k) => `${k.reading} (${k.meaning})`);

  return picked.map((k, idx) => {
    const ans = `${k.reading} (${k.meaning})`;
    return {
      id: `kanji613-${k.id}-${idx}`,
      badge: `Kanji JFT #${k.id}`,
      prompt: k.kanji,
      subPrompt: 'Pilih cara baca dan arti yang tepat untuk Kanji ini:',
      audioText: k.reading,
      isLargeKana: true,
      options: shuffle([ans, ...pickUniqueDistractors(ans, allReadings)]),
      answer: ans,
      explanation: `${k.kanji} dibaca "${k.reading}", artinya "${k.meaning}".`,
    };
  });
}

/**
 * Generates the official Mastery Exam ("Ujian Naik Tahap") for Stages 1..7.
 * Passing >= 80% unlocks the next Stage in the Dari Awal path!
 */
export function generateStageExam(stage: number): DariAwalExamQuestion[] {
  switch (stage) {
    case 1:
      return buildKanaStageExam('hiragana');
    case 2:
      return buildKanaStageExam('katakana');
    case 3:
      return buildStage3Exam();
    case 4:
      return shuffle([
        ...makeKotobaQuestions(1, 10, 6),
        ...makeParticleQuestions(1, 10, 4),
      ]);
    case 5:
      return shuffle([
        ...makeHenkanQuestions(1, 20, ['te', 'nai', 'dict', 'ta'], 5),
        ...makeKotobaQuestions(11, 20, 3),
        ...makeParticleQuestions(11, 20, 2),
      ]);
    case 6:
      return shuffle([
        ...makeKotobaQuestions(1, 25, 4),
        ...makeHenkanQuestions(1, 25, ['te', 'nai', 'dict', 'ta'], 4),
        ...makeParticleQuestions(1, 25, 4),
      ]);
    case 7:
      return shuffle([
        ...makeKanji613Questions(4),
        ...makeHenkanQuestions(1, 50, ['potential', 'passive', 'volitional'], 4),
        ...makeKotobaQuestions(26, 50, 2),
        ...makeParticleQuestions(26, 50, 2),
      ]);
    default:
      return [];
  }
}
