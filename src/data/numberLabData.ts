export type CashierTier = 'hundreds' | 'thousands' | 'man';

export interface NumberBreakdownPart {
  value: string;
  kana: string;
  romaji: string;
  isTrap?: boolean;
}

export interface KonbiniItem {
  nameJp: string;
  nameId: string;
  price: number;
}

export interface CashierQuestion {
  id: string;
  price: number;
  kanaPrice: string;
  romajiPrice: string;
  fullCashierKana: string;
  fullCashierDisplay: string;
  items: KonbiniItem[];
  breakdown: NumberBreakdownPart[];
  options: number[];
}

export interface NumberLabQuizQuestion {
  id: string;
  badge: string;
  prompt: string;
  subPrompt?: string;
  audioText: string;
  clockTime?: { hour: number; minute: number };
  options: string[];
  answer: string;
  explanation: string;
}

export interface CounterRow {
  count: number;
  kanji: string;
  kana: string;
  romaji: string;
  isTrap: boolean;
}

export interface CounterGroup {
  id: string;
  suffixKanji: string;
  suffixKana: string;
  title: string;
  usedFor: string;
  examples: { itemJp: string; itemId: string }[];
  questionWord: { kanji: string; kana: string; romaji: string };
  ruleTip: string;
  rows: CounterRow[];
}

// =========================================================================
// 1. EXACT JAPANESE NUMBER ENGINE (0 .. 99,999) WITH RENDAKU & SOKUON TRAPS
// =========================================================================

const ONES_KANA = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
const ONES_ROMAJI = ['', 'ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyuu'];

const HUNDREDS_KANA: Record<number, { kana: string; romaji: string; trap: boolean }> = {
  1: { kana: 'ひゃく', romaji: 'hyaku', trap: false },
  2: { kana: 'にひゃく', romaji: 'nihyaku', trap: false },
  3: { kana: 'さんびゃく', romaji: 'sanbyaku', trap: true },
  4: { kana: 'よんひゃく', romaji: 'yonhyaku', trap: false },
  5: { kana: 'ごひゃく', romaji: 'gohyaku', trap: false },
  6: { kana: 'ろっぴゃく', romaji: 'roppyaku', trap: true },
  7: { kana: 'ななひゃく', romaji: 'nanahyaku', trap: false },
  8: { kana: 'はっぴゃく', romaji: 'happyaku', trap: true },
  9: { kana: 'きゅうひゃく', romaji: 'kyuuhyaku', trap: false },
};

const THOUSANDS_KANA: Record<number, { kana: string; romaji: string; trap: boolean }> = {
  1: { kana: 'せん', romaji: 'sen', trap: false },
  2: { kana: 'にせん', romaji: 'nisen', trap: false },
  3: { kana: 'さんぜん', romaji: 'sanzen', trap: true },
  4: { kana: 'よんせん', romaji: 'yonsen', trap: false },
  5: { kana: 'ごせん', romaji: 'gosen', trap: false },
  6: { kana: 'ろくせん', romaji: 'rokusen', trap: false },
  7: { kana: 'ななせん', romaji: 'nanasen', trap: false },
  8: { kana: 'はっせん', romaji: 'hassen', trap: true },
  9: { kana: 'きゅうせん', romaji: 'kyuusen', trap: false },
};

export function numberToJapaneseDetailed(n: number): {
  kana: string;
  romaji: string;
  parts: NumberBreakdownPart[];
} {
  if (n <= 0) {
    return {
      kana: 'ゼロ',
      romaji: 'zero',
      parts: [{ value: '0', kana: 'ゼロ', romaji: 'zero' }],
    };
  }

  const parts: NumberBreakdownPart[] = [];
  const man = Math.floor(n / 10000);
  const sen = Math.floor((n % 10000) / 1000);
  const hyaku = Math.floor((n % 1000) / 100);
  const juu = Math.floor((n % 100) / 10);
  const ichi = n % 10;

  if (man > 0) {
    parts.push({
      value: `${(man * 10000).toLocaleString('id-ID')}`,
      kana: `${ONES_KANA[man]}まん`,
      romaji: `${ONES_ROMAJI[man]}man`,
      isTrap: man === 1, // 10,000 must be いちまん (not just まん)
    });
  }

  if (sen > 0) {
    const info = THOUSANDS_KANA[sen];
    parts.push({
      value: `${(sen * 1000).toLocaleString('id-ID')}`,
      kana: info.kana,
      romaji: info.romaji,
      isTrap: info.trap,
    });
  }

  if (hyaku > 0) {
    const info = HUNDREDS_KANA[hyaku];
    parts.push({
      value: `${hyaku * 100}`,
      kana: info.kana,
      romaji: info.romaji,
      isTrap: info.trap,
    });
  }

  if (juu > 0) {
    parts.push({
      value: `${juu * 10}`,
      kana: juu === 1 ? 'じゅう' : `${ONES_KANA[juu]}じゅう`,
      romaji: juu === 1 ? 'juu' : `${ONES_ROMAJI[juu]}juu`,
    });
  }

  if (ichi > 0) {
    parts.push({
      value: `${ichi}`,
      kana: ONES_KANA[ichi],
      romaji: ONES_ROMAJI[ichi],
    });
  }

  return {
    kana: parts.map((p) => p.kana).join(''),
    romaji: parts.map((p) => p.romaji).join(' '),
    parts,
  };
}

// =========================================================================
// 2. KONBINI CASHIER LISTENING GENERATOR
// =========================================================================

