/** Eyebrow — small uppercase label above headings.
 *  Default: a small dot + text (left-aligned), used across most sections.
 *  `centered`: a flanking-line variant — "— LABEL —" — for section
 *  headers styled after the "Our Projects" reference design. */
const Eyebrow = ({ children, className = '', centered = false }) => {
  if (centered) {
    return (
      <span
        className={className}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '14px',
          fontFamily: '"Space Mono", monospace', fontSize: '12px',
          fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase',
          color: '#FFD400',
        }}
      >
        <span style={{ width: '28px', height: '1px', background: 'rgba(255,212,0,0.5)' }} />
        {children}
        <span style={{ width: '28px', height: '1px', background: 'rgba(255,212,0,0.5)' }} />
      </span>
    )
  }

  return (
    <span
      className={className}
      style={{
        display:       'inline-flex',
        alignItems:    'center',
        gap:           '8px',
        fontFamily:    '"Space Mono", monospace',
        fontSize:      '11px',
        fontWeight:    700,
        letterSpacing: '0.10em',
        textTransform: 'uppercase',
        color:         '#F5C20A',
        marginBottom:  '16px',
      }}
    >
      <span style={{
        width: '5px', height: '5px',
        borderRadius: '50%',
        background: '#F5C20A',
        boxShadow: '0 0 6px rgba(245,194,10,0.8)',
      }} />
      {children}
    </span>
  )
}

export default Eyebrow
