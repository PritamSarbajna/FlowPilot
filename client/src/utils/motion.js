export const EASE_OUT = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 380,
  damping: 26,
  mass: 0.75,
};

export const SPRING_SMOOTH = {
  type: 'spring',
  stiffness: 240,
  damping: 24,
  mass: 0.9,
};

export const SPRING_BOUNCY = {
  type: 'spring',
  stiffness: 320,
  damping: 18,
};

export const ROW_VARIANTS = {
  hidden: { opacity: 0, x: -20 },
  visible: (index = 0) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: Math.min(index * 0.045, 0.45),
      duration: 0.42,
      ease: EASE_OUT,
    },
  }),
};

export const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 24, scale: 0.95 },
  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: Math.min(index * 0.07, 0.45),
      type: 'spring',
      stiffness: 280,
      damping: 24,
    },
  }),
};
