# Team handoff

Presentation: **Friday, December 4, 2026 — Group A**. The [11-slide native deck](https://docs.google.com/presentation/d/1vXTV-QIy4jo37wlXI6zsFUt66gspwBfwjCPHFOqO5nY/edit) includes app screenshots, sources, runtime models, testing, contributions, limits and an approximately 11-minute talk track. Export the final version as PDF or PPTX for Canvas.

## Team-reported contributions

| Member            | Contribution                                                            |
| ----------------- | ----------------------------------------------------------------------- |
| Jaxon Riley Combs | Idea creation, slide design and finalization, most app fine-tuning, and final GitHub refinement. |
| Ben Chavez        | Initial app draft and GitHub organization.                              |
| Seamus Podwoski   | Idea design and the initial slide draft.                                |
| Jameson Davis     | Idea creation and some app fine-tuning.                                 |
| Adam Birhane      | Ideas, team encouragement, and GitHub tidying, as recorded in the team-updated deck.                                           |

Here, app fine-tuning means application refinements; no model-training claim is made. These roles are the team's account, not an inference from agent commits.

## Coding tools

| Tool   | Model / configuration                                                                                                       |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| Claude | Claude Opus 5.5, reported in Adam's GitHub handoff update.                                                                  |
| Codex  | GPT-6 for this Codex session. No more specific variant is exposed in the session instructions.                              |
| Hermes | Course-provided endpoints, confirmed by the team. The underlying model ID for the earlier Hermes sessions was not recorded. |

These development tools are separate from the app's [verified runtime models](endpoint-findings.md). A course endpoint identifies a service, not necessarily its underlying model.

## Submission steps

1. Proposal approval and instructor access to the private [GitHub repository](https://github.com/Bech7724/buffmatch-final-project) were confirmed by the team on December 1, 2026. Retain the approval/feedback records.
2. Confirm any borrowed design references and the earlier Hermes model ID. If another app’s screenshots seeded the design, include those screenshots, their source and the meaningful differences. The Hermes ID remains unrecorded; do not invent it.
3. Run the [documented checks](testing.md), then export merged main without secrets, dependencies or build output:

   ```bash
   git archive --format=zip --prefix=buffmatch/ --output=../BuffMatch-final-source.zip main
   ```

   Extract into a fresh folder and repeat install/checks there. The archive is a runnable source snapshot; the repository link preserves development history.

4. Submit the repository link, tested source ZIP/TGZ and final deck export on Canvas. Rehearse for 10–12 minutes, plus 3 minutes Q&A in person; online students submit an MP4 instead.
5. Each member submits their own peer evaluation. If non-course APIs are added, provide their testing credentials only through Canvas. The current app uses course generation services.

A prepared artifact does not establish submission. [User guide](user-guide.md), [sources](data-sources.md) and [test evidence](testing.md) support the handoff.

## Required materials

The assignment requires an accessible repository, a runnable compressed source export with current README/documentation, a final PDF/PPTX deck, the 10–12 minute presentation, and individual peer evaluations. Non-course API testing keys are required only if applicable and belong in Canvas, never Git.

The deck covers framing, app demonstration, coding tools/models, app stack, sources, build/testing, contributions, lessons and limitations. Its current [demo screenshots](screenshots/README.md) retain capture provenance. The [test report](../validation/http-results.json) and [catalog audit](../organization-data/source-audit.json) provide the retained supporting evidence.

The proposal initially considered Python/Streamlit/SQLite; the implemented Next.js/React/TypeScript app uses a read-only JSON catalog. The team-requested expansion now covers 744 listings with programs/resources labeled separately. Optional audio was not required or implemented. Preparation does not establish Canvas submission or rehearsal.
