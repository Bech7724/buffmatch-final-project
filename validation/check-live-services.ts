import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { POST } from "../app/api/finder/route";

// Fictional student inputs only. Never log provider credentials or raw provider responses.
async function main() {
  if (!process.env.CLASS_CHAT_API_KEY && !process.env.CLASS_API_KEY)
    throw new Error("Configure the course credentials first.");
  const cases = [
    {
      name: "quiz-written-climbing",
      intent: "quiz",
      message:
        "Recommend clubs based on my quiz preferences and written answer.",
      preferences: {
        interests: ["Outdoors"],
        goals: ["Explore"],
        activities: ["Outdoor Trips", "Clinics"],
        commitments: ["low", "medium"],
        written: "I would like to try rock climbing with other students.",
      },
    },
    {
      name: "finder-two-interests",
      message: "I like music and technology. What clubs should I explore?",
    },
    {
      name: "finder-follow-up",
      message: "What about a community service option instead?",
      history: [
        {
          role: "user",
          content: "I like music and technology. What clubs should I explore?",
        },
        {
          role: "assistant",
          content: "We can explore clubs for those interests.",
        },
      ],
    },
    {
      name: "unavailable-interest",
      message:
        "I specifically want an underwater basket weaving club. Do not pretend another activity is the same.",
    },
  ];
  const results = [];
  for (const c of cases) {
    const start = performance.now();
    const response = await POST(
      new Request("http://localhost/api/finder", {
        method: "POST",
        body: JSON.stringify(c),
      }),
    );
    const data = await response.json();
    results.push({
      case: c.name,
      status: response.status,
      elapsedMs: Math.round(performance.now() - start),
      ...data,
    });
    console.log(
      `${c.name}: HTTP ${response.status}, ${data.mode}, ${data.matches?.length} clubs`,
    );
    if (
      response.status !== 200 ||
      data.matches?.length !== 5 ||
      new Set(data.matches.map((x: { id: string }) => x.id)).size !== 5
    )
      throw new Error("Live smoke contract failed");
  }
  const out = process.argv[2] || "validation/live-service-results.json";
  await mkdir(dirname(out), { recursive: true });
  await writeFile(
    out,
    JSON.stringify(
      { observedAt: new Date().toISOString(), syntheticInputs: true, results },
      null,
      2,
    ) + "\n",
  );
}
main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Live smoke failed");
  process.exitCode = 1;
});
