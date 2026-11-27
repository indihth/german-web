import { describe, expect, it } from "vitest";
import { contentRepository } from "@/lib/content/repository";
import { selectPracticeSentences, sessionLength } from "@/lib/practice/select";

describe("session selection", () => {
  it("caps at available sentences", () => {
    expect(sessionLength(contentRepository, "C2")).toBe(1);
    const ids = selectPracticeSentences(contentRepository, "C2", false);
    expect(ids).toHaveLength(1);
  });

  it("returns sorted ids when not randomised", () => {
    const ids = selectPracticeSentences(contentRepository, "A1-A2", false);
    expect(ids[0]).toBe("a1-001");
  });
});