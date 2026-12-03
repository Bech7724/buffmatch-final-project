import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/finder/route";
import catalog from "../organization-data/campus-organizations.json";

test("finder keeps provider requests server-side and accepts only catalog IDs", async () => {
  const previousKey = process.env.CLASS_API_KEY;
  const previousChat = process.env.CLASS_CHAT_BASE_URL;
  const previousEmbed = process.env.CLASS_EMBED_BASE_URL;
  const previousFetch = globalThis.fetch;
  const calls: { url: string; body: any }[] = [];
  process.env.CLASS_API_KEY = "test-only-key";
  process.env.CLASS_CHAT_BASE_URL = "http://localhost:9011/v1";
  process.env.CLASS_EMBED_BASE_URL = "http://localhost:9012";
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = JSON.parse(String(init?.body));
    calls.push({ url, body });
    assert.equal(
      init?.headers && (init.headers as Record<string, string>).Authorization,
      "Bearer test-only-key",
    );
    if (url.endsWith("/v2/embed"))
      return Response.json({
        embeddings: { float: body.texts.map(() => [1, 0]) },
      });
    if (url.endsWith("/chat/completions"))
      return Response.json({
        choices: [
          {
            message: {
              content: JSON.stringify({
                matches: [
                  {
                    club_id: "alpine-club-at-cu",
                    why_it_fits: "Matches your interest in outdoor activities.",
                  },
                ],
                follow_up: null,
              }),
            },
          },
        ],
      });
    throw new Error("Unexpected provider call");
  }) as typeof fetch;
  try {
    const response = await POST(
      new Request("http://localhost/api/finder", {
        method: "POST",
        body: JSON.stringify({
          message: "I want to go hiking",
          intent: "quiz",
          preferences: {
            interests: ["Outdoors"],
            goals: ["Explore"],
            activities: ["Outdoor Trips", "Clinics"],
            commitments: ["low", "medium"],
            written: "FICTIONAL_WRITTEN_MARKER",
          },
        }),
      }),
    );
    const data = await response.json();
    assert.equal(data.mode, "live");
    assert.equal(data.matches.length, 5);
    assert.equal(data.matches[0].id, "alpine-club-at-cu");
    assert.equal(data.matches[0].kind, "match");
    assert.ok(
      data.matches
        .slice(1)
        .every((match: { kind: string }) => match.kind !== "match"),
    );
    assert.equal(
      calls.filter((call) => call.body.input_type === "document").length,
      Math.ceil(catalog.length / 64),
    );
    assert.equal(
      calls.filter((call) => call.body.input_type === "query").length,
      1,
    );
    assert.equal(
      calls.filter((call) => call.url.includes("/chat/completions")).length,
      1,
    );
    assert.ok(calls.every((call) => !call.url.includes(":9000")));
    assert.ok(
      calls
        .find((call) => call.body.input_type === "query")
        ?.body.texts[0].includes("FICTIONAL_WRITTEN_MARKER"),
    );
    const prompt = calls.find((call) => call.url.includes("/chat/completions"))
      ?.body.messages[0].content;
    assert.match(prompt, /FICTIONAL_WRITTEN_MARKER/);
    assert.match(prompt, /Outdoor Trips, Clinics/);
  } finally {
    globalThis.fetch = previousFetch;
    for (const [key, value] of [
      ["CLASS_API_KEY", previousKey],
      ["CLASS_CHAT_BASE_URL", previousChat],
      ["CLASS_EMBED_BASE_URL", previousEmbed],
    ] as const) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("finder rejects malformed JSON bodies and null payloads", async () => {
  const malformed = await POST(
    new Request("http://localhost/api/finder", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{bad",
    }),
  );
  assert.equal(malformed.status, 400);
  const nullPayload = await POST(
    new Request("http://localhost/api/finder", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "null",
    }),
  );
  assert.equal(nullPayload.status, 400);
});

test("finder rejects empty requests and keeps browsing available without credentials", async () => {
  const bad = await POST(
    new Request("http://localhost/api/finder", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "" }),
    }),
  );
  assert.equal(bad.status, 400);
  const previous = process.env.CLASS_API_KEY;
  process.env.CLASS_API_KEY = "";
  try {
    const response = await POST(
      new Request("http://localhost/api/finder", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: "hiking", history: [] }),
      }),
    );
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.mode, "baseline");
    assert.equal(Array.isArray(data.matches), true);
    assert.equal(data.matches.length, 5);
  } finally {
    if (previous === undefined) delete process.env.CLASS_API_KEY;
    else process.env.CLASS_API_KEY = previous;
  }
});

