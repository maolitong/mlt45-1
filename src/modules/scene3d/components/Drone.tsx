import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { COLORS } from '../materials';
import type { Waypoint, ViewMode } from '../../mission/types';
import type { GeoCoordinate } from '../../geo/types';
import { geoToLocal } from '../../geo/utils';
import { interpolatePath } from '../../mission/interpolator';

interface DroneProps {
  waypoints: Waypoint[];
  origin: GeoCoordinate;
  progress: number;
  viewMode: ViewMode;
  fpvRef?: React.MutableRefObject<any>;
}

export function Drone({ waypoints, origin, progress, viewMode, fpvRef }: DroneProps) {
  const group = useRef<THREE.Group>(null);
  const prop1 = useRef<THREE.Mesh>(null);
  const prop2 = useRef<THREE.Mesh>(null);
  const prop3 = useRef<THREE.Mesh>(null);
  const prop4 = useRef<THREE.Mesh>(null);

  const state = useMemo(() => interpolatePath(waypoints, progress), [waypoints, progress]);
  const pos = useMemo(() => (state ? geoToLocal(state.coordinate, origin) : { x: 0, y: 30, z: 0 }), [state, origin]);
  const headingRad = useMemo(() => ((state?.heading ?? 0) * Math.PI) / 180, [state]);

  useFrame((_, dt) => {
    const rot = dt * 40;
    [prop1, prop2, prop3, prop4].forEach((r, i) => {
      if (r.current) r.current.rotation.y += (i % 2 === 0 ? 1 : -1) * rot;
    });
    if (group.current) {
      group.current.position.lerp(new THREE.Vector3(pos.x, pos.y, pos.z), 0.12);
      const target = new THREE.Euler(0, -headingRad - Math.PI / 2, 0);
      group.current.rotation.set(
        THREE.MathUtils.lerp(group.current.rotation.x, target.x, 0.1),
        THREE.MathUtils.lerp(group.current.rotation.y, target.y, 0.1),
        THREE.MathUtils.lerp(group.current.rotation.z, target.z, 0.1),
      );
    }
  });

  const armLength = 1.6;
  const propRadius = 1.1;

  return (
    <group ref={group}>
      {viewMode === 'first_person' ? null : (
        <>
          <mesh>
            <boxGeometry args={[1.4, 0.35, 1.4]} />
            <meshStandardMaterial color={COLORS.droneBody} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.6, 16, 16]} />
            <meshStandardMaterial color={COLORS.droneAccent} emissive={COLORS.droneAccent} emissiveIntensity={1.2} transparent opacity={0.8} />
          </mesh>
          {[
            [armLength, armLength, 0],
            [-armLength, armLength, 1],
            [-armLength, -armLength, 2],
            [armLength, -armLength, 3],
          ].map(([x, z], i) => (
            <group key={i} position={[x, 0, z]}>
              <mesh rotation={[0, Math.PI / 4 + (i * Math.PI) / 2, 0]} position={[-0.6, 0, -0.6]}>
                <boxGeometry args={[1.8, 0.12, 0.12]} />
                <meshStandardMaterial color={COLORS.droneBody} metalness={0.8} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.15, 0.15, 0.35, 8]} />
                <meshStandardMaterial color={0x303a48} metalness={0.6} />
              </mesh>
              <mesh ref={[prop1, prop2, prop3, prop4][i] as any} position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[propRadius, propRadius, 0.03, 6]} />
                <meshStandardMaterial color={0xcccccc} emissive={COLORS.droneAccent} emissiveIntensity={0.5} transparent opacity={0.7} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
          <pointLight color={COLORS.droneAccent} intensity={1.2} distance={20} />
        </>
      )}
      <group ref={fpvRef as any} position={[0, 0.4, 0]} />
    </group>
  );
}
