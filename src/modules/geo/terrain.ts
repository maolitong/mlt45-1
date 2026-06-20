import type { GeoCoordinate } from './types';

export interface TerrainSample {
  elevation: number;
  source: 'stub' | 'api';
}

export function sampleTerrainStub(coord: GeoCoordinate): TerrainSample {
  const noise = Math.sin(coord.lat * 10) * Math.cos(coord.lng * 10) * 8
    + Math.sin(coord.lat * 3 + 1.5) * Math.cos(coord.lng * 2.5) * 15
    + Math.sin(coord.lat * 0.8) * Math.cos(coord.lng * 0.6) * 40;
  return {
    elevation: Math.max(0, 50 + noise),
    source: 'stub',
  };
}

export function sampleTerrainBatchStub(coords: GeoCoordinate[]): TerrainSample[] {
  return coords.map(sampleTerrainStub);
}

export interface TerrainHeightmapOptions {
  size: number;
  scale: number;
  origin: GeoCoordinate;
  spacingMeters: number;
}

export function generateTerrainHeightmap(opts: TerrainHeightmapOptions): Float32Array {
  const { size, scale, origin, spacingMeters } = opts;
  const data = new Float32Array(size * size);
  const DEG_TO_RAD = Math.PI / 180;
  const lat0 = origin.lat * DEG_TO_RAD;
  const EARTH_RADIUS = 6371000;

  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i - size / 2) * spacingMeters;
      const z = (j - size / 2) * spacingMeters;
      const dLat = -z / EARTH_RADIUS;
      const dLng = x / (EARTH_RADIUS * Math.cos(lat0));
      const coord: GeoCoordinate = {
        lat: origin.lat + dLat * (180 / Math.PI),
        lng: origin.lng + dLng * (180 / Math.PI),
        alt: 0,
      };
      const t = sampleTerrainStub(coord);
      data[j * size + i] = t.elevation / scale;
    }
  }
  return data;
}
