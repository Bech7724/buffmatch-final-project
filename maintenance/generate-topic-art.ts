import { writeFile, mkdir, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import topics from "../organization-data/illustration-topics.json";
import { decodeGeneratedPng } from "../application-logic/artwork-processing";

// Development only. These shared topic covers are not official club images.
async function main() {
  const base = process.env.CLASS_IMAGE_BASE_URL || "http://dobolyi.com:9006/v1";
  const key = process.env.CLASS_IMAGE_API_KEY || process.env.CLASS_API_KEY;
  const model = "black-forest-labs/FLUX.2-klein-4B";
  const selected = process.argv
    .find((arg) => arg.startsWith("--topic="))
    ?.slice(8);
  if (!selected && !process.argv.includes("--all"))
    throw new Error("Use --all or --topic=topic-id");
  const entries = Object.entries(topics).filter(
    ([id]) => !selected || id === selected,
  );
  if (!entries.length) throw new Error("Unknown topic");
  await mkdir("public/art", { recursive: true });
  let failures = 0;
  for (const [topicId, subject] of entries) {
    const file = `public/art/topic-${topicId}-v1.webp`;
    try {
      await access(file);
      if (!process.argv.includes("--force")) {
        console.log(`Cached ${topicId}`);
        continue;
      }
    } catch {}
    const prompt = `Minimal flat editorial illustration, wide horizontal 3:2 composition. CU Colorado palette of warm cream, muted translucent gold, charcoal and soft silver gray, subtle paper texture. Objects rest naturally on surfaces. Subject: ${subject}. Entirely wordless: no text, no letters, no numbers, no logos, no watermark, no people. The illustration represents a topic, not a specific organization.`;
    try {
      if (!key) throw new Error("Configure a local class image key");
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
            size: "768x512",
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
        file.replace(/\.webp$/, ".json"),
        JSON.stringify(
          {
            topicId,
            model,
            endpoint: `${base.replace(/\/$/, "")}/images/generations`,
            prompt,
            size: "768x512",
            generatedAt: new Date().toISOString(),
            sha256: createHash("sha256").update(bytes).digest("hex"),
          },
          null,
          2,
        ) + "\n",
      );
      console.log(`Generated ${topicId}`);
    } catch (error) {
      failures++;
      console.error(
        `${topicId}: ${error instanceof Error ? error.message : "Generation failed"}`,
      );
    }
  }
  console.log(
    `${entries.length - failures}/${entries.length} topic illustrations ready for review`,
  );
  if (failures) process.exitCode = 1;
}
main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Topic art generation failed",
  );
  process.exitCode = 1;
});
