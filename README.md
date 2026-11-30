# BuffMatch

**Find your people. Discover your thing.** A student-created CU Boulder club-discovery app for MBAX 6418 Group A. Not an official CU Boulder product or directory.

## What runs today

- Four-step interest/goal/activity quiz and deterministic top-three vibe board with grounded, source-derived club descriptions.
- Browse 35 publicly listed organizations, search and filter, read detail views, save favorites across refreshes, and edit interests.
- Conversational Finder interface with server-side candidate retrieval and a clearly labeled **baseline fallback** when live services are unavailable.
- Server integration code for class 9001 chat and 9002 embeddings; **these have not been proven against the live course endpoints**. Club artwork is still placeholders; a one-club-at-a-time 9006 generation script exists but has not been run against the service.

## Run locally

Requires Node.js 22+ and npm. From a fresh checkout:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. No credentials are required for browsing, the quiz, favorites, or baseline Finder. For a production-mode smoke check: `npm run build && npm start`. The project runs locally; no deployment or GitHub remote has been configured.

### Optional course model configuration

Copy `.env.example` to `.env.local` and populate `CLASS_API_KEY` with the course-provided value in your own environment. Do not commit `.env.local`. This config enables server-side attempts to use the course services, **but is not evidence that any endpoint is working**. App routes use 9001 for ordinary text/chat, 9002 for text embeddings, and reserve 9006 for a future illustration pipeline. **Do not use 9000 for app features; it is reserved for Hermes agentic use.** The handout specifies plain HTTP URLs; consider transport security and avoid sending sensitive personal information. If you cannot reach the services, baseline discovery still works.

## Quality checks

```bash
npm test
npm run typecheck
npm run build
npm run evaluate:baseline
```

The baseline evaluation uses 12 fixed fictional profiles (11 answerable, one no-match). It is a small internal check, **not** a user study or a live GenAI comparison. See `docs/testing.md` for real observations and open issues.

## Stack decision

This first implementation uses Next.js 16, React 19, TypeScript, CSS, a checked-in JSON catalog, and Node's test runner via `tsx`. Compared with Python/Streamlit from our proposal, Next.js costs more frontend implementation but gives direct control over the responsive visual board, accessible multi-step state, server-only model routes, and browser-persistent favorites without a second UI framework. We did not add SQLite because the curated catalog is read-only; JSON is easier to inspect and export. Revisit the choice with the group before committing to more complex persistence.

## Catalog contract

`data/clubs.json` is an array of objects with `id`, `name`, `description`, `category`, `interestTags`, `goalTags`, `activityTags`, `commitmentLevel`, `officialUrl`, `sourceUrl`, `lastVerifiedAt`, `isVerified`, `meetingDetails`, and `contactEmail`. `imagePath` is optional and must reference a deliberately generated local asset. All live records require a unique ID, descriptive fields, HTTPS source links, and `isVerified: true`; missing meeting, contact, or commitment facts stay `null`. Tags are editorial discovery metadata, not official university categories (except the `category` field copied from BuffConnect). `lib/catalog.ts` validates records at load time. The public filtered BuffConnect listing is the source for each record; individual profile pages require sign-in. See `docs/data-sources.md` for all exact source URLs and verification boundaries. Reverify listings and sources as they change.

## How matching works

Quiz ranking: **3 points** per matching interest, **2** per matching goal, **1** per supported activity, **1** per verified commitment level. Duplicate answers count once. When interests are selected, goal-only clubs are not shown; unknown commitment never counts. Ties break by name, then ID. Up to three matches appear; a no-match state offers browsing or retaking. The optional written answer is saved locally but **not interpreted by baseline ranking**.

Finder: a lexical shortlist works offline. With configured services, the server attempts 9002 embeddings (query/document format) plus lexical rank fusion, passes no more than eight records to 9001, validates JSON and club IDs, and falls back on provider errors. Model-generated explanations still need human grounding review; **we have not live-tested this path**. No arbitrary compatibility percentages are displayed. Details and links always come from the catalog, not the model. See `docs/architecture.md` and `docs/endpoint-findings.md`.

## Course deliverables not yet completed

This is a local work-in-progress. A source-only preview ZIP was tested from a clean extraction, but the project has not been pushed to GitHub, peer-reviewed by teammates, evaluated with a live model, or accompanied by final slides/presentation/peer evaluations. For a private GitHub repository, David will need collaborator access. Non-course testing keys, if any, must go through Canvas, never Git. Group contributions must be recorded by the team rather than inferred from this agent's work.
