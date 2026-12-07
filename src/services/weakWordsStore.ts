import { WeakWordEntry } from '../data/types';

const STORAGE_KEY = 'minnakaiwa_weak_words';

export function loadWeakWords(): WeakWordEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordWordAttempt(params: {
  word: string;
  reading: string;
  meaning: string;
  bab: number;
  category: 'kotoba' | 'henkan' | 'partikel' | 'kanji';
  isCorrect: boolean;
}): WeakWordEntry[] {
  const list = loadWeakWords();
  const key = `${params.category}::${params.word}`;
  const idx = list.findIndex((w) => w.id === key);

  if (idx >= 0) {
    const cur = list[idx];
    const updated: WeakWordEntry = {
      ...cur,
      wrongCount: cur.wrongCount + (params.isCorrect ? 0 : 1),
      correctCount: cur.correctCount + (params.isCorrect ? 1 : 0),
      lastPracticed: Date.now(),
    };
    list[idx] = updated;
  } else if (!params.isCorrect) {
    // Only add to weak words tracker when missed at least once
    list.push({
      id: key,
      word: params.word,
      reading: params.reading,
      meaning: params.meaning,
      bab: params.bab,
      category: params.category,
      wrongCount: 1,
      correctCount: 0,
      lastPracticed: Date.now(),
    });
  }

  const sorted = list
    .filter((w) => w.wrongCount > 0)
    .sort((a, b) => b.wrongCount - a.wrongCount || b.lastPracticed - a.lastPracticed)
    .slice(0, 120);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));
  return sorted;
}

export function removeWeakWord(id: string): WeakWordEntry[] {
  const next = loadWeakWords().filter((w) => w.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearWeakWords(): void {
  localStorage.removeItem(STORAGE_KEY);
}
