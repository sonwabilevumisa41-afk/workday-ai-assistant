import { createFileRoute } from "@tanstack/react-router";
import { Mail, RefreshCw } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import { EmptyResult, ErrorMessage, ExampleChips, GenerateButton, LoadingPanel, PageHeader, Panel } from "@/components/tool-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAiGenerate } from "@/hooks/use-ai-generate";
import { emailRequestSchema, emailResultSchema, type EmailResult, type Tone } from "@/lib/ai-schemas";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator | AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Generate personalised professional emails in a formal, friendly or persuasive tone, then edit and copy.",
      },
      { property: "og:title", content: "Smart Email Generator" },
      {
        property: "og:description",
        content: "Generate personalised professional emails in a formal, friendly or persuasive tone, then edit and copy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailPage,
});

const TONE_OPTIONS: { value: Tone; label: string; hint: string }[] = [
  { value: "formal", label: "Formal", hint: "Precise and respectful" },
  { value: "friendly", label: "Friendly", hint: "Warm and approachable" },
  { value: "persuasive", label: "Persuasive", hint: "Confident, with a clear ask" },
];

const EXAMPLES = [
  {
    label: "Request a deadline extension",
    value:
      "Ask my manager for a one-week extension on the Q3 budget report. The finance team sent their figures four days late, and I want to offer a short interim summary by Friday.",
  },
  {
    label: "Follow up after a demo",
    value:
      "Follow up with a prospect after yesterday's product demo. Thank them for their time, recap that they liked the automated reporting, and propose a 30-minute call next week to discuss pricing.",
  },
  {
    label: "Welcome a new hire",
    value:
      "Welcome a new designer joining the team on Monday. Tell them their laptop will be ready at reception at 9am, their buddy is Thabo, and the team lunch is at 12:30.",
  },
];

function EmailPage() {
  const [instructions, setInstructions] = useState("");
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [tone, setTone] = useState<Tone>("formal");
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<EmailResult | null>(null);
  const { run, stop, loading, error, progress } = useAiGenerate(emailResultSchema);

  const generate = async () => {
    const parsed = emailRequestSchema.safeParse({ tool: "email", instructions, tone, recipient, sender });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the form and try again.");
      return;
    }
    setFormError(null);
    const response = await run(parsed.data);
    if (response) setResult(response.data);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void generate();
  };

  return (
    <div>
      <PageHeader
        icon={Mail}
        title="Smart Email Generator"
        description="Describe what you need to say. AI writes a personalised email you can edit and copy."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Your instructions">
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="instructions">What should the email say?</Label>
              <Textarea
                id="instructions"
                value={instructions}
                onChange={(event) => setInstructions(event.target.value)}
                rows={7}
                maxLength={4000}
                placeholder="Who it's for, the purpose, and any details to include such as dates, names or numbers."
              />
              <ExampleChips examples={EXAMPLES} onPick={setInstructions} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="recipient">Recipient name (optional)</Label>
                <Input id="recipient" value={recipient} maxLength={120} onChange={(event) => setRecipient(event.target.value)} placeholder="e.g. Ms Naidoo" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sender">Your name (optional)</Label>
                <Input id="sender" value={sender} maxLength={120} onChange={(event) => setSender(event.target.value)} placeholder="e.g. Sipho Dlamini" />
              </div>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-foreground">Tone</legend>
              <div role="radiogroup" aria-label="Tone" className="grid grid-cols-3 gap-2">
                {TONE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={tone === option.value}
                    onClick={() => setTone(option.value)}
                    className={cn(
                      "rounded-xl border px-2 py-2.5 text-center transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                      tone === option.value
                        ? "border-primary bg-secondary text-secondary-foreground shadow-soft"
                        : "border-border bg-card text-foreground hover:bg-muted",
                    )}
                  >
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="hidden text-xs text-muted-foreground sm:block">{option.hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <ErrorMessage message={formError ?? error} />
            <GenerateButton loading={loading} label="Generate email" onStop={stop} />
          </form>
        </Panel>

        <div>
          {loading ? (
            <LoadingPanel label="Writing your email…" progress={progress} />
          ) : result ? (
            <Panel
              title="Your email"
              action={
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => void generate()}>
                    <RefreshCw /> Regenerate
                  </Button>
                  <CopyButton label="Copy email" variant="default" getText={() => `Subject: ${result.subject}\n\n${result.body}`} />
                </div>
              }
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="subject">Subject</Label>
                    <CopyButton label="Copy subject" variant="ghost" getText={() => result.subject} />
                  </div>
                  <Input id="subject" value={result.subject} onChange={(event) => setResult({ ...result, subject: event.target.value })} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="body">Message</Label>
                    <CopyButton label="Copy message" variant="ghost" getText={() => result.body} />
                  </div>
                  <Textarea
                    id="body"
                    value={result.body}
                    onChange={(event) => setResult({ ...result, body: event.target.value })}
                    className="field-sizing-content min-h-72 leading-relaxed"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Edit anything above. Copy buttons always use your edited text.</p>
              </div>
            </Panel>
          ) : (
            <EmptyResult icon={Mail} text="Your generated email will appear here, ready to edit and copy." />
          )}
        </div>
      </div>
    </div>
  );
}
