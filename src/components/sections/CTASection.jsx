/**
 * CTA — Yellow background reversal. Most impactful section.
 * Black text on #FFD400 = premium, bold, unexpected.
 */
import { motion } from 'framer-motion'
import ScrollReveal from '@components/common/ScrollReveal'
import { BRAND } from '@constants'

const CTASection = () => (
  <section
    id="contact"
    style={{
      position: 'relative', overflow: 'hidden',
      background: '#FFD400',
      padding: 'clamp(72px, 11vw, 128px) 0',
    }}
  >
    {/* Noise texture on yellow */}
    <div aria-hidden="true" style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.06,
      backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 512 512\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
      backgroundSize: '256px 256px',
    }} />

    <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 clamp(16px,4vw,32px)', textAlign: 'center', position: 'relative' }}>
      <ScrollReveal>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '7px',
          fontFamily: '"Space Mono", monospace', fontSize: '10.5px',
          letterSpacing: '0.14em', textTransform: 'uppercase',
          color: 'rgba(0,0,0,0.55)',
          background: 'rgba(0,0,0,0.08)', border: '1px solid rgba(0,0,0,0.12)',
          padding: '5px 14px', borderRadius: '999px', marginBottom: '28px',
        }}>
          <span style={{ width:'5px', height:'5px', borderRadius:'50%', background:'#000', flexShrink:0 }} />
          Let&apos;s talk
        </span>
      </ScrollReveal>

      <ScrollReveal delay={0.08}>
        <h2
          className="cta-heading"
          style={{
            fontFamily: '"Syne", sans-serif', fontWeight: 800,
            fontSize: 'clamp(38px, 6.5vw, 82px)',
            lineHeight: 0.96, letterSpacing: '-0.035em',
            color: '#000', marginBottom: 'clamp(18px, 2.5vw, 28px)',
          }}
        >
          Let&apos;s get you{' '}
          <em style={{ fontStyle: 'normal', textDecoration: 'underline', textDecorationColor: 'rgba(0,0,0,0.25)', textUnderlineOffset: '6px' }}>
            more clicks.
          </em>
        </h2>
      </ScrollReveal>

      <ScrollReveal delay={0.22}>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'12px', justifyContent:'center', alignItems:'center' }}>
          <motion.a
            href={`mailto:${BRAND.email}`}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            style={{
              display:'inline-flex', alignItems:'center', gap:'8px',
              fontFamily:'"Inter",sans-serif', fontWeight:700, fontSize:'15px',
              color:'#FFD400', background:'#000',
              padding:'13px 28px', borderRadius:'999px',
              textDecoration:'none',
              transition:'box-shadow 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow='0 8px 32px rgba(0,0,0,0.3)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow='none'}
          >
            Email me ↗
          </motion.a>

          <motion.a
            href={BRAND.instagram}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="cta-ig-btn"
          >
            <span className="cta-ig-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-grad)" />
                <circle cx="12" cy="12" r="4.6" stroke="#fff" strokeWidth="1.7" />
                <circle cx="17.3" cy="6.7" r="1.15" fill="#fff" />
                <defs>
                  <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
                    <stop offset="0%" stopColor="#FFD776" />
                    <stop offset="20%" stopColor="#F6A04D" />
                    <stop offset="45%" stopColor="#E4405F" />
                    <stop offset="70%" stopColor="#C13584" />
                    <stop offset="100%" stopColor="#5B51D8" />
                  </radialGradient>
                </defs>
              </svg>
            </span>
            @the.stupidesigner
          </motion.a>
        </div>
      </ScrollReveal>
    </div>
  </section>
)

export default CTASection
