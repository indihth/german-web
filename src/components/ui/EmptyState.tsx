import type { ReactNode } from "react";

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="card-muted border border-dashed border-white/15 p-8 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {children ? (
        <div className="mt-2 text-sm text-muted">{children}</div>
      ) : null}
    </div>
  );
}