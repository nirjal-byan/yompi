"use client";

import { useCurrency } from "./currency-provider";

export function Money({ amountNpr }: { amountNpr: number }) {
  const { format } = useCurrency();

  return <>{format(amountNpr)}</>;
}
