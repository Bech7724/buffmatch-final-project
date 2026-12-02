import type { Club, Preferences } from "./recommendation-ranking";

const EMPTY: Preferences = {
  interests: [],
  goals: [],
  activity: null,
  commitment: null,
  activities: [],
  commitments: [],
  written: "",
  excludedIds: [],
};
const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

function choices(
  input: unknown,
  supported: Set<string>,
  limit: number,
): string[] {
  if (!Array.isArray(input)) return [];
  return [
    ...new Set(
      input.filter(
        (item): item is string =>
          typeof item === "string" && supported.has(item),
      ),
    ),
  ].slice(0, limit);
}

export function parsePreferences(input: unknown, clubs: Club[]): Preferences {
  if (!record(input)) return { ...EMPTY };
  const interests = new Set(clubs.flatMap((club) => club.interestTags));
  const goals = new Set(clubs.flatMap((club) => club.goalTags));
  const activities = new Set(clubs.flatMap((club) => club.activityTags));
  const commitments = new Set(["low", "medium", "high", "flexible"]);
  return {
    interests: choices(input.interests, interests, interests.size),
    goals: choices(input.goals, goals, goals.size),
    activity: null,
    commitment: null,
    activities: choices(
      input.activities ??
        (typeof input.activity === "string" ? [input.activity] : []),
      activities,
      activities.size,
    ),
    commitments: choices(
      input.commitments ??
        (typeof input.commitment === "string" ? [input.commitment] : []),
      commitments,
      commitments.size,
    ),
    excludedIds: choices(
      input.excludedIds,
      new Set(clubs.map((club) => club.id)),
      clubs.length,
    ),
    written:
      typeof input.written === "string" ? input.written.slice(0, 500) : "",
  };
}

export function parseSavedIds(input: unknown, clubs: Club[]): string[] {
  return choices(input, new Set(clubs.map((club) => club.id)), clubs.length);
}
