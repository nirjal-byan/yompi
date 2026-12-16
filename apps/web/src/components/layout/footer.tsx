import { TourReplayButton } from "./tour-replay-button";

export function Footer() {
  return (
    <footer className="border-t border-border-soft bg-surface-muted">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-x-4 gap-y-1 min-h-10 px-4 py-2 sm:px-6 text-xs font-medium text-muted">
        <span>Yompi / Your Himalayan Buddy</span>
        <span className="normal-case">Concept preview · Not live trail advice</span>
        <a
          href="https://www.exchangerate-api.com"
          target="_blank"
          rel="noopener noreferrer"
          className="normal-case underline"
        >
          Rates by ExchangeRate-API
        </a>
        <TourReplayButton />
        <span className="normal-case">Help &amp; safety ↗</span>
      </div>
    </footer>
  );
}
