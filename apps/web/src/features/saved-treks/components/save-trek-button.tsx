"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useSavedTrek } from "../hooks/use-saved-trek";

const SAVE_BUTTON_CLASS = "h-10 gap-2 px-4";

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden
      className={cn(filled && "text-red-600")}
    >
      <path
        d="M12 20.5s-7.5-4.6-9.3-9.4C1.6 8 3.4 4.8 6.6 4.8c2 0 3.6 1.2 5.4 3.2 1.8-2 3.4-3.2 5.4-3.2 3.2 0 5 3.2 3.9 6.3-1.8 4.8-9.3 9.4-9.3 9.4z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SaveTrekButton({ slug }: { slug: string }) {
  const { status, saved, busy, failed, toggle } = useSavedTrek(slug);

  if (status === "unavailable") return null;

  if (status === "signed-out") {
    return (
      <ButtonLink href="/join" variant="soft" className={SAVE_BUTTON_CLASS}>
        <Heart filled={false} />
        Sign in to save
      </ButtonLink>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        variant="soft"
        className={SAVE_BUTTON_CLASS}
        onClick={toggle}
        disabled={status === "loading" || busy}
        aria-pressed={saved}
      >
        <Heart filled={saved} />
        {saved ? "Saved" : "Save trek"}
      </Button>
      {failed && (
        <p role="alert" className="text-xs text-muted">
          That didn&apos;t save. Please try again.
        </p>
      )}
    </div>
  );
}
