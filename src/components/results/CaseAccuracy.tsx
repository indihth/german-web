import { CASE_LABELS, CASE_STYLES } from "@/lib/cases";
import type { CaseId } from "@/lib/domain";

const BAR: Record<CaseId, string> = {
  nominativ: "bg-case-nom",
  akkusativ: "bg-case-akku",
  dativ: "bg-case-dat",
  genitiv: "bg-case-gen",
};

export function CaseAccuracy({
  caseId,
  firstCorrect,
  firstTotal,
  extraDetail,
  compact,
}: {
  caseId: CaseId;
  firstCorrect: number;
  firstTotal: number;
  extraDetail?: string;
  compact?: boolean;
}) {
  const accuracy = firstTotal === 0 ? 0 : firstCorrect / firstTotal;
  const pct = Math.round(accuracy * 100);
  const style = CASE_STYLES[caseId];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className={`font-bold ${style.text}`}>
          {CASE_LABELS[caseId]}
        </span>
        <span className="font-semibold text-muted">
          {firstTotal === 0 ? "—" : `${pct}%`}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-sm bg-raised">
        <div
          className={`h-full ${BAR[caseId]}`}
          style={{ width: `${firstTotal === 0 ? 0 : pct}%` }}
        />
      </div>
      {!compact ? (
        extraDetail ? (
          <p className="text-xs text-muted">{extraDetail}</p>
        ) : (
          <p className="text-xs text-muted">
            {firstCorrect} / {firstTotal} im ersten Versuch
          </p>
        )
      ) : (
        <p className="text-xs text-muted">
          {firstTotal === 0
            ? "0/0"
            : `${firstCorrect}/${firstTotal} im ersten Versuch`}
        </p>
      )}
    </div>
  );
}