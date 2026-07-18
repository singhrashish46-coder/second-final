/**
 * SmartImage — the one place image loading/error handling lives.
 *
 * Every thumbnail in this app ultimately comes from Google Drive, fetched
 * live at runtime. That means, unlike a locally-bundled asset, it can be
 * slow (first paint) or occasionally fail (Drive CDN hiccup, or a file
 * Drive hasn't generated a thumbnail preview for). SmartImage handles
 * every case the same way everywhere it's used:
 *
 *   1. LOADING     — a soft shimmer skeleton fills the frame until the
 *                    image actually paints, so nothing pops in jarringly
 *                    and the layout never shifts.
 *   2. RETRY CHAIN — if a URL fails, retry the same URL once (clears a
 *                    one-off CDN blip), then walk every fallback
 *                    candidate in `fallbackSrc` (different Google CDN
 *                    paths for the same file) in order.
 *   3. SELF-HEAL   — if every candidate fails, don't give up permanently:
 *                    a file Drive is still generating a preview for often
 *                    becomes available within a few minutes, so the whole
 *                    chain is quietly retried a few more times on a
 *                    growing interval before finally settling on the
 *                    branded placeholder.
 *
 * Usage is a drop-in replacement for <img>:
 *   <SmartImage src={thumb.src} fallbackSrc={thumb.fallbackSrc} alt="..." />
 *   <SmartImage src={thumb.src} fallbackSrc={[url1, url2]} alt="..." />
 */

import { useState, useEffect, useRef, memo, forwardRef } from 'react'

const PLACEHOLDER = '/assets/logo.png'
// URLs that have successfully loaded at least once this session. A
// component remounting (e.g. navigating from the homepage to /library
// and back — different routes fully unmount/remount their content) used
// to make every image restart from scratch: shimmer again, retry chain
// again, and if Drive so much as hiccuped on that retry, the image would
// appear to "disappear" even though it had already loaded fine seconds
// earlier. Since the browser's own HTTP cache almost always still has
// the bytes, we can trust a previously-successful URL to load again
// near-instantly — so we skip straight to the loaded state instead of
// re-running the whole loading/shimmer/retry cycle for no reason.
const loadedUrls = new Set()
// Background self-heal schedule (ms) after the whole chain fails once —
// short at first in case it was just a slow thumbnail-generation job,
// spacing out further so a permanently broken file doesn't hammer Drive.
const HEAL_DELAYS = [15_000, 45_000, 120_000, 300_000]

const toList = (fallbackSrc) => {
  if (!fallbackSrc) return []
  return Array.isArray(fallbackSrc) ? fallbackSrc.filter(Boolean) : [fallbackSrc]
}

const bust = (url) => url + (url.includes('?') ? '&' : '?') + '_r=' + Date.now()

/** Pulls a Drive file ID out of any of our three known URL shapes, so a
 *  failed load can be turned into a direct "open this file in Drive" link
 *  for debugging — instead of just "an image somewhere failed". */
const extractDriveId = (url) => {
  if (!url) return null
  const patterns = [/[?&]id=([^&]+)/, /\/d\/([^/=]+)/]
  for (const re of patterns) {
    const m = url.match(re)
    if (m) return m[1]
  }
  return null
}

const SmartImage = memo(forwardRef(({
  src,
  fallbackSrc = null,
  alt = '',
  className = '',
  style = {},
  imgStyle = {},
  loading = 'lazy',
  onClick,
  onFinalError,
  ...rest
}, forwardedRef) => {
  const [phase, setPhase]           = useState(() => (src && loadedUrls.has(src)) ? 'loaded' : (src ? 'loading' : 'error'))
  const [currentSrc, setCurrentSrc] = useState(src)
  const fallbackIndex = useRef(0)
  const primaryRetried = useRef(false)
  const healAttempt    = useRef(0)
  const healTimer      = useRef(null)

  const clearHealTimer = () => {
    if (healTimer.current) {
      clearTimeout(healTimer.current)
      healTimer.current = null
    }
  }

  useEffect(() => {
    setCurrentSrc(src)
    setPhase(src ? (loadedUrls.has(src) ? 'loaded' : 'loading') : 'error')
    fallbackIndex.current = 0
    primaryRetried.current = false
    healAttempt.current = 0
    clearHealTimer()
    return clearHealTimer
  }, [src])

  const handleError = () => {
    // One quick retry on the exact same primary URL first — a lot of
    // "failures" are a one-off CDN blip, not a genuinely broken file,
    // and a cache-busted retry clears those without ever touching the
    // fallback chain.
    if (!primaryRetried.current && currentSrc === src && src) {
      primaryRetried.current = true
      const bustSrc = bust(src)
      setTimeout(() => setCurrentSrc(bustSrc), 600)
      return
    }

    const fallbacks = toList(fallbackSrc)
    if (fallbackIndex.current < fallbacks.length) {
      const next = fallbacks[fallbackIndex.current]
      fallbackIndex.current += 1
      if (next !== currentSrc) {
        setCurrentSrc(next)
        setPhase('loading')
        return
      }
    }

    // Every candidate URL failed this pass — show the placeholder now
    // (same immediate, honest feedback as before, and lets the parent
    // grid bump this slot to the end right away) but don't stop there:
    // schedule a full retry from the top in the background in case the
    // file just wasn't ready yet (Drive still generating a preview). If
    // a later retry succeeds, it swaps back to the real image on its own.
    if (currentSrc !== PLACEHOLDER) {
      setPhase('error')
      setCurrentSrc(PLACEHOLDER)
      const id = extractDriveId(src) || extractDriveId(fallbacks[0])
      console.warn(
        `[SmartImage] "${alt || 'image'}" failed this pass — retrying in background.`,
        id ? `Open directly: https://drive.google.com/file/d/${id}/view` : '',
        { src, fallbacks }
      )
      onFinalError?.()
    }

    if (healAttempt.current < HEAL_DELAYS.length) {
      const delay = HEAL_DELAYS[healAttempt.current]
      healAttempt.current += 1
      healTimer.current = setTimeout(() => {
        fallbackIndex.current = 0
        primaryRetried.current = false
        setPhase('loading')
        setCurrentSrc(bust(src))
      }, delay)
    } else {
      console.error(
        `[SmartImage] "${alt || 'image'}" still failing after background retries — likely a real Drive-side issue with this file (permission, corruption, or unsupported format).`
      )
    }
  }

  const handleLoad = () => {
    clearHealTimer()
    loadedUrls.add(currentSrc)
    setPhase(prev => (prev === 'error' ? prev : 'loaded'))
  }

  return (
    <div
      className={className}
      onClick={onClick}
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        height: '100%',
        background: '#0d1020',
        ...style,
      }}
    >
      {/* Shimmer skeleton — visible only while genuinely loading */}
      {phase === 'loading' && (
        <div aria-hidden="true" className="si-shimmer" />
      )}

      {/* Failed placeholder — small centered mark, not a broken-image icon */}
      {phase === 'error' && (
        <div aria-hidden="true" className="si-placeholder">
          <img src={PLACEHOLDER} alt="" draggable="false" />
        </div>
      )}

      {currentSrc && (
        <img
          ref={forwardedRef}
          src={currentSrc}
          alt={alt}
          loading={loading}
          draggable="false"
          onError={handleError}
          onLoad={handleLoad}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            opacity: phase === 'loaded' ? 1 : 0,
            transition: 'opacity 0.4s ease',
            ...imgStyle,
          }}
          {...rest}
        />
      )}
    </div>
  )
}))

SmartImage.displayName = 'SmartImage'
export default SmartImage
