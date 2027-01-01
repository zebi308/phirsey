export type Place = { latitude: number; longitude: number };

/** Reads "33.7205, 73.0563", which is how Google Maps copies a place. */
export function parsePlace(value: string): Place | null {
  const m = /^\(?\s*(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*\)?$/.exec(value.trim());
  if (!m) return null;
  const latitude = Number(m[1]), longitude = Number(m[2]);
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 ? { latitude, longitude } : null;
}
export const showPlace = (p: Place) => `${p.latitude.toFixed(6)}, ${p.longitude.toFixed(6)}`;
