import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Club } from "./ranking";

export function validateCatalog(input: unknown): Club[] {
  if (!Array.isArray(input)) throw new Error("Catalog must be an array");
  const ids = new Set<string>();
  for (const entry of input) {
    if (!entry || typeof entry !== "object")
      throw new Error("Invalid club record");
    const club = entry as Club;
    if (
      typeof club.id !== "string" ||
      !club.id.trim() ||
      typeof club.name !== "string" ||
      !club.name.trim() ||
      typeof club.description !== "string" ||
      !club.description.trim() ||
      typeof club.category !== "string" ||
      !club.category.trim() ||
      typeof club.lastVerifiedAt !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(club.lastVerifiedAt) ||
      Number.isNaN(Date.parse(`${club.lastVerifiedAt}T00:00:00Z`))
    ) {
      throw new Error(
        "Club record missing required fields or valid verification date",
      );
    }
    if (
      [club.interestTags, club.goalTags, club.activityTags].some(
        (tags) =>
          !Array.isArray(tags) ||
          tags.some((tag) => typeof tag !== "string" || !tag.trim()),
      )
    ) {
      throw new Error(`Invalid tag list for ${club.id}`);
    }
    if (
      club.contactNames !== undefined &&
      (!Array.isArray(club.contactNames) ||
        club.contactNames.some(
          (name) => typeof name !== "string" || !name.trim(),
        ))
    )
      throw new Error(`Invalid contacts for ${club.id}`);
    if (
      club.memberCount != null &&
      (!Number.isInteger(club.memberCount) || club.memberCount < 0)
    )
      throw new Error(`Invalid member count for ${club.id}`);
    if (
      club.contactEmail != null &&
      (typeof club.contactEmail !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(club.contactEmail))
    )
      throw new Error(`Invalid contact email for ${club.id}`);
    for (const field of [
      club.detailedDescription,
      club.joiningInfo,
      club.listingStatus,
    ])
      if (
        field !== undefined &&
        (typeof field !== "string" || !field.trim() || field.length > 2000)
      )
        throw new Error(`Invalid club details for ${club.id}`);
    if (
      club.highlights !== undefined &&
      (!Array.isArray(club.highlights) ||
        club.highlights.some(
          (item) => typeof item !== "string" || !item.trim(),
        ))
    )
      throw new Error(`Invalid highlights for ${club.id}`);
    if (
      club.imagePath != null &&
      (typeof club.imagePath !== "string" ||
        !/^\/art\/[a-z0-9-]+\.(?:png|webp)$/.test(club.imagePath))
    )
      throw new Error(`Invalid image path for ${club.id}`);
    if (ids.has(club.id)) throw new Error(`Duplicate club ID: ${club.id}`);
    ids.add(club.id);
    if (club.isVerified !== true)
      throw new Error(`Unverified record in live catalog: ${club.id}`);
    for (const link of [
      club.officialUrl,
      club.sourceUrl,
      ...(club.contactUrl ? [club.contactUrl] : []),
    ]) {
      if (typeof link !== "string" || !link.startsWith("https://"))
        throw new Error(`HTTPS URL required for ${club.id}`);
      try {
        new URL(link);
      } catch {
        throw new Error(`Invalid HTTPS URL for ${club.id}`);
      }
    }
  }
  return input as Club[];
}

export async function loadClubs(): Promise<Club[]> {
  try {
    const raw = await readFile(
      path.join(process.cwd(), "data", "clubs.json"),
      "utf8",
    );
    return validateCatalog(JSON.parse(raw));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return [];
    throw error;
  }
}
