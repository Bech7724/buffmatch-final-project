# Testing and maintenance

The current 744-listing catalog passed **59 automated tests** and **2,327/2,327 production HTTP scenarios** on December 1, 2026. The expanded run returned 39 live replies and one safe baseline fallback among 40 live-configured requests. [Expansion coverage and fixes](catalog-expansion.md) and [raw results](stress-catalog-expansion.json) describe this revision. The earlier sections below retain dated prototype evidence.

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
| Automated suite              | 59 tests: catalog, ranking/ties, exclusions, five-result composition, storage/migration, navigation, retrieval, grounding guards, provider failure, images/embeddings and evaluation failure detection.                                                                                   |
| Typecheck / production build | Passed. Unknown detail IDs return 404. CI repeats install, audit, tests, typecheck, build and baseline evaluation.                                                                                                                                                                        |
| Dependency audit             | No vulnerabilities reported at the December 1 check. Advisories can change; rerun before submission.                                                                                                                                                                                      |
| Baseline evaluation          | 12 fixed profiles: 11/11 answerable top-three hits; the intentional no-fit case has no direct matches. The evaluator exits nonzero on failed expectations.                                                                                                                                |
| Live comparison              | Same profiles plus six regression/adversarial cases; 11/11 answerable top-three hits. [Individual matches, timings, modes and review notes](evaluation-results.json). Small same-catalog evaluation, not an independent quality study.                                                    |
| Live smoke / embeddings      | [Finder and quiz](live-smoke-results.json), [embedding format](embedding-smoke-results.json); observed November 30. Configured services may still fall back safely.                                                                                                                       |
| Production HTTP matrix       | Five 200-scenario passes: 187/200, then four 200/200. Each clean pass has 38 live responses and two baseline fallbacks among 40 live-configured requests. [Coverage and raw results](stress-testing.md).                                                                                  |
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

### Illustration palette and fit (December 1, 2026, Adam Birhane)

- **Palette:** after the CU theme change, the illustrations' forest green and terracotta clashed with CU Gold/black/grey. The same 35 images were recolored without regenerating (`scripts/recolor-art.py`): gold areas to CU Gold `#CFB87C`, all other colors to brightness-preserving warm greys. Each `<id>-v4.json` records the recolor and its new sha256. Before/after review of six clubs; the wooden garden box reads as olive-grey.
- **Fit:** cards showed grey side bars because the 3:2 images were letterboxed (`object-fit: contain`) in wider frames (about 2.25:1). Art frames now use `aspect-ratio: 3 / 2` with `object-fit: cover` and no button padding (the frame is a `<button>`), so each image fills its frame exactly with nothing cropped. Verified in the browser: frame 279×186, image 279×186.
- **Sharpness:** the detail page shows the art about 1,050 px wide, about 2,100 device pixels on a Retina screen, so 768×512 images were stretched about 2.7× and looked soft. The same images were upscaled 2× to 1536×1024 with Real-ESRGAN (`realesr-animevideov3-x2`, an illustration model) instead of plain resizing; edges stay crisp. All 35 total about 1.25 MB. The image test checks dimensions against each asset’s recorded processing size, or the original 768×512 generation size when no post-processing is recorded.
- **Checks:** 53/53 tests (including the image size/sha256/provenance test), typecheck, build and baseline evaluation pass.

### Follow-up verification

The artwork update passed another 200/200 production scenarios; [individual results](stress-art-update.json) include actual response modes. Browser checks confirmed all 35 art frames use 3:2 proportions at 1280, 768 and 390px. A 320px filter overflow was fixed by allowing toolbar labels to shrink. A local provider fixture also confirmed that the generation script still writes 768×512 assets, so dimension checks now distinguish original generations from recorded 1536×1024 post-processing. The fixture made no real image-generation call.

## Before presenting

Confirm current details with club officers and gather actual teammate usability feedback. See the [assignment checklist](rubric-checklist.md) for access, coding-model and submission gaps. Never commit credentials or actual student conversations.