const KONBINI_CATALOG: { nameJp: string; nameId: string; min: number; max: number }[] = [
  { nameJp: 'おにぎり (ツナマヨ)', nameId: 'Onigiri Tuna Mayo', min: 130, max: 180 },
  { nameJp: 'りょくちゃ 500ml', nameId: 'Teh Hijau Botol', min: 110, max: 160 },
  { nameJp: 'からあげクン', nameId: 'Ayam Karaage Konbini', min: 230, max: 280 },
  { nameJp: 'サンドイッチ', nameId: 'Sandwich Telur', min: 280, max: 390 },
  { nameJp: 'まくのうちべんとう', nameId: 'Bento Makan Siang', min: 480, max: 680 },
  { nameJp: 'アイスコーヒー (L)', nameId: 'Es Kopi Besar', min: 180, max: 250 },
  { nameJp: 'カップラーメン', nameId: 'Cup Ramen', min: 210, max: 320 },
  { nameJp: 'いちごショートケーキ', nameId: 'Kue Stroberi', min: 350, max: 490 },
  { nameJp: 'ビニールの かさ', nameId: 'Payung Transparan', min: 550, max: 780 },
  { nameJp: 'シャンプー セット', nameId: 'Paket Sampo', min: 890, max: 1480 },
  { nameJp: 'モバイルバッテリー', nameId: 'Powerbank Darurat', min: 2480, max: 3980 },
  { nameJp: 'スニーカー', nameId: 'Sepatu Kets', min: 4800, max: 8900 },
  { nameJp: 'ふゆの ジャケット', nameId: 'Jaket Musim Dingin', min: 9800, max: 18500 },
  { nameJp: 'スーツケース', nameId: 'Koper Kabin', min: 12000, max: 24000 },
  { nameJp: 'ワイヤレス イヤホン', nameId: 'Earphone Wireless', min: 6500, max: 19800 },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateCashierQuestion(tier: CashierTier, index = 0): CashierQuestion {
  let price = 380;

  if (tier === 'hundreds') {
    // Heavily weight 300/600/800 traps so learner masters rendaku!
    const h = Math.random() < 0.65 ? pickRandom([3, 6, 8]) : pickRandom([1, 2, 4, 5, 7, 9]);
    const t = pickRandom([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const o = Math.random() < 0.25 ? pickRandom([5, 8]) : 0;
    price = h * 100 + t * 10 + o;
  } else if (tier === 'thousands') {
    const k = Math.random() < 0.55 ? pickRandom([3, 8, 1]) : pickRandom([2, 4, 5, 6, 7, 9]);
    const h = Math.random() < 0.6 ? pickRandom([3, 6, 8]) : pickRandom([0, 1, 2, 4, 5, 7, 9]);
    const t = pickRandom([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    price = k * 1000 + h * 100 + t * 10;
  } else {
    const m = pickRandom([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const k = Math.random() < 0.55 ? pickRandom([3, 8, 1, 0]) : pickRandom([2, 4, 5, 6, 7, 9]);
    const h = Math.random() < 0.6 ? pickRandom([3, 6, 8, 0]) : pickRandom([1, 2, 4, 5, 7, 9]);
    price = m * 10000 + k * 1000 + h * 100;
  }

  const detailed = numberToJapaneseDetailed(price);
  const kanaPrice = `${detailed.kana}えん`;
  const romajiPrice = `${detailed.romaji} en`;

  // Construct 2-3 realistic receipt items whose prices sum EXACTLY to `price`
  const items: KonbiniItem[] = [];
  if (tier === 'hundreds') {
    const first = pickRandom(KONBINI_CATALOG.slice(0, 6));
    items.push({ nameJp: first.nameJp, nameId: first.nameId, price });
  } else if (tier === 'thousands') {
    const itemA = pickRandom(KONBINI_CATALOG.slice(4, 11));
    const itemB = pickRandom(KONBINI_CATALOG.slice(0, 5));
    const p1 = Math.max(100, Math.round((price * 0.65) / 10) * 10);
    const p2 = price - p1;
    items.push({ nameJp: itemA.nameJp, nameId: itemA.nameId, price: p1 });
    items.push({ nameJp: itemB.nameJp, nameId: itemB.nameId, price: p2 });
  } else {
    const itemA = pickRandom(KONBINI_CATALOG.slice(11));
    const itemB = pickRandom(KONBINI_CATALOG.slice(8, 12));
    const p1 = Math.round((price * 0.7) / 100) * 100;
    const p2 = price - p1;
    items.push({ nameJp: itemA.nameJp, nameId: itemA.nameId, price: p1 });
    items.push({ nameJp: itemB.nameJp, nameId: itemB.nameId, price: p2 });
  }

  // Build tricky distractors (swapped digits, +/- 100, +/- 200, +/- 1000)
  const distractorSet = new Set<number>();
  const deltas =
    tier === 'hundreds'
      ? [-200, -100, 100, 200, -50, 50, 300, -300]
      : tier === 'thousands'
      ? [-2000, -1000, 1000, 2000, -300, 300, -200, 200, 500, -500]
      : [-10000, 10000, -2000, 2000, -5000, 5000, 3000, -3000];

  for (const d of shuffle(deltas)) {
    const cand = price + d;
    if (cand > 50 && cand !== price && distractorSet.size < 3) {
      distractorSet.add(cand);
    }
  }
  while (distractorSet.size < 3) {
    const fallback = price + (distractorSet.size + 1) * (tier === 'man' ? 1000 : 100);
    if (fallback !== price) distractorSet.add(fallback);
  }

  const phrases = [
    {
      kana: `おかいけいは、${kanaPrice}になります。`,
      display: `お会計は、${price.toLocaleString('id-ID')}円になります。`,
    },
    {
      kana: `ごうけい、${kanaPrice}でございます。`,
      display: `合計、${price.toLocaleString('id-ID')}円でございます。`,
    },
    {
      kana: `ぜんぶで、${kanaPrice}です。`,
      display: `全部で、${price.toLocaleString('id-ID')}円です。`,
    },
  ];
  const chosenPhrase = phrases[index % phrases.length];

  return {
    id: `cashier-${tier}-${price}-${Date.now()}-${index}`,
    price,
    kanaPrice,
    romajiPrice,
    fullCashierKana: chosenPhrase.kana,
    fullCashierDisplay: chosenPhrase.display,
    items,
    breakdown: [
      ...detailed.parts,
      { value: '¥', kana: 'えん', romaji: 'en', isTrap: false },
    ],
    options: shuffle([price, ...Array.from(distractorSet)]),
  };
}

// =========================================================================
// 3. CLOCK TIME ENGINE (HOURS 1..12 & MINUTES 0..59 WITH ふん / ぷん TRAPS)
// =========================================================================

export const HOURS_LIST: { hour: number; kana: string; romaji: string; isTrap: boolean; note?: string }[] = [
  { hour: 1, kana: 'いちじ', romaji: 'ichiji', isTrap: false },
  { hour: 2, kana: 'にじ', romaji: 'niji', isTrap: false },
  { hour: 3, kana: 'さんじ', romaji: 'sanji', isTrap: false },
  { hour: 4, kana: 'よじ', romaji: 'yoji', isTrap: true, note: 'Bukan yonji / shiji!' },
  { hour: 5, kana: 'ごじ', romaji: 'goji', isTrap: false },
  { hour: 6, kana: 'ろくじ', romaji: 'rokuji', isTrap: false },
  { hour: 7, kana: 'しちじ', romaji: 'shichiji', isTrap: true, note: 'Wajib shichiji (bukan nanaji)' },
  { hour: 8, kana: 'はちじ', romaji: 'hachiji', isTrap: false },
  { hour: 9, kana: 'くじ', romaji: 'kuji', isTrap: true, note: 'Wajib kuji (bukan kyuuji)' },
  { hour: 10, kana: 'じゅうじ', romaji: 'juuji', isTrap: false },
  { hour: 11, kana: 'じゅういちじ', romaji: 'juuichiji', isTrap: false },
  { hour: 12, kana: 'じゅうにじ', romaji: 'juuniji', isTrap: false },
];

export const MINUTE_UNIT_TRAPS: { min: number; kana: string; romaji: string; isTrap: boolean }[] = [
  { min: 1, kana: 'いっぷん', romaji: 'ippun', isTrap: true },
  { min: 2, kana: 'にふん', romaji: 'nifun', isTrap: false },
  { min: 3, kana: 'さんぷん', romaji: 'sanpun', isTrap: true },
  { min: 4, kana: 'よんぷん', romaji: 'yonpun', isTrap: true },
  { min: 5, kana: 'ごふん', romaji: 'gofun', isTrap: false },
  { min: 6, kana: 'ろっぷん', romaji: 'roppun', isTrap: true },
  { min: 7, kana: 'ななふん', romaji: 'nanafun', isTrap: false },
  { min: 8, kana: 'はっぷん', romaji: 'happun', isTrap: true },
  { min: 9, kana: 'きゅうふん', romaji: 'kyuufun', isTrap: false },
  { min: 10, kana: 'じゅっぷん', romaji: 'juppun', isTrap: true },
  { min: 15, kana: 'じゅうごふん', romaji: 'juugofun', isTrap: false },
  { min: 30, kana: 'さんじゅっぷん (はん)', romaji: 'sanjuppun / han', isTrap: true },
];

export function minuteToJapanese(min: number, preferHan = true): {
  kana: string;
  romaji: string;
  isTrap: boolean;
} {
  if (min === 0) return { kana: '', romaji: '', isTrap: false };
  if (min === 30 && preferHan) return { kana: 'はん', romaji: 'han', isTrap: false };

  const tens = Math.floor(min / 10);
  const ones = min % 10;

  if (ones === 0) {
    const prefixKana = tens === 1 ? '' : ONES_KANA[tens];
    const prefixRomaji = tens === 1 ? '' : ONES_ROMAJI[tens];
    return {
      kana: `${prefixKana}じゅっぷん`,
      romaji: `${prefixRomaji}juppun`,
      isTrap: true,
    };
  }

  const unit = MINUTE_UNIT_TRAPS.find((m) => m.min === ones)!;
  if (tens === 0) {
    return { kana: unit.kana, romaji: unit.romaji, isTrap: unit.isTrap };
  }
  const tenKana = tens === 1 ? 'じゅう' : `${ONES_KANA[tens]}じゅう`;
  const tenRomaji = tens === 1 ? 'juu' : `${ONES_ROMAJI[tens]}juu`;
  return {
    kana: `${tenKana}${unit.kana}`,
    romaji: `${tenRomaji} ${unit.romaji}`,
    isTrap: unit.isTrap,
  };
}

export function timeToJapanese(hour: number, minute: number, preferHan = false): {
  display: string;
  kana: string;
  romaji: string;
  trapNote?: string;
} {
  const h = HOURS_LIST.find((x) => x.hour === hour) || HOURS_LIST[0];
  const m = minuteToJapanese(minute, preferHan);
  const display = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const traps: string[] = [];
  if (h.isTrap) traps.push(`${hour}時 = ${h.kana}`);
  if (m.isTrap) traps.push(`${minute}分 = ${m.kana} (pakai ぷん!)`);
  return {
    display,
    kana: `${h.kana}${m.kana}`,
    romaji: m.romaji ? `${h.romaji} ${m.romaji}` : h.romaji,
    trapNote: traps.length > 0 ? traps.join(' · ') : undefined,
  };
}

export function generateTimeQuiz(count = 10): NumberLabQuizQuestion[] {
  const presetTimes: [number, number][] = [
    [4, 0], [7, 0], [9, 0], [4, 30], [7, 15], [9, 10],
    [1, 1], [3, 6], [6, 8], [8, 3], [10, 4], [2, 20],
    [11, 40], [5, 45], [12, 30], [7, 50], [9, 6], [4, 10],
  ];
  const picked = shuffle(presetTimes).slice(0, count);

  return picked.map(([hour, minute], idx) => {
    const useHan = minute === 30 && idx % 2 === 0;
    const t = timeToJapanese(hour, minute, useHan);

    if (idx % 2 === 0) {
      // Listening mode -> pick digital time
      const distractors = new Set<string>();
      const candidateShifts: [number, number][] = [
        [hour === 4 ? 7 : 4, minute],
        [hour === 9 ? 7 : 9, minute],
        [hour, (minute + 10) % 60],
        [(hour % 12) + 1, minute],
        [hour, minute === 30 ? 15 : 30],
      ];
      for (const [dh, dm] of shuffle(candidateShifts)) {
        const dStr = `${String(dh).padStart(2, '0')}:${String(dm).padStart(2, '0')}`;
        if (dStr !== t.display && distractors.size < 3) distractors.add(dStr);
      }
      return {
        id: `time-listen-${idx}-${hour}-${minute}`,
        badge: 'Listening Jam & Menit',
        prompt: '🔊 Dengarkan jam yang diucapkan',
        subPrompt: 'Pilih jam digital yang tepat sesuai audio:',
        audioText: t.kana,
        options: shuffle([t.display, ...Array.from(distractors)]),
        answer: t.display,
        explanation: `${t.display} dibaca "${t.kana}" (${t.romaji}). ${t.trapNote ? `Catatan: ${t.trapNote}` : ''}`,
      };
    }

    // Visual Clock -> pick Hiragana reading (with tricky fun/pun distractors!)
    const wrongKanas = new Set<string>();
    const hObj = HOURS_LIST.find((x) => x.hour === hour)!;
    const mStr = minuteToJapanese(minute, useHan).kana;
    if (hour === 4) wrongKanas.add(`よんじ${mStr}`);
    if (hour === 7) wrongKanas.add(`ななじ${mStr}`);
    if (hour === 9) wrongKanas.add(`きゅうじ${mStr}`);
    if (mStr.endsWith('ぷん')) wrongKanas.add(`${hObj.kana}${mStr.slice(0, -2)}ふん`);
    if (mStr.endsWith('ふん')) wrongKanas.add(`${hObj.kana}${mStr.slice(0, -2)}ぷん`);
    if (mStr.includes('っ')) wrongKanas.add(`${hObj.kana}${mStr.replace('っ', '')}`);
    wrongKanas.add(timeToJapanese((hour % 12) + 1, minute, useHan).kana);
    wrongKanas.add(timeToJapanese(hour, (minute + 5) % 60, false).kana);
    wrongKanas.add(timeToJapanese(hour === 1 ? 2 : hour - 1, minute, useHan).kana);
    wrongKanas.delete(t.kana);

    return {
      id: `time-read-${idx}-${hour}-${minute}`,
      badge: 'Baca Jam & Menit Jebakan',
      prompt: t.display,
      subPrompt: 'Bagaimana cara membaca jam ini dalam bahasa Jepang?',
      audioText: t.kana,
      clockTime: { hour, minute },
      options: shuffle([t.kana, ...Array.from(wrongKanas).slice(0, 3)]),
      answer: t.kana,
      explanation: `${t.display} dibaca "${t.kana}" (${t.romaji}). ${t.trapNote ? `Perhatikan: ${t.trapNote}` : ''}`,
    };
  });
}

// =========================================================================
// 4. JAPANESE DATES (1..31) & MONTHS (1..12) WITH IRREGULAR DAY TRAPS
// =========================================================================

export const JAPANESE_MONTHS: { num: number; kanji: string; kana: string; romaji: string; isTrap: boolean }[] = [
  { num: 1, kanji: '1月', kana: 'いちがつ', romaji: 'ichigatsu', isTrap: false },
  { num: 2, kanji: '2月', kana: 'にがつ', romaji: 'nigatsu', isTrap: false },
  { num: 3, kanji: '3月', kana: 'さんがつ', romaji: 'sangatsu', isTrap: false },
  { num: 4, kanji: '4月', kana: 'しがつ', romaji: 'shigatsu', isTrap: true },
  { num: 5, kanji: '5月', kana: 'ごがつ', romaji: 'gogatsu', isTrap: false },
  { num: 6, kanji: '6月', kana: 'ろくがつ', romaji: 'rokugatsu', isTrap: false },
  { num: 7, kanji: '7月', kana: 'しちがつ', romaji: 'shichigatsu', isTrap: true },
  { num: 8, kanji: '8月', kana: 'はちがつ', romaji: 'hachigatsu', isTrap: false },
  { num: 9, kanji: '9月', kana: 'くがつ', romaji: 'kugatsu', isTrap: true },
  { num: 10, kanji: '10月', kana: 'じゅうがつ', romaji: 'juugatsu', isTrap: false },
  { num: 11, kanji: '11月', kana: 'じゅういちがつ', romaji: 'juuichigatsu', isTrap: false },
  { num: 12, kanji: '12月', kana: 'じゅうにがつ', romaji: 'juunigatsu', isTrap: false },
];

export const JAPANESE_DATES: { day: number; kanji: string; kana: string; romaji: string; isTrap: boolean }[] = [
  { day: 1, kanji: '1日', kana: 'ついたち', romaji: 'tsuitachi', isTrap: true },
  { day: 2, kanji: '2日', kana: 'ふつか', romaji: 'futsuka', isTrap: true },
  { day: 3, kanji: '3日', kana: 'みっか', romaji: 'mikka', isTrap: true },
  { day: 4, kanji: '4日', kana: 'よっか', romaji: 'yokka', isTrap: true },
  { day: 5, kanji: '5日', kana: 'いつか', romaji: 'itsuka', isTrap: true },
  { day: 6, kanji: '6日', kana: 'むいか', romaji: 'muika', isTrap: true },
  { day: 7, kanji: '7日', kana: 'なのか', romaji: 'nanoka', isTrap: true },
  { day: 8, kanji: '8日', kana: 'ようか', romaji: 'youka', isTrap: true },
  { day: 9, kanji: '9日', kana: 'ここのか', romaji: 'kokonoka', isTrap: true },
  { day: 10, kanji: '10日', kana: 'とおか', romaji: 'tooka', isTrap: true },
  { day: 11, kanji: '11日', kana: 'じゅういちにち', romaji: 'juuichinichi', isTrap: false },
  { day: 12, kanji: '12日', kana: 'じゅうににち', romaji: 'juuninichi', isTrap: false },
  { day: 13, kanji: '13日', kana: 'じゅうさんにち', romaji: 'juusannichi', isTrap: false },
  { day: 14, kanji: '14日', kana: 'じゅうよっか', romaji: 'juuyokka', isTrap: true },
  { day: 15, kanji: '15日', kana: 'じゅうごにち', romaji: 'juugonichi', isTrap: false },
  { day: 16, kanji: '16日', kana: 'じゅうろくにち', romaji: 'juurokunichi', isTrap: false },
  { day: 17, kanji: '17日', kana: 'じゅうしちにち', romaji: 'juushichinichi', isTrap: false },
  { day: 18, kanji: '18日', kana: 'じゅうはちにち', romaji: 'juuhachinichi', isTrap: false },
  { day: 19, kanji: '19日', kana: 'じゅうくにち', romaji: 'juukunichi', isTrap: false },
  { day: 20, kanji: '20日', kana: 'はつか', romaji: 'hatsuka', isTrap: true },
  { day: 21, kanji: '21日', kana: 'にじゅういちにち', romaji: 'nijuuichinichi', isTrap: false },
  { day: 22, kanji: '22日', kana: 'にじゅうににち', romaji: 'nijuuninichi', isTrap: false },
  { day: 23, kanji: '23日', kana: 'にじゅうさんにち', romaji: 'nijuusannichi', isTrap: false },
  { day: 24, kanji: '24日', kana: 'にじゅうよっか', romaji: 'nijuuyokka', isTrap: true },
  { day: 25, kanji: '25日', kana: 'にじゅうごにち', romaji: 'nijuugonichi', isTrap: false },
  { day: 26, kanji: '26日', kana: 'にじゅうろくにち', romaji: 'nijuurokunichi', isTrap: false },
  { day: 27, kanji: '27日', kana: 'にじゅうしちにち', romaji: 'nijuushichinichi', isTrap: false },
  { day: 28, kanji: '28日', kana: 'にじゅうはちにち', romaji: 'nijuuhachinichi', isTrap: false },
  { day: 29, kanji: '29日', kana: 'にじゅうくにち', romaji: 'nijuukunichi', isTrap: false },
  { day: 30, kanji: '30日', kana: 'さんじゅうにち', romaji: 'sanjuunichi', isTrap: false },
  { day: 31, kanji: '31日', kana: 'さんじゅういちにち', romaji: 'sanjuuichinichi', isTrap: false },
];

export interface JapaneseWeekday {
  id: number; // 0 = Senin .. 6 = Minggu
  kanji: string;
  shortKanji: string;
  kana: string;
  romaji: string;
  meaning: string;
  element: string;
  tip: string;
}

export const JAPANESE_DAYS_OF_WEEK: JapaneseWeekday[] = [
  { id: 0, kanji: '月曜日', shortKanji: '月', kana: 'げつようび', romaji: 'getsuyoubi', meaning: 'Senin', element: 'Bulan (月)', tip: 'Senin = Moon-day (月 = bulan) → げつようび' },
  { id: 1, kanji: '火曜日', shortKanji: '火', kana: 'かようび', romaji: 'kayoubi', meaning: 'Selasa', element: 'Api (火)', tip: 'Selasa penuh semangat membara seperti Api (火 = か)' },
  { id: 2, kanji: '水曜日', shortKanji: '水', kana: 'すいようび', romaji: 'suiyoubi', meaning: 'Rabu', element: 'Air (水)', tip: 'Rabu tengah minggu adem seperti Air (水 = すい)' },
  { id: 3, kanji: '木曜日', shortKanji: '木', kana: 'もくようび', romaji: 'mokuyoubi', meaning: 'Kamis', element: 'Pohon (木)', tip: 'Kamis tumbuh kuat seperti Pohon (木 = もく)' },
  { id: 4, kanji: '金曜日', shortKanji: '金', kana: 'きんようび', romaji: 'kinyoubi', meaning: 'Jumat', element: 'Emas (金)', tip: 'Jumat hari gajian / weekend = Emas (金 = きん)' },
  { id: 5, kanji: '土曜日', shortKanji: '土', kana: 'どようび', romaji: 'doyoubi', meaning: 'Sabtu', element: 'Tanah (土)', tip: 'Sabtu santai di Bumi/Tanah (土 = ど)' },
  { id: 6, kanji: '日曜日', shortKanji: '日', kana: 'にちようび', romaji: 'nichiyoubi', meaning: 'Minggu', element: 'Matahari (日)', tip: 'Minggu = Sun-day (日 = matahari) → にちようび' },
];

export interface RelativeDayItem {
  kanji: string;
  kana: string;
  romaji: string;
  meaning: string;
  group: 'day' | 'week';
}

export const RELATIVE_DAYS: RelativeDayItem[] = [
  { kanji: '一昨日', kana: 'おととい', romaji: 'ototoi', meaning: '2 hari lalu (kemarin lusa)', group: 'day' },
  { kanji: '昨日', kana: 'きのう', romaji: 'kinou', meaning: 'Kemarin', group: 'day' },
  { kanji: '今日', kana: 'きょう', romaji: 'kyou', meaning: 'Hari ini', group: 'day' },
  { kanji: '明日', kana: 'あした', romaji: 'ashita', meaning: 'Besok', group: 'day' },
  { kanji: '明後日', kana: 'あさって', romaji: 'asatte', meaning: 'Lusa (2 hari lagi)', group: 'day' },
  { kanji: '先週', kana: 'せんしゅう', romaji: 'senshuu', meaning: 'Minggu lalu', group: 'week' },
  { kanji: '今週', kana: 'こんしゅう', romaji: 'konshuu', meaning: 'Minggu ini', group: 'week' },
  { kanji: '来週', kana: 'らいしゅう', romaji: 'raishuu', meaning: 'Minggu depan', group: 'week' },
];

export function generateDateQuiz(count = 10): NumberLabQuizQuestion[] {
  const monthShorts = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const trapDays = shuffle(JAPANESE_DATES.filter((d) => d.isTrap));
  const shuffledDays = shuffle(JAPANESE_DAYS_OF_WEEK);
  const shuffledRel = shuffle(RELATIVE_DAYS);
  const qs: NumberLabQuizQuestion[] = [];

  // 1) 2 Full Combo Listening: Bulan + Tanggal + Hari!
  for (let i = 0; i < 2; i++) {
    const m = pickRandom(JAPANESE_MONTHS);
    const d = trapDays[i % trapDays.length];
    const w = shuffledDays[i % shuffledDays.length];
    const comboDisplay = `${w.meaning}, ${d.day} ${monthShorts[m.num]} (${m.num}月${d.day}日・${w.shortKanji})`;
    const distractors = new Set<string>();
    const swapDay = d.day === 4 ? 8 : d.day === 8 ? 4 : d.day === 2 ? 20 : d.day === 20 ? 2 : (d.day % 10) + 1;
    const altW = JAPANESE_DAYS_OF_WEEK[(w.id + 2) % 7];
    const altM = m.num === 4 ? 7 : m.num === 7 ? 9 : (m.num % 12) + 1;
    const candidates = [
      `${altW.meaning}, ${d.day} ${monthShorts[m.num]} (${m.num}月${d.day}日・${altW.shortKanji})`,
      `${w.meaning}, ${swapDay} ${monthShorts[m.num]} (${m.num}月${swapDay}日・${w.shortKanji})`,
      `${altW.meaning}, ${swapDay} ${monthShorts[altM]} (${altM}月${swapDay}日・${altW.shortKanji})`,
    ];
    for (const c of candidates) {
      if (c !== comboDisplay && distractors.size < 3) distractors.add(c);
    }
    qs.push({
      id: `date-combo-${i}-${m.num}-${d.day}-${w.id}`,
      badge: 'Listening Bulan + Tanggal + Hari',
      prompt: '🔊 Dengarkan tanggal & hari lengkap berikut',
      subPrompt: 'Pilih hari, bulan, dan tanggal yang sesuai dengan audio:',
      audioText: `${m.kana}${d.kana}、${w.kana}`,
      options: shuffle([comboDisplay, ...Array.from(distractors)]),
      answer: comboDisplay,
      explanation: `${m.kanji}${d.kanji} (${w.shortKanji}) dibaca "${m.kana} ${d.kana} ${w.kana}" = ${w.meaning}, ${d.day} ${monthShorts[m.num]}.`,
    });
  }

  // 2) 3 Weekday questions (Kanji/Audio -> Indonesian & Indonesian -> Kana)
  for (let i = 0; i < 3; i++) {
    const w = shuffledDays[(i + 2) % shuffledDays.length];
    if (i % 2 === 0) {
      const distractors = shuffle(
        JAPANESE_DAYS_OF_WEEK.filter((x) => x.id !== w.id).map((x) => `${x.meaning} (${x.element})`)
      ).slice(0, 3);
      const ans = `${w.meaning} (${w.element})`;
      qs.push({
        id: `day-read-${i}-${w.id}`,
        badge: 'Hari (曜日)',
        prompt: `${w.kanji}（${w.kana}）`,
        subPrompt: 'Hari apakah ini?',
        audioText: w.kana,
        options: shuffle([ans, ...distractors]),
        answer: ans,
        explanation: `${w.kanji} (${w.kana} / ${w.romaji}) = Hari ${w.meaning}. Tips: ${w.tip}`,
      });
    } else {
      const distractors = shuffle(
        JAPANESE_DAYS_OF_WEEK.filter((x) => x.id !== w.id).map((x) => `${x.kana} (${x.kanji})`)
      ).slice(0, 3);
      const ans = `${w.kana} (${w.kanji})`;
      qs.push({
        id: `day-find-${i}-${w.id}`,
        badge: 'Pilih Hari (曜日)',
        prompt: `Hari ${w.meaning}`,
        subPrompt: `Petunjuk elemen: ${w.element} — pilih bahasa Jepangnya:`,
        audioText: w.kana,
        options: shuffle([ans, ...distractors]),
        answer: ans,
        explanation: `Hari ${w.meaning} adalah ${w.kana} (${w.kanji} / ${w.romaji}). ${w.tip}`,
      });
    }
  }

  // 3) 2 Relative Day / Week questions (きのう, あした, あさって, らいしゅう...)
  for (let i = 0; i < 2; i++) {
    const rel = shuffledRel[i];
    const distractors = shuffle(
      RELATIVE_DAYS.filter((x) => x.kana !== rel.kana).map((x) => x.meaning)
    ).slice(0, 3);
    qs.push({
      id: `rel-day-${i}-${rel.kana}`,
      badge: 'Hari & Minggu Relatif',
      prompt: `${rel.kana} (${rel.kanji})`,
      subPrompt: `(${rel.romaji}) — Apa artinya?`,
      audioText: rel.kana,
      options: shuffle([rel.meaning, ...distractors]),
      answer: rel.meaning,
      explanation: `${rel.kana} (${rel.kanji} / ${rel.romaji}) berarti "${rel.meaning}".`,
    });
  }

  // 4) 3 Trap Date questions (よっか vs ようか, ついたち, はつか, じゅうよっか...)
  for (let i = 0; i < 3; i++) {
    const d = trapDays[(i + 2) % trapDays.length];
    if (i % 2 === 0) {
      const distractors = shuffle(
        JAPANESE_DATES.filter((x) => x.day !== d.day && x.isTrap).map((x) => x.kana)
      ).slice(0, 3);
      qs.push({
        id: `date-read-${i}-${d.day}`,
        badge: 'Tanggal Jebakan (1–24)',
        prompt: `Tanggal ${d.day} (${d.kanji})`,
        subPrompt: 'Bagaimana cara membaca tanggal ini? (Awas tertukar よっか vs ようか!)',
        audioText: d.kana,
        options: shuffle([d.kana, ...distractors]),
        answer: d.kana,
        explanation: `Tanggal ${d.day} (${d.kanji}) wajib dibaca "${d.kana}" (${d.romaji}).`,
      });
    } else {
      const distractors = shuffle(
        JAPANESE_DATES.filter((x) => x.day !== d.day && x.isTrap).map((x) => `Tanggal ${x.day} (${x.kanji})`)
      ).slice(0, 3);
      const ans = `Tanggal ${d.day} (${d.kanji})`;
      qs.push({
        id: `date-pick-${i}-${d.day}`,
        badge: 'Tebak Tanggal',
        prompt: d.kana,
        subPrompt: `(${d.romaji}) — Tanggal berapakah ini?`,
        audioText: d.kana,
        options: shuffle([ans, ...distractors]),
        answer: ans,
        explanation: `"${d.kana}" (${d.romaji}) adalah Tanggal ${d.day} (${d.kanji}).`,
      });
    }
  }

  return shuffle(qs).slice(0, count);
}

// =========================================================================
// 5. ESSENTIAL COUNTERS (JOSUUSHI — 8 CORE N5/N4 COUNTERS)
// =========================================================================

export const COUNTER_GROUPS: CounterGroup[] = [
  {
    id: 'tsu',
    suffixKanji: '〜つ',
    suffixKana: 'つ',
    title: 'Benda Umum (1–10)',
    usedFor: 'Benda umum (buah, pesanan, tas, koper, pertanyaan) — penyelamat saat lupa counter spesifik!',
    examples: [
      { itemJp: 'りんご', itemId: 'apel' },
      { itemJp: 'みかん', itemId: 'jeruk' },
      { itemJp: 'ケーキ', itemId: 'kue' },
    ],
    questionWord: { kanji: 'いくつ', kana: 'いくつ', romaji: 'ikutsu' },
    ruleTip: 'Seluruh 1–10 memakai bacaan asli Jepang (Wago). Di atas 10 kembali pakai angka biasa (11, 12...).',
    rows: [
      { count: 1, kanji: '一つ', kana: 'ひとつ', romaji: 'hitotsu', isTrap: true },
      { count: 2, kanji: '二つ', kana: 'ふたつ', romaji: 'futatsu', isTrap: true },
      { count: 3, kanji: '三つ', kana: 'みっつ', romaji: 'mittsu', isTrap: true },
      { count: 4, kanji: '四つ', kana: 'よっつ', romaji: 'yottsu', isTrap: true },
      { count: 5, kanji: '五つ', kana: 'いつつ', romaji: 'itsutsu', isTrap: true },
      { count: 6, kanji: '六つ', kana: 'むっつ', romaji: 'muttsu', isTrap: true },
      { count: 7, kanji: '七つ', kana: 'ななつ', romaji: 'nanatsu', isTrap: true },
      { count: 8, kanji: '八つ', kana: 'やっつ', romaji: 'yattsu', isTrap: true },
      { count: 9, kanji: '九つ', kana: 'ここのつ', romaji: 'kokonotsu', isTrap: true },
      { count: 10, kanji: '十', kana: 'とお', romaji: 'too', isTrap: true },
    ],
  },
  {
    id: 'nin',
    suffixKanji: '〜人',
    suffixKana: 'にん',
    title: 'Orang (人)',
    usedFor: 'Menghitung jumlah orang, anggota keluarga, tamu restoran, dan teman.',
    examples: [
      { itemJp: 'かぞく', itemId: 'keluarga' },
      { itemJp: 'がくせい', itemId: 'pelajar' },
      { itemJp: 'ともだち', itemId: 'teman' },
    ],
    questionWord: { kanji: '何人', kana: 'なんにん', romaji: 'nannin' },
    ruleTip: 'Wajib hafal 3 jebakan: 1 orang = ひとり, 2 orang = ふたり, 4 orang = よにん (bukan yonnin!).',
    rows: [
      { count: 1, kanji: '一人', kana: 'ひとり', romaji: 'hitori', isTrap: true },
      { count: 2, kanji: '二人', kana: 'ふたり', romaji: 'futari', isTrap: true },
      { count: 3, kanji: '三人', kana: 'さんにん', romaji: 'sannin', isTrap: false },
      { count: 4, kanji: '四人', kana: 'よにん', romaji: 'yonin', isTrap: true },
      { count: 5, kanji: '五人', kana: 'ごにん', romaji: 'gonin', isTrap: false },
      { count: 6, kanji: '六人', kana: 'ろくにん', romaji: 'rokunin', isTrap: false },
      { count: 7, kanji: '七人', kana: 'しちにん / ななにん', romaji: 'shichinin / nananin', isTrap: false },
      { count: 8, kanji: '八人', kana: 'はちにん', romaji: 'hachinin', isTrap: false },
      { count: 9, kanji: '九人', kana: 'きゅうにん', romaji: 'kyuunin', isTrap: false },
      { count: 10, kanji: '十人', kana: 'じゅうにん', romaji: 'juunin', isTrap: false },
    ],
  },
  {
    id: 'hon',
    suffixKanji: '〜本',
    suffixKana: 'ほん',
    title: 'Benda Panjang (本)',
    usedFor: 'Botol, payung, pulpen, pensil, pisang, pohon, jalan, kereta, hingga film.',
    examples: [
      { itemJp: 'かさ', itemId: 'payung' },
      { itemJp: 'ボールペン', itemId: 'pulpen' },
      { itemJp: 'バナナ', itemId: 'pisang' },
    ],
    questionWord: { kanji: '何本', kana: 'なんぼん', romaji: 'nanbon' },
    ruleTip: 'Pola H→B/P super penting! 1/6/8/10 jadi っぽん (いっぽん, ろっぽん, はっぽん, じゅっぽん), 3 & 何 jadi ぼん (さんぼん, なんぼん)!',
    rows: [
      { count: 1, kanji: '一本', kana: 'いっぽん', romaji: 'ippon', isTrap: true },
      { count: 2, kanji: '二本', kana: 'にほん', romaji: 'nihon', isTrap: false },
      { count: 3, kanji: '三本', kana: 'さんぼん', romaji: 'sanbon', isTrap: true },
      { count: 4, kanji: '四本', kana: 'よんほん', romaji: 'yonhon', isTrap: false },
      { count: 5, kanji: '五本', kana: 'ごほん', romaji: 'gohon', isTrap: false },
      { count: 6, kanji: '六本', kana: 'ろっぽん', romaji: 'roppon', isTrap: true },
      { count: 7, kanji: '七本', kana: 'ななほん', romaji: 'nanahon', isTrap: false },
      { count: 8, kanji: '八本', kana: 'はっぽん', romaji: 'happon', isTrap: true },
      { count: 9, kanji: '九本', kana: 'きゅうほん', romaji: 'kyuuhon', isTrap: false },
      { count: 10, kanji: '十本', kana: 'じゅっぽん', romaji: 'juppon', isTrap: true },
    ],
  },
  {
    id: 'mai',
    suffixKanji: '〜枚',
    suffixKana: 'まい',
    title: 'Benda Tipis / Pipih (枚)',
    usedFor: 'Kertas, perangko, tiket, kartu, foto, kemeja/baju, piring datar.',
    examples: [
      { itemJp: 'きっぷ', itemId: 'tiket' },
      { itemJp: 'しゃしん', itemId: 'foto' },
      { itemJp: 'シャツ', itemId: 'kemeja' },
    ],
    questionWord: { kanji: '何枚', kana: 'なんまい', romaji: 'nanmai' },
    ruleTip: 'Kabar baik! 〜枚 100% reguler tanpa perubahan bunyi apa pun (いちまい 〜 じゅうまい).',
    rows: [
      { count: 1, kanji: '一枚', kana: 'いちまい', romaji: 'ichimai', isTrap: false },
      { count: 2, kanji: '二枚', kana: 'にまい', romaji: 'nimai', isTrap: false },
      { count: 3, kanji: '三枚', kana: 'さんまい', romaji: 'sanmai', isTrap: false },
      { count: 4, kanji: '四枚', kana: 'よんまい', romaji: 'yonmai', isTrap: false },
      { count: 5, kanji: '五枚', kana: 'ごまい', romaji: 'gomai', isTrap: false },
      { count: 6, kanji: '六枚', kana: 'ろくまい', romaji: 'rokumai', isTrap: false },
      { count: 7, kanji: '七枚', kana: 'ななまい', romaji: 'nanamai', isTrap: false },
      { count: 8, kanji: '八枚', kana: 'はちまい', romaji: 'hachimai', isTrap: false },
      { count: 9, kanji: '九枚', kana: 'きゅうまい', romaji: 'kyuumai', isTrap: false },
      { count: 10, kanji: '十枚', kana: 'じゅうまい', romaji: 'juumai', isTrap: false },
    ],
  },
  {
    id: 'dai',
    suffixKanji: '〜台',
    suffixKana: 'だい',
    title: 'Mesin & Kendaraan (台)',
    usedFor: 'Mobil, sepeda, motor, komputer, HP, TV, kulkas, mesin pabrik.',
    examples: [
      { itemJp: 'くるま', itemId: 'mobil' },
      { itemJp: 'パソコン', itemId: 'laptop/PC' },
      { itemJp: 'じてんしゃ', itemId: 'sepeda' },
    ],
    questionWord: { kanji: '何台', kana: 'なんだい', romaji: 'nandai' },
    ruleTip: 'Juga 100% reguler tanpa jebakan! Tinggal gabung angka + だい.',
    rows: [
      { count: 1, kanji: '一台', kana: 'いちだい', romaji: 'ichidai', isTrap: false },
      { count: 2, kanji: '二台', kana: 'にだい', romaji: 'nidai', isTrap: false },
      { count: 3, kanji: '三台', kana: 'さんだい', romaji: 'sandai', isTrap: false },
      { count: 4, kanji: '四台', kana: 'よんだい', romaji: 'yondai', isTrap: false },
      { count: 5, kanji: '五台', kana: 'ごだい', romaji: 'godai', isTrap: false },
      { count: 6, kanji: '六台', kana: 'ろくだい', romaji: 'rokudai', isTrap: false },
      { count: 7, kanji: '七台', kana: 'ななだい', romaji: 'nanadai', isTrap: false },
      { count: 8, kanji: '八台', kana: 'はちだい', romaji: 'hachidai', isTrap: false },
      { count: 9, kanji: '九台', kana: 'きゅうだい', romaji: 'kyuudai', isTrap: false },
      { count: 10, kanji: '十台', kana: 'じゅうだい', romaji: 'juudai', isTrap: false },
    ],
  },
  {
    id: 'ko',
    suffixKanji: '〜個',
    suffixKana: 'こ',
    title: 'Benda Kecil Bulat/Kotak (個)',
    usedFor: 'Telur, apel, onigiri, permen, kotak kecil, baterai, komponen kecil.',
    examples: [
      { itemJp: 'たまご', itemId: 'telur' },
      { itemJp: 'おにぎり', itemId: 'onigiri' },
      { itemJp: 'あめ', itemId: 'permen' },
    ],
    questionWord: { kanji: '何個', kana: 'なんこ', romaji: 'nanko' },
    ruleTip: 'Angka 1, 6, 8, 10 berubah pakai konsonan ganda っこ: いっこ, ろっこ, はっこ, じゅっこ!',
    rows: [
      { count: 1, kanji: '一個', kana: 'いっこ', romaji: 'ikko', isTrap: true },
      { count: 2, kanji: '二個', kana: 'にこ', romaji: 'niko', isTrap: false },
      { count: 3, kanji: '三個', kana: 'さんこ', romaji: 'sanko', isTrap: false },
      { count: 4, kanji: '四個', kana: 'よんこ', romaji: 'yonko', isTrap: false },
      { count: 5, kanji: '五個', kana: 'ごこ', romaji: 'goko', isTrap: false },
      { count: 6, kanji: '六個', kana: 'ろっこ', romaji: 'rokko', isTrap: true },
      { count: 7, kanji: '七個', kana: 'ななこ', romaji: 'nanako', isTrap: false },
      { count: 8, kanji: '八個', kana: 'はっこ', romaji: 'hakko', isTrap: true },
      { count: 9, kanji: '九個', kana: 'きゅうこ', romaji: 'kyuuko', isTrap: false },
      { count: 10, kanji: '十個', kana: 'じゅっこ', romaji: 'jukko', isTrap: true },
    ],
  },
  {
    id: 'hiki',
    suffixKanji: '〜匹',
    suffixKana: 'ひき',
    title: 'Hewan Kecil (匹)',
    usedFor: 'Kucing, anjing, ikan, kelinci, serangga, hewan peliharaan.',
    examples: [
      { itemJp: 'ねこ', itemId: 'kucing' },
      { itemJp: 'いぬ', itemId: 'anjing' },
      { itemJp: 'さかな', itemId: 'ikan' },
    ],
    questionWord: { kanji: '何匹', kana: 'なんびき', romaji: 'nanbiki' },
    ruleTip: 'Polanya KEMBAR dengan 〜本! 1/6/8/10 jadi っぴき (いっぴき, ろっぴき, はっぴき, じゅっぴき), 3 & 何 jadi びき (さんびき, なんびき)!',
    rows: [
      { count: 1, kanji: '一匹', kana: 'いっぴき', romaji: 'ippiki', isTrap: true },
      { count: 2, kanji: '二匹', kana: 'にひき', romaji: 'nihiki', isTrap: false },
      { count: 3, kanji: '三匹', kana: 'さんびき', romaji: 'sanbiki', isTrap: true },
      { count: 4, kanji: '四匹', kana: 'よんひき', romaji: 'yonhiki', isTrap: false },
      { count: 5, kanji: '五匹', kana: 'ごひき', romaji: 'gohiki', isTrap: false },
      { count: 6, kanji: '六匹', kana: 'ろっぴき', romaji: 'roppiki', isTrap: true },
      { count: 7, kanji: '七匹', kana: 'ななひき', romaji: 'nanahiki', isTrap: false },
      { count: 8, kanji: '八匹', kana: 'はっぴき', romaji: 'happiki', isTrap: true },
      { count: 9, kanji: '九匹', kana: 'きゅうひき', romaji: 'kyuuhiki', isTrap: false },
      { count: 10, kanji: '十匹', kana: 'じゅっぴき', romaji: 'juppiki', isTrap: true },
    ],
  },
  {
    id: 'hai',
    suffixKanji: '〜杯',
    suffixKana: 'はい',
    title: 'Gelas & Mangkuk (杯)',
    usedFor: 'Kopi, teh, air, bir, semangkuk ramen, semangkuk nasi — wajib saat pesan di restoran!',
    examples: [
      { itemJp: 'コーヒー', itemId: 'kopi' },
      { itemJp: 'ラーメン', itemId: 'ramen' },
      { itemJp: 'みず', itemId: 'air minum' },
    ],
    questionWord: { kanji: '何杯', kana: 'なんばい', romaji: 'nanbai' },
    ruleTip: 'Lagi-lagi KEMBAR dengan 〜本 & 〜匹! 1/6/8/10 jadi っぱい (いっぱい, ろっぱい, はっぱい, じゅっぱい), 3 & 何 jadi ばい (さんばい, なんばい)!',
    rows: [
      { count: 1, kanji: '一杯', kana: 'いっぱい', romaji: 'ippai', isTrap: true },
      { count: 2, kanji: '二杯', kana: 'にはい', romaji: 'nihai', isTrap: false },
      { count: 3, kanji: '三杯', kana: 'さんばい', romaji: 'sanbai', isTrap: true },
      { count: 4, kanji: '四杯', kana: 'よんはい', romaji: 'yonhai', isTrap: false },
      { count: 5, kanji: '五杯', kana: 'ごはい', romaji: 'gohai', isTrap: false },
      { count: 6, kanji: '六杯', kana: 'ろっぱい', romaji: 'roppai', isTrap: true },
      { count: 7, kanji: '七杯', kana: 'ななはい', romaji: 'nanahai', isTrap: false },
      { count: 8, kanji: '八杯', kana: 'はっぱい', romaji: 'happai', isTrap: true },
      { count: 9, kanji: '九杯', kana: 'きゅうはい', romaji: 'kyuuhai', isTrap: false },
      { count: 10, kanji: '十杯', kana: 'じゅっぱい', romaji: 'juppai', isTrap: true },
    ],
  },
];

export function generateCounterQuiz(count = 10): NumberLabQuizQuestion[] {
  const scenarios: {
    groupId: string;
    num: number;
    objectLabel: string;
    type: 'match-object' | 'sound-trap';
  }[] = [
    { groupId: 'nin', num: 1, objectLabel: '1 orang teman (ともだち)', type: 'sound-trap' },
    { groupId: 'nin', num: 2, objectLabel: '2 orang pelajar (がくせい)', type: 'sound-trap' },
    { groupId: 'nin', num: 4, objectLabel: '4 anggota keluarga (かぞく)', type: 'sound-trap' },
    { groupId: 'hon', num: 1, objectLabel: '1 buah payung (かさ)', type: 'match-object' },
    { groupId: 'hon', num: 3, objectLabel: '3 batang pulpen (ボールペン)', type: 'sound-trap' },
    { groupId: 'hon', num: 6, objectLabel: '6 buah pisang (バナナ)', type: 'sound-trap' },
    { groupId: 'mai', num: 2, objectLabel: '2 lembar tiket kereta (きっぷ)', type: 'match-object' },
    { groupId: 'mai', num: 5, objectLabel: '5 helai kemeja (シャツ)', type: 'match-object' },
    { groupId: 'dai', num: 1, objectLabel: '1 unit laptop (パソコン)', type: 'match-object' },
    { groupId: 'dai', num: 3, objectLabel: '3 unit sepeda (じてんしゃ)', type: 'match-object' },
    { groupId: 'ko', num: 1, objectLabel: '1 butir telur (たまご)', type: 'sound-trap' },
    { groupId: 'ko', num: 6, objectLabel: '6 buah onigiri (おにぎり)', type: 'sound-trap' },
    { groupId: 'hiki', num: 1, objectLabel: '1 ekor kucing (ねこ)', type: 'match-object' },
    { groupId: 'hiki', num: 3, objectLabel: '3 ekor anjing (いぬ)', type: 'sound-trap' },
    { groupId: 'hai', num: 1, objectLabel: '1 cangkir kopi (コーヒー)', type: 'match-object' },
    { groupId: 'hai', num: 3, objectLabel: '3 mangkuk ramen (ラーメン)', type: 'sound-trap' },
    { groupId: 'tsu', num: 4, objectLabel: '4 buah apel (りんご · pakai 〜つ)', type: 'sound-trap' },
    { groupId: 'tsu', num: 8, objectLabel: '8 buah jeruk (みかん · pakai 〜つ)', type: 'sound-trap' },
  ];

  const picked = shuffle(scenarios).slice(0, count);

  return picked.map((sc, idx) => {
    const group = COUNTER_GROUPS.find((g) => g.id === sc.groupId)!;
    const row = group.rows.find((r) => r.count === sc.num)!;
    const distractors = new Set<string>();

    if (sc.type === 'match-object') {
      // Pick same number from OTHER counters so user picks the right counter category!
      for (const other of shuffle(COUNTER_GROUPS)) {
        if (other.id === group.id || other.id === 'tsu') continue;
        const oRow = other.rows.find((r) => r.count === sc.num);
        if (oRow && oRow.kana !== row.kana && distractors.size < 3) {
          distractors.add(`${oRow.kana} (${oRow.kanji})`);
        }
      }
      const ans = `${row.kana} (${row.kanji})`;
      return {
        id: `cnt-obj-${idx}-${sc.groupId}-${sc.num}`,
        badge: `Pilih Counter · ${group.title}`,
        prompt: sc.objectLabel,
        subPrompt: 'Pilih kata bantu bilangan (counter) + cara baca yang tepat:',
        audioText: row.kana,
        options: shuffle([ans, ...Array.from(distractors)]),
        answer: ans,
        explanation: `Untuk ${group.title.toLowerCase()}, dipakai ${group.suffixKanji} → ${row.kanji} dibaca "${row.kana}" (${row.romaji}). ${group.ruleTip}`,
      };
    }

    // Sound-trap mode: test rendaku / sokuon / wago irregulars!
    const numBase = ONES_KANA[sc.num] || 'じゅう';
    const rawSuffix = group.suffixKana;
    const fakeCandidates = [
      `${numBase}${rawSuffix}`,
      `${numBase}ぼん`,
      `${numBase}ぽん`,
      `${numBase}びき`,
      `${numBase}ぴき`,
      `${numBase}ばい`,
      `${numBase}ぱい`,
      `${numBase}にん`,
      'いちにん',
      'ににん',
      'よんにん',
      'いちこ',
      'ろくこ',
      'さんほん',
      'ろくほん',
      'さんひき',
      'さんはい',
      'よつ',
      'やつ',
      'みっつ',
      'むっつ',
      'よっつ',
      'やっつ',
    ].filter((c) => {
      if (c === row.kana) return false;
      if (group.id === 'nin') return c.endsWith('にん') || c.endsWith('り');
      if (group.id === 'hon') return c.endsWith('ほん') || c.endsWith('ぼん') || c.endsWith('ぽん');
      if (group.id === 'hiki') return c.endsWith('ひき') || c.endsWith('びき') || c.endsWith('ぴき');
      if (group.id === 'hai') return c.endsWith('はい') || c.endsWith('ばい') || c.endsWith('ぱい');
      if (group.id === 'ko') return c.endsWith('こ');
      if (group.id === 'tsu') return c.endsWith('つ');
      return true;
    });

    for (const f of shuffle(fakeCandidates)) {
      if (distractors.size < 3) distractors.add(f);
    }
    for (const r of shuffle(group.rows)) {
      if (r.kana !== row.kana && distractors.size < 3) distractors.add(r.kana);
    }

    return {
      id: `cnt-trap-${idx}-${sc.groupId}-${sc.num}`,
      badge: `Jebakan Bunyi · ${group.suffixKanji}`,
      prompt: `${sc.objectLabel} → ${row.kanji}`,
      subPrompt: 'Hati-hati perubahan bunyi! Pilih bacaan Hiragana yang benar:',
      audioText: row.kana,
      options: shuffle([row.kana, ...Array.from(distractors)]),
      answer: row.kana,
      explanation: `${row.kanji} dibaca "${row.kana}" (${row.romaji}). ${group.ruleTip}`,
    };
  });
}
