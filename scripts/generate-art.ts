import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { validateCatalog } from "../lib/catalog";
import { decodeGeneratedPng } from "../lib/image";

// Course 9006 only. Uses public club facts, never student text. Resume with --all.
async function main() {
  const id = process.argv
    .find((arg) => arg.startsWith("--club="))
    ?.slice("--club=".length);
  const all = process.argv.includes("--all");
  if (!all && (!id || !/^[a-z0-9-]+$/.test(id)))
    throw new Error(
      "Usage: npm run generate:art -- --all OR --club=verified-club-id",
    );
  const key = process.env.CLASS_IMAGE_API_KEY || process.env.CLASS_API_KEY;
  if (!key)
    throw new Error("Configure CLASS_IMAGE_API_KEY in gitignored .env.local");
  const catalogPath = path.join(process.cwd(), "data", "clubs.json");
  const load = async () =>
    validateCatalog(JSON.parse(await readFile(catalogPath, "utf8")));
  const selected = (await load()).filter((club) => all || club.id === id);
  if (!selected.length) throw new Error("Unknown verified club ID");
  const base = process.env.CLASS_IMAGE_BASE_URL || "http://dobolyi.com:9006/v1";
  const model = "black-forest-labs/FLUX.2-klein-4B";
  const outDir = path.join(process.cwd(), "public", "art");
  await mkdir(outDir, { recursive: true });
  const metadata: object[] = [];
  for (const club of selected) {
    const asset = `/art/${club.id}-v2.png`;
    const file = path.join(outDir, `${club.id}-v2.png`);
    let exists = false;
    try {
      await access(file);
      exists = true;
    } catch {
      /* Generate once. */
    }
    if (!exists) {
      const subjects = JSON.parse(
        await readFile("data/art-prompts.json", "utf8"),
      ) as Record<string, string>;
      if (!subjects[club.id])
        throw new Error(`Missing reviewed subject for ${club.id}`);
      const prompt = `${subjects[club.id]} Textured cut-paper illustration, restrained forest green and mustard gold, warm cream background, beautiful clear focal composition, square artwork. Pure pictorial scene, completely text-free. Absolutely no text, letters, numbers, captions, titles, typography, logos, watermarks, badges, signs, posters, labels or written marks anywhere.`;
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
            size: "512x512",
            response_format: "b64_json",
          }),
          signal: AbortSignal.timeout(120000),
        },
      );
      if (!response.ok)
        throw new Error(
          `Image provider returned HTTP ${response.status} for ${club.id}; rerun to resume`,
        );
      await writeFile(file, decodeGeneratedPng(await response.json()), {
        flag: "wx",
      });
      metadata.push({
        clubId: club.id,
        model,
        endpoint: `${base}/images/generations`,
        promptVersion: "v2",
        prompt,
        generatedAt: new Date().toISOString(),
      });
      await writeFile(
        path.join(outDir, `${club.id}-v2.json`),
        JSON.stringify(metadata.at(-1), null, 2) + "\n",
      );
      console.log(`Generated ${club.id}`);
    } else console.log(`Cached ${club.id}`);
    // Re-read to preserve any concurrent catalog enrichment.
    const current = await load();
    current.find((entry) => entry.id === club.id)!.imagePath = asset;
    await writeFile(catalogPath, JSON.stringify(current, null, 2) + "\n");
  }
  console.log(
    `Class artwork ready for ${selected.length} clubs. Review assets before release.`,
  );
}
main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Image generation failed",
  );
  process.exitCode = 1;
});
