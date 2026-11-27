import type { Sentence } from "../domain";
import { CASE_IDS } from "../domain";

const LEVELS = new Set(["A1-A2", "B1-B2", "C1", "C2"]);
const GENDERS = new Set(["masculine", "feminine", "neuter"]);
const KINDS = new Set(["noun", "pronoun"]);
const NUMBERS = new Set(["singular", "plural"]);

export function validateSentences(sentences: Sentence[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();

  for (const s of sentences) {
    if (!s.id) errors.push("Sentence missing id");
    else if (ids.has(s.id)) errors.push(`Duplicate sentence id: ${s.id}`);
    else ids.add(s.id);

    if (!LEVELS.has(s.level)) errors.push(`${s.id}: invalid level`);
    if (!s.sentence) errors.push(`${s.id}: empty sentence`);
    if (!s.translation) errors.push(`${s.id}: empty translation`);
    if (!Array.isArray(s.topics) || s.topics.length === 0) {
      errors.push(`${s.id}: topics required`);
    }

    const partIds = new Set<string>();
    const ranges: { start: number; end: number; id: string }[] = [];

    for (const p of s.parts) {
      if (partIds.has(p.id)) errors.push(`${s.id}: duplicate part id ${p.id}`);
      partIds.add(p.id);

      const slice = s.sentence.slice(p.start, p.end);
      if (slice !== p.text) {
        errors.push(
          `${s.id} part ${p.id}: offset mismatch expected "${p.text}" got "${slice}"`,
        );
      }

      if (!CASE_IDS.includes(p.case)) {
        errors.push(`${s.id} part ${p.id}: invalid case`);
      }
      if (!KINDS.has(p.kind)) errors.push(`${s.id} part ${p.id}: invalid kind`);
      if (!NUMBERS.has(p.number))
        errors.push(`${s.id} part ${p.id}: invalid number`);
      if (!p.explanation?.trim())
        errors.push(`${s.id} part ${p.id}: explanation required`);

      if (p.kind === "pronoun") {
        if (p.lemma !== null)
          errors.push(`${s.id} part ${p.id}: pronoun lemma must be null`);
        if (p.gender !== null)
          errors.push(`${s.id} part ${p.id}: pronoun gender must be null`);
      } else {
        if (!p.lemma) errors.push(`${s.id} part ${p.id}: noun needs lemma`);
        if (!p.gender || !GENDERS.has(p.gender))
          errors.push(`${s.id} part ${p.id}: noun needs gender`);
      }

      ranges.push({ start: p.start, end: p.end, id: p.id });
    }

    ranges.sort((a, b) => a.start - b.start);
    for (let i = 1; i < ranges.length; i++) {
      if (ranges[i].start < ranges[i - 1].end) {
        errors.push(
          `${s.id}: overlapping parts ${ranges[i - 1].id} and ${ranges[i].id}`,
        );
      }
    }
  }

  for (const s of sentences) {
    if (s.contrastId !== null && s.contrastId) {
      const exists = sentences.some((x) => x.id === s.contrastId);
      if (!exists) errors.push(`${s.id}: contrastId ${s.contrastId} not found`);
    }
  }

  return errors;
}