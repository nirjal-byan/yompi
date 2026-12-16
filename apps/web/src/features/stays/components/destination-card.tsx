import Link from "next/link";
import { TrekPhoto } from "@/features/treks/components/trek-photo";
import type { TrekImage } from "@/features/treks/lib/trek-image";
import type { Destination } from "../lib/destinations";

export function DestinationCard({
  destination,
  image,
}: {
  destination: Destination;
  image: TrekImage | null;
}) {
  const { slug, name, region, stayCount } = destination;

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border-soft bg-surface transition-shadow hover:shadow-lg">
      <TrekPhoto
        image={image}
        alt={`${name} landscape`}
        className="aspect-[4/3] min-h-0 rounded-none border-0"
      />
      <div className="flex flex-col gap-1 p-4">
        <p className="text-xs font-semibold text-accent">{region}</p>
        <h2 className="text-lg leading-snug font-semibold">
          <Link href={`/stays?trek=${slug}`} className="after:absolute after:inset-0">
            {name}
          </Link>
        </h2>
        <p className="text-sm text-muted">
          {stayCount} {stayCount === 1 ? "stay" : "stays"} →
        </p>
      </div>
    </article>
  );
}
