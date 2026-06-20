import type { GeoCoordinate } from '../geo/types';

export type WaypointActionType = 'photo' | 'hover' | 'yaw' | 'gimbal_pitch';

export interface WaypointAction {
  type: WaypointActionType;
  params: {
    hoverTime?: number;
    yawAngle?: number;
    gimbalPitch?: number;
    photoCount?: number;
  };
}

export type TurnMode = 'stop' | 'straight' | 'smooth';

export interface Waypoint {
  id: string;
  index: number;
  coordinate: GeoCoordinate;
  speed: number;
  actions: WaypointAction[];
  turnMode: TurnMode;
}

export interface NoFlyZone {
  id: string;
  name: string;
  type: 'circle' | 'polygon';
  center?: GeoCoordinate;
  radius?: number;
  polygon?: GeoCoordinate[];
  minAlt: number;
  maxAlt: number;
  level: 'warning' | 'forbidden';
}

export interface FlightMission {
  id: string;
  name: string;
  waypoints: Waypoint[];
  noFlyZones: NoFlyZone[];
  homePoint: GeoCoordinate;
  createdAt: string;
  updatedAt: string;
}

export type ViewMode = 'free' | 'first_person' | 'third_person';

export type ConstraintType = 'nofly' | 'altitude' | 'collision' | 'battery';
export type Severity = 'error' | 'warning';

export interface ConstraintViolation {
  type: ConstraintType;
  severity: Severity;
  waypointIndex?: number;
  message: string;
  details?: Record<string, any>;
}

export interface InterpolatedPoint {
  coordinate: GeoCoordinate;
  progress: number;
  segmentIndex: number;
  heading: number;
}

export interface MissionStats {
  totalDistance: number;
  estimatedTime: number;
  estimatedBattery: number;
  maxAltitude: number;
  minAltitude: number;
  waypointCount: number;
}
