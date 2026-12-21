import { motion } from 'motion/react';
import { EASE_OUT } from '../../utils/motion';
import { AnimatedNumber } from './MotionPrimitives';

export function ScoreRing({ score, size = 120, strokeWidth = 7, showOutOf = true }) {
  const valid = typeof score === 'number' && Number.isFinite(score);
  const value = valid ? Math.max(0, Math.min(100, score)) : 0;
  const center = 60;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = valid
    ? circumference - (value / 100) * circumference
    : circumference;

  const strokeColor = !valid
    ? '#262626'
    : value >= 75
      ? '#fafafa'
      : value >= 50
        ? '#a3a3a3'
        : '#ef4444';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      whileHover={{ scale: 1.03 }}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#262626"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.85, ease: EASE_OUT }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`font-semibold tabular-nums text-white ${
            size >= 110 ? 'text-2xl' : 'text-xs'
          }`}
        >
          {valid ? <AnimatedNumber value={value} /> : '—'}
        </span>
        {showOutOf && size >= 110 && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-[11px] text-neutral-500"
          >
            / 100
          </motion.span>
        )}
      </div>
    </motion.div>
  );
}
