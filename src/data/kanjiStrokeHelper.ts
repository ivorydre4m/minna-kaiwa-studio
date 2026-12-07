import { KANJI_BANK, KanjiCategory, KanjiEntry } from './kanjiBank';
import { KANJI_EXTRA_META } from './kanjiMnemonicsExtra';
import { KANJI_613_LIST, Kanji613Item } from './kanji613Data';

export interface ParsedStrokeGuide {
  index: number; // 1-based
  d: string;
  startX: number;
  startY: number;
  arrowAngleDeg: number;
  directionHint: string;
}

let cachedStrokeMap: Record<string, string[]> | null = null;
let strokeLoadPromise: Promise<Record<string, string[]>> | null = null;

export function loadKanjiStrokeMap(): Promise<Record<string, string[]>> {
  if (cachedStrokeMap) return Promise.resolve(cachedStrokeMap);
  if (strokeLoadPromise) return strokeLoadPromise;

  strokeLoadPromise = fetch('/kanji-strokes.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then((data: Record<string, string[]>) => {
      cachedStrokeMap = data || {};
      return cachedStrokeMap;
    })
    .catch(() => {
      strokeLoadPromise = null;
      return {};
    });

  return strokeLoadPromise;
}

/**
 * Extracts start point (x,y), initial pull direction angle, and a friendly Indonesian
 * stroke direction hint ("tarik ke kanan →", "tarik turun ↓", "melengkung kiri-bawah ↙", etc.)
 * directly from a KanjiVG SVG path string on the 0..109 viewBox.
 */
export function parseStrokeGuide(d: string, index1Based: number): ParsedStrokeGuide {
  let startX = 54;
  let startY = 54;
  let dx = 12;
  let dy = 0;

  // Extract MoveTo start point: M x,y or M x y
  const mMatch = d.match(/^[Mm]\s*(-?\d*\.?\d+)[,\s]+(-?\d*\.?\d+)/);
  if (mMatch) {
    startX = parseFloat(mMatch[1]);
    startY = parseFloat(mMatch[2]);
  }

  // Extract first drawing command after M to determine initial direction vector
  const rest = mMatch ? d.slice(mMatch[0].length).trim() : '';
  const cmdMatch = rest.match(/^([cCsSlLhHvVqQtT])\s*([-\d.,\s]+)/);
  if (cmdMatch) {
    const cmd = cmdMatch[1];
    const nums = (cmdMatch[2].match(/-?\d*\.?\d+/g) || []).map(Number);

    if (cmd === 'h' && nums.length >= 1) {
      dx = nums[0];
      dy = 0;
    } else if (cmd === 'H' && nums.length >= 1) {
      dx = nums[0] - startX;
      dy = 0;
    } else if (cmd === 'v' && nums.length >= 1) {
      dx = 0;
      dy = nums[0];
    } else if (cmd === 'V' && nums.length >= 1) {
      dx = 0;
      dy = nums[0] - startY;
    } else if ((cmd === 'l' || cmd === 'm') && nums.length >= 2) {
      dx = nums[0];
      dy = nums[1];
    } else if ((cmd === 'L' || cmd === 'M') && nums.length >= 2) {
      dx = nums[0] - startX;
      dy = nums[1] - startY;
    } else if (cmd === 'c' && nums.length >= 6) {
      // Blend control point 1 & endpoint for accurate initial tangent
      dx = nums[0] !== 0 || nums[1] !== 0 ? nums[0] * 0.65 + nums[4] * 0.35 : nums[4];
      dy = nums[0] !== 0 || nums[1] !== 0 ? nums[1] * 0.65 + nums[5] * 0.35 : nums[5];
    } else if (cmd === 'C' && nums.length >= 6) {
      const c1x = nums[0] - startX;
      const c1y = nums[1] - startY;
      const ex = nums[4] - startX;
      const ey = nums[5] - startY;
      dx = c1x !== 0 || c1y !== 0 ? c1x * 0.65 + ex * 0.35 : ex;
      dy = c1x !== 0 || c1y !== 0 ? c1y * 0.65 + ey * 0.35 : ey;
    } else if ((cmd === 's' || cmd === 'q') && nums.length >= 4) {
      dx = nums[2];
      dy = nums[3];
    } else if ((cmd === 'S' || cmd === 'Q') && nums.length >= 4) {
      dx = nums[2] - startX;
      dy = nums[3] - startY;
    }
  }

  const rad = Math.atan2(dy, dx);
  const angleDeg = (rad * 180) / Math.PI; // 0 = right, 90 = down, 180/-180 = left, -90 = up

  // Detect multi-segment corner strokes (e.g., horizontal then vertical hook ┐)
  const hasTurn = /[cClLvVhH].*[cClLvVhH]/.test(rest) && rest.length > 26;

  let directionHint = 'Tarik lurus ke kanan →';
  if (angleDeg >= -25 && angleDeg <= 25) {
    directionHint = hasTurn
      ? 'Tarik ke kanan lalu belok turun ┐'
      : 'Tarik mendatar ke kanan →';
  } else if (angleDeg > 25 && angleDeg < 65) {
    directionHint = 'Tarik serong ke kanan-bawah ↘';
  } else if (angleDeg >= 65 && angleDeg <= 115) {
    directionHint = hasTurn
      ? 'Tarik turun ke bawah lalu belok ↳'
      : 'Tarik lurus ke bawah ↓';
  } else if (angleDeg > 115 && angleDeg < 155) {
    directionHint = 'Tarik serong ke kiri-bawah ↙';
  } else if (angleDeg >= 155 || angleDeg <= -155) {
    directionHint = 'Tarik ke kiri ←';
  } else if (angleDeg > -155 && angleDeg < -115) {
    directionHint = 'Tarik serong ke kiri-atas ↖';
  } else if (angleDeg >= -115 && angleDeg <= -65) {
    directionHint = 'Tarik naik ke atas ↑';
  } else {
    directionHint = 'Tarik serong ke kanan-atas ↗';
  }

  return {
    index: index1Based,
    d,
    startX,
    startY,
    arrowAngleDeg: angleDeg,
    directionHint,
  };
}

