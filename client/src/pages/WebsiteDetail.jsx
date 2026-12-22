import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  ExternalLink,
  Globe,
  ListChecks,
  LoaderCircle,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';

import api from '../api/axios';
import { ScoreRing } from '../components/ui/ScoreRing';
import { AnimatedNumber } from '../components/ui/MotionPrimitives';
import TelemetrySplineChart from '../components/charts/TelemetrySplineChart';
import PillarRadarChart from '../components/charts/PillarRadarChart';
import UpgradePlanModal from '../components/billing/UpgradePlanModal';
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

function formatSchedule(minutes) {
  if (minutes === 15) return 'Every 15 min';
  if (minutes === 60) return 'Hourly';
  return 'Daily';
}

export default function WebsiteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [website, setWebsite] = useState(null);
  const [audits, setAudits] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [draftName, setDraftName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [togglingMonitor, setTogglingMonitor] = useState(false);
  const [actionError, setActionError] = useState('');
  const [runningAudit, setRunningAudit] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeNotice, setUpgradeNotice] = useState('');

  const refreshData = useCallback(async () => {
    const [siteRes, auditsRes, subRes] = await Promise.allSettled([
      api.get(`/websites/${id}`),
      api.get(`/audits?websiteId=${id}`),
      api.get('/subscriptions/me'),
    ]);

    if (siteRes.status === 'fulfilled') {
      const loadedSite = siteRes.value.data.website;
      setWebsite(loadedSite);
      setDraftName(loadedSite.name || loadedSite.hostname || '');
      setError('');
    } else {
      setError(
        siteRes.reason?.response?.data?.message ||
          'Unable to load website details.'
      );
    }

    if (auditsRes.status === 'fulfilled') {
      setAudits(auditsRes.value.data.audits || []);
    }

    if (subRes.status === 'fulfilled') {
      setSubscription(subRes.value.data.data);
    }
  }, [id]);

  useEffect(() => {
    let active = true;

    const init = async () => {
      await refreshData();
      if (active) {
        setLoading(false);
      }
    };

    init();

    return () => {
      active = false;
    };
  }, [refreshData]);

  const completedAudits = audits.filter((item) => item.status === 'completed');
  const latestAudit = completedAudits[0] || audits[0] || null;
  const latestCompletedAudit = completedAudits[0] || null;
  const latestAuditId = latestCompletedAudit?._id;
  const latestAiStatus = latestCompletedAudit?.aiStatus;
  const hasLatestAiSuggestions = Boolean(latestCompletedAudit?.aiSuggestions);
  const canUseAi = Boolean(subscription?.aiSuggestions);

  // Poll while background AI suggestions are pending for the latest completed audit.
  useEffect(() => {
    if (!canUseAi || !latestAuditId || latestAiStatus !== 'pending' || hasLatestAiSuggestions) {
      return undefined;
    }

    let attempts = 0;

    const timer = setInterval(async () => {
      attempts += 1;
      try {
        const res = await api.get(`/audits/${latestAuditId}`);
        const updated = res.data.audit;
        setAudits((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        if (updated.aiSuggestions || updated.aiStatus === 'failed' || attempts >= 40) {
          clearInterval(timer);
        }
      } catch {
        if (attempts >= 40) {
          clearInterval(timer);
        }
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [canUseAi, latestAuditId, latestAiStatus, hasLatestAiSuggestions]);

  const handleToggleMonitoring = async () => {
    if (!website || togglingMonitor) return;

    const previousSite = website;
    const nextActive = !website.isActive;

    // Optimistic state update
    setActionError('');
    setTogglingMonitor(true);
    setWebsite((current) =>
      current ? { ...current, isActive: nextActive } : current
    );

    try {
      const response = await api.patch(`/websites/${website._id}`, {
        isActive: nextActive,
      });
      setWebsite(response.data.website);
    } catch (err) {
      // Roll back optimistic state if server rejects (e.g. plan active limit)
      setWebsite(previousSite);
      setActionError(
        err.response?.data?.message || 'Unable to update monitoring status.'
      );
    } finally {
      setTogglingMonitor(false);
    }
  };

  const handleSaveName = async (event) => {
    event.preventDefault();
    if (!website) return;

    const trimmed = draftName.trim();
    if (!trimmed) return;

    try {
      setSavingName(true);
      setActionError('');

      const response = await api.patch(`/websites/${website._id}`, {
        name: trimmed,
      });

      setWebsite(response.data.website);
      setDraftName(response.data.website.name || response.data.website.hostname);
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Unable to update website name.'
      );
    } finally {
      setSavingName(false);
    }
  };

  const handleRunAudit = async () => {
    if (!website || runningAudit) return;

    try {
      setRunningAudit(true);
      setActionError('');

      await api.post('/audits', { websiteId: website._id });
      await refreshData();
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Unable to complete the SEO audit.'
      );
      await refreshData();
    } finally {
      setRunningAudit(false);
    }
  };

  const handleGenerateAi = async () => {
    if (!latestCompletedAudit || aiLoading) return;

    try {
      setAiLoading(true);
      setAiError('');

      const response = await api.post(
        `/audits/${latestCompletedAudit._id}/ai-suggestions`
      );

      setAudits((prev) =>
        prev.map((item) =>
          item._id === latestCompletedAudit._id
            ? {
                ...item,
                aiStatus: 'completed',
                aiSuggestions: response.data.aiSuggestions,
              }
            : item
        )
      );
    } catch (err) {
      setAiError(
        err.response?.data?.message ||
          'Unable to generate AI recommendations.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5 p-4 sm:p-6">
        <div className="ws-card rounded-xl p-5">
          <motion.div
            animate={{ opacity: [0.4, 0.85, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="h-5 w-48 rounded bg-white/10"
          />
          <motion.div
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.4, delay: 0.1, repeat: Infinity }}
            className="mt-2 h-3.5 w-64 rounded bg-white/[0.06]"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <motion.div
              key={item}
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 1.4, delay: item * 0.08, repeat: Infinity }}
              className="ws-card h-24 rounded-xl"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !website) {
    return (
      <div className="p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="ws-card rounded-xl px-6 py-12 text-center"
        >
          <AlertCircle className="mx-auto text-rose-400" size={22} />
          <h1 className="mt-3 text-sm font-semibold text-white">
            Unable to load website
          </h1>
          <p className="mt-1 text-xs text-[#8b93a3]">
            {error || 'Website not found.'}
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={refreshData}
              className="ws-secondary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
            >
              <RefreshCw size={12} /> Retry
            </button>
            <Link
              to="/websites"
              className="ws-primary inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium"
            >
              Back to websites
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentName = website.name || website.hostname || '';
  const nameChanged = draftName.trim().length > 0 && draftName.trim() !== currentName;
  const report = latestCompletedAudit?.report || null;
  const categories = report?.score?.categories || {};
  const previousCategories = completedAudits[1]?.report?.score?.categories || null;
  const aiSuggestions = latestCompletedAudit?.aiSuggestions || null;

  return (
    <div className="space-y-5 p-4 pb-10 sm:p-6">
      {/* Header & Controls */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        className="ws-card trace-line rounded-xl p-5"
      >
        <Link
          to="/websites"
          className="group mb-3 inline-flex items-center gap-1.5 text-xs text-[#8b93a3] transition hover:text-white"
        >
          <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-0.5" />
          Back to websites
        </Link>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1 space-y-2.5">
            <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={100}
                aria-label="Website name"
                className="h-9 min-w-[200px] rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 text-sm font-semibold text-white outline-none transition focus:border-[#4d8dff]"
              />
              <AnimatePresence>
                {nameChanged && (
                  <motion.button
                    type="submit"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={savingName}
                    className="ws-secondary inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
                  >
                    {savingName ? (
                      <LoaderCircle size={12} className="animate-spin" />
                    ) : (
                      <Save size={12} />
                    )}
                    Save name
                  </motion.button>
                )}
              </AnimatePresence>
            </form>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#8b93a3]">
              <a
                href={website.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[#7fabff] transition hover:text-white"
              >
                <Globe size={12} />
                {website.url}
                <ExternalLink size={11} />
              </a>
              <span>·</span>
              <span>{formatSchedule(website.scheduleMinutes)}</span>
              <span>·</span>
              <span className={website.isActive ? 'text-emerald-400' : 'text-[#ffc06a]'}>
                {website.isActive ? 'Monitoring active' : 'Monitoring paused'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-1.5">
              <span className="text-xs text-[#8b93a3]">Scheduled audits</span>
              <motion.button
                type="button"
                role="switch"
                aria-checked={Boolean(website.isActive)}
                aria-label="Toggle scheduled audits"
                disabled={togglingMonitor}
                whileTap={{ scale: 0.94 }}
                onClick={handleToggleMonitoring}
                className={`relative flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors disabled:opacity-50 ${
                  website.isActive
                    ? 'border-[#4d8dff]/50 bg-[#2f7bff]/35'
                    : 'border-white/15 bg-white/[0.06]'
                }`}
              >
                <motion.span
                  layout
                  transition={SPRING_SNAPPY}
                  className={`h-4 w-4 rounded-full shadow-sm ${
                    website.isActive
                      ? 'ml-auto bg-[#7fabff] shadow-[0_0_10px_rgba(77,141,255,0.8)]'
                      : 'mr-auto bg-[#8b93a3]'
                  }`}
                />
              </motion.button>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={handleRunAudit}
              disabled={runningAudit || !website.isActive}
              title={!website.isActive ? 'Resume monitoring to run an audit' : undefined}
              className="ws-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-medium"
            >
              {runningAudit ? (
                <>
                  <LoaderCircle size={13} className="animate-spin" />
                  Running audit...
                </>
              ) : (
                <>
                  <Search size={13} />
                  Run SEO audit
                </>
              )}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {actionError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 flex items-center gap-2 overflow-hidden rounded-lg border border-rose-500/25 bg-rose-500/[0.08] px-3 py-2 text-xs text-rose-300"
            >
              <AlertCircle size={13} className="shrink-0" />
              {actionError}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          onMouseMove={trackPointer}
          className="spot ws-card rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Latest score</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#7fabff]">
            {latestCompletedAudit && typeof latestCompletedAudit.score === 'number' ? (
              <AnimatedNumber value={latestCompletedAudit.score} suffix="/100" />
            ) : (
              '—'
            )}
          </p>
        </motion.div>

        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          onMouseMove={trackPointer}
          className="spot ws-card rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Total runs</p>
          <p className="mt-2 text-2xl font-semibold text-white">
            <AnimatedNumber value={audits.length} />
          </p>
        </motion.div>

        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          onMouseMove={trackPointer}
          className="spot ws-card rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Completed audits</p>
          <p className="mt-2 text-2xl font-semibold text-white">
            <AnimatedNumber value={completedAudits.length} />
          </p>
        </motion.div>

        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          onMouseMove={trackPointer}
          className="spot ws-card rounded-xl px-5 py-4"
        >
          <p className="text-xs text-[#8b93a3]">Last audit run</p>
          <p className="mt-2 text-sm font-medium text-slate-200">
            {formatDate(website.lastRunAt)}
          </p>
        </motion.div>
      </div>

      {/* Domain Score Trajectory & Pillar Radar */}
      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <TelemetrySplineChart
          audits={audits}
          title="Domain SEO & Latency History"
          subtitle="Hover or click any completed audit point for full diagnostics"
          onPointClick={(auditId) => navigate(`/audits/${auditId}`)}
        />

        <PillarRadarChart
          categories={report ? categories : null}
          previousCategories={previousCategories}
          title="SEO Pillar Comparison"
          subtitle={
            previousCategories
              ? 'Latest run overlaid on previous audit'
              : '6-axis SEO profile from the latest completed audit'
          }
        />
      </div>

      {/* Latest Audit Report Summary */}
      {latestCompletedAudit && report ? (
        <motion.section
          custom={4}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          className="ws-card rounded-xl p-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-white">Latest audit summary</h2>
              <p className="mt-0.5 text-[11px] text-[#8b93a3]">
                Executed {formatDate(latestCompletedAudit.completedAt || latestCompletedAudit.createdAt)}
                {typeof report.responseTimeMs === 'number' && ` · ${report.responseTimeMs} ms response`}
                {typeof report.pageSizeBytes === 'number' &&
                  ` · ${(report.pageSizeBytes / 1024).toFixed(1)} KB HTML`}
              </p>
            </div>

            <Link
              to={`/audits/${latestCompletedAudit._id}`}
              className="ws-secondary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
            >
              Open full audit report
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid gap-5 lg:grid-cols-[190px_1fr]">
            <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <ScoreRing score={report.score?.overall} size={112} />
              <p className="mt-2 text-xs font-medium text-white">
                {report.score?.grade || 'SEO score'}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                'Metadata',
                'Content',
                'Indexability',
                'Technical',
                'Accessibility',
                'Enhancements',
              ].map((cat) => {
                const catScore = Math.max(0, Math.min(100, categories[cat]?.score ?? 0));
                return (
                  <div
                    key={cat}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">{cat}</span>
                      <span className="font-mono font-semibold text-[#7fabff]">
                        {catScore}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${catScore}%` }}
                        transition={{ duration: 0.7, ease: EASE_OUT }}
                        className={`h-full rounded-full ${
                          catScore >= 75
                            ? 'bg-gradient-to-r from-[#2f7bff] to-[#7fabff]'
                            : catScore >= 50
                              ? 'bg-[#ffc06a]'
                              : 'bg-rose-500'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>
      ) : (
        <div className="ws-card rounded-xl px-5 py-8 text-center">
          <Activity className="mx-auto text-[#4d8dff]" size={20} />
          <p className="mt-2.5 text-xs font-medium text-white">
            No completed audit report yet
          </p>
          <p className="mt-1 text-xs text-[#8b93a3]">
            {latestAudit?.status === 'failed'
              ? latestAudit.error || 'The last audit failed.'
              : 'Run an SEO audit to inspect the report breakdown and AI suggestions.'}
          </p>
        </div>
      )}

      {/* AI Suggestions for this Website */}
      {latestCompletedAudit && (
        <motion.section
          custom={5}
          initial="hidden"
          animate="visible"
          variants={CARD_VARIANTS}
          className="ws-card trace-line rounded-xl p-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="rim flex h-8 w-8 items-center justify-center rounded-lg text-[#7fabff]">
                <Sparkles size={15} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">AI Suggestions</h2>
                <p className="text-[11px] text-[#8b93a3]">
                  Prioritized fixes derived from the latest saved audit report
                </p>
              </div>
            </div>

            {canUseAi && !aiSuggestions && latestAiStatus !== 'pending' && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                disabled={aiLoading}
                onClick={handleGenerateAi}
                className="ws-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
              >
                {aiLoading ? (
                  <>
                    <LoaderCircle size={13} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    Generate suggestions
                  </>
                )}
              </motion.button>
            )}
          </div>

          {!canUseAi ? (
            <div className="space-y-3">
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 sm:flex-row sm:items-center">
                <p className="text-xs leading-5 text-[#8b93a3]">
                  AI-powered SEO, performance, accessibility, and content suggestions are included on Pro and Business plans.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setUpgradeNotice('');
                    setAiError('');
                    setUpgradeOpen(true);
                  }}
                  className="ws-primary inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
                >
                  <Crown size={13} /> Upgrade plan
                </button>
              </div>
              {upgradeNotice && (
                <p className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.08] px-3 py-2 text-xs text-emerald-300">
                  {upgradeNotice}
                </p>
              )}
              {aiError && (
                <p className="rounded-lg border border-rose-500/25 bg-rose-500/[0.08] px-3 py-2 text-xs text-rose-300">
                  {aiError}
                </p>
              )}
            </div>
          ) : latestAiStatus === 'pending' || aiLoading ? (
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-xs text-slate-300">
              <RefreshCw size={15} className="animate-spin text-[#4d8dff]" />
              <span>Analyzing saved audit report and preparing recommendations...</span>
            </div>
          ) : aiSuggestions ? (
            <div className="space-y-4">
              <p className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-xs leading-6 text-slate-300">
                {aiSuggestions.summary}
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                {(aiSuggestions.suggestions || []).map((item, idx) => (
                  <motion.div
                    key={item.id || idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.28 }}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-wider">
                      <span className="rounded border border-[#4d8dff]/30 bg-[#2f7bff]/15 px-2 py-0.5 text-[#7fabff]">
                        {item.category}
                      </span>
                      <span className="rounded border border-[#ffc06a]/30 bg-[#ffc06a]/10 px-2 py-0.5 text-[#ffc06a]">
                        {item.priority} priority
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-xs font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#8b93a3]">
                      {item.recommendation || item.explanation}
                    </p>
                    {Array.isArray(item.implementationSteps) &&
                      item.implementationSteps.length > 0 && (
                        <ul className="mt-2.5 space-y-1 border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-300">
                          {item.implementationSteps.slice(0, 3).map((step, sIdx) => (
                            <li key={sIdx} className="flex items-start gap-1.5">
                              <ListChecks size={12} className="mt-0.5 shrink-0 text-[#4d8dff]" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    {item.estimatedImpact && (
                      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-300">
                        <Zap size={11} className="shrink-0" />
                        {item.estimatedImpact}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#8b93a3]">
                <CheckCircle2 size={14} className="text-[#4d8dff]" />
                <span>Click &quot;Generate suggestions&quot; to analyze this completed report with AI.</span>
              </div>
              {aiError && (
                <p className="rounded-lg border border-rose-500/25 bg-rose-500/[0.08] px-3 py-2 text-xs text-rose-300">
                  {aiError}
                </p>
              )}
            </div>
          )}
        </motion.section>
      )}

      {/* Website Run History */}
      <motion.section
        custom={6}
        initial="hidden"
        animate="visible"
        variants={CARD_VARIANTS}
        className="ws-card overflow-hidden rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
          <div>
            <h2 className="text-xs font-semibold text-white">Run history</h2>
            <p className="text-[11px] text-[#8b93a3]">
              All scheduled and manual audits for {website.hostname}
            </p>
          </div>
          <span className="text-xs text-[#8b93a3]">{audits.length} total runs</span>
        </div>

        {audits.length === 0 ? (
          <div className="px-5 py-10 text-center text-xs text-[#8b93a3]">
            No audit runs recorded for this website yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#8b93a3]">
                  <th className="px-5 py-3 font-medium">Executed</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Notes</th>
                  <th className="px-5 py-3 text-right font-medium">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {audits.map((run, idx) => (
                  <motion.tr
                    key={run._id}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                    variants={ROW_VARIANTS}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3 text-slate-300">
                      {formatDate(run.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 capitalize text-slate-200">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            run.status === 'completed'
                              ? 'bg-emerald-400'
                              : run.status === 'failed'
                                ? 'bg-rose-400'
                                : 'bg-[#4d8dff]'
                          }`}
                        />
                        {run.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono font-medium text-[#7fabff]">
                      {typeof run.score === 'number' ? `${run.score}/100` : '—'}
                    </td>
                    <td className="max-w-56 truncate px-4 py-3 text-[#8b93a3]">
                      {run.error
                        ? run.error
                        : run.retryCount > 0
                          ? `Completed after ${run.retryCount} retr${run.retryCount === 1 ? 'y' : 'ies'}`
                          : run.aiStatus === 'completed'
                            ? 'AI suggestions ready'
                            : '—'}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/audits/${run._id}`}
                        className="ws-secondary inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium"
                      >
                        View
                        <ArrowRight size={11} />
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.section>

      <UpgradePlanModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        currentPlan={subscription?.plan || 'free'}
        pendingPlan={subscription?.pendingPlan || null}
        onVerified={(msg) => {
          setUpgradeNotice(msg);
          refreshData();
        }}
        onActivated={(updatedSub) => {
          setSubscription(updatedSub);
          setUpgradeNotice(`${updatedSub.planName} plan active.`);
          refreshData();
        }}
        onDismissed={refreshData}
        onFailed={(msg) => setAiError(msg)}
      />
    </div>
  );
}
