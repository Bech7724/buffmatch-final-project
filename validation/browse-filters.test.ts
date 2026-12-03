import test from "node:test";
import assert from "node:assert/strict";
import { filterClubs, discoveryPage, PAGE_SIZE } from "../application-logic/catalog-browsing";
import type { Club } from "../application-logic/recommendation-ranking";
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

test("listing types stay distinct and pagination never drops or repeats a record", () => {
  const clubs = Array.from({ length: PAGE_SIZE * 2 + 3 }, (_, i) => ({
    ...c(`item-${i}`, "Sports"),
    entryType: i % 2 ? "Program" : "Sport club",
  }));
  assert.ok(
    filterClubs(clubs, "", "All", "All", "Sport club").every(
      (club) => club.entryType === "Sport club",
    ),
  );
  assert.equal(
    filterClubs(clubs, "", "All", "All", "Student organization").length,
    0,
  );
  const pages = [1, 2, 3].flatMap((page) => discoveryPage(clubs, page).records);
  assert.deepEqual(
    pages.map((club) => club.id),
    clubs.map((club) => club.id),
  );
  assert.equal(discoveryPage(clubs, 999).records.length, 3);
  assert.equal(discoveryPage(clubs, -1).page, 1);
  assert.deepEqual(discoveryPage([], 999), { page: 1, pages: 1, records: [] });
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

test("browse search includes clubs described with related vocabulary", () => {
  const ceramics = {
    ...c("CU Ceramics Club", "Arts"),
    description: "Hands-on ceramic making for students",
    interestTags: ["Ceramics"],
  };
  const hiking = c("Hiking Club", "Outdoors");

  assert.deepEqual(filterClubs([ceramics, hiking], "pottery", "All"), [
    ceramics,
  ]);
  assert.deepEqual(filterClubs([ceramics, hiking], "clay", "All"), [
    ceramics,
  ]);
  assert.deepEqual(filterClubs([ceramics, hiking], "potte", "All"), [
    ceramics,
  ]);
  assert.deepEqual(
    filterClubs([ceramics, hiking], "pottery students", "Arts"),
    [ceramics],
  );
  assert.deepEqual(filterClubs([ceramics, hiking], "pottery", "Outdoors"), []);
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
