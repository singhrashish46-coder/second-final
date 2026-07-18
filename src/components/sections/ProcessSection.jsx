/**
 * ProcessSection — "How we work", redesigned as a scroll-driven timeline.
 *
 *  ┌ intro ─────────────────────────────────────────────────────────────┐
 *  │  vertical accent line grows top→bottom, heading reveals word by     │
 *  │  word (blur → sharp, fade, lift), subtitle fades in after           │
 *  └───────────────────────────────────────────────────────────────────┘
 *  ┌ timeline ─────────────────────────────────────────────────────────┐
 *  │  ● 01  ── card (fade+scale+rotate+blur→sharp reveal, staggered)     │
 *  │  │                                                                  │
 *  │  ● 02  ── card                                                      │
 *  │  │      a glowing progress line threads the dots and draws itself  │
 *  │  ● 03  ── card   as you scroll (useScroll → scaleY, GPU only)       │
 *  │  ⋮                                                                  │
 *  └───────────────────────────────────────────────────────────────────┘
 *
 * Whichever card is nearest the vertical center of the viewport becomes
 * "active" (glowing dot + border + bright watermark number) — tracked via
 * a single IntersectionObserver band, not a scroll listener, so it's
 * effectively free performance-wise.
 *
 * Card hover (tilt + cursor-following highlight) is done via direct DOM
 * style mutation on a plain ref — same pattern already used in
 * ThumbnailCard.jsx — so it never fights with Framer's own transform
 * control on the outer reveal animation.
 *
 * Everything animated is transform/opacity/filter only (GPU), and the
 * heavier hover effects are skipped for prefers-reduced-motion.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import { PROCESS_STEPS } from '@constants'

const EASE = [0.22, 1, 0.36, 1]

/* ── Icon set — one simple stroke icon per step, hand-drawn to match
   the brief's examples (mail, call, compass, search, brush, rocket,
   refresh) without pulling in a new icon dependency. ────────────────── */
const ICON_PATHS = [
  // 01 Reach Out — mail
  ['M3 5h18v14H3z', 'M3 7l9 6 9-6'],
  // 02 Book a Consultation Call — phone
  ['M6.6 10.8a15.6 15.6 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 9.6 9.6 0 0 0 3 .5 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.2a1 1 0 0 1 1 1 9.6 9.6 0 0 0 .5 3 1 1 0 0 1-.25 1z'],
  // 03 Scope, Style & Budget — compass
  ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M15.5 8.5 13.2 13.2 8.5 15.5l2.3-4.7Z'],
  // 04 Research & Concept — search
  ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z', 'M20 20l-4.4-4.4'],
  // 05 Style Testing — brush/pen
  ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'],
  // 06 Delivery — rocket
  ['M12 2c3 2 5 6 5 10 0 2-1 4-2 5l-3-1-3 1c-1-1-2-3-2-5 0-4 2-8 5-10Z', 'M8.5 16 6 20l4-2', 'M15.5 16 18 20l-4-2'],
  // 07 Revisions — refresh
  ['M21 12a9 9 0 0 1-15.3 6.4', 'M3 12a9 9 0 0 1 15.3-6.4', 'M21 4v5h-5', 'M3 20v-5h5'],
]

