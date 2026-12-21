import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  Info,
  Link2,
  Sparkles,
} from 'lucide-react';
import { trackPointer } from '../../utils/spotlight';
import { EASE_OUT, SPRING_BOUNCY, SPRING_SNAPPY } from '../../utils/motion';
import { AnimatedNumber } from '../ui/MotionPrimitives';

const PREVIEW_CATEGORIES = [
  { name: 'Metadata', score: 95 },
  { name: 'Content', score: 90 },
  { name: 'Indexability', score: 100 },
  { name: 'Technical', score: 88 },
  { name: 'Accessibility', score: 92 },
  { name: 'Enhancements', score: 86 },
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
  if (score >= 90) return 'from-[#4d8dff] to-emerald-400';
  if (score >= 75) return 'from-[#2f7bff] to-[#7fabff]';
  return 'from-[#ff8a1f] to-[#ffc06a]';
}

function getTextColor(score) {
  if (score >= 90) return 'text-emerald-300';
  if (score >= 75) return 'text-[#7fabff]';
  return 'text-[#ffc06a]';
}

export default function AuditPreviewWidget() {
  const [activeTab, setActiveTab] = useState('scorecard');

  return (
    <motion.div
      initial={{ opacity: 0, y: 34, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.18, ease: EASE_OUT }}
      className="relative"
    >
      <div className="trace-line relative overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-[#0d1017]/95 to-[#06070a]/95 shadow-2xl shadow-black/70 backdrop-blur-xl">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 18, scale: 1.1 }}
              transition={SPRING_SNAPPY}
              className="rim flex h-9 w-9 items-center justify-center rounded-xl text-[#7fabff]"
            >
              <Globe size={18} />
            </motion.div>

            <div>
              <p className="text-sm font-semibold text-white">
                acme-commerce.dev
              </p>
              <p className="text-[11px] text-[#8b93a3]">
                Sample SEO report · HTTPS verified
              </p>
            </div>
          </div>

          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.45, ...SPRING_BOUNCY }}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-300"
          >
            <motion.span
              animate={{ scale: [1, 1.5, 1], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="h-1.5 w-1.5 rounded-full bg-emerald-400"
            />
            Excellent
          </motion.span>
        </div>

        {/* Interactive mode tabs */}
        <div className="border-b border-white/[0.06] px-5 py-3">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-black/50 p-1">
            {PREVIEW_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                    active ? 'text-white' : 'text-[#8b93a3] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="preview-tab"
                      transition={SPRING_SNAPPY}
                      className="rim absolute inset-0 rounded-lg"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Tab content */}
        <div className="p-5 sm:p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'scorecard' && (
              <motion.div
                key="scorecard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="space-y-5"
              >
                <div
                  onMouseMove={trackPointer}
                  className="spot flex flex-col items-center gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:flex-row"
                >
                  <motion.div
                    initial={{ scale: 0.82, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1, ...SPRING_BOUNCY }}
                    className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 rounded-full"
                      style={{
                        background:
                          'conic-gradient(#4d8dff 0deg, #34d399 240deg, #ffc06a 331.2deg, rgba(255,255,255,0.06) 0deg)',
                      }}
                    />
                    <div className="relative z-10 flex h-[94px] w-[94px] flex-col items-center justify-center rounded-full bg-[#07090f]">
                      <span className="text-3xl font-bold text-white">
                        <AnimatedNumber value={92} />
                      </span>
                      <span className="text-[10px] text-[#8b93a3]">out of 100</span>
                    </div>
                  </motion.div>

                  <div className="flex-1 text-center sm:text-left">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7fabff]">
                      Overall SEO Score
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-300">
                      Strong indexability and structured metadata with a few quick wins
                      for snippet optimization.
                    </p>

                    <div className="mt-3 flex flex-wrap justify-center gap-2 text-[11px] sm:justify-start">
                      {[
                        { label: '0 Critical', cls: 'bg-rose-500/10 text-rose-300' },
                        { label: '2 Warnings', cls: 'bg-amber-400/10 text-[#ffc06a]' },
                        { label: '1 Info', cls: 'bg-[#2f7bff]/15 text-[#7fabff]' },
                      ].map((badge, idx) => (
                        <motion.span
                          key={badge.label}
                          initial={{ opacity: 0, scale: 0.88 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.25 + idx * 0.06, ...SPRING_SNAPPY }}
                          whileHover={{ y: -2, scale: 1.04 }}
                          className={`rounded-full px-2.5 py-1 ${badge.cls}`}
                        >
                          {badge.label}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {PREVIEW_CATEGORIES.map((category, index) => (
                    <motion.div
                      key={category.name}
                      onMouseMove={trackPointer}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.14 + index * 0.06, duration: 0.36, ease: EASE_OUT }}
                      whileHover={{ y: -4, borderColor: 'rgba(77,141,255,0.4)' }}
                      className="spot rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-300">
                          {category.name}
                        </span>
                        <span className={`text-sm font-bold ${getTextColor(category.score)}`}>
                          <AnimatedNumber value={category.score} />
                        </span>
                      </div>

                      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${category.score}%` }}
                          transition={{ duration: 0.9, delay: 0.18 + index * 0.07, ease: EASE_OUT }}
                          className={`h-full rounded-full bg-gradient-to-r ${getBarColor(category.score)}`}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'findings' && (
              <motion.div
                key="findings"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="space-y-3"
              >
                {PREVIEW_FINDINGS.map((item, idx) => {
                  const isWarning = item.severity === 'warning';
                  return (
                    <motion.div
                      key={item.title}
                      onMouseMove={trackPointer}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.08, duration: 0.35, ease: EASE_OUT }}
                      whileHover={{ x: 5, borderColor: 'rgba(77,141,255,0.35)' }}
                      className="spot rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`rounded-lg p-2 ${
                            isWarning
                              ? 'bg-amber-400/10 text-[#ffc06a]'
                              : 'bg-[#2f7bff]/15 text-[#7fabff]'
                          }`}
                        >
                          {isWarning ? <AlertTriangle size={16} /> : <Info size={16} />}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white">
                              {item.title}
                            </p>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7fabff]">
                              {item.category}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-5 text-[#8b93a3]">
                            {item.recommendation}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}

            {activeTab === 'resources' && (
              <motion.div
                key="resources"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Links OK', value: 24, cls: 'text-emerald-300' },
                    { label: 'Broken links', value: 0, cls: 'text-rose-300' },
                    { label: 'Images OK', value: 18, cls: 'text-emerald-300' },
                    { label: 'JSON-LD', value: 2, cls: 'text-[#ffc06a]' },
                  ].map((stat, idx) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06, duration: 0.32, ease: EASE_OUT }}
                      whileHover={{ y: -3 }}
                      className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
                    >
                      <p className="text-[11px] text-[#8b93a3]">{stat.label}</p>
                      <p className={`mt-1 text-xl font-bold ${stat.cls}`}>
                        <AnimatedNumber value={stat.value} />
                      </p>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.35, ease: EASE_OUT }}
                  className="rounded-xl border border-[#2f7bff]/30 bg-gradient-to-r from-[#ff8a1f]/[0.06] via-[#0d1017] to-[#2f7bff]/[0.1] p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#ffc06a]">
                    <Sparkles size={14} />
                    AI insight summary
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-300">
                    Prioritize adding explicit image dimensions and refining your
                    primary meta description before publishing new landing pages.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-xs"
                >
                  <span className="flex items-center gap-2 text-slate-300">
                    <Link2 size={14} className="text-[#4d8dff]" />
                    Canonical &amp; robots directives validated
                  </span>
                  <CheckCircle2 size={15} className="text-emerald-300" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
