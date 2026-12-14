import Link from "next/link";
import type { TrekSummary } from "@yompi/shared";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { estimateParts, formatDays, formatMetres, formatRoute } from "../lib/format";
import { TrekEstimate } from "./trek-estimate";
import type { TrekImage } from "../lib/trek-image";
import { TrekPhoto } from "./trek-photo";

interface TrekCardProps {
  trek: TrekSummary;
  image: TrekImage | null;
  comparing: boolean;
  compareFull: boolean;
  onToggleCompare: () => void;
}

export function TrekCard({ trek, image, comparing, compareFull, onToggleCompare }: TrekCardProps) {
  const route = formatRoute(trek);
  const estimate = estimateParts(trek);
  const facts = [formatDays(trek), trek.highestPointM && formatMetres(trek.highestPointM)];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border-soft bg-surface transition-shadow hover:shadow-lg">
      <div className="relative">
        <TrekPhoto
          image={image}
          alt={`${trek.name} landscape`}
          className="aspect-[4/3] min-h-0 rounded-none border-0"
        />
        <button
          type="button"
          onClick={onToggleCompare}
          disabled={!comparing && compareFull}
          aria-pressed={comparing}
          className={cn(
            "absolute top-3 right-3 z-10 h-8 rounded-full px-3 text-xs font-semibold shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60",
            comparing
              ? "bg-foreground text-background"
              : "bg-white text-foreground hover:bg-surface-muted",
          )}
        >
          {comparing ? "✓ Added" : "+ Compare"}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-xs font-semibold text-accent">{trek.region}</p>
        <h3 className="line-clamp-2 text-lg leading-snug font-semibold">
          <Link href={`/treks/${trek.slug}`} className="after:absolute after:inset-0">
            {trek.name}
          </Link>
        </h3>
        {route && <p className="truncate text-sm text-muted">{route}</p>}
        <p className="text-sm text-muted">{facts.filter(Boolean).join(" · ")}</p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-sm font-semibold">
            {estimate && <TrekEstimate estimate={estimate} />}
          </p>
          <ButtonLink
            href={`/treks/${trek.slug}`}
            variant="dark"
            className="relative z-10 h-9 shrink-0 px-4 whitespace-nowrap"
          >
            View trek
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
