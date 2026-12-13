import { MascotSays } from "@/components/shared/mascot";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center justify-center gap-6 px-6 py-16">
      <MascotSays
        pose="oops"
        title="Oops, wrong trail!"
        action={
          <ButtonLink href="/treks" variant="dark" className="h-9 w-fit px-4">
            Back to treks
          </ButtonLink>
        }
      >
        I couldn&apos;t find that page. Let&apos;s hop back to somewhere I know.
      </MascotSays>
    </main>
  );
}
