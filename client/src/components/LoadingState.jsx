import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LightbulbIcon } from './Icons.jsx'

// Generation takes ~15–20 s, so we show what is (roughly) happening.
// The messages are time-based, not real server progress: the last one
// stays on screen until the response arrives.
const STEPS = [
  'Reading your PDF…',
  'Finding the key ideas…',
  'Writing short notes…',
  'Creating quiz questions…',
  'Checking the answers…',
  'Almost there…',
]
const STEP_INTERVAL_MS = 3500

/** An open book whose right-hand page keeps flipping, with a pulsing lightbulb above. */
function StudyAnimation() {
  return (
    <div className="loading-art" aria-hidden="true">
      <motion.span
        className="loading-bulb"
        animate={{ scale: [1, 1.15, 1], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <LightbulbIcon size={32} strokeWidth={2} />
      </motion.span>
      <div className="loading-book">
        <span className="book-cover" />
        <span className="book-page left" />
        <span className="book-page right" />
        <motion.span
          className="book-page flip"
          animate={{ rotateY: [0, -180] }}
          transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.35, ease: [0.45, 0, 0.55, 1] }}
        />
      </div>
    </div>
  )
}

export default function LoadingState({ onCancel }) {
  const [step, setStep] = useState(0)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const stepTimer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), STEP_INTERVAL_MS)
    const clock = setInterval(() => setSeconds((s) => s + 1), 1000)
    // Cleanup: stop the timers when the component unmounts (request finished).
    return () => {
      clearInterval(stepTimer)
      clearInterval(clock)
    }
  }, [])

  // Progress bar fills with the steps but never reaches 100% on its own.
  const progress = Math.round(((step + 1) / (STEPS.length + 1)) * 100)

  return (
    <motion.div
      className="loading"
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.3 }}
    >
      <StudyAnimation />

      {/* Messages cross-fade: the old one slides up and out, the new one slides in */}
      <div className="loading-message-slot">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={step}
            className="loading-message"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {STEPS[step]}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="progress" aria-hidden="true">
        <motion.div
          className="progress-bar"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ type: 'spring', stiffness: 60, damping: 18 }}
        />
      </div>
      <p className="muted small">
        {seconds}s · this usually takes 15–20 seconds
      </p>
      <button type="button" className="btn btn-ghost" onClick={onCancel}>
        Cancel
      </button>
    </motion.div>
  )
}
