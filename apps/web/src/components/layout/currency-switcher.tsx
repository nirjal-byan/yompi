"use client";

import { useCurrency } from "@/components/shared/currency-provider";
import { CURRENCIES, type Currency } from "@/lib/currency";

const CURRENCY_LABEL: Record<Currency, string> = {
  NPR: "NPR (Rs)",
  USD: "USD ($)",
};

export function CurrencySwitcher({ className = "" }: { className?: string }) {
  const { currency, setCurrency, rateAvailable } = useCurrency();

  return (
    <label className={`flex items-center gap-2 text-sm ${className}`}>
      <span className="sr-only">Currency</span>
      <select
        value={currency}
        onChange={(event) => setCurrency(event.target.value as Currency)}
        className="h-9 cursor-pointer rounded-full border border-border-soft bg-surface px-3 text-xs font-semibold hover:bg-surface-muted"
      >
        {CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {CURRENCY_LABEL[code]}
          </option>
        ))}
      </select>
      {currency === "USD" && !rateAvailable && (
        <span className="text-xs text-muted">Loading rate…</span>
      )}
    </label>
  );
}
