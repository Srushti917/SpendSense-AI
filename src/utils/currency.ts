import { CurrencyCode } from '../types';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee (INR ₹)', locale: 'en-IN', decimals: 0 },
  USD: { code: 'USD', symbol: '$', label: 'US Dollar (USD $)', locale: 'en-US', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro (EUR €)', locale: 'de-DE', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (GBP £)', locale: 'en-GB', decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', label: 'Japanese Yen (JPY ¥)', locale: 'ja-JP', decimals: 0 },
};

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'INR',
  options?: { compact?: boolean; showDecimals?: boolean }
): string {
  const meta = CURRENCIES[currency] || CURRENCIES.INR;
  const absVal = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (options?.compact && absVal >= 1000) {
    if (currency === 'INR') {
      if (absVal >= 10000000) return `${sign}${meta.symbol}${(absVal / 10000000).toFixed(2)}Cr`;
      if (absVal >= 100000) return `${sign}${meta.symbol}${(absVal / 100000).toFixed(2)}L`;
      if (absVal >= 1000) return `${sign}${meta.symbol}${(absVal / 1000).toFixed(1)}k`;
    } else {
      if (absVal >= 1000000) return `${sign}${meta.symbol}${(absVal / 1000000).toFixed(2)}M`;
      if (absVal >= 1000) return `${sign}${meta.symbol}${(absVal / 1000).toFixed(1)}k`;
    }
  }

  const hasFraction = Math.round(absVal * 100) % 100 !== 0;
  const maxFrac = options?.showDecimals === false ? 0 : hasFraction ? 2 : meta.decimals;
  const minFrac = options?.showDecimals ? 2 : hasFraction ? 2 : 0;

  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: meta.code,
      minimumFractionDigits: minFrac,
      maximumFractionDigits: Math.max(minFrac, maxFrac),
    }).format(amount);
  } catch {
    return `${sign}${meta.symbol}${absVal.toLocaleString()}`;
  }
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  return CURRENCIES[currency]?.symbol ?? '₹';
}
