import { useMissionStore } from '../store/useMissionStore';
import { computeStats } from '../modules/mission/MissionModel';
import { MapPin, Clock, Battery, AlertTriangle, CheckCircle2 } from 'lucide-react';

export function StatusBar() {
  const { mission, playProgress, violations, setPlayProgress } = useMissionStore();
  const stats = computeStats(mission);
  const errors = violations.filter((v) => v.severity === 'error').length;
  const warnings = violations.filter((v) => v.severity === 'warning').length;
  const distKm = stats.totalDistance / 1000;

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4 px-5 py-2.5 rounded-xl bg-slate-900/85 backdrop-blur-xl border border-cyan-400/20 shadow-[0_0_30px_rgba(0,229,255,0.08)] min-w-[600px]">
      <div className="flex-1">
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={playProgress}
          onChange={(e) => setPlayProgress(parseFloat(e.target.value))}
          className="w-full accent-cyan-400"
        />
      </div>
      <div className="flex items-center gap-4 text-xs">
        <StatItem icon={<MapPin size={13} />} label="距离" value={`${distKm.toFixed(2)} km`} color="text-cyan-300" />
        <StatItem icon={<Clock size={13} />} label="时间" value={`${Math.floor(stats.estimatedTime)}s`} color="text-cyan-300" />
        <StatItem
          icon={<Battery size={13} />}
          label="电量"
          value={`${stats.estimatedBattery.toFixed(0)}%`}
          color={stats.estimatedBattery < 20 ? 'text-rose-400' : 'text-emerald-400'}
        />
        <div className="flex items-center gap-1">
          {errors > 0 ? (
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/15 border border-rose-400/30 text-rose-300">
              <AlertTriangle size={12} />
              <span className="text-[11px]">{errors} 错误</span>
            </div>
          ) : warnings > 0 ? (
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/15 border border-amber-400/30 text-amber-300">
              <AlertTriangle size={12} />
              <span className="text-[11px]">{warnings} 警告</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
              <CheckCircle2 size={12} />
              <span className="text-[11px]">检查通过</span>
            </div>
          )}
        </div>
        <div className="text-[10px] text-slate-500 tabular-nums">{Math.floor(playProgress * 100).toFixed(0)}%</div>
      </div>
    </div>
  );
}

function StatItem({
  icon,
  label,
  value,
  color = 'text-slate-300',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-slate-500">{icon}</span>
      <span className="text-[10px] text-slate-500">{label}</span>
      <span className={`text-[11px] font-bold tabular-nums ${color}`}>{value}</span>
    </div>
  );
}
