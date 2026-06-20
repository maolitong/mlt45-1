import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Sky, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, SMAA } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Terrain, SceneOrigin } from './Terrain';
import { WaypointNode } from './Waypoint';
import { FlightPath } from './FlightPath';
import { NoFlyZoneNode } from './NoFlyZone';
import { Drone } from './Drone';
import type { FlightMission, ViewMode, ConstraintViolation } from '../../mission/types';

interface SceneContainerProps {
  mission: FlightMission;
  selectedWaypointId: string | null;
  onSelectWaypoint: (id: string | null) => void;
  playProgress: number;
  viewMode: ViewMode;
  violations: ConstraintViolation[];
}

function CameraRig({
  waypoints,
  origin,
  viewMode,
  playProgress,
  fpvRef,
}: {
  waypoints: FlightMission['waypoints'];
  origin: FlightMission['homePoint'];
  viewMode: ViewMode;
  playProgress: number;
  fpvRef: React.MutableRefObject<any>;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const dronePos = useRef(new THREE.Vector3());

  useFrame(() => {
    if (waypoints.length === 0) return;
    const segs: Array<{ from: typeof waypoints[0]; to: typeof waypoints[0]; dist: number }> = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i].coordinate;
      const b = waypoints[i + 1].coordinate;
      const dx = (b.lng - a.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180);
      const dz = -(b.lat - a.lat) * 110540;
      const dy = b.alt - a.alt;
      segs.push({ from: waypoints[i], to: waypoints[i + 1], dist: Math.sqrt(dx * dx + dz * dz + dy * dy) });
    }
    const total = segs.reduce((s, x) => s + x.dist, 0) || 1;
    const target = playProgress * total;
    let acc = 0;
    let pos = { x: 0, y: 30, z: 0 };
    let heading = 0;
    for (const seg of segs) {
      if (acc + seg.dist >= target) {
        const t = seg.dist === 0 ? 0 : (target - acc) / seg.dist;
        const a = seg.from.coordinate;
        const b = seg.to.coordinate;
        const lng = a.lng + (b.lng - a.lng) * t;
        const lat = a.lat + (b.lat - a.lat) * t;
        const alt = a.alt + (b.alt - a.alt) * t;
        const ox = (origin.lng * Math.PI) / 180;
        const oy = (origin.lat * Math.PI) / 180;
        const x = ((lng * Math.PI) / 180 - ox) * 6371000 * Math.cos(oy);
        const z = -((lat * Math.PI) / 180 - oy) * 6371000;
        pos = { x, y: alt, z };
        const dx = (b.lng - a.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180);
        const dz = -(b.lat - a.lat) * 110540;
        heading = Math.atan2(dx, -dz);
        break;
      }
      acc += seg.dist;
    }
    dronePos.current.set(pos.x, pos.y, pos.z);

    if (viewMode === 'first_person' && fpvRef.current) {
      const world = new THREE.Vector3();
      fpvRef.current.getWorldPosition(world);
      camera.position.lerp(world, 0.15);
      const dir = new THREE.Vector3(-Math.sin(heading), 0, -Math.cos(heading));
      const lookAt = world.clone().add(dir);
      lookAt.y += 0.1;
      camera.lookAt(lookAt);
    } else if (viewMode === 'third_person') {
      const behind = new THREE.Vector3(
        pos.x + Math.sin(heading) * 18,
        pos.y + 10,
        pos.z + Math.cos(heading) * 18,
      );
      camera.position.lerp(behind, 0.08);
      camera.lookAt(pos.x, pos.y + 1, pos.z);
    } else if (controlsRef.current) {
      controlsRef.current.target.lerp(new THREE.Vector3(pos.x, pos.y * 0.3, pos.z), 0.04);
    }
  });

  if (viewMode !== 'free') return null;
  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      makeDefault
      minDistance={20}
      maxDistance={800}
      maxPolarAngle={Math.PI / 2 - 0.02}
    />
  );
}

export function MissionScene(props: SceneContainerProps) {
  const fpvRef = useRef<any>(null);
  const { mission, selectedWaypointId, onSelectWaypoint, playProgress, viewMode, violations } = props;

  const violationByWp = useMemo(() => {
    const map = new Map<number, boolean>();
    for (const v of violations) {
      if (v.waypointIndex != null) map.set(v.waypointIndex, true);
    }
    return map;
  }, [violations]);

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [150, 180, 220], fov: 55, near: 0.1, far: 5000 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onPointerMissed={() => onSelectWaypoint(null)}
    >
      <color attach="background" args={['#050d1c']} />
      <fog attach="fog" args={['#050d1c', 300, 900]} />

      <ambientLight intensity={0.35} color="#7fb8ff" />
      <directionalLight
        position={[120, 220, 80]}
        intensity={1.1}
        color="#cfe3ff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-80, 60, -120]} intensity={0.3} color="#00e5ff" />
      <hemisphereLight args={['#6fb1ff', '#0a1628', 0.45]} />

      <Suspense fallback={null}>
        <Stars radius={600} depth={60} count={2500} factor={4} fade speed={0.3} />
      </Suspense>
      <Sky sunPosition={[20, 4, 10]} turbidity={6} rayleigh={2} mieCoefficient={0.004} mieDirectionalG={0.85} />

      <Terrain origin={mission.homePoint} size={700} resolution={96} />
      <SceneOrigin origin={mission.homePoint} />

      {mission.noFlyZones.map((z) => (
        <NoFlyZoneNode key={z.id} zone={z} origin={mission.homePoint} />
      ))}

      <FlightPath waypoints={mission.waypoints} origin={mission.homePoint} playProgress={playProgress} />

      {mission.waypoints.map((wp) => (
        <WaypointNode
          key={wp.id}
          waypoint={wp}
          origin={mission.homePoint}
          selected={selectedWaypointId === wp.id}
          hasViolation={violationByWp.has(wp.index)}
          onClick={() => onSelectWaypoint(wp.id)}
        />
      ))}

      <Drone
        waypoints={mission.waypoints}
        origin={mission.homePoint}
        progress={playProgress}
        viewMode={viewMode}
        fpvRef={fpvRef}
      />

      <CameraRig
        waypoints={mission.waypoints}
        origin={mission.homePoint}
        viewMode={viewMode}
        playProgress={playProgress}
        fpvRef={fpvRef}
      />

      <EffectComposer>
        <Bloom
          luminanceThreshold={0.25}
          luminanceSmoothing={0.3}
          intensity={0.9}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.25} darkness={0.55} />
        <SMAA />
      </EffectComposer>
    </Canvas>
  );
}
