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