const StepIcon = ({ index, animate }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
    {ICON_PATHS[index % ICON_PATHS.length].map((d, i) => (
      <motion.path
        key={i}
        d={d}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={animate ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
      />
    ))}
  </svg>
)

/* ── Word-by-word intro heading ──────────────────────────────────────── */
const containerVariant = { hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: 0.12 } } }
const wordVariant = {
  hidden: { opacity: 0, y: 22, filter: 'blur(9px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.65, ease: EASE } },
}

const ProcessIntro = () => {
  const words = useMemo(() => 'How we work'.split(' '), [])
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '18px', marginBottom: 'clamp(40px, 6vw, 68px)' }}>
      <motion.span
        aria-hidden="true"
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.9, ease: EASE }}
        style={{
          display: 'inline-block', width: '3px', minHeight: '96px', alignSelf: 'stretch',
          transformOrigin: 'top', borderRadius: '3px', marginTop: '6px', flexShrink: 0,
          background: 'linear-gradient(180deg, #FFD400, rgba(255,212,0,0.15))',
          boxShadow: '0 0 16px rgba(255,212,0,0.45)',
        }}
      />
      <div style={{ minWidth: 0 }}>
        <motion.h2
          variants={containerVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="font-display font-extrabold"
          style={{ fontSize: 'clamp(30px, 5vw, 56px)', lineHeight: 1.05, letterSpacing: '-0.03em', color: '#F5F5F7', margin: 0 }}
        >
          {words.map((w, i) => (
            <motion.span key={i} variants={wordVariant} style={{ display: 'inline-block', marginRight: '0.28em', willChange: 'transform, filter' }}>
              {w}
            </motion.span>
          ))}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.55, ease: EASE }}
          style={{
            fontFamily: '"Inter", sans-serif', fontSize: 'clamp(14.5px, 1.2vw, 17px)',
            color: 'rgba(255,255,255,0.568)', maxWidth: '48ch', lineHeight: 1.6, marginTop: '14px',
          }}
        >
          From the first email to final delivery — here's exactly what happens on every project.
        </motion.p>
      </div>
    </div>
  )
}

