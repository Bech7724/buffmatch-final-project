# Architecture and behavior

Next.js 16 / React 19 / TypeScript provide the client interface and server routes. The validated, read-only JSON catalog contains 35 public university directory listings. No account or database service is required.

## State and reset

Browser localStorage holds favorites and quiz preferences. Current preferences use arrays for interests, goals, activities and acceptable commitments. Legacy single-activity/single-commitment values migrate when loaded. The optional written answer is bounded to 500 characters.

Retaking the quiz clears all preferences. Starting a new Finder conversation clears chat and shared preferences. Both abort pending fetches and invalidate stale responses. Saved clubs remain intact. My interests edits existing choices, while a retake starts fresh.

## Retrieval and generation

The quiz and conversational Finder share `/api/finder`. The server validates choices against the catalog and combines selected interests, goals, activities, optional written text and bounded user history into a retrieval query. A lexical shortlist runs without services. With credentials, 9002 query/document embeddings are fused with lexical ranks using reciprocal rank fusion (k=60); no more than eight candidates go to 9001 chat.

The model may accept zero to five candidates. The server validates JSON shape, explanation length, known IDs and duplicates; accepted matches preserve retrieval order. Zero accepted matches require a nonempty clarification. Malformed/empty output gets one corrective request, followed by a labeled baseline fallback. Provider details and credentials are not exposed to the client.

## Five suggestions without fabricated fit

The result composer preserves potential matches first and fills to five distinct records when available. Alternatives use shared categories, tags, activities and editorial topics: outdoor exploration, movement/recreation, creativity, technology/engineering, service/advocacy and professional learning. Equal-scoring alternatives preserve catalog order. If nothing is related, the remaining records are explicitly marked as another interest to explore. These topic associations are discovery heuristics, not club eligibility or verified participation facts.

Browse retains keyword/category results and presents additional suggestions separately when fewer than five records match. A smaller or empty catalog never generates fictional clubs. Baseline evaluation still reports top-three hit rates independently of this display policy.

## Data and artwork

Expanded descriptions/highlights are public-mission paraphrases reviewed for unsupported claims. Named contacts, emails and listing caveats come directly from public BuffConnect rows. Missing member counts and meeting details stay unknown. A directory listing is not proof of current registration, meetings or eligibility.

All illustrations are cached `public/art/*-v2.png` files generated through class 9006 from reviewed pictorial subjects in `data/art-prompts.json`. Metadata includes prompt, model, endpoint and timestamp. Illustrations are text-free and explicitly labeled as generated rather than real event photos. The stable ClubArtwork component handles image load failures.

## Service and security boundary

Separate chat, embedding and image credentials are supported in gitignored `.env.local`, with a shared-key fallback. No secret uses `NEXT_PUBLIC_*`. Port 9000 is reserved for Hermes and unused. The course handout specifies HTTP endpoints; use its intended network and avoid sensitive personal data. A public deployment would need authentication/rate limits and transport review; local course operation does not require hosting.

November 30 live evidence is in `live-smoke-results.json` and `embedding-smoke-results.json`. These are fictional-input smoke checks, not a broad user study or guarantee of provider availability.
