export interface StagePassRecord {
  bestScore: number; // percentage 0..100
  correct: number;
  total: number;
  passedAt: number;
}

export interface DariAwalProgress {
  unlockedStage: number; // 1..8
  passedStages: Record<number, StagePassRecord>;
  completedMissions: Record<string, boolean>;
  practicedKana: string[];
}

const STORAGE_KEY = 'minnakaiwa_dari_awal_v1';

const DEFAULT_PROGRESS: DariAwalProgress = {
  unlockedStage: 1,
  passedStages: {},
  completedMissions: {},
  practicedKana: [],
};

export function loadDariAwalProgress(): DariAwalProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<DariAwalProgress>;
    return {
      unlockedStage: Math.max(1, Math.min(8, Number(parsed.unlockedStage) || 1)),
      passedStages: parsed.passedStages && typeof parsed.passedStages === 'object' ? parsed.passedStages : {},
      completedMissions:
        parsed.completedMissions && typeof parsed.completedMissions === 'object'
          ? parsed.completedMissions
          : {},
      practicedKana: Array.isArray(parsed.practicedKana) ? parsed.practicedKana : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveDariAwalProgress(progress: DariAwalProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function recordStagePass(
  current: DariAwalProgress,
  stageNum: number,
  correct: number,
  total: number
): DariAwalProgress {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const prev = current.passedStages[stageNum];
  const nextUnlocked = Math.max(current.unlockedStage, Math.min(8, stageNum + 1));

  const next: DariAwalProgress = {
    ...current,
    unlockedStage: nextUnlocked,
    passedStages: {
      ...current.passedStages,
      [stageNum]: {
        bestScore: prev ? Math.max(prev.bestScore, pct) : pct,
        correct: prev && prev.bestScore > pct ? prev.correct : correct,
        total: prev && prev.bestScore > pct ? prev.total : total,
        passedAt: Date.now(),
      },
    },
  };
  saveDariAwalProgress(next);
  return next;
}

export function toggleMissionComplete(
  current: DariAwalProgress,
  missionId: string,
  forceValue?: boolean
): DariAwalProgress {
  const nextVal = forceValue !== undefined ? forceValue : !current.completedMissions[missionId];
  const next: DariAwalProgress = {
    ...current,
    completedMissions: {
      ...current.completedMissions,
      [missionId]: nextVal,
    },
  };
  saveDariAwalProgress(next);
  return next;
}

export function markKanaPracticed(current: DariAwalProgress, char: string): DariAwalProgress {
  if (current.practicedKana.includes(char)) return current;
  const next: DariAwalProgress = {
    ...current,
    practicedKana: [...current.practicedKana, char],
  };
  saveDariAwalProgress(next);
  return next;
}

export function resetDariAwalProgress(): DariAwalProgress {
  const fresh: DariAwalProgress = {
    unlockedStage: 1,
    passedStages: {},
    completedMissions: {},
    practicedKana: [],
  };
  saveDariAwalProgress(fresh);
  return fresh;
}
