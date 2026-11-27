"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PracticeSessionClient } from "@/components/practice/PracticeSessionClient";
import type { Level } from "@/lib/domain";
import { LEVELS } from "@/lib/domain";

function PracticeSessionInner() {
  const searchParams = useSearchParams();
  const review =
    searchParams.get("review") === "1" ||
    searchParams.get("review") === "true";
  const levelParam = searchParams.get("level");
  const level =
    levelParam && LEVELS.includes(levelParam as Level)
      ? (levelParam as Level)
      : undefined;

  return <PracticeSessionClient level={level} review={review} />;
}

export default function PracticeSessionPage() {
  return (
    <Suspense fallback={<p className="text-muted">Laden…</p>}>
      <PracticeSessionInner />
    </Suspense>
  );
}