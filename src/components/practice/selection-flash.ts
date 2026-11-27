import type { CaseId } from "@/lib/domain";

export type SelectionFlash = {
  partId: string;
  caseId: CaseId;
  outcome: "correct" | "wrong";
};