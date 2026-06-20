import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';
import { COLORS } from '../materials';
import type { Waypoint as WaypointType } from '../../mission/types';
import type { GeoCoordinate } from '../../geo/types';
import { geoToLocal } from '../../geo/utils';

interface WaypointNodeProps {
  waypoint: WaypointType;
  origin: GeoCoordinate;
  selected: boolean;
  hasViolation: boolean;
  onClick: () => void;
}

export function WaypointNode({ waypoint, origin, selected, hasViolation, onClick }: WaypointNodeProps) {
  const pos = useMemo(
    () => geoToLocal(waypoint.coordinate, origin),
    [waypoint.coordinate, origin],
  );
  const ref = useRef<THREE.Group>(null);
  const pulseRef = useRef(0);

  useFrame((_, dt) => {
    pulseRef.current += dt;
    if (ref.current) {
      const s = 1 + Math.sin(pulseRef.current * 3) * 0.08;
      ref.current.scale.setScalar(selected ? 1.3 * s : s);
    }
  });

  const color = hasViolation ? COLORS.danger : selected ? COLORS.accent : COLORS.accentDim;

  return (
    <group position={[pos.x, pos.y, pos.z]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <group ref={ref}>
        <mesh>
          <sphereGeometry args={[1.8, 24, 24]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={selected ? 1.8 : 1}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[2.6, 16, 16]} />
          <meshBasicMaterial color={color} transparent opacity={0.15} />
        </mesh>
      </group>
      <Billboard position={[0, 4, 0]}>
        <Text
          fontSize={2.2}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.15}
          outlineColor="#000000"
        >
          {String(waypoint.index + 1)}
        </Text>
      </Billboard>
      <lineSegments>
        <edgesGeometry args={[new THREE.CylinderGeometry(0.3, 0.3, pos.y, 8, 1, true)] as any} />
        <lineBasicMaterial color={color} transparent opacity={0.4} />
      </lineSegments>
      <mesh position={[0, -pos.y / 2, 0]}>
        <cylinderGeometry args={[0.15, 0.15, pos.y, 6]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </mesh>
    </group>
  );
}
