/**
 * Preloader — a fluid loading screen shown once, on the initial hard
 * page load only. `App` (and therefore this component's parent) never
 * remounts during client-side navigation between Home and Library, so
 * this simply disappears after its first run and is never seen again
 * for the rest of the session.
 *
 * Resolves as soon as web fonts are ready, with a hard MAX_MS ceiling
 * so a slow network never leaves a visitor stuck behind it, and a
 * MIN_MS floor so it doesn't just flash on a fast connection.
 */
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const MIN_MS = 550
const MAX_MS = 2600

const Preloader = () => {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const start = Date.now()
    let settled = false

    const finish = () => {
      if (settled) return
      settled = true
      const wait = Math.max(0, MIN_MS - (Date.now() - start))
      window.setTimeout(() => setVisible(false), wait)
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(finish).catch(finish)
    } else {
      finish()
    }
    const ceiling = window.setTimeout(finish, MAX_MS)
    return () => window.clearTimeout(ceiling)
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed', inset: 0, zIndex: 100000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#05070C',
          }}
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}
          >
            <span style={{
              fontFamily: '"Syne", sans-serif', fontWeight: 800, fontSize: '16px',
              letterSpacing: '-0.02em', color: '#fff',
            }}>
              Stupid<span style={{ color: '#F5C20A' }}>designer</span>
            </span>
            <span className="preloader-bar">
              <span className="preloader-bar-fill" />
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Preloader
