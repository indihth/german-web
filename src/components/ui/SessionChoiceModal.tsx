"use client";

type SessionChoiceModalProps = {
  onContinue: () => void;
  onNew: () => void;
};

export function SessionChoiceModal({
  onContinue,
  onNew,
}: SessionChoiceModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-4 pb-28 pt-4 sm:items-center sm:pb-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-choice-title"
    >
      <div className="w-full max-w-md rounded-none bg-card p-6 shadow-lg">
        <p className="label-caps text-muted">Aktive Session</p>
        <h2
          id="session-choice-title"
          className="mt-2 text-xl font-extrabold leading-tight text-ink"
        >
          Du hast eine laufende Übung.
        </h2>
        <p className="mt-2 text-sm text-muted">
          Möchtest du fortfahren oder eine neue Session starten?
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button type="button" onClick={onContinue} className="btn-pill w-full">
            Fortsetzen
          </button>
          <button
            type="button"
            onClick={onNew}
            className="btn-pill-outline w-full"
          >
            Neu starten
          </button>
        </div>
      </div>
    </div>
  );
}