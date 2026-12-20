
import { motion } from 'motion/react';
import { Sparkles, Activity, ShieldCheck } from 'lucide-react';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="auth-page min-h-screen relative overflow-hidden flex items-center justify-center px-5 py-12">

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />

      <motion.div
        initial={{ opacity: 0, y: 25, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-9">
          <motion.div
            initial={{ rotate: -20, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 180 }}
            className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/30 mb-5"
          >
            <Activity size={28} className="text-white" />
          </motion.div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Flow<span className="text-violet-400">Pilot</span>
          </h1>

          <p className="text-slate-400 text-sm mt-2">
            Intelligence for your website.
          </p>
        </div>

        <div className="auth-card rounded-3xl p-7 sm:p-9">
          <div className="mb-7">
            <h2 className="text-2xl font-semibold text-white">
              {title}
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              {subtitle}
            </p>
          </div>

          {children}

          <div className="mt-7 flex justify-center items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={14} />
            Secure, encrypted authentication
          </div>
        </div>

        <div className="mt-7 flex justify-center gap-5 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Sparkles size={12} /> Built for growth
          </span>
          <span>•</span>
          <span>Powered by FlowPilot</span>
        </div>
      </motion.div>
    </div>
  );
}
