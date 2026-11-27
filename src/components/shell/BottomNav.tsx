"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, ListRestart, Play } from "lucide-react";
import { useClientStorage } from "@/hooks/useClientStorage";
import { getRetryLater } from "@/lib/progress/local-storage";

const links = [
  { href: "/", icon: Home },
  { href: "/practice", icon: Play },
  { href: "/retry", icon: ListRestart },
  { href: "/stats", icon: BarChart3 },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const retryCount = useClientStorage(() => getRetryLater().length, 0);

  if (pathname.startsWith("/practice/session")) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-canvas">
      <div className="mx-auto flex max-w-md items-stretch justify-around px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
        {links.map(({ href, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          const showBadge = href === "/retry" && retryCount > 0;
          return (
            <Link
              key={href}
              href={href}
              className="flex min-h-14 min-w-[3.5rem] flex-1 flex-col items-center justify-center gap-1"
              aria-label={href}
            >
              <span className="relative">
                <Icon
                  className={`h-6 w-6 ${active ? "text-brand" : "text-muted"}`}
                  strokeWidth={active ? 2.25 : 2}
                  aria-hidden
                />
                {showBadge ? (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-brand-ink">
                    {retryCount}
                  </span>
                ) : null}
              </span>
              {active ? (
                <span className="h-0.5 w-6 rounded-full bg-brand" aria-hidden />
              ) : (
                <span className="h-0.5 w-6" aria-hidden />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}