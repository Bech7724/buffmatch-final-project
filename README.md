# BuffMatch

**Find your people. Discover your thing.** A CU Boulder club-discovery app built by MBAX 6418 Group A. This is a student project, not an official university service.

**[Open the live BuffMatch app](https://buffmatch-group-a.jaxonrileycombs.chatgpt.site)**

The public demo runs without an account. [Hosting and update instructions](docs/deployment.md) explain how to keep it in sync with GitHub.

## Run locally

Requires **Node.js 22+** and npm.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Browse, quiz, saved clubs and baseline Finder work without credentials. For a production server, run `npm run build` then `npm start`.

For live AI, copy `.env.example` to `.env.local` and add your authorized course credentials. Separate `CLASS_CHAT_API_KEY`, `CLASS_EMBED_API_KEY` and `CLASS_IMAGE_API_KEY` are supported; `CLASS_API_KEY` is a shared-key fallback. Keep keys out of Git. The configured course services use HTTP; use the intended course network with non-sensitive inputs. See [verified endpoints and models](docs/endpoint-findings.md).

## What you can do

- Select multiple interests, goals, activities and time preferences in a four-step quiz, or describe what you want in Finder.
- Receive five distinct suggestions when at least five clubs remain eligible. **Related option** and **Explore another interest** labels distinguish alternatives from potential matches. Exclusions take priority over the five-club target.
- Browse 744 listings, filter by listing type, category and interest, move through 24-item pages, save favorites, hide/restore suggestions and compare up to three clubs.
- Open shareable club details with source links, activities and available public contact information.
- Edit **My interests**, or use **Retake quiz** / **Start a new conversation** to clear previous preferences and hidden clubs. Favorites and comparison selections stay saved in this browser.

[Read the user guide](docs/user-guide.md) for a walkthrough and troubleshooting.

## Data and AI limits

The catalog includes all 620 distinct records in the December 1 BuffConnect snapshot, plus additional listings from official CU sources: 744 total. It distinguishes student organizations, sport clubs, Greek life, residence communities, programs, events and campus resources. There are 256 records with named contacts and 91 with published emails; member counts, current schedules and commitment levels remain unknown. A directory listing does not establish current activity or eligibility. Check the official listing before joining.

Wordless AI illustrations depict activities, not real club events. The original 35 individual illustrations are supplemented by labeled shared topic covers. Their prompts, model IDs and provenance accompany each asset. Finder validates catalog IDs and screens risky factual claims, but generated explanations still require source checking. Service failures produce labeled baseline suggestions. Coverage is a dated snapshot, not an automatic feed or a claim that every group is currently active. [Coverage and link issues](docs/catalog-expansion.md) explain the scope.

## Check the project

```bash
npm test
npm run typecheck
npm run build
npm run evaluate:baseline
npm audit --audit-level=high
```

The regression suite has 59 tests, including full-catalog name discovery, pagination and bounded embedding batches. The expanded 744-listing matrix passed **2,327/2,327** scenarios, with 39 live responses and one safe fallback among 40 live-configured requests. Historical prototype evidence contains five 200-scenario passes: an initial 187/200, then four 200/200 reruns. These are HTTP scenarios, not 1,000 manual user sessions. See [testing and limits](docs/testing.md) for dates, live/fallback modes and reproduction steps.

## Navigate the repository

| Location                                         | Purpose                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| `app/`                                           | Interface, detail routes and server-side Finder API                |
| `lib/`                                           | Catalog validation, ranking, retrieval, state and grounding guards |
| `data/clubs.json`                                | Source-backed listings and editorial discovery tags                |
| `public/art/`                                    | Cached illustrations and per-image provenance                      |
| `scripts/`, `tests/`, `evaluation/`              | Generation tools, checks and fictional test profiles               |
| [Documentation index](docs/README.md)            | User guide, architecture, sources and test evidence                |
| [Assignment checklist](docs/rubric-checklist.md) | Requirement coverage and outstanding confirmations                 |
| [Team handoff](docs/group-handoff.md)            | Contributions, presentation and submission steps                   |

[Open the final presentation](https://docs.google.com/presentation/d/1vXTV-QIy4jo37wlXI6zsFUt66gspwBfwjCPHFOqO5nY/edit). Export it as PDF/PPTX for submission. The team confirmed proposal approval and instructor access to this private repository on December 1, 2026. Canvas upload is pending.
