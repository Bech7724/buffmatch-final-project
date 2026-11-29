# Architecture and scope

**Surface:** landing (explain), quiz (configure), board (compare), discovery (explore), Finder (command), detail (inspect). The mobile-first interface uses original styling inspired by the submitted proposal, not copied screenshots.

```
Browser (React) ── quiz/favorites in localStorage ──> Next.js page
       │                                         └── validated data/clubs.json
       └── /api/finder POST ──> lexical shortlist ────┐
                    │                                  ├── rank fusion, max 8 records
                    ├── optional 9002 text embeddings ┘
                    └── optional 9001 chat → validate exact IDs/shape → catalog facts
                         failures → baseline shortlist, clearly labeled
```

The quiz baseline uses `lib/ranking.ts`; browsing uses `lib/discovery.ts`. The Finder uses `lib/finder.ts` and `app/api/finder/route.ts`. The application does not connect to port 9000. The 9002 adapter uses the documented `/v2/embed` query/document inputs, but its live compatibility is unverified. The 9001 adapter expects a JSON object with `matches` (0–3 exact catalog IDs and short reasons) and `follow_up` (question or null). A malformed or empty response gets one retry, then baseline fallback. Chat history is kept in page state only and bounded to recent messages. Favorites/preferences persist on this browser via localStorage. There are no accounts and no hosted database.

**Artwork:** current club art is CSS/typography placeholders, explicitly labeled. `scripts/generate-art.ts` can request and cache one verified club illustration using 9006 (`npm run generate:art -- --club=<id>` after configuring `.env.local`), but the endpoint path is untested and the script has not been executed against the service. Review generated art before committing it. Music (9007) is optional and not in the critical path.

**Data boundary:** 20 exact-named RSO listings read from public BuffConnect filtered searches on 2026-11-29; profile pages require sign-in. Directory listing != club currently meeting. Editorial interest/goal/activity tags are not official facts. Missing schedules and commitments stay blank. Please verify club sources independently before live campus use.

**Security boundary:** the shared course key lives only in gitignored `.env.local` when configured. App requests are server-side; the browser never receives the key. Upstream handout uses HTTP (not HTTPS), so private/sensitive student text should not be transmitted. No user account or server conversation database. If deployed, add authentication or a per-client rate limit to costly AI routes and confirm transport security; this local demo is not production-ready.
