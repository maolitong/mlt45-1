import type { GeoCoordinate, LocalPosition, GeoBounds } from './types';

const EARTH_RADIUS = 6371000;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function haversineDistance(a: GeoCoordinate, b: GeoCoordinate): number {
  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;
  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;

  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h));
}

export function bearing(a: GeoCoordinate, b: GeoCoordinate): number {
  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return Math.atan2(y, x) * RAD_TO_DEG;
}

export function geoToLocal(coord: GeoCoordinate, origin: GeoCoordinate): LocalPosition {
  const dLat = (coord.lat - origin.lat) * DEG_TO_RAD;
  const dLng = (coord.lng - origin.lng) * DEG_TO_RAD;
  const lat0 = origin.lat * DEG_TO_RAD;

  const x = dLng * EARTH_RADIUS * Math.cos(lat0);
  const y = coord.alt;
  const z = -dLat * EARTH_RADIUS;

  return { x, y, z };
}

export function localToGeo(pos: LocalPosition, origin: GeoCoordinate): GeoCoordinate {
  const lat0 = origin.lat * DEG_TO_RAD;
  const dLat = -pos.z / EARTH_RADIUS;
  const dLng = pos.x / (EARTH_RADIUS * Math.cos(lat0));

  return {
    lat: origin.lat + dLat * RAD_TO_DEG,
    lng: origin.lng + dLng * RAD_TO_DEG,
    alt: pos.y,
  };
}

export function computeBounds(coords: GeoCoordinate[]): GeoBounds | null {
  if (coords.length === 0) return null;
  let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
  for (const c of coords) {
    if (c.lat < minLat) minLat = c.lat;
    if (c.lat > maxLat) maxLat = c.lat;
    if (c.lng < minLng) minLng = c.lng;
    if (c.lng > maxLng) maxLng = c.lng;
  }
  return { minLat, maxLat, minLng, maxLng };
}

export function centerOfBounds(bounds: GeoBounds): GeoCoordinate {
  return {
    lat: (bounds.minLat + bounds.maxLat) / 2,
    lng: (bounds.minLng + bounds.maxLng) / 2,
    alt: 0,
  };
}

export function formatCoord(c: GeoCoordinate, digits = 6): string {
  return `${c.lat.toFixed(digits)}, ${c.lng.toFixed(digits)}, ${c.alt.toFixed(1)}m`;
}
