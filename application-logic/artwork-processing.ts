const PNG_SIGNATURE = Buffer.from("89504e470d0a1a0a", "hex");
export function decodeGeneratedPng(response: unknown): Buffer {
  if (!response || typeof response !== "object" || !("data" in response))
    throw new Error("Missing image data");
  const data = (response as { data?: { b64_json?: unknown }[] }).data;
  const encoded = data?.[0]?.b64_json;
  if (
    typeof encoded !== "string" ||
    !encoded.length ||
    encoded.length > 10_000_000
  )
    throw new Error("Invalid image payload");
  const bytes = Buffer.from(encoded, "base64");
  if (bytes.length > 7_500_000 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE))
    throw new Error("Expected a PNG image");
  return bytes;
}
