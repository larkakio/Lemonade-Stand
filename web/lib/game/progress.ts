const KEY = 'neon-lemonade-progress-v1';

export type StoredProgress = {
  maxUnlockedLevel: 1 | 2;
};

export function defaultProgress(): StoredProgress {
  return { maxUnlockedLevel: 1 };
}

export function readProgress(): StoredProgress {
  if (typeof window === 'undefined') return defaultProgress();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    const max = parsed.maxUnlockedLevel === 2 ? 2 : 1;
    return { maxUnlockedLevel: max };
  } catch {
    return defaultProgress();
  }
}

export function writeProgress(next: StoredProgress) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEY, JSON.stringify(next));
}

export function unlockLevel2IfNeeded() {
  const cur = readProgress();
  if (cur.maxUnlockedLevel < 2) {
    writeProgress({ maxUnlockedLevel: 2 });
  }
}
