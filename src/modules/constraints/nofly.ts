import type { Waypoint, NoFlyZone, ConstraintViolation, GeoCoordinate } from '../mission/types';
import { haversineDistance } from '../geo/utils';

function pointInPolygon(point: GeoCoordinate, polygon: GeoCoordinate[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng, yi = polygon[i].lat;
    const xj = polygon[j].lng, yj = polygon[j].lat;
    const intersect =
      yi > point.lat !== yj > point.lat &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function checkWaypointAgainstZone(wp: Waypoint, zone: NoFlyZone): boolean {
  if (wp.coordinate.alt < zone.minAlt || wp.coordinate.alt > zone.maxAlt) return false;
  if (zone.type === 'circle' && zone.center && zone.radius) {
    return haversineDistance(wp.coordinate, zone.center) <= zone.radius;
  }
  if (zone.type === 'polygon' && zone.polygon) {
    return pointInPolygon(wp.coordinate, zone.polygon);
  }
  return false;
}

export function checkNoFlyZones(
  waypoints: Waypoint[],
  zones: NoFlyZone[],
): ConstraintViolation[] {
  const out: ConstraintViolation[] = [];
  for (const wp of waypoints) {
    for (const zone of zones) {
      if (checkWaypointAgainstZone(wp, zone)) {
        out.push({
          type: 'nofly',
          severity: zone.level === 'forbidden' ? 'error' : 'warning',
          waypointIndex: wp.index,
          message: `航点 ${wp.index + 1} 位于${zone.level === 'forbidden' ? '禁飞区' : '限制区'}「${zone.name}」内`,
          details: { zoneId: zone.id, zoneName: zone.name },
        });
      }
    }
  }
  return out;
}
