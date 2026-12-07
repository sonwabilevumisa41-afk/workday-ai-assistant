import { createFileRoute } from "@tanstack/react-router";
import { FileText, Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import { EditableList } from "@/components/editable-list";
import { EmptyResult, ErrorMessage, ExampleChips, GenerateButton, LoadingPanel, PageHeader, Panel } from "@/components/tool-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAiGenerate } from "@/hooks/use-ai-generate";
import { meetingRequestSchema, meetingResultSchema, type MeetingResult } from "@/lib/ai-schemas";

export const Route = createFileRoute("/meeting-notes")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Paste meeting notes and get a summary, key decisions and action items with owners and deadlines.",
      },
      { property: "og:title", content: "Meeting Notes Summarizer" },
      {
        property: "og:description",
        content: "Paste meeting notes and get a summary, key decisions and action items with owners and deadlines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MeetingPage,
});

const SAMPLE_NOTES = `Marketing sync - Tuesday
Attendees: Lerato, James, Priya, Tom

- Spring campaign: Lerato showed the two landing page concepts. Everyone preferred concept B (the customer story one). Agreed to go with B.
- Budget: James says we're R40k over on paid social. Decided to pause the LinkedIn ads until the end of the month and move that spend to the newsletter sponsorship.
- Priya to send the final copy for the landing page to Tom by Thursday.
- Tom will build the page and have a staging link ready next Wednesday.
- Webinar date still not confirmed. Waiting on the speaker's availability. James to chase the speaker this week.
- Tom raised that the analytics tracking is broken on the pricing page. Nobody sure who owns it.
- Next sync in two weeks.`;

type ActionItem = MeetingResult["actionItems"][number];

function toPlainText(result: MeetingResult): string {
  const list = (items: string[]) => (items.length ? items.map((item) => `- ${item}`).join("\n") : "- None");
  const actions = result.actionItems.length
    ? result.actionItems.map((a) => `- ${a.task} (Owner: ${a.owner}; Deadline: ${a.deadline})`).join("\n")
    : "- None";
  return `${result.title}\n\nSummary\n${result.summary}\n\nKey decisions\n${list(result.keyDecisions)}\n\nAction items\n${actions}\n\nOpen questions\n${list(result.openQuestions)}`;
}

function MeetingPage() {
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<MeetingResult | null>(null);
  const { run, stop, loading, error, progress } = useAiGenerate(meetingResultSchema);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = meetingRequestSchema.safeParse({ tool: "meeting", notes });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the notes and try again.");
      return;
    }
    setFormError(null);
    const response = await run(parsed.data);
    if (response) setResult(response.data);
  };

  const updateAction = (index: number, patch: Partial<ActionItem>) => {
    if (!result) return;
    setResult({
      ...result,
      actionItems: result.actionItems.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  };

  return (
    <div>
      <PageHeader
        icon={FileText}
        title="Meeting Notes Summarizer"
        description="Paste your notes or transcript. AI pulls out the summary, decisions and who does what by when."
      />

      <div className="space-y-6">
        <Panel title="Meeting notes">
          <form onSubmit={(event) => void onSubmit(event)} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="notes">Paste your notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={10}
                maxLength={30000}
                placeholder="Paste rough notes, bullet points or a transcript from your meeting."
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <ExampleChips examples={[{ label: "Use sample notes", value: SAMPLE_NOTES }]} onPick={setNotes} />
                <span className="text-xs text-muted-foreground">{notes.length.toLocaleString()} / 30,000</span>
              </div>
            </div>
            <ErrorMessage message={formError ?? error} />
            <GenerateButton loading={loading} label="Summarise notes" onStop={stop} />
          </form>
        </Panel>

        {loading ? (
          <LoadingPanel label="Reading your notes and writing the summary…" progress={progress} />
        ) : result ? (
          <div className="space-y-6">
            <Panel
              title="Summary"
              action={<CopyButton label="Copy everything" variant="default" getText={() => toPlainText(result)} />}
            >
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="meeting-title">Meeting title</Label>
                  <Input id="meeting-title" value={result.title} onChange={(event) => setResult({ ...result, title: event.target.value })} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="meeting-summary">Overview</Label>
                    <CopyButton label="Copy" variant="ghost" getText={() => result.summary} />
                  </div>
                  <Textarea
                    id="meeting-summary"
                    value={result.summary}
                    onChange={(event) => setResult({ ...result, summary: event.target.value })}
                    className="field-sizing-content min-h-28 leading-relaxed"
                  />
                </div>
              </div>
            </Panel>

            <Panel
              title="Key decisions"
              action={<CopyButton label="Copy" variant="ghost" getText={() => result.keyDecisions.map((d) => `- ${d}`).join("\n")} />}
            >
              <EditableList
                label="Decision"
                items={result.keyDecisions}
                onChange={(keyDecisions) => setResult({ ...result, keyDecisions })}
                emptyText="No decisions were found in these notes."
              />
            </Panel>

            <Panel
              title="Action items"
              action={
                <CopyButton
                  label="Copy"
                  variant="ghost"
                  getText={() => result.actionItems.map((a) => `- ${a.task} (Owner: ${a.owner}; Deadline: ${a.deadline})`).join("\n")}
                />
              }
            >
              <div className="space-y-3">
                {result.actionItems.length === 0 && (
                  <p className="text-sm text-muted-foreground">No action items were found in these notes.</p>
                )}
                {result.actionItems.map((item, index) => (
                  <div key={index} className="rounded-xl border border-border bg-muted/50 p-3">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                      <div className="space-y-1">
                        <Label htmlFor={`task-${index}`} className="text-xs text-muted-foreground">
                          Task {index + 1}
                        </Label>
                        <Textarea
                          id={`task-${index}`}
                          value={item.task}
                          rows={2}
                          onChange={(event) => updateAction(index, { task: event.target.value })}
                          className="field-sizing-content min-h-10 resize-none bg-card"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove task ${index + 1}`}
                        className="text-muted-foreground"
                        onClick={() => setResult({ ...result, actionItems: result.actionItems.filter((_, i) => i !== index) })}
                      >
                        <X />
                      </Button>
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor={`owner-${index}`} className="text-xs text-muted-foreground">
                          Responsible person
                        </Label>
                        <Input id={`owner-${index}`} value={item.owner} onChange={(event) => updateAction(index, { owner: event.target.value })} className="bg-card" />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={`deadline-${index}`} className="text-xs text-muted-foreground">
                          Deadline
                        </Label>
                        <Input id={`deadline-${index}`} value={item.deadline} onChange={(event) => updateAction(index, { deadline: event.target.value })} className="bg-card" />
                      </div>
                    </div>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setResult({ ...result, actionItems: [...result.actionItems, { task: "", owner: "", deadline: "" }] })}
                >
                  <Plus /> Add action item
                </Button>
              </div>
            </Panel>

            <Panel
              title="Open questions"
              action={<CopyButton label="Copy" variant="ghost" getText={() => result.openQuestions.map((q) => `- ${q}`).join("\n")} />}
            >
              <EditableList
                label="Open question"
                items={result.openQuestions}
                onChange={(openQuestions) => setResult({ ...result, openQuestions })}
                emptyText="No open questions were found in these notes."
              />
            </Panel>
          </div>
        ) : (
          <EmptyResult icon={FileText} text="Your summary, decisions and action items will appear here." />
        )}
      </div>
    </div>
  );
}
