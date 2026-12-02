# Production HTTP checks

The expanded 744-listing catalog passed **2,327/2,327 scenarios**. [Raw results](stress-catalog-expansion.json) record each case and actual live/fallback modes; [coverage and fixes](catalog-expansion.md) explain the expansion. These are HTTP scenarios, not manual student sessions or an independent quality study.

## Reproduce

Start two production servers. The first uses authorized course credentials in ignored `.env.local`; the second explicitly disables chat keys.

```bash
npm ci
npm run build
# Terminal 1: live-configured app
npm start -- --port 3101
# Terminal 2: offline app
CLASS_CHAT_API_KEY='' CLASS_API_KEY='' npm start -- --port 3102
# Terminal 3
LIVE_APP_URL=http://127.0.0.1:3101 BASELINE_APP_URL=http://127.0.0.1:3102 npm run test:stress -- docs/stress-catalog-expansion.json
```

Run requests sequentially to the shared class provider. The script exits nonzero if a scenario fails. Total scenarios scale as `3 × catalog size + 95`.

## Coverage

| Cases | What is checked |
| --- | --- |
| 779 offline Finder | Every catalog name, plus 35 preference/history/malformed-input regressions. |
| 40 live-configured Finder/quiz | 28 chat and 12 quiz requests: fixed profiles, synonyms, exclusions, changed preferences, no-fit requests and unsupported-fact prompts. Actual response modes are recorded; safe fallback is allowed. |
| 744 detail routes | Successful response, correct detail heading, source link and honest missing-member-count text. |
| 744 illustration references | Reachable WebP for every listing; these resolve to 102 unique assets. Separate tests decode dimensions and verify provenance hashes. |
| 20 routes | Main views, quiz steps, filters and invalid/unknown routes. |

Finder checks include distinct known IDs, permissible result counts, nonempty labeled explanations, expected top-three results where applicable, exclusions and honest no-fit handling. All-hidden and fewer-than-five states are checked separately.

## Earlier evidence

The original 35-record prototype has five retained runs: [187/200 before fixes](stress-before.json), then four clean reruns ([first](stress-pass-1.json), [second](stress-pass-2.json), [theme](stress-final.json), [artwork](stress-art-update.json)). They remain dated regression evidence; they do not describe current catalog size. [Browser observations](stress-browser-checks.json) separately record 33 named checks, including controlled local provider/image failures.

These checks cannot establish perfect natural-language understanding, complete semantic grounding, every-device accessibility or continued source/provider availability.
