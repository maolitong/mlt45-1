import type { FlightMission, Waypoint, NoFlyZone, MissionStats, WaypointAction } from './types';
import type { GeoCoordinate } from '../geo/types';
import { buildSegments, totalDistance } from './interpolator';

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function createMission(name = '未命名航线'): FlightMission {
  const now = new Date().toISOString();
  const origin: GeoCoordinate = { lat: 39.9042, lng: 116.4074, alt: 0 };
  return {
    id: uid(),
    name,
    waypoints: createDemoWaypoints(origin),
    noFlyZones: createDemoNoFlyZones(origin),
    homePoint: origin,
    createdAt: now,
    updatedAt: now,
  };
}

function createDemoWaypoints(origin: GeoCoordinate): Waypoint[] {
  const demo: Array<[number, number, number, number?]> = [
    [0, 0, 80],
    [80, -60, 100],
    [180, -40, 120],
    [220, 60, 90],
    [120, 120, 70],
    [0, 80, 60],
  ];
  const DEG_TO_RAD = Math.PI / 180;
  const EARTH_RADIUS = 6371000;
  const lat0 = origin.lat * DEG_TO_RAD;
  return demo.map(([x, z, alt, speed], i) => {
    const dLat = -z / EARTH_RADIUS;
    const dLng = x / (EARTH_RADIUS * Math.cos(lat0));
    return {
      id: uid(),
      index: i,
      coordinate: {
        lat: origin.lat + dLat * (180 / Math.PI),
        lng: origin.lng + dLng * (180 / Math.PI),
        alt,
      },
      speed: speed ?? 10,
      actions: i % 2 === 0 ? [{ type: 'photo', params: { photoCount: 1 } }] : [],
      turnMode: 'smooth',
    };
  });
}

function createDemoNoFlyZones(origin: GeoCoordinate): NoFlyZone[] {
  const DEG_TO_RAD = Math.PI / 180;
  const EARTH_RADIUS = 6371000;
  const lat0 = origin.lat * DEG_TO_RAD;
  const fromMeters = (x: number, z: number): GeoCoordinate => {
    const dLat = -z / EARTH_RADIUS;
    const dLng = x / (EARTH_RADIUS * Math.cos(lat0));
    return { lat: origin.lat + dLat * (180 / Math.PI), lng: origin.lng + dLng * (180 / Math.PI), alt: 0 };
  };
  return [
    {
      id: uid(),
      name: '核心禁飞区',
      type: 'polygon',
      polygon: [
        fromMeters(50, 0),
        fromMeters(120, 40),
        fromMeters(100, 100),
        fromMeters(30, 80),
      ],
      minAlt: 0,
      maxAlt: 150,
      level: 'forbidden',
    },
    {
      id: uid(),
      name: '限高警告区',
      type: 'polygon',
      polygon: [
        fromMeters(-40, 20),
        fromMeters(30, 60),
        fromMeters(-10, 130),
        fromMeters(-80, 90),
      ],
      minAlt: 0,
      maxAlt: 80,
      level: 'warning',
    },
  ];
}

export function reindexWaypoints(wps: Waypoint[]): Waypoint[] {
  return wps.map((w, i) => ({ ...w, index: i }));
}

export function addAction(wp: Waypoint, action: WaypointAction): Waypoint {
  return { ...wp, actions: [...wp.actions, action] };
}

export function removeAction(wp: Waypoint, idx: number): Waypoint {
  const next = wp.actions.slice();
  next.splice(idx, 1);
  return { ...wp, actions: next };
}

export function updateAction(wp: Waypoint, idx: number, patch: Partial<WaypointAction>): Waypoint {
  const next = wp.actions.slice();
  next[idx] = { ...next[idx], ...patch, params: { ...next[idx].params, ...(patch.params ?? {}) } };
  return { ...wp, actions: next };
}

export function computeStats(mission: FlightMission): MissionStats {
  const { waypoints } = mission;
  if (waypoints.length < 2) {
    return {
      totalDistance: 0,
      estimatedTime: 0,
      estimatedBattery: 100,
      maxAltitude: waypoints[0]?.coordinate.alt ?? 0,
      minAltitude: waypoints[0]?.coordinate.alt ?? 0,
      waypointCount: waypoints.length,
    };
  }
  const segs = buildSegments(waypoints);
  const dist = totalDistance(segs);
  let totalTime = 0;
  for (const s of segs) {
    const speed = Math.max(1, (s.from.speed + s.to.speed) / 2);
    totalTime += s.distance / speed;
    for (const a of s.from.actions) {
      if (a.type === 'hover') totalTime += a.params.hoverTime ?? 0;
    }
  }
  for (const a of waypoints[waypoints.length - 1].actions) {
    if (a.type === 'hover') totalTime += a.params.hoverTime ?? 0;
  }
  const alts = waypoints.map((w) => w.coordinate.alt);
  const battery = Math.max(0, Math.min(100, 100 - (totalTime / 60) * 2.5 - (dist / 1000) * 3));
  return {
    totalDistance: dist,
    estimatedTime: totalTime,
    estimatedBattery: battery,
    maxAltitude: Math.max(...alts),
    minAltitude: Math.min(...alts),
    waypointCount: waypoints.length,
  };
}
