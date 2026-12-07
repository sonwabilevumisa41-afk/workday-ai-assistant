import { z } from "zod";

// Client-safe request and result shapes shared by the tools and the /api/generate route.

export const TONES = ["formal", "friendly", "persuasive"] as const;
export type Tone = (typeof TONES)[number];

export const emailRequestSchema = z.object({
  tool: z.literal("email"),
  instructions: z
    .string()
    .trim()
    .min(10, "Describe the email in at least a few words.")
    .max(4000, "Keep the instructions under 4,000 characters."),
  tone: z.enum(TONES),
  recipient: z.string().trim().max(120),
  sender: z.string().trim().max(120),
});

export const meetingRequestSchema = z.object({
  tool: z.literal("meeting"),
  notes: z
    .string()
    .trim()
    .min(30, "Paste a little more of the meeting notes.")
    .max(30000, "Keep the notes under 30,000 characters."),
});

export const researchRequestSchema = z.object({
  tool: z.literal("research"),
  query: z
    .string()
    .trim()
    .min(3, "Enter a research topic or an article link.")
    .max(2000, "Keep the topic under 2,000 characters."),
  focus: z.string().trim().max(500),
});

export const generateRequestSchema = z.discriminatedUnion("tool", [
  emailRequestSchema,
  meetingRequestSchema,
  researchRequestSchema,
]);
export type GenerateRequest = z.infer<typeof generateRequestSchema>;

export const emailResultSchema = z.object({
  subject: z.string(),
  body: z.string(),
});
export type EmailResult = z.infer<typeof emailResultSchema>;

export const meetingResultSchema = z.object({
  title: z.string(),
  summary: z.string(),
  keyDecisions: z.array(z.string()),
  actionItems: z.array(
    z.object({
      task: z.string(),
      owner: z.string(),
      deadline: z.string(),
    }),
  ),
  openQuestions: z.array(z.string()),
});
export type MeetingResult = z.infer<typeof meetingResultSchema>;

export const researchResultSchema = z.object({
  title: z.string(),
  summary: z.string(),
  keyFindings: z.array(z.string()),
  insights: z.array(z.string()),
  recommendations: z.array(z.string()),
  limitations: z.string(),
});
export type ResearchResult = z.infer<typeof researchResultSchema>;

/** One line of the newline-delimited stream /api/generate sends back. */
export type StreamLine =
  | { t: "meta"; sourceUrl: string | null }
  | { t: "d"; v: string }
  | { t: "e"; m: string }
  | { t: "done" };
