# Production HTTP checks

Two corrected full runs of the current catalog-wide matrix each passed **2,327/2,327 scenarios** for 744 listings. It runs one offline exact-name Finder request, one detail request and one artwork request per listing, plus 95 shared regression scenarios. Forty requests use a live-configured server; the final run returned 39 live responses and one baseline fallback. [Raw results](stress-catalog-expansion.json) and the [expansion report](catalog-expansion.md) record the checks and fixes. The script now scales with catalog size instead of requiring exactly 200 cases.

Run a production server with course configuration and a second production server with both chat keys blank, then run:

```bash
LIVE_APP_URL=http://127.0.0.1:3101 BASELINE_APP_URL=http://127.0.0.1:3102 npm run test:stress -- docs/stress-results.json
```

## Original 35-club prototype runs

Five complete passes exercised **1,000 named HTTP scenarios** against production Next.js servers, in addition to interactive browser checks and the automated regression suite. These are varied requests and workflows, not 1,000 manual end-to-end student sessions.

| Pass                  | Passed    | Failed | Meaning                                                         |
| --------------------- | --------- | ------ | --------------------------------------------------------------- |
| Initial, before fixes | 187 / 200 | 13     | Found exact-name and natural-language preference failures       |
| First complete rerun  | 200 / 200 | 0      | All original scenarios passed after fixes                       |
| Second complete rerun | 200 / 200 | 0      | Repeated the full set, including real class-service requests    |
| Final proof rerun     | 200 / 200 | 0      | Repeated all cases during the CU theme and documentation review |

Individual results: `stress-before.json`, `stress-pass-1.json`, `stress-pass-2.json`, `stress-final.json`, `stress-art-update.json`. Inputs are fixed and fictional; credentials and raw upstream responses are not recorded.

The fifth pass verified Adam’s December 1 artwork/frame/button update: **200/200 passed**, including 38 live responses and two safe fallbacks among the 40 live-configured requests. A separate 320px browser check then found and fixed filter-width overflow.

## What each pass covers

- **70 offline Finder scenarios:** every catalog club's exact name, 20 negative/uncertain preference phrasings, five conversational-history cases, and ten malformed/edge inputs. The offline server has both chat keys explicitly blank.
- **40 live-configured scenarios:** the 12 evaluation profiles as chat requests and as quiz requests, plus 16 synonyms, exclusions, changed preferences, unsupported facts and no-fit/adversarial cases. All four clean passes produced **38 live responses and two safe baseline responses**. This reports actual modes rather than treating every configured request as live generation.
- **35 detail routes:** each club opens successfully with the right name, official link and honest unpublished member-count text.
- **35 artwork requests:** every asset is reachable and has WebP MIME/signature. The separate image regression test decodes dimensions and checks prompt/hash provenance.
- **20 page/URL cases:** main views, all quiz steps, an out-of-range step, keyword/category/interest filters, and invalid/unknown routes.

Each Finder case checks status, eligible result count, distinct known IDs, nonempty labeled explanations, expected direct top-three IDs where applicable, exclusions, and honest no-fit behavior. Hiding all clubs or leaving fewer than five eligible records is checked separately rather than inventing clubs to reach five.

## Bugs fixed

1. **Numeric/punctuated exact names:** offline search dropped the meaningful parts of “4:13 Club.” Canonical exact-name matching now ranks the actual club before broader token matches.
2. **Negation scope:** “Avoid sports, I want art” incorrectly excluded the positive request too. Preference clauses now stop at a new subject after commas/conjunctions while retaining negation across ordinary lists.
3. **Lack of experience/preference:** “I don't have any experience with pottery” and “No preference, I like climbing” could be treated as dislikes. These uncertainty expressions no longer remove those clubs.
4. **Changed preferences:** an earlier “No badminton” overrode “Actually, I want badminton now.” Text preferences are evaluated in chronological order, with the current message last. Persistent hidden IDs still require Restore.
5. **Quiz refinement:** client filler now keeps the written answer and subsequent refinement replies in order, so “No badminton” in a clarification reply remains excluded from displayed alternatives.
6. **Mobile Escape:** Escape from a navigation link left the mobile menu open. It now closes from anywhere within the header and returns focus to the menu button.

Focused regression tests cover the first four fixes; browser checks exercise refinement and mobile Escape. Existing failure, storage, grounding, catalog and ranking tests remain intact.

## Interactive browser pass

Repeated five quiz selection/Back/reset cycles, then completed all four quiz sections with multiple interests, goals, activities and time preferences. Checked choice-list search, written-answer limits, browser Back/Forward and live completion. Detail explanations survived reload; copy-link and saved-card removal worked with stable focus.

Checked every eligible hide state (32 clubs after three explicit written exclusions), the honest empty state and Restore all; comparison's three-club limit, persistence, contained phone scrolling and removal-to-empty; combined browse filters, zero exact results with separate alternatives, reset and URL refresh; conversation reset during a pending request and preservation of favorites.

An isolated local provider stub, using test-only keys, exercised the clarification form, HTTP 429, empty content, malformed JSON, duplicate/unknown IDs and an invented schedule/price. These controlled faults produced safe browser results. Temporarily removing one artwork file produced its labeled placeholder; the original file was restored. These fault-injection checks are separate from the real class-service evidence.

## Reproduce the HTTP matrix

Requires two production servers. The live server needs your authorized class configuration in ignored `.env.local`:

```bash
npm ci
npm run build
# Terminal 1
npm start -- --port 3101
# Terminal 2: explicitly offline, even if .env.local exists
CLASS_CHAT_API_KEY='' CLASS_API_KEY='' npm start -- --port 3102
# Terminal 3
npm run test:stress -- docs/stress-results.json
```

`LIVE_APP_URL` and `BASELINE_APP_URL` can change the two addresses. The script exits unsuccessfully if any scenario fails. It makes real requests to the class-configured app; run sequentially rather than load-testing the shared provider.

These checks improve regression confidence. They do not establish perfect natural-language understanding, complete semantic grounding, all-device/screen-reader certification, or continued club/provider availability.
