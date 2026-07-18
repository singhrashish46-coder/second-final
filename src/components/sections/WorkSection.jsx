/**
 * WorkSection — homepage "Our Projects".
 *
 * Top-level tabs: All | Thumbnails | Video | Services | Short Video
 * Editing
 *
 * ALL tab — a highlight row (AllTabHighlights): 2 pinned thumbnail
 * categories (POV History, Fitness & Health), 2 short-form video edits,
 * and 1 video each from the Exercise and Fact Channel sub-sections.
 * Clicking any card deep-links to that item's real home.
 *
 * THUMBNAILS tab — clicking it does NOT render anything in-page, it
 * navigates straight to the dedicated Thumbnail Library at /library.
 *
 * VIDEO tab — its own grid, or a coming-soon placeholder
 * until items exist in data/videos.js.
 */

import { useState, useMemo, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDriveLibrary } from '@contexts/DriveLibraryContext'
import { useAppContext } from '@contexts/AppContext'
import ServicesGrid        from '@components/work/ServicesGrid'
import ShortVideoEditingGrid from '@components/work/ShortVideoEditingGrid'
import VideoWorkGrid       from '@components/work/VideoWorkGrid'
import AllTabHighlights    from '@components/work/AllTabHighlights'
import Eyebrow             from '@components/common/Eyebrow'
import ScrollHint          from '@components/common/ScrollHint'
import ParallaxLayer       from '@components/common/ParallaxLayer'
import useScrollHint       from '@hooks/useScrollHint'
import { FILTER_CATEGORIES, SERVICES } from '@constants'

/* ── Pill (tab) ──────────────────────────────────────────────────────── */
const Pill = ({ label, active, onClick, as: As = 'button', to }) => {
  const shared = {
    className: `work-pill${active ? ' active' : ''}`,
  }
  if (As === Link) {
    return <Link to={to} {...shared}>{label}</Link>
  }
  return <button type="button" onClick={onClick} {...shared}>{label}</button>
}

/* ── WorkSection ───────────────────────────────────────────────────────── */
export default function WorkSection() {
  const [mainTab, setMainTab] = useState('all')
  const { channels: CHANNELS, thumbnails: ALL_THUMBNAILS } = useDriveLibrary()
  const { ref: tabsScrollRef, showHint: showTabsHint } = useScrollHint()

  const channelsWithData = useMemo(() => CHANNELS.filter(ch => ch.images.length > 0), [CHANNELS])

  const [videoInitialSub, setVideoInitialSub] = useState(null)
  const { setWorkMainTab } = useAppContext()
  const location = useLocation()

  useEffect(() => {
    setWorkMainTab(mainTab)
  }, [mainTab, setWorkMainTab])

  /* The Navbar/Footer "Services" link (and "Work" link) both point at
     the same '/#work' anchor, so they pass which Our-Projects tab
     should be shown via router state. "Services" asks for the first
     individual service (e.g. YouTube Thumbnail Design) so clicking it
     actually renders a service, not just the generic "All" tab. */
  useEffect(() => {
    const tab = location.state?.activateTab
    if (tab) setMainTab(tab)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, location.key])

  const selectTab = (id) => setMainTab(id)

  return (
    <section id="work" style={{
      position: 'relative', overflow: 'hidden',
      padding: 'clamp(60px,9vw,104px) 0 clamp(64px,9vw,108px)',
      background: 'linear-gradient(135deg,#0a0e18 0%,#0c1120 55%,#0a1520 100%)',
    }}>
      <ParallaxLayer speed={0.22} style={{
        position: 'absolute', top: '-20%', right: '-15%',
        width: '65vw', height: '65vw', pointerEvents: 'none',
      }}>
        <div aria-hidden="true" style={{
          width: '100%', height: '100%',
          background: 'radial-gradient(ellipse at center,rgba(15,120,100,0.18) 0%,rgba(10,80,80,0.1) 35%,transparent 70%)',
          borderRadius: '50%', filter: 'blur(60px)', transform: 'translateZ(0)',
        }} />
      </ParallaxLayer>

      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 clamp(16px,4vw,32px)', position: 'relative', zIndex: 1 }}>

        <motion.div
          className="work-header-centered"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.65, ease: [0.22,1,0.36,1] }}
        >
          <Eyebrow centered>Our Work</Eyebrow>
          <h2 className="font-display work-heading">Our Projects</h2>
        </motion.div>

        {/* ── Top-level tabs ──────────────────────────────────────── */}
        <div className="scroll-hint-wrap" style={{ marginBottom: 'clamp(24px,3.5vw,36px)' }}>
          <motion.div
            ref={tabsScrollRef}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.05, ease: [0.22,1,0.36,1] }}
            className="filter-row work-tabs-centered"
          >
            {FILTER_CATEGORIES.map(cat => (
              cat.id === 'thumbnails'
                ? <Pill key={cat.id} as={Link} to="/library" label={cat.label} active={false} />
                : <Pill key={cat.id} label={cat.label} active={mainTab === cat.id} onClick={() => selectTab(cat.id)} />
            ))}
          </motion.div>
          <ScrollHint show={showTabsHint} />
        </div>

        {/* ══════════════ ALL TAB ══════════════ */}
        {mainTab === 'all' && (
          <motion.div key="all" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <AllTabHighlights
              onGoToShortVideoTab={() => selectTab('short-video-editing')}
              onGoToVideoTab={(subId) => { setVideoInitialSub(subId); selectTab('video') }}
            />
          </motion.div>
        )}

        {/* ══════════════ VIDEO TAB ══════════════ */}
        {mainTab === 'video' && (
          <motion.div key="video" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <VideoWorkGrid initialSub={videoInitialSub} />
          </motion.div>
        )}

        {/* ══════════════ SERVICE TABS ══════════════
            Each individual service (see SERVICES in @constants) gets its
            own pill in the tab row above. Selecting one renders just that
            service's own card, reusing ServicesGrid via the onlyId prop. */}
        {SERVICES.some(s => s.id === mainTab) && (
          <motion.div key={mainTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <ServicesGrid onlyId={mainTab} />
          </motion.div>
        )}

        {/* ══════════════ SHORT VIDEO EDITING TAB ══════════════ */}
        {mainTab === 'short-video-editing' && (
          <motion.div key="short-video-editing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <ShortVideoEditingGrid />
          </motion.div>
        )}

      </div>
    </section>
  )
}
