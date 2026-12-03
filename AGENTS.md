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
- Server-function responses expose database JSON as serializable Json DTOs, and upload helpers accept callable signatures without RPC metadata; this keeps TanStack's transport types compatible with useServerFn.
- Import server-only helpers inside server-function handlers so privileged modules cannot enter the browser bundle.
- Account-based database and storage reads use owner-scoped SELECT RLS; browser writes and owner-token hashes stay server-only. Why: prevent cross-owner access and forged findings while preserving pre-login capability access.
- Database security integration tests run in rollback-only transactions using separate authenticated subject identities. Why: test real RLS without retaining test analyses or results.
- Analysis records live in a client store (src/lib/analysis-store.ts) persisted to localStorage; swap it for a backend later. Why: spec requires local-only prototype.
- Analysis engine is a stub (engineStatus "not-connected"); never generate scores. Why: avoid fake forensic findings.
- App shell (sidebar + top bar) is in src/components/app-shell.tsx, mounted in __root. Why: single layout.
