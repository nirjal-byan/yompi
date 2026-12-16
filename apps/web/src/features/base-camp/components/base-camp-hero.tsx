import { ButtonLink } from "@/components/ui/button";
import { TrekPhoto } from "@/features/treks/components/trek-photo";
import type { TrekImage } from "@/features/treks/lib/trek-image";

interface BaseCampHeroProps {
  name: string;
  email: string;
  isAdmin: boolean;
  image: TrekImage | null;
}

export function BaseCampHero({ name, email, isAdmin, image }: BaseCampHeroProps) {
  return (
    <section className="relative">
      <TrekPhoto
        image={image}
        alt="Himalayan mountain landscape"
        className="h-[230px] border-0"
        priority
      />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-start justify-center gap-1 rounded-2xl bg-gradient-to-r from-black/75 via-black/40 to-transparent p-6 text-white sm:px-8">
        <p className="text-xs font-semibold tracking-wide uppercase">Base Camp</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Namaste, {name}.</h1>
        <p className="max-w-md text-sm text-white/90">
          Your saved treks, plans and trail tools in one place.
        </p>
        <p className="text-xs break-all text-white/75">Signed in as {email}</p>
        <div className="pointer-events-auto mt-2 flex flex-wrap gap-2">
          <ButtonLink href="/treks" variant="outline" className="border-transparent">
            Find a trek
          </ButtonLink>
          {isAdmin && (
            <ButtonLink href="/admin" variant="dark">
              Admin panel
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}
