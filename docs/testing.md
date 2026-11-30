# Testing and bug log

## Executed locally (November 29, 2026)

- `npm test`: 24/24 passing after catalog, ranking, retrieval (including three Finder starter prompts), route (including malformed/null requests and a mocked 9001/9002 success path), embedding-shape, image-response parsing, preference-option, discovery, saved-storage recovery, card-rendering, and server-rendered landing tests. The mocked success path exercises request and response contracts locally; it is **not** a live service result.
- `npm run typecheck`: passes.
- `npm run build`: Next.js 16.4.6 production build passes. A clean extraction of the 35-record, 24-test preview ZIP, without `.env.local`, completed `npm ci`, 24 tests, typecheck, production build, and the 12-profile baseline evaluation. An earlier fresh-clone production server returned HTTP 200 for landing and a baseline Finder request.
- `npm run evaluate:baseline`: 35 catalog records; 12 fixed fictional profiles; 11/11 answerable profiles have an acceptable ID in top 3 and the no-match profile has no result. These expected IDs are chosen from the same small catalog, so this is a smoke evaluation, not independent evidence of recommendation quality.
- Browser at localhost: opened landing, started quiz, chose Outdoors and a goal, completed it, saw a ranked board, saved a club, confirmed saved state after reload, browsed 20 records in the initial catalog, tested a zero-result search/reset, opened a detail view and official link, used the baseline Finder. Later, at 390px width, browsed all 35 clubs, searched “astronomy” to one CU Astronomy Club result, reset to 35, opened the mobile menu, and found no horizontal overflow. A mobile screenshot was visually inspected during the earlier pass. Initial Finder fallback produced irrelevant goal-only suggestions; its lexical query was narrowed and a regression test was added. After that change, an Outdoors query returned only Alpine Club in the local API check. A keyboard-focus regression on the Save button was reproduced (focus fell to BODY after React updated), then the card was extracted to a stable component and the same button retained focus with `aria-pressed="true"` after activation. Corrupt localStorage objects for saved clubs and preferences previously caused a production error; after validation was added, a development-browser reload recovered to the landing page and replaced saved data with `[]`.
- Spot-checked an official Alpine Club filtered listing in the public BuffConnect browser. The directory exposed an exact-name RSO entry; its direct profile link led to a sign-in flow, hence the public search URL in the catalog.

## Live service testing (November 30, 2026, Adam Birhane)

Run on macOS with Node 26.7.0 via `npm run dev`, with the course key in a gitignored `.env.local`. These are the first observed live requests.

**Endpoint checks**
- 9001 chat (`cyankiwi/Qwen3.6-35B-A3B-AWQ-4bit`): live Finder answers returned with the `AI FINDER` label (not `BASELINE FALLBACK`). Observed latency for one request: ~7.0 s (`POST /api/finder 200 in 7.0s`).
- 9002 embeddings (`nvidia/Nemotron-3-Embed-1B-BF16`): direct `POST /v2/embed` query request returned HTTP 200.
- 9006 images (`black-forest-labs/FLUX.2-klein-4B`): working; see the illustrations section.

**Automated checks (same day, before and after the fixes below)**
- `npm test` 24/24 before the fixes; 28/28 after (4 new regression tests plus new assertions in the existing route test). `npm run typecheck` and `npm run build` pass. `npm run evaluate:baseline`: 11/11 answerable profiles hit in top 3; no-match profile correct.

**Manual Finder tests (live mode)**

| Test | Input | Result |
|---|---|---|
| Basic request | "I like hiking and want to meet people." | Alpine Club at CU. Explanation cites the Outdoors tag, Connect goal, group trips and community; all present in the catalog record. Note: Alpine Club is a climbing club, matched to hiking through the general Outdoors tag. |
| Synonym | "I like pottery." | CU Ceramics Club even though no tag says pottery. Explanation (ceramics, community-building, Connect goal) is supported by the record. |
| No match | "I want a competitive underwater basket weaving league." | No club invented; returned a follow-up question instead. |
| Missing key | Key removed from `.env.local`, server restarted | Finder labeled `BASELINE FALLBACK — Live AI is not configured` and still returned catalog cards. |
| Follow-up | Hiking request, then "anything more casual?" | Exposed Bugs 1, 2 and 4 below. |

**Bugs found and fixed**

| # | Reproduction | Expected | Actual | Fix | Retest |
|---|---|---|---|---|---|
| 1 | Hiking request, then "anything more casual?" | Accurate statement about available clubs | Model said "Our catalog currently only includes the Alpine Club" (catalog has 35) | The prompt called the ≤8-record shortlist `CATALOG`. Relabeled it `CANDIDATES` from a larger catalog of N clubs; model must not claim the catalog lacks something and must say commitment/casualness is not listed | Browser: basket-weaving request now says "None of the current suggestions fit… rephrase or browse the Discover page." Route test checks the prompt wording |
| 2 | Any Finder request after taking the quiz | Answer about what the student typed | Model listed saved quiz interests the student never typed in chat ("African Community, Christian Fellowship, or AI") | Saved preferences moved from the user message into the system prompt as background only, used for tie-breaks and not repeated back | Browser: no saved interests mentioned in retest. Route test checks preferences are absent from the user message |
| 3 | "i am interested in ai" (after an unrelated message) | AI Development Club | Baseline returned Badminton Club and CU Mock Trial; live model said there was no AI club | Lexical retrieval dropped words under 3 letters, so "ai" was discarded, and "competitive" from the previous message matched instead. Now keeps ai/ml/vr/ar, adds synonyms (ai → artificial intelligence, pottery ↔ ceramics), and ranks current-message matches ahead of earlier turns | Browser: AI Development Club returned with a grounded explanation. Two regression tests added |
| 4 | Hiking request → clarifying question → "yes" → "anything more casual?" | Stay on the hiking/outdoors topic | "No strong matches in our current catalog" (empty shortlist) | Retrieval only used the last user message ("yes"). Now uses the last 3 user messages as context | Browser: follow-up stayed on Alpine Club instead of "No strong matches". Regression test added |
| 5 | Hiking request, then "anything more casual?" (intermittent) | Live answer | `BASELINE FALLBACK — Live AI is temporarily unavailable` after 30.2 s. Server log: `[finder] live AI fell back to baseline: Empty model response`. Other requests took 21–23 s | Qwen3.6 is a reasoning model; on harder follow-ups it spent the 2048-token budget on hidden reasoning and returned empty content twice (retry included). Added `chat_template_kwargs: { enable_thinking: false }` to the 9001 request, since picking from ≤8 records does not need extended reasoning. Also added a server log line that records only the failure category (timeout, HTTP status, empty or invalid response), never student text, model output, or the key | Browser, twice: both follow-ups answered live (`AI FINDER`) with a clarifying question; no fallback. Route test asserts thinking is disabled |

