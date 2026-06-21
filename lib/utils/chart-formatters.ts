// Format angka dengan locale id-ID
export const formatNumber = (v: number | null | undefined, decimals = 2): string => {
  if (v === null || v === undefined) return "—";
  return v.toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
};

export const formatMultiplier = (v: number | null | undefined): string => {
  if (v === null || v === undefined) return "—";
  return `${formatNumber(v)}×`;
};

export const formatPercent = (v: number | null | undefined): string => {
  if (v === null || v === undefined) return "—";
  return `${formatNumber(v * 100, 1)}%`;
};

export const formatRupiah = (v: number | null | undefined): string => {
  if (v === null || v === undefined) return "—";
  return `Rp ${(v / 1e12).toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  })}T`;
};
