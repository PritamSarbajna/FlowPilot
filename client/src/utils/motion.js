export const EASE_OUT = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

export const SPRING_SMOOTH = {
  type: 'spring',
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

export const SPRING_BOUNCY = {
  type: 'spring',
  stiffness: 360,
  damping: 22,
};

export const ROW_VARIANTS = {
  hidden: { opacity: 0, x: -10 },
  visible: (index = 0) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: Math.min(index * 0.035, 0.35),
      duration: 0.28,
      ease: EASE_OUT,
    },
  }),
};

export const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(index * 0.05, 0.4),
      duration: 0.34,
      ease: EASE_OUT,
    },
  }),
};
