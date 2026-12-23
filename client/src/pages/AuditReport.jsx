import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
  Globe,
  RefreshCw,
  Sparkles,
  Crown,
  Zap,
  Target,
  ListChecks,
  ChevronRight,
} from 'lucide-react';

import api from '../api/axios';
import { ScoreRing } from '../components/ui/ScoreRing';
import { AnimatedNumber } from '../components/ui/MotionPrimitives';
import PillarRadarChart from '../components/charts/PillarRadarChart';
import FindingsBreakdownChart from '../components/charts/FindingsBreakdownChart';
import UpgradePlanModal from '../components/billing/UpgradePlanModal';
import { trackPointer } from '../utils/spotlight';
import { CARD_VARIANTS, EASE_OUT, ROW_VARIANTS, SPRING_SNAPPY } from '../utils/motion';

function CategoryScoreCard({ name, data, index = 0 }) {
  const score = Math.max(0, Math.min(100, data?.score ?? 0));

  const barColor =
    score >= 75
      ? 'bg-gradient-to-r from-[#2f7bff] to-[#7fabff]'
      : score >= 50
        ? 'bg-[#ffc06a]'
        : 'bg-rose-500';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 + index * 0.05, duration: 0.34, ease: EASE_OUT }}
      whileHover={{ y: -2 }}
      onMouseMove={trackPointer}
      className="spot rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 transition-colors hover:border-[#4d8dff]/35"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-slate-200">{name}</h3>
        <span className="font-mono text-xs font-semibold tabular-nums text-[#7fabff]">
          <AnimatedNumber value={score} />
        </span>
      </div>

      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ delay: 0.14 + index * 0.055, duration: 0.75, ease: EASE_OUT }}
          className={`h-full rounded-full ${barColor}`}
        />
      </div>

      <div className="mt-2 flex justify-between text-[11px] text-[#8b93a3]">
        <span>{data?.findings ?? 0} findings</span>
        <span>-{data?.deductions ?? 0} pts</span>
      </div>
    </motion.div>
  );
}

function FindingRow({ finding, index = 0 }) {
  const styles = {
    critical: { icon: AlertCircle, color: 'text-rose-400', badge: 'text-rose-300 border-rose-500/30 bg-rose-500/10' },
    warning: { icon: AlertTriangle, color: 'text-[#ffc06a]', badge: 'text-[#ffc06a] border-[#ffc06a]/30 bg-[#ffc06a]/10' },
    info: { icon: Info, color: 'text-[#7fabff]', badge: 'text-[#7fabff] border-[#4d8dff]/30 bg-[#2f7bff]/10' },
  };

  const style = styles[finding.severity] || styles.info;
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.32, ease: EASE_OUT }}
      whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.025)' }}
      className="px-5 py-4 transition-colors"
    >
      <div className="flex items-start gap-3">
        <Icon size={16} className={`mt-0.5 shrink-0 ${style.color}`} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-white">{finding.title}</h3>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#8b93a3]">{finding.category}</span>
              <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase ${style.badge}`}>
                {finding.severity}
              </span>
            </div>
          </div>

          <p className="mt-1.5 text-xs leading-5 text-[#8b93a3]">{finding.message}</p>

          {finding.recommendation && (
            <div className="mt-2.5 border-l-2 border-[#4d8dff]/50 pl-3 text-xs text-slate-300">
              {finding.recommendation}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ResourceResultItem({ item, resourceKind, index = 0 }) {
  const statusConfig = {
    working: { label: 'Working', color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' },
    broken: { label: 'Broken', color: 'text-rose-300 border-rose-500/30 bg-rose-500/10' },
    server_error: { label: 'Server error', color: 'text-rose-300 border-rose-500/30 bg-rose-500/10' },
    blocked: { label: 'Blocked', color: 'text-slate-300 border-white/15 bg-white/[0.05]' },
    inconclusive: { label: 'Inconclusive', color: 'text-slate-300 border-white/15 bg-white/[0.05]' },
    invalid_type: { label: 'Invalid type', color: 'text-rose-300 border-rose-500/30 bg-rose-500/10' },
  };

  const config = statusConfig[item.result] || statusConfig.inconclusive;
  const description = resourceKind === 'image' ? item.alt || 'No alt text' : item.text || 'No link text';

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={ROW_VARIANTS}
      className="py-3 first:pt-0 last:pb-0"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase ${config.color}`}>
              {config.label}
            </span>
            {item.status != null && (
              <span className="font-mono text-[11px] text-[#8b93a3]">HTTP {item.status}</span>
            )}
            {item.type && (
              <span className="text-[11px] text-[#8b93a3]">{item.type}</span>
            )}
          </div>

          <p className="mt-1.5 break-all font-mono text-xs text-slate-200">{item.url}</p>
          <p className="mt-0.5 text-xs text-[#8b93a3]">{description}</p>

          {item.contentType && (
            <p className="mt-1 break-all font-mono text-[10px] text-[#64748b]">{item.contentType}</p>
          )}
          {item.reason && (
            <p className="mt-1 text-xs text-slate-400">{item.reason}</p>
          )}
        </div>

        <motion.a
          whileHover={{ x: 2 }}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-xs text-[#7fabff] transition hover:text-white"
        >
          Open <Globe size={11} />
        </motion.a>
      </div>
    </motion.div>
  );
}

