# BuffMatch group handoff — November 30, 2026

## Current app

Run `npm ci` then `npm run dev`. Without credentials, browse, quiz, saved clubs and baseline Finder work. The catalog has 35 public listings, expanded descriptions, contact paths, listing caveats and reviewed text-free illustrations generated using class 9006.

The quiz accepts multiple options in each selection section. Quiz completion and chat use the same server-side Finder, including the optional written response. When at least five eligible records remain after exclusions, results show five clubs with potential matches, similar clubs and unrelated exploration clearly distinguished. Retaking or starting a new Finder conversation resets preferences and cancels pending results; saved clubs stay saved. My interests includes the written-answer editor. Browse filters and detail pages have refreshable URLs; comparison and hide/restore controls support narrowing a shortlist.

Real 9001 text generation, 9002 embeddings and 9006 illustrations were observed on November 30. Sanitized fictional-input smoke results are committed under docs. Credentials stay in ignored `.env.local`; every teammate supplies their own authorized local configuration.

The repository already exists at https://github.com/Bech7724/buffmatch-final-project and is private. Confirm the instructor can open it. Do not present browser access by one account as evidence of instructor access.

## Facts and limitations

Twenty clubs expose named contacts in public directory rows; six expose a mission email. Every card/detail links to its official listing, whose officer-message function may require university sign-in. No public member counts were established. Two listings show a registration caveat. No current schedules or commitment levels are inferred from editorial tags.

All art is illustrative rather than actual event photography. The set was reviewed for subject relevance and absence of lettering. The app labels generated art and handles broken image loads.

## Remaining team deliverables

- Confirm instructor access to the private repository.
- Review the app together and record actual usability feedback and contributions.
- Submit the final tested source ZIP/TGZ with the repository link; exclude credentials, node_modules and build output. See testing.md for clean-export evidence.
- Finish the PPTX/PDF deck and 10–12 minute presentation. In-person groups add 3 minutes Q&A; online groups provide MP4.
- Document actual coding tools and their underlying models, app software/model stack, sources, development iterations, bugs, contributions and limitations.
- Have each member submit their own peer evaluation. Submit non-course testing keys only through Canvas if applicable.

No team member’s work should be inferred from this agent’s commits. This app review does not independently establish instructor approval timing or originality. The obsolete brainstorming/agent prompt was removed from the repository root; earlier versions remain in Git history. Keep the submitted proposal and instructor feedback with the group’s course records.

## Recorded development evidence

Adam Birhane documented live Finder testing on November 30 and the candidate-label, saved-preference attribution, AI/pottery retrieval, conversational context and empty-reasoning-output fixes. His later v4 illustration update is also retained with its prompt subjects and compact WebP assets. Those Finder fixes and their regression tests are preserved in the combined main branch. This is a record of documented work, not a complete contribution allocation. The team must supply the actual human roles and coding-tool/model details for the final presentation.
