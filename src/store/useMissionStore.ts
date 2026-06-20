import { create } from 'zustand';
import type {
  FlightMission,
  Waypoint,
  ViewMode,
  ConstraintViolation,
  WaypointAction,
  NoFlyZone,
} from '../modules/mission/types';
import { createMission, reindexWaypoints, uid } from '../modules/mission/MissionModel';
import { runConstraintsCheck } from '../modules/constraints/engine';
import { parseFile } from '../modules/geo/parsers';
import { exportDJIWaypoints } from '../modules/export/DJIAdapter';
import { exportMAVLinkMission } from '../modules/export/MAVLinkAdapter';
import type { ExportResult } from '../modules/export/types';

interface MissionState {
  mission: FlightMission;
  selectedWaypointId: string | null;
  isPlaying: boolean;
  playProgress: number;
  playSpeed: number;
  viewMode: ViewMode;
  violations: ConstraintViolation[];
  parseWarnings: string[];
  lastExport: ExportResult | null;

  setSelectedWaypoint: (id: string | null) => void;
  addWaypoint: (coordinate: Waypoint['coordinate']) => void;
  updateWaypoint: (id: string, updates: Partial<Waypoint>) => void;
  removeWaypoint: (id: string) => void;
  reorderWaypoints: (fromIndex: number, toIndex: number) => void;
  addWaypointAction: (waypointId: string, action: WaypointAction) => void;
  updateWaypointAction: (waypointId: string, actionIndex: number, patch: Partial<WaypointAction>) => void;
  removeWaypointAction: (waypointId: string, actionIndex: number) => void;
  addNoFlyZone: (zone: Omit<NoFlyZone, 'id'>) => void;
  removeNoFlyZone: (id: string) => void;
  importFromFile: (file: File) => Promise<void>;
  exportToDJI: () => ExportResult;
  exportToMAVLink: () => ExportResult;
  togglePlay: () => void;
  setPlayProgress: (p: number) => void;
  setPlaySpeed: (s: number) => void;
  setViewMode: (mode: ViewMode) => void;
  runConstraintsCheck: () => void;
  loadDemoMission: () => void;
  tick: (dt: number) => void;
}

export const useMissionStore = create<MissionState>((set, get) => ({
  mission: createMission('示例航线'),
  selectedWaypointId: null,
  isPlaying: false,
  playProgress: 0,
  playSpeed: 1,
  viewMode: 'free',
  violations: [],
  parseWarnings: [],
  lastExport: null,

  setSelectedWaypoint: (id) => set({ selectedWaypointId: id }),

  addWaypoint: (coord) =>
    set((s) => {
      const wp: Waypoint = {
        id: uid(),
        index: s.mission.waypoints.length,
        coordinate: coord,
        speed: 10,
        actions: [],
        turnMode: 'smooth',
      };
      const mission = { ...s.mission, waypoints: [...s.mission.waypoints, wp], updatedAt: new Date().toISOString() };
      return { mission, selectedWaypointId: wp.id };
    }),

  updateWaypoint: (id, updates) =>
    set((s) => {
      const waypoints = s.mission.waypoints.map((w) => (w.id === id ? { ...w, ...updates } : w));
      return { mission: { ...s.mission, waypoints, updatedAt: new Date().toISOString() } };
    }),

  removeWaypoint: (id) =>
    set((s) => {
      const waypoints = reindexWaypoints(s.mission.waypoints.filter((w) => w.id !== id));
      const selected = s.selectedWaypointId === id ? null : s.selectedWaypointId;
      return {
        mission: { ...s.mission, waypoints, updatedAt: new Date().toISOString() },
        selectedWaypointId: selected,
      };
    }),

  reorderWaypoints: (from, to) =>
    set((s) => {
      const next = s.mission.waypoints.slice();
      const [m] = next.splice(from, 1);
      next.splice(to, 0, m);
      return { mission: { ...s.mission, waypoints: reindexWaypoints(next), updatedAt: new Date().toISOString() } };
    }),

  addWaypointAction: (waypointId, action) =>
    set((s) => {
      const waypoints = s.mission.waypoints.map((w) =>
        w.id === waypointId ? { ...w, actions: [...w.actions, action] } : w,
      );
      return { mission: { ...s.mission, waypoints } };
    }),

  updateWaypointAction: (waypointId, idx, patch) =>
    set((s) => {
      const waypoints = s.mission.waypoints.map((w) => {
        if (w.id !== waypointId) return w;
        const actions = w.actions.slice();
        actions[idx] = { ...actions[idx], ...patch, params: { ...actions[idx].params, ...(patch.params ?? {}) } };
        return { ...w, actions };
      });
      return { mission: { ...s.mission, waypoints } };
    }),

  removeWaypointAction: (waypointId, idx) =>
    set((s) => {
      const waypoints = s.mission.waypoints.map((w) => {
        if (w.id !== waypointId) return w;
        const actions = w.actions.slice();
        actions.splice(idx, 1);
        return { ...w, actions };
      });
      return { mission: { ...s.mission, waypoints } };
    }),

  addNoFlyZone: (zone) =>
    set((s) => ({
      mission: { ...s.mission, noFlyZones: [...s.mission.noFlyZones, { ...zone, id: uid() }] },
    })),

  removeNoFlyZone: (id) =>
    set((s) => ({ mission: { ...s.mission, noFlyZones: s.mission.noFlyZones.filter((z) => z.id !== id) } })),

  importFromFile: async (file) => {
    const parsed = await parseFile(file);
    set((s) => {
      const waypoints = reindexWaypoints(parsed.waypoints.length > 0 ? parsed.waypoints : s.mission.waypoints);
      const noFlyZones = parsed.noFlyZones.length > 0 ? parsed.noFlyZones : s.mission.noFlyZones;
      return {
        mission: { ...s.mission, waypoints, noFlyZones, updatedAt: new Date().toISOString() },
        parseWarnings: parsed.warnings,
      };
    });
    get().runConstraintsCheck();
  },

  exportToDJI: () => {
    const result = exportDJIWaypoints(get().mission);
    set({ lastExport: result });
    return result;
  },

  exportToMAVLink: () => {
    const result = exportMAVLinkMission(get().mission);
    set({ lastExport: result });
    return result;
  },

  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setPlayProgress: (p) => set({ playProgress: Math.max(0, Math.min(1, p)) }),
  setPlaySpeed: (s) => set({ playSpeed: Math.max(0.1, Math.min(5, s)) }),
  setViewMode: (mode) => set({ viewMode: mode }),

  runConstraintsCheck: () => {
    const result = runConstraintsCheck(get().mission);
    set({ violations: result.violations });
  },

  loadDemoMission: () => set({ mission: createMission('示例航线'), selectedWaypointId: null, playProgress: 0 }),

  tick: (dt) =>
    set((s) => {
      if (!s.isPlaying) return {};
      const advance = (dt / 60) * s.playSpeed;
      const next = s.playProgress + advance;
      if (next >= 1) return { playProgress: 0, isPlaying: false };
      return { playProgress: next };
    }),
}));
