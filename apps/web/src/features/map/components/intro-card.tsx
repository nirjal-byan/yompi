import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";

export function IntroCard({ onStart }: { onStart: () => void }) {
  return (
    <div className="w-[min(320px,100%)] border border-border bg-surface p-4 shadow-md sm:p-5">
      <Tag className="bg-primary/30 text-foreground">Your next chapter</Tag>
      <h2 className="mt-3 font-display text-2xl leading-tight font-semibold sm:text-3xl">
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
