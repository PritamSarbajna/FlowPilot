import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Activity, ArrowLeft, Globe, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { trackPointer } from '../utils/spotlight';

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
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl flex-col justify-center">
        <div className="mb-8 flex items-center justify-between">
          <Link to="/" className="group flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white">
            <span className="rim flex h-10 w-10 items-center justify-center rounded-xl transition group-hover:scale-105">
              <Activity size={20} className="text-[#4d8dff]" />
            </span>
            <span>FlowPilot</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/50 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={14} />
            Back to home
          </Link>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_460px] lg:gap-14">
          {/* Cosmic showcase side */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block"
          >
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ffc06a] shadow-[0_0_10px_#ffc06a]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7fabff]">
                FlowPilot Workspace
              </span>
            </div>

            <h1 className="max-w-lg text-5xl font-medium leading-[1.06] tracking-[-0.04em] text-white">
              Intelligence for your{' '}
              <span className="bg-gradient-to-r from-[#ffc06a] via-white to-[#4d8dff] bg-clip-text text-transparent">
                website growth.
              </span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-[#8b93a3]">
              Monitor websites on a schedule, inspect six technical SEO categories,
              and catch broken resources before search traffic drops.
            </p>

            <div className="mt-9 space-y-3.5">
              {TELEMETRY_PILLS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + idx * 0.1, duration: 0.5 }}
                    onMouseMove={trackPointer}
                    className="spot cosmic-card trace-line flex items-start gap-4 rounded-2xl p-4"
                  >
                    <div className={`rim flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.accent}`}>
                      <Icon size={18} />
                    </div>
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
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="auth-card trace-line rounded-3xl p-7 sm:p-9">
              <div className="mb-7">
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  {title}
                </h2>
                <p className="mt-2 text-sm text-[#8b93a3]">
                  {subtitle}
                </p>
              </div>

              {children}

              <div className="mt-7 flex items-center justify-center gap-2 border-t border-white/[0.06] pt-5 text-xs text-slate-500">
                <ShieldCheck size={14} className="text-[#4d8dff]" />
                Secure, encrypted authentication
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
