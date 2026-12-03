/** Related terms shared by catalog browsing and recommendation retrieval. */
export const SEARCH_SYNONYMS: Record<string, string[]> = {
  hiking: ["outdoors", "hike"],
  hike: ["outdoors", "hiking"],
  outdoors: ["hiking", "nature"],
  outdoor: ["outdoors", "nature"],
  climbing: ["climbers", "rock climbing"],
  "rock climbing": ["climbing", "climbers"],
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
  pottery: ["ceramic", "ceramics", "clay"],
  ceramic: ["pottery", "clay"],
  ceramics: ["pottery", "clay"],
  clay: ["pottery", "ceramic", "ceramics"],
};

export function relatedSearchTerms(
  term: string,
  includeCompletions = false,
): string[] {
  const normalized = term.toLocaleLowerCase();
  const seeds = new Set([normalized]);
  if (includeCompletions && normalized.length >= 3) {
    Object.keys(SEARCH_SYNONYMS).forEach((known) => {
      if (known.startsWith(normalized)) seeds.add(known);
    });
  }
  return [
    ...new Set(
      [...seeds].flatMap((seed) => [
        seed,
        ...(SEARCH_SYNONYMS[seed] || []),
      ]),
    ),
  ];
}

/** Match literal words, synonyms, and incomplete known terms while a user types. */
export function matchesRelatedSearch(text: string, query: string): boolean {
  const terms = query.trim().toLocaleLowerCase().match(/[a-z0-9]+/g) || [];
  const searchable = text.toLocaleLowerCase();
  return terms.every((term) =>
    relatedSearchTerms(term, true).some((related) =>
      searchable.includes(related),
    ),
  );
}
