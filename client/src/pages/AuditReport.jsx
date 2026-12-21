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
  RefreshCw,
} from 'lucide-react';

import api from '../api/axios';
import { ScoreRing } from '../components/ui/ScoreRing';

function CategoryScoreCard({ name, data }) {
  const score = Math.max(0, Math.min(100, data?.score ?? 0));

  const barColor =
    score >= 75
      ? 'bg-neutral-200'
      : score >= 50
        ? 'bg-neutral-400'
        : 'bg-red-500';

  return (
    <div className="bg-[#0a0a0a] p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-neutral-300">{name}</h3>
        <span className="font-mono text-xs font-semibold tabular-nums text-white">{score}</span>
      </div>

      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-neutral-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={`h-full rounded-full ${barColor}`}
        />
      </div>

      <div className="mt-2 flex justify-between text-[11px] text-neutral-500">
        <span>{data?.findings ?? 0} findings</span>
        <span>-{data?.deductions ?? 0} pts</span>
      </div>
    </div>
  );
}

function FindingRow({ finding }) {
  const styles = {
    critical: { icon: AlertCircle, color: 'text-red-400', badge: 'text-red-300 border-red-900 bg-red-950/40' },
    warning: { icon: AlertTriangle, color: 'text-amber-400', badge: 'text-amber-200 border-amber-900/70 bg-amber-950/30' },
    info: { icon: Info, color: 'text-neutral-400', badge: 'text-neutral-300 border-neutral-800 bg-neutral-900' },
  };

  const style = styles[finding.severity] || styles.info;
  const Icon = style.icon;

  return (
    <div className="px-6 py-4">
      <div className="flex items-start gap-3">
        <Icon size={15} className={`mt-0.5 shrink-0 ${style.color}`} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-white">{finding.title}</h3>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-neutral-500">{finding.category}</span>
              <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase ${style.badge}`}>
                {finding.severity}
              </span>
            </div>
          </div>

          <p className="mt-1.5 text-xs leading-5 text-neutral-400">{finding.message}</p>

          {finding.recommendation && (
            <div className="mt-2.5 border-l border-neutral-700 pl-3 text-xs text-neutral-300">
              {finding.recommendation}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResourceResultItem({ item, resourceKind }) {
  const statusConfig = {
    working: { label: 'Working', color: 'text-emerald-300 border-emerald-900/80 bg-emerald-950/30' },
    broken: { label: 'Broken', color: 'text-red-300 border-red-900 bg-red-950/40' },
    server_error: { label: 'Server error', color: 'text-red-300 border-red-900 bg-red-950/40' },
    blocked: { label: 'Blocked', color: 'text-neutral-300 border-neutral-800 bg-neutral-900' },
    inconclusive: { label: 'Inconclusive', color: 'text-neutral-300 border-neutral-800 bg-neutral-900' },
    invalid_type: { label: 'Invalid type', color: 'text-red-300 border-red-900 bg-red-950/40' },
  };

  const config = statusConfig[item.result] || statusConfig.inconclusive;
  const description = resourceKind === 'image' ? item.alt || 'No alt text' : item.text || 'No link text';

  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase ${config.color}`}>
              {config.label}
            </span>
            {item.status != null && (
              <span className="font-mono text-[11px] text-neutral-500">HTTP {item.status}</span>
            )}
            {item.type && (
              <span className="text-[11px] text-neutral-500">{item.type}</span>
            )}
          </div>

          <p className="mt-1.5 break-all font-mono text-xs text-neutral-200">{item.url}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{description}</p>

          {item.contentType && (
            <p className="mt-1 break-all font-mono text-[10px] text-neutral-600">{item.contentType}</p>
          )}
          {item.reason && (
            <p className="mt-1 text-xs text-neutral-400">{item.reason}</p>
          )}
        </div>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-xs text-neutral-400 transition hover:text-white"
        >
          Open <Globe size={11} />
        </a>
      </div>
    </div>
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
    <div className="min-w-0 p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xs font-medium text-neutral-200">{title}</h3>
        <span className="text-xs text-neutral-500">{data?.checked ?? 0} checked</span>
      </div>

      <div className="grid grid-cols-3 gap-px overflow-hidden rounded border border-neutral-800 bg-neutral-800">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-[#0a0a0a] p-2.5">
            <p className="text-[11px] text-neutral-500">{stat.label}</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between text-xs text-neutral-500">
          <span className="font-medium text-neutral-300">Details</span>
          <span>{results.length} results</span>
        </div>

        {results.length > 0 ? (
          <div className="divide-y divide-neutral-800/70">
            {visibleResults.map((item, index) => (
              <ResourceResultItem
                key={`${item.url}-${index}`}
                item={item}
                resourceKind={resourceKind}
              />
            ))}
          </div>
        ) : (
          <p className="py-4 text-xs text-neutral-500">
            No resources in this category were checked.
          </p>
        )}

        {results.length > 5 && (
          <button
            type="button"
            onClick={() => setExpanded((previous) => !previous)}
            className="ws-secondary mt-3 h-7 w-full rounded text-xs font-medium"
          >
            {expanded ? 'Show less' : `Show all ${results.length} results`}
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
      <div className="animate-pulse">
        <div className="border-b border-neutral-800 px-6 py-5">
          <div className="h-4 w-32 rounded bg-neutral-800" />
          <div className="mt-2 h-6 w-64 rounded bg-neutral-800" />
        </div>
        <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-20 bg-[#0a0a0a]" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="border-b border-neutral-800 px-6 py-12 text-center">
        <AlertCircle className="mx-auto text-red-400" size={22} />
        <h2 className="mt-3 text-sm font-semibold text-white">Unable to load report</h2>
        <p className="mt-1 text-xs text-neutral-400">
          {error || 'This audit could not be found.'}
        </p>

        <div className="mt-5 flex justify-center gap-2">
          <button
            type="button"
            onClick={loadAudit}
            className="ws-secondary inline-flex h-8 items-center gap-1.5 rounded px-3 text-xs font-medium"
          >
            <RefreshCw size={12} /> Retry
          </button>

          <Link to="/audits" className="ws-primary inline-flex h-8 items-center rounded px-3 text-xs font-medium">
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
    <div className="pb-10">
      {/* Header */}
      <div className="border-b border-neutral-800 px-6 py-4">
        <Link
          to="/audits"
          className="mb-3 inline-flex items-center gap-1.5 text-xs text-neutral-500 transition hover:text-white"
        >
          <ArrowLeft size={12} />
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
              className="mt-1 inline-flex max-w-full items-center gap-1.5 truncate font-mono text-xs text-neutral-400 transition hover:text-white"
            >
              <Globe size={12} />
              {page.url || audit.websiteId?.url || 'Unknown website'}
            </a>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded border border-red-900 bg-red-950/40 px-2 py-0.5 text-red-300">
              {critical} Critical
            </span>
            <span className="rounded border border-amber-900/70 bg-amber-950/30 px-2 py-0.5 text-amber-200">
              {warnings} Warnings
            </span>
            <span className="rounded border border-neutral-800 bg-neutral-900 px-2 py-0.5 text-neutral-300">
              {information} Info
            </span>
          </div>
        </div>
      </div>

      {audit.status !== 'completed' || !report ? (
        <div className="border-b border-neutral-800 px-6 py-6">
          <p className="text-sm font-medium text-white">Audit status: {audit.status}</p>
          <p className="mt-1 text-xs text-neutral-400">
            {audit.error || 'A completed SEO report is not available for this audit.'}
          </p>
        </div>
      ) : (
        <>
          {/* Score + Metrics */}
          <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 lg:grid-cols-[240px_1fr] lg:divide-x lg:divide-y-0">
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <ScoreRing score={score?.overall} size={120} />
              <p className="mt-2.5 text-xs font-medium text-white">
                {score?.grade || 'SEO score'}
              </p>
            </div>

            <div className="flex flex-col justify-between divide-y divide-neutral-800">
              <div className="grid grid-cols-2 divide-x divide-y divide-neutral-800 sm:grid-cols-4 sm:divide-y-0">
                <div className="px-5 py-4">
                  <p className="text-xs text-neutral-500">Findings</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">{findings.length}</p>
                </div>
                <div className="px-5 py-4">
                  <p className="text-xs text-neutral-500">Images</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">{images.total ?? 0}</p>
                </div>
                <div className="px-5 py-4">
                  <p className="text-xs text-neutral-500">Internal links</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">{links.internal ?? 0}</p>
                </div>
                <div className="px-5 py-4">
                  <p className="text-xs text-neutral-500">JSON-LD</p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-white">{structuredData.jsonLdScripts ?? 0}</p>
                </div>
              </div>

              <div className="grid gap-px bg-neutral-800 sm:grid-cols-3">
                {[
                  'Metadata',
                  'Content',
                  'Indexability',
                  'Technical',
                  'Accessibility',
                  'Enhancements',
                ].map((category) => (
                  <CategoryScoreCard
                    key={category}
                    name={category}
                    data={categoryScores[category]}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Page overview & Open Graph */}
          <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="p-6">
              <h2 className="mb-4 text-xs font-medium text-neutral-300">Page overview</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] text-neutral-500">Page title</p>
                  <p className="mt-1 break-words text-xs text-neutral-200">{page.title || 'Missing'}</p>
                  <p className="mt-0.5 text-[11px] text-neutral-600">{page.titleLength ?? 0} chars</p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500">Meta description</p>
                  <p className="mt-1 break-words text-xs text-neutral-200">{page.description || 'Missing'}</p>
                  <p className="mt-0.5 text-[11px] text-neutral-600">{page.descriptionLength ?? 0} chars</p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500">Language</p>
                  <p className="mt-1 text-xs text-neutral-200">{page.language || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500">Viewport</p>
                  <p className="mt-1 text-xs text-neutral-200">{page.viewport || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500">Canonical URL</p>
                  <p className="mt-1 break-all font-mono text-xs text-neutral-200">
                    {indexability.canonicalUrl || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500">Indexability</p>
                  <p className={`mt-1 text-xs font-medium ${indexability.noindex ? 'text-red-400' : 'text-emerald-400'}`}>
                    {indexability.noindex ? 'Noindex detected' : 'No noindex detected'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h2 className="mb-4 text-xs font-medium text-neutral-300">Open Graph metadata</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] text-neutral-500">OG title</p>
                  <p className="mt-1 break-words text-xs text-neutral-200">{openGraph.title || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500">OG description</p>
                  <p className="mt-1 break-words text-xs text-neutral-200">{openGraph.description || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500">OG URL</p>
                  <p className="mt-1 break-all font-mono text-xs text-neutral-200">{openGraph.url || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-neutral-500">OG type</p>
                  <p className="mt-1 text-xs text-neutral-200">{openGraph.type || 'Not specified'}</p>
                </div>
              </div>

              {openGraph.image && (
                <div className="mt-4">
                  <p className="mb-2 text-[11px] text-neutral-500">OG image</p>
                  <a
                    href={openGraph.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block max-w-full overflow-hidden rounded border border-neutral-800"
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
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Structured Data & Headings */}
          <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="p-6">
              <h2 className="mb-4 text-xs font-medium text-neutral-300">Structured data &amp; assets</h2>
              <div className="grid grid-cols-3 gap-px overflow-hidden rounded border border-neutral-800 bg-neutral-800">
                <div className="bg-[#0a0a0a] p-3">
                  <p className="text-[11px] text-neutral-500">JSON-LD</p>
                  <p className="mt-1 font-mono text-base font-semibold text-white">
                    {structuredData.jsonLdScripts ?? 0}
                  </p>
                </div>
                <div className="bg-[#0a0a0a] p-3">
                  <p className="text-[11px] text-neutral-500">Valid</p>
                  <p className="mt-1 font-mono text-base font-semibold text-emerald-400">
                    {structuredData.validJsonLdScripts ?? 0}
                  </p>
                </div>
                <div className="bg-[#0a0a0a] p-3">
                  <p className="text-[11px] text-neutral-500">Invalid</p>
                  <p className="mt-1 font-mono text-base font-semibold text-red-400">
                    {structuredData.invalidJsonLdScripts ?? 0}
                  </p>
                </div>
              </div>

              {structuredData.types?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {structuredData.types.map((type) => (
                    <span
                      key={type}
                      className="rounded border border-neutral-800 bg-neutral-900 px-2 py-0.5 text-[11px] text-neutral-300"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-neutral-800 pt-4 text-xs">
                <div>
                  <p className="font-medium text-neutral-300">Images</p>
                  <p className="mt-1 text-neutral-400">{images.total ?? 0} total</p>
                  <p className="text-neutral-400">{images.missingAlt ?? 0} missing alt</p>
                  <p className="text-neutral-500">{images.emptyAlt ?? 0} empty alt</p>
                </div>
                <div>
                  <p className="font-medium text-neutral-300">Links</p>
                  <p className="mt-1 text-neutral-400">{links.total ?? 0} total</p>
                  <p className="text-neutral-400">{links.internal ?? 0} internal</p>
                  <p className="text-neutral-500">{links.external ?? 0} external</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h2 className="mb-4 text-xs font-medium text-neutral-300">Content headings</h2>
              <div className="divide-y divide-neutral-800/70">
                {Object.entries(headings).map(([level, values]) => (
                  <div key={level} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                    <span className="rounded border border-neutral-800 bg-neutral-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-neutral-300">
                      {level}
                    </span>

                    <div className="flex-1 text-right">
                      {values.length > 0 ? (
                        values.slice(0, 5).map((heading, index) => (
                          <p
                            key={`${level}-${index}`}
                            className="mb-1 break-words text-xs text-neutral-300 last:mb-0"
                          >
                            {heading}
                          </p>
                        ))
                      ) : (
                        <span className="text-xs text-neutral-600">None</span>
                      )}

                      {values.length > 5 && (
                        <p className="text-[11px] text-neutral-500">+{values.length - 5} more</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Resource validation */}
          {resourceChecks ? (
            <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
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
            <div className="border-b border-neutral-800 px-6 py-4 text-xs text-neutral-400">
              Resource validation unavailable for this report. Run a new audit to check links and images.
            </div>
          )}

          {/* Findings */}
          <div className="border-b border-neutral-800">
            <div className="border-b border-neutral-800 px-6 py-3">
              <h2 className="text-xs font-medium text-neutral-300">
                SEO findings ({findings.length})
              </h2>
            </div>

            {findings.length > 0 ? (
              <div className="divide-y divide-neutral-800/80">
                {findings.map((finding, index) => (
                  <FindingRow key={finding.id || index} finding={finding} />
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 px-6 py-8 text-xs text-neutral-400">
                <CheckCircle2 className="text-emerald-500" size={16} />
                <span>No SEO issues detected.</span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
