import { MINNA_SYLLABUS } from './minnaSyllabus';

export interface FlatKotobaItem {
  id: string;
  kana: string;
  kanji: string;
  meaning: string;
  bab: number;
  level: 'N5' | 'N4';
}

let cachedFlatKotoba: FlatKotobaItem[] | null = null;

/**
 * Splits grouped syllabus vocabulary entries (e.g. "あけます / しめます" + "Membuka / Menutup")
 * into clean atomic quiz items across all 50 chapters (0 API quota!).
 */
export function getFlatKotobaList(): FlatKotobaItem[] {
  if (cachedFlatKotoba) return cachedFlatKotoba;

  const items: FlatKotobaItem[] = [];
  const seen = new Set<string>();

  for (const ch of MINNA_SYLLABUS) {
    for (const entry of ch.kotoba) {
      const kanaParts = entry.kana.split('/').map((s) => s.trim()).filter(Boolean);
      const kanjiParts = (entry.kanji || '').split('/').map((s) => s.trim());
      const meaningParts = entry.meaning.split('/').map((s) => s.trim()).filter(Boolean);

      if (kanaParts.length > 1 && kanaParts.length === meaningParts.length) {
        for (let i = 0; i < kanaParts.length; i++) {
          const kana = kanaParts[i];
          const kanji = kanjiParts.length === kanaParts.length ? kanjiParts[i] : '';
          const meaning = meaningParts[i];
          const dedupKey = `${ch.chapter}::${kana}`;
          if (!seen.has(dedupKey) && kana && meaning) {
            seen.add(dedupKey);
            items.push({
              id: dedupKey,
              kana,
              kanji,
              meaning,
              bab: ch.chapter,
              level: ch.level,
            });
          }
        }
      } else {
        const dedupKey = `${ch.chapter}::${entry.kana}`;
        if (!seen.has(dedupKey)) {
          seen.add(dedupKey);
          items.push({
            id: dedupKey,
            kana: entry.kana,
            kanji: entry.kanji || '',
            meaning: entry.meaning,
            bab: ch.chapter,
            level: ch.level,
          });
        }
      }
    }
  }

  cachedFlatKotoba = items;
  return items;
}
