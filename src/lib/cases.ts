import type { CaseId, Gender } from "./domain";

export const CASE_LABELS: Record<CaseId, string> = {
  nominativ: "Nominativ",
  akkusativ: "Akkusativ",
  dativ: "Dativ",
  genitiv: "Genitiv",
};

/** Tailwind classes for solved / revealed case chips and highlights */
export const CASE_STYLES: Record<
  CaseId,
  {
    bg: string;
    text: string;
    border: string;
    fill: string;
    fillText: string;
    bar: string;
  }
> = {
  nominativ: {
    bg: "bg-case-nom/15",
    text: "text-case-nom",
    border: "border-case-nom",
    fill: "bg-case-nom",
    fillText: "text-brand-ink",
    bar: "bg-case-nom",
  },
  akkusativ: {
    bg: "bg-case-akku/15",
    text: "text-case-akku",
    border: "border-case-akku",
    fill: "bg-case-akku",
    fillText: "text-brand-ink",
    bar: "bg-case-akku",
  },
  dativ: {
    bg: "bg-case-dat/15",
    text: "text-case-dat",
    border: "border-case-dat",
    fill: "bg-case-dat",
    fillText: "text-brand-ink",
    bar: "bg-case-dat",
  },
  genitiv: {
    bg: "bg-case-gen/15",
    text: "text-case-gen",
    border: "border-case-gen",
    fill: "bg-case-gen",
    fillText: "text-brand-ink",
    bar: "bg-case-gen",
  },
};

export function caseChipClasses(caseId: CaseId): string {
  const s = CASE_STYLES[caseId];
  return `${s.bg} ${s.text} border ${s.border}`;
}

export function caseChoiceIdleClasses(caseId: CaseId): string {
  const s = CASE_STYLES[caseId];
  return `border ${s.border} bg-card ${s.text}`;
}

export function caseChoiceCorrectClasses(caseId: CaseId): string {
  const s = CASE_STYLES[caseId];
  return `${s.fill} ${s.fillText} border border-transparent`;
}

export const CASE_CHOICE_WRONG = "bg-wrong text-brand-ink border border-transparent";

/** Left accent on tip cards */
export const CASE_TIP_BORDER: Record<CaseId, string> = {
  nominativ: "border-l-case-nom",
  akkusativ: "border-l-case-akku",
  dativ: "border-l-case-dat",
  genitiv: "border-l-case-gen",
};

export function genderMark(gender: Gender | null): string | null {
  if (!gender) return null;
  if (gender === "masculine") return "m";
  if (gender === "feminine") return "f";
  return "n";
}

/** Weakest-case tie-break order (first = preferred when picking weakness) */
export const WEAKEST_CASE_ORDER: CaseId[] = [
  "genitiv",
  "dativ",
  "akkusativ",
  "nominativ",
];