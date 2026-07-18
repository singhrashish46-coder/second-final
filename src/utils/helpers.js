export const capitalise = str =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : ''

/**
 * imgSrc / imgFallback — Drive images travel through the app as either a
 * plain string (local/static assets) or a { src, fallback } object (Drive
 * images, which carry a second CDN URL to retry on failure). These two
 * helpers let every component treat both shapes identically.
 */
export const imgSrc = img => (typeof img === 'string' ? img : img?.src || '')

export const imgFallback = img => {
  if (typeof img === 'string') return null
  return [img?.fallback, img?.fallback2, img?.fallbackSrc].filter(Boolean)
}

export const isValidYtUrl = url =>
  url && (url.includes('youtube.com') || url.includes('youtu.be'))

export const ctrLabel = (value, type) => {
  if (!value) return type === 'before' ? 'CTR before' : 'CTR after'
  if (value.includes('+') || value.includes('%')) {
    return type === 'before' ? 'CTR before' : 'CTR after'
  }
  return type === 'before' ? 'Before' : 'After'
}
