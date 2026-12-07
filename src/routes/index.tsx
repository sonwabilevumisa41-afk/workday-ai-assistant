import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ClipboardCheck, PencilLine, Sparkles } from "lucide-react";

import { TOOLS } from "@/lib/tools";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "One dashboard for AI email drafting, meeting note summaries and research briefs.",
      },
      { property: "og:title", content: "AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content: "One dashboard for AI email drafting, meeting note summaries and research briefs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const STEPS = [
  { icon: PencilLine, title: "Describe the task", text: "Type instructions, paste your notes or add a topic or link." },
  { icon: Sparkles, title: "Let AI draft it", text: "Each tool uses a purpose-built prompt to write a structured result." },
  { icon: ClipboardCheck, title: "Review, edit, copy", text: "Every result is editable, so you can refine it before copying." },
];

function Dashboard() {
  return (
    <div className="space-y-8">
      <section className="bg-gradient-blush overflow-hidden rounded-3xl border border-border p-6 shadow-soft sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-semibold text-secondary-foreground shadow-soft">
          <Sparkles className="size-3.5" /> Your AI workspace
        </span>
        <h1 className="mt-4 max-w-2xl text-3xl font-extrabold text-foreground sm:text-4xl">
          Get the busywork done in minutes, not hours.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Draft emails, turn meeting notes into action plans and brief yourself on any topic. Pick a tool to start.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/email"
            className="bg-gradient-primary inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-primary-foreground shadow-soft transition-opacity hover:opacity-90"
          >
            Write an email <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/meeting-notes"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Summarise a meeting
          </Link>
        </div>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="mb-4 text-lg font-bold text-foreground">
          AI tools
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TOOLS.map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <tool.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-foreground">{tool.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-foreground">
                {tool.points.map((point) => (
                  <li key={point} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                    <Check className="mt-0.5 size-4 text-primary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                Open tool <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-heading" className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <h2 id="how-heading" className="text-lg font-bold text-foreground">
          How it works
        </h2>
        <ol className="mt-4 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                <step.icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {index + 1}. {step.title}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
