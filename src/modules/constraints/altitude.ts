import type { Waypoint, ConstraintViolation } from '../mission/types';
import type { ConstraintContext } from './types';

export function checkAltitudeLimits(
  waypoints: Waypoint[],
  ctx: ConstraintContext,
): ConstraintViolation[] {
  const out: ConstraintViolation[] = [];
  for (const wp of waypoints) {
    if (wp.coordinate.alt > ctx.maxAltitude) {
      out.push({
        type: 'altitude',
        severity: 'error',
        waypointIndex: wp.index,
        message: `航点 ${wp.index + 1} 高度 ${wp.coordinate.alt.toFixed(1)}m 超过最大限高 ${ctx.maxAltitude}m`,
      });
    }
    if (wp.coordinate.alt < ctx.minAltitude) {
      out.push({
        type: 'altitude',
        severity: 'warning',
        waypointIndex: wp.index,
        message: `航点 ${wp.index + 1} 高度 ${wp.coordinate.alt.toFixed(1)}m 低于最低安全高度 ${ctx.minAltitude}m`,
      });
    }
  }
  return out;
}
