import { CASE_LABELS, CASE_CHOICE_WRONG, caseChoiceCorrectClasses, caseChoiceIdleClasses } from "@/lib/cases";
import type { CaseId } from "@/lib/domain";

export function CaseChoice({
  caseId,
  selected,
  locked,
  flashed,
  onSelect,
}: {
  caseId: CaseId;
  selected: boolean;
  locked: boolean;
  flashed?: "correct" | "wrong";
  onSelect: () => void;
}) {
  const isFlashed = Boolean(flashed);

  const stateClasses =
    flashed === "wrong"
      ? CASE_CHOICE_WRONG
      : flashed === "correct"
        ? caseChoiceCorrectClasses(caseId)
        : locked
          ? "cursor-default border-transparent bg-raised text-muted opacity-90"
          : selected
            ? `${caseChoiceIdleClasses(caseId)} ring-1 ring-inset`
            : caseChoiceIdleClasses(caseId);

  const motionClass =
    flashed === "correct"
      ? "animate-answer-pop"
      : flashed === "wrong"
        ? "animate-answer-shake"
        : "";

  return (
    <button
      type="button"
      disabled={locked && !isFlashed}
      onClick={onSelect}
      className={`flex h-full min-h-0 w-full items-center justify-center rounded-none border px-3 py-4 text-xl font-bold transition ${stateClasses} ${motionClass}`}
      aria-pressed={selected || isFlashed}
    >
      {CASE_LABELS[caseId]}
    </button>
  );
}