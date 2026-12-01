# BuffMatch

**Find your people. Discover your thing.** A student-created CU Boulder club-discovery app for MBAX 6418 Group A. Not an official CU Boulder product or directory.

## Run locally

Requires Node.js 22+ and npm:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. Browsing, a five-club baseline board, favorites and baseline Finder work without credentials. For production mode, run `npm run build` then `npm start`.

## Discovery and preferences

- The four-step quiz supports multiple interests, goals, activities and acceptable commitment levels. Selected choices persist across refreshes; older single-activity preferences migrate automatically.
- **Retake quiz** starts from blank answers. **Start a new conversation** clears chat, pending requests and quiz preferences. Neither action deletes saved clubs. My interests lets you edit existing choices and the written answer. Search within long interest/activity lists without losing selections.
- Quiz completion sends structured choices and the optional written answer to the same server-side Finder as chat. Live model output is labeled; unavailable services fall back to baseline suggestions.
- Results show five distinct catalog clubs when at least five are eligible after exclusions. Explicit negative requests and hidden clubs are removed before retrieval and before filling results. Genuine potential matches appear first. Remaining slots are labeled **Similar club** or **Explore another interest**, so a weak or absent fit is never disguised as an exact match. A smaller catalog returns only its available clubs.
- Keyword/category/interest browsing keeps exact filtered results and adds a separate alternatives section when fewer than five clubs match. Alternatives may fall outside the selected category.
- Use **Not interested** to hide a club and **Hidden clubs** to restore it. Select up to three clubs for a side-by-side comparison; selections persist in this browser.
- Club details have shareable `/clubs/<id>` URLs. Browser Back and refresh preserve the current view and browse filters. A personalized reason stays with an opened result for the current browser session.
- Thirty-five listings have text-free AI illustrations, expanded descriptions, activities, source dates, contact paths and registration caveats. Twenty have named public contacts; six publish a contact email. Public member counts were not established, so the UI explicitly says they are not published.

## Visual identity

