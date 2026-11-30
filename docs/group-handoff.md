# BuffMatch group handoff — local prototype

This is a **local implementation**, not the final course submission. David approved the proposal. The group should review the product and decide the GitHub repository and presentation plan before publication.

## Try it

From a fresh clone or export, run `npm ci && npm run dev`, then open `http://localhost:3000`. Browse, quiz, saved clubs, and a baseline Finder run without a key. The catalog contains 35 publicly listed RSOs; each card links to a filtered official BuffConnect listing. Profiles behind sign-in are not scraped. No current meetings or commitment levels are asserted. Favorites and quiz choices are stored in that browser's local storage. The app is not affiliated with CU Boulder.

The live Finder code is designed to use the class 9002 embeddings service and 9001 chat service, but **no successful live call has been observed**. A local mocked provider test passed; that is not equivalent to a live integration test. The optional 9006 image script has not yielded verified art, so the UI labels its visual placeholders. Port 9000 is reserved for Hermes and is not used by BuffMatch app code. Do not put credentials in the repository.

## Evidence and remaining gates

| Deliverable or requirement | Present evidence | Remaining work |
| --- | --- | --- |
| Novel user-facing app | Working quiz, vibe board, browse/detail/favorites, Finder UI and server adapter; local Git history | Group usability review and product decisions |
| Real organization data | `data/clubs.json`, `docs/data-sources.md`; 35 official filtered listings with source and verification-date notes | Recheck listings as they change; direct profile links require sign-in |
| GenAI functionality | `app/api/finder/route.ts`, `lib/embedding.ts`, provider-contract test in `tests/route.test.ts`; lexical fallback works without service | Obtain permitted live 9001/9002 access; inspect response shape, grounding, latency and failure behavior; compare against baseline on the same profiles |
| Optional generated art | `scripts/generate-art.ts`, `lib/image.ts` and parser test | Verify 9006 and produce/cache assets only if worthwhile; placeholders remain otherwise |
| Testing and maintainability | `npm test`, `npm run typecheck`, `npm run build`, `npm run evaluate:baseline`; `docs/testing.md` logs outcomes and limitations | Teammate test on their machine; keyboard/screen-reader and visual audits; real-user feedback |
| GitHub and export | Local Git history; source-only preview ZIP tested from clean extraction | Agree on team repository; push only after group review; grant David access if private; create final repository export after final changes |
| Presentation and peer work | README and architecture/source/testing docs supply facts for slides | Team owns title/member/date/group slide, demo, coding-agent/model stack, data source, build/bugs, actual contributions, limitations, 10–12 minute talk, and each person's peer evaluation |

## Suggested demo sequence

1. Explain why finding a CU Boulder organization from a large directory is overwhelming; emphasize that BuffMatch is an independent student project.
2. Take the four-step quiz and show a catalog-backed reason on the top-three vibe board. A deliberately unmatched interest yields an honest no-match state.
3. Search and filter the 35-club catalog; open a detail view, follow the official listing, save a club, and reload to show persistence.
4. Ask the Finder about an interest. If the course endpoints are unverified or offline, **say it is baseline fallback**; do not portray it as a live model answer.
5. Explain source boundaries, the fallback, tested bugs (such as save-button focus and irrelevant goal-only matches), and the next work needed for real GenAI testing.

## Team-only record

Use actual names and evidence for who researched clubs, implemented/reviewed code, designed/tested UI, built slides, presented, and submitted; do not infer human contributions from this agent's commits. The repository has not been pushed, collaborator access has not been granted, and no Canvas submission has been made.
