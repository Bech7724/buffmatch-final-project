# December 1 catalog expansion

BuffMatch now contains **744 listings**, compared with the original 35-club prototype. The complete public BuffConnect snapshot returned 623 rows, representing **620 distinct directory records** after three duplicate rows were removed. All 620 remain in the app. Official CU pages supplied by the team add other organizations, sport teams and campus opportunities. Similar names were matched across sources to avoid duplicating the same organization.

## What the catalog contains

| Listing type           | Count |
| ---------------------- | ----: |
| Student organization   |   484 |
| Fraternity or sorority |    42 |
| Sport club             |    27 |
| Program                |    47 |
| Campus resource        |    74 |
| Event or competition   |     5 |
| Residence community    |    41 |
| Student government     |    24 |

The default catalog includes all types. A type filter keeps a university department, seasonal activity or graduate program distinct from a joinable student organization. Cards and details show the type. Graduate, residence, seasonal and chapter-profile caveats remain visible. Directory presence does not establish current activity or eligibility.

There are **256 records with named contacts** and **91 with published emails**. No campus member count was established. Records without a public mission say so instead of inventing a purpose. Source URLs, current contacts and registration requirements can change after this snapshot.

## Source and link issues

All **38 unique supplied source links** are represented in the [guide index](../organization-data/university-resources.json) and the app's official-guides list. Outdoor Pursuits was supplied twice and is represented once.

- The supplied non-major music address contains `acdemics` and returned **404**. The app uses the verified [Non-major studies page](https://www.colorado.edu/music/academics/non-major-studies), with `academics`.
- Three destinations published inside BuffConnect did not resolve from the checking environment: `boulderlaunchpad.com`, `cu3d.net` and `www.apoboulder.com`. Their app entries use the official BuffConnect search record instead. This check does not establish a permanent outage.
- A Space Medicine Engineering Slack invite returned **403**. The app uses its university directory record rather than depending on that invitation.
- Four BuffConnect profile addresses contain spaces. Their percent-encoded destinations loaded successfully; the app also retains valid directory search links.
- Leeds' contact page labels two different emails as “Music Industry Club.” The unambiguous `musicindustryclub@colorado.edu` entry is used; `orca@colorado.edu` was not assigned from that ambiguous label. Options, Risk, and Capital Association remains a separate directory record.

[The audit](../organization-data/source-audit.json) records coverage, source identifiers, dates and unresolved destinations.

## Verification

The [catalog audit](../organization-data/source-audit.json) preserves the distinct directory IDs, source URLs and snapshot hash. Automated tests check complete directory coverage and independent name discovery for all 744 listings. The [current production HTTP report](../validation/http-results.json) passed all 2,327 scenarios; [testing](testing.md) describes methods and limits.

The 102 illustrations comprise 35 individual covers and 67 shared topic covers, all labeled as AI art. See [data and image provenance](data-sources.md) for generation details.
