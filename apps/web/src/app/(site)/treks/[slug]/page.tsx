import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { conditionsForTrek } from "@/features/conditions/lib/conditions-for-trek";
import { getConditions } from "@/services/conditions/conditions";
import { TrekDetail } from "@/features/treks/components/trek-detail";
import { findTrekImage } from "@/features/treks/lib/trek-image";
import { getCityTransfer, getTrekImageCredits } from "@/services/reference/reference";
import { getTrekInfo, getTrekItinerary, getTrekPhotos, getTreks } from "@/services/treks/treks";

interface TrekPageProps {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = { title: "Trek details" };

async function TrekDetails({ params }: TrekPageProps) {
  const { slug } = await params;
  const treks = await getTreks().catch(() => []);
  const trek = treks.find((candidate) => candidate.slug === slug);
  if (!trek) notFound();

  const [info, itinerary, conditions, photos, credits, transfer] = await Promise.all([
    getTrekInfo(trek.slug).catch(() => null),
    getTrekItinerary(trek.slug).catch(() => []),
    getConditions().catch(() => null),
    getTrekPhotos().catch(() => []),
    getTrekImageCredits().catch(() => []),
    getCityTransfer().catch(() => ({ options: [], source: null })),
  ]);

  return (
    <TrekDetail
      trek={trek}
      info={info}
      itinerary={itinerary}
      image={findTrekImage(trek.slug, photos, credits)}
      transfer={transfer}
      conditions={conditions && conditionsForTrek(conditions, trek.slug)}
    />
  );
}

export default function TrekPage(props: TrekPageProps) {
  return (
    <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <TrekDetails {...props} />
      </Suspense>
    </main>
  );
}
