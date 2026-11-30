/** Point values. Tune them here. */
export const XP = {
  /** A perfect lab score earns this much. Less-than-perfect earns a share of it. */
  labMax: 30,
  lessonFinished: 50,
  promptCopied: 5,
} as const;

export const XP_PER_LEVEL = 200;

export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
export const xpIntoLevel = (xp: number) => xp % XP_PER_LEVEL;
export const labXp = (score: number) => Math.round(XP.labMax * Math.min(1, Math.max(0, score)));
