import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { COLORS } from '../materials';
import type { Waypoint } from '../../mission/types';
import type { GeoCoordinate } from '../../geo/types';
import { geoToLocal } from '../../geo/utils';
import { sampleDense } from '../../mission/interpolator';

interface FlightPathProps {
  waypoints: Waypoint[];
  origin: GeoCoordinate;
  playProgress: number;
}

export function FlightPath({ waypoints, origin, playProgress }: FlightPathProps) {
  const tubeRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const particleOffset = useRef(0);

  const { lineGeometry, tubeGeometry, particlePositions, particleCount } = useMemo(() => {
    const samples = sampleDense(waypoints, 3);
    const points = samples.map((s) => {
      const p = geoToLocal(s.coordinate, origin);
      return new THREE.Vector3(p.x, p.y, p.z);
    });
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.2);
    const tubeGeo = new THREE.TubeGeometry(curve, Math.max(64, points.length * 4), 0.35, 8, false);
    const pCount = 80;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const t = i / pCount;
      const v = curve.getPointAt(t);
      pPos[i * 3] = v.x;
      pPos[i * 3 + 1] = v.y;
      pPos[i * 3 + 2] = v.z;
    }
    return { lineGeometry: lineGeo, tubeGeometry: tubeGeo, particlePositions: pPos, particleCount: pCount };
  }, [waypoints, origin]);

  useFrame((_, dt) => {
    particleOffset.current = (particleOffset.current + dt * 0.12) % 1;
    if (particlesRef.current) {
      const mat = particlesRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.8;
    }
    if (tubeRef.current) {
      const mat = tubeRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.35 + Math.sin(performance.now() * 0.002) * 0.1;
    }
  });

  if (waypoints.length < 2) return null;

  return (
    <group>
      <line geometry={lineGeometry}>
        <lineBasicMaterial color={COLORS.pathGlow} transparent opacity={0.9} linewidth={2} />
      </line>
      <mesh ref={tubeRef} geometry={tubeGeometry as any}>
        <meshBasicMaterial color={COLORS.pathGlow} transparent opacity={0.4} />
      </mesh>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color={COLORS.accent}
          size={1.2}
          sizeAttenuation
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <ProgressMarker waypoints={waypoints} origin={origin} progress={playProgress} />
    </group>
  );
}

function ProgressMarker({ waypoints, origin, progress }: { waypoints: Waypoint[]; origin: GeoCoordinate; progress: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 1.5;
  });
  const sample = useMemo(() => {
    const arr = sampleDense(waypoints, 1);
    const idx = Math.min(arr.length - 1, Math.floor(progress * arr.length));
    return arr[idx] ?? arr[0];
  }, [waypoints, progress]);
  if (!sample) return null;
  const p = geoToLocal(sample.coordinate, origin);
  return (
    <group position={[p.x, p.y, p.z]}>
      <group ref={ref}>
        <mesh>
          <torusGeometry args={[2.5, 0.15, 8, 32]} />
          <meshStandardMaterial color={COLORS.success} emissive={COLORS.success} emissiveIntensity={1.5} />
        </mesh>
      </group>
      <mesh>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshStandardMaterial color={COLORS.success} emissive={COLORS.success} emissiveIntensity={2} />
      </mesh>
    </group>
  );
}
