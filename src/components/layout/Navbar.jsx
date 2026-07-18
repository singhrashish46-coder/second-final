/**
 * Navbar — pure black premium + active section tracking
 *
 * Active section detected via IntersectionObserver (not scroll-position
 * polling). Nav links get a yellow dot + brighter color when their
 * section is in view.
 */

import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useLocation }          from 'react-router-dom'
import { motion, AnimatePresence }    from 'framer-motion'
import { NAV_LINKS, SERVICES }        from '@constants'
import { useAppContext }              from '@contexts/AppContext'

const SECTION_IDS = ['work', 'process', 'about']

/* Motion-wrapped Link — lets hash anchors (Work / Services / Process /
   About / Contact) go through React Router's client-side navigation
   (so ScrollManager in App.jsx can smoothly scroll to them from ANY
   page in a single click) while keeping the existing hover/tap
   animations that previously only worked on a plain <motion.a>. */
const MotionLink = motion(Link)

/* "Work" and "Services" both point at '/#work' — this state payload
   tells WorkSection which Our-Projects tab to show once it lands
   there, so "Services" opens straight into the first individual
   service (e.g. YouTube Thumbnail Design) instead of the generic
   "All" tab. */
const navLinkState = (link) => {
  if (link.label === 'Services') return { activateTab: SERVICES[0]?.id }
  if (link.label === 'Work')     return { activateTab: 'all' }
  return undefined
}

