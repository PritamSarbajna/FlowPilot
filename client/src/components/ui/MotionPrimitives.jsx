import { useEffect } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { EASE_OUT } from '../../utils/motion';

function NumericReadout({ value, prefix, suffix, formatLocale, className }) {
  const count = useMotionValue(0);
  const formatted = useTransform(count, (latest) => {
    const rounded = Math.round(latest);
    const body = formatLocale ? rounded.toLocaleString('en-IN') : String(rounded);
    return `${prefix}${body}${suffix}`;
  });

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 1.05,
      ease: EASE_OUT,
    });

    return () => controls.stop();
  }, [count, value]);

  return (
    <motion.span className={`tabular-nums ${className}`}>
      {formatted}
    </motion.span>
  );
}

export function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  formatLocale = false,
  className = '',
}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return <span className={`tabular-nums ${className}`}>—</span>;
  }

  return (
    <NumericReadout
      value={value}
      prefix={prefix}
      suffix={suffix}
      formatLocale={formatLocale}
      className={className}
    />
  );
}

export function ScrollProgressBar({
  className = 'pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px]',
  barClassName = 'h-full origin-left bg-gradient-to-r from-[#ffc06a] via-white to-[#2f7bff] shadow-[0_0_12px_rgba(47,123,255,0.65)]',
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div aria-hidden="true" className={className}>
      <motion.div className={barClassName} style={{ scaleX }} />
    </div>
  );
}

export function RevealContainer({
  children,
  className = '',
  delay = 0,
  stagger = 0.07,
  amount = 'some',
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: delay,
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className = '', y = 24 }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.52, ease: EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
