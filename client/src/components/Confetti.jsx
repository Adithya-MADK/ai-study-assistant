import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const COLORS = ['#4338ca', '#6d63f0', '#fcd34d', '#f59e0b', '#15803d', '#ec4899']
const COUNT = 40
const DURATION = 1.5 // seconds

function makePieces() {
  const cx = window.innerWidth / 2
  const cy = window.innerHeight * 0.45
  return Array.from({ length: COUNT }, (_, i) => {
    const angle = Math.random() * Math.PI * 2
    const spread = 120 + Math.random() * 220
    const dx = Math.cos(angle) * spread
    return {
      id: i,
      color: COLORS[i % COLORS.length],
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      x: [cx, cx + dx * 0.7, cx + dx],
      // burst up, then fall with "gravity"
      y: [cy, cy - 140 - Math.random() * 160, cy + 220 + Math.random() * 240],
      rotate: [0, 180 + Math.random() * 360],
      delay: Math.random() * 0.12,
    }
  })
}

/** A short celebratory burst. Skipped entirely for users who prefer reduced motion. */
export default function Confetti() {
  const reduceMotion = useReducedMotion()
  const [pieces] = useState(makePieces)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDone(true), (DURATION + 0.3) * 1000)
    return () => clearTimeout(t)
  }, [])

  if (reduceMotion || done) return null

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="confetti-piece"
          style={{ width: p.w, height: p.h, background: p.color }}
          initial={{ x: p.x[0], y: p.y[0], opacity: 1 }}
          animate={{ x: p.x, y: p.y, rotate: p.rotate, opacity: [1, 1, 0] }}
          transition={{ duration: DURATION, delay: p.delay, ease: 'easeOut', times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  )
}
