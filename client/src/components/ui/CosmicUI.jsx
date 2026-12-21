import { motion } from 'motion/react';
import { trackPointer } from '../../utils/spotlight';

export function SpotCard({
  children,
  className = '',
  delay = 0,
  hoverLift = true,
  ...props
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hoverLift ? { y: -4 } : undefined}
      onMouseMove={trackPointer}
      className={`spot cosmic-card rounded-2xl ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function PageHeader({ eyebrow, title, description, action, dotColor = 'bg-[#4d8dff]' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mb-9 flex flex-col justify-between gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-end"
    >
      <div>
        <div className="mb-3 flex items-center gap-2.5">
          <span className={`h-2 w-2 animate-pulse rounded-full ${dotColor} shadow-[0_0_12px_currentColor]`} />
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7fabff]">
            {eyebrow}
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
          {title}
        </h1>

        {description && (
          <p className="mt-2.5 max-w-2xl text-sm leading-6 text-[#8b93a3]">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
}

export function OrbitalSpinner() {
  return (
    <div className="relative flex h-12 w-12 items-center justify-center">
      <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#4d8dff] border-r-[#ffc06a]" />
      <div className="h-6 w-6 animate-pulse rounded-full bg-[#2f7bff]/20 shadow-[0_0_18px_rgba(47,123,255,0.5)]" />
    </div>
  );
}
