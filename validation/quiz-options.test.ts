import test from "node:test";
import assert from "node:assert/strict";
import { availableActivities, hasCommitmentData } from "../application-logic/quiz-options";
import type { Club } from "../application-logic/recommendation-ranking";
const base = {
  id: "a",
  name: "A",
  description: "A club.",
  category: "Club",
  interestTags: [],
  goalTags: [],
  officialUrl: "https://www.colorado.edu",
  sourceUrl: "https://www.colorado.edu",
  lastVerifiedAt: "2026-11-29",
  isVerified: true,
  meetingDetails: null,
  contactEmail: null,
};
test("quiz offers only supported activity tags and hides unknown commitment choices", () => {
  const clubs = [
    {
      ...base,
      activityTags: ["Outdoor Trips", "Clinics"],
      commitmentLevel: null,
    },
    { ...base, id: "b", activityTags: ["Clinics"], commitmentLevel: null },
  ] as Club[];
  assert.deepEqual(availableActivities(clubs), ["Clinics", "Outdoor Trips"]);
  assert.equal(hasCommitmentData(clubs), false);
});
