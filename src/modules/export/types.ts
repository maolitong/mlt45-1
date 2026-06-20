import type { FlightMission } from '../mission/types';

export interface ExportResult {
  success: boolean;
  filename: string;
  mimeType: string;
  content: string | Blob;
  warnings?: string[];
}

export interface MissionExporter {
  format: string;
  displayName: string;
  extension: string;
  export: (mission: FlightMission) => ExportResult;
}
