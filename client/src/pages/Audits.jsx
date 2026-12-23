import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

import api from '../api/axios';
import { AnimatedNumber } from '../components/ui/MotionPrimitives';
import TelemetrySplineChart from '../components/charts/TelemetrySplineChart';
import ScoreDistributionChart from '../components/charts/ScoreDistributionChart';
import { trackPointer } from '../utils/spotlight';
import { CARD_VARIANTS, EASE_OUT, ROW_VARIANTS, SPRING_SNAPPY } from '../utils/motion';

function formatDate(date) {
  if (!date) return '—';

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export default function Audits() {
  const navigate = useNavigate();
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAudits = async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);
      setError('');

      const response = await api.get('/audits?page=1&limit=50');

      setAudits(response.data.audits || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load audit history.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;

    api.get('/audits?page=1&limit=50')
      .then((response) => {
        if (!active) return;
        setAudits(response.data.audits || []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
          'Unable to load audit history.'
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const completedCount = audits.filter((audit) => audit.status === 'completed').length;
  const failedCount = audits.filter((audit) => audit.status === 'failed').length;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">Audits</h1>
          <p className="mt-0.5 text-xs text-[#8b93a3]">
            Execution history, SEO scores, and diagnostic reports
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={SPRING_SNAPPY}
          onClick={() => loadAudits(true)}
          disabled={loading || refreshing}
          className="ws-secondary inline-flex h-8 w-fit items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
        >
          <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </motion.button>
      </motion.div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total audits', value: loading ? null : audits.length },
          { label: 'Completed', value: loading ? null : completedCount },
          { label: 'Failed', value: loading ? null : failedCount },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            custom={idx}
            initial="hidden"
            animate="visible"
            variants={CARD_VARIANTS}
            whileHover={{ y: -3 }}
            onMouseMove={trackPointer}
            className="spot ws-card trace-line rounded-xl px-5 py-4"
          >
            <p className="text-xs text-[#8b93a3]">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-white">
              <AnimatedNumber value={stat.value} />
            </p>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2.5 overflow-hidden rounded-xl border border-rose-500/25 bg-rose-500/[0.08] px-4 py-3 text-xs text-rose-300"
          >
            <AlertCircle size={14} />
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={() => loadAudits(true)}
              className="font-medium underline hover:text-white"
            >
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="ws-card divide-y divide-white/[0.06] overflow-hidden rounded-xl">
          {[1, 2, 3, 4].map((item) => (
            <motion.div
              key={item}
              animate={{ opacity: [0.4, 0.85, 0.4] }}
              transition={{ duration: 1.4, delay: item * 0.08, repeat: Infinity }}
              className="h-14 bg-[#070a11]"
            />
          ))}
        </div>
      ) : audits.length > 0 ? (
        <>
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <TelemetrySplineChart
              audits={audits}
              title="Score & Latency History"
              subtitle="Scrub across historical runs or click a point to inspect"
              compact
              onPointClick={(auditId) => navigate(`/audits/${auditId}`)}
            />

            <ScoreDistributionChart audits={audits} />
          </div>

          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={CARD_VARIANTS}
            className="ws-card overflow-hidden rounded-xl"
          >
          {/* Mobile rows (< md) */}
          <div className="divide-y divide-white/[0.06] md:hidden">
            {audits.map((audit, idx) => (
              <motion.div
                key={audit._id}
                custom={idx}
                initial="hidden"
                animate="visible"
                variants={ROW_VARIANTS}
              >
                <Link
                  to={`/audits/${audit._id}`}
                  className="group flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-white/[0.03]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">
                      {audit.websiteId?.name || audit.websiteId?.hostname || 'Website'}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#8b93a3]">
                      {formatDate(audit.createdAt)} · <span className="capitalize">{audit.status}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-xs font-medium text-[#7fabff]">
                      {typeof audit.score === 'number' ? `${audit.score}/100` : '—'}
                    </span>
                    <ArrowRight size={12} className="text-[#64748b] transition-transform group-hover:translate-x-0.5 group-hover:text-[#7fabff]" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Desktop table (>= md) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#8b93a3]">
                  <th className="px-5 py-3 font-medium">Website</th>
                  <th className="px-4 py-3 font-medium">Hostname</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Executed</th>
                  <th className="px-5 py-3 text-right font-medium">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {audits.map((audit, idx) => {
                  const hasScore = typeof audit.score === 'number';
                  return (
                    <motion.tr
                      key={audit._id}
                      custom={idx}
                      initial="hidden"
                      animate="visible"
                      variants={ROW_VARIANTS}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-200">
                        <span className="block max-w-44 truncate">
                          {audit.websiteId?.name || audit.websiteId?.hostname || 'Website'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-mono text-[11px] text-[#7fabff]">
                        <span className="block max-w-48 truncate">
                          {audit.websiteId?.hostname || audit.websiteId?.url || '—'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 capitalize text-slate-300">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              audit.status === 'completed'
                                ? 'bg-emerald-400'
                                : audit.status === 'failed'
                                  ? 'bg-rose-400'
                                  : 'bg-[#4d8dff]'
                            }`}
                          />
                          {audit.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {hasScore ? (
                          <div className="flex items-center gap-2.5">
                            <span className="w-14 font-mono font-medium text-white">
                              {audit.score}/100
                            </span>
                            <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.08] xl:block">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.max(0, Math.min(100, audit.score))}%` }}
                                transition={{ delay: Math.min(idx * 0.04, 0.35), duration: 0.65, ease: EASE_OUT }}
                                className={`h-full rounded-full ${
                                  audit.score >= 75
                                    ? 'bg-gradient-to-r from-[#2f7bff] to-[#7fabff]'
                                    : audit.score >= 50
                                      ? 'bg-[#ffc06a]'
                                      : 'bg-rose-500'
                                }`}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="font-mono text-[#64748b]">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-[#8b93a3]">
                        {formatDate(audit.createdAt)}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-block">
                          <Link
                            to={`/audits/${audit._id}`}
                            className="ws-secondary group inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium"
                          >
                            View
                            <ArrowRight size={11} className="transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </motion.div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28 }}
          className="ws-card flex min-h-[260px] flex-col items-center justify-center rounded-xl px-6 text-center"
        >
          <Activity className="text-[#4d8dff]" size={22} />
          <h2 className="mt-3 text-sm font-medium text-white">No audits yet</h2>
          <p className="mt-1 max-w-sm text-xs text-[#8b93a3]">
            Run your first SEO audit from the Websites page to inspect results here.
          </p>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="mt-4">
            <Link
              to="/websites"
              className="ws-primary inline-flex h-8 items-center rounded-lg px-3.5 text-xs font-medium"
            >
              Go to websites
            </Link>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
