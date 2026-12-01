# User guide

BuffMatch helps you explore 744 CU Boulder organizations and campus opportunities. It does not enroll you in a club or guarantee membership. You do not need an account.

## Launch

[Open the public BuffMatch app](https://buffmatch-group-a.jaxonrileycombs.chatgpt.site). No installation is needed for the hosted demo. To run the source locally:

Install Node.js 22+ and npm, open a terminal in the project folder, then run:

```bash
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Keep the terminal running; press Ctrl+C to stop. Live AI is optional: copy `.env.example` to `.env.local`, add your authorized course keys and restart the server. [Endpoint configuration](endpoint-findings.md) explains the services. Browsing and baseline discovery work without keys.

## Find and refine clubs

1. Choose **Find my clubs**. Select multiple interests, goals, activities and time preferences. Use the choice-list search for long lists. Choices load in groups of 48; **Show more options** reveals the next group while preserving selections. Back preserves your answers. The final written answer is optional and limited to 500 characters.
2. Review the results. Potential matches appear first. **Related option** uses related discovery tags; **Explore another interest** offers a different direction. These labels are suggestions, not compatibility percentages. The board aims for five distinct clubs, but never restores excluded clubs just to fill space.
3. Open a club for its description, activities, public contacts, source date and official listing. Some officer messaging requires BuffConnect sign-in. Unpublished counts/schedules stay unknown. Confirm current participation details with the club.
4. Use **Save club** to build a shortlist and **Compare** to select up to three clubs. Open **Compare clubs** for the table. Use **Not interested** to hide a club; **Hidden clubs** restores it.

Choose **Explore clubs** to browse with keyword, category, interest and listing-type filters. Browse pages show up to 24 records; **Previous** and **Next** move through every result. A **Program** or **Campus resource** is not a student club. Open **Official campus guides and directories** for all 38 supplied source pages. When fewer than five clubs match, additional suggestions appear separately and may fall outside your filter. Detail links and browse filters survive refresh; a shared club link does not contain your quiz text.

## Finder and resets

Finder accepts requests such as “I enjoy climbing and creative activities.” Follow-up messages can refine the current search. The interface labels live generation and baseline fallback; baseline suggestions do not offer the same free-text interpretation as a working live service.

**My interests** edits existing answers, including the written response. **Retake quiz** starts with blank preferences. **Start a new conversation** clears Finder chat and quiz preferences. Both clear hidden clubs and cancel pending results, while preserving favorites and comparison selections.

Favorites, comparisons and preferences stay in this browser's local storage. They do not sync across devices; clearing site data removes them. Chat remains in memory. An opened recommendation's explanation is kept for the current browser session.

## If something goes wrong

| Symptom                                   | Action                                                                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Live AI is unavailable                    | Continue with the labeled baseline; check your own `.env.local` and course service access, then restart the server.      |
| Fewer than five suggestions               | Restore hidden clubs or relax exclusions. The app only uses eligible catalog records.                                    |
| No saved clubs on another device          | Use the original browser; there is no account or cloud sync.                                                             |
| Missing illustration                      | The labeled placeholder still lets you open the club. Images are AI illustrations, not official photos.                  |
| Source requires sign-in or seems outdated | Use your university login if appropriate and contact current club officers. Directory presence is not proof of activity. |
| Port 3000 is busy                         | Run `npm run dev -- --port 3001` and open localhost:3001.                                                                |
