import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  Info,
  Link2,
  Sparkles,
} from 'lucide-react';

const PREVIEW_CATEGORIES = [
  { name: 'Metadata', score: 95, findings: 1 },
  { name: 'Content', score: 90, findings: 1 },
  { name: 'Indexability', score: 100, findings: 0 },
  { name: 'Technical', score: 88, findings: 1 },
  { name: 'Accessibility', score: 92, findings: 1 },
  { name: 'Enhancements', score: 86, findings: 1 },
];

const PREVIEW_FINDINGS = [
  {
    title: 'Meta description slightly short',
    category: 'Metadata',
    severity: 'warning',
    recommendation:
      'Expand your meta description to 120–160 characters to improve search snippet clarity.',
  },
  {
    title: '2 images missing width & height attributes',
    category: 'Technical',
    severity: 'warning',
    recommendation:
      'Add explicit dimensions to hero and product images to prevent layout shift.',
  },
  {
    title: 'Open Graph & JSON-LD schema verified',
    category: 'Enhancements',
    severity: 'info',
    recommendation:
      'Organization and WebSite structured data parsed cleanly with zero errors.',
  },
];

const PREVIEW_TABS = [
  { id: 'scorecard', label: 'Scorecard' },
  { id: 'findings', label: 'Findings' },
  { id: 'resources', label: 'Resources' },
];

function getBarColor(score) {
  if (score >= 90) return 'bg-emerald-400';
  if (score >= 75) return 'bg-blue-400';
  return 'bg-amber-400';
}

function getTextColor(score) {
  if (score >= 90) return 'text-emerald-300';
  if (score >= 75) return 'text-blue-300';
  return 'text-amber-300';
}

export default function AuditPreviewWidget() {
  const [activeTab, setActiveTab] = useState('scorecard');

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <div className="pointer-events-none absolute -inset-4 rounded-[32px] bg-gradient-to-br from-violet-500/20 via-indigo-500/10 to-cyan-500/10 blur-2xl" />

      <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0e1220]/95 shadow-2xl shadow-black/50 backdrop-blur-xl">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
              <Globe size={18} />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                acme-commerce.dev
              </p>
              <p className="text-[11px] text-slate-500">
                Sample SEO report · HTTPS verified
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Excellent
          </span>
        </div>

        {/* Interactive mode tabs */}
        <div className="border-b border-white/[0.06] px-5 py-3">
          <div className="inline-flex rounded-xl border border-white/[0.07] bg-white/[0.03] p-1">
            {PREVIEW_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-violet-600 text-white shadow-sm shadow-violet-900/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab content */}
        <div className="p-5 sm:p-6">
          {activeTab === 'scorecard' && (
            <div className="space-y-5">
              <div className="flex flex-col items-center gap-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 sm:flex-row">
                <div
                  className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background:
                      'conic-gradient(#34d399 331.2deg, rgba(255,255,255,0.06) 0deg)',
                  }}
                >
                  <div className="absolute inset-[7px] flex flex-col items-center justify-center rounded-full bg-[#0e1220]">
                    <span className="text-3xl font-bold text-white">92</span>
                    <span className="text-[10px] text-slate-500">out of 100</span>
                  </div>
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                    Overall SEO Score
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">
                    Strong indexability and structured metadata with a few quick wins
                    for snippet optimization.
                  </p>

                  <div className="mt-3 flex flex-wrap justify-center gap-2 text-[11px] sm:justify-start">
                    <span className="rounded-full bg-red-400/10 px-2.5 py-1 text-red-300">
                      0 Critical
                    </span>
                    <span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-amber-300">
                      2 Warnings
                    </span>
                    <span className="rounded-full bg-blue-400/10 px-2.5 py-1 text-blue-300">
                      1 Info
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PREVIEW_CATEGORIES.map((category) => (
                  <div
                    key={category.name}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-300">
                        {category.name}
                      </span>
                      <span
                        className={`text-sm font-bold ${getTextColor(category.score)}`}
                      >
                        {category.score}
                      </span>
                    </div>

                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${getBarColor(category.score)}`}
                        style={{ width: `${category.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'findings' && (
            <div className="space-y-3">
              {PREVIEW_FINDINGS.map((item) => {
                const isWarning = item.severity === 'warning';
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`rounded-lg p-2 ${
                          isWarning
                            ? 'bg-amber-400/10 text-amber-300'
                            : 'bg-blue-400/10 text-blue-300'
                        }`}
                      >
                        {isWarning ? (
                          <AlertTriangle size={16} />
                        ) : (
                          <Info size={16} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-white">
                            {item.title}
                          </p>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                            {item.category}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-5 text-slate-400">
                          {item.recommendation}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-slate-500">Links OK</p>
                  <p className="mt-1 text-xl font-bold text-emerald-300">24</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-slate-500">Broken links</p>
                  <p className="mt-1 text-xl font-bold text-red-300">0</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-slate-500">Images OK</p>
                  <p className="mt-1 text-xl font-bold text-emerald-300">18</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[11px] text-slate-500">JSON-LD</p>
                  <p className="mt-1 text-xl font-bold text-violet-300">2</p>
                </div>
              </div>

              <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.07] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                  <Sparkles size={14} />
                  AI insight summary
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-300">
                  Prioritize adding explicit image dimensions and refining your
                  primary meta description before publishing new landing pages.
                </p>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs">
                <span className="flex items-center gap-2 text-slate-300">
                  <Link2 size={14} className="text-cyan-300" />
                  Canonical &amp; robots directives validated
                </span>
                <CheckCircle2 size={15} className="text-emerald-300" />
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
