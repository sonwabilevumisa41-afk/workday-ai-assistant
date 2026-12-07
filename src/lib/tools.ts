import { FileText, Mail, Search, type LucideIcon } from "lucide-react";

export interface ToolInfo {
  to: "/email" | "/meeting-notes" | "/research";
  title: string;
  short: string;
  description: string;
  icon: LucideIcon;
  points: [string, string, string];
}

export const TOOLS: ToolInfo[] = [
  {
    to: "/email",
    title: "Smart Email Generator",
    short: "Email Generator",
    description: "Turn a few lines of instruction into a personalised, ready-to-send email.",
    icon: Mail,
    points: ["Formal, friendly or persuasive tone", "Personalised to recipient and sender", "Edit and copy in one click"],
  },
  {
    to: "/meeting-notes",
    title: "Meeting Notes Summarizer",
    short: "Meeting Summarizer",
    description: "Paste raw notes and get a clear record of what was decided and who does what.",
    icon: FileText,
    points: ["Summary and key decisions", "Action items with owners", "Deadlines pulled from the notes"],
  },
  {
    to: "/research",
    title: "AI Research Assistant",
    short: "Research Assistant",
    description: "Give a topic or an article link and receive a structured research brief.",
    icon: Search,
    points: ["Detailed summary", "Key findings and insights", "Practical recommendations"],
  },
];
