"use client";

import { useState } from "react";
import {
  CASE_LABELS,
  CASE_STYLES,
  caseChoiceIdleClasses,
} from "@/lib/cases";
import type { SentencePart } from "@/lib/domain";
import { ArticleTable } from "./ArticleTable";
import { GenderMark } from "./GenderMark";

export function TipCard({ part }: { part: SentencePart }) {
  const [articleOpen, setArticleOpen] = useState(false);
  const style = CASE_STYLES[part.case];

  return (
    <div
      className={`rounded-none px-4 py-4 text-left ${caseChoiceIdleClasses(part.case)}`}
    >
      <p className={`label-caps ${style.text}`}>
        {CASE_LABELS[part.case]} · {part.text}
        <GenderMark gender={part.gender} />
      </p>
      <p className="type-explanation mt-2 text-ink/90">{part.explanation}</p>
      <button
        type="button"
        onClick={() => setArticleOpen((open) => !open)}
        className={`mt-3 rounded-none border px-4 py-2.5 text-sm font-bold transition ${
          articleOpen
            ? `${style.fill} ${style.fillText} border-transparent`
            : `border ${style.border} bg-card ${style.text}`
        }`}
        aria-expanded={articleOpen}
      >
        {articleOpen ? "Tabelle ausblenden" : "Artikeltabelle anzeigen"}
      </button>
      {articleOpen ? <ArticleTable caseId={part.case} /> : null}
    </div>
  );
}