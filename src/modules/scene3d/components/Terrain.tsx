import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { COLORS } from '../materials';
import type { GeoCoordinate } from '../../geo/types';
import { geoToLocal } from '../../geo/utils';
import { generateTerrainHeightmap } from '../../geo/terrain';

interface TerrainProps {
  origin: GeoCoordinate;
  size?: number;
  resolution?: number;
}

export function Terrain({ origin, size = 600, resolution = 80 }: TerrainProps) {
  const { geometry, wireGeometry } = useMemo(() => {
    const spacing = size / (resolution - 1);
    const heightmap = generateTerrainHeightmap({
      size: resolution,
      scale: 1,
      origin,
      spacingMeters: spacing,
    });
    const geo = new THREE.PlaneGeometry(size, size, resolution - 1, resolution - 1);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j < resolution; j++) {
      for (let i = 0; i < resolution; i++) {
        pos.setY(j * resolution + i, heightmap[j * resolution + i]);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    const wire = new THREE.WireframeGeometry(geo);
    return { geometry: geo, wireGeometry: wire };
  }, [origin, size, resolution]);

  useFrame(() => {
    void 0;
  });

  return (
    <group>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          color={COLORS.terrain}
          flatShading
          metalness={0.1}
          roughness={0.9}
          transparent
          opacity={0.85}
        />
      </mesh>
      <lineSegments geometry={wireGeometry as any}>
        <lineBasicMaterial color={COLORS.terrainWire} transparent opacity={0.35} />
      </lineSegments>
      <gridHelper args={[size, 40, COLORS.grid, COLORS.grid]} position={[0, 0.02, 0]} />
    </group>
  );
}

export function SceneOrigin({ origin }: { origin: GeoCoordinate }) {
  const p = geoToLocal(origin, origin);
  return (
    <group position={[p.x, 0.05, p.z]}>
      <mesh>
        <cylinderGeometry args={[3, 3, 0.2, 32]} />
        <meshStandardMaterial color={COLORS.accent} emissive={COLORS.accentDim} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, 2, 0]}>
        <coneGeometry args={[0.5, 2, 4]} />
        <meshStandardMaterial color={COLORS.danger} emissive={COLORS.danger} emissiveIntensity={1} />
      </mesh>
    </group>
  );
}
