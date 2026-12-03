import test from "node:test";
import assert from "node:assert/strict";
import { matchesRelatedSearch } from "../application-logic/search-terms";

test("option search matches synonyms and incomplete known terms", () => {
  assert.equal(matchesRelatedSearch("Ceramics", "pottery"), true);
  assert.equal(matchesRelatedSearch("Ceramics", "potte"), true);
  assert.equal(matchesRelatedSearch("Ceramics", "ceram"), true);
  assert.equal(matchesRelatedSearch("Ceramics", "hiking"), false);
});
