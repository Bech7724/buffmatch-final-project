# Assignment coverage

Reviewed December 1, 2026 against the supplied **MBAX 6418 Final Project Overview** and proposal. This records evidence and gaps, not an instructor grade. Proposal brainstorming/agent prompts are design history; later user decisions supersede suggestions such as single selections or three-result boards.

## App and repository

| Requirement                                                | Evidence / status                                                                                                                                                                                                                      |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Practical, user-facing GenAI application                   | Implemented: quiz and conversational club discovery, source-linked details, saved clubs, comparison and preference editing.                                                                                                            |
| Meaningful generation/model integration                    | Observed course chat, embedding and image services; exact runtime models in [endpoint findings](endpoint-findings.md). Live evidence is dated, not a future-availability guarantee.                                                    |
| Thorough bug testing and clear maintenance documentation   | [53 automated tests, production scenarios, browser checks and bug log](testing.md). Genuine teammate usability feedback is still a team task, not replaced by automated runs.                                                          |
| Informative root README and documentation for a naïve user | [README](../README.md), [user guide](user-guide.md) and [documentation index](README.md).                                                                                                                                              |
| Runnable compressed final source export                    | Export and fresh-folder verification procedure in [handoff](group-handoff.md). Regenerate from the final merged main before submitting.                                                                                                |
| Instructor-accessible repository                           | **Team-confirmed December 1, 2026:** the instructor can access the private repository.                                                                                                                                                 |
| New app, built from scratch with stepwise commits          | Incremental development history retained. The team confirmed proposal approval on December 1, 2026; keep the original approval/feedback records.                                                                                       |
| Existing app designs, if used                              | **Team confirmation required:** identify any screenshots/source apps used to seed the design. If used, include those screenshots and source details with submissions and explain meaningful differences. Do not assume none were used. |
| Non-course API testing keys, only if applicable            | Current generation uses course endpoints. No testing key belongs in Git or the source archive. Supply non-course keys only via Canvas if the stack changes.                                                                            |

## Presentation and submission

| Requirement                                               | Evidence / status                                                                                                                                                                                                     |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Final deck as PPTX or PDF                                 | [Native 11-slide deck](https://docs.google.com/presentation/d/1vXTV-QIy4jo37wlXI6zsFUt66gspwBfwjCPHFOqO5nY/edit) prepared and PDF exported. Submit the final export, not only an online link.                         |
| Cover: project, roster, date and group letter             | Group A, five members and December 4, 2026 recorded in the deck.                                                                                                                                                      |
| Framing and full app demonstration                        | Deck includes the problem and app screenshots. Rehearse the quiz, Finder, browse, details, save/compare, hide/restore and reset flows using the [user guide](user-guide.md).                                          |
| Coding harnesses **and underlying models**                | **Partially recorded:** Claude, Codex and Hermes reported. Adam reports Claude Opus 5.5 for his work in the handoff; other exact coding-agent models remain unrecorded. Runtime model IDs are a separate requirement. |
| App software/API/model stack                              | [Architecture](architecture.md) and [endpoint findings](endpoint-findings.md); runtime model IDs included in the deck.                                                                                                |
| Data and any design sources                               | [Data provenance](data-sources.md), image metadata and deck sources. Borrowed design references require the confirmation above.                                                                                       |
| Build process, testing, contributions, lessons and limits | Deck plus [bug log](testing.md) and [team-reported contributions](group-handoff.md). No equal-share claim or invented user study.                                                                                     |
| 10–12 minute oral presentation                            | Approximately 11-minute notes prepared. **Team action:** rehearse; add 3 minutes Q&A in person, or submit MP4 for online delivery.                                                                                    |
| Canvas: repo link, compressed source and deck             | **Team action:** upload final artifacts and verify access. Preparation is not proof of submission.                                                                                                                    |
| Individual peer evaluations                               | **Team action:** each member submits their own.                                                                                                                                                                       |

## Proposal scope decisions

The implementation uses Next.js/React/TypeScript and a validated read-only JSON catalog, rather than the proposal's preliminary Python/Streamlit/SQLite choices. This supports responsive client state and server-only API requests without an account database. Thirty-five clubs fall within the proposed 30–50-club expansion. Optional generated music/audio remains outside scope; the overview does not require it.

Unknown membership totals, current schedules and commitments remain unknown. [Source and model limits](final-proofing.md) must remain visible in the final account.
