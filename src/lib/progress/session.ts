import type { ActiveSession, Level } from "../domain";
import { createSentenceState } from "../practice/engine";
import { contentRepository } from "../content/repository";
import {
  selectPracticeSentences,
  selectReviewSentences,
} from "../practice/select";
import type { Settings } from "../domain";
import { getRetryLater } from "./local-storage";

/** Align in-progress sentence state with sentenceIds[currentIndex] when loading from storage. */
export function reconcileActiveSession(session: ActiveSession): ActiveSession {
  if (session.currentIndex >= session.sentenceIds.length) {
    return session;
  }
  const expectedId = session.sentenceIds[session.currentIndex];
  if (session.currentSentenceState?.sentenceId === expectedId) {
    return session;
  }
  const sentence = contentRepository.getById(expectedId);
  if (!sentence) return session;
  return {
    ...session,
    currentSentenceState: createSentenceState(sentence),
  };
}

export function createPracticeSession(
  level: Level,
  settings: Settings,
): ActiveSession {
  const sentenceIds = selectPracticeSentences(
    contentRepository,
    level,
    settings.randomize,
  );
  const first = contentRepository.getById(sentenceIds[0]);
  return {
    mode: "practice",
    level,
    sentenceIds,
    currentIndex: 0,
    maxExtraAttempts: settings.maxExtraAttempts,
    startedAt: new Date().toISOString(),
    currentSentenceState: first ? createSentenceState(first) : null,
    committedSentenceIds: [],
    pendingResults: [],
  };
}

export function createReviewSession(
  settings: Settings,
): ActiveSession | null {
  const retry = getRetryLater();
  if (retry.length === 0) return null;
  const sorted = [...retry].sort(
    (a, b) => new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime(),
  );
  const sentenceIds = selectReviewSentences(sorted.map((e) => e.sentenceId));
  const first = contentRepository.getById(sentenceIds[0]);
  return {
    mode: "review",
    sentenceIds,
    currentIndex: 0,
    maxExtraAttempts: settings.maxExtraAttempts,
    startedAt: new Date().toISOString(),
    currentSentenceState: first ? createSentenceState(first) : null,
    committedSentenceIds: [],
    pendingResults: [],
  };
}

export function advanceSession(
  session: ActiveSession,
  committedSentenceId: string,
): ActiveSession {
  const nextIndex = session.currentIndex + 1;
  const committed = session.committedSentenceIds.includes(committedSentenceId)
    ? session.committedSentenceIds
    : [...session.committedSentenceIds, committedSentenceId];

  if (nextIndex >= session.sentenceIds.length) {
    return {
      ...session,
      currentIndex: nextIndex,
      committedSentenceIds: committed,
      currentSentenceState: null,
    };
  }

  const nextSentence = contentRepository.getById(
    session.sentenceIds[nextIndex],
  );
  return {
    ...session,
    currentIndex: nextIndex,
    committedSentenceIds: committed,
    currentSentenceState: nextSentence
      ? createSentenceState(nextSentence)
      : null,
  };
}