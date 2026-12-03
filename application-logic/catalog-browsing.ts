import type { Club } from "./recommendation-ranking";
import { matchesRelatedSearch } from "./search-terms";

const searchableText = (club: Club) =>
  [
    club.name,
    club.description,
    club.category,
    club.entryType || "",
    ...club.interestTags,
    ...club.goalTags,
    ...club.activityTags,
  ]
    .join(" ")
    .toLocaleLowerCase();

export function filterClubs(
  clubs: Club[],
  query: string,
  category: string,
  interest = "All",
  entryType = "All",
): Club[] {
  return clubs.filter(
    (club) =>
      (category === "All" || club.category === category) &&
      (interest === "All" || club.interestTags.includes(interest)) &&
      (entryType === "All" ||
        (club.entryType || "Student organization") === entryType) &&
      matchesRelatedSearch(searchableText(club), query),
  );
}

export const PAGE_SIZE = 24;
export function discoveryPage<T>(records: T[], requestedPage: number) {
  const pages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(requestedPage) || 1));
  return {
    page,
    pages,
    records: records.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  };
}
