# Testing and maintenance

Reviewed December 1, 2026. The current catalog has 744 source-backed listings. Tests use fictional inputs; they establish observed behavior, not independent user satisfaction or perfect factual accuracy.

## Run the checks

```bash
npm ci
npm test
npm run typecheck
npm run build
npm run evaluate:baseline
npm audit --audit-level=high
```

Live checks require authorized course credentials in ignored `.env.local`:

```bash
npm run test:live
npm run evaluate:live
```

See [production HTTP checks](stress-testing.md) for the two-server catalog-wide matrix. Make class-service requests sequentially.

## Current evidence

| Check | Result and scope |
| --- | --- |
| Automated suite | 59 tests covering catalog integrity, ranking, exclusions, five-result composition, storage/migration, navigation, retrieval, grounding, provider failures, images and embeddings. |
| Typecheck / build | Passed. Unknown detail IDs return 404. CI repeats install, audit, tests, typecheck, build and baseline evaluation. |
| Dependency audit | No vulnerabilities reported in the December 1 check; advisories can change. |
| Baseline evaluation | 12 fixed profiles: all 11 answerable profiles have an expected result in the top three; the intentional no-fit case has no direct matches. The evaluator fails on unmet expectations. |
| Production HTTP matrix | 2,327/2,327 scenarios passed on the expanded catalog. [Recorded results](../validation/http-results.json) include actual live/fallback modes. |
| Public deployment | All 744 detail routes and 102 unique illustration URLs returned successfully during the expanded release audit. A hosted Finder request returned five distinct options in live mode and respected exclusions. |
| Browser review | Quiz multi-select/Back/reset, chat reset, save/compare, hide/restore, filters/pagination, detail/share/reload and responsive layouts were exercised. This is not full accessibility certification. |

[Coverage and source limits](catalog-expansion.md) explain the directory snapshot. Source comparison used course-assisted drafting/review and targeted manual review; it was not an independent human validation of every statement. Generated explanation screening is heuristic.

## Significant fixes

| Observed problem | Current behavior |
| --- | --- |
| Retake/new conversation reused options or a late request restored old state | Shared reset clears quiz/chat choices; abort and generation guards reject stale responses. Favorites remain saved. |
| Activity/time sections allowed only one choice | Every quiz section supports multiple choices with validated persisted arrays and legacy migration. |
| Sparse/no-fit searches returned too few results | Return five distinct permissible options when available; label related/exploration options. Never reintroduce excluded entries to reach five. |
| Negations, changed preferences and short follow-ups lost intent | Chronological constraints, protected exact names, topic synonyms and current-message-first retrieval. |
| Quiz scaffolding accidentally matched Quiz Bowl | Only selected topics, written answers and actual refinement replies enter quiz topic retrieval/composition. A real Quiz Bowl request remains searchable. |
| “Not climbing” still allowed CU Climbing Team as an alternative | Match the topic across “Climbing,” “Rock Climbing” and climber wording; apply the exclusion to matches and alternatives while allowing later preference changes. |
| AI claimed an unpublished schedule, price, membership count or time fit | Replace risky unsupported explanations with catalog-backed text, including low/flexible time-fit claims when commitment is unknown. |
| Shortlist described as the whole catalog; chat quoted untyped quiz answers | Prompts distinguish up to eight retrieved records from the catalog and separate background preferences from chat messages. |
| Provider responses were empty, malformed or had invalid IDs | Bounded validation/retry, valid-ID checks and labeled baseline fallback. Valid matches can include a short refinement question. |
| Details/filters lost state on refresh; focus disappeared | URL-backed navigation, session match context, stable controls and heading/focus handling. |
| Large catalog or phone filters overflowed | Bounded pagination, searchable multi-selects, batched embeddings and responsive shrinking/wrapping. |
| Source paraphrases overstated outcomes or lost words during cleanup | Corrected against source text; cohort entries retain eligibility/activity caveats. Unknown facts remain unknown. |

Illustrations retain adjacent prompt/model/hash provenance. Original covers record their CU palette processing and upscaling; shared topic covers retain generation dimensions. Tests decode actual dimensions and hashes rather than assuming every asset was processed alike.

## Final handoff

Use the [source export procedure](group-handoff.md) for the latest merged main. Extract without credentials or build folders and rerun the checks. An older archive's test result does not certify a newer export. Submission, rehearsal and remaining team confirmations are tracked in the [team handoff](group-handoff.md).
