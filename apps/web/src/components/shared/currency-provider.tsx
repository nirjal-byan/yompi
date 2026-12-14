"use client";

import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { type Currency, DEFAULT_CURRENCY, formatMoney, isCurrency } from "@/lib/currency";
import { getNprPerUsd } from "@/services/currency/rates";

const CURRENCY_KEY = "yompi-currency";
const RATE_KEY = "yompi-npr-per-usd";
const RATE_MAX_AGE_MS = 6 * 60 * 60 * 1000;

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  rateAvailable: boolean;
  format: (amountNpr: number) => string;
}

interface CachedRate {
  rate: number;
  savedAt: number;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readCurrency(): Currency {
  const stored = window.localStorage.getItem(CURRENCY_KEY);
  return isCurrency(stored) ? stored : DEFAULT_CURRENCY;
}

function readCachedRate(): number | null {
  try {
    const cached = JSON.parse(window.localStorage.getItem(RATE_KEY) ?? "null") as CachedRate | null;
    return cached && Date.now() - cached.savedAt < RATE_MAX_AGE_MS ? cached.rate : null;
  } catch {
    return null;
  }
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const currency = useSyncExternalStore(subscribe, readCurrency, () => DEFAULT_CURRENCY);
  const [nprPerUsd, setNprPerUsd] = useState<number | null>(null);

  useEffect(() => {
    if (currency !== "USD" || nprPerUsd !== null) return;

    const controller = new AbortController();
    const cached = readCachedRate();
    const request =
      cached !== null
        ? Promise.resolve(cached)
        : getNprPerUsd(controller.signal).then((rate) => {
            const entry: CachedRate = { rate, savedAt: Date.now() };
            window.localStorage.setItem(RATE_KEY, JSON.stringify(entry));
            return rate;
          });

    request.then(setNprPerUsd).catch(() => undefined);

    return () => controller.abort();
  }, [currency, nprPerUsd]);

  const setCurrency = useCallback((next: Currency) => {
    window.localStorage.setItem(CURRENCY_KEY, next);
    listeners.forEach((listener) => listener());
  }, []);

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      rateAvailable: nprPerUsd !== null,
      format: (amountNpr) => formatMoney(amountNpr, currency, nprPerUsd),
    }),
    [currency, nprPerUsd, setCurrency],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used inside CurrencyProvider");

  return context;
}
