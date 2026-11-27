import type {
  CaseId,
  PartAttempt,
  PartPracticeState,
  PartResult,
  Sentence,
  SentencePracticeState,
} from "../domain";

export function createSentenceState(
  sentence: Sentence,
): SentencePracticeState {
  return {
    sentenceId: sentence.id,
    resolved: false,
    parts: sentence.parts.map((p) => ({
      partId: p.id,
      status: "open",
      selected: null,
      attempts: [],
      whyOpen: false,
    })),
  };
}

export function selectCase(
  state: SentencePracticeState,
  partId: string,
  caseId: CaseId,
): SentencePracticeState {
  return {
    ...state,
    parts: state.parts.map((p) => {
      if (p.partId !== partId || p.status !== "open") return p;
      return { ...p, selected: caseId };
    }),
  };
}

export function canCheck(state: SentencePracticeState): boolean {
  const open = state.parts.filter((p) => p.status === "open");
  if (open.length === 0) return false;
  return open.every((p) => p.selected !== null);
}

export function isResolved(state: SentencePracticeState): boolean {
  return state.parts.every(
    (p) => p.status === "correct" || p.status === "revealed",
  );
}

function gradePart(
  part: PartPracticeState,
  expected: CaseId,
  maxExtraAttempts: number,
): PartPracticeState {
  if (part.status !== "open" || part.selected === null) return part;

  const n = part.attempts.length + 1;
  const correct = part.selected === expected;
  const attempt: PartAttempt = { selected: part.selected, correct, n };
  const attempts = [...part.attempts, attempt];

  if (correct) {
    return {
      ...part,
      status: "correct",
      attempts,
      selected: part.selected,
      whyOpen: n === 1 ? false : true,
    };
  }

  const maxAttempts = 1 + maxExtraAttempts;
  if (attempts.length >= maxAttempts) {
    return {
      ...part,
      status: "revealed",
      attempts,
      selected: null,
      whyOpen: true,
    };
  }

  return {
    ...part,
    status: "open",
    attempts,
    selected: null,
    whyOpen: true,
  };
}

export function answerPart(
  state: SentencePracticeState,
  sentence: Sentence,
  partId: string,
  caseId: CaseId,
  maxExtraAttempts: number,
): SentencePracticeState {
  const withSelect = selectCase(state, partId, caseId);
  return checkAnswers(withSelect, sentence, maxExtraAttempts);
}

/** Next still-open part after partId in sentence order; wraps to the first open part. */
export function nextOpenPartId(
  state: SentencePracticeState,
  sentence: Sentence,
  afterPartId: string,
): string | null {
  const open = state.parts.filter((p) => p.status === "open");
  if (open.length === 0) return null;
  const ids = sentence.parts.map((p) => p.id);
  const start = ids.indexOf(afterPartId);
  const ordered =
    start >= 0
      ? [...ids.slice(start + 1), ...ids.slice(0, start + 1)]
      : ids;
  for (const id of ordered) {
    if (open.some((p) => p.partId === id)) return id;
  }
  return open[0]!.partId;
}

/** First unresolved part in sentence order. */
export function firstOpenPartId(
  state: SentencePracticeState,
  sentence: Sentence,
): string | null {
  for (const p of sentence.parts) {
    const ps = state.parts.find((s) => s.partId === p.id);
    if (ps?.status === "open") return p.id;
  }
  return null;
}

export function checkAnswers(
  state: SentencePracticeState,
  sentence: Sentence,
  maxExtraAttempts: number,
): SentencePracticeState {
  const partMap = new Map(sentence.parts.map((p) => [p.id, p]));
  const parts = state.parts.map((ps) => {
    const def = partMap.get(ps.partId);
    if (!def || ps.status !== "open") return ps;
    return gradePart(ps, def.case, maxExtraAttempts);
  });
  const resolved = parts.every(
    (p) => p.status === "correct" || p.status === "revealed",
  );
  return { ...state, parts, resolved };
}

export function toggleWhy(
  state: SentencePracticeState,
  partId: string,
): SentencePracticeState {
  return {
    ...state,
    parts: state.parts.map((p) =>
      p.partId === partId ? { ...p, whyOpen: !p.whyOpen } : p,
    ),
  };
}

export function partResults(
  state: SentencePracticeState,
  sentence: Sentence,
): PartResult[] {
  const defMap = new Map(sentence.parts.map((p) => [p.id, p]));
  return state.parts.map((ps) => {
    const def = defMap.get(ps.partId)!;
    const first = ps.attempts[0];
    return {
      partId: ps.partId,
      expectedCase: def.case,
      firstCorrect: first?.correct ?? false,
      attemptCount: ps.attempts.length,
      revealed: ps.status === "revealed",
    };
  });
}

export function sentenceHadMiss(state: SentencePracticeState): boolean {
  return state.parts.some(
    (p) =>
      p.attempts.length > 0 &&
      (p.attempts[0].correct === false || p.status === "revealed"),
  );
}

export function missedPartIds(state: SentencePracticeState): string[] {
  return state.parts
    .filter(
      (p) =>
        p.attempts.length > 0 &&
        (p.attempts[0].correct === false || p.status === "revealed"),
    )
    .map((p) => p.partId);
}