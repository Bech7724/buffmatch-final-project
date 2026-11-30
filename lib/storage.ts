import type { Club, Preferences } from './ranking';

const EMPTY: Preferences = { interests: [], goals: [], activity: null, commitment: null, written: '' };
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);

function choices(input: unknown, supported: Set<string>, limit: number): string[] {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.filter((item): item is string => typeof item === 'string' && supported.has(item)))].slice(0, limit);
}

export function parsePreferences(input: unknown, clubs: Club[]): Preferences {
  if (!record(input)) return { ...EMPTY };
  const interests = new Set(clubs.flatMap(club => club.interestTags));
  const goals = new Set(clubs.flatMap(club => club.goalTags));
  const activities = new Set(clubs.flatMap(club => club.activityTags));
  const commitments = new Set(clubs.map(club => club.commitmentLevel).filter((value): value is string => !!value));
  return {
    interests: choices(input.interests, interests, 5),
    goals: choices(input.goals, goals, 2),
    activity: typeof input.activity === 'string' && activities.has(input.activity) ? input.activity : null,
    commitment: typeof input.commitment === 'string' && commitments.has(input.commitment) ? input.commitment : null,
    written: typeof input.written === 'string' ? input.written.slice(0, 500) : '',
  };
}

export function parseSavedIds(input: unknown, clubs: Club[]): string[] {
  return choices(input, new Set(clubs.map(club => club.id)), clubs.length);
}
