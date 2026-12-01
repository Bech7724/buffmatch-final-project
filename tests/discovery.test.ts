import test from "node:test";
import assert from "node:assert/strict";
import { filterClubs } from "../lib/discovery";
import type { Club } from "../lib/ranking";
const c = (name: string, category: string): Club => ({
  id: name,
  name,
  category,
  description: `${name} meets students`,
  interestTags: [],
  goalTags: [],
  activityTags: [],
  commitmentLevel: null,
  officialUrl: "https://www.colorado.edu",
  sourceUrl: "https://www.colorado.edu",
  lastVerifiedAt: "2026-11-29",
  isVerified: true,
  contactEmail: null,
  meetingDetails: null,
});
test("browse search matches name or description case-insensitively and combines category", () => {
  const clubs = [
    c("Hiking Club", "Outdoors"),
    c("Music Club", "Arts"),
    c("Ski Club", "Outdoors"),
  ];
  assert.deepEqual(
    filterClubs(clubs, "CLUB", "Outdoors").map((x) => x.name),
    ["Hiking Club", "Ski Club"],
  );
  assert.deepEqual(
    filterClubs(clubs, "students", "Arts").map((x) => x.name),
    ["Music Club"],
  );
});

test("interest filter combines with category and keyword without widening exact results", () => {
  const art = { ...c("Art Club", "Arts"), interestTags: ["Creativity"] };
  const music = { ...c("Music Club", "Arts"), interestTags: ["Music"] };
  assert.deepEqual(filterClubs([art, music], "club", "Arts", "Creativity"), [
    art,
  ]);
  assert.deepEqual(
    filterClubs([art, music], "no match", "All", "Creativity"),
    [],
  );
});
