/**
 * TechGrid — "Tech" tab inside WorkSection, alongside Thumbnails /
 * Video / Services / Short Video Editing.
 *
 * Now a single "Web Development" spotlight: the SnakeEngine.AI build
 * (snakeengine.vercel.app) — project blurb, a live-site link, and an
 * auto-rotating animated screenshot carousel (sign-in, courses,
 * chat/home). Screenshots are bundled locally in
 * /assets/work/snakeengine, loaded through SmartImage so they get the
 * same shimmer-in treatment as every other image on the site.
 */

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SmartImage from '@components/common/SmartImage'

const EASE = [0.22, 1, 0.36, 1]
const AUTOPLAY_MS = 3800

const SNAKEENGINE_SHOTS = [
  { id: 'signin',  src: '/assets/work/snakeengine/shot-1-signin.jpg',  caption: 'Sign in / Sign up' },
  { id: 'courses', src: '/assets/work/snakeengine/shot-2-courses.jpg', caption: 'AI-recommended video courses' },
  { id: 'chat',    src: '/assets/work/snakeengine/shot-3-chat.jpg',    caption: 'Home + AI chat' },
]

const SITE_URL = 'https://snakeengine.vercel.app'

const ExternalArrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

function SnakeEngineShowcase() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    if (paused) return undefined
    timerRef.current = setInterval(() => {
      setActive(i => (i + 1) % SNAKEENGINE_SHOTS.length)
    }, AUTOPLAY_MS)
    return () => clearInterval(timerRef.current)
  }, [paused])

  const goTo = (i) => setActive(i)

  return (
    <motion.div
      className="webdev-card"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <div className="webdev-copy">
        <span className="webdev-kicker font-mono">FEATURED BUILD</span>
        <h3 className="webdev-title font-display">SnakeEngine.AI</h3>
        <p className="webdev-desc">
          An all-in-one AI platform — chat, an AI-recommended video course
          library, and a smart-studio workspace, wrapped in a clean
          gradient UI built end-to-end with modern web tooling.
        </p>
        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="webdev-link"
        >
          {SITE_URL.replace('https://', '')}
          <ExternalArrow />
        </a>
      </div>

      <div
        className="webdev-shots"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="webdev-frame">
          <AnimatePresence mode="wait">
            <motion.div
              key={SNAKEENGINE_SHOTS[active].id}
              className="webdev-frame-img"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <SmartImage
                src={SNAKEENGINE_SHOTS[active].src}
                alt={`SnakeEngine.AI — ${SNAKEENGINE_SHOTS[active].caption}`}
                imgStyle={{ objectFit: 'cover' }}
              />
            </motion.div>
          </AnimatePresence>
          <span className="webdev-caption">{SNAKEENGINE_SHOTS[active].caption}</span>
        </div>

        <div className="webdev-dots" role="tablist" aria-label="SnakeEngine.AI screenshots">
          {SNAKEENGINE_SHOTS.map((shot, i) => (
            <button
              key={shot.id}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={shot.caption}
              className={`webdev-dot${active === i ? ' active' : ''}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export default function TechGrid() {
  return (
    <>
      <p className="work-subtitle" style={{ fontFamily: '"Inter",sans-serif', lineHeight: 1.65, color: 'rgba(245,245,247,0.696)', margin: '0 0 clamp(20px,3vw,28px)' }}>
        The tech side of the work — live builds, not just software logos.
      </p>

      <div className="webdev-sub-eyebrow">
        <span className="webdev-sub-dot" aria-hidden="true" />
        Web Development
      </div>

      <SnakeEngineShowcase />
    </>
  )
}
