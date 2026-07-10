import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { useLiveFeed } from "@/hooks/useLiveFeed";

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  useLiveFeed(true);

  return (
    <div className="flex min-h-screen bg-base-950">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <Topbar title={title} />
        <main className="p-8 max-w-[1600px] mx-auto">{children}</main>
      </div>
    </div>
  );
}
