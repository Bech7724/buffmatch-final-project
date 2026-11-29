import type { Club } from './ranking';
export function filterClubs(clubs: Club[], query: string, category: string): Club[] {
  const needle = query.trim().toLocaleLowerCase();
  return clubs.filter(club =>
    (category === 'All' || club.category === category) &&
    (!needle || [club.name, club.description, ...club.interestTags].some(value => value.toLocaleLowerCase().includes(needle)))
  );
}
