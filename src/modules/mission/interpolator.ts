import type { Waypoint, InterpolatedPoint } from './types';
import type { GeoCoordinate } from '../geo/types';
import { haversineDistance, bearing } from '../geo/utils';

export interface Segment {
  from: Waypoint;
  to: Waypoint;
  distance: number;
}

export function buildSegments(waypoints: Waypoint[]): Segment[] {
  const segs: Segment[] = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const from = waypoints[i];
    const to = waypoints[i + 1];
    segs.push({ from, to, distance: haversineDistance(from.coordinate, to.coordinate) });
  }
  return segs;
}

export function totalDistance(segments: Segment[]): number {
  return segments.reduce((s, seg) => s + seg.distance, 0);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpCoord(a: GeoCoordinate, b: GeoCoordinate, t: number): GeoCoordinate {
  return {
    lat: lerp(a.lat, b.lat, t),
    lng: lerp(a.lng, b.lng, t),
    alt: lerp(a.alt, b.alt, t),
  };
}

export function interpolatePath(waypoints: Waypoint[], totalProgress: number): InterpolatedPoint | null {
  if (waypoints.length === 0) return null;
  if (waypoints.length === 1) {
    return { coordinate: waypoints[0].coordinate, progress: 0, segmentIndex: 0, heading: 0 };
  }
  const segs = buildSegments(waypoints);
  const total = totalDistance(segs);
  if (total === 0) {
    return { coordinate: waypoints[0].coordinate, progress: 0, segmentIndex: 0, heading: 0 };
  }
  const target = totalProgress * total;
  let acc = 0;
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    if (acc + seg.distance >= target) {
      const localT = seg.distance === 0 ? 0 : (target - acc) / seg.distance;
      const coord = lerpCoord(seg.from.coordinate, seg.to.coordinate, localT);
      const hdg = bearing(seg.from.coordinate, seg.to.coordinate);
      return { coordinate: coord, progress: totalProgress, segmentIndex: i, heading: hdg };
    }
    acc += seg.distance;
  }
  const last = segs[segs.length - 1];
  return {
    coordinate: last.to.coordinate,
    progress: 1,
    segmentIndex: segs.length - 1,
    heading: bearing(last.from.coordinate, last.to.coordinate),
  };
}

export function samplePath(waypoints: Waypoint[], samples: number): InterpolatedPoint[] {
  const out: InterpolatedPoint[] = [];
  for (let i = 0; i <= samples; i++) {
    const pt = interpolatePath(waypoints, i / samples);
    if (pt) out.push(pt);
  }
  return out;
}

export function sampleDense(waypoints: Waypoint[], metersPerSample = 5): InterpolatedPoint[] {
  const segs = buildSegments(waypoints);
  const total = totalDistance(segs);
  const n = Math.max(2, Math.ceil(total / metersPerSample));
  return samplePath(waypoints, n);
}
