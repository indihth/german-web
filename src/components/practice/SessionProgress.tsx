export function SessionProgress({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const pct = total === 0 ? 0 : (current / total) * 100;
  return (
    <div className="min-w-[5.5rem] space-y-1">
      <span className="block text-right text-sm font-semibold text-muted">
        {current} / {total}
      </span>
      <div
        className="h-1.5 overflow-hidden rounded-sm bg-raised"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <div
          className="h-full bg-ink transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}