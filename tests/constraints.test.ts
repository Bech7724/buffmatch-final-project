import test from "node:test";
import assert from "node:assert/strict";
import clubs from "../data/clubs.json";
import { eligibleClubs, excludedClubIds } from "../lib/constraints";
import { completeRecommendations, recommendClubs } from "../lib/ranking";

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
      /Development|Ceramics/.test(c.name),
    ),
    false,
  );
});
