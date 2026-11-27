"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";

const HIDDEN_PREFIXES = ["/practice/session", "/practice/results"];

export function AppHeader() {
  const pathname = usePathname();
  const hidden = HIDDEN_PREFIXES.some((p) => pathname.startsWith(p));

  if (hidden) return null;

  return (
    <header className="mb-2 flex items-center justify-end">
      <Link
        href="/settings"
        className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition hover:text-ink"
        aria-label="Settings"
      >
        <Settings className="h-5 w-5" aria-hidden />
      </Link>
    </header>
  );
}