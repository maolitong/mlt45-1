import type { WaypointAction, WaypointActionType } from './types';

export function createAction(type: WaypointActionType): WaypointAction {
  switch (type) {
    case 'photo':
      return { type, params: { photoCount: 1 } };
    case 'hover':
      return { type, params: { hoverTime: 5 } };
    case 'yaw':
      return { type, params: { yawAngle: 0 } };
    case 'gimbal_pitch':
      return { type, params: { gimbalPitch: -90 } };
  }
}

export const ACTION_LABELS: Record<WaypointActionType, string> = {
  photo: '拍照',
  hover: '悬停',
  yaw: '偏航',
  gimbal_pitch: '云台俯仰',
};

export const ACTION_ICONS: Record<WaypointActionType, string> = {
  photo: '📷',
  hover: '⏸️',
  yaw: '🧭',
  gimbal_pitch: '🎥',
};

export function formatAction(a: WaypointAction): string {
  switch (a.type) {
    case 'photo':
      return `拍照 × ${a.params.photoCount ?? 1}`;
    case 'hover':
      return `悬停 ${a.params.hoverTime ?? 0}s`;
    case 'yaw':
      return `偏航 ${a.params.yawAngle ?? 0}°`;
    case 'gimbal_pitch':
      return `云台 ${a.params.gimbalPitch ?? 0}°`;
  }
}
