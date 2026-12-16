import type { StayInfo } from "@yompi/shared";
import { Money } from "@/components/shared/money";
import { ButtonLink } from "@/components/ui/button";
import { SourceNote } from "@/features/treks/components/source-note";
import { TrekPhoto } from "@/features/treks/components/trek-photo";
import { formatMetres } from "@/features/treks/lib/format";
import { TIER_LABEL } from "@/features/treks/lib/tiers";
import type { TrekImage } from "@/features/treks/lib/trek-image";
import { mapsUrl } from "../lib/maps-url";

export function StayCard({ stay, image }: { stay: StayInfo; image: TrekImage | null }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-soft bg-surface transition-shadow hover:shadow-lg">
      <div className="relative">
        <TrekPhoto
          image={image}
          alt={`${stay.trekName} area`}
          className="aspect-[4/3] min-h-0 rounded-none border-0"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm">
          Area photo
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-xs font-semibold text-accent">
          {[stay.tier && TIER_LABEL[stay.tier], stay.trekName].filter(Boolean).join(" · ")}
        </p>
        <h3 className="text-lg leading-snug font-semibold">{stay.name}</h3>
        <p className="text-sm text-muted">
          {stay.place}
          {stay.elevationM ? ` · ${formatMetres(stay.elevationM)}` : ""}
        </p>
        {stay.notes && <p className="line-clamp-3 text-sm text-muted">{stay.notes}</p>}
        <div className="mt-auto flex flex-col gap-3 pt-3">
          {stay.pricePerNightNpr !== null && (
            <p className="text-sm font-semibold">
              <Money amountNpr={stay.pricePerNightNpr} /> / night
            </p>
          )}
          <ButtonLink
            href={mapsUrl(stay)}
            target="_blank"
            rel="noopener noreferrer"
            variant="dark"
            className="h-10 w-full"
          >
            Go to Maps ↗
          </ButtonLink>
          <SourceNote source={stay.source} />
        </div>
      </div>
    </article>
  );
}
