import type { GeoCoordinate, GeoJSONData, GeoJSONFeature, GeoJSONFeatureCollection } from './types';
import type { Waypoint, NoFlyZone } from '../mission/types';

export interface ParseResult {
  waypoints: Waypoint[];
  noFlyZones: NoFlyZone[];
  warnings: string[];
}

function coordFromGeoJSON(arr: [number, number, number?]): GeoCoordinate {
  return {
    lng: arr[0],
    lat: arr[1],
    alt: arr[2] ?? 50,
  };
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function parseGeoJSON(data: GeoJSONData): ParseResult {
  const result: ParseResult = { waypoints: [], noFlyZones: [], warnings: [] };
  let features: GeoJSONFeature[] = [];

  if (data.type === 'FeatureCollection') {
    features = (data as GeoJSONFeatureCollection).features;
  } else if (data.type === 'Feature') {
    features = [data as GeoJSONFeature];
  } else {
    features = [{ type: 'Feature', geometry: data as any, properties: {} }];
  }

  let wpIndex = 0;

  for (const f of features) {
    const props = f.properties ?? {};
    const isNoFly = props.nofly || props.restricted || props['no-fly'];

    if (f.geometry.type === 'Point') {
      const coord = coordFromGeoJSON(f.geometry.coordinates);
      result.waypoints.push({
        id: uid(),
        index: wpIndex++,
        coordinate: coord,
        speed: props.speed ?? 10,
        actions: [],
        turnMode: props.turnMode ?? 'smooth',
      });
    } else if (f.geometry.type === 'LineString') {
      for (const c of f.geometry.coordinates) {
        const coord = coordFromGeoJSON(c);
        result.waypoints.push({
          id: uid(),
          index: wpIndex++,
          coordinate: coord,
          speed: props.speed ?? 10,
          actions: [],
          turnMode: props.turnMode ?? 'smooth',
        });
      }
    } else if (f.geometry.type === 'Polygon') {
      const ring = f.geometry.coordinates[0];
      if (ring && ring.length >= 3) {
        const polygon = ring.map(coordFromGeoJSON);
        result.noFlyZones.push({
          id: uid(),
          name: props.name ?? (isNoFly ? '禁飞区' : '限制区'),
          type: 'polygon',
          polygon,
          minAlt: props.minAlt ?? 0,
          maxAlt: props.maxAlt ?? 120,
          level: isNoFly ? 'forbidden' : 'warning',
        });
      }
    } else {
      result.warnings.push(`不支持的几何类型: ${f.geometry.type}`);
    }
  }

  result.waypoints.forEach((w, i) => { w.index = i; });
  return result;
}

export function parseKML(kmlText: string): ParseResult {
  const result: ParseResult = { waypoints: [], noFlyZones: [], warnings: [] };
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(kmlText, 'application/xml');
    const parseError = doc.querySelector('parsererror');
    if (parseError) {
      result.warnings.push('KML 解析错误');
      return result;
    }

    const placemarks = doc.querySelectorAll('Placemark');
    let wpIndex = 0;

    placemarks.forEach((pm) => {
      const nameEl = pm.querySelector('name');
      const name = nameEl?.textContent ?? '';
      const isNoFly = /禁飞|restricted|nofly/i.test(name);

      const point = pm.querySelector('Point > coordinates');
      if (point) {
        const coords = parseKmlCoords(point.textContent ?? '');
        if (coords.length > 0) {
          result.waypoints.push({
            id: uid(),
            index: wpIndex++,
            coordinate: coords[0],
            speed: 10,
            actions: [],
            turnMode: 'smooth',
          });
        }
      }

      const lineString = pm.querySelector('LineString > coordinates');
      if (lineString) {
        const coords = parseKmlCoords(lineString.textContent ?? '');
        for (const c of coords) {
          result.waypoints.push({
            id: uid(),
            index: wpIndex++,
            coordinate: c,
            speed: 10,
            actions: [],
            turnMode: 'smooth',
          });
        }
      }

      const polygon = pm.querySelector('Polygon outerBoundaryIs LinearRing coordinates, Polygon LinearRing coordinates');
      if (polygon) {
        const coords = parseKmlCoords(polygon.textContent ?? '');
        if (coords.length >= 3) {
          result.noFlyZones.push({
            id: uid(),
            name: name || '禁飞区',
            type: 'polygon',
            polygon: coords,
            minAlt: 0,
            maxAlt: 120,
            level: isNoFly ? 'forbidden' : 'warning',
          });
        }
      }
    });

    result.waypoints.forEach((w, i) => { w.index = i; });
  } catch (e) {
    result.warnings.push(`KML 解析异常: ${(e as Error).message}`);
  }
  return result;
}

function parseKmlCoords(text: string): GeoCoordinate[] {
  const out: GeoCoordinate[] = [];
  const parts = text.trim().split(/\s+/);
  for (const p of parts) {
    const vals = p.split(',').map(Number);
    if (vals.length >= 2 && !Number.isNaN(vals[0]) && !Number.isNaN(vals[1])) {
      out.push({ lng: vals[0], lat: vals[1], alt: vals[2] ?? 50 });
    }
  }
  return out;
}

export async function parseFile(file: File): Promise<ParseResult> {
  const name = file.name.toLowerCase();
  const text = await file.text();
  if (name.endsWith('.geojson') || name.endsWith('.json')) {
    try {
      const data = JSON.parse(text);
      return parseGeoJSON(data);
    } catch {
      return { waypoints: [], noFlyZones: [], warnings: ['GeoJSON 解析失败'] };
    }
  } else if (name.endsWith('.kml') || name.endsWith('.kmz')) {
    return parseKML(text);
  }
  return { waypoints: [], noFlyZones: [], warnings: [`不支持的文件格式: ${file.name}`] };
}
