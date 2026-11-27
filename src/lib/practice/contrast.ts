import type { CaseId, Reason, Sentence, SentencePart } from "../domain";

const WECHSEL_REASONS = new Set<Reason>([
  "wechsel-location",
  "wechsel-destination",
]);

export function isWechselCasePart(part: SentencePart): boolean {
  return part.kind === "noun" && WECHSEL_REASONS.has(part.reason);
}

export type ContrastPartDiff = {
  lemma: string;
  here: { text: string; case: CaseId; explanation: string };
  there: { text: string; case: CaseId; explanation: string };
};

function matchPart(part: SentencePart, otherParts: SentencePart[]): SentencePart | undefined {
  if (part.lemma) {
    const byLemma = otherParts.find(
      (p) => p.lemma === part.lemma && p.kind === "noun",
    );
    if (byLemma) return byLemma;
  }
  if (part.trigger) {
    return otherParts.find((p) => p.trigger === part.trigger);
  }
  return undefined;
}

/** Wechselpräposition nouns where the paired sentence uses the other case (Wo? vs Wohin?). */
export function contrastPartDiffs(
  current: Sentence,
  other: Sentence,
): ContrastPartDiff[] {
  const diffs: ContrastPartDiff[] = [];

  for (const p of current.parts) {
    if (!isWechselCasePart(p)) continue;
    const otherPart = matchPart(p, other.parts);
    if (!otherPart || !isWechselCasePart(otherPart)) continue;
    if (otherPart.case === p.case) continue;

    diffs.push({
      lemma: p.lemma ?? p.text,
      here: {
        text: p.text,
        case: p.case,
        explanation: p.explanation,
      },
      there: {
        text: otherPart.text,
        case: otherPart.case,
        explanation: otherPart.explanation,
      },
    });
  }

  return diffs;
}