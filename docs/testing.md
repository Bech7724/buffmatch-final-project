# Testing and bug log

Reviewed December 1, 2026. Inputs are fictional. Recorded checks establish specific observed behavior, not independent user satisfaction, perfect factual accuracy or future provider availability.

## Run the checks

```bash
npm ci
npm test
npm run typecheck
npm run build
npm run evaluate:baseline
npm audit --audit-level=high
```

For live checks, first configure your authorized course credentials in ignored `.env.local`:

```bash
npm run test:live
npm run evaluate:live
```

[Production stress checks](stress-testing.md) documents the two-server setup for `npm run test:stress`. Make course-service requests sequentially.

## Evidence and limits

| Check                        | Recorded result                                                                                                                                                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automated suite              | 53 tests: catalog, ranking/ties, exclusions, five-result composition, storage/migration, navigation, retrieval, grounding guards, provider failure, images/embeddings and evaluation failure detection.                                                                                   |
| Typecheck / production build | Passed. Unknown detail IDs return 404. CI repeats install, audit, tests, typecheck, build and baseline evaluation.                                                                                                                                                                        |
| Dependency audit             | No vulnerabilities reported at the December 1 check. Advisories can change; rerun before submission.                                                                                                                                                                                      |
| Baseline evaluation          | 12 fixed profiles: 11/11 answerable top-three hits; the intentional no-fit case has no direct matches. The evaluator exits nonzero on failed expectations.                                                                                                                                |
| Live comparison              | Same profiles plus six regression/adversarial cases; 11/11 answerable top-three hits. [Individual matches, timings, modes and review notes](evaluation-results.json). Small same-catalog evaluation, not an independent quality study.                                                    |
| Live smoke / embeddings      | [Finder and quiz](live-smoke-results.json), [embedding format](embedding-smoke-results.json); observed November 30. Configured services may still fall back safely.                                                                                                                       |
| Production HTTP matrix       | Four 200-scenario passes: 187/200, then three 200/200. Each clean pass has 38 live responses and two baseline fallbacks among 40 live-configured requests. [Coverage and raw results](stress-testing.md).                                                                                 |
| Interactive browser checks   | [33 named checks](stress-browser-checks.json), plus final desktop/390px theme, reset and saved-state checks. Phone/tablet/desktop, keyboard focus, pending-request reset, clarification and controlled provider/image faults were exercised. Not full assistive-technology certification. |
| Public sources               | [35 reachable listings with exact club/contact text presence](source-recheck.json), December 1. [Mission paraphrase review](data-sources.md) separately tightened three overstatements.                                                                                                   |

Manual review found no unsupported claims in the reviewed post-guard explanations. This bounded observation does not validate all possible output; the factual-risk guard is heuristic.

## Final source export

Use the [handoff export procedure](group-handoff.md) for the latest merged main. Extract without `.env.local`, `node_modules` or `.next`, then rerun all checks above. Previous checks of an older archive do not certify a later export. The final handoff package records the exact commit and fresh-export verification separately, avoiding a stale commit label here.

## Significant bugs and fixes

| Reproduction / earlier behavior                                                        | Fix                                                                                                  | Regression evidence                                          |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Retake/new conversation reused old options or a pending answer repopulated reset state | Shared reset, abort and generation guard; validated storage                                          | Browser reset/reload/pending checks                          |
| Single activity/time choices prevented multiple selections                             | Arrays with legacy migration and pressed-state controls                                              | Preference/ranking tests and multi-select browser pass       |
| No exact match produced too few choices                                                | Five unique permissible clubs, genuine matches first, labeled similarity/exploration                 | Ranking/route tests and unmatched searches                   |
| “Do not suggest badminton or religious clubs” still returned Badminton as filler       | Filter negative clauses and hidden IDs before retrieval and every composition pass                   | Constraint/route/failure tests plus live exclusion case      |
| Main contained newer Finder fixes while the feature branch lacked them                 | Merge both histories and preserve main's tests/behavior                                              | Combined suite and live comparison                           |
| Follow-up said the 8-record shortlist was the entire catalog                           | `CANDIDATES` from larger catalog; no unsupported whole-catalog conclusions                           | Prompt test and live no-fit checks                           |
| Chat attributed saved quiz choices to words never typed                                | Preferences are system background for tie-breaking; quiz intent explicitly uses quiz answers         | Provider payload tests                                       |
| “AI” discarded; pottery synonym missing; previous topic crowded out current one        | Meaningful short terms/synonyms and current-message-first conversational retrieval                   | Retrieval tests and live AI-after-outdoors/pottery cases     |
| Hard follow-ups spent the token budget on reasoning and returned empty final content   | Verified thinking-disabled chat template and 4096-token budget                                       | Payload test and live follow-ups                             |
| Valid matches accompanied by a refinement question were rejected                       | Accept bounded follow-up with valid matches; empty matches still require clarification               | Validator regression and mixed-interest live smoke           |
| A valid club ID allowed an invented schedule/price/count explanation                   | Risk guard substitutes catalog-backed text for unsupported factual tokens and speculative statements | Grounding and mocked-route tests; manual review still needed |
| Detail lost match reason; URL never changed; refresh went home                         | URL-backed views and real detail routes; session result context                                      | Navigation tests and detail/filter refresh browser checks    |
| View changes or saved-card removal left keyboard focus on BODY                         | Stable components, heading focus, skip link and darker small text                                    | Browser focus observation                                    |
| Baseline misses printed “false” while CI still exited successfully                     | Nonzero evaluator exit on any failed expected result                                                 | Synthetic failing-profile regression                         |
| Stale docs said images/live APIs were untested                                         | Replaced contradictory status text; removed obsolete root brainstorming prompt                       | Current README/docs; history retained in Git                 |

## Before presenting

Confirm current details with club officers and gather actual teammate usability feedback. See the [assignment checklist](rubric-checklist.md) for access, coding-model and submission gaps. Never commit credentials or actual student conversations.
