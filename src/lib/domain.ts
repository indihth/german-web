export type CaseId = "nominativ" | "akkusativ" | "dativ" | "genitiv";

export type Gender = "masculine" | "feminine" | "neuter";

export type Level = "A1-A2" | "B1-B2" | "C1" | "C2";

export type GrammaticalNumber = "singular" | "plural";

export type PhraseKind = "noun" | "pronoun";

export type Reason =
  | "subject"
  | "predicate-nominative"
  | "direct-object"
  | "indirect-object"
  | "dative-verb"
  | "accusative-verb"
  | "dative-preposition"
  | "accusative-preposition"
  | "genitive-preposition"
  | "genitive-possession"
  | "wechsel-location"
  | "wechsel-destination";

export type Topic =
  | "subject"
  | "direct-object"
  | "indirect-object"
  | "dative-verb"
  | "accusative-verb"
  | "dative-preposition"
  | "accusative-preposition"
  | "genitive-preposition"
  | "wechselpraeposition"
  | "location"
  | "destination"
  | "possession"
  | "predicate-nominative"
  | "mixed-cases";

export interface SentencePart {
  id: string;
  text: string;
  start: number;
  end: number;
  lemma: string | null;
  kind: PhraseKind;
  gender: Gender | null;
  number: GrammaticalNumber;
  case: CaseId;
  reason: Reason;
  trigger: string | null;
  explanation: string;
}

export interface Sentence {
  id: string;
  level: Level;
  sentence: string;
  translation: string;
  topics: Topic[];
  parts: SentencePart[];
  contrastId: string | null;
  active: boolean;
}

export type SessionMode = "practice" | "review";

export type PartStatus = "open" | "correct" | "revealed";

export interface PartAttempt {
  selected: CaseId;
  correct: boolean;
  n: number;
}

export interface PartPracticeState {
  partId: string;
  status: PartStatus;
  selected: CaseId | null;
  attempts: PartAttempt[];
  whyOpen: boolean;
}

export interface PartResult {
  partId: string;
  expectedCase: CaseId;
  firstCorrect: boolean;
  attemptCount: number;
  revealed: boolean;
}

export interface SentencePracticeState {
  sentenceId: string;
  parts: PartPracticeState[];
  resolved: boolean;
}

export interface Settings {
  maxExtraAttempts: number;
  randomize: boolean;
}

export interface CaseStatsBucket {
  firstCorrect: number;
  firstIncorrect: number;
  extraAttempts: number;
  revealed: number;
}

export interface SessionSummaryRecord {
  id: string;
  completedAt: string;
  mode: SessionMode;
  level?: Level;
  sentencesCompleted: number;
  partsFirstCorrect: number;
  partsTotal: number;
  firstAttemptAccuracy: number;
  sentencesWithRetries: number;
  partsRevealed: number;
  byCase: Record<CaseId, { firstCorrect: number; firstTotal: number }>;
  weakestCase: CaseId | null;
}

export interface GlobalStats {
  byCase: Record<CaseId, CaseStatsBucket>;
  sessions: SessionSummaryRecord[];
}

export interface RetryLaterEntry {
  sentenceId: string;
  missedPartIds: string[];
  addedAt: string;
  updatedAt: string;
}

export interface CommittedSentenceResult {
  sentenceId: string;
  parts: PartResult[];
}

export interface ActiveSession {
  mode: SessionMode;
  level?: Level;
  sentenceIds: string[];
  currentIndex: number;
  maxExtraAttempts: number;
  startedAt: string;
  currentSentenceState: SentencePracticeState | null;
  committedSentenceIds: string[];
  pendingResults: CommittedSentenceResult[];
}

export interface SessionSummary {
  sentencesCompleted: number;
  partsFirstCorrect: number;
  partsTotal: number;
  firstAttemptAccuracy: number;
  sentencesWithRetries: number;
  partsRevealed: number;
  byCase: Record<
    CaseId,
    { firstCorrect: number; firstTotal: number; accuracy: number }
  >;
  weakestCase: CaseId | null;
  mode: SessionMode;
  level?: Level;
}

export const LEVELS: Level[] = ["A1-A2", "B1-B2", "C1", "C2"];

export const CASE_IDS: CaseId[] = [
  "nominativ",
  "akkusativ",
  "dativ",
  "genitiv",
];

export const SESSION_SIZE = 15;