/**
 * ToolsSection — "My Favorite Tools", based on the provided design
 * reference: a row of app tiles with a mastery percentage under each,
 * plus a short summary line.
 *
 * Tile artwork + mastery data lives in @data/tools so the Hero's
 * compact tools strip can reuse the exact same icons (see Hero.jsx).
 */

import { motion } from 'framer-motion'
import Eyebrow from '@components/common/Eyebrow'
import ScrollReveal from '@components/common/ScrollReveal'
import { TOOLS } from '@data/tools'

const EASE = [0.22, 1, 0.36, 1]

const ToolsSection = () => (
  <section id="tools" className="tools-sec">
    <div className="tools-wrap">
      <ScrollReveal>
        <div style={{ textAlign: 'center', marginBottom: 'clamp(36px,5vw,56px)' }}>
          <Eyebrow className="tools-eyebrow">My Favorite Tools</Eyebrow>
          <h2 className="font-display font-extrabold" style={{ fontSize: 'clamp(28px,4.2vw,48px)', lineHeight: 1.08, letterSpacing: '-0.025em' }}>
            <span style={{ display: 'block', fontStyle: 'italic', color: '#1FD1B5' }}>Exploring the Tools</span>
            <span style={{ display: 'block', color: 'var(--t1)' }}>Behind My Designs</span>
          </h2>
        </div>
      </ScrollReveal>

      <div className="tools-grid">
        {TOOLS.map((tool, i) => (
          <motion.div
            key={tool.id}
            className="tool-card"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, delay: i * 0.07, ease: EASE }}
          >
            {tool.tile}
            <span className="tool-percent font-mono">{tool.mastery}%</span>
          </motion.div>
        ))}
      </div>

      <ScrollReveal delay={0.15}>
        <p className="tools-desc">
          With mastery across Canva, Photoshop, Illustrator, Lightroom, CorelDRAW, and PicsArt,
          I blend creativity with precision to transform raw ideas into striking designs. From
          pixel-perfect edits to bold brand identities, these tools are my playground — helping
          me craft visuals that don&apos;t just look good, but truly connect.
        </p>
      </ScrollReveal>
    </div>
  </section>
)

export default ToolsSection
