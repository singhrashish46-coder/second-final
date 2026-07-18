/**
 * Button — amber (primary) or ghost (secondary)
 * whileTap for mobile press feedback, CSS transitions for hover color.
 */
import { motion } from 'framer-motion'

const Button = ({
  children, variant = 'amber', href, onClick,
  type = 'button', className = '', ...rest
}) => {
  const base = {
    display:        'inline-flex',
    alignItems:     'center',
    gap:            '8px',
    fontFamily:     '"Inter", sans-serif',
    fontWeight:     700,
    fontSize:       '14.5px',
    letterSpacing:  '-0.01em',
    padding:        '11px 22px',
    borderRadius:   '999px',
    textDecoration: 'none',
    cursor:         'pointer',
    outline:        'none',
    border:         'none',
    whiteSpace:     'nowrap',
    transition:     'background 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease, color 0.18s ease, border-color 0.18s ease',
    WebkitTapHighlightColor: 'transparent',
  }
  const amberStyle = { ...base, color:'#0A0F1E', background:'#F5C20A', boxShadow:'0 4px 16px rgba(245,194,10,0.25)' }
  const ghostStyle = { ...base, color:'rgba(255,255,255,0.75)', background:'rgba(255,255,255,0.094)', border:'1px solid rgba(255,255,255,0.184)', backdropFilter:'blur(8px)' }
  const style = variant === 'amber' ? amberStyle : ghostStyle

  const enter = e => {
    if (variant === 'amber') {
      e.currentTarget.style.background = '#FFD12B'
      e.currentTarget.style.boxShadow  = '0 8px 28px rgba(245,194,10,0.4)'
      e.currentTarget.style.transform  = 'translateY(-2px)'
    } else {
      e.currentTarget.style.background   = 'rgba(255,255,255,0.145)'
      e.currentTarget.style.color        = '#fff'
      e.currentTarget.style.borderColor  = 'rgba(255,255,255,0.312)'
      e.currentTarget.style.transform    = 'translateY(-1px)'
    }
  }
  const leave = e => {
    if (variant === 'amber') {
      e.currentTarget.style.background = '#F5C20A'
      e.currentTarget.style.boxShadow  = '0 4px 16px rgba(245,194,10,0.25)'
      e.currentTarget.style.transform  = 'translateY(0)'
    } else {
      e.currentTarget.style.background   = 'rgba(255,255,255,0.094)'
      e.currentTarget.style.color        = 'rgba(255,255,255,0.75)'
      e.currentTarget.style.borderColor  = 'rgba(255,255,255,0.184)'
      e.currentTarget.style.transform    = 'translateY(0)'
    }
  }

  const props = { style, className, onMouseEnter: enter, onMouseLeave: leave, whileTap: { scale: 0.95 }, ...rest }

  return href
    ? <motion.a href={href} {...props}>{children}</motion.a>
    : <motion.button type={type} onClick={onClick} {...props}>{children}</motion.button>
}

export default Button
