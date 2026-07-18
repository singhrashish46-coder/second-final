/**
 * CategoryShowcase — a row of category preview cards + a single CTA,
 * matching the reference design: badge label top-left, image filling
 * the card, rounded corners, and an outlined pill button underneath
 * linking to the full Thumbnail Library.
 *
 * Shows the first 5 categories that actually have images (data-driven
 * off THUMBNAIL_CATEGORIES — add an 11th category there and, once it
 * has images, it's simply eligible to appear here too). Each card picks
 * the first WORKING preview image from a small candidate pool, same
 * swap-on-error approach as PortfolioCard, so a broken Drive file never
 * shows up blank here either.
 */

import { memo, useState, useMemo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SmartImage from '@components/common/SmartImage'
import { imgSrc, imgFallback } from '@utils/helpers'

const EASE = [0.22, 1, 0.36, 1]

const ShowcaseCard = memo(({ category, candidates, index }) => {
  const [erroredIdx, setErroredIdx] = useState(() => new Set())
  const markErrored = useCallback((i) => {
    setErroredIdx((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))
  }, [])

  const pickIdx = candidates.findIndex((_, i) => !erroredIdx.has(i))
  const img = pickIdx >= 0 ? candidates[pickIdx] : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: EASE }}
    >
      <Link
        to={`/library?category=${category.id}`}
        className="showcase-card"
        aria-label={`Browse ${category.label}`}
      >
        <span className="showcase-badge font-mono">{category.label.toUpperCase()}</span>
        {img && (
          <SmartImage
            src={imgSrc(img)}
            fallbackSrc={imgFallback(img)}
            alt={category.label}
            style={{ position: 'absolute', inset: 0 }}
            imgStyle={{ objectFit: 'contain' }}
            onFinalError={() => markErrored(pickIdx)}
          />
        )}
      </Link>
    </motion.div>
  )
})
ShowcaseCard.displayName = 'ShowcaseCard'

const CategoryShowcase = ({ categories }) => {
  const featured = useMemo(() => categories.slice(0, 5), [categories])

  if (featured.length === 0) return null

  return (
    <div>
      <div className="showcase-grid">
        {featured.map(({ category, images }, i) => (
          <ShowcaseCard key={category.id} category={category} candidates={images.slice(0, 6)} index={i} />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.35, ease: EASE }}
        style={{ display: 'flex', justifyContent: 'center', marginTop: 'clamp(28px,4vw,40px)' }}
      >
        <Link to="/library" className="showcase-cta">
          Explore All Projects
          <span aria-hidden="true">→</span>
        </Link>
      </motion.div>
    </div>
  )
}

export default CategoryShowcase
