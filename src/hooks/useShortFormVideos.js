/**
 * useShortFormVideos — fetches the Short Video Editing tab's videos once
 * and caches them in sessionStorage, same pattern as DriveLibraryContext
 * (15-minute TTL, only cache non-empty results). Kept as its own small
 * hook rather than a new global context, since only one tab needs this
 * data — no changes to App.jsx or the existing DriveLibraryProvider.
 */

import { useState, useEffect } from 'react'
import { fetchShortFormVideos } from '@data/driveVideoApi'

const CACHE_KEY = 'short-video-cache-v1'
const CACHE_TTL_MS = 1000 * 60 * 15 // 15 minutes

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { videos, timestamp } = JSON.parse(raw)
    if (Date.now() - timestamp > CACHE_TTL_MS) return null
    return videos
  } catch {
    return null
  }
}

function writeCache(videos) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ videos, timestamp: Date.now() }))
  } catch {
    // storage full/unavailable — not fatal, just skip caching
  }
}

export default function useShortFormVideos() {
  const cached = readCache()

  const [videos, setVideos]   = useState(cached || [])
  const [loading, setLoading] = useState(!cached)
  const [error, setError]     = useState(null)

  useEffect(() => {
    if (cached) return // instant from cache — skip the network round-trip

    let cancelled = false
    setLoading(true)
    setError(null)

    fetchShortFormVideos()
      .then((v) => {
        if (cancelled) return
        setVideos(v)
        if (v.length > 0) writeCache(v)
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('[ShortFormVideos] fetch failed:', err.message)
          setError(err.message || 'Failed to load videos from Drive')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { videos, loading, error }
}
