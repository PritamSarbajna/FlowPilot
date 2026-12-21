import { motion } from 'motion/react';

export function OrbitalSpinner() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-3 text-xs text-[#8b93a3]"
    >
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
        className="h-4 w-4 rounded-full border-2 border-white/15 border-t-[#4d8dff] border-r-[#ffc06a]"
      />
      <motion.span
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        Verifying session...
      </motion.span>
    </motion.div>
  );
}
