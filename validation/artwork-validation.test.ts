import test from "node:test";
import assert from "node:assert/strict";
import { decodeGeneratedPng } from "../application-logic/artwork-processing";
const tinyPng = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c636000020000050001a5f645400000000049454e44ae426082",
  "hex",
);
test("image parser accepts a PNG generation response and rejects non-images", () => {
  assert.deepEqual(
    decodeGeneratedPng({ data: [{ b64_json: tinyPng.toString("base64") }] }),
    tinyPng,
  );
  assert.throws(
    () =>
      decodeGeneratedPng({
        data: [{ b64_json: Buffer.from("not an image").toString("base64") }],
      }),
    /png/i,
  );
});

import { artState } from "../app/ClubArtwork";
test("art falls back to the labeled placeholder when there is no image or it fails to load", () => {
  assert.deepEqual(artState("/art/x-v1.png", false), {
    showImage: true,
    label: "AI-generated illustration",
  });
  assert.deepEqual(artState("/art/x-v1.png", true), {
    showImage: false,
    label: "Artwork placeholder",
  });
  assert.deepEqual(artState(null, false), {
    showImage: false,
    label: "Artwork placeholder",
  });
});

import { artPrompt, ART_SUBJECTS, IMAGE_SIZE } from "../maintenance/illustration-prompts";
import catalog from "../organization-data/campus-organizations.json";
import topics from "../organization-data/illustration-topics.json";
import type { Club } from "../application-logic/recommendation-ranking";
test("each listing has either its individual art subject or a named topic cover", () => {
  for (const club of catalog as Club[]) {
    if (club.imageTopic) {
      assert.ok(Object.hasOwn(topics, club.imageTopic));
      assert.equal(club.imagePath, `/art/topic-${club.imageTopic}-v1.webp`);
      continue;
    }
    assert.ok(ART_SUBJECTS[club.id], `missing art subject for ${club.id}`);
    assert.ok(
      !artPrompt(club).includes(club.name),
      `prompt for ${club.id} contains the club name`,
    );
  }
});

import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
test("every catalog illustration decodes at the intended size with matching provenance", async () => {
  const checked = new Set<string>();
  for (const club of catalog as Club[]) {
    assert.ok(club.imagePath);
    assert.match(club.imagePath, /^\/art\/[a-z0-9-]+-v(?:4|1)\.webp$/);
    if (checked.has(club.imagePath)) continue;
    checked.add(club.imagePath);
    const bytes = await readFile(`public${club.imagePath}`);
    const metadata = await sharp(bytes).metadata();
    assert.equal(metadata.format, "webp");
    const provenance = JSON.parse(
      await readFile(
        `public${club.imagePath.replace(/\.webp$/, ".json")}`,
        "utf8",
      ),
    );
    // Fresh 9006 generations retain the requested size. Adam's cached set
    // records its separate 2x post-processing rather than changing that API.
    const expectedSize =
      provenance.postProcess?.size ?? provenance.size ?? IMAGE_SIZE;
    assert.ok([IMAGE_SIZE, "1536x1024"].includes(expectedSize));
    const [width, height] = expectedSize.split("x").map(Number);
    assert.equal(metadata.width, width);
    assert.equal(metadata.height, height);
    assert.equal(
      club.imageTopic ? provenance.topicId : provenance.clubId,
      club.imageTopic || club.id,
    );
    assert.equal(
      provenance.sha256,
      createHash("sha256").update(bytes).digest("hex"),
    );
    if (club.imageTopic) {
      assert.ok(
        provenance.prompt.includes(
          topics[club.imageTopic as keyof typeof topics],
        ),
      );
      assert.match(provenance.prompt, /no text, no letters/);
      assert.equal(provenance.model, "black-forest-labs/FLUX.2-klein-4B");
    } else assert.equal(provenance.prompt, artPrompt(club));
  }
});
