import { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext(null)

export const AppProvider = ({ children }) => {
  /* ── Branding project drawer (existing) ─────────────────────────── */
  const [drawerProject, setDrawerProject] = useState(null)
  const openDrawer  = useCallback(p  => setDrawerProject(p),   [])
  const closeDrawer = useCallback(()  => setDrawerProject(null), [])

  /* ── WorkSection's active tab, shared with Navbar ─────────────────
     WorkSection and Navbar are siblings (Navbar lives above the
     routed page content in App.jsx), so this is the lightest way for
     Navbar to know "which mode of Our Projects is showing" without
     prop-drilling through HomePage. Used to keep the 'Work' and
     'Services' nav pills mutually exclusive — both point at the same
     #work anchor, so Navbar can't tell them apart from scroll
     position alone. */
  const [workMainTab, setWorkMainTab] = useState('all')

  return (
    <AppContext.Provider value={{
      /* branding drawer */
      drawerProject, openDrawer, closeDrawer,
      isDrawerOpen: Boolean(drawerProject),
      /* Our Projects active tab */
      workMainTab, setWorkMainTab,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be inside AppProvider')
  return ctx
}

export default AppContext
