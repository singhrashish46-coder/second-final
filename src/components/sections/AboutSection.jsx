/**
 * AboutSection — Left: full mascot image blended into bg. Right: bio copy.
 */

import ScrollReveal from '@components/common/ScrollReveal'
import Eyebrow from '@components/common/Eyebrow'
import { motion } from 'framer-motion'

const AboutSection = () => (
  <section id="about" style={{ padding: 'clamp(60px, 9vw, 104px) 0' }}>
    <div
      className="max-w-wrap mx-auto px-7 about-grid"
    >
      {/* ─── Mascot stage ────────────────────────────────────── */}
      <ScrollReveal>
        <div
          className="mascot-mobile-cap"
          style={{
            position:     'relative',
            borderRadius: '24px',
            overflow:     'hidden',
            boxShadow:    '0 0 0 1px rgba(245,194,10,0.12), 0 24px 64px rgba(0,0,0,0.5)',
          }}
        >
          <motion.img
            src="/assets/suresh-portrait.png"
            alt="Suresh, the designer behind Stupidesigner"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            style={{
              width:      '100%',
              height:     'auto',
              display:    'block',
              background: '#000000',
            }}
          />

          {/* Edge-blend overlay */}
          <div
            aria-hidden="true"
            style={{
              position:      'absolute',
              inset:         0,
              pointerEvents: 'none',
              background: [
                'linear-gradient(to bottom, #0A0F1E 0%, transparent 10%, transparent 88%, #0A0F1E 100%)',
                'linear-gradient(to right,  #0A0F1E 0%, transparent 8%, transparent 92%, #0A0F1E 100%)',
              ].join(', '),
            }}
          />

          {/* Amber ambient glow */}
          <div
            aria-hidden="true"
            style={{
              position:      'absolute',
              inset:         0,
              pointerEvents: 'none',
              background:    'radial-gradient(ellipse 70% 50% at 40% 35%, rgba(245,194,10,0.07) 0%, transparent 70%)',
            }}
          />
        </div>
      </ScrollReveal>

      {/* ─── Text ────────────────────────────────────────────── */}
      <div>
        <ScrollReveal>
          <Eyebrow>Stupid name. Smart design.</Eyebrow>
          <h2
            className="font-display font-extrabold tracking-[-0.02em] mt-[18px] mb-[26px]"
            style={{ fontSize: 'clamp(28px, 4vw, 46px)' }}
          >
            Hi, I'm Suresh.
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <p className="text-[18px] mb-5" style={{ color: '#D8D6CF' }}>
            Stupidesigner started with a stupid name and a serious obsession with one
            question:{' '}
            <strong className="text-paper font-semibold">what makes a person click?</strong>
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.15}>
          <p className="text-[18px] mb-5" style={{ color: '#D8D6CF' }}>
            For 5+ years I've designed thumbnails, brand identities, and edits for YouTubers
            around the world — most of it the quiet, repeat-client kind of work that keeps
            channels growing. That's{' '}
            <strong className="text-paper font-semibold">me</strong> on
            the left.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <p className="text-[18px]" style={{ color: '#D8D6CF' }}>
            When I'm not designing, I'm feeding a 49-topic curiosity habit that runs from
            string theory to ancient history. It all ends up in the work somehow.
          </p>
        </ScrollReveal>
      </div>
    </div>
  </section>
)

export default AboutSection
