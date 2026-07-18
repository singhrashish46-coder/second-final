/**
 * ChannelRow — one row per channel in the Work section.
 *
 * Layout (the "3-grid" idea):
 *   [ preview thumb 1 ][ preview thumb 2 ]  │  [ brief ]
 *        two image grids                       auto third column
 *
 * - Shows ONLY the first 2 thumbnails of the channel as a preview.
 * - The third grid column is the brief (channel name + type + one-liner + CTA),
 *   created automatically beside the two images — no third image.
 * - Clicking anywhere on the row opens that channel's FULL library
 *   (handled by the parent via onOpen(channel.id)).
 * - If a channel happens to have only 1 image, the row gracefully shows 1.
 * - Mobile: the row stacks — 2 thumbs on top, brief underneath (see globals.css).
 */

import { memo } from 'react'
import { motion } from 'framer-motion'
import SmartImage from '@components/common/SmartImage'
import { imgSrc, imgFallback } from '@utils/helpers'

const PreviewImg = ({ img, alt, index }) => (
  <div className="ch-img">
    <span className="ch-img-num">{String(index + 1).padStart(2, '0')}</span>
    <SmartImage
      src={imgSrc(img)}
      fallbackSrc={imgFallback(img)}
      alt={alt}
      style={{ position: 'absolute', inset: 0 }}
    />
  </div>
)

const ChannelRow = memo(({ channel, onOpen, revealDelay = 0 }) => {
  const previews = channel.images.slice(0, 2)
  const single   = previews.length < 2
  const count    = channel.images.length

  const open = () => onOpen(channel.id)

  return (
    <motion.article
      onClick={open}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open() } }}
      tabIndex={0}
      role="button"
      aria-label={`${channel.name} — open full library, ${count} thumbnail${count !== 1 ? 's' : ''}`}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: revealDelay, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.992 }}
      className="ch-row"
    >
      {/* ── The two image "grids" ─────────────────────────────────── */}
      <div className={`ch-row-imgs${single ? ' single' : ''}`}>
        {previews.map((img, i) => (
          <PreviewImg key={i} img={img} alt={`${channel.name} thumbnail ${i + 1}`} index={i} />
        ))}
      </div>

      {/* ── The auto third column: brief ──────────────────────────── */}
      <div className="ch-brief">
        <div className="ch-brief-head">
          <h3 className="ch-brief-title font-display">{channel.name}</h3>
          <span className="ch-brief-type font-mono">{channel.type}</span>
        </div>

        {channel.brief && <p className="ch-brief-copy">{channel.brief}</p>}

        <div className="ch-brief-foot">
          <span className="ch-brief-count font-mono">
            {count} thumbnail{count !== 1 ? 's' : ''}
          </span>
          <span className="ch-brief-cta">
            View full library <span className="ch-brief-arrow" aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </motion.article>
  )
})

ChannelRow.displayName = 'ChannelRow'
export default ChannelRow
