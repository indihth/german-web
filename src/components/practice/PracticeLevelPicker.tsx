"use client";

import Link from "next/link";
import { useState } from "react";
import type { Level } from "@/lib/domain";
import { LevelCard } from "./LevelCard";

export function PracticeLevelPicker({
  levels,
  defaultLevel,
}: {
  levels: { level: Level; count: number }[];
  defaultLevel?: Level;
}) {
  const firstAvailable =
    defaultLevel ?? levels.find((l) => l.count > 0)?.level;
  const [selected, setSelected] = useState<Level | undefined>(firstAvailable);

  const selectedCount = levels.find((l) => l.level === selected)?.count ?? 0;
  const canStart = selected && selectedCount > 0;

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header>
        <p className="label-caps text-muted">Practice</p>
        <h1 className="type-display mt-2">Schwierigkeit wählen</h1>
        <p className="mt-2 text-muted">Bis zu 15 Sätze pro Session.</p>
      </header>

      <div className="flex flex-col gap-3">
        {levels.map(({ level, count }) => (
          <LevelCard
            key={level}
            level={level}
            count={count}
            disabled={count === 0}
            selected={selected === level}
            onSelect={() => setSelected(level)}
          />
        ))}
      </div>

      <div className="mt-auto pt-2">
        {canStart ? (
          <Link
            href={`/practice/session?level=${encodeURIComponent(selected)}`}
            className="btn-pill w-full"
          >
            Lektion starten
          </Link>
        ) : (
          <span className="btn-pill block w-full cursor-not-allowed opacity-40">
            Lektion starten
          </span>
        )}
      </div>
    </div>
  );
}