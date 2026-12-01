import type { Club } from "./ranking";

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const aliases: [RegExp, RegExp][] = [
  [
    /\breligio(?:us|n)\b|\bfaith\b|\bspiritual\b/,
    /religion|spiritual|christian|jewish/,
  ],
  [/\bsports?\b|\bathletic\b/, /sports?|badminton|fitness/],
  [/\bcompetiti(?:ve|on|ons)\b/, /competiti|compete/],
  [/\b(?:ai|machine learning)\b/, /artificial intelligence/],
  [/\bpottery\b/, /ceramic/],
  [/\b(?:music|singing)\b/, /choral|music|conducting/],
  [/\b(?:outdoor|outdoors)\b/, /outdoor|climbing|garden|stargazing/],
];

/** Interpret explicit negative clauses only; uncertainty such as "not sure" is not an exclusion. */
export function excludedClubIds(
  clubs: Club[],
  text: string,
  dismissed: string[] = [],
): Set<string> {
  const excluded = new Set(
    dismissed.filter((id) => clubs.some((club) => club.id === id)),
  );
  const clauses = [
    ...text.matchAll(
      /\b(?:do\s+not|don['’]?t|dont|not\s+interested\s+in|not\s+into|avoid|exclude|except|without|no|not)\s+([^.!?;\n]+)/gi,
    ),
  ]
    .map((match) =>
      normalize(match[1].split(/\b(?:but|however|instead)\b/i)[0]),
    )
    .filter(
      (clause) =>
        clause &&
        !/^(?:sure|certain|idea|experience|knowledge|necessary|listed|provided|known|more than|less than|only)\b/.test(
          clause,
        ),
    );
  for (const club of clubs) {
    const vocabulary = [
      club.name,
      club.id,
      ...club.interestTags,
      ...club.activityTags,
      ...club.category.split(/[,&]/),
    ]
      .map(normalize)
      .filter((term) => term.length > 2);
    const record = normalize(
      [
        club.name,
        club.category,
        ...club.interestTags,
        ...club.activityTags,
        club.description,
      ].join(" "),
    );
    if (
      clauses.some(
        (clause) =>
          vocabulary.some((term) => ` ${clause} `.includes(` ${term} `)) ||
          aliases.some(
            ([negative, target]) =>
              negative.test(clause) && target.test(record),
          ),
      )
    )
      excluded.add(club.id);
  }
  return excluded;
}

export function eligibleClubs(
  clubs: Club[],
  text = "",
  dismissed: string[] = [],
): Club[] {
  const excluded = excludedClubIds(clubs, text, dismissed);
  return clubs.filter((club) => !excluded.has(club.id));
}
