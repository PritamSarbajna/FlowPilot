import { useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { Activity, Clock, Sparkles } from 'lucide-react';
import { AnimatedNumber } from '../ui/MotionPrimitives';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

const VIEW_W = 680;
const VIEW_H = 224;
const PAD = { top: 20, right: 20, bottom: 30, left: 38 };
const PLOT_W = VIEW_W - PAD.left - PAD.right;
const PLOT_H = VIEW_H - PAD.top - PAD.bottom;

function buildClampedSpline(points, minY, maxY) {
  if (points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  }

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  const tension = 0.22;

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = Math.max(minY, Math.min(maxY, p1.y + (p2.y - p0.y) * tension));
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = Math.max(minY, Math.min(maxY, p2.y - (p3.y - p1.y) * tension));

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return path;
}

function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateValue));
}

function formatAxisLabel(dateValue) {
  if (!dateValue) return '';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateValue));
}

export default function TelemetrySplineChart({
  audits = [],
  title = 'SEO Trajectory',
  subtitle = 'Chronological audit performance',
  onPointClick,
  compact = false,
}) {
  const uid = useId().replace(/:/g, '');
  const layoutGroupId = useId();
  const svgRef = useRef(null);

  const [metric, setMetric] = useState('score');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Ordered oldest -> newest for chronological left-to-right plot
  const series = useMemo(() => {
    return [...audits]
      .filter((a) => a.status === 'completed' && typeof a.score === 'number')
      .sort(
        (a, b) =>
          new Date(a.completedAt || a.createdAt).getTime() -
          new Date(b.completedAt || b.createdAt).getTime()
      )
      .slice(-16)
      .map((a) => ({
        id: a._id,
        score: Math.round(a.score),
        latency:
          typeof a.report?.responseTimeMs === 'number'
            ? Math.round(a.report.responseTimeMs)
            : null,
        date: a.completedAt || a.createdAt,
        hostname: a.websiteId?.hostname || a.websiteId?.name || 'Domain',
        grade: a.report?.score?.grade || '',
        findingsCount: Array.isArray(a.report?.findings)
          ? a.report.findings.length
          : null,
      }));
  }, [audits]);

  const hasLatency = useMemo(
    () => series.some((item) => typeof item.latency === 'number'),
    [series]
  );

  const activeMetric = metric === 'latency' && hasLatency ? 'latency' : 'score';

  const activeSeries = useMemo(() => {
    if (activeMetric === 'latency') {
      return series.filter((item) => typeof item.latency === 'number');
    }
    return series;
  }, [series, activeMetric]);

  const { coords, linePath, areaPath, ticks, benchmarkY, avgValue, latestPoint, minVal, maxVal } =
    useMemo(() => {
      if (activeSeries.length === 0) {
        return {
          coords: [],
          linePath: '',
          areaPath: '',
          ticks: [0, 25, 50, 75, 100],
          benchmarkY: null,
          avgValue: null,
          latestPoint: null,
          minVal: 0,
          maxVal: 100,
        };
      }

      const values = activeSeries.map((d) =>
        activeMetric === 'latency' ? d.latency : d.score
      );

      let domainMin = 0;
      let domainMax = 100;
      let gridTicks = [0, 25, 50, 75, 100];

      if (activeMetric === 'latency') {
        const rawMin = Math.min(...values);
        const rawMax = Math.max(...values);
        const pad = Math.max(40, Math.round((rawMax - rawMin) * 0.22));
        domainMin = Math.max(0, Math.floor((rawMin - pad) / 10) * 10);
        domainMax = Math.ceil((rawMax + pad) / 10) * 10;
        if (domainMax <= domainMin) domainMax = domainMin + 100;
        const step = (domainMax - domainMin) / 4;
        gridTicks = [0, 1, 2, 3, 4].map((i) => Math.round(domainMin + step * i));
      }

      const span = Math.max(1, domainMax - domainMin);
      const count = activeSeries.length;

      const mapped = activeSeries.map((item, idx) => {
        const val = activeMetric === 'latency' ? item.latency : item.score;
        const x =
          count === 1
            ? PAD.left + PLOT_W / 2
            : PAD.left + (idx / (count - 1)) * PLOT_W;
        const ratio = Math.max(0, Math.min(1, (val - domainMin) / span));
        const y = PAD.top + PLOT_H - ratio * PLOT_H;
        return { ...item, value: val, x, y, idx };
      });

      const baseY = PAD.top + PLOT_H;
      const curve = buildClampedSpline(mapped, PAD.top, baseY);
      const firstX = mapped[0].x;
      const lastX = mapped[mapped.length - 1].x;
      const area =
        mapped.length > 1
          ? `${curve} L ${lastX.toFixed(2)} ${baseY.toFixed(2)} L ${firstX.toFixed(2)} ${baseY.toFixed(2)} Z`
          : '';

      const avg = Math.round(
        values.reduce((sum, v) => sum + v, 0) / values.length
      );
      const benchVal = activeMetric === 'score' ? 75 : avg;
      const benchRatio = Math.max(
        0,
        Math.min(1, (benchVal - domainMin) / span)
      );
      const benchY = PAD.top + PLOT_H - benchRatio * PLOT_H;

      return {
        coords: mapped,
        linePath: curve,
        areaPath: area,
        ticks: gridTicks,
        benchmarkY: benchY,
        avgValue: avg,
        latestPoint: mapped[mapped.length - 1],
        minVal: domainMin,
        maxVal: domainMax,
      };
    }, [activeSeries, activeMetric]);

  const cursorX = useMotionValue(latestPoint?.x ?? PAD.left);
  const cursorY = useMotionValue(latestPoint?.y ?? PAD.top);
  const springX = useSpring(cursorX, { stiffness: 460, damping: 34, mass: 0.5 });
  const springY = useSpring(cursorY, { stiffness: 460, damping: 34, mass: 0.5 });

  const activePoint =
    hoveredIdx !== null && coords[hoveredIdx] ? coords[hoveredIdx] : latestPoint;

  const handlePointerMove = (event) => {
    if (!svgRef.current || coords.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width) return;

    const svgX = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    let nearestIdx = 0;
    let bestDist = Infinity;

    for (let i = 0; i < coords.length; i += 1) {
      const dist = Math.abs(coords[i].x - svgX);
      if (dist < bestDist) {
        bestDist = dist;
        nearestIdx = i;
      }
    }

    if (nearestIdx !== hoveredIdx) {
      setHoveredIdx(nearestIdx);
    }
    cursorX.set(coords[nearestIdx].x);
    cursorY.set(coords[nearestIdx].y);
  };

  const handlePointerLeave = () => {
    setHoveredIdx(null);
    if (latestPoint) {
      cursorX.set(latestPoint.x);
      cursorY.set(latestPoint.y);
    }
  };

  const isScore = activeMetric === 'score';
  const accentStroke = isScore ? '#4d8dff' : '#ffc06a';
  const accentGlow = isScore ? 'rgba(47, 123, 255, 0.55)' : 'rgba(255, 192, 106, 0.5)';

  return (
    <motion.section
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.42, ease: EASE_OUT }}
      className="ws-card trace-line relative flex min-w-0 flex-col justify-between overflow-hidden rounded-xl p-5"
    >
      {/* Header + metric switcher */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rim flex h-6 w-6 items-center justify-center rounded-md text-[#7fabff]">
              <Activity size={13} />
            </span>
            <h2 className="text-sm font-semibold text-white">{title}</h2>
          </div>
          <p className="mt-1 text-[11px] text-[#8b93a3]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {avgValue !== null && (
            <div className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[11px] text-[#8b93a3]">
              Avg{' '}
              <span className="ml-1 font-mono font-semibold text-white">
                <AnimatedNumber value={avgValue} suffix={isScore ? '/100' : 'ms'} />
              </span>
            </div>
          )}

          {hasLatency && (
            <div className="relative inline-flex rounded-lg border border-white/[0.09] bg-[#070a11] p-0.5 text-[11px]">
              {[
                { id: 'score', label: 'Score', icon: Sparkles },
                { id: 'latency', label: 'Latency', icon: Clock },
              ].map((tab) => {
                const active = activeMetric === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setHoveredIdx(null);
                      setMetric(tab.id);
                    }}
                    className={`relative z-10 inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                      active ? 'text-white' : 'text-[#8b93a3] hover:text-slate-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={layoutGroupId}
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 -z-10 rounded-md border border-[#4d8dff]/35 bg-[#2f7bff]/20"
                      />
                    )}
                    <Icon size={11} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {coords.length === 0 ? (
        <div className="flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-white/[0.015] px-6 text-center">
          <Activity size={20} className="text-[#4d8dff]" />
          <p className="mt-2.5 text-xs font-medium text-slate-200">
            No completed audit telemetry yet
          </p>
          <p className="mt-1 max-w-xs text-[11px] text-[#8b93a3]">
            Complete an SEO audit to chart real score trajectory and response latency here.
          </p>
        </div>
      ) : (
        <div className="relative">
          {/* Interactive hover readout pill */}
          <AnimatePresence mode="wait">
            {activePoint && (
              <motion.div
                key={`${activePoint.id}-${activeMetric}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 text-[11px]"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor: accentStroke,
                      boxShadow: `0 0 8px ${accentGlow}`,
                    }}
                  />
                  <span className="truncate font-mono font-medium text-slate-200">
                    {activePoint.hostname}
                  </span>
                  <span className="hidden text-[#64748b] sm:inline">·</span>
                  <span className="hidden text-[#8b93a3] sm:inline">
                    {formatShortDate(activePoint.date)}
                  </span>
                </div>

                <div className="flex items-center gap-3 font-mono">
                  {activePoint.findingsCount !== null && (
                    <span className="text-[#8b93a3]">
                      {activePoint.findingsCount} findings
                    </span>
                  )}
                  <span
                    className="font-semibold"
                    style={{ color: isScore ? '#7fabff' : '#ffc06a' }}
                  >
                    {activePoint.value}
                    {isScore ? '/100' : ' ms'}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Animated SVG Plot */}
          <div className={compact ? 'h-[175px] w-full' : 'h-[215px] w-full'}>
            <svg
              ref={svgRef}
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              preserveAspectRatio="none"
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              onClick={() => {
                if (hoveredIdx !== null && coords[hoveredIdx] && onPointClick) {
                  onPointClick(coords[hoveredIdx].id);
                }
              }}
              className={`h-full w-full select-none overflow-visible ${
                onPointClick ? 'cursor-pointer' : 'cursor-crosshair'
              }`}
              role="img"
              aria-label={title}
            >
              <defs>
                <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={accentStroke}
                    stopOpacity="0.34"
                  />
                  <stop
                    offset="70%"
                    stopColor={accentStroke}
                    stopOpacity="0.06"
                  />
                  <stop offset="100%" stopColor={accentStroke} stopOpacity="0" />
                </linearGradient>

                <linearGradient id={`stroke-${uid}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={isScore ? '#2f7bff' : '#f59e0b'} />
                  <stop offset="60%" stopColor={accentStroke} />
                  <stop offset="100%" stopColor={isScore ? '#7fabff' : '#ffd89a'} />
                </linearGradient>

                <filter id={`glow-${uid}`} x="-10%" y="-25%" width="120%" height="150%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                <clipPath id={`sweep-${uid}`}>
                  <motion.rect
                    key={`clip-${activeMetric}-${coords.length}`}
                    x={PAD.left}
                    y={0}
                    height={VIEW_H}
                    initial={{ width: 0 }}
                    animate={{ width: PLOT_W + 24 }}
                    transition={{ duration: 1.05, ease: EASE_OUT }}
                  />
                </clipPath>
              </defs>

              {/* Horizontal gridlines + Y labels */}
              {ticks.map((tick) => {
                const ratio = Math.max(
                  0,
                  Math.min(1, (tick - minVal) / Math.max(1, maxVal - minVal))
                );
                const y = PAD.top + PLOT_H - ratio * PLOT_H;
                return (
                  <g key={tick}>
                    <line
                      x1={PAD.left}
                      y1={y}
                      x2={VIEW_W - PAD.right}
                      y2={y}
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="1"
                    />
                    <text
                      x={PAD.left - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fill="#64748b"
                      fontSize="10"
                      fontFamily="ui-monospace, monospace"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Benchmark dashed threshold */}
              {benchmarkY !== null && (
                <motion.line
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.7 }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                  x1={PAD.left}
                  y1={benchmarkY}
                  x2={VIEW_W - PAD.right}
                  y2={benchmarkY}
                  stroke={isScore ? 'rgba(127, 171, 255, 0.35)' : 'rgba(255, 192, 106, 0.35)'}
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              )}

              {/* Gradient Area Fill Curtain */}
              {areaPath && (
                <path
                  d={areaPath}
                  fill={`url(#area-${uid})`}
                  clipPath={`url(#sweep-${uid})`}
                />
              )}

              {/* Outer Glow Trace & Crisp Primary Path */}
              {coords.length > 1 ? (
                <>
                  <motion.path
                    key={`glow-${activeMetric}-${coords.length}`}
                    d={linePath}
                    fill="none"
                    stroke={accentGlow}
                    strokeWidth="6"
                    strokeLinecap="round"
                    style={{ filter: `url(#glow-${uid})`, opacity: 0.45 }}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.45 }}
                    transition={{ duration: 1.05, ease: EASE_OUT }}
                  />
                  <motion.path
                    key={`line-${activeMetric}-${coords.length}`}
                    d={linePath}
                    fill="none"
                    stroke={`url(#stroke-${uid})`}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.05, ease: EASE_OUT }}
                  />
                </>
              ) : (
                <motion.line
                  x1={PAD.left}
                  y1={coords[0].y}
                  x2={VIEW_W - PAD.right}
                  y2={coords[0].y}
                  stroke={`url(#stroke-${uid})`}
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.7 }}
                  transition={{ duration: 0.8, ease: EASE_OUT }}
                />
              )}

              {/* Spring-scrubbed Vertical Laser Guide */}
              {hoveredIdx !== null && (
                <motion.line
                  x1={springX}
                  x2={springX}
                  y1={PAD.top}
                  y2={PAD.top + PLOT_H}
                  stroke="rgba(127, 171, 255, 0.38)"
                  strokeWidth="1.25"
                  strokeDasharray="3 3"
                />
              )}

              {/* Data Nodes */}
              {coords.map((pt, i) => {
                const isLatest = i === coords.length - 1;
                const isHovered = hoveredIdx === i;
                return (
                  <g key={pt.id}>
                    {isLatest && (
                      <motion.circle
                        cx={pt.x}
                        cy={pt.y}
                        fill={accentGlow}
                        initial={{ r: 5, opacity: 0.55 }}
                        animate={{
                          r: [5, 14, 5],
                          opacity: [0.55, 0, 0.55],
                        }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                    )}
                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      fill={isHovered || isLatest ? accentStroke : '#090c14'}
                      stroke={accentStroke}
                      strokeWidth={isHovered || isLatest ? 2 : 1.75}
                      initial={{ r: 0, opacity: 0 }}
                      animate={{
                        r: isHovered ? 5.5 : isLatest ? 4.2 : 2.8,
                        opacity: 1,
                      }}
                      transition={{
                        delay: 0.18 + (i / Math.max(1, coords.length)) * 0.65,
                        ...SPRING_SNAPPY,
                      }}
                    />
                  </g>
                );
              })}

              {/* Spring Halo on Hovered Point */}
              {hoveredIdx !== null && (
                <motion.circle
                  cx={springX}
                  cy={springY}
                  r={9}
                  fill="none"
                  stroke={accentStroke}
                  strokeOpacity={0.55}
                  strokeWidth="1.5"
                />
              )}

              {/* X-Axis Timestamps (first, mid, latest) */}
              {coords.length > 0 && (
                <g fill="#64748b" fontSize="10" fontFamily="ui-monospace, monospace">
                  <text x={coords[0].x} y={VIEW_H - 6} textAnchor="start">
                    {formatAxisLabel(coords[0].date)}
                  </text>
                  {coords.length > 2 && (
                    <text
                      x={coords[Math.floor(coords.length / 2)].x}
                      y={VIEW_H - 6}
                      textAnchor="middle"
                    >
                      {formatAxisLabel(coords[Math.floor(coords.length / 2)].date)}
                    </text>
                  )}
                  {coords.length > 1 && (
                    <text
                      x={coords[coords.length - 1].x}
                      y={VIEW_H - 6}
                      textAnchor="end"
                    >
                      {formatAxisLabel(coords[coords.length - 1].date)}
                    </text>
                  )}
                </g>
              )}
            </svg>
          </div>
        </div>
      )}
    </motion.section>
  );
}
