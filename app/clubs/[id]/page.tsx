import { notFound } from "next/navigation";
import BuffMatch from "../../BuffMatch";
import { loadClubs } from "../../../application-logic/organization-catalog";
import { readLocation } from "../../../application-logic/page-navigation";
export const dynamic = "force-dynamic";
export default async function ClubPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const clubs = await loadClubs();
  if (!clubs.some((c) => c.id === id)) notFound();
  const values = await searchParams;
  const from = typeof values.from === "string" ? values.from : "";
  return (
    <BuffMatch
      clubs={clubs}
      initialLocation={readLocation(
        new URL(
          `http://localhost/clubs/${encodeURIComponent(id)}?from=${encodeURIComponent(from)}`,
        ),
      )}
    />
  );
}
