import { createFileRoute } from "@tanstack/react-router";

import { generateRequestSchema } from "@/lib/ai-schemas";

// Called by the three tool pages. Keeps the AI key on the server and streams the result back.
export const Route = createFileRoute("/api/generate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return Response.json({ error: "The request couldn't be read." }, { status: 400 });
        }
        const parsed = generateRequestSchema.safeParse(json);
        if (!parsed.success) {
          const message = parsed.error.issues[0]?.message ?? "Check the form and try again.";
          return Response.json({ error: message }, { status: 400 });
        }
        const { createGenerationResponse } = await import("@/lib/ai-generate.server");
        return createGenerationResponse(parsed.data);
      },
    },
  },
});
