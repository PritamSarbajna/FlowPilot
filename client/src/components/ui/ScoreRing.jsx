import { motion } from 'motion/react';
import { EASE_OUT, SPRING_BOUNCY } from '../../utils/motion';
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
    ? 'rgba(255,255,255,0.08)'
    : value >= 75
      ? '#4d8dff'
      : value >= 50
        ? '#ffc06a'
        : '#f43f5e';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.78, rotate: -14 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={SPRING_BOUNCY}
      whileHover={{ scale: 1.05 }}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <motion.div
        animate={{ opacity: [0.3, 0.65, 0.3], scale: [0.96, 1.04, 0.96] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-1 rounded-full blur-lg"
        style={{ background: valid ? `${strokeColor}28` : 'transparent' }}
      />

      <svg className="relative h-full w-full -rotate-90" viewBox="0 0 120 120">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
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
          transition={{ duration: 1.1, ease: EASE_OUT }}
          style={valid ? { filter: `drop-shadow(0 0 8px ${strokeColor}80)` } : undefined}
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
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-[11px] text-[#8b93a3]"
          >
            / 100
          </motion.span>
        )}
      </div>
    </motion.div>
  );
}
