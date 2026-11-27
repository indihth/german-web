"use client";

import Link from "next/link";
import { CaseAccuracy } from "@/components/results/CaseAccuracy";
import { useClientStorage } from "@/hooks/useClientStorage";
import { CASE_IDS } from "@/lib/domain";
import type { SessionSummary } from "@/lib/domain";
import {
  getLastSummary,
  getRetryLater,
} from "@/lib/progress/local-storage";

export default function ResultsPage() {
  const summary = useClientStorage<SessionSummary | null>(
    () => getLastSummary(),
    null,
  );
  const retryCount = useClientStorage(() => getRetryLater().length, 0);

  if (!summary) {
    return (
      <div className="space-y-4">
        <p className="text-muted">Noch keine Ergebnisse.</p>
        <Link href="/practice" className="font-semibold text-brand underline">
          Übung starten
        </Link>
      </div>
    );
  }

  const pct = Math.round(summary.firstAttemptAccuracy * 100);
  const levelLabel = summary.level ? summary.level : "Wiederholung";

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header>
        <p className="label-caps text-muted">Session beendet</p>
        <h1 className="type-display mt-2">Ergebnis · {levelLabel}</h1>
      </header>

      <section className="card-surface flex gap-6 p-5">
        <div className="min-w-0 flex-1">
          <p className="label-caps text-muted">Treffer beim 1. Versuch</p>
          <p className="mt-2 text-5xl font-extrabold">{pct}%</p>
        </div>
        <ul className="space-y-1 text-sm text-muted">
          <li>
            {summary.sentencesCompleted} Satz
            {summary.sentencesCompleted === 1 ? "" : "e"}
          </li>
          <li>
            {summary.partsFirstCorrect} / {summary.partsTotal} richtig
          </li>
          <li>{summary.sentencesWithRetries} Wiederholungen</li>
          <li>{summary.partsRevealed} aufgedeckt</li>
        </ul>
      </section>

      <section className="card-surface space-y-4 p-5">
        <h2 className="label-caps text-muted">Nach Fall</h2>
        {CASE_IDS.map((c) => (
          <CaseAccuracy
            key={c}
            caseId={c}
            firstCorrect={summary.byCase[c].firstCorrect}
            firstTotal={summary.byCase[c].firstTotal}
            compact
          />
        ))}
      </section>

      <div className="mt-auto flex flex-col gap-2">
        {summary.level ? (
          <Link
            href={`/practice/session?level=${encodeURIComponent(summary.level)}`}
            className="btn-pill"
          >
            Nochmal üben
          </Link>
        ) : (
          <Link href="/practice" className="btn-pill">
            Nochmal üben
          </Link>
        )}
        {retryCount > 0 ? (
          <Link
            href="/practice/session?review=1"
            className="py-3 text-center text-sm font-semibold text-muted underline"
          >
            Fehler wiederholen
          </Link>
        ) : null}
      </div>
    </div>
  );
}