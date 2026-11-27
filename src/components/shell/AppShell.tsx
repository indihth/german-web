import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-canvas text-ink">
      <main className="flex min-h-0 flex-1 flex-col px-4 pb-28 pt-5">
        <AppHeader />
        {children}
      </main>
      <BottomNav />
    </div>
  );
}