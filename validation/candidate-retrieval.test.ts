import test from "node:test";
import assert from "node:assert/strict";
import {
  validateFinderResponse,
  lexicalCandidates,
  conversationCandidates,
  quizSearchText,
} from "../application-logic/candidate-retrieval";
import type { Club } from "../application-logic/recommendation-ranking";
import catalog from "../organization-data/campus-organizations.json";
const c = (id: string, description: string): Club => ({
  id,
  name: id,
  description,
  category: "Club",
  interestTags: id === "outdoor" ? ["outdoors"] : ["music"],
  goalTags: ["make friends"],
  activityTags: [],
  commitmentLevel: null,
  officialUrl: "https://www.colorado.edu/",
  sourceUrl: "https://www.colorado.edu/",
  lastVerifiedAt: "2026-11-29",
  isVerified: true,
  meetingDetails: null,
  contactEmail: null,
});
const clubs = [
  c("outdoor", "An outdoor club for hikers."),
  c("music", "Students meet people while playing in music ensembles."),
];
test("retrieval finds catalog records without inventing new clubs", () => {
  const quizText = quizSearchText({ interests: ["Climbing", "Ceramics"], goals: [] },
    "Recommend clubs based on my quiz answers and optional written response.");
  assert.equal(quizText, "Climbing\nCeramics");
  assert.ok(!lexicalCandidates(catalog, quizText).some((club) => club.id === "cu-quiz-bowl"));
  assert.ok(quizSearchText({ interests: [], goals: [] }, "I want Quiz Bowl").includes("Quiz Bowl"));

  assert.equal(
    lexicalCandidates(clubs, "I love hiking outdoors")[0]?.id,
    "outdoor",
  );
  assert.deepEqual(
    lexicalCandidates(clubs, "I want to meet people who love the outdoors").map(
      (c) => c.id,
    ),
    ["outdoor"],
  );
});
test("retrieval ignores incidental substrings and maps volunteering to service", () => {
  const accidental = {
    ...c("industry", "An industry association with technical talks."),
    interestTags: ["engineering"],
    goalTags: [],
  };
  const music = {
    ...c("choir", "Students sing together."),
    interestTags: ["music"],
    goalTags: [],
  };
  const service = {
    ...c("service", "Students volunteer in the community."),
    interestTags: ["service"],
    goalTags: ["volunteer"],
  };
  assert.deepEqual(
    lexicalCandidates(
      [accidental, music],
      "I like music and want to try something new",
    ).map((c) => c.id),
    ["choir"],
  );
  const partial = {
    ...accidental,
    id: "department",
    name: "Department Club",
    description: "A club for departments.",
  };
  const art = { ...music, id: "art", name: "Art Club", interestTags: ["arts"] };
  assert.deepEqual(
    lexicalCandidates([partial, art], "I love art").map((c) => c.id),
    ["art"],
  );
  assert.deepEqual(
    lexicalCandidates(
      [accidental, service],
      "I want to meet people through volunteering",
    ).map((c) => c.id),
    ["service"],
  );
});

test("starter prompts prioritize directly tagged catalog clubs over broad categories", () => {
  assert.ok(
    lexicalCandidates(
      catalog,
      "I like music and want to try something new",
      1,
    )[0]?.interestTags.some((tag) => /music/i.test(tag)),
  );
  assert.ok(
    lexicalCandidates(
      catalog,
      "I want to meet people through volunteering",
      1,
    )[0]?.interestTags.some((tag) => /service|volunteer/i.test(tag)),
  );
});

test("response validation rejects fabricated and duplicate IDs", () => {
  assert.throws(
    () =>
      validateFinderResponse(
        '{"matches":[{"club_id":"fake","why_it_fits":"Test"}],"follow_up":null}',
        clubs,
      ),
    /unknown/i,
  );
  assert.throws(
    () =>
      validateFinderResponse(
        '{"matches":[{"club_id":"outdoor","why_it_fits":"A"},{"club_id":"outdoor","why_it_fits":"B"}],"follow_up":null}',
        clubs,
      ),
    /duplicate/i,
  );
  assert.deepEqual(
    validateFinderResponse(
      '{"matches":[{"club_id":"music","why_it_fits":"You like music."}],"follow_up":null}',
      clubs,
    ).matches,
    [{ id: "music", whyItFits: "You like music." }],
  );
});

test("an empty model result requires a meaningful clarification", () => {
  assert.throws(
    () => validateFinderResponse('{"matches":[],"follow_up":null}', clubs),
    /clarification/,
  );
  assert.throws(
    () => validateFinderResponse('{"matches":[],"follow_up":"   "}', clubs),
    /clarification/,
  );
  assert.equal(
    validateFinderResponse(
      '{"matches":[],"follow_up":"What activity interests you?"}',
      clubs,
    ).followUp,
    "What activity interests you?",
  );
});

test("short terms like AI and pottery find their clubs offline", () => {
  assert.ok(
    lexicalCandidates(
      catalog,
      "i am interested in ai",
      1,
    )[0]?.interestTags.includes("Artificial Intelligence"),
  );
  assert.equal(
    lexicalCandidates(catalog, "I like pottery", 1)[0]?.id,
    "cu-ceramics-club",
  );
});
test("current messages outrank previous topics and short follow-ups retain context", () => {
  assert.ok(
    conversationCandidates(
      catalog,
      "i am interested in ai",
      "I want a competitive outdoor club",
      8,
    )[0]?.interestTags.includes("Artificial Intelligence"),
  );
  assert.ok(
    conversationCandidates(
      catalog,
      "anything more casual?",
      "I like hiking and want to meet people yes",
    ).some((c) => c.id === "alpine-club-at-cu"),
  );
});

test("valid recommendations may include a bounded refinement question", () => {
  const parsed = validateFinderResponse(
    '{"matches":[{"club_id":"music","why_it_fits":"You like music."}],"follow_up":"Do you prefer performance or production?"}',
    clubs,
  );
  assert.equal(parsed.matches[0].id, "music");
  assert.equal(parsed.followUp, "Do you prefer performance or production?");
});

test("exact names containing numbers and punctuation remain searchable offline", () => {
  const catalog = [{ ...clubs[0], id: "4-13-club", name: "4:13 Club" }];
  assert.equal(
    lexicalCandidates(catalog, "I want 4:13 Club.")[0]?.id,
    "4-13-club",
  );
});

test("negated topics never outrank the positive request in the expanded catalog", () => {
  const found = lexicalCandidates(
    catalog,
    "I am not interested in art, I want climbing.",
    3,
  );
  assert.ok(found.some((club) => club.id === "alpine-club-at-cu"));
  assert.ok(
    found.every((club) =>
      /climb/i.test(
        [club.name, club.description, ...club.interestTags].join(" "),
      ),
    ),
  );
  const followUp = conversationCandidates(
    catalog,
    "Anything more casual?",
    "I want climbing.",
    3,
  );
  assert.ok(
    followUp.every((club) =>
      /climb/i.test(
        [club.name, club.description, ...club.interestTags].join(" "),
      ),
    ),
  );
});
