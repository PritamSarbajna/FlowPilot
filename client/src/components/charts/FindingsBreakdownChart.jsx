import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PieChart } from 'lucide-react';
import { AnimatedNumber } from '../ui/MotionPrimitives';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

const CX = 72;
const CY = 72;
const RADIUS = 50;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function FindingsBreakdownChart({
  critical = 0,
  warnings = 0,
  information = 0,
  images = {},
  links = {},
}) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const totalFindings = critical + warnings + information;

  const segments = useMemo(() => {
    const items = [
      { key: 'critical', label: 'Critical', count: critical, color: '#fb7185' },
      { key: 'warnings', label: 'Warnings', count: warnings, color: '#ffc06a' },
      { key: 'info', label: 'Info', count: information, color: '#4d8dff' },
    ];

    if (totalFindings === 0) return [];

    const nonZero = items.filter((i) => i.count > 0);
    const gap = nonZero.length > 1 ? 4 : 0;
    let accumulated = 0;

    return nonZero.map((seg, idx) => {
      const pct = seg.count / totalFindings;
      const rawLen = pct * CIRCUMFERENCE;
      const arcLen = Math.max(4, rawLen - gap);
      const offset = -accumulated;
      accumulated += rawLen;

      return {
        ...seg,
        pct: Math.round(pct * 100),
        arcLen,
        offset,
        delay: 0.1 + idx * 0.12,
      };
    });
  }, [critical, warnings, information, totalFindings]);

  const activeSegment =
    segments.find((s) => s.key === hoveredKey) || null;

  const totalImages = images.total ?? 0;
  const missingAlt = images.missingAlt ?? 0;
  const coveredImages = Math.max(0, totalImages - missingAlt);
  const altCoveragePct =
    totalImages > 0 ? Math.round((coveredImages / totalImages) * 100) : 100;

  const totalLinks = links.total ?? 0;
  const internalLinks = links.internal ?? 0;
  const externalLinks = links.external ?? 0;
  const internalPct =
    totalLinks > 0 ? Math.round((internalLinks / totalLinks) * 100) : 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12, duration: 0.42, ease: EASE_OUT }}
      className="ws-card trace-line flex min-w-0 flex-col justify-between rounded-xl p-5"
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="rim flex h-6 w-6 items-center justify-center rounded-md text-[#7fabff]">
          <PieChart size={13} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-white">Diagnostics &amp; Assets</h2>
          <p className="text-[11px] text-[#8b93a3]">Severity distribution and DOM coverage</p>
        </div>
      </div>

      <div className="grid items-center gap-5 sm:grid-cols-[150px_1fr]">
        {/* Interactive Donut Ring */}
        <div className="relative mx-auto flex h-[144px] w-[144px] items-center justify-center">
          <svg viewBox="0 0 144 144" className="h-full w-full -rotate-90" role="img" aria-label="Findings severity breakdown">
            <circle
              cx={CX}
              cy={CY}
              r={RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="14"
            />

            {totalFindings === 0 ? (
              <motion.circle
                cx={CX}
                cy={CY}
                r={RADIUS}
                fill="none"
                stroke="#34d399"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={{ strokeDashoffset: CIRCUMFERENCE }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
                style={{ filter: 'drop-shadow(0 0 8px rgba(52,211,153,0.45))' }}
              />
            ) : (
              segments.map((seg) => {
                const isHovered = hoveredKey === seg.key;
                return (
                  <motion.circle
                    key={seg.key}
                    cx={CX}
                    cy={CY}
                    r={RADIUS}
                    fill="none"
                    stroke={seg.color}
                    strokeLinecap="round"
                    strokeDasharray={`${seg.arcLen} ${CIRCUMFERENCE}`}
                    strokeDashoffset={seg.offset}
                    onMouseEnter={() => setHoveredKey(seg.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    className="cursor-pointer"
                    initial={{ strokeDasharray: `0 ${CIRCUMFERENCE}`, strokeWidth: 14 }}
                    animate={{
                      strokeDasharray: `${seg.arcLen} ${CIRCUMFERENCE}`,
                      strokeWidth: isHovered ? 19 : 14,
                    }}
                    transition={{
                      strokeDasharray: { delay: seg.delay, duration: 0.85, ease: EASE_OUT },
                      strokeWidth: SPRING_SNAPPY,
                    }}
                    style={
                      isHovered
                        ? { filter: `drop-shadow(0 0 8px ${seg.color})` }
                        : undefined
                    }
                  />
                );
              })
            )}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <AnimatePresence mode="wait">
              {activeSegment ? (
                <motion.div
                  key={activeSegment.key}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.14 }}
                >
                  <p className="font-mono text-xl font-semibold text-white">
                    {activeSegment.count}
                  </p>
                  <p className="text-[10px] font-medium" style={{ color: activeSegment.color }}>
                    {activeSegment.label} ({activeSegment.pct}%)
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="total"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.14 }}
                >
                  <p className="font-mono text-xl font-semibold text-white">
                    <AnimatedNumber value={totalFindings} />
                  </p>
                  <p className="text-[10px] text-[#8b93a3]">
                    {totalFindings === 0 ? 'All clear' : 'Total findings'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Severity rows + DOM Asset Meters */}
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'critical', label: 'Critical', val: critical, dot: 'bg-rose-400' },
              { key: 'warnings', label: 'Warnings', val: warnings, dot: 'bg-[#ffc06a]' },
              { key: 'info', label: 'Info', val: information, dot: 'bg-[#4d8dff]' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onMouseEnter={() => setHoveredKey(item.key)}
                onMouseLeave={() => setHoveredKey(null)}
                className={`rounded-lg border px-2.5 py-2 text-left transition ${
                  hoveredKey === item.key
                    ? 'border-[#4d8dff]/40 bg-white/[0.05]'
                    : 'border-white/[0.06] bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-[#8b93a3]">
                  <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                  {item.label}
                </div>
                <p className="mt-1 font-mono text-sm font-semibold text-white">
                  <AnimatedNumber value={item.val} />
                </p>
              </button>
            ))}
          </div>

          {/* Alt attribute meter */}
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#8b93a3]">Image alt coverage</span>
              <span className="font-mono text-slate-200">
                {totalImages > 0 ? `${coveredImages}/${totalImages} (${altCoveragePct}%)` : 'No images'}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${totalImages > 0 ? altCoveragePct : 100}%` }}
                transition={{ delay: 0.25, duration: 0.8, ease: EASE_OUT }}
                className="h-full rounded-full bg-gradient-to-r from-[#2f7bff] to-[#7fabff]"
              />
            </div>
          </div>

          {/* Internal vs External link balance */}
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#8b93a3]">Link topology</span>
              <span className="font-mono text-slate-200">
                {internalLinks} int · {externalLinks} ext
              </span>
            </div>
            <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              {totalLinks > 0 && (
                <>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${internalPct}%` }}
                    transition={{ delay: 0.3, duration: 0.8, ease: EASE_OUT }}
                    className="h-full bg-[#4d8dff]"
                  />
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${100 - internalPct}%` }}
                    transition={{ delay: 0.35, duration: 0.8, ease: EASE_OUT }}
                    className="h-full bg-[#ffc06a]"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
