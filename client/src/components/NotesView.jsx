import { useState } from 'react'

export default function NotesView({ title, notes }) {
  const [copyState, setCopyState] = useState('idle') // 'idle' | 'copied' | 'failed'

  async function copyNotes() {
    const text = `${title}\n\n${notes.map((n) => `• ${n}`).join('\n')}`
    try {
      // Clipboard API needs a secure context (https or localhost) and page focus.
      await navigator.clipboard.writeText(text)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    setTimeout(() => setCopyState('idle'), 2500)
  }

  const label = { idle: 'Copy notes', copied: '✓ Copied!', failed: 'Copy failed — select text manually' }[copyState]

  return (
    <section>
      <div className="section-header">
        <h3>{notes.length} key points</h3>
        <button type="button" className="btn btn-secondary" onClick={copyNotes} aria-live="polite">
          {label}
        </button>
      </div>
      <ul className="notes">
        {notes.map((note, i) => (
          <li key={i}>{note}</li>
        ))}
      </ul>
    </section>
  )
}
