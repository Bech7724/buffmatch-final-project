import test from "node:test";
import assert from "node:assert/strict";
import { validateCatalog } from "../application-logic/organization-catalog";
import type { Club } from "../application-logic/recommendation-ranking";

const valid: Club = {
  id: "climbing-club",
  name: "Climbing Club",
  description: "A group for climbers.",
  category: "Outdoors",
  interestTags: ["outdoors"],
  goalTags: ["stay active"],
  activityTags: ["structured"],
  commitmentLevel: null,
  officialUrl: "https://www.colorado.edu/clubs/climbing",
  sourceUrl: "https://www.colorado.edu/clubs/climbing",
  lastVerifiedAt: "2026-11-29",
  isVerified: true,
  meetingDetails: null,
  contactEmail: null,
};

test("catalog accepts unique source-backed club records", () => {
  assert.deepEqual(validateCatalog([valid]), [valid]);
});

test("catalog rejects malformed tags and missing verified date", () => {
  assert.throws(
    () => validateCatalog([{ ...valid, interestTags: [42] }]),
    /tag/i,
  );
  assert.throws(
    () => validateCatalog([{ ...valid, lastVerifiedAt: "yesterday" }]),
    /date/i,
  );
});

test("catalog rejects duplicate IDs, non-HTTPS links, and unverified entries", () => {
  assert.throws(() => validateCatalog([valid, valid]), /duplicate/i);
  assert.throws(
    () => validateCatalog([{ ...valid, officialUrl: "http://example.com" }]),
    /https/i,
  );
  assert.throws(
    () => validateCatalog([{ ...valid, isVerified: false }]),
    /verified/i,
  );
});

test("catalog rejects fabricated or malformed richer details", () => {
  assert.throws(
    () => validateCatalog([{ ...valid, memberCount: -1 }]),
    /member count/,
  );
  assert.throws(
    () => validateCatalog([{ ...valid, contactNames: [3] }]),
    /contact/,
  );
  assert.throws(
    () => validateCatalog([{ ...valid, contactEmail: "invalid" }]),
    /email/,
  );
  assert.throws(
    () =>
      validateCatalog([
        { ...valid, imagePath: "https://untrusted.example/image.png" },
      ]),
    /image/,
  );
});
