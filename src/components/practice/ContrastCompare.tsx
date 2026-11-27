"use client";

import { useState } from "react";
import type { CaseId, Sentence } from "@/lib/domain";
import { contentRepository } from "@/lib/content/repository";
import { CASE_LABELS, CASE_STYLES } from "@/lib/cases";
import { contrastPartDiffs } from "@/lib/practice/contrast";

export function ContrastCompare({ sentence }: { sentence: Sentence }) {
  const [open, setOpen] = useState(false);

  if (!sentence.contrastId) return null;

  const other = contentRepository.getById(sentence.contrastId);
  if (!other) return null;

  const diffs = contrastPartDiffs(sentence, other);
  if (diffs.length === 0) return null;

  return (
    <div className="shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="card-muted w-full rounded-xl px-4 py-3 text-left"
        aria-expanded={open}
      >
        <p className="label-caps text-muted">Zum Vergleich</p>
        <p className="mt-1 text-sm italic text-ink">{other.sentence}</p>
        <p className="mt-1 text-xs font-semibold text-muted">
          {open ? "Weniger anzeigen" : "Wechselpräposition: Wo? vs. Wohin?"}
        </p>
      </button>

      {open ? (
        <div className="mt-2 space-y-3 px-1">
          {diffs.map((d) => (
            <div key={d.lemma} className="space-y-2 text-sm">
              <p className="font-semibold text-ink">{d.lemma}</p>
              <DiffLine label="Dieser Satz" side={d.here} />
              <DiffLine label="Vergleichssatz" side={d.there} />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function DiffLine({
  label,
  side,
}: {
  label: string;
  side: { text: string; case: CaseId; explanation: string };
}) {
  const style = CASE_STYLES[side.case];
  return (
    <div className="rounded-xl border border-white/10 bg-card px-3 py-2">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-0.5">
        <span className="font-medium text-ink">{side.text}</span>
        <span
          className={`ml-2 rounded-md px-1.5 py-0.5 text-xs font-bold ${style.bg} ${style.text}`}
        >
          {CASE_LABELS[side.case]}
        </span>
      </p>
      <p className="mt-1 text-sm leading-snug text-ink/80">
        {side.explanation}
      </p>
    </div>
  );
}