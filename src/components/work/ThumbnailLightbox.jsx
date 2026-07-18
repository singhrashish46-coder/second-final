/**
 * ThumbnailLightbox — fullscreen lightbox navigating ALL thumbnails
 *
 * - Receives: thumbnails[] (the currently filtered set) + startIndex
 * - ← → arrows navigate continuously through the filtered set
 * - Keyboard: ← → Esc
 * - Touch swipe (iOS + Android)
 * - Preloads prev/next images
 * - Conditionally shows: description, channel name, Watch YouTube button
 *   (only when that data exists — no empty placeholders)
 * - iOS-safe body scroll lock
 * - Portal-based: renders into document.body, no stacking-context issues
 */

import { createPortal }                     from 'react-dom'
import { useState, useEffect, useCallback,
         useRef }                           from 'react'
import { motion, AnimatePresence }          from 'framer-motion'
import SmartImage                           from '@components/common/SmartImage'

/* ── Slide variants ─────────────────────────────────────────────────── */
const SLIDE = {
  enter : d => ({ x: d > 0 ? '100%' : '-100%', opacity: 0, scale: 0.97 }),
  center: { x: 0, opacity: 1, scale: 1, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
  exit  : d => ({ x: d > 0 ? '-60%' : '60%', opacity: 0, scale: 0.97, transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }),
}

/* ── Arrow ──────────────────────────────────────────────────────────── */
const Arr = ({ dir, onClick }) => (
  <div
    style={{
      position:'absolute', top:'50%', [dir === 'left' ? 'left' : 'right']: '14px',
      transform:'translateY(-50%)', zIndex:6,
      width:'clamp(40px,4.5vw,52px)', height:'clamp(40px,4.5vw,52px)',
    }}
  >
    <motion.button
      onClick={e => { e.stopPropagation(); onClick() }}
      whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,212,0,0.14)', borderColor: 'rgba(255,212,0,0.5)' }}
      whileTap={{ scale: 0.88 }}
      aria-label={dir === 'left' ? 'Previous' : 'Next'}
      style={{
        width:'100%', height:'100%',
        borderRadius:'50%', border:'1px solid rgba(255,255,255,0.286)',
        background:'rgba(0,0,0,0.65)', color:'#fff',
        display:'flex', alignItems:'center', justifyContent:'center',
        cursor:'pointer', backdropFilter:'blur(12px)',
        transition:'background 0.18s, border-color 0.18s',
        WebkitTapHighlightColor:'transparent',
      }}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        {dir === 'left'
          ? <path d="M13 5L7 10L13 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          : <path d="M7 5L13 10L7 15"  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>}
      </svg>
    </motion.button>
  </div>
)

/* ── Main ─────────────────────────────────────────────────────────────── */
const ThumbnailLightbox = ({ thumbnails, startIndex, isOpen, onClose }) => {
  const [idx, setIdx] = useState(startIndex)
  const [dir, setDir] = useState(1)
  const savedY = useRef(0)
  const touchX = useRef(null)
  const cloudRef = useRef(null)

  useEffect(() => { if (isOpen) setIdx(startIndex) }, [isOpen, startIndex])

  /* Preload adjacent (primary src only — good enough for a warm cache hit) */
  useEffect(() => {
    const pre = i => {
      if (i >= 0 && i < thumbnails.length) {
        const im = new window.Image(); im.src = thumbnails[i].src
      }
    }
    pre(idx + 1); pre(idx - 1)
  }, [idx, thumbnails])

  const next = useCallback(() => { setDir(1);  setIdx(i => (i + 1) % thumbnails.length) }, [thumbnails.length])
  const prev = useCallback(() => { setDir(-1); setIdx(i => (i - 1 + thumbnails.length) % thumbnails.length) }, [thumbnails.length])

  /* Keyboard */
  useEffect(() => {
    if (!isOpen) return
    const fn = e => {
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [isOpen, next, prev, onClose])

  /* iOS scroll lock */
  useEffect(() => {
    if (!isOpen) return
    const y = window.scrollY; savedY.current = y
    Object.assign(document.body.style, { position:'fixed', top:`-${y}px`, left:'0', right:'0', width:'100%', overflow:'hidden' })
    return () => {
      Object.assign(document.body.style, { position:'', top:'', left:'', right:'', width:'', overflow:'' })
      window.scrollTo({ top: y, behavior: 'instant' })
    }
  }, [isOpen])

  /* Cloudy gradient backdrop follows cursor */
  useEffect(() => {
    if (!isOpen) return
    const el = cloudRef.current
    if (!el) return
    const onMove = e => {
      const x = (e.clientX / window.innerWidth)  * 100
      const y = (e.clientY / window.innerHeight) * 100
      el.style.setProperty('--mx', `${x}%`)
      el.style.setProperty('--my', `${y}%`)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [isOpen])

  /* Swipe */
  const onTS = e => { touchX.current = e.touches[0].clientX }
  const onTE = e => {
    if (touchX.current === null) return
    const d = touchX.current - e.changedTouches[0].clientX
    if (Math.abs(d) > 44) { if (d > 0) next(); else prev() }
    touchX.current = null
  }

  if (typeof document === 'undefined' || !isOpen || thumbnails.length === 0) return null
  const thumb = thumbnails[idx]

  return createPortal(
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div key="tlb-bg"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            style={{ position:'fixed', inset:0, zIndex:9000, background:'rgba(0,0,0,0.97)', backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)' }}
          >
            {/* Cloudy gradient that drifts with the cursor */}
            <div ref={cloudRef} className="tlb-cloud" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shell — NOT Framer-animated, no containing-block trap */}
      {isOpen && (
        <div
          role="dialog" aria-modal="true" aria-label={`${thumb.category} — ${thumb.numInCategory} of ${thumb.totalInCategory}`}
          onTouchStart={onTS} onTouchEnd={onTE}
          style={{ position:'fixed', inset:0, zIndex:9001, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'0 clamp(10px,4vw,80px)' }}
        >
          {/* Top bar */}
          <div style={{ position:'absolute', top:0, left:0, right:0, height:'60px', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 clamp(14px,3vw,28px)', zIndex:5 }}>
            {/* Position counter */}
            <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
              <span style={{ fontFamily:'"Space Mono",monospace', fontSize:'10px', letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.478)' }}>
                thumbnail
              </span>
              <span style={{ fontFamily:'"Syne",sans-serif', fontWeight:800, fontSize:'14px', color:'#FFD400' }}>
                {idx + 1}
              </span>
              <span style={{ fontFamily:'"Space Mono",monospace', fontSize:'10px', color:'rgba(255,255,255,0.414)' }}>
                / {thumbnails.length}
              </span>
            </div>

            {/* Category */}
            <span style={{ fontFamily:'"Syne",sans-serif', fontWeight:700, fontSize:'13px', letterSpacing:'-0.02em', color:'rgba(255,255,255,0.606)', flex:1, textAlign:'center', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', padding:'0 16px' }}>
              {thumb.category}
              <span style={{ fontFamily:'"Space Mono",monospace', fontWeight:400, fontSize:'10px', color:'rgba(255,255,255,0.35)', marginLeft:'8px' }}>
                {String(thumb.numInCategory).padStart(2,'0')} / {String(thumb.totalInCategory).padStart(2,'0')}
              </span>
            </span>

            {/* Close */}
            <motion.button
              onClick={e => { e.stopPropagation(); onClose() }}
              whileHover={{ scale:1.08, backgroundColor:'rgba(255,212,0,0.15)', borderColor:'rgba(255,212,0,0.5)' }}
              whileTap={{ scale:0.88 }}
              aria-label="Close (Esc)"
              style={{ width:'40px', height:'40px', borderRadius:'50%', border:'1px solid rgba(255,255,255,0.286)', background:'rgba(255,255,255,0.12)', color:'#fff', fontSize:'16px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', backdropFilter:'blur(8px)', transition:'background 0.18s, border-color 0.18s', WebkitTapHighlightColor:'transparent', flexShrink:0 }}
            >✕</motion.button>
          </div>

          {/* Image stage */}
          <div style={{ position:'relative', width:'100%', maxWidth:'1100px', height:'calc(100dvh - 160px)', display:'flex', alignItems:'center' }}>
            <Arr dir="left" onClick={prev} />

            {/* Viewport with clip */}
            <div style={{ flex:1, height:'100%', position:'relative', overflow:'hidden', margin:'0 clamp(52px,6vw,72px)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <AnimatePresence custom={dir} initial={false}>
                <motion.div key={thumb.id} custom={dir} variants={SLIDE} initial="enter" animate="center" exit="exit"
                  style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}
                >
                  {/* Box sized to the thumbnail's own 16:9 ratio (not the
                      full stage), so no letterbox/black bars ever show
                      around it — the frame IS the image. */}
                  <SmartImage
                    src={thumb.src}
                    fallbackSrc={thumb.fallbackSrc}
                    alt={`${thumb.category} ${String(thumb.numInCategory).padStart(2,'0')}`}
                    style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', aspectRatio: '16 / 9', background: 'transparent', borderRadius: 'clamp(8px,1vw,14px)', boxShadow: '0 32px 80px rgba(0,0,0,0.7)' }}
                    imgStyle={{ objectFit: 'contain', userSelect: 'none', WebkitUserSelect: 'none' }}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <Arr dir="right" onClick={next} />
          </div>

          {/* Info panel — bottom */}
          <motion.div
            key={thumb.id + '-info'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22,1,0.36,1] }}
            style={{
              position:'absolute', bottom:0, left:0, right:0,
              display:'flex', flexDirection:'column', alignItems:'center',
              gap:'8px', padding:'0 20px 20px',
              zIndex: 5,
            }}
          >
            {/* Channel name — only if exists */}
            {thumb.ytChannel && (
              <span style={{ fontFamily:'"Space Mono",monospace', fontSize:'10px', letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.414)' }}>
                {thumb.ytChannel}
              </span>
            )}

            {/* Description — only if exists */}
            {thumb.description && (
              <p style={{ fontFamily:'"Inter",sans-serif', fontSize:'13px', lineHeight:1.5, color:'rgba(255,255,255,0.606)', textAlign:'center', maxWidth:'48ch', margin:0 }}>
                {thumb.description}
              </p>
            )}

            {/* Watch on YouTube — only if ytUrl exists */}
            {thumb.ytUrl && (
              <motion.a
                href={thumb.ytUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                style={{
                  display:'inline-flex', alignItems:'center', gap:'7px',
                  fontFamily:'"Inter",sans-serif', fontWeight:700, fontSize:'13px',
                  color:'#000', background:'#FFD400',
                  padding:'8px 18px', borderRadius:'999px',
                  textDecoration:'none', marginTop:'2px',
                  boxShadow:'0 4px 20px rgba(255,212,0,0.35)',
                  transition:'box-shadow 0.18s',
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow='0 8px 32px rgba(255,212,0,0.55)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow='0 4px 20px rgba(255,212,0,0.35)'}
              >
                <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
                  <path d="M14.7 1.72a1.87 1.87 0 00-1.32-1.33C12.25 0 7.5 0 7.5 0S2.75 0 1.62.39A1.87 1.87 0 00.3 1.72 19.7 19.7 0 000 5.5c-.01 1.28.1 2.56.3 3.78a1.87 1.87 0 001.32 1.33C2.75 11 7.5 11 7.5 11s4.75 0 5.88-.39a1.87 1.87 0 001.32-1.33c.2-1.22.31-2.5.3-3.78.01-1.28-.1-2.56-.3-3.78zM6 7.86V3.14L9.86 5.5 6 7.86z" fill="currentColor"/>
                </svg>
                Watch on YouTube
              </motion.a>
            )}

            {/* Hint */}
            <span style={{ fontFamily:'"Space Mono",monospace', fontSize:'9.5px', letterSpacing:'0.08em', color:'rgba(255,255,255,0.209)', textTransform:'uppercase', marginTop:'2px' }}>
              ← → navigate · Esc close · swipe on mobile
            </span>
          </motion.div>

        </div>
      )}
    </>,
    document.body
  )
}

export default ThumbnailLightbox