**Still open from this session:** no record has commitment data, so the model cannot judge "casual"; after the fixes it asks a clarifying question instead of guessing. Latency should be re-measured with thinking disabled during the 12-profile live evaluation. The 12-profile live evaluation is not yet run.

## Club illustrations (November 30, 2026, Adam Birhane)

Generated with the course 9006 service (`black-forest-labs/FLUX.2-klein-4B`) by `npm run generate:art -- --all` (one request at a time, ~1 s each, 35/35 saved, 0 failed). Prompts live in `scripts/art-prompts.ts`; images are cached in `public/art/<club-id>-<version>.webp` and recorded in each club's `imagePath`, so retakes and page loads never call the image service.

| Iteration | Problem observed | Change |
|---|---|---|
| v1 | Garbled text in the image (club name and a misspelled description) and a busy, obviously AI look | The prompt contained the club name and description, which the model rendered as text. v2 uses a hand-written visual subject per club (objects and settings, no people, nothing that usually carries lettering) and never includes the club name. A test enforces both |
| v2 | Subject cut off at the bottom, empty sky at the top | Square images were center-cropped into wide frames. Added `object-position: center 80%` and switched to 768×512 (3:2) images that match the frames |
| v3 | Climbing rope floating in mid-air | The prompt asked the subject to fill the frame top to bottom. v4 asks for objects resting naturally on a surface with realistic gravity |
| v4 | Reviewed all 35. Three corrected individually: Hillel (one candle and a baguette instead of two candles and challah), badminton (racket floating), ASL club (speech bubbles were the wrong symbol for a signed language) | Subjects rewritten and regenerated with `--club=<id>` |

**File size:** the service returns uncompressed PNGs (~1.2 MB each, 41.3 MB total). The script now converts to WebP at quality 85 with `sharp` (~20 KB each, 0.57 MB total) with no visible difference.

**Labeling and fallback:** every illustration shows an "AI-generated illustration" label on cards and detail pages, and alt text says the same. A new `ClubArt` component falls back to the labeled placeholder ("Artwork placeholder") when a club has no image or the image fails to load. Manual check: hid `alpine-club-at-cu-v4.webp`, hard-refreshed, and Alpine Club showed the placeholder and label on both its card and detail page while other clubs kept their illustrations; file restored afterwards. Automated test: `artState` in `tests/image.test.ts`.

## Open / not tested

1. **Live API (resolved Nov 30 for chat and embeddings):** see the live testing section above. Image generation (9006) also works; see the illustrations section.
2. **Artwork (resolved Nov 30):** all 35 clubs have reviewed, cached AI illustrations; see the illustrations section above.
3. **Grounding:** model explanations need manual review for unsupported claims even if JSON IDs validate. Evaluate baseline and live Finder on the same fixed profiles once endpoints work.
4. **Coverage:** catalog has 35 public directory listings, within the proposed 30–50. Reverify activity and source evidence over time; the source links are filtered listings, not direct detail pages.
5. **UI:** a full keyboard/screen-reader audit, tablet/desktop visual pass, and teammate usability testing remain. External official links were inspected in catalog and one browser spot-check; not all 35 were independently opened by this agent.
6. **Submission:** a local source-only preview ZIP was created and tested from extraction; the group's final GitHub/export review, slides, presentation, and peer evaluations remain.

## Reproducible regression cases

- Duplicate interest selections must not inflate quiz score (`tests/ranking.test.ts`).
- Selecting an interest plus a generic goal must not fill the board with unrelated goal-only clubs (`tests/ranking.test.ts`).
- Finder response with unknown or duplicate ID must be rejected (`tests/finder.test.ts`).
- Missing credentials must keep Finder baseline behavior and browsing available (`tests/route.test.ts`).
- Invalid catalog fields must fail validation rather than enter the live directory (`tests/catalog.test.ts`).
- "ai" must retrieve the AI Development Club and "pottery" the Ceramics Club (`tests/finder.test.ts`).
- The current message must outrank an earlier, unrelated topic; a short follow-up must keep context from the last three user turns (`tests/finder.test.ts`).
- The Finder prompt must label the shortlist as candidates and keep saved preferences out of the user message (`tests/route.test.ts`).

## Bug log format for future work

Record date, reproduction steps, expected/actual behavior, affected browser, fix or blocker, and retest evidence. Do not mark bugs fixed until the changed user path is exercised again.
