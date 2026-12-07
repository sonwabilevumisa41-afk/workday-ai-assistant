import { AlertCircle, Loader2, Sparkles, Square, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function PageHeader({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="mb-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
      <span className="bg-gradient-primary flex size-12 items-center justify-center rounded-2xl text-primary-foreground shadow-soft">
        <Icon className="size-6" />
      </span>
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground sm:text-base">{description}</p>
      </div>
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-base font-bold text-foreground">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function GenerateButton({ loading, label, onStop }: { loading: boolean; label: string; onStop: () => void }) {
  return loading ? (
    <Button type="button" variant="outline" size="lg" onClick={onStop} className="w-full sm:w-auto">
      <Square /> Stop generating
    </Button>
  ) : (
    <Button type="submit" size="lg" className="bg-gradient-primary w-full shadow-soft hover:opacity-90 sm:w-auto">
      <Sparkles /> {label}
    </Button>
  );
}

export function ErrorMessage({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 size-4" />
      <p>{message}</p>
    </div>
  );
}

export function LoadingPanel({ label, progress }: { label: string; progress: number }) {
  return (
    <Panel>
      <div role="status" aria-live="polite" className="flex items-center gap-2 text-sm font-medium text-secondary-foreground">
        <Loader2 className="size-4 animate-spin" />
        <span>
          {label}
          {progress > 0 ? ` ${progress.toLocaleString()} characters written so far.` : ""}
        </span>
      </div>
      <div className="mt-5 space-y-3">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </Panel>
  );
}

export function EmptyResult({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="bg-gradient-blush flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border p-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-card text-primary shadow-soft">
        <Icon className="size-5" />
      </span>
      <p className="max-w-xs text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

export function ExampleChips({ examples, onPick }: { examples: { label: string; value: string }[]; onPick: (value: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">Try an example:</span>
      {examples.map((example) => (
        <button
          key={example.label}
          type="button"
          onClick={() => onPick(example.value)}
          className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent"
        >
          {example.label}
        </button>
      ))}
    </div>
  );
}
