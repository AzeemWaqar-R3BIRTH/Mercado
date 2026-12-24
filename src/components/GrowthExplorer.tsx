import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Minus, Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  GROWTH_SERVICES,
  SERVICE_PRESETS,
  type GrowthServiceNode,
  type ServicePresetId,
} from '../data/proposalData';
import {
  buildUniqueConduitPairs,
  filterServiceNodes,
  isConduitActive,
} from '../utils/orbitalGraph';

interface GrowthExplorerProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNodeChime: (freqs: number[]) => void;
}

const VIEW_W = 860;
const VIEW_H = 520;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;

const CATEGORY_META: Record<Exclude<ServicePresetId, 'all'>, { label: string; color: string }> = {
  demand: { label: 'Demand', color: '#FFCA28' },
  trust: { label: 'Trust', color: '#E5C6A0' },
  conversion: { label: 'Conversion', color: '#7AD3BE' },
};

function compute2DNodePosition(
  service: GrowthServiceNode,
  explode: number,
  index: number,
  total: number,
): { x: number; y: number; angleRad: number } {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(explode) ? explode : 0));
  // Spread evenly in crisp balanced ellipse around center so labels never overlap at any expand value
  const angleDeg = -90 + (index * 360) / total;
  const angleRad = (angleDeg * Math.PI) / 180;

  // Alternate slight inner/outer orbit rhythm modulated smoothly by Layer Expand slider
  const tierBias = service.category === 'conversion' ? 0.92 : service.category === 'trust' ? 1.0 : 1.08;
  const baseRx = 205 + clamped * 68;
  const baseRy = 148 + clamped * 44;
  const rx = baseRx * tierBias;
  const ry = baseRy * tierBias;

  return {
    x: CX + Math.cos(angleRad) * rx,
    y: CY + Math.sin(angleRad) * ry,
    angleRad,
  };
}

function getLabelLayout(x: number, y: number, angleRad: number): {
  lx: number;
  ly: number;
  anchor: 'start' | 'middle' | 'end';
} {
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  if (Math.abs(cos) < 0.32) {
    // Top or bottom stations
    return {
      lx: x,
      ly: sin < 0 ? y - 36 : y + 44,
      anchor: 'middle',
    };
  }
  return {
    lx: cos > 0 ? x + 34 : x - 34,
    ly: y + 4,
    anchor: cos > 0 ? 'start' : 'end',
  };
}

