import test from "node:test";
import assert from "node:assert/strict";
import { decodeGeneratedPng } from "../lib/image";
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
