"use client";

import Link from "next/link";
import { CaseAccuracy } from "@/components/results/CaseAccuracy";
import { EmptyState } from "@/components/ui/EmptyState";
import { useClientStorage } from "@/hooks/useClientStorage";
import { CASE_IDS } from "@/lib/domain";
import { getStats } from "@/lib/progress/local-storage";
import {
  emptyGlobalStats,
  overallFirstAttemptAccuracy,
} from "@/lib/practice/summary";

export default function StatsPage() {
  const stats = useClientStorage(() => getStats(), emptyGlobalStats());
  const overall = overallFirstAttemptAccuracy(stats);
  const hasData = overall !== null;

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header>
        <p className="label-caps text-muted">Progress</p>
        <h1 className="type-display mt-2">Deine Statistik</h1>
      </header>

      {!hasData ? (
        <EmptyState title="Noch keine Übungsdaten.">
          <Link href="/practice" className="font-semibold text-brand underline">
            Übung starten
          </Link>
        </EmptyState>
      ) : (
        <>
          <section className="card-surface p-5">
            <p className="label-caps text-muted">Insgesamt</p>
            <p className="mt-2 text-5xl font-extrabold tracking-tight">
              {Math.round(overall! * 100)}%
            </p>
            <p className="mt-1 text-sm text-muted">Treffer beim 1. Versuch</p>
          </section>

          <section className="card-surface space-y-4 p-5">
            <h2 className="label-caps text-muted">Nach Fall</h2>
            {CASE_IDS.map((c) => {
              const b = stats.byCase[c];
              const firstTotal = b.firstCorrect + b.firstIncorrect;
              return (
                <CaseAccuracy
                  key={c}
                  caseId={c}
                  firstCorrect={b.firstCorrect}
                  firstTotal={firstTotal}
                  extraDetail={`${b.extraAttempts} Extra-Versuche · ${b.revealed} aufgedeckt`}
                />
              );
            })}
          </section>

          {stats.sessions.length > 0 ? (
            <section className="space-y-2">
              <h2 className="px-1 font-bold">Letzte Sessions</h2>
              <ul className="flex flex-col gap-2">
                {[...stats.sessions].reverse().slice(0, 20).map((s) => (
                  <li
                    key={s.id}
                    className="card-surface flex justify-between px-4 py-3 text-sm"
                  >
                    <span>
                      {new Date(s.completedAt).toLocaleDateString()}{" "}
                      <span className="text-muted">
                        {s.mode === "review"
                          ? "Wiederholung"
                          : (s.level ?? "Übung")}
                      </span>
                    </span>
                    <span className="font-semibold">
                      {Math.round(s.firstAttemptAccuracy * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}