The interface uses CU Gold (`#CFB87C`), black and neutral grays, with Accessible CU Gold (`#8D7334`) for text on light surfaces. Arial/Helvetica system fonts keep the interface readable without an external font download. Colors follow [CU Boulder’s visual identity guidance](https://www.colorado.edu/imc/cu-boulder-brand/visual-identity). Generated illustrations retain their original subject colors and provenance. BuffMatch remains a student project, not an official university service.

## Class services

Copy `.env.example` to the gitignored `.env.local`. Configure the course credentials in your own environment. Separate `CLASS_CHAT_API_KEY`, `CLASS_EMBED_API_KEY` and `CLASS_IMAGE_API_KEY` are supported; `CLASS_API_KEY` remains a fallback for compatible shared-key configurations. Keys are server-side only and must never be committed.

| Role                      | Class endpoint                 | Model                               |
| ------------------------- | ------------------------------ | ----------------------------------- |
| Text generation           | 9001, `/v1/chat/completions`   | `cyankiwi/Qwen3.6-35B-A3B-AWQ-4bit` |
| Query/document embeddings | 9002, `/v2/embed`              | `nvidia/Nemotron-3-Embed-1B-BF16`   |
| Illustration generation   | 9006, `/v1/images/generations` | `black-forest-labs/FLUX.2-klein-4B` |

Port 9000 is reserved for Hermes and is not used by this app. The class handout uses HTTP; use the service through the course's intended network and avoid sensitive student information. No non-course generation provider is needed.

On November 30, 2026, authenticated model discovery succeeded for all three services, real live quiz/Finder requests succeeded, and all 35 illustrations were generated through 9006. Sanitized fictional-input results are in `docs/live-smoke-results.json`. These observations are not a guarantee of future service availability or an independent quality study.

## Checks

```bash
npm test
npm run typecheck
npm run build
npm run evaluate:baseline
# Optional, requires configured course credentials and makes real requests:
npm run test:live
# Optional 12-profile live comparison plus adversarial/regression cases:
npm run evaluate:live
```

The baseline evaluation uses 12 fictional profiles and reports top-three hits and exits unsuccessfully if any expected result regresses. It does not measure independent user satisfaction or live-model factual accuracy. See `docs/testing.md` and `docs/stress-testing.md` for outcomes and limits, and `docs/rubric-checklist.md` for assignment coverage.

## Repeated production checks

`npm run test:stress` runs 200 fixed scenarios against a live-configured production server and an explicitly offline server. It checks all 35 detail routes and images as well as quiz/Finder requests, exclusions, histories, filters and invalid inputs. See `docs/stress-testing.md` for the two-server setup, the three-pass results and the separate browser fault checks.

## Artwork

```bash
npm run generate:art -- --all
npm run generate:art -- --club=alpine-club-at-cu
```

The generator uses class 9006 sequentially. `--all` reuses cached files and fills missing assets; `--club=<id>` explicitly regenerates one image. The current reviewed set is `public/art/*-v4.webp`, with per-image provenance. All 35 images total about 0.56 MB instead of retaining duplicate PNG versions. `scripts/art-prompts.ts` holds wordless pictorial subjects. Adjacent JSON files preserve the exact prompt, model, endpoint, asset hash and provenance. Imported assets identify their source commit and reported generation date; exact original generation times are not invented. New generation records its actual timestamp.

Images illustrate activities and are not photographs or official club artwork. They contain no lettering or logos. The UI labels generated art and falls back gracefully if an asset fails to load. No student text is used in image prompts.

## Data, ranking and architecture

The read-only JSON catalog is validated at load time. Each record has official/source HTTPS links and a verification date. Tags and broad similarity themes are editorial discovery metadata, not official eligibility, schedule or commitment facts. Public directory presence does not guarantee current registration or activity. Missing facts remain unknown.

Baseline ranking gives 3 points per supported interest, 2 per goal, 1 per supported activity and 1 per verified commitment preference. Duplicates count once; ties break by name and ID. Selected interests must match for a direct baseline result. The app then fills to five using shared categories, tags, activities and documented editorial topics; otherwise it offers explicitly unrelated interests. Equal-scoring alternatives preserve catalog order.

Finder combines lexical retrieval with optional embeddings using reciprocal rank fusion, sends at most eight catalog records to the text model, validates up to five distinct supplied IDs, replaces explanations containing unsupported schedule/price/count claims with catalog-backed text, preserves retrieval order for accepted matches, and adds labeled alternatives. Unknown commitment information cannot establish a fit. Names, links and contacts always come from the catalog.

The Next.js/React/TypeScript stack provides control over responsive cards, client state and server-only model requests; JSON keeps a curated, read-only catalog easy to inspect. No account, hosted database or SQLite service is required. Favorites and preferences stay in the browser's localStorage; conversation history is in-memory session state; opened result explanations use sessionStorage. No account is needed. New conversations and quiz retakes clear shared preferences, including hidden clubs, and retain favorites/comparison selections.

## Course handoff

The GitHub repository exists at https://github.com/Bech7724/buffmatch-final-project and is private. Instructor access must be confirmed by the team. Final slides, presentation, the compressed source submission and each member's peer evaluation are separate deliverables. The source-only archive of merged commit `4b746e5` passed a fresh install, all 53 tests, type checking, production build, baseline evaluation and dependency audit on December 1, 2026, without credentials. Later source changes require the same checks before submission. The updated [native presentation](https://docs.google.com/presentation/d/1vXTV-QIy4jo37wlXI6zsFUt66gspwBfwjCPHFOqO5nY/edit) contains 11 slides, actual app screenshots, sources and an approximately 11-minute talk track for December 4, 2026. Team-reported contributions: Jaxon developed the idea, designed/finalized the slides and handled most app fine-tuning; Ben built the initial app draft and organized GitHub; Seamus helped with idea design and drafted the initial slides; Jameson helped develop the idea and contributed some app fine-tuning; Adam contributed ideas and team encouragement. Reported coding tools are Claude, Codex and Hermes; their exact underlying model versions were not recorded. Runtime model IDs are verified above. See `docs/group-handoff.md`, `docs/architecture.md`, `docs/data-sources.md` and `docs/testing.md`.
