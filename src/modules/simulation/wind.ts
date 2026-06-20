export interface WindCondition {
  speed: number;
  direction: number;
}

export interface WindImpact {
  groundSpeedMultiplier: number;
  energyMultiplier: number;
  driftOffset: number;
  safeToFly: boolean;
  maxOperationalWind: number;
}

export const MAX_OPERATIONAL_WIND = 10;

export function estimateWindImpact(
  wind: WindCondition,
  headingDeg: number,
  airspeed: number,
): WindImpact {
  const deg2rad = Math.PI / 180;
  const windRad = wind.direction * deg2rad;
  const headingRad = headingDeg * deg2rad;
  const headwind = wind.speed * Math.cos(windRad - headingRad);
  const crosswind = Math.abs(wind.speed * Math.sin(windRad - headingRad));
  const groundSpeed = Math.max(1, airspeed - headwind);
  const groundSpeedMultiplier = groundSpeed / airspeed;
  const energyFactor = 1 + (headwind > 0 ? headwind * 0.05 : 0) + crosswind * 0.02;
  const energyMultiplier = Math.max(1, energyFactor);
  const driftOffset = crosswind * 2;
  return {
    groundSpeedMultiplier,
    energyMultiplier,
    driftOffset,
    safeToFly: wind.speed <= MAX_OPERATIONAL_WIND,
    maxOperationalWind: MAX_OPERATIONAL_WIND,
  };
}
