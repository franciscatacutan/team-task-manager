const numberFormatter = new Intl.NumberFormat("en", {
  maximumFractionDigits: 1,
});

export const formatNumber = (value: number) => numberFormatter.format(value);
export const formatPercent = (value: number) => `${formatNumber(value)}%`;
export const clampPercent = (value: number) =>
  Math.min(Math.max(value, 0), 100);
