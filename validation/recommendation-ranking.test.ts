import test from "node:test";
import assert from "node:assert/strict";
import {
  rankClubs,
  recommendClubs,
  completeRecommendations,
  type Club,
} from "../application-logic/recommendation-ranking";

const club = (
  id: string,
  interests: string[],
  goals: string[] = [],
  activity: string[] = [],
  commitment: string | null = null,
): Club => ({
  id,
  name: id,
  description: "A student organization.",
  category: "Community",
  interestTags: interests,
  goalTags: goals,
  activityTags: activity,
  commitmentLevel: commitment,
  officialUrl: "https://www.colorado.edu/test",
  sourceUrl: "https://www.colorado.edu/test",
  lastVerifiedAt: "2026-11-29",
  isVerified: true,
  meetingDetails: null,
  contactEmail: null,
});

test("ranking ignores duplicate selections and never assumes unknown commitment", () => {
  const match = rankClubs([club("a", ["music"])], {
    interests: ["music", "music"],
    goals: [],
    activity: null,
    commitment: "low",
  });
  assert.equal(match[0].score, 3);
  assert.equal(match.length, 1);
});

test("ranking returns no invented matches for unrelated preferences", () => {
  assert.deepEqual(
    rankClubs([club("a", ["music"])], {
      interests: ["badminton"],
      goals: [],
      activity: null,
      commitment: null,
    }),
    [],
  );
});

test("ranking does not replace selected interests with goal-only clubs", () => {
  const result = rankClubs(
    [club("outdoor", ["outdoors"]), club("other", ["music"], ["make friends"])],
    {
      interests: ["outdoors"],
      goals: ["make friends"],
      activity: null,
      commitment: null,
    },
  );
  assert.deepEqual(
    result.map((match) => match.club.id),
    ["outdoor"],
  );
});

test("ranking explanation names a catalog-backed goal without awkward grammar", () => {
  const result = rankClubs([club("a", ["music"], ["Connect"])], {
    interests: ["music"],
    goals: ["Connect"],
    activity: null,
    commitment: null,
  });
  assert.match(result[0].reason, /goal: Connect/);
  assert.doesNotMatch(result[0].reason, /goal to Connect/);
});

test("ranking rewards supported interests and goals, returns up to five, and breaks ties stably", () => {
  const result = rankClubs(
    [
      club("z", ["music"]),
      club("a", ["music"], ["make friends"]),
      club("b", ["music"]),
      club("irrelevant", ["sports"]),
      club("extra", ["music"]),
    ],
    {
      interests: ["music"],
      goals: ["make friends"],
      activity: null,
      commitment: null,
    },
  );
  assert.deepEqual(
    result.map((match) => match.club.id),
    ["a", "b", "extra", "z"],
  );
  assert.deepEqual(
    result.map((match) => match.score),
    [5, 3, 3, 3],
  );
  assert.match(result[0].reason, /music/);
});

test("ranking represents each selected interest and treats specific related tags as matches", () => {
  const result = rankClubs(
    [
      club("ceramics", ["Ceramics"], ["Create"]),
      club("climbing-team", ["Sports", "Rock Climbing"], ["Build Skills"]),
      club("other-ceramics", ["Ceramics"], ["Create", "Connect"]),
    ],
    {
      interests: ["Ceramics", "Climbing"],
      goals: ["Create", "Connect"],
    },
  );
  assert.equal(result[0].club.id, "other-ceramics");
  assert.equal(result[1].club.id, "climbing-team");
  assert.match(result[1].reason, /interest in Climbing/);
});

test("five suggestions keep direct matches first and label alternatives honestly", () => {
  const clubs = [
    club("direct", ["music"]),
    club("related", ["music-production"]),
    ...["a", "b", "c", "d"].map((id) => club(id, ["sports"])),
  ];
  const result = recommendClubs(clubs, {
    interests: ["music"],
    goals: [],
    activities: [],
    commitments: [],
  });
  assert.equal(result.length, 5);
  assert.equal(new Set(result.map((x) => x.club.id)).size, 5);
  assert.equal(result[0].club.id, "direct");
  assert.equal(result[0].kind, "match");
  assert.ok(result.slice(1).every((x) => x.kind !== "match"));
  const unrelated = recommendClubs(clubs, {
    interests: ["no-such-interest"],
    goals: [],
  });
  assert.equal(unrelated.length, 5);
  assert.ok(unrelated.every((x) => x.kind === "explore"));
  assert.equal(recommendClubs([], { interests: [], goals: [] }).length, 0);
  const soccer = {
    ...club("soccer-team", ["Sports"]),
    name: "Soccer Team",
    category: "Sport Clubs",
  };
  const rowing = { ...club("rowing", ["Sports"]), category: "Sport Clubs" };
  const pickup = {
    ...club("pickup-soccer", ["Soccer"]),
    name: "Pickup Soccer",
    category: "Recreation",
  };
  const related = completeRecommendations(
    [soccer, rowing, pickup],
    [{ club: soccer, score: 1, reason: "Soccer" }],
    3,
    { text: "Soccer" },
  );
  assert.equal(
    related[1].club.id,
    pickup.id,
    "same-sport alternatives outrank a generic shared category",
  );
  assert.equal(related[1].kind, "similar");
});
test("multiple activities count once each and unknown commitment never counts", () => {
  const result = rankClubs(
    [club("a", ["music"], [], ["practice", "performance"])],
    {
      interests: ["music"],
      goals: [],
      activities: ["practice", "performance", "practice"],
      commitments: ["low", "high"],
    },
  );
  assert.equal(result[0].score, 5);
});
