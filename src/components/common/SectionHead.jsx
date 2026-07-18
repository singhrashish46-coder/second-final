/** SectionHead — Improved: tighter layout, better subtitle color */
import ScrollReveal from './ScrollReveal'

const SectionHead = ({ title, subtitle, className = '' }) => (
  <div
    className={className}
    style={{
      display:       'flex',
      justifyContent: 'space-between',
      alignItems:    'flex-end',
      gap:           '24px',
      flexWrap:      'wrap',
      marginBottom:  'clamp(28px, 4.5vw, 52px)',
    }}
  >
    <ScrollReveal>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        <span
          aria-hidden="true"
          style={{
            display:      'inline-block',
            width:        '3px',
            borderRadius: '3px',
            alignSelf:    'stretch',
            minHeight:    '24px',
            marginTop:    '6px',
            background:   'linear-gradient(180deg, rgba(255,255,255,0.9), #F5C20A)',
            boxShadow:    '0 0 12px rgba(245,194,10,0.5)',
            flexShrink:   0,
          }}
        />
        <h2
          className="title-shimmer font-display font-extrabold"
          style={{
            fontSize:      'clamp(28px, 4vw, 48px)',
            lineHeight:    1.05,
            letterSpacing: '-0.025em',
          }}
        >
          {title}
        </h2>
      </div>
    </ScrollReveal>
    {subtitle && (
      <ScrollReveal delay={0.1}>
        <p
          style={{
            fontFamily: '"Inter", sans-serif',
            fontSize:   'clamp(15px, 1.3vw, 17px)',
            color:      'rgba(255,255,255,0.568)',
            maxWidth:   '42ch',
            lineHeight: 1.6,
          }}
        >
          {subtitle}
        </p>
      </ScrollReveal>
    )}
  </div>
)

export default SectionHead
