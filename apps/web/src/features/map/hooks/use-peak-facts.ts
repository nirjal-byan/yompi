"use client";

import { useEffect, useState } from "react";
import type { PeakFactInfo } from "@yompi/shared";
import { getPeakFacts } from "@/services/reference/reference";

let cached: Promise<PeakFactInfo[]> | null = null;

function loadPeakFacts() {
  cached ??= getPeakFacts().catch(() => {
    cached = null;
    return [];
  });

  return cached;
}

export function usePeakFacts(): PeakFactInfo[] {
  const [facts, setFacts] = useState<PeakFactInfo[]>([]);

  useEffect(() => {
    let active = true;
    loadPeakFacts().then((loaded) => {
      if (active) setFacts(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return facts;
}
