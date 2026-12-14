import type { StayInfo } from "@yompi/shared";
import { SourceNote } from "@/features/treks/components/source-note";
import { Money } from "@/components/shared/money";
import { formatMetres } from "@/features/treks/lib/format";
import { TIER_LABEL } from "@/features/treks/lib/tiers";

export function StayCard({ stay }: { stay: StayInfo }) {
  return (
    <article className="flex h-full flex-col gap-2 border border-border-soft bg-surface p-5 rounded-xl">
      <p className="text-xs font-medium text-accent">
        {[stay.tier && TIER_LABEL[stay.tier], stay.trekName].filter(Boolean).join(" · ")}
      </p>
      <h3 className="font-display text-2xl font-semibold">{stay.name}</h3>
      <p className="text-sm text-muted">
        {stay.place}
        {stay.elevationM ? ` · ${formatMetres(stay.elevationM)}` : ""}
      </p>
      {stay.notes && <p className="line-clamp-3 text-sm text-muted">{stay.notes}</p>}
      <div className="mt-auto flex flex-col gap-1 pt-3">
        {stay.pricePerNightNpr !== null && (
          <p className="text-sm font-semibold">
            <Money amountNpr={stay.pricePerNightNpr} /> / night
          </p>
        )}
        <SourceNote source={stay.source} />
      </div>
    </article>
  );
}
