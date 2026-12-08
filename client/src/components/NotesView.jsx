import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckIcon, CopyIcon } from './Icons.jsx'

// Notes slide in one after another (40 ms apart)
const list = { hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } } }
const item = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
}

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

  const label = { idle: 'Copy notes', copied: 'Copied!', failed: 'Copy failed — select text manually' }[copyState]

  return (
    <section>
      <div className="section-header">
        <h3>{notes.length} key points</h3>
        <button type="button" className="btn btn-secondary" onClick={copyNotes} aria-live="polite">
          {/* key on state so the icon pops when it changes */}
          <motion.span
            key={copyState}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 600, damping: 20 }}
            style={{ display: 'inline-flex' }}
          >
            {copyState === 'copied' ? <CheckIcon size={18} strokeWidth={2.4} /> : <CopyIcon size={18} />}
          </motion.span>
          {label}
        </button>
      </div>
      <motion.ol className="notes" variants={list} initial="hidden" animate="show">
        {notes.map((note, i) => (
          <motion.li key={i} variants={item}>
            <span className="note-number" aria-hidden="true">{i + 1}</span>
            <span>{note}</span>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  )
}
