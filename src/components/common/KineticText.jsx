/**
 * KineticText — animates a string in letter-by-letter (drop + tilt in
 * from behind), instead of the word-level reveal used elsewhere on the
 * site. Built on the same Framer Motion primitives as ScrollReveal, so
 * it automatically respects the app-wide reduced-motion setting from
 * <MotionConfig reducedMotion="user"> in App.jsx.
 *
 * The full string is still exposed to screen readers via aria-label on
 * the wrapper, with each individual letter span hidden from the
 * accessibility tree (aria-hidden) so nothing gets read out letter by
 * letter.
 */
import { motion } from 'framer-motion'

const letterVariants = {
  hidden: { opacity: 0, y: '0.55em', rotateX: -70 },
  visible: ({ i, delay }) => ({
    opacity: 1, y: 0, rotateX: 0,
    transition: { delay: delay + i * 0.045, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
}

const KineticText = ({ text, as: As = 'span', className = '', style, delay = 0, once = true }) => (
  <As
    className={className}
    style={{ display: 'inline-block', perspective: '400px', ...style }}
    aria-label={text}
  >
    {text.split('').map((ch, i) => (
      <motion.span
        key={i}
        custom={{ i, delay }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once, margin: '-10%' }}
        variants={letterVariants}
        aria-hidden="true"
        style={{ display: 'inline-block', transformStyle: 'preserve-3d', willChange: 'transform' }}
      >
        {ch === ' ' ? '\u00A0' : ch}
      </motion.span>
    ))}
  </As>
)

export default KineticText
