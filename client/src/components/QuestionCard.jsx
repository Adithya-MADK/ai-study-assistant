import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckIcon, XIcon } from './Icons.jsx'

const LETTERS = ['A', 'B', 'C', 'D']

/** A tick or cross that draws itself in. */
function DrawnMark({ correct }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {correct ? (
        <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.1 }} />
      ) : (
        <motion.path d="M6 6l12 12M18 6L6 18" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
      )}
    </svg>
  )
}

/**
 * One multiple-choice question.
 * selected === null → not answered yet; otherwise the options are locked
 * and we reveal which answer was correct plus the explanation.
 */
export default function QuestionCard({ question, number, total, selected, onSelect }) {
  const answered = selected !== null
  const isCorrect = selected === question.answerIndex
  // Only play the pop/shake right after answering, not when revisiting with "Back"
  const [justAnswered, setJustAnswered] = useState(false)

  function choose(i) {
    setJustAnswered(true)
    onSelect(i)
  }

  function optionClass(i) {
    if (!answered) return 'option'
    if (i === question.answerIndex) return 'option correct'
    if (i === selected) return 'option incorrect'
    return 'option dimmed'
  }

  function reaction(i) {
    if (!justAnswered) return undefined
    if (i === question.answerIndex) return { scale: [1, 1.04, 1], transition: { duration: 0.35 } } // green pop
    if (i === selected) return { x: [0, -9, 8, -6, 4, 0], transition: { duration: 0.35 } } // short shake
    return undefined
  }

  return (
    <div className="question-card">
      <p className="muted small">Question {number} of {total}</p>
      <h3 className="question">{question.question}</h3>

      <div className="options">
        {question.options.map((option, i) => {
          const showMark = answered && (i === question.answerIndex || i === selected)
          return (
            <motion.button
              key={i}
              type="button"
              className={optionClass(i)}
              disabled={answered}
              onClick={() => choose(i)}
              whileHover={answered ? undefined : { y: -2 }}
              whileTap={answered ? undefined : { scale: 0.98 }}
              animate={reaction(i)}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            >
              <span className="option-letter">{LETTERS[i]}</span>
              <span className="option-text">{option}</span>
              {showMark && (
                <span className="option-mark">
                  <DrawnMark correct={i === question.answerIndex} />
                </span>
              )}
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence initial={false}>
        {answered && (
          <motion.div
            className="feedback-wrap"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div className={`feedback ${isCorrect ? 'correct' : 'incorrect'}`} role="alert">
              <strong>
                {isCorrect ? <CheckIcon size={20} strokeWidth={2.6} /> : <XIcon size={20} strokeWidth={2.6} />}
                {isCorrect ? 'Correct!' : `Not quite — the answer is ${LETTERS[question.answerIndex]}.`}
              </strong>
              <p>{question.explanation}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
