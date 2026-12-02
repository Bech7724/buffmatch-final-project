# BuffMatch

Find your people. Discover your thing. A student-built CU Boulder discovery app for MBAX 6418 Group A, with 744 source-linked organizations and campus opportunities.

**[Open the app](https://buffmatch-group-a.jaxonrileycombs.chatgpt.site)** · **[Final presentation](https://docs.google.com/presentation/d/1vXTV-QIy4jo37wlXI6zsFUt66gspwBfwjCPHFOqO5nY/edit)**

## Run locally

Requires Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Browse, quiz, saved clubs and baseline recommendations work without credentials. For live AI, copy `.env.example` to `.env.local`, add your authorized course keys and restart. [Endpoint configuration](docs/endpoint-findings.md) lists the exact runtime models. Keep credentials out of Git.

For production, run `npm run build` followed by `npm start`.

## Features

- Choose multiple interests, goals, activities and time preferences, or use the conversational Finder.
- Get five distinct options when enough eligible entries remain; related/exploration options are labeled and exclusions take priority.
- Filter and page through the catalog, save favorites, hide/restore suggestions and compare up to three.
- Open source-linked details and public contacts. Retaking the quiz or starting a new conversation clears preferences while keeping favorites and comparison selections.

## Project materials

| Material | Location |
| --- | --- |
| Instructions and troubleshooting | [User guide](docs/user-guide.md) |
| Implementation and runtime models | [Architecture](docs/architecture.md) · [Course endpoints](docs/endpoint-findings.md) |
| Sources, coverage and image provenance | [Data sources](docs/data-sources.md) · [Catalog coverage](docs/catalog-expansion.md) |
| Validation and bug fixes | [Testing](docs/testing.md) · [HTTP reproduction steps](docs/stress-testing.md) · [Current evidence](validation/http-results.json) |
| Contributions and required deliverables | [Team handoff](docs/group-handoff.md) |
| Public hosting updates | [Deployment](docs/deployment.md) |

Application code is in `app/` and `application-logic/`; catalog data is in `organization-data/`; cached illustrations and metadata are in `public/art/`. `validation/` and `maintenance/` support verification and maintenance.

## Verify

```bash
npm test
npm run typecheck
npm run build
npm run evaluate:baseline
npm audit --audit-level=high
```

The release passed 59 automated tests and 2,327 production HTTP scenarios. Of 40 live-configured requests, 38 returned live replies and two used the safe fallback. See [testing](docs/testing.md) for scope and limits.

## Data limits

This student project is not an official university service. The catalog is a dated snapshot, not proof of current activity or eligibility. Unknown schedules, membership counts and commitments stay unknown. Covers are labeled AI illustrations, not official photos. Generated explanations can be imperfect; confirm details through each listing's official source.
