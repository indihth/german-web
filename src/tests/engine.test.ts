import { describe, expect, it } from "vitest";
import sentences from "@/data/sentences.json";
import type { Sentence } from "@/lib/domain";
import {
  answerPart,
  checkAnswers,
  createSentenceState,
  partResults,
  selectCase,
} from "@/lib/practice/engine";

const s = sentences[0] as Sentence;

describe("practice engine", () => {
  it("locks correct first attempt", () => {
    let state = createSentenceState(s);
    state = selectCase(state, "p1", "nominativ");
    state = selectCase(state, "p2", "akkusativ");
    state = checkAnswers(state, s, 2);
    expect(state.resolved).toBe(true);
    const results = partResults(state, s);
    expect(results.every((r) => r.firstCorrect)).toBe(true);
  });

  it("reveals on first wrong when maxExtraAttempts is 0", () => {
    let state = createSentenceState(s);
    state = selectCase(state, "p1", "dativ");
    state = selectCase(state, "p2", "akkusativ");
    state = checkAnswers(state, s, 0);
    const p1 = state.parts.find((p) => p.partId === "p1");
    expect(p1?.status).toBe("revealed");
    const results = partResults(state, s);
    expect(results[0].firstCorrect).toBe(false);
    expect(results[0].revealed).toBe(true);
  });

  it("answerPart grades only the answered phrase", () => {
    let state = createSentenceState(s);
    state = answerPart(state, s, "p1", "nominativ", 2);
    const p1 = state.parts.find((p) => p.partId === "p1");
    const p2 = state.parts.find((p) => p.partId === "p2");
    expect(p1?.status).toBe("correct");
    expect(p2?.status).toBe("open");
    expect(p2?.selected).toBeNull();
    expect(state.resolved).toBe(false);
  });

  it("does not count retry success as first correct", () => {
    let state = createSentenceState(s);
    state = selectCase(state, "p1", "dativ");
    state = selectCase(state, "p2", "akkusativ");
    state = checkAnswers(state, s, 2);
    state = selectCase(state, "p1", "nominativ");
    state = checkAnswers(state, s, 2);
    const results = partResults(state, s);
    expect(results[0].firstCorrect).toBe(false);
    expect(results[0].attemptCount).toBe(2);
    expect(state.parts[0].status).toBe("correct");
  });
});