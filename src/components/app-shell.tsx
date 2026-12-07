import type { ReactNode } from "react";

import { AiDisclaimer } from "@/components/ai-disclaimer";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:px-6">
            <SidebarTrigger className="shrink-0" />
            <p className="min-w-0 truncate font-display text-sm font-semibold text-foreground">
              AI Workplace Productivity Assistant
            </p>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
          <footer className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6">
            <AiDisclaimer />
          </footer>
        </div>
      </div>
      <Toaster position="top-center" />
    </SidebarProvider>
  );
}
