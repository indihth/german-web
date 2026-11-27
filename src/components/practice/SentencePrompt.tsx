import type { CaseId, Sentence, SentencePart } from "@/lib/domain";
import type { PartPracticeState } from "@/lib/domain";
import { CASE_IDS } from "@/lib/domain";
import { CASE_STYLES } from "@/lib/cases";
import { CaseChoice } from "./CaseChoice";
import { GenderMark } from "./GenderMark";
import { TipCard } from "./TipCard";
import type { SelectionFlash } from "./selection-flash";

function segments(
  sentence: string,
  parts: SentencePart[],
  states: PartPracticeState[],
): { text: string; part?: SentencePart; state?: PartPracticeState }[] {
  const stateMap = new Map(states.map((s) => [s.partId, s]));
  const sorted = [...parts].sort((a, b) => a.start - b.start);
  const out: {
    text: string;
    part?: SentencePart;
    state?: PartPracticeState;
  }[] = [];
  let cursor = 0;
  for (const p of sorted) {
    if (p.start > cursor) {
      out.push({ text: sentence.slice(cursor, p.start) });
    }
    out.push({
      text: p.text,
      part: p,
      state: stateMap.get(p.id),
    });
    cursor = p.end;
  }
  if (cursor < sentence.length) {
    out.push({ text: sentence.slice(cursor) });
  }
  return out;
}

export function SentencePrompt({
  sentence,
  parts,
  states,
  activePartId,
  explanationPartId,
  selectionFlash,
  onPartFocus,
  onShowExplanation,
  onSelectCase,
}: {
  sentence: Sentence;
  parts: SentencePart[];
  states: PartPracticeState[];
  activePartId: string | null;
  explanationPartId: string | null;
  selectionFlash: SelectionFlash | null;
  onPartFocus: (partId: string) => void;
  onShowExplanation: (partId: string) => void;
  onSelectCase: (partId: string, caseId: CaseId) => void;
}) {
  const segs = segments(sentence.sentence, parts, states);
  const activePart = activePartId
    ? parts.find((p) => p.id === activePartId)
    : undefined;
  const activeState = activePartId
    ? states.find((s) => s.partId === activePartId)
    : undefined;

  const explanationPart = explanationPartId
    ? parts.find((p) => p.id === explanationPartId)
    : undefined;

  const lingerPicker = Boolean(
    selectionFlash && activePartId === selectionFlash.partId,
  );

  const showPicker = Boolean(
    activePart &&
      activeState &&
      (activeState.status === "open" || lingerPicker),
  );

  const allResolved = parts.every((part) => {
    const st = states.find((s) => s.partId === part.id);
    return st && (st.status === "correct" || st.status === "revealed");
  });

  const sortedParts = [...parts].sort((a, b) => a.start - b.start);

  const showTip = Boolean(
    explanationPart && !showPicker && !allResolved,
  );

  const choicesLocked = Boolean(selectionFlash);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className="type-sentence shrink-0 text-ink">
        {segs.map((seg, i) => {
          if (!seg.part || !seg.state) {
            return <span key={i}>{seg.text}</span>;
          }

          const part = seg.part;
          const st = seg.state;
          const isActive = activePartId === part.id;
          const lingerThis =
            lingerPicker && selectionFlash?.partId === part.id;
          const settled = st.status === "correct" || st.status === "revealed";
          const style =
            settled && !lingerThis ? CASE_STYLES[part.case] : null;
          const tipOpen = explanationPartId === part.id;

          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                if (st.status === "open") onPartFocus(part.id);
                else onShowExplanation(part.id);
              }}
              disabled={choicesLocked && st.status === "open"}
              className={`inline rounded-none px-0.5 text-left align-baseline transition ${
                style ? `${style.bg} ${style.text}` : ""
              } ${
                (st.status === "open" && isActive) || lingerThis
                  ? "border border-ink px-1 py-0"
                  : st.status === "open"
                    ? "border border-transparent underline decoration-ink decoration-dotted underline-offset-4 hover:decoration-solid"
                    : tipOpen
                      ? "border border-ink/40 px-1 py-0"
                      : "cursor-pointer border border-transparent hover:opacity-90"
              } ${choicesLocked && st.status === "open" ? "pointer-events-none" : ""}`}
              aria-expanded={st.status === "open" ? isActive : tipOpen}
            >
              {seg.text}
              <GenderMark gender={part.gender} />
            </button>
          );
        })}
      </p>

      {showPicker && activePart && activeState ? (
        <div className="mt-auto flex shrink-0 flex-col gap-3">
          <p className="label-caps shrink-0 text-center text-muted">
            Kasus für: {activePart.text.toUpperCase()}
            <GenderMark gender={activePart.gender} />
          </p>
          <div className="grid h-[33dvh] min-h-0 grid-cols-2 grid-rows-2 gap-2">
            {CASE_IDS.map((caseId) => (
              <CaseChoice
                key={caseId}
                caseId={caseId}
                selected={
                  !choicesLocked && activeState.selected === caseId
                }
                locked={choicesLocked}
                flashed={
                  selectionFlash?.partId === activePart.id &&
                  selectionFlash.caseId === caseId
                    ? selectionFlash.outcome
                    : undefined
                }
                onSelect={() => onSelectCase(activePart.id, caseId)}
              />
            ))}
          </div>
        </div>
      ) : allResolved ? (
        <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto">
          <p className="label-caps text-muted">Erklärungen</p>
          {sortedParts.map((part) => (
            <TipCard key={part.id} part={part} />
          ))}
        </div>
      ) : showTip && explanationPart ? (
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
          <TipCard part={explanationPart} />
        </div>
      ) : (
        <div className="flex-1" aria-hidden />
      )}
    </div>
  );
}