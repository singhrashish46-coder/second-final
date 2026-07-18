/**
 * useScrollHint — tracks whether a horizontally-scrollable element still
 * has content hidden off its right edge, so the UI can show a small
 * "there's more →" cue (mobile filter/pill rows are scroll-x with the
 * scrollbar hidden, so without this cue it isn't obvious they scroll).
 *
 * Usage:
 *   const { ref, showHint } = useScrollHint()
 *   <div ref={ref} className="filter-row">...</div>
 *   <ScrollHint show={showHint} />
 */

import { useEffect, useState, useRef, useCallback } from 'react'

export default function useScrollHint() {
  const ref = useRef(null)
  const [showHint, setShowHint] = useState(false)

  const check = useCallback(() => {
    const el = ref.current
    if (!el) return
    // Small threshold so we don't flicker the hint at the very last pixel.
    const hasMore = el.scrollWidth - el.clientWidth - el.scrollLeft > 12
    setShowHint(hasMore)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return

    check()
    // Re-check after layout/fonts/content settle (pill labels, counts).
    const settle = setTimeout(check, 300)

    el.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)

    // Content itself can change size (e.g. pill counts arriving async
    // from Drive) without the window resizing — observe that too.
    const ro = new ResizeObserver(check)
    ro.observe(el)

    return () => {
      clearTimeout(settle)
      el.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
      ro.disconnect()
    }
  }, [check])

  return { ref, showHint }
}
