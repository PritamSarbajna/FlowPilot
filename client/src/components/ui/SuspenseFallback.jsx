import { motion } from 'motion/react';
import { EASE_OUT } from '../../utils/motion';

export function PageFallback() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-screen items-center justify-center bg-[#0a0a0a]"
    >
      <div className="flex items-center gap-2.5 text-xs text-neutral-500">
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          className="h-4 w-4 rounded-full border-2 border-neutral-800 border-t-neutral-300"
        />
        <motion.span
          animate={{ opacity: [0.45, 1, 0.45] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          Loading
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
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
        <div className="space-y-2">
          <motion.div
            animate={{ opacity: [0.4, 0.85, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-5 w-32 rounded bg-neutral-800"
          />
          <motion.div
            animate={{ opacity: [0.35, 0.75, 0.35] }}
            transition={{ duration: 1.4, delay: 0.1, repeat: Infinity, ease: 'easeInOut' }}
            className="h-3 w-56 rounded bg-neutral-900"
          />
        </div>
        <motion.div
          animate={{ opacity: [0.4, 0.85, 0.4] }}
          transition={{ duration: 1.4, delay: 0.15, repeat: Infinity, ease: 'easeInOut' }}
          className="h-8 w-24 rounded bg-neutral-800"
        />
      </div>

      <div className="grid divide-y divide-neutral-800 border-b border-neutral-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[1, 2, 3].map((item) => (
          <div key={item} className="space-y-2 px-6 py-5">
            <motion.div
              animate={{ opacity: [0.35, 0.8, 0.35] }}
              transition={{ duration: 1.4, delay: item * 0.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-3 w-20 rounded bg-neutral-900"
            />
            <motion.div
              animate={{ opacity: [0.45, 0.9, 0.45] }}
              transition={{ duration: 1.4, delay: item * 0.12, repeat: Infinity, ease: 'easeInOut' }}
              className="h-6 w-14 rounded bg-neutral-800"
            />
          </div>
        ))}
      </div>

      <div className="divide-y divide-neutral-800 border-b border-neutral-800">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="flex items-center justify-between px-6 py-4">
            <motion.div
              animate={{ opacity: [0.35, 0.8, 0.35] }}
              transition={{ duration: 1.4, delay: row * 0.08, repeat: Infinity, ease: 'easeInOut' }}
              className="h-4 w-44 rounded bg-neutral-900"
            />
            <motion.div
              animate={{ opacity: [0.35, 0.8, 0.35] }}
              transition={{ duration: 1.4, delay: row * 0.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-4 w-20 rounded bg-neutral-900"
            />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
