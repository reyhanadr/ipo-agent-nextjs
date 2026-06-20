import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format number to Indonesian Rupiah currency format.
 */
export function formatIDR(value: number | null | undefined): string {
  if (value === null || value === undefined) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format number to compact Indonesian Rupiah (e.g. Rp 2,5 T).
 */
export function formatIDRCompact(value: number | null | undefined): string {
  if (value === null || value === undefined) return "-";
  if (value >= 1e12) {
    return `Rp ${(value / 1e12).toFixed(2)} T`;
  }
  if (value >= 1e9) {
    return `Rp ${(value / 1e9).toFixed(2)} M`;
  }
  if (value >= 1e6) {
    return `Rp ${(value / 1e6).toFixed(2)} Jt`;
  }
  return formatIDR(value);
}

/**
 * Format generic numbers with local thousands separators.
 */
export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return "-";
  return new Intl.NumberFormat("id-ID").format(value);
}

