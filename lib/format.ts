/**
 * Date and currency formatting utilities.
 *
 * All date/money display formatting goes here. Never inline
 * toLocaleString / toFixed calls in components — import from here.
 */

import { WALLET } from "@/lib/constants";

type DateInput = string | Date;

function toDate(input: DateInput): Date {
  return input instanceof Date ? input : new Date(input);
}

// ---------------------------------------------------------------------------
// Currency
// ---------------------------------------------------------------------------

/**
 * Format a numeric amount as ₹ with no decimal places.
 * Use for prices where cents don't matter (ride prices, wallet balance).
 * @example formatCurrency(1234) → "₹1,234"
 */
export function formatCurrency(amount: number): string {
  return (
    WALLET.CURRENCY_SYMBOL +
    new Intl.NumberFormat(WALLET.LOCALE, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  );
}

/**
 * Format a numeric amount as ₹ with exactly 2 decimal places.
 * Use for invoices and precise financial breakdowns.
 * @example formatCurrencyExact(1234.5) → "₹1,234.50"
 */
export function formatCurrencyExact(amount: number): string {
  return (
    WALLET.CURRENCY_SYMBOL +
    new Intl.NumberFormat(WALLET.LOCALE, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  );
}

// ---------------------------------------------------------------------------
// Date / Time
// ---------------------------------------------------------------------------

/**
 * Format a date as a human-readable time (e.g. "3:45 PM").
 */
export function formatTime(input: DateInput): string {
  return toDate(input).toLocaleTimeString(WALLET.LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Format a date as date + time (e.g. "1 Apr 2026, 3:45 PM").
 */
export function formatDateTime(input: DateInput): string {
  return toDate(input).toLocaleString(WALLET.LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Format a date as a short date (e.g. "1 Apr 2026").
 */
export function formatDate(input: DateInput): string {
  return toDate(input).toLocaleDateString(WALLET.LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Return a relative label for a date: "Today", "Yesterday", or the formatted date.
 */
export function formatRelativeDate(input: DateInput): string {
  const date = toDate(input);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return formatDate(input);
}

/**
 * Format a number with Indian locale formatting (no currency symbol).
 * Use when displaying a number alongside a separate currency icon.
 * @example formatNumber(1234.5) → "1,234.5"
 */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(WALLET.LOCALE, options).format(value);
}

/**
 * Greeting based on current hour: "Good morning", "Good afternoon", or "Good evening".
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
