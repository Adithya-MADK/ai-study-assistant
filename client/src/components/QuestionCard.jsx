const LETTERS = ['A', 'B', 'C', 'D']

/**
 * One multiple-choice question.
 * selected === null → not answered yet; otherwise the options are locked
 * and we reveal which answer was correct plus the explanation.
 */
export default function QuestionCard({ question, number, total, selected, onSelect }) {
  const answered = selected !== null
  const isCorrect = selected === question.answerIndex

  function optionClass(i) {
    if (!answered) return 'option'
    if (i === question.answerIndex) return 'option correct'
    if (i === selected) return 'option incorrect'
    return 'option dimmed'
  }

  return (
    <div className="question-card">
      <p className="muted small">Question {number} of {total}</p>
      <h3 className="question">{question.question}</h3>

      <div className="options">
        {question.options.map((option, i) => (
          <button
            key={i}
            type="button"
            className={optionClass(i)}
            disabled={answered}
            onClick={() => onSelect(i)}
          >
            <span className="option-letter">{LETTERS[i]}</span>
            <span>{option}</span>
          </button>
        ))}
      </div>

      {answered && (
        <div className={`feedback ${isCorrect ? 'correct' : 'incorrect'}`} role="alert">
          <strong>{isCorrect ? '✓ Correct!' : `✗ Not quite — the answer is ${LETTERS[question.answerIndex]}.`}</strong>
          <p>{question.explanation}</p>
        </div>
      )}
    </div>
  )
}
