/**
 * ScrollHint — small floating "→" badge shown at the right edge of a
 * horizontally-scrollable row (mobile only, see .scroll-hint in
 * globals.css). Purely visual/aria-hidden; pairs with useScrollHint.
 */

const ScrollHint = ({ show }) => (
  <div className={`scroll-hint${show ? ' visible' : ''}`} aria-hidden="true">
    <span className="scroll-hint-arrow">→</span>
  </div>
)

export default ScrollHint
