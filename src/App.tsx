import { useEffect } from 'react';
import { Toolbar } from './components/Toolbar';
import { WaypointList } from './components/WaypointList';
import { PropertyPanel } from './components/PropertyPanel';
import { StatusBar } from './components/StatusBar';
import { MissionScene } from './modules/scene3d/components/Scene';
import { useMissionStore } from './store/useMissionStore';

function App() {
  const {
    mission,
    selectedWaypointId,
    setSelectedWaypoint,
    playProgress,
    viewMode,
    violations,
    tick,
    runConstraintsCheck,
  } = useMissionStore();

  useEffect(() => {
    runConstraintsCheck();
  }, [runConstraintsCheck, mission.waypoints, mission.noFlyZones]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 16.6667);
      last = now;
      tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tick]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050d1c] text-slate-100">
      <div className="absolute inset-0">
        <MissionScene
          mission={mission}
          selectedWaypointId={selectedWaypointId}
          onSelectWaypoint={setSelectedWaypoint}
          playProgress={playProgress}
          viewMode={viewMode}
          violations={violations}
        />
      </div>

      <div className="pointer-events-none absolute inset-0">
        <div className="pointer-events-auto">
          <Toolbar />
        </div>
        <div className="pointer-events-auto">
          <WaypointList />
        </div>
        <div className="pointer-events-auto">
          <PropertyPanel />
        </div>
        <div className="pointer-events-auto">
          <StatusBar />
        </div>
      </div>

      <div className="absolute top-4 right-4 z-30 hidden">
        <div className="text-[10px] text-cyan-500/40 tracking-[0.2em] uppercase font-mono">
          UAV FLIGHT PLANNER v1.0
        </div>
      </div>

      <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2 text-[10px] text-cyan-500/50 font-mono tracking-wider">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        SYSTEM ONLINE
      </div>
    </div>
  );
}

export default App;
