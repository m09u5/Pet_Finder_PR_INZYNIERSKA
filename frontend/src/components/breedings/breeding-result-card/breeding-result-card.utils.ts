export function getAvailableOffersText(count: number) {
  if (count === 1) return "1 dostępna oferta";

  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;
  const isFew = lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14);

  return isFew ? `${count} dostępne oferty` : `${count} dostępnych ofert`;
}
