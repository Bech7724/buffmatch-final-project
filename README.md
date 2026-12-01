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
- Receive five distinct suggestions when at least five clubs remain eligible. **Similar club** and **Explore another interest** labels distinguish alternatives from potential matches. Exclusions take priority over the five-club target.
- Browse 35 clubs, filter results, save favorites, hide/restore suggestions and compare up to three clubs.
- Open shareable club details with source links, activities and available public contact information.
- Edit **My interests**, or use **Retake quiz** / **Start a new conversation** to clear previous preferences and hidden clubs. Favorites and comparison selections stay saved in this browser.

[Read the user guide](docs/user-guide.md) for a walkthrough and troubleshooting.

## Data and AI limits

Club facts come from public BuffConnect listings. Twenty clubs have named contacts and six publish emails; member counts, current schedules and commitment levels remain unknown. A directory listing does not establish current activity or eligibility. Check the official listing before joining.

Wordless AI illustrations depict activities, not real club events. Their prompts, model IDs and provenance accompany each asset. Finder validates catalog IDs and screens risky factual claims, but generated explanations still require source checking. Service failures produce labeled baseline suggestions. This curated catalog does not cover every CU club.

## Check the project

```bash
npm test
npm run typecheck
npm run build
npm run evaluate:baseline
npm audit --audit-level=high
```

The regression suite has 53 tests. Recorded production evidence contains five 200-scenario passes: an initial 187/200, then four 200/200 reruns. These are HTTP scenarios, not 1,000 manual user sessions. See [testing and limits](docs/testing.md) for dates, live/fallback modes and reproduction steps.

## Navigate the repository

| Location                                         | Purpose                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| `app/`                                           | Interface, detail routes and server-side Finder API                |
| `lib/`                                           | Catalog validation, ranking, retrieval, state and grounding guards |
| `data/clubs.json`                                | Curated club facts and editorial discovery tags                    |
| `public/art/`                                    | Cached illustrations and per-image provenance                      |
| `scripts/`, `tests/`, `evaluation/`              | Generation tools, checks and fictional test profiles               |
| [Documentation index](docs/README.md)            | User guide, architecture, sources and test evidence                |
| [Assignment checklist](docs/rubric-checklist.md) | Requirement coverage and outstanding confirmations                 |
| [Team handoff](docs/group-handoff.md)            | Contributions, presentation and submission steps                   |

[Open the final presentation](https://docs.google.com/presentation/d/1vXTV-QIy4jo37wlXI6zsFUt66gspwBfwjCPHFOqO5nY/edit). Export it as PDF/PPTX for submission. The team confirmed proposal approval and instructor access to this private repository on December 1, 2026. Canvas upload is pending.