function ResourceResultsPanel({ title, data, resourceKind }) {
  const [expanded, setExpanded] = useState(false);

  const results = data?.results || [];
  const visibleResults = expanded ? results : results.slice(0, 5);

  const stats = [
    { label: 'Working', value: data?.working ?? 0 },
    { label: 'Broken', value: data?.broken ?? 0 },
    { label: 'Server errors', value: data?.serverErrors ?? 0 },
    { label: 'Blocked', value: data?.blocked ?? 0 },
    { label: 'Inconclusive', value: data?.inconclusive ?? 0 },
    ...(resourceKind === 'image' ? [{ label: 'Invalid type', value: data?.invalidType ?? 0 }] : []),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
      className="ws-card min-w-0 rounded-xl p-5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xs font-medium text-slate-200">{title}</h3>
        <span className="text-xs text-[#8b93a3]">{data?.checked ?? 0} checked</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
            <p className="text-[11px] text-[#8b93a3]">{stat.label}</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">
              <AnimatedNumber value={stat.value} />
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between text-xs text-[#8b93a3]">
          <span className="font-medium text-slate-300">Details</span>
          <span>{results.length} results</span>
        </div>

        {results.length > 0 ? (
          <motion.div layout className="divide-y divide-white/[0.06]">
            <AnimatePresence initial={false}>
              {visibleResults.map((item, index) => (
                <ResourceResultItem
                  key={`${item.url}-${index}`}
                  index={index}
                  item={item}
                  resourceKind={resourceKind}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <p className="py-4 text-xs text-[#8b93a3]">
            No resources in this category were checked.
          </p>
        )}

        {results.length > 5 && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            onClick={() => setExpanded((previous) => !previous)}
            className="ws-secondary mt-3 h-8 w-full rounded-lg text-xs font-medium"
          >
            {expanded ? 'Show less' : `Show all ${results.length} results`}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

export default function AuditReport() {
  const { id } = useParams();

    const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [aiSuggestions, setAiSuggestions] = useState(null);
const [aiStatus, setAiStatus] = useState('not_required');
const [aiLoading, setAiLoading] = useState(false);
const [aiError, setAiError] = useState('');

const [subscription, setSubscription] = useState(null);
const [subscriptionLoading, setSubscriptionLoading] = useState(true);
const [upgradeOpen, setUpgradeOpen] = useState(false);
const [checkoutNotice, setCheckoutNotice] = useState('');
  

  const loadAudit = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(`/audits/${id}`);

      setAudit(response.data.audit);
setAiSuggestions(response.data.audit.aiSuggestions || null);
setAiStatus(response.data.audit.aiStatus || 'not_required');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load this SEO report.'
      );
    } finally {
      setLoading(false);
    }
  };

  const generateAiRecommendations = async () => {
    try {
      setAiLoading(true);
      setAiError('');

      const response = await api.post(`/audits/${id}/ai-suggestions`);

      setAiSuggestions(response.data.aiSuggestions);
setAiStatus('completed');
    } catch (err) {
      setAiError(
        err.response?.data?.message ||
        'Unable to generate AI recommendations. Please try again.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
  let active = true;

  const init = async () => {
    const [auditRes, subRes] = await Promise.allSettled([
      api.get(`/audits/${id}`),
      api.get('/subscriptions/me'),
    ]);

    if (!active) return;

    if (auditRes.status === 'fulfilled') {
      const loadedAudit = auditRes.value.data.audit;
      setAudit(loadedAudit);
      setAiSuggestions(loadedAudit.aiSuggestions || null);
      setAiStatus(loadedAudit.aiStatus || 'not_required');
      setError('');
    } else {
      setError(
        auditRes.reason?.response?.data?.message ||
        'Unable to load this SEO report.'
      );
    }
    setLoading(false);

    if (subRes.status === 'fulfilled') {
      setSubscription(subRes.value.data.data);
    } else {
      console.error('Subscription loading error:', subRes.reason);
    }
    setSubscriptionLoading(false);
  };

  init();

  return () => {
    active = false;
  };
}, [id]);

const hasAiSuggestions = Boolean(aiSuggestions);

// Automatically refresh AI recommendations while generation is in progress.
useEffect(() => {
  if (
    !subscription?.aiSuggestions ||
    audit?.status !== 'completed' ||
    hasAiSuggestions
  ) {
    return;
  }

  let attempts = 0;
  let stopped = false;

  const pollForSuggestions = async () => {
    if (stopped) return;

    attempts += 1;

    try {
      const response = await api.get(`/audits/${id}`);
      const updatedAudit = response.data.audit;

      setAudit(updatedAudit);
      setAiStatus(updatedAudit.aiStatus || 'not_required');

      if (updatedAudit.aiSuggestions) {
        setAiSuggestions(updatedAudit.aiSuggestions);
        stopped = true;
        clearInterval(timer);
        return;
      }

      if (updatedAudit.aiStatus === 'failed') {
        setAiError(
          'Automatic AI generation failed. You can try generating recommendations manually.'
        );
        stopped = true;
        clearInterval(timer);
      }
    } catch (err) {
      console.error('AI recommendation polling failed:', err);
    }

    if (attempts >= 40) {
      stopped = true;
      clearInterval(timer);
    }
  };

  const timer = setInterval(pollForSuggestions, 3000);

  return () => {
    stopped = true;
    clearInterval(timer);
  };
}, [id, subscription?.aiSuggestions, audit?.status, hasAiSuggestions]);

  if (loading) {
    return (
      <div className="space-y-4 p-4 sm:p-6">
        <div className="ws-card rounded-xl px-5 py-5">
          <motion.div
            animate={{ opacity: [0.4, 0.85, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="h-4 w-32 rounded bg-white/10"
          />
          <motion.div
            animate={{ opacity: [0.35, 0.75, 0.35] }}
            transition={{ duration: 1.4, delay: 0.1, repeat: Infinity }}
            className="mt-2 h-6 w-64 rounded bg-white/10"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <motion.div
              key={item}
              animate={{ opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 1.4, delay: item * 0.1, repeat: Infinity }}
              className="ws-card h-20 rounded-xl"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="ws-card rounded-xl px-6 py-12 text-center"
        >
          <AlertCircle className="mx-auto text-rose-400" size={22} />
          <h2 className="mt-3 text-sm font-semibold text-white">Unable to load report</h2>
          <p className="mt-1 text-xs text-[#8b93a3]">
            {error || 'This audit could not be found.'}
          </p>

          <div className="mt-5 flex justify-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={loadAudit}
              className="ws-secondary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
            >
              <RefreshCw size={12} /> Retry
            </motion.button>

            <Link to="/audits" className="ws-primary inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium">
              Audit history
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const report = audit.report;
  const score = report?.score;
  const findings = report?.findings || [];

  const page = report?.page || {};
  const headings = report?.headings || {};
  const images = report?.images || {};
  const links = report?.links || {};
  const structuredData = report?.structuredData || {};
  const indexability = report?.indexability || {};
  const metadata = report?.metadata || {};
  const openGraph = metadata.openGraph || {};
  const categoryScores = score?.categories || {};
  const resourceChecks = report?.resourceChecks || null;
  const checkedLinks = resourceChecks?.links || {};
  const checkedImages = resourceChecks?.images || {};

  const critical = findings.filter((item) => item.severity === 'critical').length;
  const warnings = findings.filter((item) => item.severity === 'warning').length;
  const information = findings.filter((item) => item.severity === 'info').length;

  return (
    <div className="space-y-5 p-4 pb-10 sm:p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
      >
        <Link
          to="/audits"
          className="group mb-3 inline-flex items-center gap-1.5 text-xs text-[#8b93a3] transition hover:text-white"
        >
          <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-0.5" />
          Back to audits
        </Link>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <h1 className="break-words text-base font-semibold text-white sm:text-lg">
              {page.title || audit.websiteId?.name || 'Audit report'}
            </h1>
            <a
              href={page.url || audit.websiteId?.url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex max-w-full items-center gap-1.5 truncate font-mono text-xs text-[#7fabff] transition hover:text-white"
            >
              <Globe size={12} />
              {page.url || audit.websiteId?.url || 'Unknown website'}
            </a>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { label: `${critical} Critical`, cls: 'border-rose-500/30 bg-rose-500/10 text-rose-300' },
              { label: `${warnings} Warnings`, cls: 'border-[#ffc06a]/30 bg-[#ffc06a]/10 text-[#ffc06a]' },
              { label: `${information} Info`, cls: 'border-[#4d8dff]/30 bg-[#2f7bff]/10 text-[#7fabff]' },
            ].map((pill, idx) => (
              <motion.span
                key={pill.label}
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + idx * 0.06, ...SPRING_SNAPPY }}
                className={`rounded-lg border px-2.5 py-0.5 ${pill.cls}`}
              >
                {pill.label}
              </motion.span>
            ))}
          </div>
        </div>
      </motion.div>

      {audit.status !== 'completed' || !report ? (
        <div className="ws-card rounded-xl px-5 py-6">
          <p className="text-sm font-medium text-white">Audit status: {audit.status}</p>
          <p className="mt-1 text-xs text-[#8b93a3]">
            {audit.error || 'A completed SEO report is not available for this audit.'}
          </p>
        </div>
      ) : (
        <>
          {/* Score + Metrics */}
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={CARD_VARIANTS}
            className="ws-card trace-line grid gap-5 rounded-xl p-5 lg:grid-cols-[220px_1fr]"
          >
            <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 text-center">
              <ScoreRing score={score?.overall} size={120} />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
                className="mt-2.5 text-xs font-medium text-white"
              >
                {score?.grade || 'SEO score'}
              </motion.p>
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Findings', value: findings.length },
                  { label: 'Images', value: images.total ?? 0 },
                  { label: 'Internal links', value: links.internal ?? 0 },
                  { label: 'JSON-LD', value: structuredData.jsonLdScripts ?? 0 },
                ].map((stat, idx) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + idx * 0.05, duration: 0.28 }}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                  >
                    <p className="text-xs text-[#8b93a3]">{stat.label}</p>
                    <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">
                      <AnimatedNumber value={stat.value} />
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  'Metadata',
                  'Content',
                  'Indexability',
                  'Technical',
                  'Accessibility',
                  'Enhancements',
                ].map((category, idx) => (
                  <CategoryScoreCard
                    key={category}
                    index={idx}
                    name={category}
                    data={categoryScores[category]}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Interactive Pillar Radar & Findings Matrix */}
          <div className="grid gap-5 lg:grid-cols-2">
            <PillarRadarChart
              categories={categoryScores}
              title="SEO Pillar Profile"
              subtitle="Hover or click any vertex to inspect its score breakdown"
            />

            <FindingsBreakdownChart
              critical={critical}
              warnings={warnings}
              information={information}
              images={images}
              links={links}
            />
          </div>

          {/* AI Recommendations */}
<motion.section
  variants={CARD_VARIANTS}
  initial="hidden"
  animate="visible"
  className="relative mb-8 overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.08] via-slate-900 to-indigo-500/[0.06] p-5 sm:p-7"
>
  <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
  <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />

  <div className="relative">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
          <Sparkles size={23} />
        </div>

        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-white sm:text-xl">
              AI Growth Advisor
            </h2>
            <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">
              Powered by AI
            </span>
          </div>

          <p className="max-w-xl text-sm leading-relaxed text-slate-400">
            Turn your audit findings into an actionable SEO improvement
            strategy, prioritized by impact and implementation effort.
          </p>
        </div>
      </div>

      {subscriptionLoading ? (
        <div className="h-9 w-28 animate-pulse rounded-lg bg-white/5" />
      ) : subscription?.aiSuggestions ? (
        <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-300">
          <Crown size={14} />
          {subscription.planName || subscription.plan} access
        </span>
      ) : null}
    </div>

    <div className="relative mt-6">
      {subscriptionLoading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-4 w-3/4 rounded bg-white/5" />
          <div className="h-4 w-1/2 rounded bg-white/5" />
          <div className="h-12 w-full rounded-xl bg-white/5" />
        </div>
      ) : !subscription ? (
        <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-300">
            <AlertCircle size={17} />
            Unable to verify your subscription
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Please reload the page to check your plan and AI access.
          </p>
        </div>
      ) : !subscription.aiSuggestions ? (
        
        <div className="rounded-xl border border-violet-400/15 bg-slate-950/40 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-white">
                Unlock your personalized SEO strategy
              </h3>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-400">
                Get AI-powered explanations, prioritized fixes, implementation
                steps and estimated SEO impact based on this audit.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setAiError('');
                setCheckoutNotice('');
                setUpgradeOpen(true);
              }}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:scale-[1.02] hover:from-violet-500 hover:to-indigo-500"
            >
              <Crown size={16} />
              Upgrade plan
              <ChevronRight size={16} />
            </button>
          </div>

          {checkoutNotice && (
            <div className="mt-4 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.08] px-3.5 py-2.5 text-xs text-emerald-300">
              {checkoutNotice}
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: Target,
                title: 'Prioritized fixes',
                description: 'Know what to fix first.',
              },
              {
                icon: ListChecks,
                title: 'Actionable steps',
                description: 'Follow clear implementation guidance.',
              },
              {
                icon: Zap,
                title: 'Impact estimates',
                description: 'Understand potential improvements.',
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/5 bg-white/[0.025] p-3"
                >
                  <Icon size={18} className="mb-2 text-violet-300" />
                  <p className="text-sm font-medium text-slate-200">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        ) : aiStatus === 'pending' ? (
  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
    <div className="flex items-center gap-3">
      <div className="rounded-xl bg-violet-500/10 p-3">
        <RefreshCw className="h-5 w-5 animate-spin text-violet-400" />
      </div>

      <div>
        <p className="font-semibold text-white">
          Preparing your AI recommendations...
        </p>
        <p className="mt-1 text-sm text-slate-400">
          Your audit is complete. We're turning its findings into
          prioritized actions.
        </p>
      </div>
    </div>

    <div className="mt-5 space-y-3">
      <div className="h-3 w-full animate-pulse rounded-full bg-white/10" />
      <div className="h-3 w-4/5 animate-pulse rounded-full bg-white/10" />
      <div className="h-3 w-3/5 animate-pulse rounded-full bg-white/10" />
    </div>
  </div>
      ) : aiLoading ? (
        <div className="rounded-xl border border-violet-400/15 bg-slate-950/40 p-5">
          <div className="flex items-center gap-3">
            <RefreshCw size={19} className="animate-spin text-violet-300" />
            <div>
              <p className="text-sm font-semibold text-white">
                Analyzing your SEO report...
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Preparing prioritized recommendations from your audit data.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="h-3 w-full animate-pulse rounded bg-white/5" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-white/5" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-white/5" />
          </div>
        </div>
      ) : aiSuggestions ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-violet-400/15 bg-slate-950/40 p-5">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={17} className="text-violet-300" />
              <h3 className="text-sm font-semibold text-white">
                AI audit summary
              </h3>
            </div>

            <p className="text-sm leading-7 text-slate-300">
              {aiSuggestions.summary || 'Your AI recommendations are ready.'}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span>
                {Array.isArray(aiSuggestions.suggestions)
                  ? aiSuggestions.suggestions.length
                  : 0}{' '}
                recommendations
              </span>

              {aiSuggestions.generatedAt && (
                <span>
                  Generated{' '}
                  {new Date(aiSuggestions.generatedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          {Array.isArray(aiSuggestions.suggestions) &&
            aiSuggestions.suggestions.map((suggestion, index) => {
              const priority = String(
                suggestion.priority || 'medium'
              ).toLowerCase();

              const priorityStyles = {
                critical:
                  'border-red-400/20 bg-red-400/10 text-red-300',
                high:
                  'border-orange-400/20 bg-orange-400/10 text-orange-300',
                medium:
                  'border-amber-400/20 bg-amber-400/10 text-amber-300',
                low:
                  'border-sky-400/20 bg-sky-400/10 text-sky-300',
              };

              const difficulty = String(
                suggestion.difficulty || 'moderate'
              ).toLowerCase();

              return (
                <motion.article
                  key={suggestion.id || `${suggestion.title}-${index}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.07, 0.5) }}
                  className="rounded-xl border border-white/[0.07] bg-slate-950/40 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        priorityStyles[priority] || priorityStyles.medium
                      }`}
                    >
                      {priority} priority
                    </span>

                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium capitalize text-slate-400">
                      {difficulty} difficulty
                    </span>

                    {suggestion.category && (
                      <span className="rounded-full border border-violet-400/15 bg-violet-400/5 px-2.5 py-1 text-[10px] font-medium capitalize text-violet-300">
                        {suggestion.category}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-white">
                    {suggestion.title || 'SEO improvement'}
                  </h3>

                  {suggestion.evidence && (
                    <div className="mt-3 rounded-lg border-l-2 border-violet-400 bg-violet-400/5 px-3 py-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                        Audit evidence
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">
                        {suggestion.evidence}
                      </p>
                    </div>
                  )}

                  {suggestion.explanation && (
                    <p className="mt-3 text-sm leading-6 text-slate-400">
                      {suggestion.explanation}
                    </p>
                  )}

                  {suggestion.recommendation && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-emerald-300">
                        Recommended action
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-300">
                        {suggestion.recommendation}
                      </p>
                    </div>
                  )}

                  {Array.isArray(suggestion.implementationSteps) &&
                    suggestion.implementationSteps.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-200">
                          <ListChecks size={15} className="text-violet-300" />
                          Implementation steps
                        </p>

                        <ol className="space-y-2">
                          {suggestion.implementationSteps.map((step, stepIndex) => (
                            <li
                              key={`${index}-${stepIndex}`}
                              className="flex gap-3 text-sm leading-relaxed text-slate-400"
                            >
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-[10px] font-semibold text-violet-300">
                                {stepIndex + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                  {suggestion.estimatedImpact && (
                    <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-400/10 bg-emerald-400/5 p-3">
                      <Zap size={16} className="mt-0.5 shrink-0 text-emerald-300" />
                      <div>
                        <p className="text-xs font-semibold text-emerald-300">
                          Estimated impact
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-300">
                          {suggestion.estimatedImpact}
                        </p>
                      </div>
                    </div>
                  )}

                  {suggestion.beforeAfter && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-red-400/10 bg-red-400/5 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-red-300">
                          Before
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {suggestion.beforeAfter.before || 'Current implementation'}
                        </p>
                      </div>

                      <div className="rounded-lg border border-emerald-400/10 bg-emerald-400/5 p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                          After
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {suggestion.beforeAfter.after || 'Recommended implementation'}
                        </p>
                      </div>
                    </div>
                  )}
                </motion.article>
              );
            })}
        </div>
      ) : (
        <div className="rounded-xl border border-violet-400/15 bg-slate-950/40 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-white">
                Your SEO action plan is ready to generate
              </h3>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-400">
                Generate recommendations using the findings from this audit.
                Get clear explanations, practical fixes and estimated impact.
              </p>
            </div>

            <button
              type="button"
              onClick={generateAiRecommendations}
              disabled={aiLoading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:scale-[1.02] hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles size={16} />
              Generate recommendations
            </button>
          </div>

          {aiError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{aiError}</span>
            </div>
          )}
        </div>
      )}
    </div>

    {aiError && aiSuggestions && (
      <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">
        <AlertCircle size={17} className="mt-0.5 shrink-0" />
        <span>{aiError}</span>
      </div>
    )}
  </div>
</motion.section>

          {/* Page overview & Open Graph */}
          <div className="grid gap-5 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.38, ease: EASE_OUT }}
              className="ws-card rounded-xl p-5"
            >
              <h2 className="mb-4 text-xs font-medium text-slate-200">Page overview</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] text-[#8b93a3]">Page title</p>
                  <p className="mt-1 break-words text-xs text-slate-200">{page.title || 'Missing'}</p>
                  <p className="mt-0.5 text-[11px] text-[#64748b]">{page.titleLength ?? 0} chars</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8b93a3]">Meta description</p>
                  <p className="mt-1 break-words text-xs text-slate-200">{page.description || 'Missing'}</p>
                  <p className="mt-0.5 text-[11px] text-[#64748b]">{page.descriptionLength ?? 0} chars</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8b93a3]">Language</p>
                  <p className="mt-1 text-xs text-slate-200">{page.language || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8b93a3]">Viewport</p>
                  <p className="mt-1 text-xs text-slate-200">{page.viewport || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8b93a3]">Canonical URL</p>
                  <p className="mt-1 break-all font-mono text-xs text-[#7fabff]">
                    {indexability.canonicalUrl || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8b93a3]">Indexability</p>
                  <p className={`mt-1 text-xs font-medium ${indexability.noindex ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {indexability.noindex ? 'Noindex detected' : 'No noindex detected'}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ delay: 0.08, duration: 0.38, ease: EASE_OUT }}
              className="ws-card rounded-xl p-5"
            >
              <h2 className="mb-4 text-xs font-medium text-slate-200">Open Graph metadata</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] text-[#8b93a3]">OG title</p>
                  <p className="mt-1 break-words text-xs text-slate-200">{openGraph.title || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8b93a3]">OG description</p>
                  <p className="mt-1 break-words text-xs text-slate-200">{openGraph.description || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8b93a3]">OG URL</p>
                  <p className="mt-1 break-all font-mono text-xs text-[#7fabff]">{openGraph.url || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#8b93a3]">OG type</p>
                  <p className="mt-1 text-xs text-slate-200">{openGraph.type || 'Not specified'}</p>
                </div>
              </div>

              {openGraph.image && (
                <div className="mt-4">
                  <p className="mb-2 text-[11px] text-[#8b93a3]">OG image</p>
                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    href={openGraph.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block max-w-full overflow-hidden rounded-lg border border-white/10"
                  >
                    <img
                      src={openGraph.image}
                      alt="Open Graph preview"
                      loading="lazy"
                      className="max-h-40 max-w-full object-contain"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  </motion.a>
                </div>
              )}
            </motion.div>
          </div>

          {/* Structured Data & Headings */}
          <div className="grid gap-5 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.38, ease: EASE_OUT }}
              className="ws-card rounded-xl p-5"
            >
              <h2 className="mb-4 text-xs font-medium text-slate-200">Structured data &amp; assets</h2>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-[#8b93a3]">JSON-LD</p>
                  <p className="mt-1 font-mono text-base font-semibold text-white">
                    <AnimatedNumber value={structuredData.jsonLdScripts ?? 0} />
                  </p>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-[#8b93a3]">Valid</p>
                  <p className="mt-1 font-mono text-base font-semibold text-emerald-400">
                    <AnimatedNumber value={structuredData.validJsonLdScripts ?? 0} />
                  </p>
                </div>
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-[#8b93a3]">Invalid</p>
                  <p className="mt-1 font-mono text-base font-semibold text-rose-400">
                    <AnimatedNumber value={structuredData.invalidJsonLdScripts ?? 0} />
                  </p>
                </div>
              </div>

              {structuredData.types?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {structuredData.types.map((type) => (
                    <motion.span
                      key={type}
                      whileHover={{ scale: 1.06 }}
                      className="rounded border border-[#4d8dff]/25 bg-[#2f7bff]/10 px-2 py-0.5 text-[11px] text-[#7fabff]"
                    >
                      {type}
                    </motion.span>
                  ))}
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.07] pt-4 text-xs">
                <div>
                  <p className="font-medium text-slate-200">Images</p>
                  <p className="mt-1 text-slate-300">{images.total ?? 0} total</p>
                  <p className="text-[#8b93a3]">{images.missingAlt ?? 0} missing alt</p>
                  <p className="text-[#64748b]">{images.emptyAlt ?? 0} empty alt</p>
                </div>
                <div>
                  <p className="font-medium text-slate-200">Links</p>
                  <p className="mt-1 text-slate-300">{links.total ?? 0} total</p>
                  <p className="text-[#8b93a3]">{links.internal ?? 0} internal</p>
                  <p className="text-[#64748b]">{links.external ?? 0} external</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ delay: 0.08, duration: 0.38, ease: EASE_OUT }}
              className="ws-card rounded-xl p-5"
            >
              <h2 className="mb-4 text-xs font-medium text-slate-200">Content headings</h2>
              <div className="divide-y divide-white/[0.06]">
                {Object.entries(headings).map(([level, values]) => (
                  <div key={level} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                    <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#7fabff]">
                      {level}
                    </span>

                    <div className="flex-1 text-right">
                      {values.length > 0 ? (
                        values.slice(0, 5).map((heading, index) => (
                          <p
                            key={`${level}-${index}`}
                            className="mb-1 break-words text-xs text-slate-200 last:mb-0"
                          >
                            {heading}
                          </p>
                        ))
                      ) : (
                        <span className="text-xs text-[#64748b]">None</span>
                      )}

                      {values.length > 5 && (
                        <p className="text-[11px] text-[#8b93a3]">+{values.length - 5} more</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Resource validation */}
          {resourceChecks ? (
            <div className="grid gap-5 lg:grid-cols-2">
              <ResourceResultsPanel
                title="Link validation"
                data={checkedLinks}
                resourceKind="link"
              />
              <ResourceResultsPanel
                title="Image validation"
                data={checkedImages}
                resourceKind="image"
              />
            </div>
          ) : (
            <div className="ws-card rounded-xl px-5 py-4 text-xs text-[#8b93a3]">
              Resource validation unavailable for this report. Run a new audit to check links and images.
            </div>
          )}

          {/* Findings */}
          <div className="ws-card overflow-hidden rounded-xl">
            <div className="border-b border-white/[0.08] px-5 py-3.5">
              <h2 className="text-xs font-medium text-slate-200">
                SEO findings ({findings.length})
              </h2>
            </div>

            {findings.length > 0 ? (
              <div className="divide-y divide-white/[0.06]">
                {findings.map((finding, index) => (
                  <FindingRow key={finding.id || index} index={index} finding={finding} />
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-center gap-2 px-6 py-8 text-xs text-slate-300"
              >
                <CheckCircle2 className="text-emerald-400" size={16} />
                <span>No SEO issues detected.</span>
              </motion.div>
            )}
          </div>
        </>
      )}

      <UpgradePlanModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        currentPlan={subscription?.plan || 'free'}
        pendingPlan={subscription?.pendingPlan || null}
        onVerified={(msg) => {
          setCheckoutNotice(msg);
          api.get('/subscriptions/me').then((res) => setSubscription(res.data.data)).catch(() => {});
        }}
        onActivated={(updatedSub) => {
          setSubscription(updatedSub);
          setCheckoutNotice(`${updatedSub.planName} plan active. You can now generate AI recommendations.`);
        }}
        onDismissed={() => {
          api.get('/subscriptions/me').then((res) => setSubscription(res.data.data)).catch(() => {});
        }}
        onFailed={(msg) => setAiError(msg)}
      />
    </div>
  );
}
