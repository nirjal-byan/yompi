import Link from "next/link";
import type { TrekSummary } from "@yompi/shared";
import { TrekPhoto } from "@/features/treks/components/trek-photo";
import { formatDays, formatMetres } from "@/features/treks/lib/format";
import type { TrekImage } from "@/features/treks/lib/trek-image";

export interface TrekTile {
  trek: TrekSummary;
  image: TrekImage | null;
}

export function TrekTiles({ tiles }: { tiles: TrekTile[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tiles.map(({ trek, image }) => (
        <li
          key={trek.slug}
          className="relative flex flex-col overflow-hidden rounded-2xl border border-border-soft transition-shadow hover:shadow-lg"
        >
          <TrekPhoto
            image={image}
            alt={`${trek.name} landscape`}
            className="aspect-[4/3] min-h-0 rounded-none border-0"
          />
          <div className="flex flex-col gap-0.5 p-3">
            <p className="text-xs font-semibold text-accent">{trek.region}</p>
            <h3 className="truncate text-sm font-semibold">
              <Link href={`/treks/${trek.slug}`} className="after:absolute after:inset-0">
                {trek.name}
              </Link>
            </h3>
            <p className="text-xs text-muted">
              {formatDays(trek)}
              {trek.highestPointM ? ` · ${formatMetres(trek.highestPointM)}` : ""}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
