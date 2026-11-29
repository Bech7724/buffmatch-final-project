# BuffMatch club data provenance

Verified on **November 29, 2026** against CU Boulder’s publicly accessible BuffConnect **Recognized Student Organization (RSO)** directory.[1] The CU Boulder Center for Student Involvement describes BuffConnect as its evolving organization directory.[21] A listing establishes a current public listing, **not** that a club is meeting on a particular date or will remain active next term.

## Method

- Opened the public RSO directory and individually opened each of the 20 filtered search URLs below without signing in. Each search returned exactly one matching organization with the exact listed name, RSO classification, category, and visible Mission text. All descriptions in `data/clubs.json` are short **paraphrases of that Mission**, not independent claims about ongoing schedules.
- `officialUrl` and `sourceUrl` deliberately point to the **public filtered BuffConnect listing**, where the name, category, and Mission can be viewed. The directory’s profile links redirect anonymous visitors to sign-in, so they are not used as public official URLs. The Mission may be collapsed; expand its button to read it.
- `category` copies the directory’s RSO category. `interestTags`, `goalTags`, and `activityTags` are **editorial discovery labels**, not asserted as official CU Boulder tags. Likewise, the prose is a human-readable paraphrase, not a verbatim mission statement. The stable `id` is locally generated from the exact name.
- `commitmentLevel` and `meetingDetails` are `null` for all records: no current semester-specific schedules or commitments were independently established. `contactEmail` is populated only when an address was explicitly printed in that organization’s Mission; otherwise it is `null`. Mission text can contain old term references, so no meeting claim is imported from such references.
- `isVerified: true` means an exact-named RSO listing and a substantive Mission were read from the official public directory **on the verification date**. It does not certify club activity, membership eligibility, events, or contact responsiveness. Recheck the source URL before displaying time-sensitive information.

## Per-organization source links

| Ref | Exact BuffConnect name | Category | Public evidence |
| --- | --- | --- | --- |
| [1] | CU Ceramics Club | Art, Music & Production | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Ceramics%20Club) |
| [2] | Boulder Venture Club | Business | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Boulder%20Venture%20Club) |
| [3] | Circle K International | Community Service & Engagement | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Circle%20K%20International) |
| [4] | African Student Association | Cultural & International | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=African%20Student%20Association) |
| [5] | CU Boulder Swing Dance | Dance & Performance | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Boulder%20Swing%20Dance) |
| [6] | AI Development Club | Engineering & Technology | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=AI%20Development%20Club) |
| [7] | CU Farm & Garden Club | Environmental & Design | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Farm%20%26%20Garden%20Club) |
| [8] | CU Board Game Club | Gaming (Video, Cards, Tabletop, etc) | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Board%20Game%20Club) |
| [9] | CU Model United Nations | Government & Politics | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Model%20United%20Nations) |
| [10] | Aerospace Graduate Student Organization | Graduate & Professional Studies | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Aerospace%20Graduate%20Student%20Organization) |
| [11] | Amuse Creative Writing Club | Humanities, Writing and Publications | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Amuse%20Creative%20Writing%20Club) |
| [12] | CU Mock Trial | Law & Law School | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Mock%20Trial) |
| [13] | Alpine Club at CU | Recreation, Fitness, & Wellness | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Alpine%20Club%20at%20CU) |
| [14] | CU Boulder Hillel | Religion & Spirituality | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Boulder%20Hillel) |
| [15] | CU Astronomy Club | Science & Mathematics | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Astronomy%20Club) |
| [16] | Best Buddies | Social Community | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Best%20Buddies) |
| [17] | Buffs for Reproductive Rights | Social Justice & Activism | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Buffs%20for%20Reproductive%20Rights) |
| [18] | Crochet and Conversation | Special Interests and Hobbies | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Crochet%20and%20Conversation) |
| [19] | American Sign Language Club | Cultural & International | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=American%20Sign%20Language%20Club) |
| [20] | Badminton Club | Recreation, Fitness, & Wellness | [Filtered RSO listing](https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Badminton%20Club) |

## Sources

[1] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Ceramics%20Club
[2] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Boulder%20Venture%20Club
[3] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Circle%20K%20International
[4] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=African%20Student%20Association
[5] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Boulder%20Swing%20Dance
[6] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=AI%20Development%20Club
[7] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Farm%20%26%20Garden%20Club
[8] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Board%20Game%20Club
[9] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Model%20United%20Nations
[10] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Aerospace%20Graduate%20Student%20Organization
[11] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Amuse%20Creative%20Writing%20Club
[12] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Mock%20Trial
[13] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Alpine%20Club%20at%20CU
[14] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Boulder%20Hillel
[15] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=CU%20Astronomy%20Club
[16] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Best%20Buddies
[17] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Buffs%20for%20Reproductive%20Rights
[18] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Crochet%20and%20Conversation
[19] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=American%20Sign%20Language%20Club
[20] https://buffconnect.colorado.edu/club_signup?group_type=25437&search=Badminton%20Club
[21] https://www.colorado.edu/involvement/directory — Organization Directory | CU Boulder Center for Student Involvement
