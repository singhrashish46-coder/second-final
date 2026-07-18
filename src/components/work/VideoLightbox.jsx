/**
 * VideoLightbox — plays a Short Video Editing entry INSIDE this site.
 *
 * Deliberately does NOT link out to drive.google.com — it renders Drive's
 * embeddable `/preview` URL inside an <iframe> in a fullscreen overlay
 * portal, so the visitor never leaves our page or opens a new tab. Same
 * portal/backdrop/scroll-lock/keyboard pattern as ThumbnailLightbox, kept
 * intentionally simpler (no swipe/slide transitions) since this holds a
 * live embedded player rather than a static image.
 */

import { createPortal } from 'react-dom'
import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const Arr = ({ dir, onClick }) => (
  <div
    style={{
      position: 'absolute', top: '50%', [dir === 'left' ? 'left' : 'right']: '14px',
      transform: 'translateY(-50%)', zIndex: 6,
      width: 'clamp(40px,4.5vw,52px)', height: 'clamp(40px,4.5vw,52px)',
    }}
  >
    <motion.button
      onClick={e => { e.stopPropagation(); onClick() }}
      whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,212,0,0.14)', borderColor: 'rgba(255,212,0,0.5)' }}
      whileTap={{ scale: 0.88 }}
      aria-label={dir === 'left' ? 'Previous video' : 'Next video'}
      style={{
        width: '100%', height: '100%',
        borderRadius: '50%', border: '1px solid rgba(255,255,255,0.286)',
        background: 'rgba(0,0,0,0.65)', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', backdropFilter: 'blur(12px)',
        transition: 'background 0.18s, border-color 0.18s',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        {dir === 'left'
          ? <path d="M13 5L7 10L13 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          : <path d="M7 5L13 10L7 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
    </motion.button>
  </div>
)

const VideoLightbox = ({ videos, startIndex, isOpen, onClose, categoryLabel = 'short video editing' }) => {
  const [idx, setIdx] = useState(startIndex)
  const savedY = useRef(0)

  useEffect(() => { if (isOpen) setIdx(startIndex) }, [isOpen, startIndex])

  const next = useCallback(() => setIdx(i => (i + 1) % videos.length), [videos.length])
  const prev = useCallback(() => setIdx(i => (i - 1 + videos.length) % videos.length), [videos.length])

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

  useEffect(() => {
    if (!isOpen) return
    const y = window.scrollY; savedY.current = y
    Object.assign(document.body.style, { position: 'fixed', top: `-${y}px`, left: '0', right: '0', width: '100%', overflow: 'hidden' })
    return () => {
      Object.assign(document.body.style, { position: '', top: '', left: '', right: '', width: '', overflow: '' })
      window.scrollTo({ top: y, behavior: 'instant' })
    }
  }, [isOpen])

  if (typeof document === 'undefined' || !isOpen || videos.length === 0) return null
  const video = videos[idx]

  return createPortal(
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="vlb-bg"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, zIndex: 9000, background: 'rgba(0,0,0,0.97)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}
          />
        )}
      </AnimatePresence>

      {isOpen && (
        <div
          role="dialog" aria-modal="true" aria-label={video.title}
          style={{ position: 'fixed', inset: 0, zIndex: 9001, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 clamp(10px,4vw,80px)' }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 clamp(14px,3vw,28px)', zIndex: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontFamily: '"Space Mono",monospace', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.478)' }}>
                {categoryLabel}
              </span>
              <span style={{ fontFamily: '"Space Mono",monospace', fontSize: '10px', color: 'rgba(255,255,255,0.414)' }}>
                {idx + 1} / {videos.length}
              </span>
            </div>

            <span style={{ fontFamily: '"Syne",sans-serif', fontWeight: 700, fontSize: '13px', letterSpacing: '-0.02em', color: 'rgba(255,255,255,0.606)', flex: 1, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', padding: '0 16px' }}>
              {video.title}
            </span>

            <motion.button
              onClick={e => { e.stopPropagation(); onClose() }}
              whileHover={{ scale: 1.08, backgroundColor: 'rgba(255,212,0,0.15)', borderColor: 'rgba(255,212,0,0.5)' }}
              whileTap={{ scale: 0.88 }}
              aria-label="Close (Esc)"
              style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.286)', background: 'rgba(255,255,255,0.12)', color: '#fff', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(8px)', transition: 'background 0.18s, border-color 0.18s', WebkitTapHighlightColor: 'transparent', flexShrink: 0 }}
            >✕</motion.button>
          </div>

          <div style={{ position: 'relative', width: '100%', maxWidth: '900px', display: 'flex', alignItems: 'center' }}>
            {videos.length > 1 && <Arr dir="left" onClick={prev} />}

            <div className="svv-lb-frame" style={{ margin: videos.length > 1 ? '0 clamp(52px,6vw,72px)' : '0' }}>
              <iframe
                key={video.id}
                src={video.embedUrl}
                title={video.title}
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>

            {videos.length > 1 && <Arr dir="right" onClick={next} />}
          </div>

          <span style={{ marginTop: '18px', fontFamily: '"Space Mono",monospace', fontSize: '9.5px', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.209)', textTransform: 'uppercase' }}>
            {videos.length > 1 ? '← → navigate · ' : ''}Esc close
          </span>
        </div>
      )}
    </>,
    document.body
  )
}

export default VideoLightbox
