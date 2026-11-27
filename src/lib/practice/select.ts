import type { Level, Sentence } from "../domain";
import { SESSION_SIZE } from "../domain";
import type { ContentRepository } from "../content/repository";

export function shuffle<T>(arr: T[], random: () => number = Math.random): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function selectPracticeSentences(
  repo: ContentRepository,
  level: Level,
  randomize: boolean,
): string[] {
  let list = repo.getByLevel(level);
  if (randomize) list = shuffle(list);
  return list.slice(0, SESSION_SIZE).map((s) => s.id);
}

export function selectReviewSentences(sentenceIds: string[]): string[] {
  return [...sentenceIds];
}

export function sessionLength(
  repo: ContentRepository,
  level: Level,
): number {
  return Math.min(SESSION_SIZE, repo.countByLevel(level));
}

export function sentencesForSession(
  repo: ContentRepository,
  ids: string[],
): Sentence[] {
  return ids
    .map((id) => repo.getById(id))
    .filter((s): s is Sentence => s !== undefined);
}