import type { Club } from "./recommendation-ranking";
const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const aliases: [RegExp, RegExp][] = [
  [/\barts?\b/, /\barts?\b|creative|ceramic|pottery|painting|drawing|sculpt/],
  [
    /\breligio(?:us|n)\b|\bfaith\b|\bspiritual\b/,
    /religion|spiritual|christian|jewish/,
  ],
  [/\bsports?\b|\bathletic\b/, /sports?|badminton|fitness/],
  [/\bcompetiti(?:ve|on|ons)\b/, /competiti|compete/],
  [/\b(?:ai|machine learning)\b/, /artificial intelligence/],
  [/\bpottery\b/, /ceramic/],
  [/\bclimb(?:ing|ers?|s)?\b/, /\bclimb(?:ing|ers?|s)?\b/],
  [/\b(?:music|singing)\b/, /choral|music|conducting/],
  [/\b(?:outdoor|outdoors)\b/, /outdoor|climbing|garden|stargazing/],
];
const negative =
  /\b(?:do\s+not|don['’]?t|dont|not\s+interested\s+in|not\s+into|avoid|exclude|except|without|no|not)\s+(.+)/i;
const positive =
  /\b(?:want|like|love|prefer|include|restore|suggest|recommend|try|interested\s+in|looking\s+for)\s+(.+)/i;
const preferenceClauses = (text: string) =>
  text.split(
    /[.!?;\n]+|,\s*(?=(?:i\b|we\b|but\b|however\b|instead\b|actually\b))|\b(?:but|however|instead)\b|\band\s+(?=(?:i|we)\b)/i,
  );
function uncertainty(text: string) {
  return (
    /^(?:sure|certain|idea|experience|knowledge|preference|preferences|necessary|listed|provided|known|more than|less than|only)\b/.test(
      text,
    ) ||
    /^(?:have|had|got)\b.*\b(?:experience|knowledge|idea|preference)\b/.test(
      text,
    ) ||
    /^(?:any|much|prior|previous)\s+(?:experience|knowledge)\b/.test(text)
  );
}

/** Excluded topics must not become positive retrieval keywords. */
export function positiveQueryText(text: string): string {
  return preferenceClauses(text)
    .map((clause) => {
      const match = negative.exec(clause);
      if (!match || uncertainty(normalize(match[1]))) return clause;
      return clause.slice(0, match.index);
    })
    .join(" ");
}
function mentions(club: Club, text: string, specific = false) {
  const terms = [
    club.name,
    club.id,
    ...club.interestTags,
    ...(specific ? [] : [...club.activityTags, ...club.category.split(/[,&]/)]),
  ]
    .map(normalize)
    .filter((term) => term.length > 2);
  const record = normalize(
    [
      club.name,
      ...club.interestTags,
      ...(specific
        ? []
        : [club.category, club.description, ...club.activityTags]),
    ].join(" "),
  );
  return (
    terms.some((term) => ` ${text} `.includes(` ${term} `)) ||
    aliases.some(([source, target]) => source.test(text) && target.test(record))
  );
}
/** Evaluate explicit preferences in order. New affirmative choices can revise earlier text;
 * persistent hidden IDs still require the app's Restore control. Lists retain their negation,
 * while a new subject after a comma/conjunction starts a separate preference clause. */
export function excludedClubIds(
  clubs: Club[],
  text: string,
  dismissed: string[] = [],
): Set<string> {
  const excluded = new Set<string>();
  const clauses = preferenceClauses(text);
  function affirm(raw: string) {
    const match = positive.exec(raw);
    if (!match) return;
    const value = normalize(match[1]);
    for (const club of clubs)
      if (mentions(club, value, true)) excluded.delete(club.id);
  }
  for (const clause of clauses) {
    const match = negative.exec(clause);
    if (!match) {
      affirm(clause);
      continue;
    }
    // A positive request before "without/except" must not erase the following exclusion.
    affirm(clause.slice(0, match.index));
    const value = normalize(match[1]);
    if (!value || uncertainty(value)) continue;
    for (const club of clubs) if (mentions(club, value)) excluded.add(club.id);
  }
  for (const id of dismissed)
    if (clubs.some((club) => club.id === id)) excluded.add(id);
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
