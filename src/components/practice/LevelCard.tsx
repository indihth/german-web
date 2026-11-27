import type { Level } from "@/lib/domain";

const FOCUS: Record<Level, string> = {
  "A1-A2": "Subjekte, direkte Objekte und Dativ-Verben.",
  "B1-B2": "Präpositionen: Ort (Wo?) oder Ziel (Wohin?)",
  C1: "Genitiv und gemischte Sätze.",
  C2: "Gemischte Sätze mit weniger offensichtlichen Hinweisen.",
};

export function LevelCard({
  level,
  count,
  disabled,
  selected,
  onSelect,
}: {
  level: Level;
  count: number;
  disabled?: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const countLabel = `${count} Satz${count === 1 ? "" : "e"}`;

  return (
    <button
      type="button"
      disabled={disabled || count === 0}
      onClick={onSelect}
      className={`w-full rounded-xl bg-card p-5 text-left transition ${
        selected && count > 0 ? "ring-1 ring-brand" : "ring-1 ring-transparent"
      } ${disabled || count === 0 ? "cursor-not-allowed opacity-50" : ""}`}
      aria-pressed={selected}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold text-ink">{level}</h2>
        <span
          className={`text-sm font-semibold ${
            selected && count > 0 ? "text-brand" : "text-muted"
          }`}
        >
          {countLabel}
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{FOCUS[level]}</p>
    </button>
  );
}