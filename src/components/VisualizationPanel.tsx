import React, { useState } from 'react';
import { Activity, BarChart3, Radar, TrendingDown, TrendingUp } from 'lucide-react';
import type { ChartData, RadarMetrics } from '../types/reality';

interface VisualizationPanelProps {
  charts: ChartData;
  activePhaseIndex: number;
  onSelectPhase?: (idx: number) => void;
  accentColor: string;
  compact?: boolean;
}

const DEFAULT_RADAR_LABELS: { key: keyof RadarMetrics; label: string }[] = [
  { key: 'economy', label: 'Economy' },
  { key: 'society', label: 'Society' },
  { key: 'psychology', label: 'Wellbeing' },
  { key: 'technology', label: 'Innovation' },
  { key: 'ecology', label: 'Environment' },
  { key: 'governance', label: 'Balance' }
];

export const VisualizationPanel: React.FC<VisualizationPanelProps> = ({
  charts,
  activePhaseIndex,
  onSelectPhase,
  accentColor,
  compact = false
}) => {
  const [hoveredPhase, setHoveredPhase] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'trajectory' | 'radar' | 'sectors'>('all');

  const displayIdx = hoveredPhase ?? activePhaseIndex;
  const activePoint = charts.trajectory[displayIdx] ?? charts.trajectory[0];
  const firstPoint = charts.trajectory[0] ?? activePoint;

  const radarAxes = DEFAULT_RADAR_LABELS.map((item) => ({
    key: item.key,
    label: charts.radarLabels?.[item.key] ?? item.label
  }));

  // Trajectory Chart SVG Dimensions
  const trajW = 540;
  const trajH = 220;
  const padL = 36;
  const padR = 24;
  const padT = 18;
  const padB = 32;
  const plotW = trajW - padL - padR;
  const plotH = trajH - padT - padB;

  const xFor = (idx: number) =>
    padL + (idx / Math.max(1, charts.trajectory.length - 1)) * plotW;
  const yFor = (val: number) => padT + ((100 - val) / 100) * plotH;

  const makePath = (key: 'metricA' | 'metricB' | 'metricC') =>
    charts.trajectory
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(pt[key]).toFixed(1)}`)
      .join(' ');

  const makeArea = (key: 'metricA' | 'metricB' | 'metricC') => {
    const line = makePath(key);
    const lastX = xFor(charts.trajectory.length - 1).toFixed(1);
    const firstX = xFor(0).toFixed(1);
    const bottomY = (padT + plotH).toFixed(1);
    return `${line} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  // Radar Geometry
  const rSize = 230;
  const cx = rSize / 2;
  const cy = rSize / 2;
  const maxR = 72;

  const radarPoints = (metrics: RadarMetrics) =>
    radarAxes
      .map((axis, idx) => {
        const angle = (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
        const r = (metrics[axis.key] / 100) * maxR;
        return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
      })
      .join(' ');

  const showTraj = !compact || activeTab === 'all' || activeTab === 'trajectory';
  const showRadar = !compact || activeTab === 'all' || activeTab === 'radar';
  const showSectors = !compact || activeTab === 'all' || activeTab === 'sectors';

  const kpis = [
    {
      label: charts.metricLabels.metricA,
      val: activePoint?.metricA ?? 50,
      delta: (activePoint?.metricA ?? 50) - (firstPoint?.metricA ?? 50),
      color: '#38bdf8'
    },
    {
      label: charts.metricLabels.metricB,
      val: activePoint?.metricB ?? 50,
      delta: (activePoint?.metricB ?? 50) - (firstPoint?.metricB ?? 50),
      color: '#f59e0b'
    },
    {
      label: charts.metricLabels.metricC,
      val: activePoint?.metricC ?? 50,
      delta: (activePoint?.metricC ?? 50) - (firstPoint?.metricC ?? 50),
      color: '#34d399'
    }
  ];

  return (
    <div className={`viz-panel ${compact ? 'viz-compact' : ''}`}>
      {!compact && (
        <div className="kpi-summary-row">
          {kpis.map((k) => {
            const up = k.delta >= 0;
            return (
              <div key={k.label} className="kpi-card" style={{ borderTopColor: k.color }}>
                <span className="kpi-label">{k.label}</span>
                <div className="kpi-value-row">
                  <strong style={{ color: k.color }}>{k.val}%</strong>
                  <span className={`kpi-delta ${up ? 'pos' : 'neg'}`}>
                    {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {up ? `+${k.delta}` : k.delta}% vs start
                  </span>
                </div>
                <div className="kpi-mini-bar">
                  <div style={{ width: `${k.val}%`, backgroundColor: k.color }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {compact && (
        <div className="viz-tabs">
          <button type="button" className={activeTab === 'all' ? 'active' : ''} onClick={() => setActiveTab('all')}>
            All
          </button>
          <button type="button" className={activeTab === 'trajectory' ? 'active' : ''} onClick={() => setActiveTab('trajectory')}>
            Timeline
          </button>
          <button type="button" className={activeTab === 'radar' ? 'active' : ''} onClick={() => setActiveTab('radar')}>
            Radar
          </button>
          <button type="button" className={activeTab === 'sectors' ? 'active' : ''} onClick={() => setActiveTab('sectors')}>
            Impacts
          </button>
        </div>
      )}

      <div className={`viz-grid ${compact ? 'compact-grid' : 'spacious-grid'}`}>
        {/* 1. Trajectory Multi-Line Chart */}
        {showTraj && (
          <div className="viz-card viz-card-wide">
            <div className="viz-card-header">
              <span className="viz-title">
                <Activity size={15} style={{ color: accentColor }} />
                Consequences Over Time (Click any phase to shift the 3D World)
              </span>
              <span className="viz-badge">Phase: {activePoint?.phase}</span>
            </div>

            <div className="traj-legend">
              <span>
                <i style={{ background: '#38bdf8' }} />
                {charts.metricLabels.metricA}: <strong>{activePoint?.metricA}%</strong>
              </span>
              <span>
                <i style={{ background: '#f59e0b' }} />
                {charts.metricLabels.metricB}: <strong>{activePoint?.metricB}%</strong>
              </span>
              <span>
                <i style={{ background: '#34d399' }} />
                {charts.metricLabels.metricC}: <strong>{activePoint?.metricC}%</strong>
              </span>
            </div>

            <svg viewBox={`0 0 ${trajW} ${trajH}`} className="traj-svg">
              <defs>
                <linearGradient id="gradA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="gradC" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#34d399" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[0, 25, 50, 75, 100].map((v) => (
                <g key={v}>
                  <line
                    x1={padL}
                    y1={yFor(v)}
                    x2={trajW - padR}
                    y2={yFor(v)}
                    stroke="rgba(148,163,184,0.14)"
                    strokeDasharray="3 3"
                  />
                  <text x={padL - 8} y={yFor(v) + 3} fontSize="10" fill="#64748b" textAnchor="end">
                    {v}
                  </text>
                </g>
              ))}

              <line
                x1={xFor(displayIdx)}
                y1={padT}
                x2={xFor(displayIdx)}
                y2={padT + plotH}
                stroke={accentColor}
                strokeOpacity="0.6"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />

              <path d={makeArea('metricA')} fill="url(#gradA)" />
              <path d={makeArea('metricC')} fill="url(#gradC)" />
              <path d={makePath('metricA')} fill="none" stroke="#38bdf8" strokeWidth="2.8" />
              <path d={makePath('metricB')} fill="none" stroke="#f59e0b" strokeWidth="2.8" />
              <path d={makePath('metricC')} fill="none" stroke="#34d399" strokeWidth="2.8" />

              {charts.trajectory.map((pt, idx) => {
                const isSelected = idx === displayIdx;
                return (
                  <g
                    key={pt.phase}
                    onMouseEnter={() => setHoveredPhase(idx)}
                    onMouseLeave={() => setHoveredPhase(null)}
                    onClick={() => onSelectPhase?.(idx)}
                    style={{ cursor: onSelectPhase ? 'pointer' : 'default' }}
                  >
                    <rect x={xFor(idx) - 28} y={padT} width={56} height={plotH + 28} fill="transparent" />
                    <circle cx={xFor(idx)} cy={yFor(pt.metricA)} r={isSelected ? 5.5 : 3.6} fill="#38bdf8" />
                    <circle cx={xFor(idx)} cy={yFor(pt.metricB)} r={isSelected ? 5.5 : 3.6} fill="#f59e0b" />
                    <circle cx={xFor(idx)} cy={yFor(pt.metricC)} r={isSelected ? 5.5 : 3.6} fill="#34d399" />
                    <text
                      x={xFor(idx)}
                      y={trajH - 8}
                      fontSize="11"
                      fill={isSelected ? '#f8fafc' : '#94a3b8'}
                      fontWeight={isSelected ? '700' : '500'}
                      textAnchor="middle"
                    >
                      {pt.phase}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {/* 2. 6-Axis Impact Radar Chart */}
        {showRadar && (
          <div className="viz-card">
            <div className="viz-card-header">
              <span className="viz-title">
                <Radar size={15} style={{ color: accentColor }} />
                Reality vs. Normal Baseline
              </span>
              <span className="viz-sub-legend">
                <i className="dashed-dot" /> Normal <i className="solid-dot" style={{ background: accentColor }} /> Simulated
              </span>
            </div>

            <div className="radar-wrap">
              <svg viewBox={`0 0 ${rSize} ${rSize}`} className="radar-svg">
                {[0.25, 0.5, 0.75, 1].map((scale) => (
                  <polygon
                    key={scale}
                    points={radarAxes
                      .map((_, idx) => {
                        const angle = (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
                        const r = maxR * scale;
                        return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="rgba(148,163,184,0.18)"
                    strokeWidth="1"
                  />
                ))}

                {radarAxes.map((axis, idx) => {
                  const angle = (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
                  const lx = cx + Math.cos(angle) * (maxR + 22);
                  const ly = cy + Math.sin(angle) * (maxR + 18);
                  return (
                    <g key={axis.key}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={cx + Math.cos(angle) * maxR}
                        y2={cy + Math.sin(angle) * maxR}
                        stroke="rgba(148,163,184,0.22)"
                      />
                      <text x={lx} y={ly + 3} fontSize="10" fill="#cbd5e1" textAnchor="middle">
                        {axis.label}
                      </text>
                    </g>
                  );
                })}

                <polygon
                  points={radarPoints(charts.radarBaseline)}
                  fill="rgba(148,163,184,0.12)"
                  stroke="#94a3b8"
                  strokeWidth="1.6"
                  strokeDasharray="3 3"
                />
                <polygon
                  points={radarPoints(charts.radarReality)}
                  fill={`${accentColor}38`}
                  stroke={accentColor}
                  strokeWidth="2.4"
                />
              </svg>

              <div className="radar-numbers">
                {radarAxes.map((a) => {
                  const diff = charts.radarReality[a.key] - charts.radarBaseline[a.key];
                  return (
                    <div key={a.key} className="radar-stat-row">
                      <span>{a.label}</span>
                      <span className={diff >= 0 ? 'pos' : 'neg'}>
                        {charts.radarReality[a.key]} ({diff >= 0 ? `+${diff}` : diff})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 3. Sector Impact Breakdown */}
        {showSectors && (
          <div className="viz-card">
            <div className="viz-card-header">
              <span className="viz-title">
                <BarChart3 size={15} style={{ color: accentColor }} />
                Real-World Sector Shifts
              </span>
              <span className="viz-badge">Live Delta</span>
            </div>

            <div className="sector-list">
              {charts.sectors.map((sec) => {
                const isPos = sec.delta >= 0;
                return (
                  <div key={sec.name} className="sector-item">
                    <div className="sector-row-top">
                      <span className="sector-name">{sec.name}</span>
                      <span className={`sector-delta ${isPos ? 'pos' : 'neg'}`}>
                        {sec.current}% ({isPos ? `+${sec.delta}` : sec.delta}
                        {sec.unit})
                      </span>
                    </div>
                    <div className="sector-bar-track">
                      <div
                        className="sector-bar-baseline"
                        style={{ left: `${sec.baseline}%` }}
                        title={`Normal Baseline: ${sec.baseline}%`}
                      />
                      <div
                        className="sector-bar-fill"
                        style={{
                          width: `${Math.max(4, sec.current)}%`,
                          background: isPos
                            ? `linear-gradient(90deg, ${accentColor}, #34d399)`
                            : 'linear-gradient(90deg, #f97316, #fb7185)'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
