import { SessionRecord } from '../data/types';

const STORAGE_KEY = 'minnakaiwa_session_history';

export function loadSessionHistory(): SessionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessionRecord(
  record: Omit<SessionRecord, 'id' | 'timestamp'>
): SessionRecord[] {
  const existing = loadSessionHistory();
  const next: SessionRecord[] = [
    {
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    },
    ...existing,
  ].slice(0, 100);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearSessionHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

function getLocalDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeDailyStreak(records: SessionRecord[]): number {
  if (records.length === 0) return 0;
  const uniqueDays = new Set(records.map((r) => getLocalDateKey(r.timestamp)));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let cursor = new Date(today);
  const todayKey = getLocalDateKey(cursor.getTime());

  // If no practice today yet, check if practiced yesterday to keep streak alive
  if (!uniqueDays.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!uniqueDays.has(getLocalDateKey(cursor.getTime()))) {
      return 0;
    }
  }

  let streak = 0;
  while (uniqueDays.has(getLocalDateKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
