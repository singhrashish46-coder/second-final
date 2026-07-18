/**
 * LibraryPage — the Thumbnail Library (route: /library).
 *
 * Pills bar — "All" + the 10 named sub-categories — gives direct access
 * to any section without going through a card first.
 *
 * Two views, toggled in place (URL stays at /library):
 *
 *  1. OVERVIEW ("All" pill, default) — lightweight tiles, one per
 *     category: title, description, total thumbnail count and a
 *     "View Project" CTA. No preview thumbnails here — just a clean
 *     directory. Clicking a tile (or its CTA) opens that exact
 *     category. `pf-list` / `PortfolioCard`.
 *
 *  2. CATEGORY DETAIL (any named pill, or via "View Project") — shows
 *     EVERY channel that belongs to that category, and for each
 *     channel, ALL of its thumbnails in paired rows (image, image,
 *     brief), via `CategoryChannelRows`. No "View Project" button here.
 *
 * IMPORTANT — every view (the overview + all 10 category details) is
 * mounted ONCE and stays mounted for the life of the page; switching
 * between them toggles plain CSS `display`, it never unmounts anything.
 * Swapping views used to be conditional JSX (only the active one
 * existed in the tree), which meant every SmartImage inside it was
 * destroyed and recreated on every switch — forcing a full reload of
 * every thumbnail from Drive again, which is what was causing images
 * to intermittently vanish when navigating between sections. Keeping
 * everything mounted means an image that has already loaded just stays
 * loaded, no matter how many times you switch tabs.
 *
 * Fully data-driven: categories come from THUMBNAIL_CATEGORIES,
 * channels + images come from channelsMeta.js / channels.js — adding
 * either never touches this file.
 */

import { useState, useMemo, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PortfolioCard         from '@components/library/PortfolioCard'
import CategoryDetail        from '@components/library/CategoryDetail'
import ThumbnailLightbox     from '@components/work/ThumbnailLightbox'
import DriveStatus           from '@components/common/DriveStatus'
import ScrollHint            from '@components/common/ScrollHint'
import useScrollHint         from '@hooks/useScrollHint'
import { useDriveLibrary } from '@contexts/DriveLibraryContext'
import { THUMBNAIL_CATEGORIES } from '@constants'

const Pill = ({ label, active, onClick, count }) => (
  <button type="button" onClick={onClick} className={`lib-pill${active ? ' active' : ''}`}>
    {label}
    {typeof count === 'number' && <span className="lib-pill-count">{count}</span>}
  </button>
)

export default function LibraryPage() {
  /* activeCatId lives in the URL (?category=pov-history) rather than only
     in local state, so a direct link — e.g. from the homepage's 2-image
     preview — lands the visitor straight on that exact category, and the
     URL stays shareable / back-button friendly. null = "All" overview. */
  const [searchParams, setSearchParams] = useSearchParams()
  const activeCatId = searchParams.get('category')
  const [lbState, setLbState]         = useState(null)
  const { channels: CHANNELS, thumbnails: ALL_THUMBNAILS, loading, error } = useDriveLibrary()
  const { ref: pillsScrollRef, showHint: showPillsHint } = useScrollHint()

  const channelsWithData = useMemo(() => CHANNELS.filter(ch => ch.images.length > 0), [CHANNELS])

  const countFor = useCallback(
    catId => channelsWithData
      .filter(ch => ch.portfolioCategory === catId)
      .reduce((sum, ch) => sum + ch.images.length, 0),
    [channelsWithData]
  )

  const previewFor = useCallback(
    catId => channelsWithData
      .filter(ch => ch.portfolioCategory === catId)
      .flatMap(ch => ch.images)
      .slice(0, 8), // extra candidates beyond the 2 shown — see PortfolioCard
    [channelsWithData]
  )

  /* ── Overview data: one card per category, 2 fetched preview images ── */
  const categoryEntries = useMemo(() => {
    return THUMBNAIL_CATEGORIES
      .map(cat => ({ category: cat, count: countFor(cat.id), previewImages: previewFor(cat.id) }))
      .filter(entry => entry.count > 0)
  }, [countFor, previewFor])

  /* ── Every category's own images, precomputed once — each renders in
     its own permanently-mounted panel below, shown/hidden with CSS. ── */
  const categoryPanels = useMemo(
    () => THUMBNAIL_CATEGORIES
      .map(cat => ({
        category: cat,
        images: channelsWithData
          .filter(ch => ch.portfolioCategory === cat.id)
          .flatMap(ch => ch.images),
      }))
      .filter(panel => panel.images.length > 0),
    [channelsWithData]
  )

  const openCategory   = useCallback(catId => setSearchParams(catId ? { category: catId } : {}), [setSearchParams])
  const backToOverview = useCallback(() => setSearchParams({}), [setSearchParams])

  const handleImageClick = useCallback((catId, index = 0) => {
    const thumbnails = ALL_THUMBNAILS.filter(t => t.portfolioCategory === catId)
    setLbState({ thumbnails, index })
  }, [ALL_THUMBNAILS])

  return (
    <main className="lib-page">
      <div aria-hidden="true" className="lib-glow" />

      <div className="lib-wrap">

        {/* ── Slim top bar — back link, no headline ──────────────────── */}
        <div className="lib-topbar">
          <Link to="/#work" className="ch-back">
            <span aria-hidden="true">←</span> Back to Work
          </Link>
          <span className="lib-topbar-count font-mono">
            {ALL_THUMBNAILS.length} thumbnails
          </span>
        </div>

        {/* ── Category pills — All + every named sub-category ─────────── */}
        <div className="scroll-hint-wrap" style={{ marginBottom: 'clamp(20px,3vw,30px)' }}>
          <div ref={pillsScrollRef} className="filter-row">
            <Pill
              label="All"
              active={activeCatId === null}
              onClick={backToOverview}
              count={channelsWithData.reduce((sum, ch) => sum + ch.images.length, 0)}
            />
            {THUMBNAIL_CATEGORIES.map(cat => (
              <Pill
                key={cat.id}
                label={cat.label}
                active={activeCatId === cat.id}
                onClick={() => openCategory(cat.id)}
                count={countFor(cat.id)}
              />
            ))}
          </div>
          <ScrollHint show={showPillsHint} />
        </div>

        {loading || error ? (
          <DriveStatus loading={loading} error={error} />
        ) : (
          <>
            {/* ── OVERVIEW: category tiles — always mounted ───────────── */}
            <div style={{ display: activeCatId ? 'none' : 'block' }}>
              {categoryEntries.length > 0 ? (
                <div className="pf-list">
                  {categoryEntries.map(({ category, count, previewImages }) => (
                    <PortfolioCard
                      key={category.id}
                      category={category}
                      count={count}
                      previewImages={previewImages}
                      onView={openCategory}
                    />
                  ))}
                </div>
              ) : (
                <p className="lib-empty">No projects yet</p>
              )}
            </div>

            {/* ── CATEGORY DETAIL — one panel per category, all always
                 mounted, only the active one visible ──────────────── */}
            {categoryPanels.map(({ category, images }) => (
              <div
                key={category.id}
                style={{ display: activeCatId === category.id ? 'block' : 'none' }}
              >
                <CategoryDetail
                  category={category}
                  images={images}
                  onImageClick={(i) => handleImageClick(category.id, i)}
                />
              </div>
            ))}
          </>
        )}

      </div>

      <ThumbnailLightbox
        thumbnails={lbState?.thumbnails ?? []}
        startIndex={lbState?.index ?? 0}
        isOpen={Boolean(lbState)}
        onClose={() => setLbState(null)}
      />
    </main>
  )
}
