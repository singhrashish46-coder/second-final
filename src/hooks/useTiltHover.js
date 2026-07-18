import { useEffect, useRef } from 'react'

/**
 * useTiltHover — pointer-tracked 3D tilt + lift for a card.
 *
 * Fully imperative (writes straight to el.style.transform inside a
 * rAF-throttled listener) so it never triggers a React re-render per
 * mousemove — safe to use inside lists without adding jank.
 *
 * Skips itself entirely on touch/coarse-pointer devices and when the
 * user has prefers-reduced-motion on — on those devices the card's own
 * CSS-only :hover rule (already defined per component, e.g. .sv-card:hover)
 * keeps working exactly as before, untouched.
 *
 * Usage:
 *   const ref = useTiltHover()
 *   <motion.a ref={ref} className="sv-card">...</motion.a>
 */
const useTiltHover = ({ maxTilt = 8, lift = 6, scale = 1.02 } = {}) => {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canHover      = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (reduceMotion || !canHover) return

    let raf = null
    let pending = null

    const apply = () => {
      raf = null
      if (!pending) return
      const { rx, ry } = pending
      el.style.transform =
        `perspective(700px) translateY(-${lift}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`
    }

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      pending = {
        rx: (0.5 - py) * maxTilt * 2,
        ry: (px - 0.5) * maxTilt * 2,
      }
      if (!raf) raf = requestAnimationFrame(apply)
    }

    const onLeave = () => {
      pending = null
      if (raf) { cancelAnimationFrame(raf); raf = null }
      el.style.transform = ''
    }

    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
      el.style.transform = ''
    }
  }, [maxTilt, lift, scale])

  return ref
}

export default useTiltHover
