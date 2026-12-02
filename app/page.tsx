import BuffMatch from "./BuffMatch";
import { loadClubs } from "../application-logic/organization-catalog";
import { readLocation } from "../application-logic/page-navigation";
export const dynamic = "force-dynamic";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const values = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values))
    if (typeof value === "string") params.set(key, value);
  return (
    <BuffMatch
      clubs={await loadClubs()}
      initialLocation={readLocation(new URL(`http://localhost/?${params}`))}
    />
  );
}
