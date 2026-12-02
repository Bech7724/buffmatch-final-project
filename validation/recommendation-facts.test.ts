import test from "node:test";
import assert from "node:assert/strict";
import clubs from "../organization-data/campus-organizations.json";
import { groundedExplanation } from "../application-logic/recommendation-facts";
const alpine = clubs.find((c) => c.id === "alpine-club-at-cu")!;
const prefs = { interests: ["Outdoors"], goals: [] };
test("unsupported schedules, prices and member counts are replaced with catalog facts", () => {
  for (const claim of [
    "Meets Tuesday at 5pm in Room 200.",
    "Dues are $25.",
    "This club has 120 members.",
    "A low-commitment club.",
    "Offers outdoor trips, fitting low/flexible time preferences.",
    "An ideal option for your busy schedule.",
    "Flexible time commitment for students.",
    "Meets Tuesday; check the official listing.",
    "Its broad service scope often includes environmental initiatives.",
  ]) {
    const safe = groundedExplanation(alpine, claim, prefs);
    assert.notEqual(safe, claim);
    assert.ok(safe.includes(alpine.description));
  }
});
test("supported descriptions and explicit unknowns remain useful", () => {
  assert.equal(
    groundedExplanation(alpine, alpine.description, prefs),
    alpine.description,
  );
  const caveat =
    "Meeting details are not verified; check the official listing.";
  assert.equal(groundedExplanation(alpine, caveat, prefs), caveat);
});
