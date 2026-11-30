function formatAmount(value: number) {
  return value.toLocaleString("pl-PL");
}

export function getPriceRangeText(minPrice: number, maxPrice: number) {
  return minPrice === maxPrice
    ? `${formatAmount(minPrice)} zł`
    : `od ${formatAmount(minPrice)} do ${formatAmount(maxPrice)} zł`;
}
