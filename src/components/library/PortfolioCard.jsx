/**
 * PortfolioCard — one CATEGORY card in the Thumbnail Library "All" view.
 *
 * LEFT  — exactly 2 thumbnails, fixed 16:9 ratio, equal height, side by
 *         side. `previewImages` carries a few extra candidates beyond
 *         those 2 (see LibraryPage's previewFor) — if one of the first
 *         two genuinely fails to load, it's swapped for the next
 *         candidate instead of showing a broken slot up front.
 * RIGHT — category title, short description, total thumbnail count and
 *         a "View Project" CTA. Clicking the card (or the CTA) opens
 *         that exact category's full page (every thumbnail, paired rows).
 *
 * Fully data-driven — driven entirely by THUMBNAIL_CATEGORIES +
 * channelsMeta.js + the thumbnail folders.
 */

import { memo, useState, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import SmartImage from '@components/common/SmartImage'
import { imgSrc, imgFallback } from '@utils/helpers'

const PortfolioCard = memo(({ category, previewImages, count, onView }) => {
  // Indices (into previewImages) that failed every fallback — skipped
  // when picking which 2 to show, instead of just showing them broken.
  const [erroredIdx, setErroredIdx] = useState(() => new Set())
  const markErrored = useCallback((i) => {
    setErroredIdx((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))
  }, [])

  const shownIdx = useMemo(
    () => previewImages.map((_, i) => i).filter((i) => !erroredIdx.has(i)).slice(0, 2),
    [previewImages, erroredIdx]
  )

  const single = shownIdx.length < 2
  const open   = () => onView(category.id)

  return (
    <motion.article
      onClick={open}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open() } }}
      tabIndex={0}
      role="button"
      aria-label={`${category.label} — open category, ${count} thumbnail${count !== 1 ? 's' : ''}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.992 }}
      className="pf-card"
    >
      {/* ── LEFT: exactly 2 (working) thumbnails ────────────────────── */}
      <div className={`pf-imgs${single ? ' single' : ''}`}>
        {shownIdx.map((i) => (
          <div className="pf-img" key={i}>
            <SmartImage
              src={imgSrc(previewImages[i])}
              fallbackSrc={imgFallback(previewImages[i])}
              alt={`${category.label} thumbnail ${i + 1}`}
              style={{ position: 'absolute', inset: 0 }}
              onFinalError={() => markErrored(i)}
            />
          </div>
        ))}
      </div>

      {/* ── RIGHT: brief panel ──────────────────────────────────────── */}
      <div className="pf-panel">
        <h3 className="pf-title font-display">{category.label}</h3>

        {category.description && <p className="pf-desc">{category.description}</p>}

        <div className="pf-foot">
          <span className="pf-count font-mono">
            {count} thumbnail{count !== 1 ? 's' : ''}
          </span>
          <motion.button
            type="button"
            className="pf-cta"
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.95 }}
            onClick={e => { e.stopPropagation(); onView(category.id) }}
          >
            View Project <span aria-hidden="true">→</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  )
})

PortfolioCard.displayName = 'PortfolioCard'
export default PortfolioCard
