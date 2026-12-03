import Link from "next/link";
import { Badge, PageHeader, PlaceImage, styles } from "@/components/ui";
import { formatUZS } from "@/lib/format";
import { getTripData } from "@/lib/trip";

export const dynamic = "force-dynamic";

export default async function DestinationsPage() {
  const data = await getTripData();

  return (
    <main className={styles.page}>
      <PageHeader
        eyebrow="Explore"
        title="Places to visit"
        description="Every city and every spot on the route, with photos, entry fees, opening hours and the cheapest way to get around. Nothing is hidden: spots without a confirmed fee say so."
      />

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {data.destinations.map((dest) => {
          const spots = data.places.filter((p) => p.destinationId === dest.id);
          const visited = spots.filter((p) => p.visited).length;
          const paidTotal = spots.reduce((sum, p) => sum + (p.entryFee ?? 0), 0);
          const unknown = spots.filter((p) => p.entryFee === null).length;

          return (
            <Link
              key={dest.id}
              href={`/destinations/${dest.id}`}
              className={`${styles.card} group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg`}
            >
              <div className="relative h-48">
                <PlaceImage src={dest.imageUrl} alt={dest.name} className="h-full w-full" emoji="🏙️" />
                <div className="absolute left-3 top-3">
                  <Badge tone="stone">Day {dest.dayNumber}</Badge>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-bold text-stone-900 group-hover:text-teal-800">{dest.name}</h2>
                  <Badge tone="teal">{visited}/{spots.length} visited</Badge>
                </div>
                <p className="mt-0.5 text-xs text-stone-500">{dest.region}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600">{dest.summary}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4 text-xs">
                  <Badge tone="rose">Paid spots total: {formatUZS(paidTotal)} p.p.</Badge>
                  {unknown > 0 && <Badge tone="amber">{unknown} fee to check</Badge>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
