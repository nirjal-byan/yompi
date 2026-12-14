export const CURRENCIES = ["NPR", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const DEFAULT_CURRENCY: Currency = "NPR";

const WHOLE_DOLLAR_FROM = 10;

export function isCurrency(value: unknown): value is Currency {
  return CURRENCIES.includes(value as Currency);
}

export function formatMoney(
  amountNpr: number,
  currency: Currency,
  nprPerUsd: number | null,
): string {
  if (currency === "USD" && nprPerUsd !== null && nprPerUsd > 0) {
    const usd = amountNpr / nprPerUsd;
    const digits = usd >= WHOLE_DOLLAR_FROM ? 0 : 2;

    return `≈ $${usd.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
  }

  return `NPR ${amountNpr.toLocaleString("en-US")}`;
}
