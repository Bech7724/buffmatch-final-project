# Architecture and behavior

Next.js 16.4.6 / React 19.3.1 / TypeScript 5.9.3 provide the client interface and server routes. The validated, read-only JSON catalog contains 744 source-checked listings across organizations, sport clubs, programs and resources. The catalog is bundled with the application, with a fresh copy per load, so it works in Node and hosted Worker runtimes. No account or database service is required.

## State and reset

Browser localStorage holds favorites, comparison selections (up to three clubs), and quiz preferences including hidden club IDs. Opened recommendation explanations use sessionStorage, so a detail-page refresh preserves its reason. Conversation turns remain in memory. Current preferences use arrays for interests, goals, activities and acceptable commitments. Legacy single-activity/single-commitment values migrate when loaded. The optional written answer is bounded to 500 characters.

Retaking the quiz clears all preferences. Starting a new Finder conversation clears chat and shared preferences. Both abort pending fetches and invalidate stale responses. Saved clubs remain intact. My interests edits existing choices and the written answer, while a retake starts fresh.

## Retrieval and generation

The quiz and conversational Finder share `/api/finder`. The server validates choices against the catalog and uses structured choices and written answers for quiz retrieval. Finder prioritizes the current message and uses user messages from up to six recent conversation entries; saved quiz choices are system background for tie-breaking, never claimed as text typed into chat. Short AI/ML/VR/AR terms and pottery synonyms are supported. A lexical shortlist runs without services. Negated topics are removed from positive retrieval text, while complete names such as Engineers Without Borders remain searchable. Short refinements retain the preceding topic. With credentials, 9002 query/document embeddings are fused with lexical ranks using reciprocal rank fusion (k=60); no more than eight candidates go to 9001 chat. Document requests are split into batches of at most 64, with three concurrent batches. The full catalog cache is reused across exclusions, and concurrent cold requests share the pending embedding operation. Failed batches do not populate the cache.

Explicit negative clauses and hidden club IDs are filtered before retrieval and all filler selection. The model may accept zero to five candidates. The server validates JSON shape, explanation length, known IDs and duplicates; accepted matches preserve retrieval order. A factual-risk guard replaces unsupported numeric, schedule, fee, membership or commitment claims with catalog-backed explanations. This is a guardrail, not a complete semantic proof; manual grounding review remains necessary. Zero accepted matches require a nonempty clarification. Valid matches may also include one bounded refinement question; this does not invalidate useful results. Malformed/empty output gets one corrective request, followed by a labeled baseline fallback. Provider details and credentials are not exposed to the client.

## Five suggestions without fabricated fit

The result composer preserves potential matches first and fills to five distinct records when at least five eligible records remain. Exclusions take precedence when fewer are available. Alternatives use shared categories, tags, activities and editorial topics: outdoor exploration, movement/recreation, creativity, technology/engineering, service/advocacy and professional learning. Equal-scoring alternatives preserve catalog order. If nothing is related, the remaining records are explicitly marked as another interest to explore. These topic associations are discovery heuristics, not club eligibility or verified participation facts.

Browse retains keyword/category/interest/type results, with URL-backed pagination of 24 records per page, and presents additional suggestions separately when fewer than five records match. A smaller or empty catalog never generates fictional clubs. Baseline evaluation still reports top-three hit rates independently of this display policy.

## Data and artwork

Expanded descriptions/highlights are public-mission paraphrases reviewed for unsupported claims. Named contacts, emails and listing caveats come directly from public BuffConnect rows. Missing member counts and meeting details stay unknown. A directory listing is not proof of current registration, meetings or eligibility.

Individual and shared topic illustrations are cached WebP files generated through class 9006. The UI identifies shared topic covers, and `organization-data/illustration-topics.json` holds their subjects. Individual pictorial subjects remain in `maintenance/illustration-prompts.ts`. Metadata includes prompt, model, endpoint, hash and provenance. Imported artwork references its original source commit rather than inventing exact generation timestamps. The generator converts returned PNGs to compact WebP. Illustrations are text-free and explicitly labeled as generated rather than real event photos. The stable ClubArtwork component handles image load failures.

## Service and security boundary

Separate chat, embedding and image credentials are supported in gitignored `.env.local`, with a shared-key fallback. No secret uses `NEXT_PUBLIC_*`. Port 9000 is reserved for Hermes and unused. The course handout specifies HTTP endpoints; use its intended network and avoid sensitive personal data. The [public deployment](deployment.md) uses a Sites/Vinext Worker compatibility build, server-side secrets and a best-effort per-instance request cap. The local project still runs with Next.js.

Current service outcomes are recorded in the [production HTTP report](../validation/http-results.json). Inputs are fictional, and passing checks do not guarantee future provider availability.

## Navigation and accessibility

Native history URLs represent home, quiz steps, results, filters, Finder, favorites, preferences and comparison. `/clubs/[id]` is a real server route that validates the ID and returns a 404 for unknown records. Detail return paths are restricted to local root query routes. Shared links contain only a club ID, never private quiz text.

View changes and quiz steps focus the main heading; removing a saved/comparison card moves focus to a stable heading. A skip link, pressed states, current navigation/steps, progress and live status/loading messages support keyboard use. Long choice lists have search and selected summaries. Comparison is an accessible, horizontally scrollable table at phone widths.

## Visual identity

The interface uses CU Gold `#CFB87C`, black and neutral grays. Accessible CU Gold `#8D7334` provides gold text on light backgrounds. Arial/Helvetica system fonts avoid a third-party font request. See [CU Boulder visual identity](https://www.colorado.edu/imc/cu-boulder-brand/visual-identity). This styling does not imply university affiliation.
