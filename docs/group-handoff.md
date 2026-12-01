# BuffMatch group handoff — December 1, 2026

## Current app

Run `npm ci` then `npm run dev`. Without credentials, browse, quiz, saved clubs and baseline Finder work. The catalog has 35 public listings, expanded descriptions, contact paths, listing caveats and reviewed text-free illustrations generated using class 9006.

The quiz accepts multiple options in each selection section. Quiz completion and chat use the same server-side Finder, including the optional written response. When at least five eligible records remain after exclusions, results show five clubs with potential matches, similar clubs and unrelated exploration clearly distinguished. Retaking or starting a new Finder conversation resets preferences and cancels pending results; saved clubs stay saved. My interests includes the written-answer editor. Browse filters and detail pages have refreshable URLs; comparison and hide/restore controls support narrowing a shortlist.

Real 9001 text generation, 9002 embeddings and 9006 illustrations were observed on November 30. Sanitized fictional-input smoke results are committed under docs. Credentials stay in ignored `.env.local`; every teammate supplies their own authorized local configuration.

The repository already exists at https://github.com/Bech7724/buffmatch-final-project and is private. Confirm the instructor can open it. Do not present browser access by one account as evidence of instructor access.

## Facts and limitations

Twenty clubs expose named contacts in public directory rows; six expose a mission email. Every card/detail links to its official listing, whose officer-message function may require university sign-in. No public member counts were established. Two listings show a registration caveat. No current schedules or commitment levels are inferred from editorial tags.

All art is illustrative rather than actual event photography. The set was reviewed for subject relevance and absence of lettering. The app labels generated art and handles broken image loads.

## Presentation and team-reported contributions

The [native Google Slides deck](https://docs.google.com/presentation/d/1vXTV-QIy4jo37wlXI6zsFUt66gspwBfwjCPHFOqO5nY/edit) has 11 slides with actual app screenshots, sources, test evidence and an approximately 11-minute talk track. Presentation date: Friday, December 4, 2026. A PDF export is available in the final handoff package.

Team-reported contributions:

- **Jaxon Riley Combs:** idea creation, slide design and finalization, and most app fine-tuning.
- **Ben Chavez:** initial app draft and GitHub organization.
- **Seamus Podwoski:** idea design and the initial slide draft.
- **Jameson Davis:** idea creation and some app fine-tuning.
- **Adam Birhane:** ideas and team encouragement.

Reported coding tools are Claude, Codex and Hermes, alongside class services. Exact underlying coding-agent model versions were not recorded and remain disclosed as unknown. App runtime models are verified in README and endpoint-findings.md.

## Remaining submission steps

- Confirm instructor access to the private repository.
- Review the app together and record actual usability feedback.
- Submit the final tested source ZIP/TGZ with the repository link; exclude credentials, node_modules and build output. See testing.md for clean-export evidence.
- Rehearse the completed deck for the 10–12 minute presentation. In-person groups add 3 minutes Q&A; online groups provide MP4.
- Confirm exact coding-agent model versions if recoverable. The deck already covers the app stack, sources, iterations, tests, contributions and limitations.
- Have each member submit their own peer evaluation. Submit non-course testing keys only through Canvas if applicable.

No team member’s work should be inferred from this agent’s commits. This app review does not independently establish instructor approval timing or originality. The obsolete brainstorming/agent prompt was removed from the repository root; earlier versions remain in Git history. Keep the submitted proposal and instructor feedback with the group’s course records.

## Recorded development evidence

The repository retains the November 30 Finder fixes for candidate labeling, saved-preference attribution, AI/pottery retrieval, conversational context and empty reasoning output. The v4 illustration update, pictorial prompts, compact WebP assets and regression tests are preserved on main. Repository history is development evidence; the latest team-reported human responsibilities appear above.
