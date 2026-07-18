/**
 * ProjectDrawer — Premium Lightbox
 *
 * Architecture:
 *   createPortal renders into document.body. The lightbox container is a
 *   plain div (NOT animated by Framer) with position:fixed. Close button
 *   and arrows are position:absolute inside it — safe from stacking-context
 *   trapping because the container itself has no Framer transforms.
 *
 *   Backdrop is a separate portal element animated independently.
 *
 * Features:
 *   • Arrow navigation (previous / next)
 *   • Keyboard: ← → Esc
 *   • Touch swipe (iOS + Android)
 *   • Preload prev/next images
 *   • Smooth slide + scale transitions (GPU only)
 *   • Dot indicators with smooth active width expansion
 *   • Image counter (1 / 5)
 *   • Close button always visible
 *   • iOS-safe body scroll lock
 */

import { createPortal }                        from 'react-dom'
import { useEffect, useCallback, useRef,
         useState, useMemo }                   from 'react'
import { motion, AnimatePresence }             from 'framer-motion'

/* ─── Slide variants ─────────────────────────────────────────────────── */
const slide = {
  enter: dir => ({
    x: dir > 0 ? '55%' : '-55%',
    opacity: 0,
    scale: 0.94,
  }),
  center: {
    x: 0, opacity: 1, scale: 1,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
  exit: dir => ({
    x: dir > 0 ? '-55%' : '55%',
    opacity: 0, scale: 0.94,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  }),
}

/* ─── Arrow SVG ──────────────────────────────────────────────────────── */
const Arrow = ({ dir }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    {dir === 'left'
      ? <path d="M11 4L6 9L11 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      : <path d="M7 4L12 9L7 14"  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    }
  </svg>
)

/* ─── Main component ─────────────────────────────────────────────────── */
const ProjectDrawer = ({ project, onClose }) => {
  const isOpen        = Boolean(project)
  const [index, setIndex] = useState(0)
  const [dir,   setDir  ] = useState(1)
  const savedY    = useRef(0)
  const touchX    = useRef(null)

  /* Collect images */
  const images = useMemo(() => {
    if (!project) return []
    if (project.beforeAfter?.length) {
      return [project.image, ...project.beforeAfter.flatMap(p => [p.before, p.after])].filter(Boolean)
    }
    return [project.image, ...(project.variants || [])].filter(Boolean)
  }, [project])

  /* Reset index on open */
  useEffect(() => { if (isOpen) setIndex(0) }, [isOpen, project?.id])

  /* Preload prev + next */
  useEffect(() => {
    const preload = i => {
      if (i >= 0 && i < images.length) {
        const img = new window.Image()
        img.src = images[i]
      }
    }
    preload(index + 1)
    preload(index - 1)
  }, [index, images])

  /* Navigation */
  const next = useCallback(() => {
    if (images.length < 2) return
    setDir(1)
    setIndex(i => (i + 1) % images.length)
  }, [images.length])

  const prev = useCallback(() => {
    if (images.length < 2) return
    setDir(-1)
    setIndex(i => (i - 1 + images.length) % images.length)
  }, [images.length])

  const goTo = useCallback((i) => {
    setDir(i > index ? 1 : -1)
    setIndex(i)
  }, [index])

  /* Keyboard */
  useEffect(() => {
    if (!isOpen) return
    const handler = e => {
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, next, prev, onClose])

  /* iOS scroll lock */
  useEffect(() => {
    if (!isOpen) return
    const y = window.scrollY
    savedY.current = y
    Object.assign(document.body.style, {
      position: 'fixed', top: `-${y}px`,
      left: '0', right: '0', width: '100%', overflow: 'hidden',
    })
    return () => {
      Object.assign(document.body.style, {
        position: '', top: '', left: '', right: '', width: '', overflow: '',
      })
      window.scrollTo({ top: y, behavior: 'instant' })
    }
  }, [isOpen])

  /* Touch swipe */
  const onTouchStart = e => { touchX.current = e.touches[0].clientX }
  const onTouchEnd   = e => {
    if (touchX.current === null) return
    const delta = touchX.current - e.changedTouches[0].clientX
    if (Math.abs(delta) > 48) { if (delta > 0) next(); else prev() }
    touchX.current = null
  }

  if (typeof document === 'undefined') return null
  if (!images.length && !isOpen) return null

  return createPortal(
    <>
      {/* ── Backdrop ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && project && (
          <motion.div
            key="lb-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden="true"
            style={{
              position:             'fixed', inset: 0, zIndex: 9000,
              background:           'rgba(0, 0, 0, 0.97)',
              backdropFilter:       'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
            }}
          />
        )}
      </AnimatePresence>

      {/* ── Lightbox shell (NOT Framer-animated → no stacking-context trap) */}
      {isOpen && project && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Gallery: ${project.title}`}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          style={{
            position:      'fixed', inset: 0, zIndex: 9001,
            display:       'flex', flexDirection: 'column',
            alignItems:    'center', justifyContent: 'center',
            padding:       '0 clamp(12px, 4vw, 80px)',
          }}
        >
          {/* ── Top bar ─────────────────────────────────────────────── */}
          <div style={{
            position:       'absolute', top: 0, left: 0, right: 0,
            height:         '64px',
            display:        'flex', alignItems: 'center',
            justifyContent: 'space-between',
            padding:        '0 clamp(16px, 3vw, 28px)',
            zIndex:         5,
          }}>
            {/* Counter */}
            {images.length > 1 && (
              <span style={{
                fontFamily:    '"Space Mono", monospace',
                fontSize:      '12px', letterSpacing: '0.06em',
                color:         'rgba(255,255,255,0.606)',
              }}>
                <b style={{ color: '#FFD400', fontWeight: 700 }}>{index + 1}</b>
                <span style={{ margin: '0 4px', opacity: 0.4 }}>/</span>
                {images.length}
              </span>
            )}

            {/* Project title */}
            <span style={{
              fontFamily:    '"Inter", sans-serif',
              fontSize:      '13px', fontWeight: 500,
              color:         'rgba(255,255,255,0.67)',
              letterSpacing: '-0.01em',
              flex: 1, textAlign: 'center',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              padding: '0 12px',
            }}>
              {project.title}
            </span>

            {/* Close button — position:absolute inside non-transformed parent */}
            <motion.button
              onClick={e => { e.stopPropagation(); onClose() }}
              whileHover={{ scale: 1.08, backgroundColor: 'rgba(255,212,0,0.15)', borderColor: 'rgba(255,212,0,0.5)' }}
              whileTap={{ scale: 0.90 }}
              aria-label="Close gallery (Esc)"
              style={{
                width: '40px', height: '40px', borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.286)',
                background: 'rgba(255,255,255,0.12)',
                color: '#fff', fontSize: '16px', fontWeight: 300,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', flexShrink: 0,
                backdropFilter: 'blur(8px)',
                transition: 'background 0.2s, border-color 0.2s',
                WebkitTapHighlightColor: 'transparent',
              }}
            >
              ✕
            </motion.button>
          </div>

          {/* ── Image stage ─────────────────────────────────────────── */}
          <div style={{
            position:   'relative',
            width:      '100%',
            maxWidth:   '1100px',
            height:     'calc(100dvh - 140px)',
            display:    'flex', alignItems: 'center',
          }}>
            {/* Left arrow */}
            {images.length > 1 && (
              <motion.button
                onClick={e => { e.stopPropagation(); prev() }}
                whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,212,0,0.12)', borderColor: 'rgba(255,212,0,0.4)' }}
                whileTap={{ scale: 0.88 }}
                aria-label="Previous image"
                style={{
                  position:  'absolute', left: 0,
                  zIndex:    10, flexShrink: 0,
                  width:     'clamp(40px, 5vw, 52px)', height: 'clamp(40px, 5vw, 52px)',
                  borderRadius: '50%',
                  border:    '1px solid rgba(255,255,255,0.222)',
                  background: 'rgba(255,255,255,0.12)',
                  color:     '#fff',
                  display:   'flex', alignItems: 'center', justifyContent: 'center',
                  cursor:    'pointer',
                  backdropFilter: 'blur(8px)',
                  transition: 'background 0.2s, border-color 0.2s',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <Arrow dir="left" />
              </motion.button>
            )}

            {/* Image viewport: overflow:hidden clips the slide animation */}
            <div style={{
              flex:     1,
              height:   '100%',
              position: 'relative',
              overflow: 'hidden',
              margin:   images.length > 1
                ? '0 clamp(52px, 6vw, 72px)'
                : '0',
              display:  'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AnimatePresence custom={dir} initial={false}>
                <motion.div
                  key={index}
                  custom={dir}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  style={{
                    position:       'absolute',
                    inset:          0,
                    display:        'flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src={images[index]}
                    alt={`${project.title} — ${index + 1} of ${images.length}`}
                    draggable="false"
                    style={{
                      maxWidth:     '100%',
                      maxHeight:    '100%',
                      width:        'auto',
                      height:       'auto',
                      objectFit:    'contain',
                      borderRadius: 'clamp(8px, 1vw, 14px)',
                      display:      'block',
                      userSelect:   'none',
                      WebkitUserSelect: 'none',
                      boxShadow:    '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.107)',
                    }}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right arrow */}
            {images.length > 1 && (
              <motion.button
                onClick={e => { e.stopPropagation(); next() }}
                whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,212,0,0.12)', borderColor: 'rgba(255,212,0,0.4)' }}
                whileTap={{ scale: 0.88 }}
                aria-label="Next image"
                style={{
                  position:  'absolute', right: 0,
                  zIndex:    10, flexShrink: 0,
                  width:     'clamp(40px, 5vw, 52px)', height: 'clamp(40px, 5vw, 52px)',
                  borderRadius: '50%',
                  border:    '1px solid rgba(255,255,255,0.222)',
                  background: 'rgba(255,255,255,0.12)',
                  color:     '#fff',
                  display:   'flex', alignItems: 'center', justifyContent: 'center',
                  cursor:    'pointer',
                  backdropFilter: 'blur(8px)',
                  transition: 'background 0.2s, border-color 0.2s',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <Arrow dir="right" />
              </motion.button>
            )}
          </div>

          {/* ── Dot indicators ──────────────────────────────────────── */}
          {images.length > 1 && (
            <div style={{
              position:  'absolute', bottom: '20px',
              display:   'flex', alignItems: 'center',
              gap:       '7px', zIndex: 5,
            }}>
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={e => { e.stopPropagation(); goTo(i) }}
                  aria-label={`Go to image ${i + 1}`}
                  style={{
                    height:       '6px',
                    width:        i === index ? '24px' : '6px',
                    borderRadius: '999px',
                    background:   i === index
                      ? '#FFD400'
                      : 'rgba(255,255,255,0.35)',
                    border:       'none', cursor: 'pointer', padding: 0,
                    transition:   'width 0.3s ease, background 0.3s ease',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                />
              ))}
            </div>
          )}

          {/* Hint on single image */}
          {images.length === 1 && (
            <p style={{
              position:      'absolute', bottom: '20px',
              fontFamily:    '"Space Mono", monospace',
              fontSize:      '10px', letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color:         'rgba(255,255,255,0.286)', userSelect: 'none',
            }}>
              Esc to close
            </p>
          )}
        </div>
      )}
    </>,
    document.body
  )
}

export default ProjectDrawer
