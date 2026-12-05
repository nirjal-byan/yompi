import { Suspense } from "react";
import { ExploreMap } from "@/features/map/components/explore-map";
import { getTreks } from "@/features/treks/services/treks-api";

interface HomeProps {
  searchParams: Promise<{ trail?: string }>;
}

async function MapWithSelection({ searchParams }: HomeProps) {
  const { trail } = await searchParams;
  const treks = await getTreks().catch(() => []);

  return <ExploreMap initialFeatureId={trail ?? null} treks={treks} />;
}

export default function Home(props: HomeProps) {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <MapWithSelection {...props} />
    </Suspense>
  );
}
