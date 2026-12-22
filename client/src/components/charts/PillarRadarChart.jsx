import { useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Compass } from 'lucide-react';
import { AnimatedNumber } from '../ui/MotionPrimitives';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

const PILLARS = [
  'Metadata',
  'Content',
  'Indexability',
  'Technical',
  'Accessibility',
  'Enhancements',
];

const CX = 150;
const CY = 132;
const MAX_R = 86;

function vertexAt(angleDeg, radius) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + Math.cos(rad) * radius,
    y: CY + Math.sin(rad) * radius,
  };
}

function buildPolygonPath(scores) {
  return scores
    .map((score, idx) => {
      const angle = -90 + idx * 60;
      const r = (Math.max(0, Math.min(100, score)) / 100) * MAX_R;
      const { x, y } = vertexAt(angle, r);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(' ') + ' Z';
}

const ORIGIN_PATH = buildPolygonPath([0, 0, 0, 0, 0, 0]);

export default function PillarRadarChart({
  categories = null,
  previousCategories = null,
  title = 'SEO Pillar Radar',
  subtitle = 'Weighted dimension scores across core checks',
  showComparisonLegend = true,
}) {
  const uid = useId().replace(/:/g, '');
  const [activeIdx, setActiveIdx] = useState(0);

  const scores = useMemo(() => {
    if (!categories) return null;
    const hasAny = PILLARS.some((key) => typeof categories[key]?.score === 'number');
    if (!hasAny) return null;
    return PILLARS.map((key) => Math.max(0, Math.min(100, Math.round(categories[key]?.score ?? 0))));
  }, [categories]);

  const prevScores = useMemo(() => {
    if (!previousCategories) return null;
    const hasAny = PILLARS.some((key) => typeof previousCategories[key]?.score === 'number');
    if (!hasAny) return null;
    return PILLARS.map((key) =>
      Math.max(0, Math.min(100, Math.round(previousCategories[key]?.score ?? 0)))
    );
  }, [previousCategories]);

  const dataPath = useMemo(() => (scores ? buildPolygonPath(scores) : ''), [scores]);
  const prevPath = useMemo(
    () => (prevScores ? buildPolygonPath(prevScores) : ''),
    [prevScores]
  );

  const rings = useMemo(
    () => [0.25, 0.5, 0.75, 1].map((ratio) => buildPolygonPath(Array(6).fill(ratio * 100))),
    []
  );

  const vertices = useMemo(() => {
    if (!scores) return [];
    return PILLARS.map((label, idx) => {
      const angle = -90 + idx * 60;
      const score = scores[idx];
      const pt = vertexAt(angle, (score / 100) * MAX_R);
      const outer = vertexAt(angle, MAX_R + 18);
      const axisEnd = vertexAt(angle, MAX_R);
      const prevScore = prevScores ? prevScores[idx] : null;
      const delta = prevScore !== null ? score - prevScore : null;
      return {
        label,
        idx,
        score,
        prevScore,
        delta,
        x: pt.x,
        y: pt.y,
        axisEnd,
        labelX: outer.x,
        labelY: outer.y,
      };
    });
  }, [scores, prevScores]);

  const activeVertex = vertices[activeIdx] || vertices[0] || null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.08, duration: 0.42, ease: EASE_OUT }}
      className="ws-card trace-line flex min-w-0 flex-col justify-between overflow-hidden rounded-xl p-5"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="rim flex h-6 w-6 items-center justify-center rounded-md text-[#7fabff]">
              <Compass size={13} />
            </span>
            <h2 className="text-sm font-semibold text-white">{title}</h2>
          </div>
          <p className="mt-1 text-[11px] text-[#8b93a3]">{subtitle}</p>
        </div>

        {showComparisonLegend && prevScores && (
          <div className="flex items-center gap-2.5 text-[10px] text-[#8b93a3]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#4d8dff]" /> Latest
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full border border-dashed border-[#ffc06a] bg-[#ffc06a]/30" /> Previous
            </span>
          </div>
        )}
      </div>

      {!scores ? (
        <div className="flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-white/[0.015] px-6 text-center">
          <Compass size={20} className="text-[#4d8dff]" />
          <p className="mt-2.5 text-xs font-medium text-slate-200">
            No category breakdown yet
          </p>
          <p className="mt-1 max-w-xs text-[11px] text-[#8b93a3]">
            Pillar scores appear once an audit report completes across Metadata, Content, and Technical checks.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-[220px] w-full max-w-[300px]">
            <svg
              viewBox="0 0 300 264"
              className="h-full w-full select-none overflow-visible"
              role="img"
              aria-label={title}
            >
              <defs>
                <radialGradient id={`radar-fill-${uid}`} cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#7fabff" stopOpacity="0.12" />
                  <stop offset="70%" stopColor="#2f7bff" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#2f7bff" stopOpacity="0.48" />
                </radialGradient>

                <filter id={`radar-glow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Ambient pulsing core glow */}
              <motion.circle
                cx={CX}
                cy={CY}
                fill="rgba(47, 123, 255, 0.08)"
                initial={{ r: MAX_R * 0.58, opacity: 0.35 }}
                animate={{
                  r: [MAX_R * 0.56, MAX_R * 0.68, MAX_R * 0.56],
                  opacity: [0.35, 0.65, 0.35],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Concentric hexagonal grid rings */}
              {rings.map((ringPath, idx) => (
                <motion.path
                  key={idx}
                  d={ringPath}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: idx * 0.06, duration: 0.45, ease: EASE_OUT }}
                  style={{ transformOrigin: `${CX}px ${CY}px` }}
                />
              ))}

              {/* Subtle rotating radar scan ray */}
              <motion.line
                x1={CX}
                y1={CY}
                x2={CX}
                y2={CY - MAX_R}
                stroke="rgba(127, 171, 255, 0.2)"
                strokeWidth="1.5"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: `${CX}px ${CY}px` }}
              />

              {/* 6 Radial Axis Spokes */}
              {vertices.map((v, idx) => (
                <motion.line
                  key={v.label}
                  x1={CX}
                  y1={CY}
                  x2={v.axisEnd.x}
                  y2={v.axisEnd.y}
                  stroke={
                    activeIdx === idx
                      ? 'rgba(127, 171, 255, 0.55)'
                      : 'rgba(255, 255, 255, 0.08)'
                  }
                  strokeWidth={activeIdx === idx ? 1.4 : 1}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.1 + idx * 0.04, duration: 0.45, ease: EASE_OUT }}
                />
              ))}

              {/* Optional previous-audit ghost comparison polygon */}
              {prevPath && (
                <motion.path
                  d={prevPath}
                  fill="rgba(255, 192, 106, 0.06)"
                  stroke="rgba(255, 192, 106, 0.65)"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                  initial={{ d: ORIGIN_PATH, opacity: 0 }}
                  animate={{ d: prevPath, opacity: 1 }}
                  transition={{ duration: 0.85, ease: EASE_OUT }}
                />
              )}

              {/* Primary glowing cobalt polygon */}
              <motion.path
                d={dataPath}
                fill={`url(#radar-fill-${uid})`}
                stroke="#4d8dff"
                strokeWidth="2.2"
                strokeLinejoin="round"
                style={{ filter: `url(#radar-glow-${uid})` }}
                initial={{ d: ORIGIN_PATH, opacity: 0 }}
                animate={{ d: dataPath, opacity: 1 }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
              />

              {/* Vertex dots + Axis labels */}
              {vertices.map((v, idx) => {
                const isSelected = activeIdx === idx;
                return (
                  <g
                    key={v.label}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <motion.circle
                        cx={v.x}
                        cy={v.y}
                        fill="rgba(77, 141, 255, 0.25)"
                        initial={{ r: 7, opacity: 0.7 }}
                        animate={{ r: [7, 13, 7], opacity: [0.7, 0.2, 0.7] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                      />
                    )}
                    <motion.circle
                      cx={v.x}
                      cy={v.y}
                      fill={isSelected ? '#7fabff' : '#090c14'}
                      stroke="#4d8dff"
                      strokeWidth="2"
                      initial={{ r: 0, opacity: 0 }}
                      animate={{ r: isSelected ? 4.8 : 3.4, opacity: 1 }}
                      transition={{ delay: 0.35 + idx * 0.05, ...SPRING_SNAPPY }}
                    />
                    <text
                      x={v.labelX}
                      y={v.labelY + 3}
                      textAnchor="middle"
                      fill={isSelected ? '#ffffff' : '#8b93a3'}
                      fontSize="10"
                      fontWeight={isSelected ? '600' : '500'}
                    >
                      {v.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Interactive Pillar Readout Strip */}
          {activeVertex && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeVertex.label}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-200">{activeVertex.label}</span>
                <div className="flex items-center gap-2 font-mono">
                  {activeVertex.delta !== null && activeVertex.delta !== 0 && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        activeVertex.delta > 0
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {activeVertex.delta > 0 ? `+${activeVertex.delta}` : activeVertex.delta}
                    </span>
                  )}
                  <span className="font-semibold text-[#7fabff]">
                    <AnimatedNumber value={activeVertex.score} suffix="/100" />
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      )}
    </motion.section>
  );
}
