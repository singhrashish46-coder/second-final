/**
 * CategoryDetail — the redesigned category page: a premium agency-style
 * two-column layout.
 *
 *   ┌───────────────────────────┬──────────────────┐
 *   │  THUMBNAIL GRID (≈60%)     │  BRIEF (≈40%)     │
 *   │  2 cols · 16:9 · equal     │  sticky panel     │
 *   │  [img][img]                │  heading          │
 *   │  [img][img]                │  subtitle         │
 *   │  [img][img]                │  overview         │
 *   │  ...                       │  goal             │
 *   │                            │  expected results │
 *   │                            │  key benefits     │
 *   │                            │  conclusion       │
 *   └───────────────────────────┴──────────────────┘
 *
 * Every category renders its OWN brief — the copy is pulled from
 * categoryBriefs.js by category id, so each panel is custom to its style.
 *
 * Layout is 100% CSS Grid + minmax(0,…) + aspect-ratio, so it never
 * overflows, never shifts, and adapts to any number of thumbnails.
 * On mobile it stacks: grid first, brief second.
 *
 * Animations are deliberately subtle here (Phase 1): a container fade,
 * per-thumbnail fade-up on scroll, and a soft brief reveal. The sticky
 * wrapper itself carries NO transform (only its inner content animates),
 * so position:sticky is never broken.
 */

import { memo, useState, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import { getCategoryBrief } from '@data/categoryBriefs'
import SmartImage from '@components/common/SmartImage'
import { imgSrc, imgFallback } from '@utils/helpers'

const EASE = [0.22, 1, 0.36, 1]

const CategoryDetail = memo(({ category, images = [], onImageClick }) => {
  const brief = getCategoryBrief(category.id)

  // Thumbnails that genuinely fail to load (every Drive URL exhausted —
  // see SmartImage) get pushed to the end of the grid instead of sitting
  // in a front slot forever. Tracked by original index so a reorder here
  // never affects which image the lightbox opens on click.
  const [erroredIdx, setErroredIdx] = useState(() => new Set())
  const markErrored = useCallback((i) => {
    setErroredIdx((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))
  }, [])

  const order = useMemo(() => {
    const ok = [], bad = []
    images.forEach((_, i) => (erroredIdx.has(i) ? bad : ok).push(i))
    return [...ok, ...bad]
  }, [images, erroredIdx])

  return (
    <motion.section
      className="cat-detail"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {/* ── LEFT: thumbnail grid ─────────────────────────────────────── */}
      <div className="cat-grid">
        {order.map((i, pos) => {
          const img = images[i]
          return (
            <motion.button
              type="button"
              layout
              className="cat-thumb"
              key={i}
              onClick={() => onImageClick?.(i)}
              aria-label={`${category.label} thumbnail ${i + 1}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: (pos % 2) * 0.06, ease: EASE }}
            >
              <span className="cat-thumb-num font-mono">
                {String(i + 1).padStart(2, '0')}
              </span>
              <SmartImage
                src={imgSrc(img)}
                fallbackSrc={imgFallback(img)}
                alt={`${category.label} thumbnail ${i + 1}`}
                style={{ position: 'absolute', inset: 0 }}
                onFinalError={() => markErrored(i)}
              />
            </motion.button>
          )
        })}
      </div>

      {/* ── RIGHT: sticky brief panel (wrapper has NO transform) ─────── */}
      <aside className="cat-brief">
        <motion.div
          className="cat-brief-inner"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="cat-brief-eyebrow font-mono">The Brief</span>
          <h2 className="cat-brief-title font-display">{category.label}</h2>

          {brief ? (
            <>
              {brief.subtitle && (
                <p className="cat-brief-subtitle">{brief.subtitle}</p>
              )}
              {brief.overview && (
                <p className="cat-brief-overview">{brief.overview}</p>
              )}

              {brief.goal && (
                <div className="cat-brief-block">
                  <h3 className="cat-brief-label font-mono">Goal</h3>
                  <p className="cat-brief-text">{brief.goal}</p>
                </div>
              )}

              {brief.expectedResults && (
                <div className="cat-brief-block">
                  <h3 className="cat-brief-label font-mono">Expected Results</h3>
                  <p className="cat-brief-text">{brief.expectedResults}</p>
                </div>
              )}

              {brief.benefits?.length > 0 && (
                <div className="cat-brief-block">
                  <h3 className="cat-brief-label font-mono">Key Benefits</h3>
                  <ul className="cat-brief-list">
                    {brief.benefits.map((b) => (
                      <li key={b} className="cat-brief-li">{b}</li>
                    ))}
                  </ul>
                </div>
              )}

              {brief.conclusion && (
                <p className="cat-brief-conclusion">{brief.conclusion}</p>
              )}
            </>
          ) : (
            category.description && (
              <p className="cat-brief-overview">{category.description}</p>
            )
          )}

          <div className="cat-brief-foot">
            <span className="cat-brief-count font-mono">
              {images.length} thumbnail{images.length !== 1 ? 's' : ''}
            </span>
          </div>
        </motion.div>
      </aside>
    </motion.section>
  )
})

CategoryDetail.displayName = 'CategoryDetail'
export default CategoryDetail
