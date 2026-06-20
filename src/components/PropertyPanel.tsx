import { AlertTriangle, AlertCircle, Battery, Wind, X, Settings2 } from 'lucide-react';
import { useMissionStore } from '../store/useMissionStore';
import { formatAction } from '../modules/mission/actions';
import { computeStats } from '../modules/mission/MissionModel';
import { estimateWindImpact } from '../modules/simulation/wind';
import { estimateBattery } from '../modules/simulation/battery';

function NumberField({
  label,
  value,
  onChange,
  step = 1,
  min,
  max,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 block">{label}</span>
      <div className="flex items-center gap-1">
        <input
          type="number"
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            if (Number.isNaN(v)) return;
            onChange(v);
          }}
          className="flex-1 px-2.5 py-1.5 rounded-md bg-slate-800/80 border border-cyan-400/20 text-cyan-100 text-xs font-mono focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20"
        />
        {suffix && <span className="text-[10px] text-slate-500 pr-1">{suffix}</span>}
      </div>
    </label>
  );
}

export function PropertyPanel() {
  const { mission, selectedWaypointId, violations, updateWaypoint, updateWaypointAction, removeWaypointAction } =
    useMissionStore();

  const selected = mission.waypoints.find((w) => w.id === selectedWaypointId);

  const stats = computeStats(mission);
  const batt = estimateBattery(mission);
  const windImpact = estimateWindImpact({ speed: 5, direction: 0 }, 0, 10);

  return (
    <div className="absolute top-20 right-4 bottom-20 w-80 z-10 flex flex-col rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-cyan-400/15 shadow-[0_0_40px_rgba(0,229,255,0.06)] overflow-hidden">
      <div className="px-4 py-3 border-b border-cyan-400/15">
        <h2
          className="text-sm font-bold text-cyan-300 tracking-wider"
          style={{ fontFamily: "'Orbitron', sans-serif" }}
        >
          {selected ? `航点 ${selected.index + 1} 属性` : '任务概览'}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {selected ? (
          <>
            <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-3">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Settings2 size={10} /> 坐标与速度
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <NumberField
                    label="纬度"
                    value={selected.coordinate.lat}
                    step={0.000001}
                    onChange={(v) =>
                      updateWaypoint(selected.id, { coordinate: { ...selected.coordinate, lat: v } })
                    }
                  />
                  <NumberField
                    label="经度"
                    value={selected.coordinate.lng}
                    step={0.000001}
                    onChange={(v) =>
                      updateWaypoint(selected.id, { coordinate: { ...selected.coordinate, lng: v } })
                    }
                  />
                </div>
                <NumberField
                  label="高度"
                  value={selected.coordinate.alt}
                  step={1}
                  min={0}
                  max={500}
                  suffix="m"
                  onChange={(v) =>
                    updateWaypoint(selected.id, { coordinate: { ...selected.coordinate, alt: v } })
                  }
                />
                <NumberField
                  label="速度"
                  value={selected.speed}
                  step={0.5}
                  min={1}
                  max={30}
                  suffix="m/s"
                  onChange={(v) => updateWaypoint(selected.id, { speed: v })}
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-3">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">航点动作</div>
              {selected.actions.length === 0 && <div className="text-[11px] text-slate-500 py-1">无动作</div>}
              {selected.actions.map((a, i) => (
                <div
                  key={i}
                  className="group flex items-center gap-2 py-1.5 px-2 rounded-md bg-slate-800/80 border border-slate-700/60 mb-1"
                >
                  <div className="flex-1 text-[11px] text-cyan-200">{formatAction(a)}</div>
                  {a.type === 'hover' && (
                    <input
                      type="number"
                      className="w-16 px-1.5 py-0.5 rounded bg-slate-700 text-cyan-100 text-[10px] font-mono"
                      value={a.params.hoverTime ?? 0}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (Number.isNaN(v)) return;
                        updateWaypointAction(selected.id, i, { params: { hoverTime: v } });
                      }}
                    />
                  )}
                  {a.type === 'yaw' && (
                    <input
                      type="number"
                      className="w-16 px-1.5 py-0.5 rounded bg-slate-700 text-cyan-100 text-[10px] font-mono"
                      value={a.params.yawAngle ?? 0}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (Number.isNaN(v)) return;
                        updateWaypointAction(selected.id, i, { params: { yawAngle: v } });
                      }}
                    />
                  )}
                  {a.type === 'gimbal_pitch' && (
                    <input
                      type="number"
                      className="w-16 px-1.5 py-0.5 rounded bg-slate-700 text-cyan-100 text-[10px] font-mono"
                      value={a.params.gimbalPitch ?? 0}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (Number.isNaN(v)) return;
                        updateWaypointAction(selected.id, i, { params: { gimbalPitch: v } });
                      }}
                    />
                  )}
                  {a.type === 'photo' && (
                    <span className="text-[10px] text-slate-500">×{a.params.photoCount ?? 1}</span>
                  )}
                  <button
                    onClick={() => removeWaypointAction(selected.id, i)}
                    className="opacity-0 group-hover:opacity-100 transition-all text-rose-400 hover:text-rose-300"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-3">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">任务统计</div>
              <div className="grid grid-cols-2 gap-2">
                <Metric label="总距离" value={`${(stats.totalDistance / 1000).toFixed(2)} km`} />
                <Metric label="预计时间" value={`${(stats.estimatedTime / 60).toFixed(1)} min`} />
                <Metric label="最高高度" value={`${stats.maxAltitude.toFixed(0)} m`} />
                <Metric label="最低高度" value={`${stats.minAltitude.toFixed(0)} m`} />
                <Metric label="航点数量" value={`${stats.waypointCount}`} />
                <Metric label="剩余电量" value={`${batt.endPercent.toFixed(0)} %`} />
              </div>
            </div>

            <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-3">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Battery size={10} /> 续航评估
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden mb-2">
                <div
                  className={`h-full transition-all ${
                    batt.endPercent < 20 ? 'bg-rose-500' : batt.endPercent < 40 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${batt.endPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>消耗 {batt.consumedPercent.toFixed(1)}%</span>
                <span className={batt.safeToFly ? 'text-emerald-400' : 'text-rose-400'}>
                  {batt.safeToFly ? '✓ 可安全飞行' : '⚠ 电量不足'}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-3">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Wind size={10} /> 风速影响（占位估算）
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">地速倍率</span>
                  <span className="text-cyan-200">{windImpact.groundSpeedMultiplier.toFixed(2)}×</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">能耗倍率</span>
                  <span className="text-cyan-200">{windImpact.energyMultiplier.toFixed(2)}×</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">最大操作风速</span>
                  <span className="text-cyan-200">≤ {windImpact.maxOperationalWind} m/s</span>
                </div>
              </div>
            </div>
          </>
        )}

        {violations.length > 0 && (
          <div className="rounded-xl bg-rose-500/8 border border-rose-400/20 p-3">
            <div className="text-[10px] text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              <AlertTriangle size={10} /> 约束检查 ({violations.length})
            </div>
            <div className="space-y-1.5">
              {violations.slice(0, 8).map((v, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-1.5 p-2 rounded-md text-[11px] ${
                    v.severity === 'error' ? 'bg-rose-500/10 text-rose-300' : 'bg-amber-500/10 text-amber-300'
                  }`}
                >
                  {v.severity === 'error' ? <AlertCircle size={12} /> : <AlertTriangle size={12} />}
                  <span className="flex-1 leading-snug">{v.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-800/60 p-2 border border-slate-700/40">
      <div className="text-[9px] text-slate-500 uppercase tracking-wider">{label}</div>
      <div className="text-sm font-bold text-cyan-200 tabular-nums">{value}</div>
    </div>
  );
}
