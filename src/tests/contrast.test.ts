import { describe, expect, it } from "vitest";
import sentences from "@/data/sentences.json";
import type { Sentence } from "@/lib/domain";
import { contrastPartDiffs } from "@/lib/practice/contrast";

const byId = Object.fromEntries(
  (sentences as Sentence[]).map((s) => [s.id, s]),
);

describe("contrastPartDiffs", () => {
  it("finds dativ vs akkusativ on Park", () => {
    const a = byId["b1-014"];
    const b = byId["b1-015"];
    const diffs = contrastPartDiffs(a, b);
    expect(diffs).toHaveLength(1);
    expect(diffs[0].lemma).toBe("Park");
    expect(diffs[0].here.case).toBe("dativ");
    expect(diffs[0].there.case).toBe("akkusativ");
  });

  it("ignores non-wechsel contrast pairs", () => {
    const helfen = byId["a1-006"];
    const sehen = byId["a1-008"];
    expect(contrastPartDiffs(helfen, sehen)).toHaveLength(0);
    expect(contrastPartDiffs(sehen, helfen)).toHaveLength(0);
  });
});