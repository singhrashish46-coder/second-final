/**
 * ServicesGrid — card-grid of services, same visual language as the
 * Work/Thumbnail grid. Lives inside WorkSection's "Services" tab
 * (alongside the "Thumbnails" and "Video" tabs) instead of being its
 * own separate homepage section.
 *
 * Each card always shows its own line-icon — services intentionally
 * do NOT pull images from the Drive thumbnail feed, since that data
 * is real client work tied to specific YouTube channels and has no
 * relation to a given service (it was showing mismatched images).
 * The Drive-based thumbnail fetching used by the Thumbnails tab /
 * Library is untouched and unaffected by this.
 */

import { motion } from 'framer-motion'
import { SERVICES } from '@constants'
import useTiltHover from '@hooks/useTiltHover'

const EASE = [0.22, 1, 0.36, 1]

const ACCENTS = {
  yellow: { fg: '#FFD400', glow: 'radial-gradient(circle, rgba(255,212,0,0.55), transparent 70%)', bg: 'linear-gradient(160deg, rgba(255,212,0,0.16), rgba(255,212,0,0.03))' },
  teal:   { fg: '#1FD1B5', glow: 'radial-gradient(circle, rgba(31,209,181,0.55), transparent 70%)', bg: 'linear-gradient(160deg, rgba(31,209,181,0.16), rgba(31,209,181,0.03))' },
  violet: { fg: '#9B8CFF', glow: 'radial-gradient(circle, rgba(155,140,255,0.55), transparent 70%)', bg: 'linear-gradient(160deg, rgba(155,140,255,0.16), rgba(155,140,255,0.03))' },
}

/* ── Fallback icon set — only shown for a service until a real
   thumbnail is available for it. ── */
const ICONS = {
  thumbnail: (
    <>
      <rect x="3" y="6" width="22" height="16" rx="3.5" />
      <path d="M11.5 11.2v5.6l5-2.8-5-2.8Z" fill="currentColor" stroke="none" />
    </>
  ),
  consult: (
    <>
      <path d="M4 21V8.5A2.5 2.5 0 0 1 6.5 6h15A2.5 2.5 0 0 1 24 8.5v8A2.5 2.5 0 0 1 21.5 19H10l-6 5Z" />
      <path d="M9.5 11h9M9.5 14.5h6" />
    </>
  ),
  photo: (
    <>
      <rect x="3" y="4.5" width="22" height="19" rx="3" />
      <circle cx="10" cy="11.5" r="2.4" />
      <path d="M3.5 20.5 10 14l3.5 3.4L18 12l6.5 8" />
    </>
  ),
  product: (
    <>
      <path d="M14 3.5 24 8.7v10.6L14 24.5 4 19.3V8.7Z" />
      <path d="M4 8.7 14 14l10-5.3M14 14v10.5" />
    </>
  ),
  realestate: (
    <>
      <path d="M4 12.5 14 4l10 8.5" />
      <path d="M6.5 11v11.5h15V11" />
      <path d="M11.5 22.5v-7h5v7" />
      <circle cx="21" cy="7.5" r="2.5" />
    </>
  ),
  '3d': (
    <>
      <path d="M14 3.5 24 8.7v10.6L14 24.5 4 19.3V8.7Z" />
      <path d="M4 8.7 14 14l10-5.3M14 14v10.5M9 6.1l10 5.3" />
    </>
  ),
  floorplan: (
    <>
      <rect x="3.5" y="3.5" width="21" height="21" rx="2" />
      <path d="M3.5 15h9.5v9.5M13 3.5V15M20.5 15v9" />
      <path d="M13 9h6M17.5 20.5h3.5" />
    </>
  ),
  social: (
    <>
      <circle cx="7" cy="14" r="3.2" />
      <circle cx="21" cy="7" r="3.2" />
      <circle cx="21" cy="21" r="3.2" />
      <path d="M9.8 12.5 18.2 8.5M9.8 15.5l8.4 4" />
    </>
  ),
  wedding: (
    <>
      <circle cx="9.5" cy="16" r="5" />
      <circle cx="18.5" cy="16" r="5" />
      <path d="M14 8.5 11.5 4h5L14 8.5Z" />
    </>
  ),
}

const IconGlyph = ({ icon, fg }) => (
  <svg width="34" height="34" viewBox="0 0 28 28" fill="none" style={{ color: fg }}>
    <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[icon]}
    </g>
  </svg>
)

/* Icon tile — services always show their line-icon, never a fetched
   thumbnail, so the image is never mismatched with the wrong service. */
const ServiceThumb = ({ icon, accent, title }) => {
  const a = ACCENTS[accent] || ACCENTS.yellow
  return (
    <div className="sv-thumb" style={{ background: a.bg }} role="img" aria-label={title}>
      <div className="sv-thumb-glow" style={{ background: a.glow }} />
      <IconGlyph icon={icon} fg={a.fg} />
    </div>
  )
}

/* A single card, with its own tilt ref — kept as its own component (rather
   than inline in the .map below) so every card gets an independent ref
   instance from useTiltHover. */
const ServiceCard = ({ s, i }) => {
  const tiltRef = useTiltHover()
  return (
    <motion.a
      role="listitem"
      href="/#contact"
      className="sv-card"
      ref={tiltRef}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: (i % 3) * 0.06, ease: EASE }}
    >
      <ServiceThumb icon={s.icon} accent={s.accent} title={s.title} />
      <div className="sv-body">
        <span className="sv-num font-mono">{String(i + 1).padStart(2, '0')}</span>
        <span className="sv-title font-display">{s.title}</span>
        <span className="sv-desc">{s.description}</span>
        <span className="sv-arrow" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
            <path d="M2 7h10M7 2l5 5-5 5" stroke="currentColor" strokeWidth="1.6"
              strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </div>
    </motion.a>
  )
}

export default function ServicesGrid({ onlyId } = {}) {
  const list = onlyId ? SERVICES.filter(s => s.id === onlyId) : SERVICES
  return (
    <>
      {!onlyId && (
        <p className="work-subtitle" style={{ fontFamily: '"Inter",sans-serif', lineHeight: 1.65, color: 'rgba(245,245,247,0.696)', margin: '0 0 clamp(20px,3vw,28px)' }}>
          YouTube thumbnail design is our core focus, alongside a growing set of visual services listed below.
        </p>
      )}
      <div className={`sv-grid${onlyId ? ' sv-grid-single' : ''}`} role="list">
        {list.map((s, i) => <ServiceCard key={s.id} s={s} i={i} />)}
      </div>
    </>
  )
}
