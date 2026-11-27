import tips from "@/data/tips.json";
import { WEAKEST_CASE_ORDER } from "../cases";
import type {
  CaseId,
  GlobalStats,
  PartResult,
  Sentence,
  SessionMode,
  SessionSummary,
  SessionSummaryRecord,
  Level,
} from "../domain";
import { CASE_IDS } from "../domain";

function emptyByCase(): Record<CaseId, { firstCorrect: number; firstTotal: number }> {
  return {
    nominativ: { firstCorrect: 0, firstTotal: 0 },
    akkusativ: { firstCorrect: 0, firstTotal: 0 },
    dativ: { firstCorrect: 0, firstTotal: 0 },
    genitiv: { firstCorrect: 0, firstTotal: 0 },
  };
}

export function buildSessionSummary(
  results: { sentence: Sentence; parts: PartResult[] }[],
  mode: SessionMode,
  level?: Level,
): SessionSummary {
  let partsFirstCorrect = 0;
  let partsTotal = 0;
  let partsRevealed = 0;
  let sentencesWithRetries = 0;
  const byCase = emptyByCase();

  for (const { parts } of results) {
    let sentenceRetry = false;
    for (const pr of parts) {
      partsTotal++;
      if (pr.firstCorrect) partsFirstCorrect++;
      else sentenceRetry = true;
      if (pr.revealed) partsRevealed++;

      const bucket = byCase[pr.expectedCase];
      bucket.firstTotal++;
      if (pr.firstCorrect) bucket.firstCorrect++;
    }
    if (sentenceRetry) sentencesWithRetries++;
  }

  const byCaseWithAccuracy = Object.fromEntries(
    CASE_IDS.map((c) => {
      const b = byCase[c];
      return [
        c,
        {
          ...b,
          accuracy: b.firstTotal === 0 ? 0 : b.firstCorrect / b.firstTotal,
        },
      ];
    }),
  ) as SessionSummary["byCase"];

  const weakestCase = pickWeakestCase(byCaseWithAccuracy);

  return {
    sentencesCompleted: results.length,
    partsFirstCorrect,
    partsTotal,
    firstAttemptAccuracy:
      partsTotal === 0 ? 0 : partsFirstCorrect / partsTotal,
    sentencesWithRetries,
    partsRevealed,
    byCase: byCaseWithAccuracy,
    weakestCase,
    mode,
    level,
  };
}

export function pickWeakestCase(
  byCase: Record<CaseId, { firstCorrect: number; firstTotal: number; accuracy: number }>,
): CaseId | null {
  const appeared = CASE_IDS.filter((c) => byCase[c].firstTotal > 0);
  if (appeared.length === 0) return null;

  let weakest: CaseId | null = null;
  let lowest = Infinity;

  for (const c of appeared) {
    const acc = byCase[c].accuracy;
    if (acc < lowest) {
      lowest = acc;
      weakest = c;
    } else if (acc === lowest && weakest) {
      const tieCurrent = WEAKEST_CASE_ORDER.indexOf(c);
      const tieWeakest = WEAKEST_CASE_ORDER.indexOf(weakest);
      if (tieCurrent < tieWeakest) weakest = c;
    }
  }
  return weakest;
}

export function tipForCase(caseId: CaseId): string {
  return (tips as Record<CaseId, string>)[caseId] ?? "";
}

export function applyPartResultsToStats(
  stats: GlobalStats,
  parts: PartResult[],
): GlobalStats {
  const byCase = { ...stats.byCase };
  for (const c of CASE_IDS) {
    byCase[c] = { ...byCase[c] };
  }

  for (const pr of parts) {
    const bucket = byCase[pr.expectedCase];
    if (pr.firstCorrect) bucket.firstCorrect++;
    else bucket.firstIncorrect++;

    if (pr.attemptCount > 1) {
      bucket.extraAttempts += pr.attemptCount - 1;
    }
    if (pr.revealed) bucket.revealed++;
  }

  return { ...stats, byCase };
}

export function overallFirstAttemptAccuracy(stats: GlobalStats): number | null {
  let correct = 0;
  let total = 0;
  for (const c of CASE_IDS) {
    const b = stats.byCase[c];
    correct += b.firstCorrect;
    total += b.firstCorrect + b.firstIncorrect;
  }
  if (total === 0) return null;
  return correct / total;
}

export function weakestCaseFromStats(stats: GlobalStats): CaseId | null {
  const byCase = Object.fromEntries(
    CASE_IDS.map((c) => {
      const b = stats.byCase[c];
      const firstTotal = b.firstCorrect + b.firstIncorrect;
      return [
        c,
        {
          firstCorrect: b.firstCorrect,
          firstTotal,
          accuracy: firstTotal === 0 ? 0 : b.firstCorrect / firstTotal,
        },
      ];
    }),
  ) as Record<CaseId, { firstCorrect: number; firstTotal: number; accuracy: number }>;

  return pickWeakestCase(byCase);
}

export function appendSessionRecord(
  stats: GlobalStats,
  summary: SessionSummary,
): GlobalStats {
  const record: SessionSummaryRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    completedAt: new Date().toISOString(),
    mode: summary.mode,
    level: summary.level,
    sentencesCompleted: summary.sentencesCompleted,
    partsFirstCorrect: summary.partsFirstCorrect,
    partsTotal: summary.partsTotal,
    firstAttemptAccuracy: summary.firstAttemptAccuracy,
    sentencesWithRetries: summary.sentencesWithRetries,
    partsRevealed: summary.partsRevealed,
    byCase: Object.fromEntries(
      CASE_IDS.map((c) => [
        c,
        {
          firstCorrect: summary.byCase[c].firstCorrect,
          firstTotal: summary.byCase[c].firstTotal,
        },
      ]),
    ) as SessionSummaryRecord["byCase"],
    weakestCase: summary.weakestCase,
  };

  const sessions = [...stats.sessions, record].slice(-100);
  return { ...stats, sessions };
}

export function emptyGlobalStats(): GlobalStats {
  return {
    byCase: {
      nominativ: { firstCorrect: 0, firstIncorrect: 0, extraAttempts: 0, revealed: 0 },
      akkusativ: { firstCorrect: 0, firstIncorrect: 0, extraAttempts: 0, revealed: 0 },
      dativ: { firstCorrect: 0, firstIncorrect: 0, extraAttempts: 0, revealed: 0 },
      genitiv: { firstCorrect: 0, firstIncorrect: 0, extraAttempts: 0, revealed: 0 },
    },
    sessions: [],
  };
}