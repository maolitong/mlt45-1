import type { FlightMission } from '../mission/types';
import type { ExportResult } from './types';

const QGC_HEADER = 'QGC WPL 110';

export function exportMAVLinkMission(mission: FlightMission): ExportResult {
  const lines: string[] = [QGC_HEADER];
  const { homePoint, waypoints } = mission;
  lines.push(
    `0\t1\t0\t16\t0\t0\t0\t0\t${homePoint.lat.toFixed(7)}\t${homePoint.lng.toFixed(7)}\t${homePoint.alt.toFixed(2)}\t1`,
  );
  waypoints.forEach((wp, i) => {
    const idx = i + 1;
    const param1 = wp.actions.find((a) => a.type === 'hover')?.params.hoverTime ?? 0;
    const param4 = wp.actions.find((a) => a.type === 'yaw')?.params.yawAngle ?? NaN;
    const hasPhoto = wp.actions.some((a) => a.type === 'photo');
    const cmd = hasPhoto ? 203 : 16;
    lines.push(
      `${idx}\t0\t3\t${cmd}\t${param1}\t0\t0\t${Number.isNaN(param4) ? '' : param4.toFixed(2)}\t${wp.coordinate.lat.toFixed(7)}\t${wp.coordinate.lng.toFixed(7)}\t${wp.coordinate.alt.toFixed(2)}\t1`,
    );
  });
  const content = lines.join('\n');
  return {
    success: true,
    filename: `${mission.name || 'mission'}_mavlink.plan`,
    mimeType: 'application/json',
    content: JSON.stringify(
      {
        version: 2,
        firmwareType: 12,
        vehicleType: 2,
        mission: {
          items: lines,
          plannedHomePosition: {
            altitude: homePoint.alt,
            latitude: homePoint.lat,
            longitude: homePoint.lng,
          },
        },
        note: 'MAVLink 导出占位实现',
      },
      null,
      2,
    ),
    warnings: ['当前为 MAVLink 导出占位实现，完整实现需生成 .plan JSON 及 mission items'],
  };
}

export const MAVLinkExporter = {
  format: 'mavlink',
  displayName: 'MAVLink Mission',
  extension: 'plan',
  export: exportMAVLinkMission,
};
