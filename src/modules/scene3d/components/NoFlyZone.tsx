import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Billboard, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { COLORS } from '../materials';
import type { NoFlyZone as NoFlyZoneType } from '../../mission/types';
import type { GeoCoordinate } from '../../geo/types';
import { geoToLocal } from '../../geo/utils';

interface NoFlyZoneNodeProps {
  zone: NoFlyZoneType;
  origin: GeoCoordinate;
}

export function NoFlyZoneNode({ zone, origin }: NoFlyZoneNodeProps) {
  const ref = useRef<THREE.Group>(null);
  const color = zone.level === 'forbidden' ? COLORS.noflyForbidden : COLORS.noflyWarning;

  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.children.forEach((c, i) => {
        if (c instanceof THREE.Mesh) {
          const mat = c.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.12 + Math.sin(performance.now() * 0.0015 + i) * 0.04;
        }
      });
    }
    void dt;
  });

  const content = useMemo(() => {
    if (zone.type === 'polygon' && zone.polygon && zone.polygon.length >= 3) {
      return <PolygonZone polygon={zone.polygon} origin={origin} color={color} maxAlt={zone.maxAlt} />;
    }
    if (zone.type === 'circle' && zone.center && zone.radius) {
      return <CircleZone center={zone.center} radius={zone.radius} origin={origin} color={color} maxAlt={zone.maxAlt} />;
    }
    return null;
  }, [zone, origin, color]);

  const center = useMemo(() => {
    if (zone.type === 'polygon' && zone.polygon) {
      const avg = zone.polygon.reduce(
        (acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng, alt: acc.alt + p.alt }),
        { lat: 0, lng: 0, alt: 0 },
      );
      const n = zone.polygon.length;
      return { lat: avg.lat / n, lng: avg.lng / n, alt: zone.maxAlt };
    }
    if (zone.type === 'circle' && zone.center) {
      return { ...zone.center, alt: zone.maxAlt };
    }
    return origin;
  }, [zone, origin]);
  const labelPos = geoToLocal(center, origin);

  return (
    <group ref={ref}>
      {content}
      <Billboard position={[labelPos.x, zone.maxAlt + 8, labelPos.z]}>
        <Text fontSize={3} color={zone.level === 'forbidden' ? '#ff8899' : '#ffcc88'} anchorX="center" anchorY="middle" outlineWidth={0.15} outlineColor="#000000">
          {zone.name}
        </Text>
      </Billboard>
    </group>
  );
}

function PolygonZone({ polygon, origin, color, maxAlt }: { polygon: GeoCoordinate[]; origin: GeoCoordinate; color: number; maxAlt: number }) {
  const { shape, geometry, edgeGeo } = useMemo(() => {
    const pts = polygon.map((c) => {
      const p = geoToLocal(c, origin);
      return new THREE.Vector2(p.x, p.z);
    });
    const shape = new THREE.Shape(pts);
    const extrude = new THREE.ExtrudeGeometry(shape, { depth: maxAlt, bevelEnabled: false });
    extrude.rotateX(-Math.PI / 2);
    const edge = new THREE.EdgesGeometry(extrude);
    return { shape, geometry: extrude, edgeGeo: edge };
  }, [polygon, origin, maxAlt]);
  void shape;
  return (
    <group position={[0, maxAlt / 2, 0]}>
      <mesh geometry={geometry as any}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} transparent opacity={0.15} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <lineSegments geometry={edgeGeo as any}>
        <lineBasicMaterial color={color} transparent opacity={0.8} />
      </lineSegments>
    </group>
  );
}

function CircleZone({ center, radius, origin, color, maxAlt }: { center: GeoCoordinate; radius: number; origin: GeoCoordinate; color: number; maxAlt: number }) {
  const p = geoToLocal(center, origin);
  return (
    <group position={[p.x, maxAlt / 2, p.z]}>
      <mesh>
        <cylinderGeometry args={[radius, radius, maxAlt, 48, 1, true]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} transparent opacity={0.15} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}
