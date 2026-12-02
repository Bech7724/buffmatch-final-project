import test from "node:test";
import assert from "node:assert/strict";
import { readLocation, locationPath, safeReturnPath } from "../application-logic/page-navigation";
test("club detail and filtered discovery survive a URL round trip", () => {
  const browse = readLocation(
    new URL(
      "https://example.com/?view=discover&q=art&category=Art%2C+Music+%26+Production&interest=Creativity",
    ),
  );
  assert.equal(
    readLocation(new URL(locationPath(browse), "https://example.com")).category,
    browse.category,
  );
  const detail = {
    ...browse,
    view: "detail" as const,
    selected: "cu-ceramics-club",
    from: locationPath(browse),
  };
  const restored = readLocation(
    new URL(locationPath(detail), "https://example.com"),
  );
  assert.equal(restored.selected, detail.selected);
  assert.equal(restored.from, locationPath(browse));
  assert.equal(restored.view, "detail");
});
test("detail return links stay inside the app and malformed quiz steps are bounded", () => {
  for (const path of [
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/clubs/x",
  ])
    assert.equal(safeReturnPath(path), "/?view=discover");
  assert.equal(
    readLocation(new URL("https://example.com/?view=quiz&step=999")).step,
    3,
  );
  assert.equal(
    readLocation(new URL("https://example.com/?view=quiz&step=-5")).step,
    0,
  );
});

test("type filters and listing pages survive detail return and reload", () => {
  const state = readLocation(
    new URL(
      "https://example.com/?view=discover&type=Sport+club&page=2&q=soccer",
    ),
  );
  const restored = readLocation(
    new URL(locationPath(state), "https://example.com"),
  );
  assert.equal(restored.entryType, "Sport club");
  assert.equal(restored.page, 2);
  assert.equal(restored.query, "soccer");
  assert.equal(
    readLocation(new URL("https://example.com/?page=Infinity")).page,
    10000,
  );
  assert.equal(readLocation(new URL("https://example.com/?page=oops")).page, 1);
});
