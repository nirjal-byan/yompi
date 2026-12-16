import Image from "next/image";
import Link from "next/link";
import { PhotoCredit } from "@/features/treks/components/trek-photo";
import { formatDays, formatMetres } from "@/features/treks/lib/format";
import type { TrekTile } from "./trek-tiles";

export function TrekRows({ tiles }: { tiles: TrekTile[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {tiles.map(({ trek, image }) => (
        <li
          key={trek.slug}
          className="relative flex items-center gap-3 rounded-2xl border border-border-soft p-2 transition-shadow hover:shadow-md"
        >
          <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
            {image && (
              <Image
                src={image.src}
                alt=""
                fill
                unoptimized={image.uploaded}
                sizes="96px"
                className="object-cover"
              />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">
              <Link href={`/treks/${trek.slug}`} className="after:absolute after:inset-0">
                {trek.name}
              </Link>
            </h3>
            <p className="truncate text-xs text-muted">
              {trek.region} · {formatDays(trek)}
              {trek.highestPointM ? ` · ${formatMetres(trek.highestPointM)}` : ""}
            </p>
            {image?.credit && (
              <p className="mt-1 line-clamp-2 text-[10px] leading-tight text-muted">
                <PhotoCredit credit={image.credit} />
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
