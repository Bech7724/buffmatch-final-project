import { readFile, writeFile, cp, rm, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../", import.meta.url));
if (!process.argv[2])
  throw new Error(
    "Usage: node scripts/sync-hosted-source.mjs /path/to/Sites-checkout",
  );
const target = path.resolve(process.argv[2]);
if (
  target === path.resolve(source) ||
  source.startsWith(target + path.sep) ||
  target.startsWith(path.resolve(source) + path.sep)
) {
  throw new Error("Use a separate Sites checkout, outside this repository.");
}
const manifest = JSON.parse(
  await readFile(path.join(target, ".openai/hosting.json"), "utf8"),
);
if (manifest.project_id !== "appgprj_6b0f2bcc43e481919a4bb4bc694bebb4") {
  throw new Error("Target is not the configured BuffMatch Site.");
}
const configPath = path.join(target, "vite.config.ts");
const config = await readFile(configPath, "utf8");
const knownMain = 'main: "./worker/index.ts"';
const newMain = 'main: "./worker/buffmatch.mjs"';
if (!config.includes(knownMain) && !config.includes(newMain))
  throw new Error("Review the Site's Worker configuration before syncing.");
for (const directory of ["app", "data", "public"]) {
  await rm(path.join(target, directory), { recursive: true, force: true });
  await cp(path.join(source, directory), path.join(target, directory), {
    recursive: true,
  });
}
// Preserve the framework's helper modules in the hosted lib directory.
await cp(path.join(source, "lib"), path.join(target, "lib"), {
  recursive: true,
});
await mkdir(path.join(target, "worker"), { recursive: true });
await cp(
  path.join(source, "hosting/worker.mjs"),
  path.join(target, "worker/buffmatch.mjs"),
);
await writeFile(configPath, config.replace(knownMain, newMain));
console.log(
  "Synced BuffMatch application, catalog, artwork and Worker adapter. Build and publish through Sites next.",
);
