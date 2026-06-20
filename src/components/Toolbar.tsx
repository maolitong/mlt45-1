import { useRef } from 'react';
import {
  Upload,
  Download,
  Play,
  Pause,
  RotateCcw,
  Eye,
  Camera,
  PersonStanding,
  Gauge,
  FileJson,
  Plane,
  RefreshCw,
} from 'lucide-react';
import { useMissionStore } from '../store/useMissionStore';
import type { ViewMode } from '../modules/mission/types';

const viewModes: Array<{ id: ViewMode; label: string; icon: any }> = [
  { id: 'free', label: '自由视角', icon: Eye },
  { id: 'first_person', label: '第一人称', icon: Camera },
  { id: 'third_person', label: '第三人称', icon: PersonStanding },
];

function downloadText(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function Toolbar() {
  const fileRef = useRef<HTMLInputElement>(null);
  const {
    mission,
    isPlaying,
    playSpeed,
    viewMode,
    togglePlay,
    setPlayProgress,
    setPlaySpeed,
    setViewMode,
    importFromFile,
    exportToDJI,
    exportToMAVLink,
    runConstraintsCheck,
    loadDemoMission,
  } = useMissionStore();

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) await importFromFile(files[0]);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleExportDJI = () => {
    const r = exportToDJI();
    if (r.success) downloadText(r.filename, r.content as string, r.mimeType);
  };
  const handleExportMAVLink = () => {
    const r = exportToMAVLink();
    if (r.success) downloadText(r.filename, r.content as string, r.mimeType);
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-cyan-400/20 shadow-[0_0_40px_rgba(0,229,255,0.08)]">
      <div className="flex items-center gap-1 pr-3 border-r border-cyan-400/20">
        <div className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/30">
          <span className="text-cyan-300 text-sm font-bold tracking-wider" style={{ fontFamily: "'Orbitron', sans-serif" }}>
            ✈ {mission.name}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 pr-3 border-r border-cyan-400/20">
        <input ref={fileRef} type="file" accept=".kml,.geojson,.json" onChange={handleImport} className="hidden" />
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-cyan-300 hover:bg-cyan-400/10 transition-all hover:shadow-[0_0_15px_rgba(0,229,255,0.25)]"
          title="导入 KML/GeoJSON"
        >
          <Upload size={16} />
          <span className="text-xs font-medium">导入</span>
        </button>
        <div className="relative group">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-cyan-300 hover:bg-cyan-400/10 transition-all hover:shadow-[0_0_15px_rgba(0,229,255,0.25)]">
            <Download size={16} />
            <span className="text-xs font-medium">导出</span>
          </button>
          <div className="absolute top-full left-0 mt-1 py-1 rounded-lg bg-slate-900/95 border border-cyan-400/20 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all shadow-xl min-w-[160px]">
            <button onClick={handleExportDJI} className="flex items-center gap-2 w-full px-3 py-2 text-left text-sm text-cyan-200 hover:bg-cyan-400/10">
              <Plane size={14} /> DJI Waypoints
            </button>
            <button onClick={handleExportMAVLink} className="flex items-center gap-2 w-full px-3 py-2 text-left text-sm text-cyan-200 hover:bg-cyan-400/10">
              <FileJson size={14} /> MAVLink Mission
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 px-3 pr-3 border-r border-cyan-400/20">
        <button
          onClick={togglePlay}
          className={`flex items-center justify-center w-9 h-9 rounded-full transition-all ${isPlaying ? 'bg-amber-500/20 text-amber-300 hover:shadow-[0_0_20px_rgba(255,152,0,0.4)]' : 'bg-emerald-500/20 text-emerald-300 hover:shadow-[0_0_20px_rgba(0,230,118,0.4)]'}`}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} className="translate-x-[1px]" />}
        </button>
        <button
          onClick={() => setPlayProgress(0)}
          className="flex items-center justify-center w-9 h-9 rounded-full text-cyan-300 hover:bg-cyan-400/10 transition-all"
          title="重置"
        >
          <RotateCcw size={15} />
        </button>
        <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/60 border border-cyan-400/15">
          <Gauge size={14} className="text-cyan-400/80" />
          <input
            type="range"
            min={0.1}
            max={5}
            step={0.1}
            value={playSpeed}
            onChange={(e) => setPlaySpeed(parseFloat(e.target.value))}
            className="w-20 accent-cyan-400"
          />
          <span className="text-xs text-cyan-300 w-8 text-right tabular-nums">{playSpeed.toFixed(1)}×</span>
        </div>
      </div>

      <div className="flex items-center gap-1 pr-3 border-r border-cyan-400/20">
        {viewModes.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setViewMode(id)}
            title={label}
            className={`flex items-center justify-center w-9 h-9 rounded-lg transition-all ${viewMode === id ? 'bg-cyan-400/20 text-cyan-200 shadow-[0_0_15px_rgba(0,229,255,0.3)]' : 'text-cyan-400/60 hover:bg-cyan-400/10 hover:text-cyan-300'}`}
          >
            <Icon size={15} />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={runConstraintsCheck}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-emerald-300 hover:bg-emerald-400/10 transition-all"
          title="执行约束检查"
        >
          <RefreshCw size={15} />
          <span className="text-xs font-medium">检查</span>
        </button>
        <button
          onClick={loadDemoMission}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-500/10 transition-all"
          title="加载示例"
        >
          <span className="text-xs">示例航线</span>
        </button>
      </div>
    </div>
  );
}
