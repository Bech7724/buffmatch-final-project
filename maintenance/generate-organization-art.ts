import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { validateCatalog } from "../application-logic/organization-catalog";
import { decodeGeneratedPng } from "../application-logic/artwork-processing";
import { artPrompt, IMAGE_SIZE, PROMPT_VERSION } from "./illustration-prompts";

// Course 9006 only; public subjects, never student text. --all resumes; --club explicitly regenerates one.
async function main() {
  const all = process.argv.includes("--all");
  const id = process.argv.find((arg) => arg.startsWith("--club="))?.slice(7);
  if (!all && (!id || !/^[a-z0-9-]+$/.test(id)))
    throw new Error(
      "Usage: npm run generate:art -- --all OR --club=verified-club-id",
    );
  const catalogPath = path.join(process.cwd(), "organization-data", "campus-organizations.json");
  const load = async () =>
    validateCatalog(JSON.parse(await readFile(catalogPath, "utf8")));
  const clubs = (await load()).filter(
    (club) => !club.imageTopic && (all || club.id === id),
  );
  if (!clubs.length) throw new Error("Unknown verified club ID");
  const key = process.env.CLASS_IMAGE_API_KEY || process.env.CLASS_API_KEY;
  const base = process.env.CLASS_IMAGE_BASE_URL || "http://dobolyi.com:9006/v1";
  const model = "black-forest-labs/FLUX.2-klein-4B";
  const outDir = path.join(process.cwd(), "public", "art");
  await mkdir(outDir, { recursive: true });
  let failures = 0;
  for (const club of clubs) {
    const filename = `${club.id}-${PROMPT_VERSION}.webp`,
      file = path.join(outDir, filename);
    let cached = false;
    try {
      await access(file);
      cached = true;
    } catch {
      /* Generate missing art. */
    }
    try {
      if (!all || !cached) {
        if (!key)
          throw new Error(
            "Configure CLASS_IMAGE_API_KEY in gitignored .env.local",
          );
        const prompt = artPrompt(club);
        const response = await fetch(
          `${base.replace(/\/$/, "")}/images/generations`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${key}`,
            },
            body: JSON.stringify({
              model,
              prompt,
              n: 1,
              size: IMAGE_SIZE,
              response_format: "b64_json",
            }),
            signal: AbortSignal.timeout(120000),
          },
        );
        if (!response.ok)
          throw new Error(`Image provider HTTP ${response.status}`);
        const bytes = await sharp(decodeGeneratedPng(await response.json()))
          .webp({ quality: 85 })
          .toBuffer();
        await writeFile(file, bytes);
        await writeFile(
          path.join(outDir, `${club.id}-${PROMPT_VERSION}.json`),
          JSON.stringify(
            {
              clubId: club.id,
              model,
              endpoint: `${base.replace(/\/$/, "")}/images/generations`,
              promptVersion: PROMPT_VERSION,
              prompt,
              generatedAt: new Date().toISOString(),
              sha256: createHash("sha256").update(bytes).digest("hex"),
            },
            null,
            2,
          ) + "\n",
        );
        console.log(`Generated ${club.id}`);
      } else console.log(`Cached ${club.id}`);
      // Re-read so an art operation does not overwrite concurrent source enrichment.
      const current = await load();
      current.find((c) => c.id === club.id)!.imagePath = `/art/${filename}`;
      await writeFile(catalogPath, JSON.stringify(current, null, 2) + "\n");
    } catch (error) {
      failures++;
      console.error(
        `${club.id}: ${error instanceof Error ? error.message : "image generation failed"}`,
      );
    }
  }
  if (failures) process.exitCode = 1;
  console.log(
    `${clubs.length - failures}/${clubs.length} illustrations ready. Review before release.`,
  );
}
main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Image generation failed",
  );
  process.exitCode = 1;
});
