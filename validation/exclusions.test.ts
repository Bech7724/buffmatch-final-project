import test from "node:test";
import assert from "node:assert/strict";
import clubs from "../organization-data/campus-organizations.json";
import { eligibleClubs, excludedClubIds } from "../application-logic/preference-exclusions";
import { completeRecommendations, recommendClubs } from "../application-logic/recommendation-ranking";

const request =
  "I want outdoor rock climbing. Do not suggest badminton or religious clubs.";
test("explicit exclusions apply to matches and every filler recommendation", () => {
  const alpine = clubs.find((c) => c.id === "alpine-club-at-cu")!;
  const excluded = excludedClubIds(clubs, request);
  assert.ok(excluded.has("badminton-club"));
  for (const club of clubs.filter((c) => /Religion/.test(c.category)))
    assert.ok(excluded.has(club.id));
  const results = completeRecommendations(
    clubs,
    [{ club: alpine, score: 1, reason: "Climbing" }],
    5,
    { text: request },
  );
  assert.equal(results.length, 5);
  assert.equal(results[0].club.id, alpine.id);
  assert.ok(results.every((m) => !excluded.has(m.club.id)));

  const changedTopic =
    "I like climbing and pottery. Avoid badminton.\nI want to learn AI and coding, not climbing.";
  const directAI = clubs.filter((club) => [
    "artificial-intelligence-student-association", "ai-development-club", "ai-club-at-cu-boulder",
  ].includes(club.id)).map((club) => ({ club, score: 1, reason: club.description }));
  const withoutClimbing = completeRecommendations(clubs, directAI, 5, { text: changedTopic });
  assert.equal(withoutClimbing.length, 5);
  assert.ok(withoutClimbing.every(({ club }) => !/climb/i.test([club.name, ...club.interestTags].join(" "))));
  for (const phrase of ["not climbing", "Avoid climbing", "Do not suggest rock climbing"]) {
    const hidden = excludedClubIds(clubs, phrase);
    assert.ok(hidden.has("alpine-club-at-cu"), phrase);
    assert.ok(hidden.has("cu-climbing-team"), phrase);
  }
  assert.ok(!excludedClubIds(clubs, "No climbing. Actually, I want climbing now.").has("cu-climbing-team"));

});

test("uncertainty does not hide clubs and dismissed IDs cannot be reintroduced", () => {
  assert.equal(
    eligibleClubs(clubs, "I am not sure whether I prefer climbing or pottery.")
      .length,
    clubs.length,
  );
  const hidden = clubs.slice(0, clubs.length - 3).map((c) => c.id);
  const results = recommendClubs(clubs, {
    interests: [],
    goals: [],
    excludedIds: hidden,
  });
  assert.equal(results.length, 3);
  assert.ok(results.every((m) => !hidden.includes(m.club.id)));
  assert.equal(
    eligibleClubs(clubs, "no AI or pottery").some((c) =>
      /artificial intelligence|ceramics|pottery/i.test(
        [c.name, ...c.interestTags].join(" "),
      ),
    ),
    false,
  );
});

test("comma and conjunction clauses keep positive requests outside a negation", () => {
  for (const text of [
    "Avoid sports, I want art and pottery.",
    "I don’t want badminton, I want pottery.",
    "No badminton and I want pottery.",
  ]) {
    const excluded = excludedClubIds(clubs, text);
    assert.ok(excluded.has("badminton-club"));
    assert.ok(!excluded.has("cu-ceramics-club"));
  }
  const excluded = excludedClubIds(
    clubs,
    "I am not interested in art, I want climbing.",
  );
  assert.ok(excluded.has("cu-ceramics-club"));
  assert.ok(!excluded.has("alpine-club-at-cu"));
});
test("lack of experience or a preference is not a dislike", () => {
  for (const text of [
    "I don't have any experience with pottery.",
    "No preference, I like climbing.",
    "I have no knowledge of artificial intelligence.",
  ])
    assert.equal(excludedClubIds(clubs, text).size, 0);
});
test("latest explicit preference can revise earlier conversation without unhiding saved dismissals", () => {
  const text = "No badminton.\nActually, I want badminton now.";
  assert.ok(!excludedClubIds(clubs, text).has("badminton-club"));
  assert.ok(
    excludedClubIds(clubs, text, ["badminton-club"]).has("badminton-club"),
  );
  assert.ok(
    excludedClubIds(clubs, "No music, I want art.").has(
      "american-choral-directors-association-cu-boulder-student-chapter",
    ),
  );
});
