import { useEffect, useState } from 'react'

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
    <div className="loading" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      {/* key forces a re-mount so the fade-in animation replays on each new message */}
      <p className="loading-message" key={step}>{STEPS[step]}</p>
      <div className="progress" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <p className="muted small">
        {seconds}s · this usually takes 15–20 seconds
      </p>
      <button type="button" className="btn btn-ghost" onClick={onCancel}>
        Cancel
      </button>
    </div>
  )
}
