import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/finder/route";
import clubs from "../organization-data/campus-organizations.json";

const send = (payload: unknown) =>
  POST(
    new Request("http://localhost/api/finder", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  );
test("provider failures retry invalid content and retain five usable baseline clubs", async () => {
  const previousFetch = globalThis.fetch;
  const keys = ["CLASS_API_KEY", "CLASS_CHAT_API_KEY", "CLASS_EMBED_API_KEY"];
  const saved = keys.map((key) => process.env[key]);
  keys.forEach((key) => (process.env[key] = "test-only"));
  try {
    for (const fault of [
      401,
      429,
      500,
      "empty",
      "malformed",
      "unknown",
    ] as const) {
      let calls = 0;
      globalThis.fetch = (async (input: RequestInfo | URL) => {
        if (String(input).endsWith("/v2/embed"))
          throw new Error("Mock embedding outage");
        calls++;
        if (typeof fault === "number")
          return Response.json({ error: "mock" }, { status: fault });
        const content =
          fault === "empty"
            ? ""
            : fault === "malformed"
              ? "{bad"
              : JSON.stringify({
                  matches: [
                    { club_id: "fabricated-999", why_it_fits: "Invented" },
                  ],
                  follow_up: null,
                });
        return Response.json({ choices: [{ message: { content } }] });
      }) as typeof fetch;
      const response = await send({
        message:
          "I like climbing. Do not suggest badminton or religious clubs.",
      });
      const data = await response.json();
      assert.equal(response.status, 200);
      assert.equal(data.mode, "baseline");
      assert.equal(data.matches.length, 5);
      assert.equal(
        new Set(data.matches.map((m: { id: string }) => m.id)).size,
        5,
      );
      assert.ok(
        data.matches.every(
          (m: { id: string }) =>
            clubs.some((c) => c.id === m.id && !/Religion/.test(c.category)) &&
            m.id !== "badminton-club",
        ),
      );
      assert.equal(calls, typeof fault === "number" ? 1 : 2);
    }
  } finally {
    globalThis.fetch = previousFetch;
    keys.forEach((key, i) => {
      if (saved[i] === undefined) delete process.env[key];
      else process.env[key] = saved[i];
    });
  }
});

test("live responses cannot reintroduce excluded IDs or unsupported schedules and prices", async () => {
  const previousFetch = globalThis.fetch,
    previousKey = process.env.CLASS_CHAT_API_KEY;
  process.env.CLASS_CHAT_API_KEY = "test-only";
  let returned = "badminton-club";
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    if (String(input).endsWith("/v2/embed"))
      throw new Error("Mock embedding outage");
    return Response.json({
      choices: [
        {
          message: {
            content: JSON.stringify({
              matches: [
                {
                  club_id: returned,
                  why_it_fits:
                    "Meets Tuesday at 5pm in Room 200 and costs $25.",
                },
              ],
              follow_up: null,
            }),
          },
        },
      ],
    });
  }) as typeof fetch;
  try {
    const excluded = await (
      await send({ message: "I like climbing. No badminton." })
    ).json();
    assert.equal(excluded.mode, "baseline");
    assert.ok(
      excluded.matches.every((m: { id: string }) => m.id !== "badminton-club"),
    );
    returned = "alpine-club-at-cu";
    const grounded = await (await send({ message: "I like climbing." })).json();
    assert.equal(grounded.mode, "live");
    assert.equal(grounded.matches[0].id, returned);
    assert.doesNotMatch(
      grounded.matches[0].whyItFits,
      /Tuesday|5pm|Room 200|\$25/,
    );
    assert.ok(
      grounded.matches[0].whyItFits.includes(
        clubs.find((c) => c.id === returned)!.description,
      ),
    );
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey === undefined) delete process.env.CLASS_CHAT_API_KEY;
    else process.env.CLASS_CHAT_API_KEY = previousKey;
  }
});

test("all-hidden catalog returns an honest empty result rather than overriding exclusions", async () => {
  const data = await (
    await send({
      message: "Recommend something",
      preferences: { excludedIds: clubs.map((c) => c.id) },
    })
  ).json();
  assert.deepEqual(data.matches, []);
  assert.match(data.message, /exclusions.*hide every club/);
});
