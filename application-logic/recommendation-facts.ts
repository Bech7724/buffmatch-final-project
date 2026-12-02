import type { Club, Preferences } from "./recommendation-ranking";
import { rankClubs } from "./recommendation-ranking";

/** Replace unsupported high-risk factual claims with a catalog-backed explanation. */
export function groundedExplanation(
  club: Club,
  explanation: string,
  preferences: Preferences,
): string {
  const source = [
    club.description,
    ...club.interestTags,
    ...club.goalTags,
    ...club.activityTags,
    club.commitmentLevel || "",
  ]
    .join(" ")
    .toLowerCase();
  const risky =
    explanation.match(
      /\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekly|monthly|daily|beginners?|casual|competitive|low.commitment|high.commitment|fees?|costs?|dues|free|members?|meetings?|welcoming|inclusive|auditions?|tryouts?|drop.in|requires?|must)\b|[$€£]\s*\d+(?:\.\d+)?|\b\d+(?::\d+)?\s*(?:am|pm|hours?|minutes?|members?|dollars?)?\b/gi,
    ) || [];
  // An "official listing" disclaimer does not make an earlier invented claim true.
  const safeCaveat =
    /^(?:meeting details|meeting information|schedules?|fees?|costs?|dues|member counts?|commitment)(?: are| is)? (?:not (?:listed|provided|verified|known)|unknown)[.;]?(?: check (?:the )?official listing[.]?)?$/i.test(
      explanation.trim(),
    );
  const speculative =
    /\b(?:often|usually|typically|presumably|likely|may include|could include|might include|tends? to)\b/i.test(
      explanation,
    );
  // Student availability is not evidence that a club offers a matching schedule.
  const unsupportedTimeFit = !club.commitmentLevel &&
    /\b(?:(?:low|high|flexible|light|minimal)[ -/]*(?:(?:low|high|flexible)[ /-]*)?(?:time|commitment)|(?:fits?|fitting|suits?|suited|ideal|perfect)[^.!?]{0,60}(?:schedule|availability|time preferences)|(?:busy|flexible) schedule)\b/i.test(explanation);
  const unsupported = unsupportedTimeFit || risky.some(
    (token) => !source.includes(token.toLowerCase()),
  );
  if (safeCaveat || (!unsupported && !speculative)) return explanation;
  return (
    rankClubs([club], preferences)[0]?.reason ||
    `The catalog describes this club as follows: ${club.description}`
  );
}
