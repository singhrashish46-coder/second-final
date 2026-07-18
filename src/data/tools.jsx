/**
 * tools.js — shared tool-tile data (icon artwork + mastery %).
 *
 * Icons are custom-built tiles (color + lettering in each app's brand
 * palette), not pulled-in official logo artwork — same "own SVG glyph"
 * approach already used for the Services tiles, so this never depends on
 * an external image/network request and can never show up broken.
 *
 * Used by:
 *   - ToolsSection.jsx  — the full "My Favorite Tools" section
 *   - Hero.jsx           — a compact, scaled-down strip of the same tiles
 *
 * Kept in its own data file (rather than exported alongside a component)
 * so both can import the exact same artwork with no duplication/drift,
 * and so component files stay Fast-Refresh-friendly (only exporting
 * components).
 */

export const TOOLS = [
  {
    id: 'canva',
    name: 'Canva',
    mastery: 100,
    tile: (
      <div className="tool-tile" style={{ background: 'linear-gradient(135deg,#00C4CC 0%,#00A8E8 35%,#7D2AE8 100%)' }}>
        <span style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: '22px', color: '#fff' }}>
          Canva
        </span>
      </div>
    ),
  },
  {
    id: 'photoshop',
    name: 'Photoshop',
    mastery: 95,
    tile: (
      <div className="tool-tile" style={{ background: '#001E36' }}>
        <span style={{ fontFamily: '"Syne",sans-serif', fontWeight: 800, fontSize: '30px', color: '#31A8FF' }}>Ps</span>
      </div>
    ),
  },
  {
    id: 'illustrator',
    name: 'Illustrator',
    mastery: 85,
    tile: (
      <div className="tool-tile" style={{ background: '#330000' }}>
        <span style={{ fontFamily: '"Syne",sans-serif', fontWeight: 800, fontSize: '30px', color: '#FF9A00' }}>Ai</span>
      </div>
    ),
  },
  {
    id: 'lightroom',
    name: 'Lightroom',
    mastery: 100,
    tile: (
      <div className="tool-tile" style={{ background: '#001E36' }}>
        <span style={{ fontFamily: '"Syne",sans-serif', fontWeight: 800, fontSize: '30px', color: '#31C5F4' }}>Lr</span>
      </div>
    ),
  },
  {
    id: 'coreldraw',
    name: 'CorelDRAW',
    mastery: 85,
    tile: (
      <div className="tool-tile" style={{ background: '#F5F5F0' }}>
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
          <path d="M17 3c-3.5 6-3.5 22-3.5 22" stroke="#00A651" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M17 3c1.6 6 1.6 22 1.6 22" stroke="#F7941D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M17 3c5 5 6 16 6 16" stroke="#EC008C" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M17 3c-5 5-6 16-6 16" stroke="#00AEEF" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="14.5" y="24" width="5" height="3" rx="0.8" fill="#6D6E71" />
        </svg>
        <span style={{ fontFamily: '"Inter",sans-serif', fontWeight: 800, fontSize: '9.5px', letterSpacing: '-0.01em', color: '#1a1a1a', marginTop: '4px' }}>
          CorelDRAW
        </span>
      </div>
    ),
  },
  {
    id: 'picsart',
    name: 'PicsArt',
    mastery: 100,
    tile: (
      <div className="tool-tile" style={{ background: 'linear-gradient(135deg,#7D2AE8 0%,#C13584 50%,#00C4CC 100%)' }}>
        <span style={{ fontFamily: '"Syne",sans-serif', fontWeight: 800, fontSize: '32px', color: '#fff' }}>P</span>
      </div>
    ),
  },
]

export default TOOLS
