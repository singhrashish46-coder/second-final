# Drive-powered thumbnail library — what changed

Your Work section + Library page now fetch thumbnails **live from Google
Drive** instead of scanning local files in `src/assets/thumbnails/`.
Categories, filtering, lightbox, counts — all unchanged. Only the image
source changed.

## New files

```
src/data/driveApi.js              Drive API calls + builds CHANNELS
src/data/driveChannelMap.js       Drive folder name -> portfolio category
src/data/buildThumbnails.js       flattens CHANNELS -> ALL_THUMBNAILS
src/contexts/DriveLibraryContext.jsx   fetches once, shares via context
.env.example                      API key template
```

## Changed files

- `App.jsx` — wrapped in `<DriveLibraryProvider>`
- `components/sections/WorkSection.jsx` — now reads data via `useDriveLibrary()`
  instead of `import CHANNELS from '@data/channels'`
- `pages/LibraryPage.jsx` — same swap

`src/data/channels.js` and `src/data/thumbnails.js` (the old local-file
scanners) are still in the project but **no longer imported anywhere** —
left in place as a fallback/reference, not deleted. Same for
`src/assets/thumbnails/` — your local images are untouched.

## One-time setup

1. **Google Cloud Console** → enable "Google Drive API" → create an API key
2. Restrict the key:
   - HTTP referrers: `stupidesigner.com/*`, `localhost:*/*`
   - API restriction: Google Drive API only
3. Copy `.env.example` to `.env` in your project root, paste the key in
4. `.env` should already be gitignored — double check
5. `npm install` (no new packages needed, this only uses `fetch`)
6. `npm run dev`

## Adding a new client channel later

1. Create the channel's folder in the Drive root, drop images in
2. Add one line to `src/data/driveChannelMap.js`:
   `'New Channel Name': 'category-id'`
   (category ids are in `src/constants/index.js` → `THUMBNAIL_CATEGORIES`)

That's it — no component changes needed.

## Mapping used (confirmed)

| Drive folder | Category |
|---|---|
| Stubborn Farmwife | Boomer Stories |
| BIble History | POV History |
| Steady Farmer | Boomer Stories |
| POV HiSTORY | POV History |
| ANCient ENgineer | Educational / Explainer |
| DUTCH DIARIES | Boomer Stories |
| OLD IRON | Automotive |
| Marked by Mooninght | Sleep & Mystery |
| Strenthen Mode | Fitness & Health |
| Sticky Stories | Storytelling |
| Gangster Stories | Documentary |
| Health Old People | Fitness & Health |
| Health Channle | Fitness & Health |
| SPACE DOCUMETRY | Space & Science |
| MIDNIGH MYSTIES | Sleep & Mystery |
| Candlelite Stories | Storytelling |
| ANIMAL POV | Wildlife |
| Scribble Scholar | Educational / Explainer |

## Notes

- Data is fetched once per session and cached in React state (not
  re-fetched on every tab switch within the same visit).
- Drive folder must stay shared "Anyone with the link — Viewer" — your
  root folder already is.
- Since this uses a public API key, the file list is visible to anyone
  inspecting network requests. Fine for a public portfolio.
