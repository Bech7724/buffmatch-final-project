import type { Club } from "./recommendation-ranking";
export function availableActivities(clubs: Club[]): string[] {
  return [...new Set(clubs.flatMap((club) => club.activityTags))].sort((a, b) =>
    a.localeCompare(b),
  );
}
export function hasCommitmentData(clubs: Club[]): boolean {
  return clubs.some((club) =>
    ["low", "medium", "high"].includes(club.commitmentLevel || ""),
  );
}
