# Stupidesigner Portfolio

Stupid name. Smart design. — React/Vite portfolio site with a live
Google Drive-powered thumbnail library.

## Run locally

```bash
npm install
cp .env.example .env      # then paste your Google Drive API key in
npm run dev
```

## One-time Google Drive setup

The thumbnail library fetches images live from Drive at runtime — no
images are bundled into the build.

1. [Google Cloud Console](https://console.cloud.google.com) → create/select a project
2. Enable the **Google Drive API** (APIs & Services → Library)
3. Create an **API key** (APIs & Services → Credentials)
4. Restrict it:
   - HTTP referrers: `stupidesigner.com/*`, `localhost:*/*`
   - API restriction: Google Drive API only
5. Put it in `.env` as `VITE_GOOGLE_DRIVE_API_KEY=...` (already gitignored)
6. Keep the Drive root folder shared "Anyone with the link — Viewer"

See `README_DRIVE_INTEGRATION.md` for the full data flow and how to add
a new client channel.

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo on [vercel.com](https://vercel.com) — it auto-detects Vite
3. **Project Settings → Environment Variables** — add:
   - `VITE_GOOGLE_DRIVE_API_KEY` = your key (same one from `.env`)
4. Deploy. `vercel.json` already handles SPA routing (`/library`, etc.)

No other config needed.

## Project structure

```
src/
  components/    UI components (common/, layout/, sections/, work/, library/)
  contexts/      DriveLibraryContext — fetches Drive data once, shares via context
  data/          driveApi.js, channelsMeta.js, driveChannelMap.js, constants
  pages/         HomePage, LibraryPage
  styles/        globals.css
```

- **Homepage** (`/`) — hero, work preview, process, testimonials, CTA
- **Thumbnail Library** (`/library`) — every category + channel, full grid.
  Deep-linkable: `/library?category=pov-history` opens straight to that
  section (used by the homepage's 2-image preview).

## Adding a new client channel

1. Create the channel's folder in the Drive root, drop images in
2. Add one line to `src/data/driveChannelMap.js`:
   `'New Channel Name': 'category-id'`

No component changes needed — see `README_DRIVE_INTEGRATION.md`.

## Adding a new "Our Projects" service / section

The Work section's tabs and cards are entirely data-driven from
`src/constants/index.js` — this is the ONLY file you touch to add,
remove, or reorder a service:

```js
export const SERVICES = [
  { id: 'your-id', title: 'Your Service Name', description: '...',
    icon: 'iconkey', accent: 'yellow' }, // 'yellow' | 'teal' | 'violet'
]
```

That's it — `FILTER_CATEGORIES` spreads `SERVICES` automatically, so the
new entry gets its own tab pill AND its own card, with zero other code
changes. If you want a custom icon glyph rather than reusing an existing
`icon` key, add one to the `ICONS` map in
`src/components/work/ServicesGrid.jsx`.

A brand-new *kind* of tab (not just another service — something with
its own custom layout, like Short Video Editing has) needs 3 small
additions instead:
1. A new component in `src/components/work/`
2. A new entry in `FILTER_CATEGORIES` in `src/constants/index.js`
3. A new `{mainTab === 'your-id' && <YourComponent />}` block in
   `src/components/sections/WorkSection.jsx`

## Animation utilities

Reusable, drop-in pieces — reach for these instead of hand-rolling new
animation code for a new section:

| Utility | Where | What it's for |
|---|---|---|
| `<ScrollReveal>` | `components/common/ScrollReveal.jsx` | fade+lift on scroll into view (already used everywhere) |
| `<KineticText text="…" />` | `components/common/KineticText.jsx` | per-letter drop-in entrance for a headline/highlight word |
| `<ParallaxLayer speed={0.25}>` | `components/common/ParallaxLayer.jsx` | scroll-linked depth for an oversized decorative glow (not for exact `inset:0` layers — see the comment in the file) |
| `useTiltHover()` | `hooks/useTiltHover.js` | pointer-tracked 3D tilt on a card; attach the returned ref. Only use on **bounded** card lists (a handful of items) — skip it on large Drive-fed grids to protect performance |
| `<Scene3D />` | `components/three/Scene3D.jsx` | the Hero's floating 3D wireframe accent — lazy-load it (`lazy(() => import(...))`) if you reuse it elsewhere, same as Hero.jsx does |

All of the above already respect `prefers-reduced-motion` and skip
themselves on touch/coarse-pointer devices where relevant — you don't
need to re-check either in your own code. The whole app is wrapped in
`<MotionConfig reducedMotion="user">` (see `App.jsx`), so any *new*
Framer Motion animation you write gets that respect for free too.

## Images not loading?

Every image in the app renders through `SmartImage`
(`src/components/common/SmartImage.jsx`), which shows a loading shimmer,
automatically retries a second Drive CDN URL on failure, and only falls
back to a small placeholder mark if both fail. If you're still seeing
broken thumbnails, it's almost always one of:

- The Drive folder isn't shared "Anyone with the link"
- The API key's HTTP referrer restriction doesn't include your domain
- The API key ran out of quota (Google Cloud Console → APIs & Services → Quotas)
