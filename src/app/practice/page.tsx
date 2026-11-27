import { PracticeLevelPicker } from "@/components/practice/PracticeLevelPicker";
import { contentRepository } from "@/lib/content/repository";
import { LEVELS } from "@/lib/domain";
import { sessionLength } from "@/lib/practice/select";

export default function PracticePage() {
  const levels = LEVELS.map((level) => ({
    level,
    count: sessionLength(contentRepository, level),
  }));
  const firstAvailable = levels.find((l) => l.count > 0)?.level;

  return (
    <PracticeLevelPicker levels={levels} defaultLevel={firstAvailable} />
  );
}