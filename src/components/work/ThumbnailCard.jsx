/**
 * ThumbnailCard — one card per thumbnail image
 *
 * Premium design:
 * - 16:9 image fills the card
 * - Hover: lift + amber glow ring + image parallax-zoom
 * - Overlay: smooth gradient fade revealing "View ↗" pill
 * - Bottom bar: channel name (left) + "01" number (right, yellow mono)
 * - Lazy-load with fade-in on load
 * - Stagger scroll-reveal via Framer whileInView
 * - GPU-only transitions (transform + opacity)
 */

import { memo, useRef, useCallback }  from 'react'
import { motion }                       from 'framer-motion'
import SmartImage from '@components/common/SmartImage'

const ThumbnailCard = memo(({ thumb, onClick, revealDelay = 0 }) => {
  const numStr = String(thumb.numInCategory).padStart(2, '0')
  const imgRef = useRef(null)

  /* Subtle image parallax on mouse move */
  const onMouseMove = useCallback(e => {
    const card = e.currentTarget
    const img  = imgRef.current
    if (!img) return
    const { left, top, width, height } = card.getBoundingClientRect()
    const x = ((e.clientX - left) / width  - 0.5) * 8
    const y = ((e.clientY - top)  / height - 0.5) * 8
    img.style.transform = `scale(1.08) translate(${x}px, ${y}px) translateZ(0)`
  }, [])

  const onMouseLeave = useCallback(() => {
    const img = imgRef.current
    if (img) img.style.transform = 'scale(1) translate(0,0) translateZ(0)'
  }, [])

  return (
    <motion.article
      onClick={onClick}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onKeyDown={e => e.key === 'Enter' && onClick()}
      tabIndex={0}
      role="button"
      aria-label={`${thumb.category} thumbnail ${numStr}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-36px' }}
      transition={{ duration: 0.5, delay: revealDelay, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.96 }}
      className="tc-card"
      style={{
        borderRadius:  '14px',
        overflow:      'hidden',
        cursor:        'pointer',
        background:    '#11141C',
        border:        '1px solid rgba(255,255,255,0.12)',
        outline:       'none',
        position:      'relative',
        display:       'flex',
        flexDirection: 'column',
        willChange:    'transform',
      }}
    >
      {/* ── Image ───────────────────────────────────────────────── */}
      <div style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', background: '#0d1020' }}>
        <SmartImage
          ref={imgRef}
          src={thumb.src}
          fallbackSrc={thumb.fallbackSrc}
          alt={`${thumb.category} thumbnail ${numStr}`}
          style={{ position: 'absolute', inset: 0 }}
          imgStyle={{ objectFit: 'contain', willChange: 'transform', transition: 'opacity 0.4s ease, transform 0.45s cubic-bezier(.22,1,.36,1)' }}
        />

        {/* Type badge — top left */}
        <div className="tc-type-badge">
          {thumb.type}
        </div>

        {/* Hover overlay */}
        <div className="tc-overlay">
          <span className="tc-pill">View ↗</span>
        </div>

        {/* Skill fan — reveals the 3 crafts behind every thumbnail */}
        <div className="tc-skills" aria-hidden="true">
          <span className="tc-skill tc-skill-1">🎨 Graphic Design</span>
          <span className="tc-skill tc-skill-2">🎬 Video Editing</span>
          <span className="tc-skill tc-skill-3">🖱️ Thumbnail Artist</span>
        </div>

        {/* Bottom glow */}
        <div className="tc-glow" />
      </div>

      {/* ── Bottom bar ──────────────────────────────────────────── */}
      <div
        className="tc-footer"
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '10px 13px',
          gap:            '8px',
          background:     '#11141C',
          borderTop:      '1px solid rgba(255,255,255,0.107)',
          transition:     'background 0.22s ease',
          flexShrink:     0,
        }}
      >
        <span style={{
          fontFamily:    '"Syne", sans-serif',
          fontWeight:    800,
          fontSize:      'clamp(12px, 1.1vw, 14px)',
          letterSpacing: '-0.02em',
          color:         'rgba(245,245,247,0.9)',
          lineHeight:    1.2,
          overflow:      'hidden',
          textOverflow:  'ellipsis',
          whiteSpace:    'nowrap',
          flex:          1,
          minWidth:      0,
        }}>
          {thumb.category}
        </span>

        <span style={{
          fontFamily:    '"Space Mono", monospace',
          fontWeight:    700,
          fontSize:      '12px',
          color:         '#FFD400',
          letterSpacing: '0.04em',
          flexShrink:    0,
          lineHeight:    1,
          opacity:       0.9,
        }}
          className="tc-num"
        >
          {numStr}
        </span>
      </div>
    </motion.article>
  )
})

ThumbnailCard.displayName = 'ThumbnailCard'
export default ThumbnailCard
