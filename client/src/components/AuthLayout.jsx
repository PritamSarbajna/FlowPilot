import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Activity, ArrowLeft, Globe, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { trackPointer } from '../utils/spotlight';
import { EASE_OUT, SPRING_BOUNCY, SPRING_SNAPPY } from '../utils/motion';

const TELEMETRY_PILLS = [
  {
    icon: Globe,
    label: '6-Category SEO Engine',
    detail: 'Metadata, Content, Indexability, Technical, Accessibility, Enhancements',
    accent: 'text-[#7fabff]',
  },
  {
    icon: Zap,
    label: 'HTTP Resource Diagnostics',
    detail: 'Verifies page links, image status codes & structured JSON-LD',
    accent: 'text-[#ffc06a]',
  },
  {
    icon: Sparkles,
    label: 'AI-Powered Suggestions',
    detail: 'Prioritized action steps generated from your saved reports',
    accent: 'text-emerald-300',
  },
];

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="auth-page relative min-h-screen overflow-hidden px-5 py-10 sm:px-8 sm:py-14">
      <div className="cosmic-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_50%_35%,black_25%,transparent_80%)]" />
      <motion.div
        animate={{ x: [0, 40, 0], y: [0, -28, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="ambient ambient-one"
      />
      <motion.div
        animate={{ x: [0, -36, 0], y: [0, 26, 0], scale: [1.05, 0.92, 1.05] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="ambient ambient-two"
      />
      <motion.div
        animate={{ x: [0, -28, 0], y: [0, -24, 0], scale: [0.95, 1.12, 0.95] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="ambient ambient-three"
      />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="mb-8 flex items-center justify-between"
        >
          <Link to="/" className="group flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white">
            <motion.span
              whileHover={{ scale: 1.1, rotate: 8 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_BOUNCY}
              className="rim flex h-10 w-10 items-center justify-center rounded-xl"
            >
              <Activity size={20} className="text-[#4d8dff]" />
            </motion.span>
            <span>FlowPilot</span>
          </Link>

          <motion.div whileHover={{ x: -3 }} whileTap={{ scale: 0.96 }}>
            <Link
              to="/"
              className="group inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/50 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
            >
              <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
              Back to home
            </Link>
          </motion.div>
        </motion.div>

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_460px] lg:gap-14">
          {/* Cosmic showcase side */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="hidden lg:block"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.08, ...SPRING_SNAPPY }}
              className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5"
            >
              <motion.span
                animate={{ scale: [1, 1.45, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="h-2 w-2 rounded-full bg-[#ffc06a] shadow-[0_0_10px_#ffc06a]"
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7fabff]">
                FlowPilot Workspace
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14, duration: 0.6, ease: EASE_OUT }}
              className="max-w-lg text-5xl font-medium leading-[1.06] tracking-[-0.04em] text-white"
            >
              Intelligence for your{' '}
              <span className="bg-gradient-to-r from-[#ffc06a] via-white to-[#4d8dff] bg-clip-text text-transparent">
                website growth.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.55, ease: EASE_OUT }}
              className="mt-4 max-w-md text-sm leading-6 text-[#8b93a3]"
            >
              Monitor websites on a schedule, inspect six technical SEO categories,
              and catch broken resources before search traffic drops.
            </motion.p>

            <div className="mt-9 space-y-3.5">
              {TELEMETRY_PILLS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -24, y: 14 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ delay: 0.26 + idx * 0.11, duration: 0.52, ease: EASE_OUT }}
                    whileHover={{ x: 8, y: -2 }}
                    onMouseMove={trackPointer}
                    className="spot cosmic-card trace-line flex items-start gap-4 rounded-2xl p-4"
                  >
                    <motion.div
                      whileHover={{ scale: 1.12, rotate: -6 }}
                      transition={SPRING_SNAPPY}
                      className={`rim flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                    >
                      <Icon size={18} />
                    </motion.div>
                    <div>
                      <p className="text-sm font-medium text-white">{item.label}</p>
                      <p className="mt-1 text-xs leading-5 text-[#8b93a3]">{item.detail}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Auth card */}
          <motion.div
            initial={{ opacity: 0, y: 34, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="auth-card trace-line rounded-3xl p-7 sm:p-9">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.42, ease: EASE_OUT }}
                className="mb-7"
              >
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  {title}
                </h2>
                <p className="mt-2 text-sm text-[#8b93a3]">
                  {subtitle}
                </p>
              </motion.div>

              {children}

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.4 }}
                className="mt-7 flex items-center justify-center gap-2 border-t border-white/[0.06] pt-5 text-xs text-slate-500"
              >
                <ShieldCheck size={14} className="text-[#4d8dff]" />
                Secure, encrypted authentication
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
