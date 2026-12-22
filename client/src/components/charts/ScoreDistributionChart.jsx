import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3 } from 'lucide-react';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

const SCORE_BANDS = [
  { id: '90', label: '90–100', sub: 'Optimal', min: 90, max: 100, color: '#4d8dff' },
  { id: '75', label: '75–89', sub: 'Strong', min: 75, max: 89, color: '#7fabff' },
  { id: '50', label: '50–74', sub: 'Moderate', min: 50, max: 74, color: '#ffc06a' },
  { id: '0', label: '<50', sub: 'Critical', min: 0, max: 49, color: '#fb7185' },
];

export default function ScoreDistributionChart({
  audits = [],
  title = 'Score Distribution',
  subtitle = 'Completed runs segmented by SEO health tier',
}) {
  const [hoveredBand, setHoveredBand] = useState(null);

  const { buckets, maxCount, scoredCount } = useMemo(() => {
    const scored = audits.filter(
      (a) => a.status === 'completed' && typeof a.score === 'number'
    );

    const grouped = SCORE_BANDS.map((band) => {
      const count = scored.filter(
        (a) => a.score >= band.min && a.score <= band.max
      ).length;
      const pct = scored.length > 0 ? Math.round((count / scored.length) * 100) : 0;
      return { ...band, count, pct };
    });

    const peak = Math.max(1, ...grouped.map((b) => b.count));

    return {
      buckets: grouped,
      maxCount: peak,
      scoredCount: scored.length,
    };
  }, [audits]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.1, duration: 0.42, ease: EASE_OUT }}
      className="ws-card trace-line flex min-w-0 flex-col justify-between rounded-xl p-5"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="rim flex h-6 w-6 items-center justify-center rounded-md text-[#7fabff]">
              <BarChart3 size={13} />
            </span>
            <h2 className="text-sm font-semibold text-white">{title}</h2>
          </div>
          <p className="mt-1 text-[11px] text-[#8b93a3]">{subtitle}</p>
        </div>

        <span className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 font-mono text-[11px] text-slate-300">
          {scoredCount} scored
        </span>
      </div>

      {scoredCount === 0 ? (
        <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-white/[0.015] px-6 text-center">
          <BarChart3 size={20} className="text-[#4d8dff]" />
          <p className="mt-2.5 text-xs font-medium text-slate-200">
            No scored runs available
          </p>
          <p className="mt-1 text-[11px] text-[#8b93a3]">
            Score distribution tiers populate after completed audits.
          </p>
        </div>
      ) : (
        <div className="grid h-[180px] grid-cols-4 items-end gap-3 pt-4">
          {buckets.map((bucket, idx) => {
            const heightPct =
              bucket.count === 0
                ? 4
                : Math.max(14, Math.round((bucket.count / maxCount) * 100));
            const isHovered = hoveredBand === bucket.id;

            return (
              <div
                key={bucket.id}
                onMouseEnter={() => setHoveredBand(bucket.id)}
                onMouseLeave={() => setHoveredBand(null)}
                className="flex h-full cursor-pointer flex-col items-center justify-end gap-2"
              >
                <div className="flex w-full flex-1 flex-col items-center justify-end">
                  <motion.span
                    animate={{
                      opacity: isHovered || bucket.count > 0 ? 1 : 0.4,
                      y: isHovered ? -2 : 0,
                    }}
                    className="mb-1.5 font-mono text-[11px] font-semibold text-white"
                  >
                    {bucket.count}
                    <span className="ml-1 text-[10px] font-normal text-[#8b93a3]">
                      ({bucket.pct}%)
                    </span>
                  </motion.span>

                  <div className="relative flex h-28 w-full max-w-[54px] items-end rounded-lg bg-white/[0.03] p-1">
                    <motion.div
                      initial={{ height: 0, opacity: 0.3 }}
                      animate={{
                        height: `${heightPct}%`,
                        opacity: bucket.count > 0 ? 1 : 0.25,
                        scale: isHovered ? 1.03 : 1,
                      }}
                      transition={{
                        height: { delay: 0.08 + idx * 0.09, duration: 0.78, ease: EASE_OUT },
                        scale: SPRING_SNAPPY,
                      }}
                      className="relative w-full origin-bottom overflow-hidden rounded-md"
                      style={{
                        background: `linear-gradient(180deg, ${bucket.color} 0%, ${bucket.color}30 100%)`,
                        boxShadow: isHovered
                          ? `0 0 18px ${bucket.color}55`
                          : 'none',
                      }}
                    >
                      {bucket.count > 0 && (
                        <div
                          className="h-[2px] w-full"
                          style={{ backgroundColor: '#ffffff', opacity: 0.75 }}
                        />
                      )}
                    </motion.div>
                  </div>
                </div>

                <div className="text-center">
                  <p className="font-mono text-[11px] font-medium text-slate-200">
                    {bucket.label}
                  </p>
                  <p className="text-[10px] text-[#64748b]">{bucket.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.section>
  );
}
