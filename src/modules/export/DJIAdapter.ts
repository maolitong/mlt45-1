import type { FlightMission } from '../mission/types';
import type { ExportResult } from './types';

const HEADER = 'QGC WPL 110';

function dms(decimal: number): { d: number; m: number; s: number } {
  const abs = Math.abs(decimal);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = (mFloat - m) * 60;
  return { d: decimal < 0 ? -d : d, m, s };
}

export function exportDJIWaypoints(mission: FlightMission): ExportResult {
  const lines: string[] = [HEADER];
  mission.waypoints.forEach((wp, i) => {
    const lat = dms(wp.coordinate.lat);
    const lng = dms(wp.coordinate.lng);
    const frame = 3;
    const command = 16;
    const param1 = wp.actions.find((a) => a.type === 'hover')?.params.hoverTime ?? 0;
    const param2 = 0;
    const param3 = 0;
    const param4 = wp.actions.find((a) => a.type === 'yaw')?.params.yawAngle ?? 0;
    lines.push(
      `${i}\t${frame}\t${command}\t${param1}\t${param2}\t${param3}\t${param4}\t${lat.d.toFixed(7)}\t${lng.d.toFixed(7)}\t${wp.coordinate.alt.toFixed(2)}\t1`,
    );
  });
  const content = lines.join('\n');
  return {
    success: true,
    filename: `${mission.name || 'mission'}_dji.waypoints`,
    mimeType: 'text/plain',
    content,
    warnings: ['当前为 DJI 导出占位实现，格式参考 Waypoint Protocol，实际使用需按机型适配'],
  };
}

export const DJIExporter = {
  format: 'dji',
  displayName: 'DJI Waypoints',
  extension: 'waypoints',
  export: exportDJIWaypoints,
};
