import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";

interface IntroCardProps {
  onStart: () => void;
  onClose: () => void;
}

export function IntroCard({ onStart, onClose }: IntroCardProps) {
  return (
    <div className="relative w-[min(320px,100%)] rounded-2xl border border-border-soft bg-surface p-4 shadow-lg sm:p-5">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close intro"
        className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none hover:bg-surface-muted"
      >
        ×
      </button>
      <Tag>Your next chapter</Tag>
      <h2 className="mt-3 text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
        Let&apos;s explore
        <br />
        the Himalayas!
      </h2>
      <p className="mt-2 hidden text-sm text-muted sm:block">
        Drag the map, scroll to zoom and tap a highlighted peak to see how high it is.
      </p>
      <Button className="mt-3 w-full sm:mt-4" onClick={onStart}>
        Start with Annapurna →
      </Button>
    </div>
  );
}
