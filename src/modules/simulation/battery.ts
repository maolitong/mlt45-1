import type { FlightMission, MissionStats } from '../mission/types';
import { computeStats } from '../mission/MissionModel';

export interface BatteryEstimate {
  startPercent: number;
  endPercent: number;
  consumedPercent: number;
  hoverConsumption: number;
  travelConsumption: number;
  reserveRequired: number;
  safeToFly: boolean;
}

export function estimateBattery(
  mission: FlightMission,
  startPercent = 100,
  reservePercent = 20,
): BatteryEstimate {
  const stats: MissionStats = computeStats(mission);
  const travelConsumption = (stats.totalDistance / 1000) * 3;
  const hoverConsumption = (stats.estimatedTime / 60) * 2.5;
  const consumedPercent = Math.min(startPercent, travelConsumption + hoverConsumption);
  const endPercent = Math.max(0, startPercent - consumedPercent);
  const reserveRequired = startPercent * (reservePercent / 100);
  return {
    startPercent,
    endPercent,
    consumedPercent,
    hoverConsumption,
    travelConsumption,
    reserveRequired,
    safeToFly: endPercent >= reserveRequired,
  };
}
