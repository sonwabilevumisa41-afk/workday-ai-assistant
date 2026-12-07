import { parsePublicUrl } from "./url-safety";

const MAX_BYTES = 600_000;
const MAX_CHARS = 24_000;
const MAX_REDIRECTS = 4;

export class ArticleError extends Error {}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, code: string) => {
    if (code.startsWith("#")) {
      const n = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x10ffff ? String.fromCodePoint(n) : " ";
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

export function htmlToText(html: string): { title: string; text: string } {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch?.[1] ? decodeEntities(titleMatch[1]).replace(/\s+/g, " ").trim() : "";
  const text = decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(script|style|noscript|svg|head|nav|footer|form|iframe)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<\/(p|div|h[1-6]|li|tr|section|article|blockquote)>|<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\r\f\v]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
  return { title, text };
}

async function readLimited(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let out = "";
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    out += decoder.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => undefined);
  return out;
}

/** Downloads a public article and returns its readable text. */
export async function fetchArticle(rawUrl: string): Promise<{ url: string; title: string; text: string }> {
  const first = parsePublicUrl(rawUrl);
  if (!first) throw new ArticleError("That link can't be read. Use a public web address starting with https://.");

  let current: URL = first;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let res: Response;
    try {
      res = await fetch(current.toString(), {
        redirect: "manual",
        signal: AbortSignal.timeout(12_000),
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; WorkplaceAssistant/1.0)",
          accept: "text/html,text/plain;q=0.9",
        },
      });
    } catch {
      throw new ArticleError("The page didn't respond. Check the link, or paste the article text instead.");
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      const next: URL | null = location ? parsePublicUrl(new URL(location, current).toString()) : null;
      if (!next) throw new ArticleError("That link redirects somewhere that can't be read.");
      current = next;
      continue;
    }
    if (!res.ok) {
      throw new ArticleError(
        `The page couldn't be opened (it answered with error ${res.status}). Paste the article text instead.`,
      );
    }
    const type = res.headers.get("content-type") ?? "";
    if (!/text\/html|text\/plain|application\/xhtml/i.test(type)) {
      throw new ArticleError("That link isn't a readable web page. Paste the article text instead.");
    }
    const raw = await readLimited(res);
    const { title, text } = /html/i.test(type) ? htmlToText(raw) : { title: "", text: raw.trim() };
    if (text.length < 200) {
      throw new ArticleError("No readable article text was found on that page. Paste the article text instead.");
    }
    return { url: current.toString(), title, text: text.slice(0, MAX_CHARS) };
  }
  throw new ArticleError("That link redirects too many times.");
}
