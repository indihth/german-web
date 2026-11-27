"use client";

import Link from "next/link";
import { RetryRow } from "@/components/retry/RetryRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { useClientStorage } from "@/hooks/useClientStorage";
import { getRetryLater } from "@/lib/progress/local-storage";

export default function RetryPage() {
  const entries = useClientStorage(() => getRetryLater(), []);

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header>
        <p className="label-caps text-muted">Review</p>
        <h1 className="type-display mt-2">Wiederholen</h1>
        <p className="mt-2 text-muted">
          Sätze, die du verpasst hast, sammeln sich hier.
        </p>
      </header>

      {entries.length === 0 ? (
        <EmptyState title="Noch nichts zu wiederholen." />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {entries.map((e) => (
              <RetryRow key={e.sentenceId} entry={e} />
            ))}
          </ul>
          <Link href="/practice/session?review=1" className="btn-pill">
            Wiederholung starten
          </Link>
        </>
      )}
    </div>
  );
}