export interface UnifiedKanjiProfile {
  char: string;
  meaning: string;
  onyomi: string;
  kunyomi: string;
  strokes: number;
  level: 'N5' | 'N4' | 'JFT';
  bab: number;
  category: KanjiCategory | 'JFT 613';
  mnemonic: string;
  examples: { word: string; reading: string; meaning: string }[];
  jftItems: Kanji613Item[];
}

let cachedDirectory: UnifiedKanjiProfile[] | null = null;
let cachedProfileByChar: Map<string, UnifiedKanjiProfile> | null = null;

export function getUnifiedKanjiDirectory(): UnifiedKanjiProfile[] {
  if (cachedDirectory) return cachedDirectory;

  const list: UnifiedKanjiProfile[] = [];
  const map = new Map<string, UnifiedKanjiProfile>();

  // Index 613 items by character
  const jftByChar = new Map<string, Kanji613Item[]>();
  for (const item of KANJI_613_LIST) {
    for (const ch of item.chars) {
      const arr = jftByChar.get(ch) || [];
      arr.push(item);
      jftByChar.set(ch, arr);
    }
  }

  // 1. Add all 152 curated KANJI_BANK entries first
  for (const entry of KANJI_BANK as KanjiEntry[]) {
    const jftItems = jftByChar.get(entry.char) || [];
    const mergedExamples = [...entry.examples];
    for (const ji of jftItems) {
      if (mergedExamples.length >= 4) break;
      if (!mergedExamples.some((e) => e.word === ji.kanji)) {
        mergedExamples.push({ word: ji.kanji, reading: ji.reading, meaning: ji.meaning });
      }
    }
    const profile: UnifiedKanjiProfile = {
      ...entry,
      examples: mergedExamples,
      jftItems,
    };
    list.push(profile);
    map.set(entry.char, profile);
  }

  // 2. Add all 339 extra characters from KANJI_EXTRA_META (complete 491 Kanji!)
  for (const [char, tuple] of Object.entries(KANJI_EXTRA_META)) {
    if (map.has(char)) continue;
    const [meaning, onyomi, kunyomi, mnemonic] = tuple;
    const jftItems = jftByChar.get(char) || [];
    const examples = jftItems.slice(0, 4).map((ji) => ({
      word: ji.kanji,
      reading: ji.reading,
      meaning: ji.meaning,
    }));

    const profile: UnifiedKanjiProfile = {
      char,
      meaning,
      onyomi,
      kunyomi,
      strokes: 0, // resolved dynamically from KanjiVG stroke map when loaded
      level: jftItems[0] && jftItems[0].id <= 220 ? 'N5' : 'N4',
      bab: 0,
      category: 'JFT 613',
      mnemonic,
      examples,
      jftItems,
    };
    list.push(profile);
    map.set(char, profile);
  }

  cachedDirectory = list;
  cachedProfileByChar = map;
  return list;
}

export function getKanjiProfileByChar(char: string): UnifiedKanjiProfile | undefined {
  if (!cachedProfileByChar) getUnifiedKanjiDirectory();
  return cachedProfileByChar?.get(char);
}
