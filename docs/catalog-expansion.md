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

All **38 unique supplied source links** are represented in the [guide index](../data/campus-guides.json) and the app's official-guides list. Outdoor Pursuits was supplied twice and is represented once.

- The supplied non-major music address contains `acdemics` and returned **404**. The app uses the verified [Non-major studies page](https://www.colorado.edu/music/academics/non-major-studies), with `academics`.
- Three destinations published inside BuffConnect did not resolve from the checking environment: `boulderlaunchpad.com`, `cu3d.net` and `www.apoboulder.com`. Their app entries use the official BuffConnect search record instead. This check does not establish a permanent outage.
- A Space Medicine Engineering Slack invite returned **403**. The app uses its university directory record rather than depending on that invitation.
- Four BuffConnect profile addresses contain spaces. Their percent-encoded destinations loaded successfully; the app also retains valid directory search links.
- Leeds' contact page labels two different emails as “Music Industry Club.” The unambiguous `musicindustryclub@colorado.edu` entry is used; `orca@colorado.edu` was not assigned from that ambiguous label. Options, Risk, and Capital Association remains a separate directory record.

The linked Delta Delta Delta university profile timed out initially and returned **200** on recheck. It is not classified as broken. [The audit](catalog-expansion-audit.json) records coverage, source identifiers, dates and unresolved destinations.

## Interface and retrieval changes

Discovery uses 24-item pages with URL-backed type/category/interest/keyword filters. The quiz retains multiple selections, search and groups of 48 options, so the larger choice list does not overwhelm the page. Synonymous editorial tags were combined, and goal tags distinguish creative work from phrases such as “create community.”

Embedding requests use batches of at most 64 with three concurrent batches. A full-catalog cache is shared across exclusions and concurrent cold requests. Negated topics are removed from positive retrieval keywords. Complete names such as Engineers Without Borders stay searchable, and short follow-ups preserve the preceding topic. Explicit exclusions still apply before both direct matches and alternatives. Same-topic name/tag matches also take priority over a shared broad category when choosing browse alternatives; for example, a soccer search surfaces pickup and intramural soccer before unrelated sport teams.

The original 35 individual illustrations remain. **67 shared topic covers** were generated through course 9006, visually reviewed, and labeled as topic illustrations. Two unclear sports covers were regenerated after review. These are representative activity illustrations, not official logos, real photographs or unique images of every organization.

## Verification

The first expanded production matrix passed **2,321/2,327** scenarios. Five misses exposed retrieval ranking/context issues; one expectation assumed the original AI club was the only acceptable AI result. Two corrected full runs each passed **2,327/2,327**, including all 744 exact-name requests, all detail routes and every listing's artwork reference. The latest consistency pass also passed **2,327/2,327** with the strengthened detail-heading check. Its 40 live-configured requests returned **38 live responses and two baseline fallbacks**. See [raw results](stress-catalog-expansion.json) and [testing](testing.md).

A separate check also compared the actual rendered heading against the selected name on all 744 detail routes, excluding the names present elsewhere in the bundled catalog.

The automated suite passed **59 tests**. TypeScript, production build, dependency audit and the 12-profile baseline passed; all 11 answerable profiles retained an acceptable top-three result, and the no-fit profile remained correct. Dance and art profiles now accept additional source-supported options from the expanded catalog. These checks do not replace independent student usability testing or ongoing grounding review.

## Final consistency fixes

The final browser review found that the quiz's internal instruction could surface Quiz Bowl as a related topic, and that one AI explanation inferred a low/flexible time fit from student preferences despite an unknown club commitment. Quiz retrieval now uses selected topics and actual student replies, while the grounding guard rejects unsupported time-fit claims. Regression assertions cover both cases. Server and browser alternative composition both use meaningful request context.

A source-text proofread also repaired damaged phrases about free markets, freedom of the press and a supportive strength-training community. End Overdose and VAW descriptions state the groups' aims rather than claiming proven health outcomes. Law-school class records now explicitly warn that cohort activity and eligibility need confirmation.
