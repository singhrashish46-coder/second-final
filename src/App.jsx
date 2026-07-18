import { useEffect, useRef, Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import { AppProvider }  from '@contexts/AppContext'
import { DriveLibraryProvider } from '@contexts/DriveLibraryContext'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import AmbientBg from '@components/background/AmbientBg'
import CursorGlow from '@components/common/CursorGlow'
import Preloader from '@components/common/Preloader'
import Navbar    from '@components/layout/Navbar'
import Footer    from '@components/layout/Footer'
import HomePage  from '@pages/HomePage'

/* Library is a heavier, media-grid-heavy page — lazy-loaded into its
   own chunk so it never adds weight to the homepage's first load. */
const LibraryPage = lazy(() => import('@pages/LibraryPage'))

/* ── Scroll position manager ───────────────────────────────────────────
 * Three real navigation cases in this app, all previously unhandled by
 * plain React Router + the browser's own scroll restoration (which
 * doesn't cooperate well with client-side route pushes or the page
 * fade transition below):
 *
 *   1. A fresh route push with no hash (e.g. the "YouTube Thumbnail Channel"
 *      pill → /library) — the window kept whatever scrollY the
 *      homepage happened to be at (often deep, since Our Projects sits
 *      far down the page), so Library could visually "open" partway
 *      down its own stacked panels instead of at the top. Now: always
 *      scroll to top on a plain push.
 *   2. A route push that DOES carry a hash (Library's "← Back to Work"
 *      link, to "/#work") — React Router's client-side push doesn't
 *      trigger the browser's native hash-scroll the way a real page
 *      load or a plain <a> tag does. Now: scroll the target section
 *      into view once it exists.
 *   3. Real browser back/forward (POP) — restores the exact scrollY
 *      the page was at before navigating away, keyed per history entry.
 *
 * Polls for a few frames after a route change rather than acting
 * immediately, since the page fade transition (PageWrapper, mode="wait")
 * delays the new route's content mounting, and LibraryPage is a lazy
 * chunk that may still be downloading.
 */
const SCROLL_POS_PREFIX = 'scrollpos:'
const MAX_ATTEMPTS = 90 // ~1.5s ceiling at 60fps — generous for a lazy chunk + fade transition

const ScrollManager = () => {
  const location = useLocation()
  const navigationType = useNavigationType()
  const currentKeyRef = useRef(location.key)
  const userInteractedRef = useRef(false)

  // Take manual control of scroll restoration once, so the browser's
  // own heuristics never fight with (or double up on) the logic below.
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      const previous = window.history.scrollRestoration
      window.history.scrollRestoration = 'manual'
      return () => { window.history.scrollRestoration = previous }
    }
  }, [])

  // Detect genuine user-initiated scrolling (wheel / touch / keyboard).
  // The restore loop below used to keep calling window.scrollTo() on every
  // frame for up to ~1.5s after ANY navigation — including the very first
  // page load, since React Router reports that as a 'POP' too. If a visitor
  // started scrolling inside that window, their scroll kept getting fought
  // and snapped back, which read as the page "redirecting to itself" while
  // scrolling. Once real input is seen, the loop below backs off instantly.
  useEffect(() => {
    const markInteracted = () => { userInteractedRef.current = true }
    window.addEventListener('wheel', markInteracted, { passive: true })
    window.addEventListener('touchstart', markInteracted, { passive: true })
    window.addEventListener('keydown', markInteracted)
    return () => {
      window.removeEventListener('wheel', markInteracted)
      window.removeEventListener('touchstart', markInteracted)
      window.removeEventListener('keydown', markInteracted)
    }
  }, [])

  // Persist the scroll position of the page being LEFT, the instant
  // location changes (i.e. before any exit animation moves anything).
  useEffect(() => {
    const leavingKey = currentKeyRef.current
    return () => {
      try {
        sessionStorage.setItem(SCROLL_POS_PREFIX + leavingKey, String(window.scrollY))
      } catch {
        // sessionStorage unavailable (private browsing, quota) — scroll
        // restoration just degrades to "no memory", nothing fatal.
      }
    }
  }, [location.key])

  useEffect(() => {
    currentKeyRef.current = location.key
    userInteractedRef.current = false // fresh navigation gets one clean shot at restoring position
    let cancelled = false
    let attempts = 0

    const readSaved = () => {
      try {
        const raw = sessionStorage.getItem(SCROLL_POS_PREFIX + location.key)
        return raw === null ? null : parseInt(raw, 10)
      } catch {
        return null
      }
    }

    const tick = () => {
      if (cancelled) return
      // The instant the visitor takes manual control, stop correcting —
      // never fight an in-progress scroll.
      if (userInteractedRef.current) return

      if (navigationType === 'POP') {
        const saved = readSaved()
        window.scrollTo({ top: saved ?? 0, left: 0, behavior: 'auto' })
        // The page-fade transition briefly keeps the OLD page's content
        // (and height) on screen — re-apply for a few more frames so the
        // final position lands correctly once the new page has settled,
        // rather than landing against a document that's about to change
        // height out from under it.
        attempts += 1
        if (attempts < 20) requestAnimationFrame(tick)
        return
      }

      if (location.hash) {
        const el = document.getElementById(location.hash.slice(1))
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return
        }
        // Target not mounted yet (lazy chunk / fade transition) — retry.
        attempts += 1
        if (attempts < MAX_ATTEMPTS) requestAnimationFrame(tick)
        return
      }

      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }

    requestAnimationFrame(tick)
    return () => { cancelled = true }
  }, [location, navigationType])

  return null
}

/* ── Scroll-progress bar (JS, cross-browser) ─────────────────────────── */
const ScrollBar = () => {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      el.style.width = total > 0 ? `${(window.scrollY / total) * 100}%` : '0%'
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <div ref={ref} aria-hidden="true" style={{
      position:'fixed', top:0, left:0, height:'2px', width:'0%',
      background:'linear-gradient(90deg,#F5C20A,#1FD1B5)',
      zIndex:9999, pointerEvents:'none', willChange:'width',
    }}/>
  )
}

/* ── Page transition wrapper ─────────────────────────────────────────── */
const PageWrapper = ({ children }) => {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{    opacity: 0, y: -4 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

const App = () => (
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <DriveLibraryProvider>
          <Preloader />
          <ScrollManager />
          <ScrollBar />
          <AmbientBg />
          <CursorGlow />
          <Navbar />
          <PageWrapper>
            <Suspense fallback={null}>
              <Routes>
                <Route path="/library" element={<LibraryPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Suspense>
          </PageWrapper>
          <Footer />
        </DriveLibraryProvider>
      </AppProvider>
    </MotionConfig>
  </BrowserRouter>
)

export default App
