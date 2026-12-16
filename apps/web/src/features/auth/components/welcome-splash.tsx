"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MascotSvg } from "@/components/shared/mascot-svg";

const WELCOME_PARAM = "welcome";
const SPLASH_MS = 2400;

export function WelcomeSplash() {
  const [visible, setVisible] = useState(useSearchParams().has(WELCOME_PARAM));

  useEffect(() => {
    if (!visible) return;

    window.history.replaceState(null, "", window.location.pathname);
    const timer = window.setTimeout(() => setVisible(false), SPLASH_MS);

    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="splash fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-background"
    >
      <span className="mascot-enter block w-40">
        <MascotSvg pose="wave" className="mascot-bob w-full" />
      </span>
      <p className="text-2xl font-bold tracking-tight">You&apos;re in! Let&apos;s hop.</p>
      <p className="text-sm text-muted">Packing your base camp…</p>
      <span className="h-1.5 w-48 overflow-hidden rounded-full bg-surface-muted">
        <span className="splash-bar block h-full bg-primary" />
      </span>
    </div>
  );
}
