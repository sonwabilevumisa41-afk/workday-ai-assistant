import { useCallback, useEffect, useRef, useState } from "react";
import type { z } from "zod";

import type { GenerateRequest, StreamLine } from "@/lib/ai-schemas";

const FALLBACK = "Something went wrong while generating. Please try again.";

class UserFacingError extends Error {}

/**
 * Sends one tool request to /api/generate, follows the streamed answer and returns the
 * validated result. `schema` must be a stable reference (a module constant).
 */
export function useAiGenerate<T>(schema: z.ZodType<T>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const stop = useCallback(() => controller.current?.abort(), []);

  const run = useCallback(
    async (payload: GenerateRequest): Promise<{ data: T; sourceUrl: string | null } | null> => {
      controller.current?.abort();
      const abort = new AbortController();
      controller.current = abort;
      setLoading(true);
      setError(null);
      setProgress(0);

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
          signal: abort.signal,
        });
        if (!res.ok || !res.body) {
          let message = FALLBACK;
          try {
            const json: unknown = await res.json();
            if (json && typeof json === "object" && "error" in json && typeof json.error === "string") {
              message = json.error;
            }
          } catch {
            // keep the fallback
          }
          throw new UserFacingError(message);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let text = "";
        let sourceUrl: string | null = null;
        let finished = false;

        const handle = (raw: string) => {
          if (!raw.trim()) return;
          const line = JSON.parse(raw) as StreamLine;
          if (line.t === "meta") sourceUrl = line.sourceUrl;
          else if (line.t === "d") {
            text += line.v;
            setProgress(text.length);
          } else if (line.t === "e") throw new UserFacingError(line.m);
          else finished = true;
        };

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          lines.forEach(handle);
        }
        handle(buffer);

        if (!finished) throw new UserFacingError("The connection dropped before the AI finished. Please try again.");

        let json: unknown;
        try {
          json = JSON.parse(text);
        } catch {
          throw new UserFacingError("The AI returned an answer that couldn't be read. Please try again.");
        }
        const parsed = schema.safeParse(json);
        if (!parsed.success) {
          throw new UserFacingError("The AI returned an incomplete answer. Please try again.");
        }
        return { data: parsed.data, sourceUrl };
      } catch (err) {
        if (abort.signal.aborted) return null; // the user pressed Stop or left the page
        setError(err instanceof UserFacingError ? err.message : "Couldn't reach the AI service. Check your connection and try again.");
        return null;
      } finally {
        if (controller.current === abort) {
          controller.current = null;
          setLoading(false);
        }
      }
    },
    [schema],
  );

  return { run, stop, loading, error, progress };
}
