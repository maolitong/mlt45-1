export interface GeoCoordinate {
  lat: number;
  lng: number;
  alt: number;
}

export interface LocalPosition {
  x: number;
  y: number;
  z: number;
}

export interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export type GeoJSONType = 'Point' | 'LineString' | 'Polygon' | 'Feature' | 'FeatureCollection';

export interface GeoJSONPoint {
  type: 'Point';
  coordinates: [number, number, number?];
}

export interface GeoJSONLineString {
  type: 'LineString';
  coordinates: [number, number, number?][];
}

export interface GeoJSONPolygon {
  type: 'Polygon';
  coordinates: [number, number, number?][][];
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: GeoJSONPoint | GeoJSONLineString | GeoJSONPolygon;
  properties?: Record<string, any>;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

export type GeoJSONData = GeoJSONFeatureCollection | GeoJSONFeature | GeoJSONPoint | GeoJSONLineString | GeoJSONPolygon;
