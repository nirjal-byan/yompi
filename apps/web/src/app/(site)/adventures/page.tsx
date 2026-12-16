import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import type { TrekSummary } from "@yompi/shared";
import { MascotSays } from "@/components/shared/mascot";
import { ButtonLink } from "@/components/ui/button";
import { BaseCampHero } from "@/features/base-camp/components/base-camp-hero";
import { QuickLinks } from "@/features/base-camp/components/quick-links";
import { StatTiles } from "@/features/base-camp/components/stat-tiles";
import { TrekRows } from "@/features/base-camp/components/trek-rows";
import { TrekTiles } from "@/features/base-camp/components/trek-tiles";
import { popularTreks, savedStats, starterTreks } from "@/features/base-camp/lib/saved-stats";
import { WelcomeSplash } from "@/features/auth/components/welcome-splash";
import { findTrekImage } from "@/features/treks/lib/trek-image";
import { getCurrentUser } from "@/services/auth/session";
import { getTrekImageCredits } from "@/services/reference/reference";
import { fetchSavedSlugs } from "@/services/saved-treks/saved-treks";
import { getTrekPhotos, getTreks } from "@/services/treks/treks";

const HERO_TREK_SLUG = "everest-base-camp";

export const metadata: Metadata = { title: "Base Camp" };

async function loadSavedSlugs() {
  const cookie = (await cookies()).toString();

  return fetchSavedSlugs({ headers: { cookie } });
}

async function BaseCamp() {
  const user = await getCurrentUser();
  if (!user) redirect("/join");

  const [slugs, treks, photos, credits] = await Promise.all([
    loadSavedSlugs().catch(() => null),
    getTreks().catch(() => []),
    getTrekPhotos().catch(() => []),
    getTrekImageCredits().catch(() => []),
  ]);

  const saved = treks.filter((trek) => slugs?.includes(trek.slug));
  const toTile = (trek: TrekSummary) => ({
    trek,
    image: findTrekImage(trek.slug, photos, credits),
  });

  return (
    <div className="flex flex-col gap-5">
      <BaseCampHero
        name={user.name}
        email={user.email}
        isAdmin={Boolean(user.isAdmin)}
        image={findTrekImage(HERO_TREK_SLUG, photos, credits)}
      />
      {slugs && <StatTiles stats={savedStats(saved)} />}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold tracking-tight">Short treks to try</h2>
          <TrekRows tiles={starterTreks(treks, saved).map(toTile)} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold tracking-tight">Saved treks</h2>
          {!slugs && <p className="text-muted">Your saved treks could not be loaded right now.</p>}
          {slugs && saved.length === 0 && (
            <MascotSays
              pose="think"
              title="Your pack is empty."
              className="rounded-2xl border border-dashed border-border p-4"
              action={
                <ButtonLink href="/treks" variant="dark" className="h-9 w-fit px-4">
                  Find your first trek
                </ButtonLink>
              }
            >
              Tap the heart on any trek and I&apos;ll keep it here for you.
            </MascotSays>
          )}
          {saved.length > 0 && <TrekRows tiles={saved.map(toTile)} />}
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Popular destinations</h2>
        <TrekTiles tiles={popularTreks(treks).map(toTile)} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Trail tools</h2>
        <QuickLinks />
      </section>
    </div>
  );
}

export default function BaseCampPage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-5">
      <Suspense fallback={null}>
        <WelcomeSplash />
      </Suspense>
      <Suspense fallback={<p className="text-muted">Loading your base camp…</p>}>
        <BaseCamp />
      </Suspense>
    </main>
  );
}
