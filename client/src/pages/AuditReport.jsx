
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
  Globe,
  Search,
  Image,
  Link2,
  Code2,
  RefreshCw,
} from 'lucide-react';

import api from '../api/axios';

function ScoreRing({ score }) {
  const value = Number.isFinite(score) ? score : 0;

  const color =
    value >= 90
      ? '#34d399'
      : value >= 75
        ? '#60a5fa'
        : value >= 50
          ? '#fbbf24'
          : '#f87171';

  return (
    <div
      className="relative flex h-40 w-40 items-center justify-center rounded-full"
      style={{
        background: `conic-gradient(${color} ${value * 3.6}deg, rgba(255,255,255,0.06) 0deg)`,
      }}
    >
      <div className="absolute inset-[9px] flex flex-col items-center justify-center rounded-full bg-[#101422]">
        <motion.span
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, type: 'spring' }}
          className="text-5xl font-bold text-white"
        >
          {value}
        </motion.span>
        <span className="mt-1 text-xs text-slate-500">out of 100</span>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#101422] p-5">
      <div className={`mb-3 inline-flex rounded-xl p-3 ${color}`}>
        <Icon size={19} />
      </div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}


function CategoryScoreCard({ name, data, index }) {
  const score = Math.max(0, Math.min(100, data?.score ?? 0));

  const color =
    score >= 90
      ? 'bg-emerald-400'
      : score >= 75
        ? 'bg-blue-400'
        : score >= 50
          ? 'bg-amber-400'
          : 'bg-red-400';

  const textColor =
    score >= 90
      ? 'text-emerald-300'
      : score >= 75
        ? 'text-blue-300'
        : score >= 50
          ? 'text-amber-300'
          : 'text-red-300';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.07,
        duration: 0.45,
      }}
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-white/[0.07] bg-[#101422] p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-200">
          {name}
        </h3>

        <span className={`text-lg font-bold ${textColor}`}>
          {score}
        </span>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{
            duration: 0.9,
            delay: index * 0.07,
            ease: 'easeOut',
          }}
          className={`h-full rounded-full ${color}`}
        />
      </div>

      <div className="mt-3 flex justify-between text-xs text-slate-500">
        <span>{data?.findings ?? 0} findings</span>
        <span>{data?.deductions ?? 0} points deducted</span>
      </div>
    </motion.div>
  );
}


