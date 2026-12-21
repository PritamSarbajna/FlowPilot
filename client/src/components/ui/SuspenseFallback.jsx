import { motion } from 'motion/react';
import { EASE_OUT } from '../../utils/motion';

export function PageFallback() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-screen items-center justify-center bg-black"
    >
      <div className="flex items-center gap-3 text-xs text-[#8b93a3]">
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
          className="h-4 w-4 rounded-full border-2 border-white/15 border-t-[#4d8dff] border-r-[#ffc06a]"
        />
        <motion.span
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          Loading FlowPilot...
        </motion.span>
      </div>
    </motion.div>
  );
}

export function WorkspaceSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
      className="space-y-4 p-4 sm:p-6"
    >
      <div className="ws-card flex items-center justify-between rounded-xl px-5 py-4">
        <div className="space-y-2">
          <motion.div
            animate={{ opacity: [0.35, 0.85, 0.35] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-5 w-36 rounded bg-white/10"
          />
          <motion.div
            animate={{ opacity: [0.25, 0.65, 0.25] }}
            transition={{ duration: 1.4, delay: 0.1, repeat: Infinity, ease: 'easeInOut' }}
            className="h-3 w-56 rounded bg-white/[0.06]"
          />
        </div>
        <motion.div
          animate={{ opacity: [0.35, 0.85, 0.35] }}
          transition={{ duration: 1.4, delay: 0.15, repeat: Infinity, ease: 'easeInOut' }}
          className="h-8 w-24 rounded-lg bg-[#2f7bff]/20"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="ws-card space-y-2.5 rounded-xl px-5 py-5">
            <motion.div
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 1.4, delay: item * 0.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-3 w-20 rounded bg-white/[0.06]"
            />
            <motion.div
              animate={{ opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 1.4, delay: item * 0.14, repeat: Infinity, ease: 'easeInOut' }}
              className="h-6 w-16 rounded bg-white/10"
            />
          </div>
        ))}
      </div>

      <div className="ws-card divide-y divide-white/[0.06] rounded-xl">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="flex items-center justify-between px-5 py-4">
            <motion.div
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 1.4, delay: row * 0.08, repeat: Infinity, ease: 'easeInOut' }}
              className="h-4 w-44 rounded bg-white/[0.07]"
            />
            <motion.div
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 1.4, delay: row * 0.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-4 w-20 rounded bg-white/[0.06]"
            />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
