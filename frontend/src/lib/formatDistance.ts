export function formatDistance(distanceKm: number) {
  const distance = distanceKm < 1 ? "mniej niż 1" : distanceKm.toFixed(0);
  return `${distance} km od Ciebie`;
}
