import type { Sentence } from "@/lib/domain";
import type { RetryLaterEntry } from "@/lib/domain";
import { contentRepository } from "@/lib/content/repository";

export function RetryRow({ entry }: { entry: RetryLaterEntry }) {
  const sentence: Sentence | undefined = contentRepository.getById(
    entry.sentenceId,
  );
  if (!sentence) return null;

  const missedTexts = sentence.parts
    .filter((p) => entry.missedPartIds.includes(p.id))
    .map((p) => p.text);

  return (
    <li className="card-surface p-4">
      <p className="label-caps text-muted">{sentence.level}</p>
      <p className="mt-2 text-lg font-semibold leading-snug">
        {sentence.sentence}
      </p>
      {missedTexts.length > 0 ? (
        <p className="mt-2 text-sm text-muted">
          Fehlte: {missedTexts.join(", ")}
        </p>
      ) : null}
    </li>
  );
}