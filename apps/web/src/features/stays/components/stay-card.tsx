import type { StayInfo } from "@yompi/shared";
import { Money } from "@/components/shared/money";
import { ButtonLink } from "@/components/ui/button";
import { SourceNote } from "@/features/treks/components/source-note";
import { formatMetres } from "@/features/treks/lib/format";
import { TIER_LABEL } from "@/features/treks/lib/tiers";
import { mapsUrl } from "../lib/maps-url";

export function StayCard({ stay }: { stay: StayInfo }) {
  return (
    <article className="flex h-full flex-col gap-1.5 rounded-2xl border border-border-soft bg-surface p-4 transition-shadow hover:shadow-lg">
      {stay.tier && <p className="text-xs font-semibold text-accent">{TIER_LABEL[stay.tier]}</p>}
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
    </article>
  );
}
