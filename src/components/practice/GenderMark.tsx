import { genderMark } from "@/lib/cases";
import type { Gender } from "@/lib/domain";

export function GenderMark({ gender }: { gender: Gender | null }) {
  const mark = genderMark(gender);
  if (!mark) return null;
  return (
    <sup className="ml-0.5 text-xs font-medium text-muted" aria-label={`Gender ${mark}`}>
      ({mark})
    </sup>
  );
}