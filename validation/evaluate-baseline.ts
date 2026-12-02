import { readFile } from "node:fs/promises";
import { validateCatalog } from "../application-logic/organization-catalog";
import { rankClubs, type Preferences } from "../application-logic/recommendation-ranking";

type Profile = {
  id: string;
  preferences: Preferences;
  acceptableIds: string[];
};
async function main() {
  const catalog = validateCatalog(
    JSON.parse(await readFile("organization-data/campus-organizations.json", "utf8")),
  );
  const profiles = JSON.parse(
    await readFile("validation/student-profiles.json", "utf8"),
  ) as Profile[];
  if (profiles.length < 12)
    throw new Error("Expected at least 12 fixed profiles");
  const rows = profiles.map((profile) => {
    const found = rankClubs(catalog, profile.preferences)
      .slice(0, 3)
      .map((match) => match.club.id);
    const hit = profile.acceptableIds.length
      ? found.some((id) => profile.acceptableIds.includes(id))
      : found.length === 0;
    return {
      id: profile.id,
      expected: profile.acceptableIds,
      top3: found,
      hit,
    };
  });
  const answerable = rows.filter((row) => row.expected.length);
  console.log(
    JSON.stringify(
      {
        catalogCount: catalog.length,
        profileCount: rows.length,
        answerableCount: answerable.length,
        hitCount: answerable.filter((row) => row.hit).length,
        noMatchCorrect: rows
          .filter((row) => !row.expected.length)
          .every((row) => row.hit),
        rows,
      },
      null,
      2,
    ),
  );
  if (rows.some((row) => !row.hit)) process.exitCode = 1;
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
