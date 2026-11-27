export const STORAGE_PREFIX = "faelle.v1";

export const KEYS = {
  settings: `${STORAGE_PREFIX}.settings`,
  resumeIntent: `${STORAGE_PREFIX}.resumeIntent`,
  activeSession: `${STORAGE_PREFIX}.activeSession`,
  lastSummary: `${STORAGE_PREFIX}.lastSummary`,
  stats: `${STORAGE_PREFIX}.stats`,
  retry: `${STORAGE_PREFIX}.retry`,
} as const;