import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "@lovable.dev/ai-gateway";

import { buildPrompt } from "./ai-prompts.server";
import type { GenerateRequest, StreamLine } from "./ai-schemas";
import { ArticleError, fetchArticle } from "./fetch-article.server";
import { extractUrl } from "./url-safety";

function friendlyError(error: unknown): { message: string; status: number } {
  if (error instanceof PaymentRequiredError) {
    return {
      message: "The AI credits for this workspace have run out. Add credits, then try again.",
      status: 402,
    };
  }
  if (error instanceof RateLimitError) {
    return { message: "The AI is busy right now. Wait a moment, then try again.", status: 429 };
  }
  if (error instanceof GatewayError) {
    console.error("AI gateway error", JSON.stringify(error.toJSON()));
    return { message: "The AI service couldn't complete this request. Please try again.", status: 502 };
  }
  console.error("AI generation failed", error);
  return { message: "Something went wrong while generating. Please try again.", status: 500 };
}

/** Runs one tool request and streams the model's JSON text back as newline-delimited lines. */
export async function createGenerationResponse(request: GenerateRequest): Promise<Response> {
  let article: { url: string; title: string; text: string } | undefined;
  if (request.tool === "research") {
    const url = extractUrl(request.query);
    if (url) {
      try {
        article = await fetchArticle(url);
      } catch (error) {
        const message =
          error instanceof ArticleError ? error.message : "That link couldn't be read. Paste the article text instead.";
        return Response.json({ error: message }, { status: 422 });
      }
    }
  }

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const prompt = buildPrompt(request, article ? { today, article } : { today });

  let events: Awaited<ReturnType<typeof startStream>>;
  try {
    events = await startStream(prompt);
  } catch (error) {
    const { message, status } = friendlyError(error);
    return Response.json({ error: message }, { status });
  }

  const encoder = new TextEncoder();
  const line = (value: StreamLine) => encoder.encode(JSON.stringify(value) + "\n");

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(line({ t: "meta", sourceUrl: article?.url ?? null }));
      try {
        // Failure frames surface as a thrown GatewayError, handled in the catch below.
        let failed = false;
        for await (const event of events) {
          if (event.type === "response.output_text.delta") {
            controller.enqueue(line({ t: "d", v: event.delta }));
          } else if (event.type === "response.incomplete") {
            failed = true;
            controller.enqueue(
              line({ t: "e", m: "The AI stopped before finishing. Try again with a shorter input." }),
            );
            break;
          }
        }
        if (!failed) controller.enqueue(line({ t: "done" }));
      } catch (error) {
        controller.enqueue(line({ t: "e", m: friendlyError(error).message }));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function startStream(prompt: ReturnType<typeof buildPrompt>) {
  return streamResponse({
    model: "openai/gpt-6-astra",
    instructions: prompt.instructions,
    input: prompt.input,
    reasoning: { effort: "low" },
    text: {
      format: {
        type: "json_schema",
        name: prompt.schemaName,
        schema: prompt.schema,
        strict: true,
      },
    },
  });
}
