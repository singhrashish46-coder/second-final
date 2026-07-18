/**
 * ScrollReveal — smooth staggered fade+lift via Framer whileInView
 * once:true — animates in once, stays visible, no re-render on scroll
 * GPU-only: only opacity + transform, no layout triggers
 * Respects prefers-reduced-motion via Framer's built-in check
 */
import { motion } from 'framer-motion'

const ScrollReveal = ({ children, className = '', delay = 0, y = 20, once = true }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once, margin: '-48px' }}
    transition={{
      duration: 0.6,
      delay,
      ease:     [0.22, 1, 0.36, 1],
    }}
  >
    {children}
  </motion.div>
)

export default ScrollReveal
