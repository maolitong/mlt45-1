import type { Waypoint, ConstraintViolation } from '../mission/types';
import { sampleTerrainStub } from '../geo/terrain';
import type { ConstraintContext } from './types';

export const OBSTACLE_CLEARANCE_METERS = 15;

export function checkCollisionPlaceholder(
  waypoints: Waypoint[],
  ctx: ConstraintContext,
): ConstraintViolation[] {
  const out: ConstraintViolation[] = [];
  for (const wp of waypoints) {
    const terrain = sampleTerrainStub(wp.coordinate);
    const agl = wp.coordinate.alt - terrain.elevation;
    if (agl < OBSTACLE_CLEARANCE_METERS) {
      out.push({
        type: 'collision',
        severity: 'warning',
        waypointIndex: wp.index,
        message: `航点 ${wp.index + 1} 离地高度 ${agl.toFixed(1)}m 低于安全阈值 ${OBSTACLE_CLEARANCE_METERS}m（占位检测）`,
        details: { terrainElevation: terrain.elevation, agl, source: terrain.source },
      });
    }
  }
  void ctx;
  return out;
}
