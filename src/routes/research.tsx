import { createFileRoute } from "@tanstack/react-router";
import { Globe, Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import { EditableList } from "@/components/editable-list";
import { EmptyResult, ErrorMessage, ExampleChips, GenerateButton, LoadingPanel, PageHeader, Panel } from "@/components/tool-ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAiGenerate } from "@/hooks/use-ai-generate";
import { researchRequestSchema, researchResultSchema, type ResearchResult } from "@/lib/ai-schemas";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Enter a topic or article link and get a detailed summary, key findings, insights and recommendations.",
      },
      { property: "og:title", content: "AI Research Assistant" },
      {
        property: "og:description",
        content: "Enter a topic or article link and get a detailed summary, key findings, insights and recommendations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchPage,
});

const EXAMPLES = [
  { label: "Four-day work week", value: "The impact of a four-day work week on productivity and employee wellbeing" },
  { label: "AI in customer support", value: "How generative AI is changing customer support teams" },
  { label: "An article link", value: "https://en.wikipedia.org/wiki/Remote_work" },
];

function toPlainText(result: ResearchResult, sourceUrl: string | null): string {
  const list = (items: string[]) => (items.length ? items.map((item) => `- ${item}`).join("\n") : "- None");
  return `${result.title}${sourceUrl ? `\nSource: ${sourceUrl}` : ""}\n\nSummary\n${result.summary}\n\nKey findings\n${list(result.keyFindings)}\n\nInsights\n${list(result.insights)}\n\nRecommendations\n${list(result.recommendations)}\n\nLimitations\n${result.limitations}`;
}

function ResearchPage() {
  const [query, setQuery] = useState("");
  const [focus, setFocus] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const { run, stop, loading, error, progress } = useAiGenerate(researchResultSchema);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = researchRequestSchema.safeParse({ tool: "research", query, focus });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the topic and try again.");
      return;
    }
    setFormError(null);
    const response = await run(parsed.data);
    if (response) {
      setResult(response.data);
      setSourceUrl(response.sourceUrl);
    }
  };

  return (
    <div>
      <PageHeader
        icon={Search}
        title="AI Research Assistant"
        description="Enter a topic or paste an article link. AI writes a brief with findings, insights and recommendations."
      />

      <div className="space-y-6">
        <Panel title="What do you want to research?">
          <form onSubmit={(event) => void onSubmit(event)} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="query">Topic or article link</Label>
              <Textarea
                id="query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                rows={3}
                maxLength={2000}
                placeholder="e.g. Hybrid work and team collaboration, or https://example.com/article"
              />
              <ExampleChips examples={EXAMPLES} onPick={setQuery} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="focus">Focus (optional)</Label>
              <Input
                id="focus"
                value={focus}
                maxLength={500}
                onChange={(event) => setFocus(event.target.value)}
                placeholder="e.g. What it means for a 20-person sales team"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              A link is read directly from the page. A topic is answered from the AI's general knowledge, not a live web search.
            </p>
            <ErrorMessage message={formError ?? error} />
            <GenerateButton loading={loading} label="Research this" onStop={stop} />
          </form>
        </Panel>

        {loading ? (
          <LoadingPanel label="Researching and writing your brief…" progress={progress} />
        ) : result ? (
          <div className="space-y-6">
            <Panel
              title="Research brief"
              action={<CopyButton label="Copy everything" variant="default" getText={() => toPlainText(result, sourceUrl)} />}
            >
              <div className="space-y-3">
                <p className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                  <Globe className="size-3.5 shrink-0" />
                  <span className="truncate">{sourceUrl ? `Based on ${sourceUrl}` : "Based on the AI's general knowledge"}</span>
                </p>
                <div className="space-y-2">
                  <Label htmlFor="research-title">Title</Label>
                  <Input id="research-title" value={result.title} onChange={(event) => setResult({ ...result, title: event.target.value })} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="research-summary">Detailed summary</Label>
                    <CopyButton label="Copy" variant="ghost" getText={() => result.summary} />
                  </div>
                  <Textarea
                    id="research-summary"
                    value={result.summary}
                    onChange={(event) => setResult({ ...result, summary: event.target.value })}
                    className="field-sizing-content min-h-40 leading-relaxed"
                  />
                </div>
              </div>
            </Panel>

            <Panel
              title="Key findings"
              action={<CopyButton label="Copy" variant="ghost" getText={() => result.keyFindings.map((f) => `- ${f}`).join("\n")} />}
            >
              <EditableList
                label="Finding"
                items={result.keyFindings}
                onChange={(keyFindings) => setResult({ ...result, keyFindings })}
                emptyText="No findings were returned."
              />
            </Panel>

            <div className="grid gap-6 lg:grid-cols-2">
              <Panel
                title="Insights"
                action={<CopyButton label="Copy" variant="ghost" getText={() => result.insights.map((f) => `- ${f}`).join("\n")} />}
              >
                <EditableList
                  label="Insight"
                  items={result.insights}
                  onChange={(insights) => setResult({ ...result, insights })}
                  emptyText="No insights were returned."
                />
              </Panel>
              <Panel
                title="Recommendations"
                action={<CopyButton label="Copy" variant="ghost" getText={() => result.recommendations.map((f) => `- ${f}`).join("\n")} />}
              >
                <EditableList
                  label="Recommendation"
                  items={result.recommendations}
                  onChange={(recommendations) => setResult({ ...result, recommendations })}
                  emptyText="No recommendations were returned."
                />
              </Panel>
            </div>

            <Panel
              title="Limitations and what to verify"
              action={<CopyButton label="Copy" variant="ghost" getText={() => result.limitations} />}
            >
              <Textarea
                aria-label="Limitations"
                value={result.limitations}
                onChange={(event) => setResult({ ...result, limitations: event.target.value })}
                className="field-sizing-content min-h-20 leading-relaxed"
              />
            </Panel>
          </div>
        ) : (
          <EmptyResult icon={Search} text="Your research brief will appear here, ready to edit and copy." />
        )}
      </div>
    </div>
  );
}
