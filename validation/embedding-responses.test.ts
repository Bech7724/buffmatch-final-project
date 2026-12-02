import test from "node:test";
import assert from "node:assert/strict";
import { parseEmbeddingVectors, batchedEmbeddings } from "../application-logic/embedding-processing";

test("v2 embed response accepts finite float vectors and exact batch size", () => {
  assert.deepEqual(
    parseEmbeddingVectors(
      {
        embeddings: {
          float: [
            [0.2, 0.3],
            [0.4, 0.5],
          ],
        },
      },
      2,
    ),
    [
      [0.2, 0.3],
      [0.4, 0.5],
    ],
  );
  assert.throws(
    () => parseEmbeddingVectors({ embeddings: { float: [[0.1]] } }, 2),
    /count/i,
  );
  assert.throws(
    () => parseEmbeddingVectors({ embeddings: { float: [[NaN]] } }, 1),
    /finite/i,
  );
});

test("large embedding catalogs use bounded batches without misaligning records", async () => {
  const texts = Array.from({ length: 145 }, (_, i) => String(i));
  const sizes: number[] = [];
  const vectors = await batchedEmbeddings(texts, async (batch) => {
    sizes.push(batch.length);
    return batch.map((value) => [Number(value), 1]);
  });
  assert.deepEqual(sizes, [64, 64, 17]);
  assert.deepEqual(
    vectors,
    texts.map((value) => [Number(value), 1]),
  );
  await assert.rejects(
    batchedEmbeddings(texts, async () => [[1, 0]]),
    /count/,
  );
  await assert.rejects(
    batchedEmbeddings(texts, async (batch) => batch.map(() => [NaN])),
    /finite/,
  );
});
