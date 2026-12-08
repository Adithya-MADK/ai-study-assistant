import { useEffect, useState } from 'react'
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion'
import QuestionCard from './QuestionCard.jsx'
import Confetti from './Confetti.jsx'
import { ArrowLeftIcon, ArrowRightIcon, BookIcon, RefreshIcon, SparkleIcon } from './Icons.jsx'

// Questions slide in from the direction you're moving
const slide = {
  enter: (dir) => ({ opacity: 0, x: dir * 32 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: (dir) => ({ opacity: 0, x: dir * -32, transition: { duration: 0.15 } }),
}

/** Number that counts up from 0 (shown instantly with reduced motion). */
function CountUp({ value }) {
  const reduceMotion = useReducedMotion()
  const [display, setDisplay] = useState(reduceMotion ? value : 0)

  useEffect(() => {
    if (reduceMotion) return
    const controls = animate(0, value, { duration: 0.6, ease: 'easeOut', onUpdate: (v) => setDisplay(Math.round(v)) })
    return () => controls.stop()
  }, [value, reduceMotion])

  return reduceMotion ? value : display
}

/** Quiz flow: one question at a time, then a final score screen. */
export default function Quiz({ questions }) {
  // answers[i] = index the user picked for question i (null = unanswered)
  const [answers, setAnswers] = useState(() => questions.map(() => null))
  const [current, setCurrent] = useState(0)
  const [finished, setFinished] = useState(false)
  const [direction, setDirection] = useState(1) // 1 = forward, -1 = back (animation only)

  const score = answers.filter((a, i) => a === questions[i].answerIndex).length
  const isLast = current === questions.length - 1
  const answeredCount = answers.filter((a) => a !== null).length

  function selectAnswer(optionIndex) {
    setAnswers((prev) => prev.map((a, i) => (i === current ? optionIndex : a)))
  }

  function go(step) {
    setDirection(step)
    setCurrent((c) => c + step)
  }

  function restart() {
    setAnswers(questions.map(() => null))
    setCurrent(0)
    setDirection(1)
    setFinished(false)
  }

  if (finished) {
    const percent = Math.round((score / questions.length) * 100)
    const great = percent >= 80
    const message =
      great ? 'Excellent — you know this material!' :
      percent >= 50 ? 'Good effort — review the notes and try again.' :
      'Keep going — read the short notes, then retry.'
    return (
      <motion.div
        className="score"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {great && <Confetti />}
        <motion.span
          className="score-badge"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.1 }}
        >
          {great ? <SparkleIcon size={34} /> : <BookIcon size={34} />}
        </motion.span>
        <p className="visually-hidden">You scored {score} out of {questions.length}.</p>
        <p className="score-number" aria-hidden="true">
          <CountUp value={score} />/{questions.length}
        </p>
        <p className="score-percent">{percent}%</p>
        <p className="score-message">{message}</p>
        <button type="button" className="btn btn-primary" onClick={restart}>
          <RefreshIcon size={18} /> Retry quiz
        </button>
      </motion.div>
    )
  }

  return (
    <section>
      <div className="quiz-top">
        <div className="quiz-progress" aria-hidden="true">
          {questions.map((q, i) => (
            <motion.span
              key={i}
              className={`dot${i === current ? ' current' : ''}${
                answers[i] === null ? '' : answers[i] === q.answerIndex ? ' right' : ' wrong'
              }`}
              animate={{ scale: answers[i] === null ? 1 : [1, 1.4, 1] }}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>
        <span className="muted small">{answeredCount}/{questions.length} answered</span>
      </div>

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div key={current} custom={direction} variants={slide} initial="enter" animate="center" exit="exit">
          <QuestionCard
            question={questions[current]}
            number={current + 1}
            total={questions.length}
            selected={answers[current]}
            onSelect={selectAnswer}
          />
        </motion.div>
      </AnimatePresence>

      <div className="quiz-nav">
        <button type="button" className="btn btn-ghost" disabled={current === 0} onClick={() => go(-1)}>
          <ArrowLeftIcon size={18} /> Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={answers[current] === null}
          onClick={() => (isLast ? setFinished(true) : go(1))}
        >
          {isLast ? 'See score' : 'Next'} <ArrowRightIcon size={18} />
        </button>
      </div>
    </section>
  )
}
