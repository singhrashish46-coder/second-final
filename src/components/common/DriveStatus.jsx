/**
 * DriveStatus — shown wherever Drive-fetched content would otherwise
 * silently render nothing. Two states:
 *
 *   loading — small spinner + label, shown while the initial Drive
 *             fetch is in flight.
 *   error   — the actual error message from DriveLibraryContext,
 *             plus a checklist of the usual causes. Never fails silently.
 */
const DriveStatus = ({ loading, error, label = 'thumbnails' }) => {
  if (loading) {
    return (
      <div className="lib-empty" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        <span className="drive-spinner" aria-hidden="true" />
        Loading {label} from Drive…
      </div>
    )
  }
  if (error) {
    return (
      <div className="lib-empty" style={{ borderColor: 'rgba(255,90,90,0.35)', background: 'rgba(255,90,90,0.06)', color: 'rgba(255,255,255,0.75)', textAlign: 'left', padding: 'clamp(20px,3vw,32px)' }}>
        <strong style={{ display: 'block', marginBottom: '8px', color: '#ff8a8a', textTransform: 'none', letterSpacing: 'normal', fontSize: '14px' }}>
          Couldn't load {label} from Google Drive
        </strong>
        <span style={{ display: 'block', fontSize: '11px', opacity: 0.85, marginBottom: '10px', wordBreak: 'break-word' }}>
          {error}
        </span>
        <span style={{ display: 'block', fontSize: '10.5px', opacity: 0.55, lineHeight: 1.6 }}>
          Common causes: missing VITE_GOOGLE_DRIVE_API_KEY in .env (or in Vercel's
          Environment Variables), the API key's HTTP referrer restriction not
          including this domain, the Drive API not enabled on the key's project,
          or the Drive folder not shared "Anyone with the link".
        </span>
      </div>
    )
  }
  return null
}

export default DriveStatus
