import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Globe, Plus, Activity } from 'lucide-react';

import api from '../api/axios';
import { AnimatedNumber } from '../components/ui/MotionPrimitives';
import TelemetrySplineChart from '../components/charts/TelemetrySplineChart';
import PillarRadarChart from '../components/charts/PillarRadarChart';
import { trackPointer } from '../utils/spotlight';
import { CARD_VARIANTS, EASE_OUT, ROW_VARIANTS, SPRING_SNAPPY } from '../utils/motion';

function formatDate(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

function formatSchedule(minutes) {
  if (minutes === 15) return 'Every 15 min';
  if (minutes === 60) return 'Hourly';
  return 'Daily';
}

const PILLAR_KEYS = [
  'Metadata',
  'Content',
  'Indexability',
  'Technical',
  'Accessibility',
  'Enhancements',
];

export default function Overview() {
  const navigate = useNavigate();
  const [websites, setWebsites] = useState([]);
  const [websiteCount, setWebsiteCount] = useState(null);
  const [audits, setAudits] = useState([]);
  const [auditsLoaded, setAuditsLoaded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      const [websitesRes, auditsRes] = await Promise.allSettled([
        api.get('/websites'),
        api.get('/audits?page=1&limit=10'),
      ]);

      if (!active) return;

      if (websitesRes.status === 'fulfilled') {
        setWebsiteCount(websitesRes.value.data.count);
        setWebsites(websitesRes.value.data.websites || []);
      } else {
        setError('Unable to load your website information.');
      }

      if (auditsRes.status === 'fulfilled') {
        setAudits(auditsRes.value.data.audits || []);
        setAuditsLoaded(true);
      } else {
        setAuditsLoaded(true);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const completedAudits = audits.filter((a) => a.status === 'completed');
  const latestCompleted = completedAudits.find((a) => typeof a.score === 'number') || null;

  const { aggregatedCategories, pillarCount } = useMemo(() => {
    const withCategories = completedAudits.filter(
      (a) => a.report?.score?.categories
    );

    if (withCategories.length === 0) {
      return { aggregatedCategories: null, pillarCount: 0 };
    }

    const result = {};

    for (const key of PILLAR_KEYS) {
      const vals = withCategories
        .map((a) => a.report.score.categories[key]?.score)
        .filter((v) => typeof v === 'number' && Number.isFinite(v));

      if (vals.length > 0) {
        result[key] = {
          score: Math.round(vals.reduce((sum, v) => sum + v, 0) / vals.length),
        };
      }
    }

    return {
      aggregatedCategories: Object.keys(result).length > 0 ? result : null,
      pillarCount: withCategories.length,
    };
  }, [completedAudits]);

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
        className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">Overview</h1>
          <p className="mt-0.5 text-xs text-[#8b93a3]">
            Monitored domains and recent SEO audit activity
          </p>
        </div>

        <motion.div whileHover={{ scale: 1.04, y: -1 }} whileTap={{ scale: 0.96 }} transition={SPRING_SNAPPY} className="w-fit">
          <Link
            to="/websites"
            className="ws-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
          >
            <Plus size={13} />
            Add website
          </Link>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-xl border border-rose-500/25 bg-rose-500/[0.08] px-4 py-3 text-xs text-rose-300"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real-value KPI cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          whileHover={{ y: -3 }}
          onMouseMove={trackPointer}
          className="spot ws-card trace-line rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Websites</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-white">
            <AnimatedNumber value={websiteCount} />
          </p>
        </motion.div>

        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          whileHover={{ y: -3 }}
          onMouseMove={trackPointer}
          className="spot ws-card trace-line rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Completed audits</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-white">
            {auditsLoaded ? <AnimatedNumber value={completedAudits.length} /> : '—'}
          </p>
        </motion.div>

        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          whileHover={{ y: -3 }}
          onMouseMove={trackPointer}
          className="spot ws-card trace-line rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Latest SEO score</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight tabular-nums text-[#7fabff]">
              {!auditsLoaded ? (
                '—'
              ) : latestCompleted ? (
                <AnimatedNumber value={latestCompleted.score} suffix="/100" />
              ) : (
                '—'
              )}
            </span>
            {latestCompleted?.websiteId?.hostname && (
              <span className="truncate font-mono text-xs text-[#8b93a3]">
                {latestCompleted.websiteId.hostname}
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {/* Animated Telemetry Graphs */}
      {auditsLoaded && (
        <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
          <TelemetrySplineChart
            audits={audits}
            title="SEO Trajectory & Latency"
            subtitle="Hover to inspect or click any audit node to open its full report"
            onPointClick={(auditId) => navigate(`/audits/${auditId}`)}
          />

          <PillarRadarChart
            categories={aggregatedCategories}
            title="SEO Pillar Matrix"
            subtitle={
              pillarCount > 1
                ? `Mean scores across ${pillarCount} completed audits`
                : 'Category health from your latest completed audit'
            }
          />
        </div>
      )}

      {/* 2-column workspace panels */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Websites pane */}
        <motion.section
          custom={3}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          className="ws-card min-w-0 overflow-hidden rounded-xl"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
            <h2 className="text-xs font-medium text-slate-200">Monitored websites</h2>
            <Link
              to="/websites"
              className="group inline-flex items-center gap-1 text-xs text-[#7fabff] transition hover:text-white"
            >
              Manage <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {websites.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="flex flex-col items-center justify-center px-6 py-14 text-center"
            >
              <Globe className="text-[#4d8dff]" size={20} />
              <p className="mt-2.5 text-xs font-medium text-slate-200">
                No websites connected
              </p>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="mt-3">
                <Link
                  to="/websites"
                  className="ws-secondary inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-xs font-medium"
                >
                  <Plus size={12} /> Add website
                </Link>
              </motion.div>
            </motion.div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06] text-[#8b93a3]">
                    <th className="px-5 py-2.5 font-medium">Domain</th>
                    <th className="px-4 py-2.5 font-medium">Schedule</th>
                    <th className="px-5 py-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {websites.slice(0, 6).map((site, idx) => (
                    <motion.tr
                      key={site._id}
                      custom={idx}
                      initial="hidden"
                      animate="visible"
                      variants={ROW_VARIANTS}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3">
                        <p className="max-w-44 truncate font-medium text-slate-200">
                          {site.name || site.hostname}
                        </p>
                        <p className="max-w-44 truncate font-mono text-[11px] text-[#8b93a3]">
                          {site.hostname}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#8b93a3]">
                        {formatSchedule(site.scheduleMinutes)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="inline-flex items-center gap-1.5 capitalize text-slate-300">
                          <motion.span
                            animate={
                              site.lastAuditStatus === 'running'
                                ? { scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] }
                                : undefined
                            }
                            transition={{ duration: 1.3, repeat: Infinity }}
                            className={`h-1.5 w-1.5 rounded-full ${
                              site.lastAuditStatus === 'completed'
                                ? 'bg-emerald-400'
                                : site.lastAuditStatus === 'failed'
                                  ? 'bg-rose-400'
                                  : 'bg-[#4d8dff]'
                            }`}
                          />
                          {site.lastAuditStatus || 'Idle'}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.section>

        {/* Recent audits pane */}
        <motion.section
          custom={4}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          className="ws-card min-w-0 overflow-hidden rounded-xl"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
            <h2 className="text-xs font-medium text-slate-200">Recent audits</h2>
            <Link
              to="/audits"
              className="group inline-flex items-center gap-1 text-xs text-[#7fabff] transition hover:text-white"
            >
              View all <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {audits.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="flex flex-col items-center justify-center px-6 py-14 text-center"
            >
              <Activity className="text-[#4d8dff]" size={20} />
              <p className="mt-2.5 text-xs font-medium text-slate-200">
                No audits executed yet
              </p>
              <p className="mt-1 text-xs text-[#8b93a3]">
                Run a scan from Websites to view diagnostic reports.
              </p>
            </motion.div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {audits.slice(0, 6).map((audit, idx) => (
                <motion.div
                  key={audit._id}
                  custom={idx}
                  initial="hidden"
                  animate="visible"
                  variants={ROW_VARIANTS}
                  whileHover={{ x: 3 }}
                >
                  <Link
                    to={`/audits/${audit._id}`}
                    className="group flex items-center justify-between gap-4 px-5 py-3 transition hover:bg-white/[0.03]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-200 transition-colors group-hover:text-white">
                        {audit.websiteId?.name || audit.websiteId?.hostname || 'Website'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8b93a3]">
                        {formatDate(audit.createdAt)} · <span className="capitalize">{audit.status}</span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="font-mono text-xs font-medium text-[#7fabff]">
                        {typeof audit.score === 'number' ? `${audit.score}/100` : '—'}
                      </span>
                      <ArrowRight
                        size={12}
                        className="text-[#64748b] transition-transform group-hover:translate-x-0.5 group-hover:text-[#7fabff]"
                      />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
}
