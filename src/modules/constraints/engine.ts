import type { FlightMission, ConstraintViolation } from '../mission/types';
import { DEFAULT_CONTEXT, type ConstraintContext } from './types';
import { checkNoFlyZones } from './nofly';
import { checkAltitudeLimits } from './altitude';
import { checkCollisionPlaceholder } from './collision';
import { computeStats } from '../mission/MissionModel';

export interface EngineResult {
  violations: ConstraintViolation[];
  hasErrors: boolean;
  hasWarnings: boolean;
  summary: {
    errors: number;
    warnings: number;
  };
}

export function runConstraintsCheck(
  mission: FlightMission,
  ctx: ConstraintContext = DEFAULT_CONTEXT,
): EngineResult {
  const violations: ConstraintViolation[] = [];
  violations.push(...checkNoFlyZones(mission.waypoints, mission.noFlyZones));
  violations.push(...checkAltitudeLimits(mission.waypoints, ctx));
  violations.push(...checkCollisionPlaceholder(mission.waypoints, ctx));

  const stats = computeStats(mission);
  if (stats.estimatedBattery < 15) {
    violations.push({
      type: 'battery',
      severity: stats.estimatedBattery < 5 ? 'error' : 'warning',
      message: `预估剩余电量 ${stats.estimatedBattery.toFixed(1)}%，电量不足`,
    });
  }

  const errors = violations.filter((v) => v.severity === 'error').length;
  const warnings = violations.filter((v) => v.severity === 'warning').length;
  return {
    violations,
    hasErrors: errors > 0,
    hasWarnings: warnings > 0,
    summary: { errors, warnings },
  };
}
