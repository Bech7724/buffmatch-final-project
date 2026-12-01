import type { Club } from "./ranking";

const STOP = new Set([
  "a",
  "an",
  "and",
  "are",
  "at",
  "be",
  "but",
  "can",
  "club",
  "do",
  "find",
  "for",
  "i",
  "in",
  "is",
  "it",
  "like",
  "me",
  "my",
  "of",
  "or",
  "people",
  "the",
  "to",
  "want",
  "with",
  "you",
  "that",
  "some",
  "something",
  "looking",
  "join",
  "new",
  "meet",
  "love",
  "enjoy",
  "really",
  "please",
  "help",
  "group",
  "through",
  "try",
  "what",
  "which",
  "should",
  "would",
  "could",
  "recommend",
  "recommendations",
  "clubs",
  "explore",
  "only",
  "supported",
  "fits",
]);
const SYNONYMS: Record<string, string[]> = {
  hiking: ["outdoors", "hike"],
  hike: ["outdoors", "hiking"],
  outdoors: ["hiking", "nature"],
  friendship: ["friends", "community"],
  friends: ["community", "social"],
  soccer: ["sports"],
  basketball: ["sports"],
  coding: ["technology"],
  tech: ["technology"],
  skiing: ["outdoors", "sports"],
  art: ["arts"],
  creative: ["arts"],
  career: ["business"],
  volunteering: ["service", "volunteer"],
  volunteer: ["service"],
  ai: ["artificial", "intelligence"],
  ml: ["machine", "learning", "artificial", "intelligence"],
  pottery: ["ceramics"],
  ceramics: ["pottery"],
};
// Meaningful two-letter terms that would otherwise be dropped by the three-letter minimum.
const SHORT_TERMS = new Set(["ai", "ml", "vr", "ar"]);

const words = (text: string) =>
  new Set(text.toLowerCase().match(/[a-z]{3,}/g) || []);

export function lexicalCandidates(
  clubs: Club[],
  query: string,
  limit = 8,
): Club[] {
  const tokens =
    query
      .toLowerCase()
      .match(/[a-z]{2,}/g)
      ?.filter(
        (word) =>
          (word.length >= 3 || SHORT_TERMS.has(word)) && !STOP.has(word),
      ) || [];
  const terms = new Set(
    tokens.flatMap((token) => [token, ...(SYNONYMS[token] || [])]),
  );
  return clubs
    .map((club) => {
      const name = words(club.name),
        description = words(club.description);
      const interests = words(club.interestTags.join(" ")),
        goals = words(club.goalTags.join(" "));
      const activities = words(club.activityTags.join(" ")),
        category = words(club.category);
      const canonical = (text: string) =>
        text
          .toLowerCase()
          .replace(/[’']/g, "")
          .replace(/[^a-z0-9]+/g, " ")
          .trim();
      const phrase = ` ${canonical(query)} `;
      const exactName = [club.name, club.id].some((value) =>
        phrase.includes(` ${canonical(value)} `),
      );
      const score =
        (exactName ? 100 : 0) +
        [...terms].reduce(
          (sum, term) =>
            sum +
            (name.has(term) ? 3 : 0) +
            (interests.has(term) ? 4 : 0) +
            (goals.has(term) ? 2 : 0) +
            (activities.has(term) ? 2 : 0) +
            (category.has(term) ? 1 : 0) +
            (description.has(term) ? 1 : 0),
          0,
        );
      return { club, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.club.name.localeCompare(b.club.name))
    .slice(0, limit)
    .map((item) => item.club);
}

/** Current-message matches come first; earlier turns only fill remaining slots so an old topic cannot crowd out a new one. */
export function conversationCandidates(
  clubs: Club[],
  message: string,
  context: string,
  limit = 8,
): Club[] {
  const seen = new Set<string>();
  return [
    ...lexicalCandidates(clubs, message, limit),
    ...lexicalCandidates(clubs, context, limit),
  ]
    .filter((club) => !seen.has(club.id) && seen.add(club.id))
    .slice(0, limit);
}

export function validateFinderResponse(
  raw: string,
  shortlist: Club[],
): { matches: { id: string; whyItFits: string }[]; followUp: string | null } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Invalid JSON from model");
  }
  if (
    !parsed ||
    typeof parsed !== "object" ||
    !("matches" in parsed) ||
    !Array.isArray(parsed.matches) ||
    parsed.matches.length > 5
  )
    throw new Error("Invalid matches shape");
  const data = parsed as { matches: unknown[]; follow_up?: unknown };
  const known = new Set(shortlist.map((c) => c.id)),
    seen = new Set<string>();
  const matches = data.matches.map((value) => {
    if (!value || typeof value !== "object") throw new Error("Invalid match");
    const match = value as { club_id?: unknown; why_it_fits?: unknown };
    if (typeof match.club_id !== "string" || !known.has(match.club_id))
      throw new Error("Unknown club ID");
    if (seen.has(match.club_id)) throw new Error("Duplicate club ID");
    seen.add(match.club_id);
    if (
      typeof match.why_it_fits !== "string" ||
      !match.why_it_fits.trim() ||
      match.why_it_fits.length > 350
    )
      throw new Error("Invalid explanation");
    return { id: match.club_id, whyItFits: match.why_it_fits.trim() };
  });
  if (
    data.follow_up != null &&
    (typeof data.follow_up !== "string" || data.follow_up.length > 250)
  )
    throw new Error("Invalid follow-up");
  if (
    !matches.length &&
    (typeof data.follow_up !== "string" || !data.follow_up.trim())
  )
    throw new Error("A clarification is required for empty matches");
  return { matches, followUp: (data.follow_up as string | null) || null };
}
