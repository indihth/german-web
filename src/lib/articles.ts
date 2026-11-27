import type { CaseId } from "./domain";

export type ArticleForms = { m: string; f: string; n: string; pl: string };

const DEFINITE: Record<CaseId, ArticleForms> = {
  nominativ: { m: "der", f: "die", n: "das", pl: "die" },
  akkusativ: { m: "den", f: "die", n: "das", pl: "die" },
  dativ: { m: "dem", f: "der", n: "dem", pl: "den" },
  genitiv: { m: "des", f: "der", n: "des", pl: "der" },
};

const INDEFINITE: Record<CaseId, ArticleForms> = {
  nominativ: { m: "ein", f: "eine", n: "ein", pl: "—" },
  akkusativ: { m: "einen", f: "eine", n: "ein", pl: "—" },
  dativ: { m: "einem", f: "einer", n: "einem", pl: "—" },
  genitiv: { m: "eines", f: "einer", n: "eines", pl: "—" },
};

export function definiteArticleForms(caseId: CaseId): ArticleForms {
  return DEFINITE[caseId];
}

export function indefiniteArticleForms(caseId: CaseId): ArticleForms {
  return INDEFINITE[caseId];
}