test("offline quiz keeps each selected interest ahead of labeled alternatives", async () => {
  const old = [process.env.CLASS_API_KEY, process.env.CLASS_CHAT_API_KEY];
  delete process.env.CLASS_API_KEY;
  delete process.env.CLASS_CHAT_API_KEY;
  try {
    const response = await POST(
      new Request("http://localhost/api/finder", {
        method: "POST",
        body: JSON.stringify({
          message: "Recommend clubs based on my quiz answers.",
          intent: "quiz",
          preferences: {
            interests: ["Ceramics", "Climbing"],
            goals: ["Create", "Connect"],
          },
        }),
      }),
    );
    const data = await response.json();
    const direct = data.matches.filter(
      (match: { kind: string }) => match.kind === "match",
    );
    assert.equal(data.mode, "baseline");
    assert.ok(
      direct.some(
        (match: { id: string }) => match.id === "cu-ceramics-club",
      ),
    );
    assert.ok(
      direct.some((match: { id: string }) =>
        ["alpine-club-at-cu", "cu-climbing-team"].includes(match.id),
      ),
    );
    assert.ok(
      data.matches
        .slice(direct.length)
        .every((match: { kind: string }) => match.kind !== "match"),
    );
  } finally {
    for (const [i, key] of ["CLASS_API_KEY", "CLASS_CHAT_API_KEY"].entries()) {
      if (old[i] === undefined) delete process.env[key];
      else process.env[key] = old[i];
    }
  }
});

test("no exact Finder fit still returns five catalog alternatives", async () => {
  const previous = process.env.CLASS_API_KEY;
  process.env.CLASS_API_KEY = "";
  try {
    const response = await POST(
      new Request("http://localhost/api/finder", {
        method: "POST",
        body: JSON.stringify({ message: "zzzzquantumflorbing" }),
      }),
    );
    const data = await response.json();
    assert.equal(data.matches.length, 5);
    assert.ok(
      data.matches.every((x: { kind: string }) => x.kind === "explore"),
    );
  } finally {
    if (previous === undefined) delete process.env.CLASS_API_KEY;
    else process.env.CLASS_API_KEY = previous;
  }
});

test("finder prompt labels the shortlist as candidates and keeps saved preferences as background", async () => {
  const saved = {
    key: process.env.CLASS_API_KEY,
    chat: process.env.CLASS_CHAT_BASE_URL,
    embed: process.env.CLASS_EMBED_BASE_URL,
    fetch: globalThis.fetch,
  };
  let chatBody: any;
  process.env.CLASS_API_KEY = "test-only-key";
  process.env.CLASS_CHAT_BASE_URL = "http://localhost:9011/v1";
  process.env.CLASS_EMBED_BASE_URL = "http://localhost:9012";
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body));
    if (String(input).endsWith("/v2/embed"))
      return Response.json({
        embeddings: { float: body.texts.map(() => [1, 0]) },
      });
    chatBody = body;
    return Response.json({
      choices: [
        {
          message: {
            content: '{"matches":[],"follow_up":"Could you tell me more?"}',
          },
        },
      ],
    });
  }) as typeof fetch;
  try {
    await POST(
      new Request("http://localhost/api/finder", {
        method: "POST",
        body: JSON.stringify({
          message: "anything more casual?",
          history: [{ role: "user", content: "I like hiking" }],
          preferences: { interests: ["Gaming"], goals: ["Connect"] },
        }),
      }),
    );
    const system = chatBody.messages[0].content as string;
    const user = chatBody.messages.at(-1).content as string;
    assert.match(system, /CANDIDATES/);
    assert.match(
      system,
      /larger catalog of \d+ source-checked clubs and campus opportunities/,
    );
    assert.match(system, /audience/);
    assert.match(system, /background only/);
    assert.doesNotMatch(user, /Gaming/);
    assert.equal(chatBody.chat_template_kwargs?.enable_thinking, false);
  } finally {
    globalThis.fetch = saved.fetch;
    for (const [k, v] of [
      ["CLASS_API_KEY", saved.key],
      ["CLASS_CHAT_BASE_URL", saved.chat],
      ["CLASS_EMBED_BASE_URL", saved.embed],
    ] as const) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test("offline Finder honors negative clauses and hidden clubs before filling to five", async () => {
  const old = [process.env.CLASS_API_KEY, process.env.CLASS_CHAT_API_KEY];
  delete process.env.CLASS_API_KEY;
  delete process.env.CLASS_CHAT_API_KEY;
  try {
    const response = await POST(
      new Request("http://localhost/api/finder", {
        method: "POST",
        body: JSON.stringify({
          message:
            "I want rock climbing. Do not suggest badminton or religious clubs.",
          preferences: { excludedIds: ["cu-farm-garden-club"] },
        }),
      }),
    );
    const data = await response.json();
    assert.equal(data.mode, "baseline");
    assert.equal(data.matches.length, 5);
    assert.ok(
      ["alpine-club-at-cu", "cu-climbing-team"].includes(data.matches[0].id),
    );
    assert.ok(
      !data.matches.some((m: { id: string }) =>
        [
          "badminton-club",
          "cu-boulder-hillel",
          "4-13-club",
          "cu-farm-garden-club",
        ].includes(m.id),
      ),
    );
  } finally {
    for (const [i, key] of ["CLASS_API_KEY", "CLASS_CHAT_API_KEY"].entries()) {
      if (old[i] === undefined) delete process.env[key];
      else process.env[key] = old[i];
    }
  }
});
