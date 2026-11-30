import test from "node:test";
import assert from "node:assert/strict";
import { parseEmbeddingVectors } from "../lib/embedding";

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