export function GrowthExplorer({
  soundEnabled,
  onToggleSound,
  onNodeChime,
}: GrowthExplorerProps) {
  const [preset, setPreset] = useState<ServicePresetId>('all');
  const [selectedId, setSelectedId] = useState<string>(GROWTH_SERVICES[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [explode, setExplode] = useState<number>(0.36);
  const [zoom, setZoom] = useState<number>(1);
  const onNodeChimeRef = useRef(onNodeChime);
  onNodeChimeRef.current = onNodeChime;

  const visibleServices = useMemo(
    () => filterServiceNodes(GROWTH_SERVICES, preset),
    [preset],
  );
  const visibleIds = useMemo(
    () => new Set(visibleServices.map((s) => s.id)),
    [visibleServices],
  );
  const conduitPairs = useMemo(
    () => buildUniqueConduitPairs(GROWTH_SERVICES),
    [],
  );

  const activeService: GrowthServiceNode =
    GROWTH_SERVICES.find((s) => s.id === selectedId) || GROWTH_SERVICES[0];
  const focusId = hoveredId ?? selectedId;

  const nodePositions = useMemo(() => {
    const map = new Map<string, { x: number; y: number; angleRad: number }>();
    GROWTH_SERVICES.forEach((service, idx) => {
      map.set(service.id, compute2DNodePosition(service, explode, idx, GROWTH_SERVICES.length));
    });
    return map;
  }, [explode]);

  const handleSelectService = (service: GrowthServiceNode) => {
    setSelectedId(service.id);
    onNodeChimeRef.current(service.chordFreqs);
  };

  const handleResetView = () => {
    setExplode(0.36);
    setPreset('all');
    setZoom(1);
    setSelectedId(GROWTH_SERVICES[0].id);
  };

  const innerRingRx = 104 + explode * 18;
  const innerRingRy = 74 + explode * 12;
  const midRingRx = 205 + explode * 68;
  const midRingRy = 148 + explode * 44;

  // Degree tick marks along outer compass ellipse
  const tickMarks = useMemo(() => {
    const ticks: Array<{ x1: number; y1: number; x2: number; y2: number; major: boolean }> = [];
    for (let deg = 0; deg < 360; deg += 15) {
      const r = (deg * Math.PI) / 180;
      const major = deg % 45 === 0;
      const len = major ? 9 : 4.5;
      ticks.push({
        x1: CX + Math.cos(r) * (midRingRx + 26),
        y1: CY + Math.sin(r) * (midRingRy + 19),
        x2: CX + Math.cos(r) * (midRingRx + 26 + len),
        y2: CY + Math.sin(r) * (midRingRy + 19 + len * 0.72),
        major,
      });
    }
    return ticks;
  }, [midRingRx, midRingRy]);

  return (
    <div className="space-y-5">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Crisp Vector Interactive 2D Architecture Stage */}
        <div
          data-cursor-theme="dark"
          className="relative flex flex-col overflow-hidden rounded-sm border border-[#093B32]/20 bg-[#072E27] lg:col-span-8"
        >
          {/* Quiet top legend bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FAF8F4]/10 bg-[#062620] px-4 py-2.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E5C6A0]">
              Interactive 2D System Map · Click any station
            </span>
            <div className="flex items-center gap-3.5">
              {(Object.keys(CATEGORY_META) as Array<Exclude<ServicePresetId, 'all'>>).map((key) => (
                <span key={key} className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FAF8F4]/80">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: CATEGORY_META[key].color }}
                    aria-hidden="true"
                  />
                  {CATEGORY_META[key].label}
                </span>
              ))}
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FFCA28] tabular-nums">
                {visibleServices.length}/8
              </span>
            </div>
          </div>

          {/* Vector SVG Interactive Canvas */}
          <div
            data-testid="explorer-2d-container"
            className="relative flex h-[320px] w-full items-center justify-center overflow-hidden bg-[#093B32] sm:h-[370px] lg:h-[395px]"
          >
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="h-full w-full select-none transition-transform duration-300 ease-out"
              style={{ transform: `scale(${zoom})` }}
              role="img"
              aria-label="Interactive 2D Core Growth Architecture map showing eight connected stations around Mercado Coffee Bar"
            >
              <defs>
                <radialGradient id="mercadoCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFCA28" stopOpacity="0.28" />
                  <stop offset="55%" stopColor="#FFCA28" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#093B32" stopOpacity="0" />
                </radialGradient>
                <pattern id="blueprintGrid" width="36" height="36" patternUnits="userSpaceOnUse">
                  <path
                    d="M 36 0 L 0 0 0 36"
                    fill="none"
                    stroke="rgba(229,198,160,0.065)"
                    strokeWidth="0.75"
                  />
                </pattern>
              </defs>

              {/* Subtle architectural grid background */}
              <rect width={VIEW_W} height={VIEW_H} fill="url(#blueprintGrid)" />
              <circle cx={CX} cy={CY} r={195} fill="url(#mercadoCoreGlow)" />

              {/* Crosshair axes */}
              <line x1={60} y1={CY} x2={VIEW_W - 60} y2={CY} stroke="rgba(229,198,160,0.12)" strokeWidth="1" strokeDasharray="3 5" />
              <line x1={CX} y1={32} x2={CX} y2={VIEW_H - 32} stroke="rgba(229,198,160,0.12)" strokeWidth="1" strokeDasharray="3 5" />

              {/* Concentric orbital blueprint ellipses */}
              <ellipse
                cx={CX}
                cy={CY}
                rx={innerRingRx}
                ry={innerRingRy}
                fill="none"
                stroke="rgba(255,202,40,0.22)"
                strokeWidth="1"
              />
              <ellipse
                cx={CX}
                cy={CY}
                rx={midRingRx}
                ry={midRingRy}
                fill="none"
                stroke="rgba(229,198,160,0.34)"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <ellipse
                cx={CX}
                cy={CY}
                rx={midRingRx + 26}
                ry={midRingRy + 19}
                fill="none"
                stroke="rgba(229,198,160,0.12)"
                strokeWidth="0.9"
              />

              {/* Outer degree compass ticks */}
              {tickMarks.map((tick, idx) => (
                <line
                  key={idx}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={tick.x2}
                  y2={tick.y2}
                  stroke={tick.major ? 'rgba(255,202,40,0.45)' : 'rgba(229,198,160,0.22)'}
                  strokeWidth={tick.major ? '1.3' : '0.8'}
                />
              ))}

              {/* Hub radial spokes */}
              {GROWTH_SERVICES.map((service) => {
                const pos = nodePositions.get(service.id);
                if (!pos) return null;
                const isActive = service.id === focusId;
                const isVisible = visibleIds.has(service.id);
                return (
                  <line
                    key={`spoke-${service.id}`}
                    x1={CX}
                    y1={CY}
                    x2={pos.x}
                    y2={pos.y}
                    stroke={isActive ? '#FFCA28' : '#E5C6A0'}
                    strokeWidth={isActive ? 1.8 : 0.9}
                    strokeOpacity={isActive ? 0.8 : isVisible ? 0.22 : 0.06}
                  />
                );
              })}

              {/* Curved Bezier conduits between interdependent stations */}
              {conduitPairs.map((pair) => {
                const a = nodePositions.get(pair.fromId);
                const b = nodePositions.get(pair.toId);
                if (!a || !b) return null;
                const mx = (a.x + b.x) * 0.5 + (CX - (a.x + b.x) * 0.5) * 0.28;
                const my = (a.y + b.y) * 0.5 + (CY - (a.y + b.y) * 0.5) * 0.28;
                const active = isConduitActive(pair, visibleIds, focusId);
                return (
                  <path
                    key={pair.key}
                    d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                    fill="none"
                    stroke={active ? '#FFCA28' : '#E5C6A0'}
                    strokeWidth={active ? 2.2 : 1}
                    strokeOpacity={active ? 0.88 : 0.14}
                    strokeDasharray={active ? '6 4' : undefined}
                    className="transition-all duration-300"
                  />
                );
              })}

              {/* Central Brand Core Emblem */}
              <g transform={`translate(${CX}, ${CY})`}>
                <circle r={54} fill="#062822" stroke="#FFCA28" strokeWidth="1.6" />
                <circle r={46} fill="none" stroke="rgba(229,198,160,0.42)" strokeWidth="1" strokeDasharray="2 3" />
                <text
                  y={-6}
                  textAnchor="middle"
                  fill="#FAF8F4"
                  fontSize="13"
                  fontWeight="600"
                  fontFamily="Fraunces, Georgia, serif"
                  letterSpacing="0.08em"
                >
                  MERCADO
                </text>
                <text
                  y={10}
                  textAnchor="middle"
                  fill="#FFCA28"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="0.18em"
                >
                  BRAND CORE
                </text>
                <text
                  y={24}
                  textAnchor="middle"
                  fill="rgba(229,198,160,0.75)"
                  fontSize="7"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="0.14em"
                >
                  GULISTAN E JOHAR
                </text>
              </g>

              {/* 8 Interactive Architectural Station Nodes */}
              {GROWTH_SERVICES.map((service) => {
                const pos = nodePositions.get(service.id);
                if (!pos) return null;
                const isSelected = service.id === selectedId;
                const isHovered = service.id === hoveredId;
                const isVisible = visibleIds.has(service.id);
                const isConnected = activeService.connections.includes(service.id);
                const catColor = CATEGORY_META[service.category].color;
                const label = getLabelLayout(pos.x, pos.y, pos.angleRad);

                return (
                  <g
                    key={service.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Station ${service.number} ${service.title}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectService(service)}
                    onMouseEnter={() => setHoveredId(service.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(service.id)}
                    onBlur={() => setHoveredId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectService(service);
                      }
                    }}
                    className="cursor-pointer outline-none"
                    style={{
                      opacity: isVisible ? 1 : 0.25,
                      transition: 'opacity 250ms ease',
                    }}
                  >
                    {/* Outer selection halo */}
                    {(isSelected || isHovered) && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={isSelected ? 31 : 27}
                        fill="rgba(255,202,40,0.14)"
                        stroke="#FFCA28"
                        strokeWidth={isSelected ? 1.5 : 1}
                        strokeOpacity={isSelected ? 0.9 : 0.6}
                      />
                    )}

                    {/* Node circle */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={22}
                      fill={isSelected ? '#FFCA28' : '#062620'}
                      stroke={isSelected ? '#FAF8F4' : isConnected ? '#FFCA28' : catColor}
                      strokeWidth={isSelected ? 2.2 : isConnected ? 1.8 : 1.4}
                    />

                    {/* Inner hairline ring */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={16.5}
                      fill="none"
                      stroke={isSelected ? 'rgba(9,59,50,0.3)' : 'rgba(250,248,244,0.18)'}
                      strokeWidth="0.75"
                    />

                    {/* Station Number */}
                    <text
                      x={pos.x}
                      y={pos.y + 4.5}
                      textAnchor="middle"
                      fill={isSelected ? '#093B32' : '#FAF8F4'}
                      fontSize="12"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {service.number}
                    </text>

                    {/* Crisp non overlapping station label */}
                    <text
                      x={label.lx}
                      y={label.ly}
                      textAnchor={label.anchor}
                      fill={isSelected ? '#FFCA28' : isHovered || isConnected ? '#FAF8F4' : 'rgba(250,248,244,0.86)'}
                      fontSize="11.5"
                      fontWeight={isSelected ? '700' : '600'}
                      fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
                    >
                      {service.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Unified Bottom Control Dock inside stage */}
          <div className="border-t border-[#FAF8F4]/15 bg-[#062822] px-3 py-2.5 text-[#FAF8F4]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Filter presets */}
              <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Service architecture filters">
                {SERVICE_PRESETS.map((item) => {
                  const active = preset === item.id;
                  const shortText =
                    item.id === 'all'
                      ? 'All 8'
                      : item.id === 'demand'
                        ? 'Demand'
                        : item.id === 'trust'
                          ? 'Trust'
                          : 'Convert';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      onClick={() => {
                        setPreset(item.id);
                        const match = filterServiceNodes(GROWTH_SERVICES, item.id);
                        if (match.length > 0 && !match.some((s) => s.id === selectedId)) {
                          handleSelectService(match[0]);
                        }
                      }}
                      className={`rounded-sm px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FFCA28] font-semibold text-[#093B32]'
                          : 'border border-[#FAF8F4]/20 text-[#FAF8F4]/85 hover:border-[#E5C6A0] hover:text-[#FFCA28]'
                      }`}
                    >
                      {shortText}
                    </button>
                  );
                })}
              </div>

              {/* Expand slider + Zoom + Reset + Sound */}
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#E5C6A0]">
                  <span className="whitespace-nowrap">Spread</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={explode}
                    onChange={(e) => setExplode(Number(e.target.value))}
                    className="rex-slider w-16"
                    aria-label="Expand 2D orbital service rings"
                  />
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.1).toFixed(2))))}
                    aria-label="Zoom out 2D map"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#FAF8F4]/25 text-[#FAF8F4] hover:border-[#FFCA28] hover:text-[#FFCA28]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                    aria-label="Zoom in 2D map"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#FAF8F4]/25 text-[#FAF8F4] hover:border-[#FFCA28] hover:text-[#FFCA28]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset 2D map view"
                    className="inline-flex items-center gap-1 rounded-sm border border-[#FAF8F4]/25 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#FAF8F4] hover:border-[#FFCA28] hover:text-[#FFCA28] whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSound}
                    aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#FAF8F4]/25 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#FAF8F4] hover:border-[#FFCA28] hover:text-[#FFCA28] whitespace-nowrap"
                  >
                    {soundEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                    <span>{soundEnabled ? 'On' : 'Off'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Structured Inspector Panel (Zero pricing in Chapter 04) */}
        <aside className="flex flex-col justify-between rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-6 sm:p-7 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#093B32]/12 pb-3">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#7A522C]">
                Station {activeService.number} · {activeService.classification}
              </span>
            </div>

            <h3 className="font-display text-2xl leading-snug text-[#093B32]">
              {activeService.title}
            </h3>

            <dl className="space-y-3.5 text-sm leading-relaxed">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A3412]">
                  Problem Solved
                </dt>
                <dd className="mt-1 text-[#093B32]/85">{activeService.problemSolved}</dd>
              </div>
              <div className="border-t border-[#093B32]/10 pt-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                  Execution
                </dt>
                <dd className="mt-1 text-[#093B32]/85">{activeService.execution}</dd>
              </div>
              <div className="border-t border-[#093B32]/10 pt-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#093B32]">
                  Commercial Outcome
                </dt>
                <dd className="mt-1 font-medium text-[#093B32]">
                  {activeService.commercialOutcome}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 border-t border-[#093B32]/12 pt-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
              Connected Stations
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {activeService.connections.map((connId) => {
                const target = GROWTH_SERVICES.find((s) => s.id === connId);
                if (!target) return null;
                return (
                  <button
                    key={connId}
                    type="button"
                    onClick={() => handleSelectService(target)}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#093B32]/20 px-2.5 py-1 text-xs font-medium text-[#093B32] transition-colors hover:border-[#093B32] hover:bg-[#093B32] hover:text-[#FAF8F4]"
                  >
                    <span>
                      {target.number} · {target.shortLabel}
                    </span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Accessible Station Selector Rail below stage */}
      <div
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8"
        role="tablist"
        aria-label="Select core growth service station"
      >
        {GROWTH_SERVICES.map((service) => {
          const isSelected = service.id === selectedId;
          const isFilteredOut = preset !== 'all' && service.category !== preset;
          return (
            <button
              key={service.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectService(service)}
              className={`flex flex-col items-start rounded-sm border px-3 py-2.5 text-left transition-colors ${
                isSelected
                  ? 'border-[#093B32] bg-[#093B32] text-[#FAF8F4]'
                  : isFilteredOut
                    ? 'border-[#093B32]/10 bg-[#FAF8F4]/50 text-[#093B32]/45 hover:border-[#093B32]/30'
                    : 'border-[#093B32]/15 bg-[#FAF8F4] text-[#093B32] hover:border-[#093B32]/50'
              }`}
            >
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isSelected ? 'text-[#FFCA28]' : 'text-[#7A522C]'
                }`}
              >
                {service.number}
              </span>
              <span className="mt-0.5 text-xs font-semibold leading-tight">
                {service.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
