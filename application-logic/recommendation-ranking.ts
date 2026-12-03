import { eligibleClubs, positiveQueryText } from "./preference-exclusions";
import { relatedSearchTerms } from "./search-terms";
export type Club = {
  id: string;
  name: string;
  description: string;
  category: string;
  interestTags: string[];
  goalTags: string[];
  activityTags: string[];
  commitmentLevel: string | null;
  officialUrl: string;
  sourceUrl: string;
  lastVerifiedAt: string;
  isVerified: boolean;
  meetingDetails: string | null;
  contactEmail: string | null;
  imagePath?: string | null;
  detailedDescription?: string;
  contactNames?: string[];
  contactUrl?: string;
  memberCount?: number | null;
  listingStatus?: string;
  joiningInfo?: string;
  highlights?: string[];
  entryType?: string;
  audience?: string;
  imageTopic?: string;
  additionalSources?: { label: string; url: string }[];
  directoryId?: string | null;
};

export type Preferences = {
  interests: string[];
  goals: string[];
  activity?: string | null;
  activities?: string[];
  commitment?: string | null;
  commitments?: string[];
  written?: string;
  excludedIds?: string[];
};

export type Match = {
  club: Club;
  score: number;
  reason: string;
  kind?: "match" | "similar" | "explore";
};

const normalizedTag = (value: string) =>
  (value.toLocaleLowerCase().match(/[a-z0-9]+/g) || []).join(" ");

/** Treat a selected taxonomy term as matching a more specific related tag. */
function matchesInterest(selected: string, tags: string[]): boolean {
  const related = new Set(relatedSearchTerms(selected).map(normalizedTag));
  return tags.some((tag) => related.has(normalizedTag(tag)));
}

export function rankClubs(clubs: Club[], preferences: Preferences): Match[] {
  const selectedInterests = [...new Set(preferences.interests)];
  const ranked = clubs
    .map((club) => {
      const interests = selectedInterests.filter((tag) =>
        matchesInterest(tag, club.interestTags),
      );
      const goals = [...new Set(preferences.goals)].filter((tag) =>
        club.goalTags.includes(tag),
      );
      const activity = selectedActivities(preferences).filter((tag) =>
        club.activityTags.includes(tag),
      );
      const commitment =
        club.commitmentLevel &&
        selectedCommitments(preferences).includes(club.commitmentLevel)
          ? club.commitmentLevel
          : null;
      const score =
        interests.length * 3 +
        goals.length * 2 +
        activity.length +
        Number(!!commitment);
      const reasons: string[] = [];
      if (interests.length)
        reasons.push(`your interest in ${interests.join(" and ")}`);
      if (goals.length) reasons.push(`your goal: ${goals.join(" and ")}`);
      if (activity.length)
        reasons.push(`your preferred activities: ${activity.join(", ")}`);
      if (commitment) reasons.push(`your ${commitment} commitment preference`);
      return {
        club,
        score,
        interestCount: interests.length,
        reason: reasons.length
          ? `Based on ${reasons.join("; ")}. ${club.description}`
          : "",
      };
    })
    .filter(
      (match) =>
        match.score > 0 &&
        (!preferences.interests.length || match.interestCount > 0),
    )
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.club.name.localeCompare(b.club.name) ||
        a.club.id.localeCompare(b.club.id),
    );

  // Cover each selected interest before using the remaining slots for score-based
  // tie breaking. This prevents one broad interest from crowding out another.
  const covered = new Set<string>();
  const prioritized: typeof ranked = [];
  for (const interest of selectedInterests) {
    if (covered.has(interest)) continue;
    const best = ranked.find(
      (match) =>
        !prioritized.includes(match) &&
        matchesInterest(interest, match.club.interestTags),
    );
    if (!best) continue;
    prioritized.push(best);
    selectedInterests.forEach((selected) => {
      if (matchesInterest(selected, best.club.interestTags))
        covered.add(selected);
    });
  }
  return [
    ...prioritized,
    ...ranked.filter((match) => !prioritized.includes(match)),
  ].slice(0, 5);
}

export const RECOMMENDATION_COUNT = 5;
export const selectedActivities = (p: Preferences) => [
  ...new Set(p.activities ?? (p.activity ? [p.activity] : [])),
];
export const selectedCommitments = (p: Preferences) => [
  ...new Set(p.commitments ?? (p.commitment ? [p.commitment] : [])),
];