/* ── One timeline row: dot + card ────────────────────────────────────── */
const ProcessStep = ({ step, index, active, passed, reduceMotion }) => {
  const cardRef = useRef(null)

  const handleMouseMove = useCallback((e) => {
    if (reduceMotion) return
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (0.5 - py) * 5
    const ry = (px - 0.5) * 5
    card.style.setProperty('--mx', `${px * 100}%`)
    card.style.setProperty('--my', `${py * 100}%`)
    card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`
  }, [reduceMotion])

  const handleMouseLeave = useCallback(() => {
    const card = cardRef.current
    if (card) card.style.transform = ''
  }, [])

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 'clamp(14px, 2.4vw, 26px)', paddingBottom: 'clamp(24px, 3.5vw, 40px)' }}>
      {/* Spine dot */}
      <div style={{ width: 'clamp(30px, 4vw, 40px)', flexShrink: 0, display: 'flex', justifyContent: 'center', paddingTop: '6px' }}>
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, ease: EASE }}
          style={{
            width: '13px', height: '13px', borderRadius: '50%', position: 'relative', zIndex: 1,
            background: active ? '#FFD400' : passed ? 'rgba(255,212,0,0.55)' : 'rgba(255,255,255,0.184)',
            boxShadow: active ? '0 0 0 5px rgba(255,212,0,0.16), 0 0 18px rgba(255,212,0,0.7)' : 'none',
            border: active || passed ? 'none' : '1px solid rgba(255,255,255,0.312)',
            transition: 'background .35s ease, box-shadow .35s ease',
          }}
        />
      </div>

      {/* Card */}
      <motion.div
        style={{ flex: 1, minWidth: 0 }}
        initial={{ opacity: 0, y: 34, scale: 0.92, rotate: index % 2 === 0 ? -1.4 : 1.4, filter: 'blur(7px)' }}
        whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, delay: (index % 4) * 0.1, ease: EASE }}
      >
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            '--mx': '50%', '--my': '50%',
            position: 'relative', overflow: 'hidden',
            padding: 'clamp(20px, 2.4vw, 28px) clamp(20px, 2.4vw, 26px)',
            borderRadius: '16px',
            background: active
              ? `radial-gradient(360px circle at var(--mx) var(--my), rgba(255,212,0,0.13), transparent 62%), rgba(255,255,255,0.088)`
              : `radial-gradient(360px circle at var(--mx) var(--my), rgba(255,212,0,0.08), transparent 62%), rgba(255,255,255,0.062)`,
            border: active ? '1px solid rgba(255,212,0,0.4)' : '1px solid var(--b1)',
            boxShadow: active ? '0 20px 54px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,212,0,0.08)' : '0 1px 0 rgba(255,255,255,0.056)',
            transition: 'transform .28s cubic-bezier(.22,1,.36,1), border-color .35s ease, box-shadow .35s ease, background .35s ease',
            willChange: 'transform',
            cursor: 'default',
          }}
        >
          {/* Watermark number */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute', top: '-14px', right: '-2px',
              fontFamily: '"Syne", sans-serif', fontWeight: 800,
              fontSize: 'clamp(64px, 7vw, 104px)', lineHeight: 1, letterSpacing: '-0.04em',
              color: active ? 'rgba(255,212,0,0.10)' : 'rgba(255,212,0,0.035)',
              pointerEvents: 'none', userSelect: 'none',
              transition: 'color .4s ease',
            }}
          >
            {step.number}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div
              style={{
                width: '38px', height: '38px', borderRadius: '10px', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: active ? '#FFD400' : 'rgba(255,255,255,0.734)',
                background: active ? 'rgba(255,212,0,0.12)' : 'rgba(255,255,255,0.094)',
                border: `1px solid ${active ? 'rgba(255,212,0,0.35)' : 'rgba(255,255,255,0.145)'}`,
                transition: 'color .35s ease, background .35s ease, border-color .35s ease',
              }}
            >
              <StepIcon index={index} animate={active || passed} />
            </div>
            <span style={{ fontFamily: '"Space Mono", monospace', fontSize: '11px', color: '#FFD400', letterSpacing: '0.12em' }}>
              STEP {step.number}
            </span>
          </div>

          <h3
            className="font-display font-extrabold"
            style={{ fontSize: 'clamp(17px, 1.6vw, 21px)', letterSpacing: '-0.02em', color: '#F5F5F7', margin: '0 0 8px' }}
          >
            {step.title}
          </h3>
          <p style={{ fontSize: 'clamp(13.5px, 1vw, 14.5px)', lineHeight: 1.65, color: 'rgba(255,255,255,0.606)', margin: 0, position: 'relative', zIndex: 1 }}>
            {step.description}
          </p>
        </div>
      </motion.div>
    </div>
  )
}

/* ── Section ──────────────────────────────────────────────────────────── */
const ProcessSection = () => {
  const reduceMotion = useReducedMotion()
  const timelineRef = useRef(null)
  const stepEls = useRef([])
  const [activeIndex, setActiveIndex] = useState(0)

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start center', 'end center'],
  })

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.stepIndex)
            if (!Number.isNaN(idx)) setActiveIndex(idx)
          }
        })
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )
    stepEls.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section id="process" style={{ padding: 'clamp(60px, 9vw, 104px) 0', background: 'var(--bg-base)', position: 'relative', overflow: 'hidden' }}>
      {/* Soft static ambient glow behind the whole section — the cursor
          already carries the moving glow globally, so this stays static
          to avoid piling a second animated background effect on top. */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 60% 40% at 15% 10%, rgba(255,212,0,0.05) 0%, transparent 60%)',
        }}
      />

      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 clamp(16px, 4vw, 32px)', position: 'relative' }}>
        <ProcessIntro />

        <div ref={timelineRef} style={{ position: 'relative' }}>
          {/* Spine track (dim base line) */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute', top: '6px', bottom: '6px',
              left: 'calc(clamp(30px, 4vw, 40px) / 2 - 1px)',
              width: '2px', background: 'rgba(255,255,255,0.132)', borderRadius: '2px',
            }}
          />
          {/* Spine progress (glowing, draws itself as you scroll) */}
          <motion.div
            aria-hidden="true"
            style={{
              position: 'absolute', top: '6px', bottom: '6px',
              left: 'calc(clamp(30px, 4vw, 40px) / 2 - 1px)',
              width: '2px', borderRadius: '2px', transformOrigin: 'top',
              background: 'linear-gradient(180deg, #FFD400, rgba(255,212,0,0.4))',
              boxShadow: '0 0 10px rgba(255,212,0,0.6)',
              scaleY: reduceMotion ? 1 : scrollYProgress,
            }}
          />

          {PROCESS_STEPS.map((step, i) => (
            <div key={step.number} ref={(el) => { stepEls.current[i] = el }} data-step-index={i}>
              <ProcessStep
                step={step}
                index={i}
                active={i === activeIndex}
                passed={i < activeIndex}
                reduceMotion={reduceMotion}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProcessSection
