import type { Club } from './ranking';

const STOP = new Set(['a','an','and','are','at','be','but','can','club','do','find','for','i','in','is','it','like','me','my','of','or','people','the','to','want','with','you','that','some','something','looking','join','new','meet','love','enjoy','really','please','help','group']);
const SYNONYMS: Record<string,string[]> = { hiking:['outdoors','hike'], hike:['outdoors','hiking'], outdoors:['hiking','nature'], friendship:['friends','community'], friends:['community','social'], soccer:['sports'], basketball:['sports'], coding:['technology'], tech:['technology'], skiing:['outdoors','sports'], art:['arts'], creative:['arts'], career:['business'], volunteering:['service'], volunteer:['service'] };

export function lexicalCandidates(clubs: Club[], query: string, limit = 8): Club[] {
  const tokens = query.toLowerCase().match(/[a-z]{3,}/g)?.filter(word => !STOP.has(word)) || [];
  const terms = new Set(tokens.flatMap(token => [token, ...(SYNONYMS[token] || [])]));
  return clubs.map(club => {
    const name = club.name.toLowerCase(), description = club.description.toLowerCase();
    const tags = [...club.interestTags, ...club.goalTags, ...club.activityTags, club.category].join(' ').toLowerCase();
    const score = [...terms].reduce((sum, term) => sum + (name.includes(term) ? 3 : 0) + (tags.includes(term) ? 2 : 0) + (description.includes(term) ? 1 : 0), 0);
    return { club, score };
  }).filter(item => item.score > 0).sort((a,b) => b.score - a.score || a.club.name.localeCompare(b.club.name))
    .slice(0,limit).map(item => item.club);
}

export function validateFinderResponse(raw: string, shortlist: Club[]): { matches: { id: string; whyItFits: string }[]; followUp: string | null } {
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error('Invalid JSON from model'); }
  if (!parsed || typeof parsed !== 'object' || !('matches' in parsed) || !Array.isArray(parsed.matches) || parsed.matches.length > 3) throw new Error('Invalid matches shape');
  const data = parsed as { matches: unknown[]; follow_up?: unknown };
  const known = new Set(shortlist.map(c => c.id)), seen = new Set<string>();
  const matches = data.matches.map(value => {
    if (!value || typeof value !== 'object') throw new Error('Invalid match');
    const match = value as { club_id?: unknown; why_it_fits?: unknown };
    if (typeof match.club_id !== 'string' || !known.has(match.club_id)) throw new Error('Unknown club ID');
    if (seen.has(match.club_id)) throw new Error('Duplicate club ID');
    seen.add(match.club_id);
    if (typeof match.why_it_fits !== 'string' || !match.why_it_fits.trim() || match.why_it_fits.length > 350) throw new Error('Invalid explanation');
    return { id: match.club_id, whyItFits: match.why_it_fits.trim() };
  });
  if (data.follow_up != null && (typeof data.follow_up !== 'string' || data.follow_up.length > 250)) throw new Error('Invalid follow-up');
  if (matches.length && data.follow_up) throw new Error('Matches and follow-up cannot coexist');
  return { matches, followUp: (data.follow_up as string | null) || null };
}
