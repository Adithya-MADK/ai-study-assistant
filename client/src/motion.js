// Shared framer-motion variants so animations feel consistent.
// All durations stay in the 150–400 ms range.

export const EASE_OUT = [0.22, 1, 0.36, 1]

/** Parent that reveals its children one after another. */
export const stagger = (step = 0.07, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren: delay } },
})

/** Fade in while sliding up a little. */
export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
}

/** Whole-screen swap (upload ↔ results). */
export const screen = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT, when: 'beforeChildren', staggerChildren: 0.07 } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18 } },
}
