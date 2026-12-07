import { useState } from 'react'
import QuestionCard from './QuestionCard.jsx'

/** Quiz flow: one question at a time, then a final score screen. */
export default function Quiz({ questions }) {
  // answers[i] = index the user picked for question i (null = unanswered)
  const [answers, setAnswers] = useState(() => questions.map(() => null))
  const [current, setCurrent] = useState(0)
  const [finished, setFinished] = useState(false)

  const score = answers.filter((a, i) => a === questions[i].answerIndex).length
  const isLast = current === questions.length - 1

  function selectAnswer(optionIndex) {
    setAnswers((prev) => prev.map((a, i) => (i === current ? optionIndex : a)))
  }

  function restart() {
    setAnswers(questions.map(() => null))
    setCurrent(0)
    setFinished(false)
  }

  if (finished) {
    const percent = Math.round((score / questions.length) * 100)
    const message =
      percent >= 80 ? 'Excellent — you know this material!' :
      percent >= 50 ? 'Good effort — review the notes and try again.' :
      'Keep going — read the short notes, then retry.'
    return (
      <div className="score">
        <p className="score-number">{score}/{questions.length}</p>
        <p className="score-percent">{percent}%</p>
        <p>{message}</p>
        <button type="button" className="btn btn-primary" onClick={restart}>Retry quiz</button>
      </div>
    )
  }

  return (
    <section>
      <div className="quiz-progress" aria-hidden="true">
        {questions.map((q, i) => (
          <span
            key={i}
            className={`dot${i === current ? ' current' : ''}${
              answers[i] === null ? '' : answers[i] === q.answerIndex ? ' right' : ' wrong'
            }`}
          />
        ))}
      </div>

      <QuestionCard
        key={current}
        question={questions[current]}
        number={current + 1}
        total={questions.length}
        selected={answers[current]}
        onSelect={selectAnswer}
      />

      <div className="quiz-nav">
        <button type="button" className="btn btn-ghost" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
          ← Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={answers[current] === null}
          onClick={() => (isLast ? setFinished(true) : setCurrent((c) => c + 1))}
        >
          {isLast ? 'See score' : 'Next →'}
        </button>
      </div>
    </section>
  )
}
