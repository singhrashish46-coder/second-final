/**
 * VideoWorkGrid — lives inside WorkSection's "Video" tab.
 *
 * Adds sub-sections (a second row of pills) under the main All /
 * Thumbnails / Video / Services tabs: Exercise, Mystery & Storytelling,
 * Fact Channel, Health Channel, Whiteboard Explainer Style.
 *
 * Every video plays INSIDE the site via VideoLightbox (embedded
 * YouTube iframe in a fullscreen overlay) — clicking a card never
 * redirects to youtube.com or opens a new tab.
 *
 * Data lives in src/data/videoWork.js — add more videos there.
 *
 * Accepts an optional `initialSub` prop so another part of the page
 * (AllTabHighlights) can deep-link straight to a specific sub-section
 * — e.g. jumping here already on "Exercise" instead of the default.
 */

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import SmartImage from '@components/common/SmartImage'
import VideoLightbox from '@components/work/VideoLightbox'
import ScrollHint from '@components/common/ScrollHint'
import useScrollHint from '@hooks/useScrollHint'
import VIDEO_SUBSECTIONS from '@data/videoWork'

const EASE = [0.22, 1, 0.36, 1]

const PlayGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M6 4l10 6-10 6V4z" fill="currentColor" />
  </svg>
)

export default function VideoWorkGrid({ initialSub = null }) {
  const validInitial = initialSub && VIDEO_SUBSECTIONS.some(s => s.id === initialSub) ? initialSub : null
  const [activeSub, setActiveSub] = useState(validInitial ?? VIDEO_SUBSECTIONS[0]?.id)
  const [lightboxIdx, setLightboxIdx] = useState(null)

  const currentSub = useMemo(
    () => VIDEO_SUBSECTIONS.find(s => s.id === activeSub) ?? VIDEO_SUBSECTIONS[0],
    [activeSub]
  )
  const videos = currentSub?.videos ?? []
  const { ref: subTabsScrollRef, showHint: showSubTabsHint } = useScrollHint()

  return (
    <>
      {/* ── Sub-section pills ─────────────────────────────────────── */}
      <div className="scroll-hint-wrap" style={{ marginBottom: 'clamp(18px,2.6vw,26px)' }}>
      <div
        ref={subTabsScrollRef}
        className="filter-row filter-row-sub"
      >
        {VIDEO_SUBSECTIONS.map(sub => (
          <button
            key={sub.id}
            type="button"
            className={`work-pill work-pill-sub${activeSub === sub.id ? ' active' : ''}`}
            onClick={() => { setActiveSub(sub.id); setLightboxIdx(null) }}
          >
            {sub.label}
          </button>
        ))}
      </div>
      <ScrollHint show={showSubTabsHint} />
      </div>

      {videos.length === 0 ? (
        <div className="lib-empty">{currentSub?.label} — Coming soon</div>
      ) : (
        <div className="svv-grid" role="list">
          {videos.map((video, i) => (
            <motion.button
              type="button"
              role="listitem"
              key={video.id}
              className="svv-card"
              onClick={() => setLightboxIdx(i)}
              aria-label={`Play ${video.title}`}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: (i % 3) * 0.06, ease: EASE }}
            >
              <div className="svv-poster">
                <SmartImage
                  src={video.poster}
                  fallbackSrc={video.posterFallback}
                  alt={video.title}
                />
                <span className="svv-play" aria-hidden="true"><PlayGlyph /></span>
              </div>
              <span className="svv-caption font-display">{video.title}</span>
            </motion.button>
          ))}
        </div>
      )}

      <VideoLightbox
        videos={videos}
        startIndex={lightboxIdx ?? 0}
        isOpen={lightboxIdx !== null}
        onClose={() => setLightboxIdx(null)}
        categoryLabel={currentSub?.label ?? 'video'}
      />
    </>
  )
}
