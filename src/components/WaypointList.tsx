import { Plus, Trash2, Camera, Clock, Navigation, Film, GripVertical, ChevronDown, ChevronUp } from 'lucide-react';
import { useMissionStore } from '../store/useMissionStore';
import { createAction, ACTION_ICONS, formatAction } from '../modules/mission/actions';
import { formatCoord } from '../modules/geo/utils';

export function WaypointList() {
  const {
    mission,
    selectedWaypointId,
    violations,
    setSelectedWaypoint,
    removeWaypoint,
    addWaypoint,
    addWaypointAction,
  } = useMissionStore();

  const violationWpSet = new Set(violations.filter((v) => v.waypointIndex != null).map((v) => v.waypointIndex));

  return (
    <div className="absolute top-20 left-4 bottom-20 w-72 z-10 flex flex-col rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-cyan-400/15 shadow-[0_0_40px_rgba(0,229,255,0.06)] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-400/15">
        <h2 className="text-sm font-bold text-cyan-300 tracking-wider" style={{ fontFamily: "'Orbitron', sans-serif" }}>
          航点列表
        </h2>
        <button
          onClick={() => addWaypoint({ ...mission.homePoint, alt: 60 })}
          className="flex items-center justify-center w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 transition-all hover:shadow-[0_0_15px_rgba(0,229,255,0.3)]"
          title="新增航点"
        >
          <Plus size={15} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1.5">
        {mission.waypoints.map((wp) => {
          const selected = selectedWaypointId === wp.id;
          const hasViolation = violationWpSet.has(wp.index);
          return (
            <div
              key={wp.id}
              onClick={() => setSelectedWaypoint(wp.id)}
              className={`group rounded-xl cursor-pointer transition-all border ${selected ? 'bg-cyan-500/15 border-cyan-400/40 shadow-[0_0_20px_rgba(0,229,255,0.15)]' : hasViolation ? 'bg-rose-500/8 border-rose-400/30' : 'bg-slate-800/40 border-transparent hover:bg-slate-700/40 hover:border-cyan-400/20'}`}
            >
              <div className="flex items-center gap-2 px-3 py-2.5">
                <GripVertical size={14} className="text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold flex-shrink-0 ${selected ? 'bg-cyan-400 text-slate-900' : hasViolation ? 'bg-rose-500/30 text-rose-300 border border-rose-400/40' : 'bg-slate-700/80 text-cyan-200 border border-slate-600/60'}`}>
                  {wp.index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-cyan-200/90 font-mono truncate">{formatCoord(wp.coordinate, 4)}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-slate-400">{wp.speed.toFixed(1)} m/s</span>
                    {wp.actions.length > 0 && (
                      <div className="flex items-center gap-1">
                        {wp.actions.map((a, i) => (
                          <span key={i} className="text-[11px]" title={formatAction(a)}>
                            {ACTION_ICONS[a.type]}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); removeWaypoint(wp.id); }}
                  className="flex items-center justify-center w-7 h-7 rounded-lg opacity-0 group-hover:opacity-100 transition-all text-rose-400 hover:bg-rose-500/15"
                  title="删除"
                >
                  <Trash2 size={13} />
                </button>
              </div>
              {selected && (
                <div className="px-3 pb-3 pt-1 border-t border-cyan-400/10">
                  <div className="text-[10px] text-slate-500 mb-1.5 tracking-wider uppercase">添加动作</div>
                  <div className="flex gap-1.5 flex-wrap">
                    <button onClick={(e) => { e.stopPropagation(); addWaypointAction(wp.id, createAction('photo')); }} className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25">
                      <Camera size={11} /> 拍照
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); addWaypointAction(wp.id, createAction('hover')); }} className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25">
                      <Clock size={11} /> 悬停
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); addWaypointAction(wp.id, createAction('yaw')); }} className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25">
                      <Navigation size={11} /> 偏航
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); addWaypointAction(wp.id, createAction('gimbal_pitch')); }} className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25">
                      <Film size={11} /> 云台
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {mission.waypoints.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-slate-500">
            <div className="text-xs tracking-wider uppercase mb-1">暂无航点</div>
            <div className="text-[11px] text-slate-600">点击 + 或导入 KML/GeoJSON</div>
          </div>
        )}
      </div>
    </div>
  );
}

export function Collapsible({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <div className="rounded-xl bg-slate-800/40 border border-slate-700/50">
      <div className="flex items-center justify-between px-3 py-2 text-xs font-bold text-cyan-200/90 tracking-wider uppercase cursor-pointer select-none">
        <span>{title}</span>
      </div>
      {defaultOpen && <div className="px-3 pb-3 pt-1">{children}</div>}
    </div>
  );
}
