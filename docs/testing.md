# Testing and bug log

## Executed locally (November 29, 2026)

- `npm test`: 24/24 passing after catalog, ranking, retrieval (including three Finder starter prompts), route (including malformed/null requests and a mocked 9001/9002 success path), embedding-shape, image-response parsing, preference-option, discovery, saved-storage recovery, card-rendering, and server-rendered landing tests. The mocked success path exercises request and response contracts locally; it is **not** a live service result.
- `npm run typecheck`: passes.
- `npm run build`: Next.js 16.4.6 production build passes. A fresh local clone of the 35-record, 19-test committed tree, without `.env.local`, completed `npm ci`, 19 tests, typecheck, production build, and the 12-profile baseline evaluation. An earlier fresh-clone production server returned HTTP 200 for landing and a baseline Finder request.
- `npm run evaluate:baseline`: 35 catalog records; 12 fixed fictional profiles; 11/11 answerable profiles have an acceptable ID in top 3 and the no-match profile has no result. These expected IDs are chosen from the same small catalog, so this is a smoke evaluation, not independent evidence of recommendation quality.
- Browser at localhost: opened landing, started quiz, chose Outdoors and a goal, completed it, saw a ranked board, saved a club, confirmed saved state after reload, browsed 20 records in the initial catalog, tested a zero-result search/reset, opened a detail view and official link, used the baseline Finder. Later, at 390px width, browsed all 35 clubs, searched “astronomy” to one CU Astronomy Club result, reset to 35, opened the mobile menu, and found no horizontal overflow. A mobile screenshot was visually inspected during the earlier pass. Initial Finder fallback produced irrelevant goal-only suggestions; its lexical query was narrowed and a regression test was added. After that change, an Outdoors query returned only Alpine Club in the local API check. A keyboard-focus regression on the Save button was reproduced (focus fell to BODY after React updated), then the card was extracted to a stable component and the same button retained focus with `aria-pressed="true"` after activation. Corrupt localStorage objects for saved clubs and preferences previously caused a production error; after validation was added, a development-browser reload recovered to the landing page and replaced saved data with `[]`.
- Spot-checked an official Alpine Club filtered listing in the public BuffConnect browser. The directory exposed an exact-name RSO entry; its direct profile link led to a sign-in flow, hence the public search URL in the catalog.

## Open / not tested

1. **Live API blocker:** a read-only course endpoint probe was denied by the tool approval gate before execution. No successful chat, embedding, or image-generation request has been observed. Do not claim real AI integration works yet; the UI uses a labeled baseline fallback. The local `.env.local` is gitignored, but the existence of credentials is not proof of connectivity.
2. **Artwork:** no generated image assets; club cards use visibly labeled placeholders. Generate and cache only after the 9006 request path is permitted and verified.
3. **Grounding:** model explanations need manual review for unsupported claims even if JSON IDs validate. Evaluate baseline and live Finder on the same fixed profiles once endpoints work.
4. **Coverage:** catalog has 35 public directory listings, within the proposed 30–50. Reverify activity and source evidence over time; the source links are filtered listings, not direct detail pages.
5. **UI:** a full keyboard/screen-reader audit, tablet/desktop visual pass, and teammate usability testing remain. External official links were inspected in catalog and one browser spot-check; not all 35 were independently opened by this agent.
6. **Submission:** compressed repository export, GitHub collaborator access, slides, presentation, and peer evaluations remain for the group. A fresh local clone was tested; the final export has not been prepared or checked.

## Reproducible regression cases

- Duplicate interest selections must not inflate quiz score (`tests/ranking.test.ts`).
- Selecting an interest plus a generic goal must not fill the board with unrelated goal-only clubs (`tests/ranking.test.ts`).
- Finder response with unknown or duplicate ID must be rejected (`tests/finder.test.ts`).
- Missing credentials must keep Finder baseline behavior and browsing available (`tests/route.test.ts`).
- Invalid catalog fields must fail validation rather than enter the live directory (`tests/catalog.test.ts`).

## Bug log format for future work

Record date, reproduction steps, expected/actual behavior, affected browser, fix or blocker, and retest evidence. Do not mark bugs fixed until the changed user path is exercised again.
