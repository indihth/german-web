import { describe, expect, it } from "vitest";
import sentences from "@/data/sentences.json";
import type { Sentence } from "@/lib/domain";
import { validateSentences } from "@/lib/content/validator";

describe("validateSentences", () => {
  it("accepts the bundled corpus", () => {
    expect(validateSentences(sentences as Sentence[])).toEqual([]);
  });

  it("rejects offset mismatch", () => {
    const bad = structuredClone(sentences[0]) as Sentence;
    bad.parts[0].start = 0;
    bad.parts[0].end = 3;
    const errors = validateSentences([bad]);
    expect(errors.some((e) => e.includes("offset mismatch"))).toBe(true);
  });
});