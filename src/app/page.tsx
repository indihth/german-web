"use client";

import Link from "next/link";
import { CASE_LABELS, caseChipClasses } from "@/lib/cases";
import { useClientStorage } from "@/hooks/useClientStorage";
import {
  getActiveSession,
  getRetryLater,
  getStats,
} from "@/lib/progress/local-storage";
import {
  emptyGlobalStats,
  overallFirstAttemptAccuracy,
  weakestCaseFromStats,
} from "@/lib/practice/summary";

export default function HomePage() {
  const stats = useClientStorage(() => getStats(), emptyGlobalStats());
  const hasSession = useClientStorage(
    () => getActiveSession() !== null,
    false,
  );
  const retryCount = useClientStorage(() => getRetryLater().length, 0);
  const accuracy = overallFirstAttemptAccuracy(stats);
  const weakest = weakestCaseFromStats(stats);

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header>
        <p className="label-caps text-muted">Deutsche Fälle</p>
        <h1 className="type-display mt-2">Hallo!</h1>
        <p className="mt-2 text-muted">
          Erkenne den Kasus in echten Sätzen.
        </p>
      </header>

      <section className="card-hero flex flex-col gap-4 p-5">
        <div>
          <p className="label-caps text-brand-ink/70">Heute</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-tight">
            {hasSession
              ? "Mach weiter, wo du aufgehört hast."
              : "Deine erste Übung wartet."}
          </h2>
        </div>
        {hasSession ? (
          <Link href="/practice/session" className="btn-pill-dark">
            Übung fortsetzen
          </Link>
        ) : (
          <Link href="/practice" className="btn-pill-dark">
            Übung starten
          </Link>
        )}
        {hasSession ? (
          <Link
            href="/practice"
            className="text-center text-sm font-semibold text-brand-ink/80 underline underline-offset-4"
          >
            Neue Session
          </Link>
        ) : null}
      </section>

      {retryCount > 0 ? (
        <section className="card-muted p-5">
          <p className="label-caps text-muted">Zeit zur Wiederholung</p>
          <h2 className="mt-2 text-xl font-bold">
            {retryCount} Satz{retryCount === 1 ? "" : "e"} zu wiederholen
          </h2>
          <p className="mt-2 text-sm text-muted">
            Wiederhole Fehler aus früheren Sessions.
          </p>
          <Link href="/retry" className="btn-pill-outline mt-4">
            Wiederholen
          </Link>
        </section>
      ) : null}

      {(accuracy !== null || weakest) && (
        <section className="card-surface grid grid-cols-2 gap-4 p-5">
          {accuracy !== null ? (
            <div>
              <p className="label-caps text-muted">Treffer beim 1. Versuch</p>
              <p className="mt-2 text-4xl font-extrabold">
                {Math.round(accuracy * 100)}%
              </p>
            </div>
          ) : (
            <div />
          )}
          {weakest ? (
            <div className="flex flex-col items-end justify-end gap-2 text-right">
              <p className="label-caps text-muted">Schwächster Fall</p>
              <span
                className={`rounded-full px-3 py-1 text-sm font-bold ${caseChipClasses(weakest)}`}
              >
                {CASE_LABELS[weakest]}
              </span>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}