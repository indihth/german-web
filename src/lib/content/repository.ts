import type { Level, Sentence } from "../domain";
import sentencesData from "@/data/sentences.json";
import { validateSentences } from "./validator";

export interface ContentRepository {
  getAll(): Sentence[];
  getById(id: string): Sentence | undefined;
  getByLevel(level: Level): Sentence[];
  countByLevel(level: Level): number;
}

class JsonContentRepository implements ContentRepository {
  private sentences: Sentence[];

  constructor(raw: Sentence[]) {
    const errors = validateSentences(raw);
    if (errors.length > 0) {
      throw new Error(`Invalid sentence data:\n${errors.join("\n")}`);
    }
    this.sentences = raw;
  }

  getAll(): Sentence[] {
    return this.sentences.filter((s) => s.active);
  }

  getById(id: string): Sentence | undefined {
    return this.sentences.find((s) => s.id === id && s.active);
  }

  getByLevel(level: Level): Sentence[] {
    return this.sentences
      .filter((s) => s.active && s.level === level)
      .sort((a, b) => a.id.localeCompare(b.id));
  }

  countByLevel(level: Level): number {
    return this.getByLevel(level).length;
  }
}

export const contentRepository: ContentRepository = new JsonContentRepository(
  sentencesData as Sentence[],
);