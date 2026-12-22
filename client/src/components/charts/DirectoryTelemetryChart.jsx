import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, TrendingUp } from 'lucide-react';
import { AnimatedNumber } from '../ui/MotionPrimitives';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

export default function DirectoryTelemetryChart({ users = [], loading = false }) {
  const [hoveredMonth, setHoveredMonth] = useState(null);

  const { activeCount, disabledCount, adminCount, userCount, timeline, maxBucket } =
    useMemo(() => {
      const active = users.filter((u) => !u.isDisabled).length;
      const disabled = users.length - active;
      const admins = users.filter((u) => u.role === 'admin').length;
      const members = users.length - admins;

      const byMonth = new Map();
      const sorted = [...users]
        .filter((u) => u.createdAt)
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

      for (const account of sorted) {
        const d = new Date(account.createdAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = new Intl.DateTimeFormat('en', {
          month: 'short',
          year: '2-digit',
        }).format(d);

        const prev = byMonth.get(key) || { key, label, count: 0 };
        prev.count += 1;
        byMonth.set(key, prev);
      }

      const entries = Array.from(byMonth.values()).slice(-6);
      const peak = Math.max(1, ...entries.map((e) => e.count));

      return {
        activeCount: active,
        disabledCount: disabled,
        adminCount: admins,
        userCount: members,
        timeline: entries,
        maxBucket: peak,
      };
    }, [users]);

  if (loading || users.length === 0) {
    return null;
  }

  const activePct = Math.round((activeCount / users.length) * 100);
  const adminPct = Math.round((adminCount / users.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08, duration: 0.36, ease: EASE_OUT }}
      className="grid gap-4 lg:grid-cols-2"
    >
      {/* Composition bars */}
      <div className="ws-card trace-line rounded-xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rim flex h-6 w-6 items-center justify-center rounded-md text-[#7fabff]">
              <ShieldCheck size={13} />
            </span>
            <div>
              <h2 className="text-xs font-semibold text-white">Account Composition</h2>
              <p className="text-[11px] text-[#8b93a3]">Current directory page breakdown</p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-[#8b93a3]">
            {users.length} loaded
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-300">Access status</span>
              <span className="font-mono text-slate-200">
                <span className="text-emerald-400">{activeCount} active</span>
                {' · '}
                <span className="text-rose-400">{disabledCount} disabled</span>
              </span>
            </div>
            <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${activePct}%` }}
                transition={{ duration: 0.8, ease: EASE_OUT }}
                className="h-full bg-gradient-to-r from-[#2f7bff] to-[#7fabff]"
              />
              {disabledCount > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - activePct}%` }}
                  transition={{ delay: 0.15, duration: 0.8, ease: EASE_OUT }}
                  className="h-full bg-rose-500/80"
                />
              )}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-300">Role distribution</span>
              <span className="font-mono text-slate-200">
                <span className="text-[#7fabff]">{adminCount} admin</span>
                {' · '}
                <span className="text-[#8b93a3]">{userCount} standard</span>
              </span>
            </div>
            <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${adminPct}%` }}
                transition={{ delay: 0.12, duration: 0.8, ease: EASE_OUT }}
                className="h-full bg-[#ffc06a]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${100 - adminPct}%` }}
                transition={{ delay: 0.2, duration: 0.8, ease: EASE_OUT }}
                className="h-full bg-white/25"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Signup velocity by month */}
      <div className="ws-card trace-line flex flex-col justify-between rounded-xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rim flex h-6 w-6 items-center justify-center rounded-md text-[#7fabff]">
              <TrendingUp size={13} />
            </span>
            <div>
              <h2 className="text-xs font-semibold text-white">Registration Cohorts</h2>
              <p className="text-[11px] text-[#8b93a3]">Signup distribution on current page</p>
            </div>
          </div>
        </div>

        <div className="flex h-[96px] items-end gap-3 pt-2">
          {timeline.map((bucket, idx) => {
            const pct = Math.max(18, Math.round((bucket.count / maxBucket) * 100));
            const isHovered = hoveredMonth === bucket.key;

            return (
              <div
                key={bucket.key}
                onMouseEnter={() => setHoveredMonth(bucket.key)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1.5"
              >
                <span className="font-mono text-[10px] font-semibold text-slate-200">
                  <AnimatedNumber value={bucket.count} />
                </span>
                <div className="flex h-12 w-full max-w-[46px] items-end rounded-md bg-white/[0.03] p-0.5">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${pct}%`, scale: isHovered ? 1.04 : 1 }}
                    transition={{
                      height: { delay: 0.08 + idx * 0.08, duration: 0.72, ease: EASE_OUT },
                      scale: SPRING_SNAPPY,
                    }}
                    className="w-full origin-bottom rounded-sm bg-gradient-to-t from-[#2f7bff]/35 to-[#7fabff]"
                    style={
                      isHovered
                        ? { boxShadow: '0 0 14px rgba(77,141,255,0.5)' }
                        : undefined
                    }
                  />
                </div>
                <span className="font-mono text-[10px] text-[#8b93a3]">
                  {bucket.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
