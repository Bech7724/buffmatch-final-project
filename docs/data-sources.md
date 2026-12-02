# Catalog sources and artwork

The December 1, 2026 catalog contains **744 listings**, including every **620 distinct record** in the complete [BuffConnect directory](https://buffconnect.colorado.edu/club_signup?view=all) captured that day. The source returned 623 rows, with three repeated rows. Two different Engineering Connections entries have different official URLs and types, so both remain. Other official university pages add sport clubs, graduate organizations and campus opportunities. This is a dated snapshot, not a live synchronization or a certification that every group is active.

## Facts and limits

Names, directory categories, public contacts and links come from official pages. There are 256 listings with named contacts and 91 with published emails. Member counts, meeting details and commitment levels remain unknown. National membership totals and historical schedules are not converted into current campus facts. A regional fraternity/sorority profile does not establish an active CU undergraduate chapter. Seasonal sports, graduate clubs and residence programs carry appropriate caveats.

Descriptions paraphrase public missions or identify the limited facts available from a university listing. Some directory records publish no mission; those records explicitly say so. Course 9001 assisted summary drafting and a second source-comparison pass; this is not independent human validation of every statement. The original 35 descriptions retain their earlier manual review. Tags and similarity links are editorial discovery metadata, not official requirements.

`isVerified` means the named listing and available public facts were checked on `lastVerifiedAt`. It does not establish present registration, contact responsiveness, eligibility or availability. Individual sources and additional official links remain in each record. The [coverage audit](../organization-data/source-audit.json) records directory IDs, source URLs, snapshot hash and link issues. The [guide index](../organization-data/university-resources.json) preserves all 38 unique supplied source links, including the corrected music URL.

## Illustrations

The original 35 individual covers use reviewed subjects in `maintenance/illustration-prompts.ts`. New entries use labeled shared topic illustrations from `organization-data/illustration-topics.json`; a topic cover is not a unique or official club image. All are generated through course 9006 using `black-forest-labs/FLUX.2-klein-4B`, converted to WebP and cached. Prompts prohibit lettering and logos. They depict activities and objects, not real members or events. Adjacent JSON records the prompt, model, endpoint, generation date and file hash. Original covers also record their separate recoloring/upscaling to 1536×1024; new covers retain the 768×512 generation size.

Generate missing individual covers with `npm run generate:art -- --all`. This leaves topic-backed entries alone. Generate shared topic covers with `npm run generate:topic-art -- --all` or `--topic=climbing`. Review new images before publishing. Student requests and quiz text are never used as image prompts, and generation does not run in the public app.

Historical image metadata retains the processing script path used at the time. The current palette utility is `maintenance/apply-cu-palette.py`; original prompts, dates, model IDs and image hashes are preserved.
