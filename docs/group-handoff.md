# Team handoff

Presentation: **Friday, December 4, 2026 — Group A**. The [11-slide native deck](https://docs.google.com/presentation/d/1vXTV-QIy4jo37wlXI6zsFUt66gspwBfwjCPHFOqO5nY/edit) includes app screenshots, sources, runtime models, testing, contributions, limits and an approximately 11-minute talk track. Export the final version as PDF or PPTX for Canvas.

## Team-reported contributions

| Member            | Contribution                                                            |
| ----------------- | ----------------------------------------------------------------------- |
| Jaxon Riley Combs | Idea creation, slide design and finalization, and most app fine-tuning. |
| Ben Chavez        | Initial app draft and GitHub organization.                              |
| Seamus Podwoski   | Idea design and the initial slide draft.                                |
| Jameson Davis     | Idea creation and some app fine-tuning.                                 |
| Adam Birhane      | Ideas and team encouragement; first live tests of the 9001 chat, 9002 embedding and 9006 image services; found and fixed five Finder bugs (shortlist described as the whole catalog, saved choices attributed to the chat, "AI" dropped from search, follow-ups losing context, empty responses from hidden reasoning); built the illustration pipeline and generated and reviewed all 35 club images (commits `cd1cd0e`, `2d68dd0`). |

Here, app fine-tuning means application refinements; no model-training claim is made. These roles are the team's account, not an inference from agent commits.

Reported coding tools: **Claude, Codex and Hermes**, alongside course services. Adam Birhane's live testing, Finder fixes and illustration work used Claude (Claude Opus 5.5). Other exact underlying coding-agent model versions were not recorded. Recover them from actual session records if possible; do not substitute the app's runtime model IDs. [Runtime models](endpoint-findings.md) are recorded separately.

## Submission steps

1. Confirm the instructor (`david.dobolyi@colorado.edu`) can access the private [GitHub repository](https://github.com/Bech7724/buffmatch-final-project). The current review account has write access but cannot verify instructor access.
2. Resolve the confirmations in the [assignment checklist](rubric-checklist.md), including proposal approval, original development and any borrowed design references. Keep actual approval/feedback records; do not fabricate them.
3. Run the [documented checks](testing.md), then export merged main without secrets, dependencies or build output:

   ```bash
   git archive --format=zip --prefix=buffmatch/ --output=../BuffMatch-final-source.zip main
   ```

   Extract into a fresh folder and repeat install/checks there. The archive is a runnable source snapshot; the repository link preserves development history.

4. Submit the repository link, tested source ZIP/TGZ and final deck export on Canvas. Rehearse for 10–12 minutes, plus 3 minutes Q&A in person; online students submit an MP4 instead.
5. Each member submits their own peer evaluation. If non-course APIs are added, provide their testing credentials only through Canvas. The current app uses course generation services.

A prepared artifact does not establish submission. [User guide](user-guide.md), [sources](data-sources.md) and [test evidence](testing.md) support the handoff.