const Navbar = () => {
  const [scrolled,       setScrolled]       = useState(false)
  const [menuOpen,       setMenuOpen]       = useState(false)
  const [activeSection,  setActiveSection]  = useState('')
  const location  = useLocation()
  const savedY    = useRef(0)
  const { workMainTab } = useAppContext()

  /* 'Work' and 'Services' both point at the same '/#work' anchor — there's
     no separate section to tell them apart by scroll position alone.
     Instead: only 'Services' lights up while one of the 9 individual
     service tabs is actually selected inside Our Projects; 'Work' covers
     every other tab (All / Video / Short Video Editing / Tech). Mutually
     exclusive, never both lit at once. */
  const isServiceTabActive = useMemo(
    () => SERVICES.some(s => s.id === workMainTab),
    [workMainTab]
  )

  const isLinkActive = (link) => {
    if (!link.href.includes('#')) return location.pathname.startsWith(link.href)
    const sectionId = link.href.replace('/#', '')
    if (sectionId !== 'work') return activeSection === sectionId
    const inWork = activeSection === 'work'
    return link.label === 'Services' ? (inWork && isServiceTabActive) : (inWork && !isServiceTabActive)
  }

  /* ── Scrolled-background toggle ────────────────────────────────────
     Cheapest possible check (a single window.scrollY read, no DOM
     query), batched through requestAnimationFrame so it runs at most
     once per paint no matter how many raw 'scroll' events the browser
     fires in between — avoids the redundant re-renders a plain
     un-throttled listener would cause on fast/trackpad scrolling. */
  useEffect(() => {
    let ticking = false
    const apply = () => { setScrolled(window.scrollY > 12); ticking = false }
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(apply) }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── Active-section tracking ──────────────────────────────────────
     IntersectionObserver instead of a scroll-driven offsetTop scan:
     the browser tracks section visibility natively (no per-scroll
     layout reads at all), and it fires only when a section actually
     crosses the watched band — not on every scroll pixel. The
     shrunk-from-the-top rootMargin approximates "whichever section's
     heading has passed the fixed header," matching the previous
     behavior. Re-attaches on route change since Navbar persists
     across the Library <-> Home switch and the section elements only
     exist on Home. */
  useEffect(() => {
    const sections = SECTION_IDS
      .map(id => document.getElementById(id))
      .filter(Boolean)
    if (sections.length === 0) { setActiveSection(''); return }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter(e => e.isIntersecting)
        if (visible.length === 0) return
        const topmost = visible.reduce((a, b) =>
          a.boundingClientRect.top < b.boundingClientRect.top ? a : b
        )
        setActiveSection(topmost.target.id)
      },
      { rootMargin: '-90px 0px -60% 0px', threshold: 0 }
    )
    sections.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [location.pathname])

  useEffect(() => { setMenuOpen(false) }, [location])

  /* iOS scroll lock when mobile menu is open */
  useEffect(() => {
    if (menuOpen) {
      savedY.current = window.scrollY
      Object.assign(document.body.style, { position:'fixed', top:`-${savedY.current}px`, left:'0', right:'0', width:'100%', overflow:'hidden' })
    } else {
      const y = savedY.current
      Object.assign(document.body.style, { position:'', top:'', left:'', right:'', width:'', overflow:'' })
      if (y) window.scrollTo({ top: y, behavior: 'instant' })
    }
    return () => Object.assign(document.body.style, { position:'', top:'', left:'', right:'', width:'', overflow:'' })
  }, [menuOpen])

  return (
    <header style={{
      position:'fixed', top:0, left:0, right:0, zIndex:200, height:'68px',
      background: scrolled ? 'rgba(0,0,0,0.94)' : '#000',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.12)' : '1px solid transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
      transition: 'border-color .3s, background .3s',
    }}>
      <div style={{
        height:'100%', display:'flex', alignItems:'center', justifyContent:'space-between',
        maxWidth:'var(--maxw)', margin:'0 auto', padding:'0 clamp(16px,4vw,28px)',
      }}>
        {/* Logo — full lockup (wordmark + mascot), contained so nothing overflows the header */}
        <Link
          to="/"
          style={{
            display: 'flex', alignItems: 'center', flexShrink: 0,
            height: '100%', maxWidth: '46vw', overflow: 'hidden',
          }}
        >
          <img
            src="/assets/logo-full.png"
            alt="Stupidesigner"
            draggable="false"
            style={{ height: 'clamp(30px, 5vw, 46px)', width: 'auto', maxWidth: '100%', display: 'block', objectFit: 'contain' }}
          />
        </Link>

        {/* Desktop nav */}
        <nav className="nav-desktop" style={{ display:'none', alignItems:'center', gap:'36px' }}>
          {NAV_LINKS.map(link => {
            const isActive    = isLinkActive(link)
            return (
              <Link
                key={link.label}
                to={link.href}
                state={navLinkState(link)}
                style={{
                  position:'relative', display:'flex', alignItems:'center', gap:'6px',
                  fontSize:'15px', fontWeight: isActive ? 600 : 500,
                  fontFamily:'"Inter",sans-serif', letterSpacing:'-0.01em',
                  color: isActive ? '#F5F5F7' : 'rgba(255,255,255,0.734)',
                  textDecoration:'none', paddingBottom:'3px',
                  transition:'color .2s ease',
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'rgba(255,255,255,0.734)' }}
              >
                {/* Active yellow dot */}
                {isActive && (
                  <motion.span
                    layoutId="nav-dot"
                    style={{ width:'5px', height:'5px', borderRadius:'50%', background:'#FFD400', flexShrink:0, boxShadow:'0 0 8px rgba(255,212,0,0.7)' }}
                    transition={{ type:'spring', stiffness:400, damping:30 }}
                  />
                )}
                {link.label}
                {/* Hover underline */}
                <span style={{
                  position:'absolute', bottom:0, left:0, right:0, height:'1px',
                  background:'linear-gradient(90deg,#FFD400,rgba(255,212,0,.3))',
                  transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                  transformOrigin:'left',
                  transition:'transform .22s ease',
                  borderRadius:'1px',
                }} />
              </Link>
            )
          })}

          <MotionLink
            to="/#contact"
            whileHover={{ scale:1.03, boxShadow:'0 6px 24px rgba(255,212,0,0.4)' }}
            whileTap={{ scale: 0.96 }}
            style={{
              display:'inline-flex', alignItems:'center', gap:'6px',
              fontFamily:'"Inter",sans-serif', fontWeight:700, fontSize:'14px',
              letterSpacing:'-0.01em', color:'#000', background:'#FFD400',
              padding:'9px 20px', borderRadius:'999px', textDecoration:'none',
              transition:'background .18s',
            }}
            onMouseEnter={e => e.currentTarget.style.background='#FFE566'}
            onMouseLeave={e => e.currentTarget.style.background='#FFD400'}
          >
            Start a project <span style={{ fontSize:'12px' }}>↗</span>
          </MotionLink>
        </nav>

        {/* Burger */}
        <button
          onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          className="nav-burger-btn"
          style={{ display:'flex', flexDirection:'column', gap:'5px', alignItems:'center', justifyContent:'center', background:'transparent', border:'none', cursor:'pointer', padding:'8px', borderRadius:'8px', WebkitTapHighlightColor:'transparent' }}
        >
          {[0,1,2].map(i => (
            <motion.span key={i}
              animate={i===0?(menuOpen?{rotate:45,y:7}:{rotate:0,y:0}):i===1?(menuOpen?{opacity:0,x:-6}:{opacity:1,x:0}):(menuOpen?{rotate:-45,y:-7}:{rotate:0,y:0})}
              transition={{ duration:.2 }}
              style={{ display:'block', width:'20px', height:'1.5px', background:'#fff', borderRadius:'2px' }}
            />
          ))}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav key="mob"
            initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
            transition={{ duration:.18, ease:'easeOut' }}
            style={{ position:'absolute', top:'68px', left:0, right:0, background:'#000', borderBottom:'1px solid rgba(255,255,255,0.12)', padding:'8px 0 20px' }}
          >
            {NAV_LINKS.map((link, i) => {
              const isActive   = isLinkActive(link)
              return (
                <MotionLink key={link.label} to={link.href} state={navLinkState(link)}
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }}
                  transition={{ duration:.15, delay:i*.04 }}
                  style={{
                    display:'flex', alignItems:'center', gap:'8px',
                    padding:'14px clamp(16px,4vw,28px)',
                    fontSize:'16px', fontWeight: isActive ? 600 : 500,
                    color: isActive ? '#FFD400' : 'rgba(255,255,255,0.75)',
                    borderBottom:'1px solid rgba(255,255,255,0.094)',
                    textDecoration:'none', transition:'color .15s',
                  }}
                >
                  {isActive && <span style={{ width:'5px', height:'5px', borderRadius:'50%', background:'#FFD400', flexShrink:0 }} />}
                  {link.label}
                </MotionLink>
              )
            })}
            <div style={{ padding:'16px clamp(16px,4vw,28px) 0' }}>
              <Link to="/#contact" onClick={() => setMenuOpen(false)}
                style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'6px', fontFamily:'"Inter",sans-serif', fontWeight:700, fontSize:'15px', color:'#000', background:'#FFD400', padding:'13px 24px', borderRadius:'999px', textDecoration:'none' }}
              >
                Start a project ↗
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
