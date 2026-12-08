import { motion } from 'framer-motion'
import { fadeUp, stagger } from '../motion.js'
import { UploadIcon, LightbulbIcon, PencilIcon, SparkleIcon } from './Icons.jsx'

const STEPS = [
  { title: 'Upload PDF', text: 'Drop in your lecture slides', Icon: UploadIcon },
  { title: 'AI reads it', text: 'Gemini finds the key ideas', Icon: LightbulbIcon },
  { title: 'Study & test yourself', text: 'Short notes plus a quiz', Icon: PencilIcon },
]

/** A word with an animated highlighter swipe behind it. */
function Highlight({ children, delay }) {
  return (
    <span className="highlight">
      <motion.span
        className="highlight-mark"
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      />
      {children}
    </span>
  )
}

export default function Hero() {
  return (
    <motion.section className="hero" variants={stagger(0.08)} aria-labelledby="hero-title">
      <motion.span className="eyebrow" variants={fadeUp}>
        <SparkleIcon size={14} /> AI-powered revision
      </motion.span>

      <motion.h1 id="hero-title" variants={fadeUp}>
        Turn any lecture into <Highlight delay={0.45}>notes</Highlight> &amp; a{' '}
        <Highlight delay={0.6}>quiz</Highlight> in seconds
      </motion.h1>

      <motion.p className="hero-subtitle" variants={fadeUp}>
        Upload your slides as a PDF and get exam-ready short notes plus a quiz to test yourself.
      </motion.p>

      <motion.ol className="steps" variants={stagger(0.08)} aria-label="How it works">
        {STEPS.map(({ title, text, Icon }, i) => (
          <motion.li className="step" key={title} variants={fadeUp}>
            <span className="step-icon">
              <Icon size={22} />
            </span>
            <span className="step-text">
              <span className="step-number">Step {i + 1}</span>
              <span className="step-title">{title}</span>
              <span className="muted small">{text}</span>
            </span>
          </motion.li>
        ))}
      </motion.ol>
    </motion.section>
  )
}
