/**
 * DriveLibraryContext — fetches CHANNELS + ALL_THUMBNAILS live from
 * Google Drive once, at app load, and shares it via context so both
 * WorkSection (homepage) and LibraryPage (/library) read the same data
 * without each re-fetching independently.
 *
 * This REPLACES the old static `import CHANNELS from '@data/channels'`
 * and `import ALL_THUMBNAILS from '@data/thumbnails'` — those local-file
 * scanners are no longer used. Everything else (filtering, categories,
 * lightbox, counts) works exactly as before, since the data shape is
 * unchanged.
 */

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { fetchChannels } from '@data/driveApi'
import buildThumbnails from '@data/buildThumbnails'

const DriveLibraryContext = createContext(null)

const CACHE_KEY = 'drive-library-cache-v2'
const LEGACY_CACHE_KEYS = ['drive-library-cache-v1'] // read-only fallback, never written to
// localStorage (not sessionStorage) so the cache survives across tabs and
// full browser restarts — a returning visitor gets an instant paint from
// cache instead of waiting on Drive every single time. 1 hour keeps the
// gallery reasonably fresh without refetching on every visit.
const CACHE_TTL_MS = 1000 * 60 * 60 // 1 hour

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) {
      const { channels, timestamp } = JSON.parse(raw)
      return { channels, isStale: Date.now() - timestamp > CACHE_TTL_MS }
    }
    // Nothing under the current key yet (first load after an update) —
    // fall back to sessionStorage/localStorage under the old key rather
    // than going straight to a network fetch with nothing on screen.
    // Always treated as stale so a real refetch still happens in the
    // background to replace it with the full, current dataset.
    for (const legacyKey of LEGACY_CACHE_KEYS) {
      const legacyRaw = localStorage.getItem(legacyKey) || sessionStorage.getItem(legacyKey)
      if (legacyRaw) {
        const { channels } = JSON.parse(legacyRaw)
        return { channels, isStale: true }
      }
    }
    return null
  } catch {
    return null
  }
}

function writeCache(channels) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ channels, timestamp: Date.now() }))
  } catch {
    // storage full/unavailable — not fatal, just skip caching
  }
}

export function DriveLibraryProvider({ children }) {
  const cachedEntry = readCache()
  const cached =
    cachedEntry?.channels?.some((c) => c.images.length > 0) ? cachedEntry.channels : null

  const [channels, setChannels]     = useState(cached || [])
  const [thumbnails, setThumbnails] = useState(cached ? buildThumbnails(cached) : [])
  // Only show the blocking loading state when there's nothing to paint
  // yet. If we have cached data, refetching happens quietly in the
  // background (stale-while-revalidate) so the page never re-shows a
  // loading skeleton the visitor has already scrolled past.
  const [loading, setLoading]       = useState(!cached)
  const [error, setError]           = useState(null)
  const [reloadKey, setReloadKey]   = useState(0)

  useEffect(() => {
    // Fresh cache and no explicit refetch requested — skip the network
    // round-trip entirely, cached data is already showing.
    if (reloadKey === 0 && cached && !cachedEntry.isStale) return

    let cancelled = false
    if (!cached) setLoading(true)
    setError(null)

    // Progressive streaming only applies to a genuine first load. During
    // a background cache revalidation, the fuller cached set is already
    // on screen — swapping it out for each thinner in-progress snapshot
    // would flicker the grid smaller before it grows back, so that case
    // keeps the original quiet, atomic swap-at-the-end behavior.
    const handleProgress = cached ? undefined : (partial) => {
      if (cancelled) return
      setChannels(partial)
      setThumbnails(buildThumbnails(partial))
      if (partial.length > 0) setLoading(false)
    }

    fetchChannels(undefined, handleProgress)
      .then((ch) => {
        if (cancelled) return
        const totalImages = ch.reduce((n, c) => n + c.images.length, 0)
        console.log(`[DriveLibrary] fetched ${ch.length} categories, ${totalImages} images total`)

        setChannels(ch)
        setThumbnails(buildThumbnails(ch))

        // Only cache a real, non-empty result. Caching a 0-image result
        // (e.g. a transient Drive hiccup) would keep showing "no images"
        // for the full cache window even after the real problem clears.
        if (totalImages > 0) writeCache(ch)
      })
      .catch((err) => {
        if (!cancelled) {
          const message = err.message || 'Failed to load gallery from Drive'
          console.error('[DriveLibrary] fetch failed:', message)
          // If a background revalidation fails but we already have
          // cached data on screen, keep showing it rather than blowing
          // it away with an error state.
          if (!cached) setError(message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [reloadKey])

  const refetch = useCallback(() => setReloadKey((k) => k + 1), [])

  return (
    <DriveLibraryContext.Provider value={{ channels, thumbnails, loading, error, refetch }}>
      {children}
    </DriveLibraryContext.Provider>
  )
}

export function useDriveLibrary() {
  const ctx = useContext(DriveLibraryContext)
  if (!ctx) throw new Error('useDriveLibrary must be used inside DriveLibraryProvider')
  return ctx
}

export default DriveLibraryContext
