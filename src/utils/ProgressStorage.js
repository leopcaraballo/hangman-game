const DEFAULT_PROGRESS = {
  currentStreak: 0,
  bestStreak: 0,
  score: 0,
  totalWins: 0,
  totalLosses: 0,
  gamesPlayed: 0,
  categoryProgress: {},
  settings: {
    difficulty: "normal",
    category: "all",
    audioEnabled: true,
  },
};

function cloneDefaultProgress() {
  return JSON.parse(JSON.stringify(DEFAULT_PROGRESS));
}

export class ProgressStorage {
  constructor(storageKey = "ahorcado-progress", storageArea = null) {
    this.storageKey = storageKey;
    this.storageArea = storageArea ?? this.resolveStorageArea();
    this.memoryStore = null;
  }

  resolveStorageArea() {
    try {
      if (typeof globalThis !== "undefined" && globalThis.localStorage) {
        return globalThis.localStorage;
      }
    } catch {
      return null;
    }

    return null;
  }

  load() {
    const fallback = cloneDefaultProgress();

    try {
      const raw =
        this.storageArea?.getItem(this.storageKey) ?? this.memoryStore;

      if (!raw) {
        return fallback;
      }

      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        settings: {
          ...fallback.settings,
          ...(parsed.settings ?? {}),
        },
        categoryProgress: {
          ...fallback.categoryProgress,
          ...(parsed.categoryProgress ?? {}),
        },
      };
    } catch {
      return fallback;
    }
  }

  save(progress) {
    const fallback = cloneDefaultProgress();
    const safeProgress = {
      ...fallback,
      ...progress,
      settings: {
        ...fallback.settings,
        ...(progress.settings ?? {}),
      },
      categoryProgress: {
        ...(progress.categoryProgress ?? {}),
      },
    };
    const serialized = JSON.stringify(safeProgress);

    if (this.storageArea) {
      this.storageArea.setItem(this.storageKey, serialized);
      return;
    }

    this.memoryStore = serialized;
  }
}