function FindingCard({ finding, index }) {
  const styles = {
    critical: {
      icon: AlertCircle,
      color: 'text-red-300',
      background: 'bg-red-400/10',
      border: 'border-red-400/20',
    },
    warning: {
      icon: AlertTriangle,
      color: 'text-amber-300',
      background: 'bg-amber-400/10',
      border: 'border-amber-400/20',
    },
    info: {
      icon: Info,
      color: 'text-blue-300',
      background: 'bg-blue-400/10',
      border: 'border-blue-400/20',
    },
  };

  const style = styles[finding.severity] || styles.info;
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.035, 0.35) }}
      className="rounded-2xl border border-white/[0.07] bg-[#101422] p-5"
    >
      <div className="flex items-start gap-3">
        <div className={`rounded-xl p-2.5 ${style.background} ${style.color}`}>
          <Icon size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-white">{finding.title}</h3>
            <span
              className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase ${style.border} ${style.color}`}
            >
              {finding.severity}
            </span>
          </div>

          <p className="mt-2 text-xs text-violet-300">
            {finding.category}
          </p>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            {finding.message}
          </p>

          {finding.recommendation && (
            <div className="mt-4 rounded-xl bg-white/[0.035] p-4">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Recommendation
              </p>
              <p className="text-sm leading-6 text-slate-300">
                {finding.recommendation}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}


function ResourceResultItem({ item, resourceKind, index }) {
  const statusConfig = {
    working: {
      label: 'Working',
      color: 'text-emerald-300',
      background: 'bg-emerald-400/10',
      icon: CheckCircle2,
    },
    broken: {
      label: 'Broken',
      color: 'text-red-300',
      background: 'bg-red-400/10',
      icon: AlertCircle,
    },
    server_error: {
      label: 'Server error',
      color: 'text-amber-300',
      background: 'bg-amber-400/10',
      icon: AlertTriangle,
    },
    blocked: {
      label: 'Blocked',
      color: 'text-orange-300',
      background: 'bg-orange-400/10',
      icon: AlertCircle,
    },
    inconclusive: {
      label: 'Inconclusive',
      color: 'text-slate-300',
      background: 'bg-white/[0.06]',
      icon: Info,
    },
    invalid_type: {
      label: 'Invalid type',
      color: 'text-red-300',
      background: 'bg-red-400/10',
      icon: AlertTriangle,
    },
  };

  const config = statusConfig[item.result] || statusConfig.inconclusive;
  const Icon = config.icon;

  const description =
    resourceKind === 'image'
      ? item.alt || 'No alt text'
      : item.text || 'No link text';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.025, 0.25) }}
      className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${config.background} ${config.color}`}>
          <Icon size={17} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${config.background} ${config.color}`}>
              {config.label}
            </span>

            {item.status != null && (
              <span className="text-xs text-slate-500">
                HTTP {item.status}
              </span>
            )}

            {item.type && (
              <span className="text-xs text-slate-500">
                {item.type}
              </span>
            )}
          </div>

          <p className="mt-2 break-all text-sm text-slate-200">
            {item.url}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>

          {item.contentType && (
            <p className="mt-2 break-all text-xs text-slate-500">
              Content type: {item.contentType}
            </p>
          )}

          {item.reason && (
            <p className="mt-2 text-xs leading-5 text-amber-300">
              {item.reason}
            </p>
          )}
        </div>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-xs text-violet-300 transition hover:text-violet-200"
        >
          Open
          <Globe size={13} />
        </a>
      </div>
    </motion.div>
  );
}


function ResourceResultsPanel({ title, icon: Icon, data, resourceKind }) {
  const [expanded, setExpanded] = useState(false);

  const results = data?.results || [];
  const visibleResults = expanded ? results : results.slice(0, 5);

  const stats = [
    {
      label: 'Working',
      value: data?.working ?? 0,
      color: 'text-emerald-300',
    },
    {
      label: 'Broken',
      value: data?.broken ?? 0,
      color: 'text-red-300',
    },
    {
      label: 'Server errors',
      value: data?.serverErrors ?? 0,
      color: 'text-amber-300',
    },
    {
      label: 'Blocked',
      value: data?.blocked ?? 0,
      color: 'text-orange-300',
    },
    {
      label: 'Inconclusive',
      value: data?.inconclusive ?? 0,
      color: 'text-slate-300',
    },
    ...(resourceKind === 'image'
      ? [{
          label: 'Invalid type',
          value: data?.invalidType ?? 0,
          color: 'text-red-300',
        }]
      : []),
  ];

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#101422] p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
          <Icon size={19} />
        </div>

        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-xs text-slate-500">
            {data?.checked ?? 0} resources checked
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-white/[0.035] p-3"
          >
            <p className="text-xs text-slate-500">{stat.label}</p>
            <p className={`mt-1 text-xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-200">
            Resource details
          </h4>
          <span className="text-xs text-slate-500">
            {results.length} results
          </span>
        </div>

        {results.length > 0 ? (
          <div className="space-y-3">
            {visibleResults.map((item, index) => (
              <ResourceResultItem
                key={`${item.url}-${index}`}
                item={item}
                resourceKind={resourceKind}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 text-center">
            <CheckCircle2 className="mx-auto text-emerald-300" size={23} />
            <p className="mt-2 text-sm text-slate-300">
              No resources in this category were checked.
            </p>
          </div>
        )}

        {results.length > 5 && (
          <button
            onClick={() => setExpanded((previous) => !previous)}
            className="mt-4 w-full rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-violet-400/30 hover:text-white"
          >
            {expanded
              ? 'Show less'
              : `Show all ${results.length} results`}
          </button>
        )}
      </div>
    </div>
  );
}


export default function AuditReport() {
  const { id } = useParams();

  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAudit = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(`/audits/${id}`);

      setAudit(response.data.audit);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load this SEO report.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAudit();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-white/5" />
        <div className="h-64 animate-pulse rounded-2xl bg-[#101422]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl bg-[#101422]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.05] p-8 text-center">
        <AlertCircle className="mx-auto text-red-300" size={30} />
        <h2 className="mt-4 text-lg font-semibold text-white">
          Unable to load report
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          {error || 'This audit could not be found.'}
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={loadAudit}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300"
          >
            <RefreshCw size={15} />
            Retry
          </button>

          <Link
            to="/audits"
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Audit history
          </Link>
        </div>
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
    <div>
      <Link
        to="/audits"
        className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to audit history
      </Link>

      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_#a78bfa]" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
            SEO analysis report
          </span>
        </div>

        <h1 className="break-words text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {page.title || audit.websiteId?.name || 'Website report'}
        </h1>

        <a
          href={page.url || audit.websiteId?.url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex max-w-full items-center gap-2 truncate text-sm text-slate-400 hover:text-violet-300"
        >
          <Globe size={15} />
          {page.url || audit.websiteId?.url || 'Unknown website'}
        </a>
      </div>

      {audit.status !== 'completed' || !report ? (
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-6">
          <p className="font-semibold text-amber-300">
            Audit status: {audit.status}
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {audit.error || 'A completed SEO report is not available for this audit.'}
          </p>
        </div>
      ) : (
        <>
          <div className="mb-7 grid gap-5 xl:grid-cols-[1fr_1.4fr]">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#101422] p-7 text-center"
            >
              <ScoreRing score={score?.overall} />

              <h2 className="mt-5 text-xl font-bold text-white">
                {score?.grade || 'SEO score'}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Overall SEO performance
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs">
                <span className="rounded-full bg-red-400/10 px-3 py-1.5 text-red-300">
                  {critical} Critical
                </span>
                <span className="rounded-full bg-amber-400/10 px-3 py-1.5 text-amber-300">
                  {warnings} Warnings
                </span>
                <span className="rounded-full bg-blue-400/10 px-3 py-1.5 text-blue-300">
                  {information} Info
                </span>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
              <StatCard
                icon={Search}
                label="Total findings"
                value={findings.length}
                color="bg-violet-500/10 text-violet-300"
              />
              <StatCard
                icon={Image}
                label="Images"
                value={images.total ?? 0}
                color="bg-blue-500/10 text-blue-300"
              />
              <StatCard
                icon={Link2}
                label="Internal links"
                value={links.internal ?? 0}
                color="bg-emerald-500/10 text-emerald-300"
              />
              <StatCard
                icon={Code2}
                label="JSON-LD scripts"
                value={structuredData.jsonLdScripts ?? 0}
                color="bg-amber-500/10 text-amber-300"
              />
            </div>
          </div>


{/* Category score dashboard */}
<div className="mb-7">
  <div className="mb-5">
    <h2 className="text-xl font-bold text-white">
      SEO category performance
    </h2>
    <p className="mt-1 text-sm text-slate-500">
      Breakdown of checks performed across six SEO categories.
    </p>
  </div>

  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    {[
      'Metadata',
      'Content',
      'Indexability',
      'Technical',
      'Accessibility',
      'Enhancements',
    ].map((category, index) => (
      <CategoryScoreCard
        key={category}
        name={category}
        data={categoryScores[category]}
        index={index}
      />
    ))}
  </div>

  <p className="mt-3 text-xs text-slate-600">
    Category scores reflect the checks currently implemented in FlowPilot.
    A score of 100 does not mean every possible SEO check has been performed.
  </p>
</div>


          <div className="mb-7 rounded-2xl border border-white/[0.07] bg-[#101422] p-6">
            <h2 className="mb-5 text-lg font-semibold text-white">
              Page overview
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Page title</p>
                <p className="mt-1 break-words text-sm text-slate-200">
                  {page.title || 'Missing'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {page.titleLength ?? 0} characters
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Meta description</p>
                <p className="mt-1 break-words text-sm text-slate-200">
                  {page.description || 'Missing'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {page.descriptionLength ?? 0} characters
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">HTML language</p>
                <p className="mt-1 text-sm text-slate-200">
                  {page.language || 'Not specified'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Mobile viewport</p>
                <p className="mt-1 text-sm text-slate-200">
                  {page.viewport || 'Not specified'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Canonical URL</p>
                <p className="mt-1 break-all text-sm text-slate-200">
                  {indexability.canonicalUrl || 'Not specified'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Indexability</p>
                <p className={`mt-1 text-sm font-medium ${
                  indexability.noindex
                    ? 'text-red-300'
                    : 'text-emerald-300'
                }`}>
                  {indexability.noindex ? 'Noindex detected' : 'No noindex detected'}
                </p>
              </div>
            </div>
          </div>


{/* Social sharing metadata */}
<div className="mb-7 rounded-2xl border border-white/[0.07] bg-[#101422] p-6">
  <div className="mb-5 flex items-center gap-3">
    <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
      <Globe size={19} />
    </div>

    <div>
      <h2 className="font-semibold text-white">
        Social sharing metadata
      </h2>
      <p className="text-xs text-slate-500">
        Open Graph information detected on this page.
      </p>
    </div>
  </div>

  <div className="grid gap-5 sm:grid-cols-2">
    <div>
      <p className="text-xs text-slate-500">Open Graph title</p>
      <p className="mt-1 break-words text-sm text-slate-200">
        {openGraph.title || 'Not specified'}
      </p>
    </div>

    <div>
      <p className="text-xs text-slate-500">Open Graph description</p>
      <p className="mt-1 break-words text-sm text-slate-200">
        {openGraph.description || 'Not specified'}
      </p>
    </div>

    <div>
      <p className="text-xs text-slate-500">Open Graph URL</p>
      <p className="mt-1 break-all text-sm text-slate-200">
        {openGraph.url || 'Not specified'}
      </p>
    </div>

    <div>
      <p className="text-xs text-slate-500">Open Graph type</p>
      <p className="mt-1 text-sm text-slate-200">
        {openGraph.type || 'Not specified'}
      </p>
    </div>
  </div>

  {openGraph.image && (
    <div className="mt-5">
      <p className="mb-2 text-xs text-slate-500">Open Graph image</p>

      <a
        href={openGraph.image}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block max-w-full overflow-hidden rounded-xl border border-white/10"
      >
        <img
          src={openGraph.image}
          alt="Open Graph preview"
          loading="lazy"
          className="max-h-64 max-w-full object-contain"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      </a>
    </div>
  )}
</div>


{/* Structured data */}
<div className="mb-7 rounded-2xl border border-white/[0.07] bg-[#101422] p-6">
  <div className="mb-5 flex items-center gap-3">
    <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-300">
      <Code2 size={19} />
    </div>

    <div>
      <h2 className="font-semibold text-white">
        Structured data
      </h2>
      <p className="text-xs text-slate-500">
        JSON-LD scripts detected during analysis.
      </p>
    </div>
  </div>

  <div className="grid gap-4 sm:grid-cols-3">
    <div className="rounded-xl bg-white/[0.035] p-4">
      <p className="text-xs text-slate-500">Total scripts</p>
      <p className="mt-2 text-2xl font-bold text-white">
        {structuredData.jsonLdScripts ?? 0}
      </p>
    </div>

    <div className="rounded-xl bg-white/[0.035] p-4">
      <p className="text-xs text-slate-500">Valid JSON</p>
      <p className="mt-2 text-2xl font-bold text-emerald-300">
        {structuredData.validJsonLdScripts ?? 0}
      </p>
    </div>

    <div className="rounded-xl bg-white/[0.035] p-4">
      <p className="text-xs text-slate-500">Invalid JSON</p>
      <p className="mt-2 text-2xl font-bold text-red-300">
        {structuredData.invalidJsonLdScripts ?? 0}
      </p>
    </div>
  </div>

  {structuredData.types?.length > 0 && (
    <div className="mt-5">
      <p className="mb-3 text-xs text-slate-500">
        Detected schema types
      </p>

      <div className="flex flex-wrap gap-2">
        {structuredData.types.map((type) => (
          <span
            key={type}
            className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs text-violet-300"
          >
            {type}
          </span>
        ))}
      </div>
    </div>
  )}
</div>


          <div className="mb-7 rounded-2xl border border-white/[0.07] bg-[#101422] p-6">
            <h2 className="mb-5 text-lg font-semibold text-white">
              Content structure
            </h2>

            <div className="space-y-3">
              {Object.entries(headings).map(([level, values]) => (
                <div
                  key={level}
                  className="flex items-start justify-between gap-4 border-b border-white/[0.05] pb-3 last:border-0"
                >
                  <span className="rounded-md bg-violet-500/10 px-2 py-1 text-xs font-bold uppercase text-violet-300">
                    {level}
                  </span>

                  <div className="flex-1 text-right">
                    {values.length > 0 ? (
                      values.slice(0, 5).map((heading, index) => (
                        <p
                          key={`${level}-${index}`}
                          className="mb-1 break-words text-sm text-slate-300 last:mb-0"
                        >
                          {heading}
                        </p>
                      ))
                    ) : (
                      <span className="text-xs text-slate-600">None found</span>
                    )}

                    {values.length > 5 && (
                      <p className="text-xs text-slate-500">
                        +{values.length - 5} more
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-[#101422] p-5">
              <h3 className="mb-4 font-semibold text-white">Images</h3>
              <p className="text-sm text-slate-400">
                {images.total ?? 0} total images
              </p>
              <p className="mt-2 text-sm text-amber-300">
                {images.missingAlt ?? 0} missing alt attributes
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {images.emptyAlt ?? 0} empty alt attributes
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#101422] p-5">
              <h3 className="mb-4 font-semibold text-white">Links</h3>
              <p className="text-sm text-slate-400">
                {links.total ?? 0} total links
              </p>
              <p className="mt-2 text-sm text-emerald-300">
                {links.internal ?? 0} internal links
              </p>
              <p className="mt-2 text-sm text-blue-300">
                {links.external ?? 0} external links
              </p>
            </div>
          </div>


{/* Resource validation */}
<div className="mb-8">
  <div className="mb-5">
    <div className="mb-2 flex items-center gap-2">
      <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
        Link & resource diagnostics
      </span>
    </div>

    <h2 className="text-xl font-bold text-white">
      Resource validation
    </h2>

    <p className="mt-1 text-sm text-slate-500">
      HTTP checks performed on a limited sample of links and images found on this page.
    </p>
  </div>

  {resourceChecks ? (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <ResourceResultsPanel
          title="Link validation"
          icon={Link2}
          data={checkedLinks}
          resourceKind="link"
        />

        <ResourceResultsPanel
          title="Image validation"
          icon={Image}
          data={checkedImages}
          resourceKind="image"
        />
      </div>

      <p className="text-xs leading-5 text-slate-600">
        Resource checks are based on HTTP responses. Some websites block automated
        requests, restrict access, or behave differently for browsers and crawlers.
        Inconclusive results do not necessarily mean a resource is broken.
        Only a limited number of resources are checked per audit.
      </p>
    </div>
  ) : (
    <div className="rounded-2xl border border-white/[0.07] bg-[#101422] p-6">
      <div className="flex items-center gap-3">
        <Info className="shrink-0 text-blue-300" size={21} />
        <div>
          <p className="font-semibold text-white">
            Resource validation unavailable
          </p>
          <p className="mt-1 text-sm text-slate-500">
            This report was generated before resource validation was introduced.
            Run a new audit to check links and images.
          </p>
        </div>
      </div>
    </div>
  )}
</div>


          <div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">
                  SEO findings
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Issues and recommendations identified during this audit.
                </p>
              </div>

              <span className="text-xs text-slate-500">
                {findings.length} total findings
              </span>
            </div>

            {findings.length > 0 ? (
              <div className="space-y-3">
                {findings.map((finding, index) => (
                  <FindingCard
                    key={finding.id || index}
                    finding={finding}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] p-6 text-center">
                <CheckCircle2 className="mx-auto text-emerald-300" size={30} />
                <p className="mt-3 font-semibold text-white">
                  No SEO issues detected
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Your page passed all checks currently performed by FlowPilot.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
