import type { Metadata } from "next";
import { Suspense } from "react";
import { isSampleSource } from "@yompi/shared";
import { SampleDataBanner } from "@/components/ui/sample-data-banner";
import { BreadcrumbTrail } from "@/features/treks/components/breadcrumb-trail";
import { StaysExplorer } from "@/features/stays/components/stays-explorer";
import { findTrekImage } from "@/features/treks/lib/trek-image";
import { getTrekImageCredits } from "@/services/reference/reference";
import { getStays } from "@/services/stays/stays";
import { getTrekPhotos } from "@/services/treks/treks";

export const metadata: Metadata = { title: "Stays" };

async function StayList() {
  const [stays, photos, credits] = await Promise.all([
    getStays().catch(() => null),
    getTrekPhotos().catch(() => []),
    getTrekImageCredits().catch(() => []),
  ]);

  if (!stays) return <p className="text-muted">Stays could not be loaded right now.</p>;
  if (stays.length === 0) {
    return (
      <p className="border border-border-soft bg-surface p-6 text-sm text-muted rounded-xl">
        No stays have been added yet. We only list teahouses and lodges that come with a source.
      </p>
    );
  }

  return (
    <>
      {stays.some((stay) => isSampleSource(stay.source.url)) && (
        <SampleDataBanner>
          Stays named &ldquo;Sample Teahouse&rdquo; and their prices are invented. Do not book or
          budget from them.
        </SampleDataBanner>
      )}
      <StaysExplorer
        stays={stays}
        images={Object.fromEntries(
          stays.map(({ trekSlug }) => [trekSlug, findTrekImage(trekSlug, photos, credits)]),
        )}
      />
    </>
  );
}

export default function StaysPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-6 px-6 py-8">
      <BreadcrumbTrail items={[{ label: "Explore Nepal", href: "/" }, { label: "Stays" }]} />
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          Where to rest your legs.
        </h1>
        <p className="text-muted">Teahouses and lodges along each trek, with cited sources.</p>
      </header>
      <Suspense fallback={<p className="text-muted">Loading stays…</p>}>
        <StayList />
      </Suspense>
    </main>
  );
}
