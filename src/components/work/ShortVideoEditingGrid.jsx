/**
 * ShortVideoEditingGrid — lives inside WorkSection's "Short Video Editing"
 * tab (alongside All / Thumbnails / Video / Services), same as ServicesGrid
 * does for its tab. Not a separate homepage section.
 *
 * Fetches video files live from a public Google Drive folder (see
 * src/data/driveVideoApi.js + src/hooks/useShortFormVideos.js) and shows
 * them as poster cards. Clicking a card opens VideoLightbox — playback
 * happens INSIDE this site via an embedded iframe, never a redirect to
 * drive.google.com.
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import SmartImage from '@components/common/SmartImage'
import DriveStatus from '@components/common/DriveStatus'
import VideoLightbox from '@components/work/VideoLightbox'
import useShortFormVideos from '@hooks/useShortFormVideos'

const EASE = [0.22, 1, 0.36, 1]

const PlayGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M6 4l10 6-10 6V4z" fill="currentColor" />
  </svg>
)

export default function ShortVideoEditingGrid() {
  const { videos, loading, error } = useShortFormVideos()
  const [lightboxIdx, setLightboxIdx] = useState(null)

  if (loading || error) {
    return <DriveStatus loading={loading} error={error} label="videos" />
  }

  if (videos.length === 0) {
    return <div className="lib-empty">Short Video Editing — Coming soon</div>
  }

  return (
    <>
      <p className="work-subtitle" style={{ fontFamily: '"Inter",sans-serif', lineHeight: 1.65, color: 'rgba(245,245,247,0.696)', margin: '0 0 clamp(20px,3vw,28px)' }}>
        Fast-paced cuts, captions, and sound design for Shorts, Reels, and TikTok.
      </p>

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

      <VideoLightbox
        videos={videos}
        startIndex={lightboxIdx ?? 0}
        isOpen={lightboxIdx !== null}
        onClose={() => setLightboxIdx(null)}
      />
    </>
  )
}
