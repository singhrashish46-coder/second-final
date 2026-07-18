/**
 * ParallaxLayer — wraps a decorative element and moves it vertically at
 * a fraction of normal scroll speed as its section passes through the
 * viewport, for a subtle depth effect.
 *
 * GPU-only (a single translateY via Framer's `y` motion value), and it
 * adds no extra scroll listener of its own — useScroll shares one
 * passive listener with every other Framer Motion scroll hook already
 * running on the page.
 *
 * Only meant for elements with room to move without exposing an edge
 * (e.g. an oversized blurred glow that already overflows its section) —
 * not for exact inset:0 background layers.
 */
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

const ParallaxLayer = ({ children, speed = 0.3, className, style }) => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const range = reduceMotion ? ['0px', '0px'] : [`${-speed * 100}px`, `${speed * 100}px`]
  const y = useTransform(scrollYProgress, [0, 1], range)

  return (
    <motion.div ref={ref} className={className} style={{ ...style, y }}>
      {children}
    </motion.div>
  )
}

export default ParallaxLayer
