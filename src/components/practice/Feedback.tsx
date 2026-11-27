import { Check, X } from "lucide-react";
import { CASE_LABELS, caseChipClasses } from "@/lib/cases";
import type { CaseId } from "@/lib/domain";

export function Feedback({
  status,
  correctCase,
  explanation,
  whyOpen,
  compactWrong,
  onToggleWhy,
}: {
  status: "open" | "correct" | "revealed" | "wrong-pending";
  correctCase?: CaseId;
  explanation: string;
  whyOpen: boolean;
  compactWrong?: boolean;
  onToggleWhy?: () => void;
}) {
  if (status === "open") return null;

  return (
    <div className="mt-1 space-y-1.5" aria-live="polite">
      {status === "correct" ? (
        <p className="flex items-center gap-2 text-sm font-medium text-green-800">
          <Check className="h-4 w-4 shrink-0" aria-hidden />
          Richtig.
        </p>
      ) : null}

      {status === "wrong-pending" ? (
        <p className="flex items-center gap-2 text-sm font-medium text-red-800">
          <X className="h-4 w-4 shrink-0" aria-hidden />
          Falsch.
        </p>
      ) : null}

      {status === "revealed" && correctCase ? (
        <p className={`inline-flex items-center gap-2 rounded-lg border px-2 py-1 text-sm font-medium ${caseChipClasses(correctCase)}`}>
          <Check className="h-4 w-4" aria-hidden />
          {CASE_LABELS[correctCase]}
        </p>
      ) : null}

      {(status === "wrong-pending" || status === "revealed") && (
        <p
          className={`text-sm text-slate-700 ${compactWrong ? "line-clamp-3 leading-snug" : ""}`}
        >
          {explanation}
        </p>
      )}

      {status === "correct" && explanation ? (
        <div>
          <button
            type="button"
            onClick={onToggleWhy}
            className="text-sm font-medium text-slate-600 underline"
          >
            Warum?
          </button>
          {whyOpen ? (
            <p className="mt-1 text-sm text-slate-700">{explanation}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}