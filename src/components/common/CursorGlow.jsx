/**
 * CursorGlow — a soft gradient that follows the cursor across the whole site.
 *
 * Why this stays 60fps / never "laggy":
 * - The glow itself is a single fixed-size, pre-blurred radial-gradient div.
 *   Its content never changes, so the browser never repaints it — moving it
 *   is a pure GPU compositor operation (translate3d), not a paint.
 * - Position is updated every animation frame with a lerp (eased chase)
 *   toward the latest pointer position, so it glides smoothly instead of
 *   snapping — no jump-cuts even on fast mouse movement.
 * - It's skipped entirely on touch/coarse-pointer devices (no cursor there
 *   anyway) and when the user has prefers-reduced-motion on.
 */
/**
 * CursorGlow — a soft gradient that follows the cursor across the whole site.
 *
 * Why this stays 60fps / never "laggy":
 * - The glow itself is a single fixed-size, pre-blurred radial-gradient div.
 *   Its content never changes, so the browser never repaints it — moving it
 *   is a pure GPU compositor operation (translate3d), not a paint.
 * - Position is updated every animation frame with a lerp (eased chase)
 *   toward the latest pointer position, so it glides smoothly instead of
 *   snapping — no jump-cuts even on fast mouse movement.
 * - It's skipped entirely on touch/coarse-pointer devices (no cursor there
 *   anyway) and when the user has prefers-reduced-motion on.
 *
 * Why it's rendered via createPortal straight into document.body:
 * - #root has a page-load `animation` that touches `transform`
 *   (see globals.css `pageIn`). Any ancestor with an active/attached
 *   transform animation becomes a new containing block for its
 *   `position: fixed` descendants — so the glow was being anchored to
 *   #root's box instead of the real viewport, and appeared to drift
 *   away / not "stick" while scrolling or moving between pages.
 *   Portaling it to be a sibling of #root (same pattern already used
 *   by the lightboxes) sidesteps that entirely — it now always tracks
 *   the actual viewport, on every page and every section.
 */
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const CursorGlow = () => {
  const glowRef = useRef(null)
  const target = useRef({ x: -9999, y: -9999 })
  const current = useRef({ x: -9999, y: -9999 })
  const raf = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    const el = glowRef.current
    if (reduceMotion || coarsePointer || !el) return

    const LERP = 0.16 // easing factor — higher = snappier chase, lower = softer trail

    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * LERP
      current.current.y += (target.current.y - current.current.y) * LERP
      el.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0) translate(-50%, -50%)`

      const dx = target.current.x - current.current.x
      const dy = target.current.y - current.current.y
      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        raf.current = requestAnimationFrame(tick)
      } else {
        raf.current = null
      }
    }

    const handleMove = (e) => {
      target.current.x = e.clientX
      target.current.y = e.clientY
      if (!started.current) {
        // Snap in on first movement so the glow doesn't glide in from the corner.
        current.current.x = e.clientX
        current.current.y = e.clientY
        started.current = true
      }
      if (raf.current === null) raf.current = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', handleMove)
      if (raf.current !== null) cancelAnimationFrame(raf.current)
    }
  }, [])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={glowRef}
      aria-hidden="true"
      className="cursor-glow-hide-on-touch"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '680px',
        height: '680px',
        pointerEvents: 'none',
        zIndex: 60,
        background:
          'radial-gradient(circle, rgba(255,212,0,0.30) 0%, rgba(31,209,181,0.16) 40%, transparent 72%)',
        filter: 'blur(20px)',
        mixBlendMode: 'plus-lighter',
        willChange: 'transform',
        transform: 'translate3d(-9999px,-9999px,0)',
      }}
    />,
    document.body
  )
}

export default CursorGlow
