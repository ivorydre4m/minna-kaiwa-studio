// SM-2 inspired Spaced Repetition System (SRS) persisted locally in browser (0 API quota!)

export type SrsGrade = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCardState {
  id: string;
  ease: number; // default 2.5, min 1.3
  intervalDays: number; // days until next review
  reps: number;
  lapses: number;
  nextReviewAt: number; // epoch ms
  lastReviewedAt: number;
}

const STORAGE_KEY = 'minnakaiwa_srs_cards';
const DAY_MS = 24 * 60 * 60 * 1000;

export function loadSrsStore(): Record<string, SrsCardState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSrsStore(store: Record<string, SrsCardState>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

export function computeNextSrsState(
  prev: SrsCardState | undefined,
  id: string,
  grade: SrsGrade,
  now = Date.now()
): SrsCardState {
  const ease = prev?.ease ?? 2.5;
  const interval = prev?.intervalDays ?? 0;
  const reps = prev?.reps ?? 0;
  const lapses = prev?.lapses ?? 0;

  if (grade === 'again') {
    return {
      id,
      ease: Math.max(1.3, Number((ease - 0.2).toFixed(2))),
      intervalDays: 0,
      reps: 0,
      lapses: lapses + 1,
      nextReviewAt: now + 60 * 1000, // re-review in 1 min
      lastReviewedAt: now,
    };
  }

  if (grade === 'hard') {
    const nextInterval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
    return {
      id,
      ease: Math.max(1.3, Number((ease - 0.15).toFixed(2))),
      intervalDays: nextInterval,
      reps: reps + 1,
      lapses,
      nextReviewAt: now + nextInterval * DAY_MS,
      lastReviewedAt: now,
    };
  }

  if (grade === 'good') {
    let nextInterval = 1;
    if (reps === 0) nextInterval = 1;
    else if (reps === 1) nextInterval = 3;
    else nextInterval = Math.max(2, Math.round(interval * ease));
    return {
      id,
      ease,
      intervalDays: nextInterval,
      reps: reps + 1,
      lapses,
      nextReviewAt: now + nextInterval * DAY_MS,
      lastReviewedAt: now,
    };
  }

  // grade === 'easy'
  const nextEase = Number(Math.min(3.2, ease + 0.15).toFixed(2));
  let nextInterval = 4;
  if (reps === 0) nextInterval = 4;
  else if (reps === 1) nextInterval = 7;
  else nextInterval = Math.max(4, Math.round(interval * nextEase * 1.25));

  return {
    id,
    ease: nextEase,
    intervalDays: nextInterval,
    reps: reps + 1,
    lapses,
    nextReviewAt: now + nextInterval * DAY_MS,
    lastReviewedAt: now,
  };
}

export function gradeSrsCard(id: string, grade: SrsGrade): Record<string, SrsCardState> {
  const store = loadSrsStore();
  store[id] = computeNextSrsState(store[id], id, grade);
  saveSrsStore(store);
  return store;
}

export function formatSrsInterval(days: number): string {
  if (days <= 0) return '< 1 mnt';
  if (days === 1) return '1 hari';
  if (days < 14) return `${days} hari`;
  if (days < 60) return `${Math.round(days / 7)} mgg`;
  return `${Math.round(days / 30)} bln`;
}

export function previewGradeLabel(prev: SrsCardState | undefined, id: string, grade: SrsGrade): string {
  const simulated = computeNextSrsState(prev, id, grade, 0);
  return formatSrsInterval(simulated.intervalDays);
}

export function getSrsSummary(
  store: Record<string, SrsCardState>,
  cardIds: string[],
  now = Date.now()
): { dueCount: number; newCount: number; learningCount: number; masteredCount: number } {
  let dueCount = 0;
  let newCount = 0;
  let learningCount = 0;
  let masteredCount = 0;

  for (const id of cardIds) {
    const st = store[id];
    if (!st) {
      newCount++;
    } else {
      if (st.nextReviewAt <= now) dueCount++;
      if (st.intervalDays >= 7) masteredCount++;
      else learningCount++;
    }
  }
  return { dueCount, newCount, learningCount, masteredCount };
}
