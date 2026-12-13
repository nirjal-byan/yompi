import type { TrekPhotoInfo, TrekSummary } from "@yompi/shared";
import { type TrekImage, findTrekImage } from "../lib/trek-image";
import { BreadcrumbTrail } from "./breadcrumb-trail";
import { TreksExplorer } from "./treks-explorer";

function imagesBySlug(
  treks: TrekSummary[],
  photos: TrekPhotoInfo[],
): Record<string, TrekImage | null> {
  return Object.fromEntries(treks.map((trek) => [trek.slug, findTrekImage(trek.slug, photos)]));
}

export function TreksOverview({
  treks,
  photos,
}: {
  treks: TrekSummary[];
  photos: TrekPhotoInfo[];
}) {
  return (
    <div className="flex flex-col gap-6">
      <BreadcrumbTrail items={[{ label: "Explore Nepal", href: "/" }, { label: "Treks" }]} />
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Treks in Nepal</h1>
        <p className="text-muted">Compare the challenge, not just the view.</p>
      </div>
      <TreksExplorer treks={treks} images={imagesBySlug(treks, photos)} />
    </div>
  );
}
