import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import clubs from "../organization-data/campus-organizations.json";

test("baseline evaluation exits unsuccessfully when expected top-three hits regress", async () => {
  const dir = await mkdtemp(join(tmpdir(), "buffmatch-evaluation-"));
  try {
    await mkdir(join(dir, "organization-data"));
    await mkdir(join(dir, "validation"));
    await writeFile(join(dir, "organization-data/campus-organizations.json"), JSON.stringify(clubs));
    await writeFile(
      join(dir, "validation/student-profiles.json"),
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
        resolve("validation/evaluate-baseline.ts"),
      ],
      { cwd: dir, encoding: "utf8" },
    );
    assert.equal(result.status, 1, result.stderr);
    assert.equal(JSON.parse(result.stdout).hitCount, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
