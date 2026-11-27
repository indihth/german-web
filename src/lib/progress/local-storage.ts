"use client";

import type {
  ActiveSession,
  CommittedSentenceResult,
  GlobalStats,
  PartResult,
  RetryLaterEntry,
  SentencePracticeState,
  SessionSummary,
  Settings,
} from "../domain";
import { emptyGlobalStats } from "../practice/summary";
import {
  applyPartResultsToStats,
  appendSessionRecord,
  buildSessionSummary,
} from "../practice/summary";
import { contentRepository } from "../content/repository";
import { KEYS } from "./keys";

const DEFAULT_SETTINGS: Settings = {
  maxExtraAttempts: 2,
  randomize: true,
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("faelle-storage"));
}

export function getSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...readJson<Settings>(KEYS.settings, DEFAULT_SETTINGS) };
}

export function saveSettings(settings: Settings): void {
  writeJson(KEYS.settings, settings);
}

export function getActiveSession(): ActiveSession | null {
  const raw = readJson<ActiveSession | null>(KEYS.activeSession, null);
  if (!raw) return null;
  return {
    ...raw,
    pendingResults: raw.pendingResults ?? [],
  };
}

export function saveActiveSession(session: ActiveSession | null): void {
  writeJson(KEYS.activeSession, session);
}

export function getStats(): GlobalStats {
  return readJson(KEYS.stats, emptyGlobalStats());
}

export function saveStats(stats: GlobalStats): void {
  writeJson(KEYS.stats, stats);
}

export function getLastSummary(): SessionSummary | null {
  return readJson<SessionSummary | null>(KEYS.lastSummary, null);
}

export function saveLastSummary(summary: SessionSummary | null): void {
  writeJson(KEYS.lastSummary, summary);
}

export function getRetryLater(): RetryLaterEntry[] {
  return readJson<RetryLaterEntry[]>(KEYS.retry, []);
}

export function saveRetryLater(entries: RetryLaterEntry[]): void {
  writeJson(KEYS.retry, entries);
}

export interface SessionCommitEntry {
  sentenceId: string;
  parts: PartResult[];
  practiceState: SentencePracticeState;
}

export function upsertRetryLater(
  sentenceId: string,
  missedPartIds: string[],
): void {
  const list = getRetryLater();
  const now = new Date().toISOString();
  const idx = list.findIndex((e) => e.sentenceId === sentenceId);
  if (idx === -1) {
    list.push({
      sentenceId,
      missedPartIds: [...new Set(missedPartIds)],
      addedAt: now,
      updatedAt: now,
    });
  } else {
    const merged = new Set([...list[idx].missedPartIds, ...missedPartIds]);
    list[idx] = {
      ...list[idx],
      missedPartIds: [...merged],
      updatedAt: now,
    };
  }
  saveRetryLater(list);
}

export function removeRetryLater(sentenceId: string): void {
  saveRetryLater(getRetryLater().filter((e) => e.sentenceId !== sentenceId));
}

export function commitSentenceResults(entry: SessionCommitEntry): void {
  const sentence = contentRepository.getById(entry.sentenceId);
  if (!sentence) return;

  let stats = getStats();
  stats = applyPartResultsToStats(stats, entry.parts);
  saveStats(stats);

  const missed = entry.parts
    .filter((p) => !p.firstCorrect)
    .map((p) => p.partId);

  const hadMiss = entry.parts.some((p) => !p.firstCorrect);
  if (hadMiss) {
    upsertRetryLater(entry.sentenceId, missed);
  } else {
    removeRetryLater(entry.sentenceId);
  }
}

export function finishSession(
  session: ActiveSession,
  pendingResults: CommittedSentenceResult[],
): SessionSummary {
  const results = pendingResults.map((e) => ({
    sentence: contentRepository.getById(e.sentenceId)!,
    parts: e.parts,
  })).filter((r) => r.sentence);

  const summary = buildSessionSummary(results, session.mode, session.level);
  let stats = getStats();
  stats = appendSessionRecord(stats, summary);
  saveStats(stats);
  saveLastSummary(summary);
  saveActiveSession(null);
  return summary;
}