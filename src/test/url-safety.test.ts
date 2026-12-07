import { describe, expect, it } from "vitest";

import { extractUrl, parsePublicUrl } from "@/lib/url-safety";

describe("research link rules", () => {
  it("finds the article link inside a sentence", () => {
    expect(extractUrl("Summarise https://example.com/post-1. Thanks")).toBe("https://example.com/post-1");
    expect(extractUrl("remote work productivity trends")).toBeNull();
  });

  it("allows ordinary public web pages", () => {
    expect(parsePublicUrl("https://www.example.com/article?id=2")?.hostname).toBe("www.example.com");
  });

  it("refuses private, local and non-web addresses", () => {
    for (const url of [
      "http://localhost/admin",
      "http://127.0.0.1/",
      "http://10.0.0.5/",
      "http://192.168.1.1/",
      "http://169.254.169.254/latest/meta-data",
      "http://[::1]/",
      "http://service.internal/",
      "http://printer.local/",
      "https://user:pass@example.com/",
      "https://example.com:8443/",
      "ftp://example.com/file",
      "file:///etc/passwd",
      "http://2130706433/",
    ]) {
      expect(parsePublicUrl(url), url).toBeNull();
    }
  });
});
