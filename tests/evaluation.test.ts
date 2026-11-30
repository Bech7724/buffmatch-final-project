import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import clubs from "../data/clubs.json";

test("baseline evaluation exits unsuccessfully when expected top-three hits regress", async () => {
  const dir = await mkdtemp(join(tmpdir(), "buffmatch-evaluation-"));
  try {
    await mkdir(join(dir, "data"));
    await mkdir(join(dir, "evaluation"));
    await writeFile(join(dir, "data/clubs.json"), JSON.stringify(clubs));
    await writeFile(
      join(dir, "evaluation/profiles.json"),
      JSON.stringify(
        Array.from({ length: 12 }, (_, i) => ({
          id: `failure-${i}`,
          preferences: { interests: [], goals: [] },
          acceptableIds: ["missing-id"],
        })),
      ),
    );
    const result = spawnSync(
      process.execPath,
      [
        resolve("node_modules/tsx/dist/cli.mjs"),
        resolve("scripts/evaluate-baseline.ts"),
      ],
      { cwd: dir, encoding: "utf8" },
    );
    assert.equal(result.status, 1, result.stderr);
    assert.equal(JSON.parse(result.stdout).hitCount, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
