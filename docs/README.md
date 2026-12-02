# Documentation

Start with the page that matches your task. Historical JSON files record specific test runs; they are evidence, not setup instructions.

| Need                                                | Read                                                        |
| --------------------------------------------------- | ----------------------------------------------------------- |
| Launch and use the app                              | [User guide](user-guide.md) and [root README](../README.md) |
| Understand the implementation                       | [Architecture](architecture.md)                             |
| Configure course services / identify runtime models | [Endpoint findings](endpoint-findings.md)                   |
| Verify club facts and illustration provenance       | [Data sources](data-sources.md)                             |
| Run checks / understand important fixes             | [Testing and bug log](testing.md)                           |
| Reproduce catalog-wide HTTP checks                  | [Production stress checks](stress-testing.md)               |
| Check assignment coverage                           | [Assignment checklist](rubric-checklist.md)                 |
| Prepare the group submission                        | [Team handoff](group-handoff.md)                            |
| Review the final factual audit                      | [Final proofing](final-proofing.md)                         |

[Hosted app and publishing instructions](deployment.md) explain the live deployment and future updates.

[Catalog expansion and link issues](catalog-expansion.md) explains the December 1 coverage update.

[Current presentation screenshots](screenshots/README.md) include capture provenance for the public release.

## Recorded evidence

- [Current catalog coverage audit](catalog-expansion-audit.json) and [2,327-scenario expanded run](stress-catalog-expansion.json).
- [Source reachability and contact text check](source-recheck.json) — original 35-record prototype, December 1, 2026.
- [Live smoke checks](live-smoke-results.json), [embedding smoke checks](embedding-smoke-results.json) and [live evaluation](evaluation-results.json) — fictional inputs; actual response modes and timings.
- HTTP matrix: [initial failures](stress-before.json), [first clean rerun](stress-pass-1.json), [second clean rerun](stress-pass-2.json), [final CU-theme rerun](stress-final.json), [artwork update verification](stress-art-update.json).
- [Browser check results](stress-browser-checks.json) — 33 named checks; methods and limits in the testing pages.
