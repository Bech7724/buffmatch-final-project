export function parseEmbeddingVectors(
  input: unknown,
  expectedCount: number,
): number[][] {
  if (!input || typeof input !== "object" || !("embeddings" in input))
    throw new Error("Missing embeddings");
  const data = (input as { embeddings?: { float?: unknown } }).embeddings
    ?.float;
  if (!Array.isArray(data) || data.length !== expectedCount)
    throw new Error("Embedding count mismatch");
  if (
    data.some(
      (vector) =>
        !Array.isArray(vector) ||
        !vector.length ||
        vector.some(
          (value) => typeof value !== "number" || !Number.isFinite(value),
        ),
    )
  )
    throw new Error("Expected finite embedding vectors");
  const dimensions = data[0].length;
  if (data.some((vector) => vector.length !== dimensions))
    throw new Error("Embedding dimensions mismatch");
  return data as number[][];
}

/** Bound provider payloads while preserving catalog order, including concurrent batches. */
export async function batchedEmbeddings(
  texts: string[],
  embed: (batch: string[]) => Promise<number[][]>,
  batchSize = 64,
): Promise<number[][]> {
  if (!Number.isInteger(batchSize) || batchSize < 1)
    throw new Error("Invalid embedding batch size");
  const batches = Array.from(
    { length: Math.ceil(texts.length / batchSize) },
    (_, i) => texts.slice(i * batchSize, (i + 1) * batchSize),
  );
  const results: number[][][] = new Array(batches.length);
  let next = 0;
  async function worker() {
    while (next < batches.length) {
      const index = next++;
      results[index] = await embed(batches[index]);
      if (results[index].length !== batches[index].length)
        throw new Error("Embedding batch count mismatch");
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(3, batches.length) }, () => worker()),
  );
  const vectors = results.flat();
  if (vectors.length)
    parseEmbeddingVectors({ embeddings: { float: vectors } }, texts.length);
  return vectors;
}
