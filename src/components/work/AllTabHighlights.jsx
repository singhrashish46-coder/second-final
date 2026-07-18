/**
 * AllTabHighlights — the content of WorkSection's "All" tab.
 *
 * Shows, in one glance: 2 thumbnails, 2 short-form video edits, and 1
 * video each from the "Exercise" and "Fact Channel" video sub-sections.
 *
 * PINNED, not "whatever comes first": the 2 thumbnails are pinned to
 * specific categories (see THUMB_HIGHLIGHT_CATEGORIES below) instead of
 * just slicing the live array, so this row always shows the *same* two
 * pieces of work — it won't silently swap to something else just
 * because Drive returned images in a different order on a given load.
 * The Exercise / Fact Channel videos are already fixed the same way
 * (data/videoWork.js is static, not Drive-fetched). Only the 2 short-form
 * edits still come from the live Drive feed, since that's literally
 * where that content lives — but they're de-duplicated by id so the
 * same clip never appears twice here.
 *
 * NAVIGATION, not a popup: clicking any card here jumps straight to
 * that item's real home — a thumbnail opens its category in the
 * Thumbnail Library, a short edit opens the Short Video Editing tab,
 * and an Exercise/Fact Channel video opens the Video tab already on
 * that sub-section. Nothing opens in a lightbox on top of this page.
 *
 * Reuses existing visuals only — the .svv-grid / .svv-card classes
 * already defined for the Short Video Editing tab. No new CSS.
 */

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useDriveLibrary } from '@contexts/DriveLibraryContext'
import useShortFormVideos from '@hooks/useShortFormVideos'
import useTiltHover from '@hooks/useTiltHover'
import SmartImage from '@components/common/SmartImage'
import VIDEO_SUBSECTIONS from '@data/videoWork'

const EASE = [0.22, 1, 0.36, 1]

const PlayGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M6 4l10 6-10 6V4z" fill="currentColor" />
  </svg>
)

/* The 2 fixed thumbnail categories shown here — change these ids to
   pin different work, they just need to match a THUMBNAIL_CATEGORIES /
   channelsMeta.js portfolioCategory id. */
const THUMB_HIGHLIGHT_CATEGORIES = ['pov-history', 'fitness-health']

const EXERCISE_SUB = VIDEO_SUBSECTIONS.find(s => s.id === 'exercise')
const FACT_SUB      = VIDEO_SUBSECTIONS.find(s => s.id === 'fact-channel')

/* A single reusable card — poster + title + a visible "Show All" line,
   always clickable, no hover-only affordance so it works on touch too. */
const HighlightCard = ({ img, fallbackImg, title, isVideo, onClick, delay }) => {
  const tiltRef = useTiltHover()
  return (
    <motion.button
      type="button"
      role="listitem"
      className="svv-card"
      ref={tiltRef}
      onClick={onClick}
      aria-label={`${isVideo ? 'Play' : 'View'} ${title}`}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      <div className="svv-poster">
        <SmartImage src={img} fallbackSrc={fallbackImg} alt={title} loading="eager" />
        {isVideo && <span className="svv-play" aria-hidden="true"><PlayGlyph /></span>}
      </div>
      <span className="svv-caption font-display" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {title}
        <span style={{
          fontFamily: '"Space Mono",monospace', fontWeight: 700, fontSize: '10.5px',
          letterSpacing: '0.04em', color: '#FFD400', display: 'inline-flex', alignItems: 'center', gap: '4px',
        }}>
          Show All <span aria-hidden="true">→</span>
        </span>
      </span>
    </motion.button>
  )
}

export default function AllTabHighlights({ onGoToShortVideoTab, onGoToVideoTab }) {
  const navigate = useNavigate()
  const { thumbnails: ALL_THUMBNAILS } = useDriveLibrary()
  const { videos: shortVideos } = useShortFormVideos()

  /* 2 pinned thumbnails — one per category in THUMB_HIGHLIGHT_CATEGORIES.
     Falls back to filling from whatever else is available (still
     de-duplicated) only if a pinned category hasn't loaded yet, so the
     row never sits empty while Drive catches up. */
  const highlightThumbs = useMemo(() => {
    const picks = []
    for (const catId of THUMB_HIGHLIGHT_CATEGORIES) {
      const found = ALL_THUMBNAILS.find(t => t.portfolioCategory === catId)
      if (found && !picks.some(p => p.id === found.id)) picks.push(found)
    }
    if (picks.length < 2) {
      for (const t of ALL_THUMBNAILS) {
        if (picks.length >= 2) break
        if (!picks.some(p => p.id === t.id)) picks.push(t)
      }
    }
    return picks.slice(0, 2)
  }, [ALL_THUMBNAILS])

  /* 2 short-form edits — de-duplicated by id, first 2 of the live feed. */
  const highlightShortVideos = useMemo(() => {
    const seen = new Set()
    const picks = []
    for (const v of shortVideos) {
      if (picks.length >= 2) break
      if (seen.has(v.id)) continue
      seen.add(v.id)
      picks.push(v)
    }
    return picks
  }, [shortVideos])

  if (highlightThumbs.length === 0 && highlightShortVideos.length === 0 && !EXERCISE_SUB && !FACT_SUB) return null

  return (
    <div className="svv-grid" role="list">
      {highlightThumbs.map((thumb, i) => (
        <HighlightCard
          key={thumb.id}
          img={thumb.src}
          fallbackImg={thumb.fallbackSrc}
          title={thumb.category}
          isVideo={false}
          delay={i * 0.06}
          onClick={() => navigate(`/library?category=${thumb.portfolioCategory}`)}
        />
      ))}

      {highlightShortVideos.map((video, i) => (
        <HighlightCard
          key={video.id}
          img={video.poster}
          fallbackImg={video.posterFallback}
          title={video.title}
          isVideo
          delay={(highlightThumbs.length + i) * 0.06}
          onClick={() => onGoToShortVideoTab?.()}
        />
      ))}

      {EXERCISE_SUB?.videos?.[0] && (
        <HighlightCard
          key={EXERCISE_SUB.videos[0].id}
          img={EXERCISE_SUB.videos[0].poster}
          fallbackImg={EXERCISE_SUB.videos[0].posterFallback}
          title={EXERCISE_SUB.videos[0].title}
          isVideo
          delay={(highlightThumbs.length + highlightShortVideos.length) * 0.06}
          onClick={() => onGoToVideoTab?.(EXERCISE_SUB.id)}
        />
      )}

      {FACT_SUB?.videos?.[0] && (
        <HighlightCard
          key={FACT_SUB.videos[0].id}
          img={FACT_SUB.videos[0].poster}
          fallbackImg={FACT_SUB.videos[0].posterFallback}
          title={FACT_SUB.videos[0].title}
          isVideo
          delay={(highlightThumbs.length + highlightShortVideos.length + 1) * 0.06}
          onClick={() => onGoToVideoTab?.(FACT_SUB.id)}
        />
      )}
    </div>
  )
}
