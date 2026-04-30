import { formatNumber } from "@/lib/format";

/**
 * Tiered flat platform fee (₹) based on ride price.
 * <₹100 → ₹1 | ₹100–199 → ₹2 | ₹200–299 → ₹3 | ≥₹300 → ₹4
 */
export function getPlatformFee(price: number): number {
  if (price < 100) return 1;
  if (price < 200) return 2;
  if (price < 300) return 3;
  return 4;
}

/**
 * Returns the fee as a formatted percentage string (1 decimal place).
 */
export function getFeePercentage(price: number): string {
  const fee = getPlatformFee(price);
  if (price === 0) return "0.0%";
  return (
    formatNumber((fee / price) * 100, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }) + "%"
  );
}
