"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ActiveSession, Level, Sentence } from "@/lib/domain";
import type { CaseId } from "@/lib/domain";
import { contentRepository } from "@/lib/content/repository";
import { KEYS } from "@/lib/progress/keys";
import {
  advanceSession,
  createPracticeSession,
  createReviewSession,
  reconcileActiveSession,
} from "@/lib/progress/session";
import {
  answerPart,
  firstOpenPartId,
  isResolved,
  nextOpenPartId,
  partResults,
} from "@/lib/practice/engine";
import {
  commitSentenceResults,
  finishSession,
  getActiveSession,
  getSettings,
  saveActiveSession,
} from "@/lib/progress/local-storage";
import { ContrastCompare } from "./ContrastCompare";
import { SentencePrompt } from "./SentencePrompt";
import type { SelectionFlash } from "./selection-flash";
import { SessionChoiceModal } from "@/components/ui/SessionChoiceModal";
import { SessionProgress } from "./SessionProgress";

const WRONG_FLASH_MS = 2500;
const CORRECT_FLASH_MS = 450;

export function PracticeSessionClient({
  level,
  review,
}: {
  level?: Level;
  review?: boolean;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [focusedPartId, setFocusedPartId] = useState<string | null>(null);
  const [explanationPartId, setExplanationPartId] = useState<string | null>(
    null,
  );
  const [selectionFlash, setSelectionFlash] = useState<SelectionFlash | null>(
    null,
  );
  const [pickerPaused, setPickerPaused] = useState(false);
  const [replacePromptLevel, setReplacePromptLevel] = useState<Level | null>(
    null,
  );
  const flashTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFlashTimeout = useCallback(() => {
    if (flashTimeoutRef.current) {
      clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = null;
    }
  }, []);

  const resumeStoredSession = useCallback((stored: ActiveSession) => {
    const resumed = reconcileActiveSession(stored);
    setReplacePromptLevel(null);
    setSession(resumed);
    saveActiveSession(resumed);
    setReady(true);
  }, []);

  useEffect(() => {
    /* Session bootstrap reads localStorage once on mount */
    const resumeIntent =
      typeof window !== "undefined" &&
      sessionStorage.getItem(KEYS.resumeIntent) === "1";
    if (resumeIntent) {
      sessionStorage.removeItem(KEYS.resumeIntent);
      const stored = getActiveSession();
      if (stored) {
        resumeStoredSession(stored);
        return;
      }
    }

    const settings = getSettings();
    const existing = getActiveSession();

    if (existing && !level && !review) {
      resumeStoredSession(existing);
      return;
    }

    if (review) {
      const s = createReviewSession(settings);
      if (!s) {
        router.replace("/retry");
        return;
      }
      if (existing && existing.mode === "practice") {
        const ok = window.confirm(
          "Starting review will replace your active practice session. Continue?",
        );
        if (!ok) {
          router.replace("/");
          return;
        }
      }
      setSession(s);
      saveActiveSession(s);
      setReady(true);
      return;
    }

    if (level) {
      if (existing ?? getActiveSession()) {
        setReplacePromptLevel(level);
        setReady(true);
        return;
      }
      const s = createPracticeSession(level, settings);
      setSession(s);
      saveActiveSession(s);
      setReady(true);
      return;
    }

    router.replace("/practice");
  }, [level, review, router, resumeStoredSession]);

  const sentence: Sentence | undefined = useMemo(() => {
    if (!session) return undefined;
    const id = session.sentenceIds[session.currentIndex];
    return id ? contentRepository.getById(id) : undefined;
  }, [session]);

  useEffect(() => {
    clearFlashTimeout();
    setFocusedPartId(null);
    setExplanationPartId(null);
    setSelectionFlash(null);
    setPickerPaused(false);
  }, [sentence?.id, clearFlashTimeout]);

  useEffect(() => clearFlashTimeout, [clearFlashTimeout]);

  const persist = useCallback((next: ActiveSession) => {
    setSession(next);
    saveActiveSession(next);
  }, []);

  const commitCurrent = useCallback(
    (state = session?.currentSentenceState) => {
      if (!session || !sentence || !state || !isResolved(state)) return;
      if (session.committedSentenceIds.includes(sentence.id)) return;

      const parts = partResults(state, sentence);
      commitSentenceResults({
        sentenceId: sentence.id,
        parts,
        practiceState: state,
      });

      const next: ActiveSession = {
        ...session,
        committedSentenceIds: [...session.committedSentenceIds, sentence.id],
        pendingResults: [
          ...session.pendingResults,
          { sentenceId: sentence.id, parts },
        ],
      };
      persist(next);
      return next;
    },
    [session, sentence, persist],
  );

  const handleSelectCase = (partId: string, caseId: CaseId) => {
    if (!session || !sentence || !session.currentSentenceState) return;
    if (selectionFlash) return;

    const nextState = answerPart(
      session.currentSentenceState,
      sentence,
      partId,
      caseId,
      session.maxExtraAttempts,
    );
    persist({ ...session, currentSentenceState: nextState });

    const answered = nextState.parts.find((p) => p.partId === partId);
    const lastAttempt = answered?.attempts[answered.attempts.length - 1];
    if (!answered || !lastAttempt) return;

    clearFlashTimeout();
    setFocusedPartId(partId);

    if (answered.status === "open" && !lastAttempt.correct) {
      setSelectionFlash({ partId, caseId, outcome: "wrong" });
      flashTimeoutRef.current = setTimeout(() => {
        setSelectionFlash(null);
        flashTimeoutRef.current = null;
      }, WRONG_FLASH_MS);
      return;
    }

    const settleAfterFlash = (ms: number, after: () => void) => {
      const flash =
        lastAttempt.correct && answered.status === "correct"
          ? ({ partId, caseId, outcome: "correct" } as const)
          : ({ partId, caseId, outcome: "wrong" } as const);
      setSelectionFlash(flash);
      flashTimeoutRef.current = setTimeout(() => {
        setSelectionFlash(null);
        flashTimeoutRef.current = null;
        after();
      }, ms);
    };

    if (answered.status === "correct") {
      setPickerPaused(false);
      settleAfterFlash(CORRECT_FLASH_MS, () => {
        if (isResolved(nextState)) {
          setFocusedPartId(null);
        } else {
          setFocusedPartId(nextOpenPartId(nextState, sentence, partId));
        }
      });
      return;
    }

    if (answered.status === "revealed") {
      settleAfterFlash(WRONG_FLASH_MS, () => {
        setExplanationPartId(partId);
        setPickerPaused(true);
        setFocusedPartId(null);
        if (!isResolved(nextState)) {
          // picker resumes when user taps another open word
        }
      });
    }
  };

  const handleNext = () => {
    if (!session || !sentence || !session.currentSentenceState) return;
    if (!isResolved(session.currentSentenceState)) return;

    let working = commitCurrent(session.currentSentenceState) ?? session;

    if (working.currentIndex + 1 >= working.sentenceIds.length) {
      finishSession(working, working.pendingResults);
      router.push("/practice/results");
      return;
    }

    working = advanceSession(working, sentence.id);
    persist(working);
  };

  const handleEnd = () => {
    if (!session) return;
    let working = { ...session };
    if (
      sentence &&
      working.currentSentenceState &&
      isResolved(working.currentSentenceState) &&
      !working.committedSentenceIds.includes(sentence.id)
    ) {
      const committed = commitCurrent(working.currentSentenceState);
      if (committed) working = committed;
    }

    if (working.pendingResults.length > 0) {
      finishSession(working, working.pendingResults);
      router.push("/practice/results");
    } else {
      saveActiveSession(null);
      router.push("/");
    }
  };

  if (replacePromptLevel) {
    return (
      <SessionChoiceModal
        onContinue={() => {
          sessionStorage.setItem(KEYS.resumeIntent, "1");
          router.replace("/practice/session");
        }}
        onNew={() => {
          sessionStorage.removeItem(KEYS.resumeIntent);
          const settings = getSettings();
          const s = createPracticeSession(replacePromptLevel, settings);
          saveActiveSession(s);
          setSession(s);
          setReplacePromptLevel(null);
        }}
      />
    );
  }

  if (!ready || !session) {
    return <p className="text-muted">Laden…</p>;
  }

  if (!sentence || !session.currentSentenceState) {
    return <p className="text-muted">Sitzung abgeschlossen.</p>;
  }

  const state = session.currentSentenceState;
  const resolved = isResolved(state);
  const activePartId = pickerPaused
    ? null
    : focusedPartId ?? firstOpenPartId(state, sentence);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleEnd}
          className="min-h-11 text-sm font-semibold text-muted"
        >
          Beenden
        </button>
        <SessionProgress
          current={session.currentIndex + 1}
          total={session.sentenceIds.length}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <SentencePrompt
        sentence={sentence}
        parts={sentence.parts}
        states={state.parts}
        activePartId={activePartId}
        explanationPartId={explanationPartId}
        selectionFlash={selectionFlash}
        onPartFocus={(partId) => {
          if (selectionFlash) return;
          const ps = state.parts.find((p) => p.partId === partId);
          if (ps?.status === "open") {
            setPickerPaused(false);
            setExplanationPartId(null);
            setFocusedPartId(partId);
          }
        }}
        onShowExplanation={(partId) => {
          if (selectionFlash) return;
          const ps = state.parts.find((p) => p.partId === partId);
          if (ps?.status !== "correct" && ps?.status !== "revealed") return;
          const next =
            explanationPartId === partId ? null : partId;
          setExplanationPartId(next);
          if (next) {
            setPickerPaused(true);
            setFocusedPartId(null);
          } else {
            setPickerPaused(false);
          }
        }}
        onSelectCase={handleSelectCase}
        />
      </div>

      {resolved && sentence.contrastId ? (
        <ContrastCompare sentence={sentence} />
      ) : null}

      <div className="mt-auto shrink-0" aria-hidden />

      {resolved ? (
        <div className="fixed inset-x-0 bottom-0 z-40">
          <div className="mx-auto max-w-md bg-none px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={handleNext}
              className="btn-pill-white w-full"
            >
              Weiter
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}