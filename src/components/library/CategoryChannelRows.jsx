/**
 * CategoryChannelRows — renders EVERY thumbnail belonging to one channel,
 * inside an individual category page.
 *
 *   row:  [ image ][ image ][ brief ]
 *   row:  [ image ][ image ][ brief ]
 *   ...
 *   last row (odd image left over):
 *         [ image ][        brief (2x width)        ]
 *
 * Each row is its own independent card (no shared outer wrapper merges
 * them into one gallery). The brief has NO "View Project" button — this
 * is a detail page, not a link to somewhere else.
 */

import { memo } from 'react'
import { motion } from 'framer-motion'
import SmartImage from '@components/common/SmartImage'
import { imgSrc, imgFallback } from '@utils/helpers'

const chunkPairs = images => {
  const rows = []
  for (let i = 0; i < images.length; i += 2) rows.push(images.slice(i, i + 2))
  return rows
}

const Brief = ({ channel, tags, count }) => (
  <div className="pf-panel">
    <h3 className="pf-title font-display">{channel.name}</h3>
    {channel.brief && <p className="pf-desc">{channel.brief}</p>}
    {tags.length > 0 && (
      <div className="pf-tags">
        {tags.map(tag => (
          <span key={tag} className="pf-tag font-mono">{tag}</span>
        ))}
      </div>
    )}
    <div className="pf-foot">
      <span className="pf-count font-mono">
        {count} thumbnail{count !== 1 ? 's' : ''}
      </span>
    </div>
  </div>
)

const CategoryChannelRows = memo(({ channel, revealDelay = 0, onImageClick }) => {
  const images = channel.images
  const count  = images.length
  const tags   = [channel.type, channel.ytChannel].filter(Boolean)
  const rows   = chunkPairs(images)

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: revealDelay, ease: [0.22, 1, 0.36, 1] }}
      className="pf-channel"
    >
      {rows.map((pair, rowIdx) => {
        const isOdd = pair.length === 1
        const baseIndex = rowIdx * 2

        return (
          <div className={`pf-row${isOdd ? ' pf-row-odd' : ''}`} key={rowIdx}>
            {pair.map((img, i) => (
              <div
                className="pf-img"
                key={i}
                onClick={() => onImageClick(channel, baseIndex + i)}
                role="button"
                tabIndex={0}
              >
                <span className="pf-img-num font-mono">
                  {String(baseIndex + i + 1).padStart(2, '0')}
                </span>
                <SmartImage
                  src={imgSrc(img)}
                  fallbackSrc={imgFallback(img)}
                  alt={`${channel.name} thumbnail ${baseIndex + i + 1}`}
                  style={{ position: 'absolute', inset: 0 }}
                />
              </div>
            ))}

            <Brief channel={channel} tags={tags} count={count} />
          </div>
        )
      })}
    </motion.section>
  )
})

CategoryChannelRows.displayName = 'CategoryChannelRows'
export default CategoryChannelRows
