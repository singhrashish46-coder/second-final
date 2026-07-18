/**
 * BeforeAfterSlider — interactive drag comparison
 *
 * - Mouse drag + touch drag
 * - Keyboard: ← → to shift 5% increments
 * - Percentage label in knob
 * - "BEFORE" / "AFTER" tag overlays
 * - clip-path approach: both images full-size, before clipped from right
 * - GPU-only (transform, clip-path), 60fps
 */

import { useRef, useState, useEffect, useCallback } from 'react'

const BeforeAfterSlider = ({ before, after, label, aspectRatio = '4/3' }) => {
  const [pos, setPos]     = useState(50)
  const isDragging        = useRef(false)
  const containerRef      = useRef(null)

  const clamp = v => Math.max(4, Math.min(96, v))

  const fromClientX = useCallback(clientX => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    setPos(clamp(((clientX - rect.left) / rect.width) * 100))
  }, [])

  /* Global mouse up/move so drag works even if cursor leaves container */
  useEffect(() => {
    const onUp   = ()  => { isDragging.current = false }
    const onMove = (e) => { if (isDragging.current) fromClientX(e.clientX) }
    window.addEventListener('mouseup',   onUp,   { passive: true })
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mouseup',   onUp)
      window.removeEventListener('mousemove', onMove)
    }
  }, [fromClientX])

  const onMouseDown = e => { isDragging.current = true; fromClientX(e.clientX) }
  const onTouchMove = e => { e.stopPropagation(); fromClientX(e.touches[0].clientX) }
  const onKeyDown   = e => {
    if (e.key === 'ArrowLeft')  setPos(p => clamp(p - 5))
    if (e.key === 'ArrowRight') setPos(p => clamp(p + 5))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Label above slider */}
      {label && (
        <p style={{
          fontFamily: '"Space Mono", monospace', fontSize: '10.5px',
          letterSpacing: '.1em', textTransform: 'uppercase',
          color: 'rgba(245,245,247,0.542)',
        }}>
          {label}
        </p>
      )}

      <div
        ref={containerRef}
        className="ba-container"
        role="slider"
        aria-label={`${label || 'Before/After'} comparison`}
        aria-valuenow={Math.round(pos)}
        aria-valuemin={4}
        aria-valuemax={96}
        tabIndex={0}
        onMouseDown={onMouseDown}
        onTouchStart={e => fromClientX(e.touches[0].clientX)}
        onTouchMove={onTouchMove}
        onKeyDown={onKeyDown}
        style={{ aspectRatio, cursor: 'ew-resize' }}
      >
        {/* AFTER image — full, behind */}
        <img src={after} alt="After" draggable="false" style={{ zIndex: 1 }} />

        {/* BEFORE image — clipped to pos% from left */}
        <img
          src={before}
          alt="Before"
          draggable="false"
          style={{
            zIndex: 2,
            clipPath: `inset(0 ${100 - pos}% 0 0)`,
            willChange: 'clip-path',
          }}
        />

        {/* Labels */}
        <span className="ba-label" style={{ left: '12px', zIndex: 5, opacity: pos > 15 ? 1 : 0, transition: 'opacity .2s' }}>
          Before
        </span>
        <span className="ba-label" style={{ right: '12px', zIndex: 5, opacity: pos < 85 ? 1 : 0, transition: 'opacity .2s' }}>
          After
        </span>

        {/* Divider + knob */}
        <div className="ba-handle" style={{ left: `${pos}%`, zIndex: 6 }}>
          <div className="ba-knob">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M5 8h6M3 5l-2 3 2 3M13 5l2 3-2 3" stroke="#000" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BeforeAfterSlider