// Editorial topic links broaden alternatives without claiming the same activity or eligibility.
const TOPICS: Record<string, RegExp> = {
  "outdoor exploration":
    /outdoor|climbing|garden|stargazing|astronomy|permaculture|sustainab/i,
  "movement and recreation":
    /sport|badminton|fitness|dance|climbing|recreational play/i,
  "creative activities":
    /art, music|creative|design|ceramic|writing|choral|craft|crochet|knitting/i,
  "technology and engineering":
    /technology|engineering|aerospace|artificial intelligence|software|stem/i,
  "service and advocacy":
    /volunteer|service projects|community service|advocacy|outreach/i,
  "professional learning":
    /business|career|professional development|investment|venture|premedic|pre-health/i,
};
const clubTopics = (club: Club) =>
  Object.entries(TOPICS)
    .filter(([, pattern]) =>
      pattern.test(
        [
          club.category,
          club.description,
          ...club.interestTags,
          ...club.activityTags,
        ].join(" "),
      ),
    )
    .map(([topic]) => topic);

/** Keep genuine matches first; fill the remaining slots without inventing a fit. */
export function completeRecommendations(
  clubs: Club[],
  direct: Match[],
  limit = RECOMMENDATION_COUNT,
  rules: { text?: string; excludedIds?: string[] } = {},
): Match[] {
  clubs = eligibleClubs(clubs, rules.text, rules.excludedIds);
  const allowed = new Set(clubs.map((club) => club.id));
  direct = direct.filter((match) => allowed.has(match.club.id));
  const unique = [
    ...new Map(
      direct.map((match) => [
        match.club.id,
        { ...match, kind: "match" as const },
      ]),
    ).values(),
  ].slice(0, limit);
  const ids = new Set(unique.map((match) => match.club.id));
  const interests = new Set(unique.flatMap((match) => match.club.interestTags));
  const activities = new Set(
    unique.flatMap((match) => match.club.activityTags),
  );
  const categories = new Set(unique.map((match) => match.club.category));
  const topics = new Set(unique.flatMap((match) => clubTopics(match.club)));
  const queryTerms = [
    ...new Set(
      positiveQueryText(rules.text || "")
        .toLowerCase()
        .match(/\b[a-z]{3,}\b/g) || [],
    ),
  ].filter(
    (term) =>
      ![
        "the",
        "and",
        "for",
        "with",
        "club",
        "clubs",
        "want",
        "like",
        "find",
        "please",
        "interested",
        "recommend",
        "some",
        "looking",
      ].includes(term),
  );
  const extras = clubs
    .filter((club) => !ids.has(club.id))
    .map((club) => {
      const sharedInterests = club.interestTags.filter((tag) =>
        interests.has(tag),
      );
      const sharedActivities = club.activityTags.filter((tag) =>
        activities.has(tag),
      );
      const category = categories.has(club.category);
      const sharedTopics = clubTopics(club).filter((topic) =>
        topics.has(topic),
      );
      const recordWords = new Set(
        `${club.name} ${club.interestTags.join(" ")}`
          .toLowerCase()
          .match(/\b[a-z]{3,}\b/g) || [],
      );
      const sharedQuery = queryTerms.filter((term) => recordWords.has(term));
      const score =
        sharedQuery.length * 24 +
        sharedTopics.length * 3 +
        sharedInterests.length * 4 +
        sharedActivities.length * 2 +
        (category ? 12 : 0);
      const reason = sharedQuery.length
        ? `Similar option: its name or interest tags also mention ${sharedQuery.join(" and ")}. ${club.description}`
        : score
          ? `Similar option: ${category ? `shares the ${club.category} category` : sharedInterests.length || sharedActivities.length ? `shares ${[...sharedInterests, ...sharedActivities].join(", ")}` : `has a related ${sharedTopics.join(" / ")} theme`} with a result above. ${club.description}`
          : `Explore another interest: this is not a direct match to your request. ${club.description}`;
      return {
        club,
        score,
        reason,
        kind: score ? ("similar" as const) : ("explore" as const),
      };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        clubs.findIndex((c) => c.id === a.club.id) -
          clubs.findIndex((c) => c.id === b.club.id),
    );
  return [...unique, ...extras.slice(0, Math.max(0, limit - unique.length))];
}
export function recommendClubs(
  clubs: Club[],
  preferences: Preferences,
): Match[] {
  const allowed = eligibleClubs(
    clubs,
    preferences.written,
    preferences.excludedIds,
  );
  return completeRecommendations(allowed, rankClubs(allowed, preferences));
}
