import Image from "next/image";
import { cn } from "@/lib/cn";
import type { TrekImage } from "../lib/trek-image";

interface TrekPhotoProps {
  image: TrekImage | null;
  alt: string;
  caption?: string;
  className?: string;
  priority?: boolean;
}

function CreditLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (!href) return <>{children}</>;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="relative z-10 underline">
      {children}
    </a>
  );
}

export function PhotoCredit({ credit }: { credit: NonNullable<TrekImage["credit"]> }) {
  const fromCommons = credit.sourceUrl?.includes("commons.wikimedia.org");

  return (
    <>
      Photo: <CreditLink href={credit.sourceUrl}>{credit.author}</CreditLink>,{" "}
      <CreditLink href={credit.licenseUrl}>{credit.license}</CreditLink>
      {fromCommons ? " via Wikimedia Commons" : ""}
    </>
  );
}

export function TrekPhoto({ image, alt, caption, className, priority = false }: TrekPhotoProps) {
  return (
    <figure
      className={cn(
        "relative min-h-[220px] overflow-hidden rounded-2xl border border-border-soft",
        className,
      )}
    >
      {image ? (
        <Image
          src={image.src}
          alt={alt}
          fill
          priority={priority}
          unoptimized={image.uploaded}
          sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-accent-soft to-surface-muted" />
      )}
      {(image?.credit || caption) && (
        <figcaption className="absolute right-0 bottom-0 left-0 line-clamp-2 bg-gradient-to-t from-black/70 to-transparent px-3 pt-6 pb-2 text-[10px] leading-tight text-white">
          {image?.credit ? <PhotoCredit credit={image.credit} /> : caption}
        </figcaption>
      )}
    </figure>
  );
}
