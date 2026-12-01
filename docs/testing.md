# Testing and bug log

Latest verification: December 1, 2026. The earlier November 30 evidence is retained below. This is smoke/regression evidence using fictional inputs, not independent user research or a guarantee of future source/provider availability.

## Additional production stress pass

Three passes of 200 named HTTP scenarios completed: initially 187/200, then 200/200 and 200/200 after fixes. See [the scenario breakdown and browser findings](stress-testing.md) and the three sanitized result files for exact coverage. This adds numeric-name, negation-scope, experience/preference, changed-mind, quiz-refinement and mobile-menu fixes.

## Reproduce

```bash
npm ci
npm test
npm run typecheck
npm run build
npm run evaluate:baseline
# Optional: authorized course credentials in ignored .env.local; real requests
npm run test:live
npm run evaluate:live
```

## Current automated evidence

- 53 tests cover catalog validation, ranking/ties, five-result composition, exclusions, preference migration, stored-data recovery, keyword/category/interest filtering, routes, grounding guards, retrieval context/AI/pottery synonyms, image and embedding formats, accessible card output and evaluation failure detection.
- Provider HTTP 401/429/500, malformed/empty responses and unknown IDs produce usable baseline suggestions. Invalid content receives exactly one correction request. Exclusions apply in both success and failure paths. A fabricated Tuesday/5pm/Room 200/$25 explanation for a valid club is replaced with catalog text. Hiding every club returns an honest empty state.
- Dependency audit: 0 reported vulnerabilities after updating the newly merged image tool to sharp 0.35.6. The older 0.34.5 version carried upstream image-library advisories ([libvips](https://github.com/advisories/GHSA-f88m-g3jw-g9cj), [libheif](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c), [librsvg](https://github.com/advisories/GHSA-wq5f-xc86-pv6w)). CI now audits dependencies for high-severity advisories.
- TypeScript and Next.js production build pass. Real `/clubs/[id]` routes support refresh; unknown IDs return 404.
- Baseline: 35 records, 12 fixed profiles, 11/11 answerable top-three hits; the no-fit profile returns no direct matches. The evaluator now exits nonzero if an expected result fails. A synthetic failing fixture confirms this behavior.
- Live comparison: the same 12 profiles plus six regression/adversarial cases. All 11 answerable profiles have an acceptable direct match in the top three; results use known, distinct IDs. Each case shows five permissible clubs, with nonmatches labeled as alternatives. See `evaluation-results.json` for individual timings, matches, misses and fallback modes; this small same-catalog evaluation is not an independent quality study.
- Manual review of returned direct explanations found no unsupported claims after the guard update; the prior environmental-initiative speculation is documented in the artifact review notes. This limited review cannot establish general factual accuracy.
- The optional four-case smoke script separately checks quiz written answers, mixed interests, a follow-up and an unavailable interest. See `live-smoke-results.json`. A live service response may safely fall back; the artifact reports actual mode rather than claiming all requests were live.

## Clean export verification

A source-only ZIP of commit `2a4ff25` was extracted into a fresh directory with no `.env.local`, `node_modules` or build output. `npm ci`, all 49 tests, typecheck, production build, the 12-profile baseline evaluation and the high-severity dependency audit passed there. Later documentation-only handoff notes do not change the tested runtime code. The final archive excludes credentials, build output, superseded PNGs and the duplicate art component.

## Production browser checks

- Quiz: starts blank, supports multiple interests/goals/activities/time choices, searches long lists without dropping selected choices, preserves written answers and choices across quiz Back/Forward. Completion shows five loaded illustrations and labeled alternatives. Explicit written exclusions remove badminton/religious clubs.
- Reset: retaking the quiz and starting a new Finder conversation clear shared preferences, hidden IDs and pending results. Favorites remain independent. My interests includes an editable 500-character written answer and can refresh recommendations.
- Detail: opened a live result; `/clubs/alpine-club-at-cu` URL, source facts/contact paths, unknown member count and personalized reason displayed. Reload preserved the same reason; Copy club link returned a canonical club URL. Browser navigation and browse filters remained usable.
- Discovery: interest filter returned one exact Astronomy club plus four separate alternatives; URL and filter survived reload. Hidden clubs disappeared, remained hidden after reload and could be restored. All 35 illustrations loaded in the catalog.
- Comparison: three clubs displayed side by side; a fourth was rejected with a status message; removal updated the columns and moved focus to the heading. Selection persisted through navigation/refresh.
- Saved: removing the final card showed an empty state and kept focus on the page heading instead of BODY. Navigation focuses the main heading; quiz steps focus the question. Loading/status, current-page/current-step and pressed states are exposed. Secondary count/disclaimer text was darkened.
- Phone (390 px), tablet (768 px) and desktop (1280 px) checks found no document overflow. The comparison table scrolls within its region on a phone. The Finder returns keyboard focus to its input when a response completes. All 35 final v4 images loaded, no browser console errors were observed, the skip link focused main, and an unknown club ID showed the 404 page. Full assistive-technology certification and genuine teammate usability testing remain outside these checks.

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

Adam Birhane documented the November 30 live Finder tests that exposed shortlist wording, saved-choice attribution, short-query/context and hidden-reasoning-output failures. His main-branch fixes and regression tests are preserved. His later 35-image v4 update (main commit 2d68dd0) was also merged, including its pictorial prompt rules, compact WebP format and fallback coverage. Older PNG versions and the duplicate art component were removed; exact prompt provenance is retained. This statement records documented work; it does not allocate all team contributions.

## Limits and handoff

All 35 source URLs and 35 image paths returned HTTP 200 during the audit. This establishes reachable pages/assets, not guaranteed club activity or a complete semantic recheck. Public directory data includes 20 named contact sets, six emails and two registration caveats. No membership totals, current schedules or commitment levels were established. Illustrations are generated representations, not club photographs or official branding.

The factual-risk guard cannot prove all prose is grounded. Team members should review recommendation reasons and confirm current facts with official officers. The rubric checklist tracks instructor repository access, final slides/presentation and individual peer evaluations as separate human deliverables. Never commit credentials or actual student conversations.
