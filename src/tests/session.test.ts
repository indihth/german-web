import { describe, expect, it } from "vitest";
import type { ActiveSession } from "@/lib/domain";
import { createSentenceState } from "@/lib/practice/engine";
import { contentRepository } from "@/lib/content/repository";
import { reconcileActiveSession } from "@/lib/progress/session";

describe("reconcileActiveSession", () => {
  it("keeps sentenceIds order and index when state matches", () => {
    const ids = ["a1-001", "a1-002", "a1-003"];
    const sentence = contentRepository.getById(ids[2])!;
    const session: ActiveSession = {
      mode: "practice",
      level: "A1-A2",
      sentenceIds: ids,
      currentIndex: 2,
      maxExtraAttempts: 2,
      startedAt: "2026-01-01T00:00:00.000Z",
      currentSentenceState: createSentenceState(sentence),
      committedSentenceIds: ids.slice(0, 2),
      pendingResults: [],
    };
    const out = reconcileActiveSession(session);
    expect(out.sentenceIds).toEqual(ids);
    expect(out.currentIndex).toBe(2);
    expect(out.currentSentenceState?.sentenceId).toBe(ids[2]);
  });

  it("rebinds currentSentenceState to sentenceIds[currentIndex] when mismatched", () => {
    const ids = ["a1-001", "a1-002"];
    const wrong = contentRepository.getById(ids[0])!;
    const session: ActiveSession = {
      mode: "practice",
      level: "A1-A2",
      sentenceIds: ids,
      currentIndex: 1,
      maxExtraAttempts: 2,
      startedAt: "2026-01-01T00:00:00.000Z",
      currentSentenceState: createSentenceState(wrong),
      committedSentenceIds: [ids[0]],
      pendingResults: [],
    };
    const out = reconcileActiveSession(session);
    expect(out.sentenceIds).toEqual(ids);
    expect(out.currentIndex).toBe(1);
    expect(out.currentSentenceState?.sentenceId).toBe(ids[1]);
  });
});