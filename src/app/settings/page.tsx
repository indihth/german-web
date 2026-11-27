"use client";

import { useClientStorage } from "@/hooks/useClientStorage";
import type { Settings } from "@/lib/domain";
import { getSettings, saveSettings } from "@/lib/progress/local-storage";

const DEFAULT_SETTINGS: Settings = { maxExtraAttempts: 2, randomize: true };

export default function SettingsPage() {
  const settings = useClientStorage(() => getSettings(), DEFAULT_SETTINGS);

  const update = (patch: Partial<Settings>) => {
    saveSettings({ ...settings, ...patch });
  };

  return (
    <div className="flex flex-1 flex-col gap-5">
      <header>
        <p className="label-caps text-muted">Account</p>
        <h1 className="type-display mt-2">Einstellungen</h1>
      </header>

      <section className="card-surface space-y-4 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold">Extra-Versuche pro Fehler</p>
            <p className="mt-1 text-sm text-muted">
              {settings.maxExtraAttempts === 0
                ? "Nach dem ersten Fehler wird die Lösung gezeigt."
                : `Bis zu ${settings.maxExtraAttempts} weitere Versuche nach einer falschen Antwort.`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-raised text-lg font-semibold"
              disabled={settings.maxExtraAttempts <= 0}
              onClick={() =>
                update({
                  maxExtraAttempts: Math.max(0, settings.maxExtraAttempts - 1),
                })
              }
              aria-label="Decrease extra attempts"
            >
              −
            </button>
            <span className="w-8 text-center text-lg font-bold">
              {settings.maxExtraAttempts}
            </span>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-raised text-lg font-semibold"
              disabled={settings.maxExtraAttempts >= 3}
              onClick={() =>
                update({
                  maxExtraAttempts: Math.min(3, settings.maxExtraAttempts + 1),
                })
              }
              aria-label="Increase extra attempts"
            >
              +
            </button>
          </div>
        </div>
      </section>

      <section className="card-surface flex items-center justify-between gap-4 p-5">
        <div>
          <p className="font-semibold">Sätze mischen</p>
          <p className="mt-1 text-sm text-muted">
            Reihenfolge innerhalb jeder Stufe zufällig.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.randomize}
          onClick={() => update({ randomize: !settings.randomize })}
          className={`relative h-8 w-14 rounded-full transition ${
            settings.randomize ? "bg-brand" : "bg-raised"
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-ink shadow transition ${
              settings.randomize ? "left-7" : "left-1"
            }`}
          />
        </button>
      </section>
    </div>
  );
}