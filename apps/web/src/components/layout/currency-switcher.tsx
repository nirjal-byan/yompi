"use client";

import { useCurrency } from "@/components/shared/currency-provider";
import { Dropdown } from "@/components/ui/dropdown";
import { CURRENCIES, type Currency } from "@/lib/currency";

const CURRENCY_LABEL: Record<Currency, string> = {
  NPR: "NPR (Rs)",
  USD: "USD ($)",
};

const OPTIONS = CURRENCIES.map((code) => ({ value: code, label: CURRENCY_LABEL[code] }));

export function CurrencySwitcher({ className = "" }: { className?: string }) {
  const { currency, setCurrency, rateAvailable } = useCurrency();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Dropdown label="Currency" value={currency} options={OPTIONS} onChange={setCurrency} />
      {currency === "USD" && !rateAvailable && (
        <span className="text-xs text-muted">Loading rate…</span>
      )}
    </div>
  );
}
