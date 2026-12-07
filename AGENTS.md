<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All model calls go through `POST /api/generate` (`src/routes/api/generate.ts` -> `src/lib/ai-generate.server.ts`), which streams NDJSON lines (`StreamLine`); pages call it only via `useAiGenerate`. Why: one place keeps the key server-side and maps errors to user-safe text.
- Each tool's prompt and strict JSON schema live together in `src/lib/ai-prompts.server.ts`, and the matching Zod request/result shapes in `src/lib/ai-schemas.ts`. Why: the schema the model fills and the shape the UI edits must change together.
- Any URL fetched for a user passes `parsePublicUrl` (`src/lib/url-safety.ts`), on every redirect hop too. Why: stops requests to private or internal addresses.
- No database, auth or stored history: results live in page state only. Why: the owner asked for no backend data or sign-in.
- The app shell (sidebar, header, disclaimer, toaster) is `src/components/app-shell.tsx`, rendered around `<Outlet />` in `__root.tsx`. Why: the responsible-AI disclaimer must show on every page.
