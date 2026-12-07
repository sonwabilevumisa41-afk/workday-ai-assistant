// Decides which links the research tool is allowed to read on the user's behalf.

const URL_PATTERN = /https?:\/\/[^\s<>"')\]]+/i;

/** First http(s) link in the text, or null. */
export function extractUrl(text: string): string | null {
  const match = URL_PATTERN.exec(text);
  return match ? match[0].replace(/[.,;:!?]+$/, "") : null;
}

function isPrivateIpv4(host: string): boolean {
  const parts = host.split(".");
  if (parts.length !== 4 || !parts.every((p) => /^\d{1,3}$/.test(p))) return false;
  const a = Number(parts[0]);
  const b = Number(parts[1]);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    a >= 224
  );
}

/** Returns the parsed URL only when it points at an ordinary public web page. */
export function parsePublicUrl(raw: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  if (url.port && url.port !== "80" && url.port !== "443") return null;

  const host = url.hostname.toLowerCase();
  if (!host.includes(".")) return null; // localhost, bare machine names
  if (host.startsWith("[") || host.includes(":")) return null; // IPv6 literals
  if (/^[\d.]+$/.test(host) && (isPrivateIpv4(host) || host.split(".").length !== 4)) return null;
  if (/^0x|^\d+$/i.test(host)) return null;
  if (
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".lan") ||
    host.endsWith(".home.arpa")
  ) {
    return null;
  }
  return url;
}
