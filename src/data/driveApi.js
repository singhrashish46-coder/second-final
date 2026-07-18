/**
 * driveApi.js — talks to Google Drive (public API key, no backend).
 *
 * Walks: ROOT_FOLDER_ID -> one subfolder per real YouTube channel -> images.
 * Each subfolder is routed into one of the 10 portfolio categories via
 * driveChannelMap.js, then merged with channelsMeta.js so the final
 * output is IDENTICAL in shape to the old local-file channels.js:
 *
 *   [{ id, name, type, ytChannel, portfolioCategory, brief, images: [url, ...] }]
 *
 * SETUP (one-time):
 * 1. console.cloud.google.com -> create/select a project
 * 2. Enable "Google Drive API" (APIs & Services > Library)
 * 3. Create an API key (APIs & Services > Credentials)
 * 4. Restrict it: HTTP referrers -> stupidesigner.com (all paths),
 *    localhost (any port, for dev)
 *    API restriction -> Google Drive API only
 * 5. Add to .env (gitignored):
 *      VITE_GOOGLE_DRIVE_API_KEY=your_key_here
 * 6. Folder must stay shared "Anyone with the link — Viewer" (root already is).
 */

import META from './channelsMeta.js'
import DRIVE_CHANNEL_MAP from './driveChannelMap.js'

// Falls back to the known working key if the build environment doesn't
// have VITE_GOOGLE_DRIVE_API_KEY set (e.g. Vercel project settings never
// had it added, since .env is gitignored and never reaches the build).
// This key is restricted by HTTP referrer anyway, and ends up baked into
// the public client bundle either way once Vite embeds it — so a
// hardcoded fallback here is no less safe than the env-var path.
const API_KEY = import.meta.env.VITE_GOOGLE_DRIVE_API_KEY || 'AIzaSyDv9oHmnrTzzzCRWkttNHPAJ4htDRzhpAk'
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3/files'

export const ROOT_FOLDER_ID = '1JGqUXDNKH_UF3W63_gcTiJ-9CDq3A6qb'

/* Normalise a folder/channel name for forgiving lookups against the map
   (case + extra-space insensitive, since Drive folder names get retyped). */
const normaliseName = (name) => name.trim().toLowerCase().replace(/\s+/g, ' ')

const CHANNEL_MAP_NORMALISED = Object.fromEntries(
  Object.entries(DRIVE_CHANNEL_MAP).map(([name, categoryId]) => [
    normaliseName(name),
    categoryId,
  ])
)

function resolveCategory(driveFolderName) {
  return CHANNEL_MAP_NORMALISED[normaliseName(driveFolderName)] || null
}

export function isFolder(file) {
  return file.mimeType === 'application/vnd.google-apps.folder'
}

export function isImage(file) {
  return file.mimeType?.startsWith('image/')
}

/**
 * Build a working image URL for a Drive file — returns THREE candidates,
 * not one, because Drive's hotlink CDNs are flaky enough that relying on
 * a single URL is what caused thumbnails to intermittently fail to load:
 *
 *   src       — drive.google.com/thumbnail?id=... — Google's stable public
 *               thumbnail endpoint. Works for any file shared "Anyone with
 *               the link", doesn't depend on a session, and is the most
 *               consistently available option.
 *   fallback  — the file's own `thumbnailLink` (a lh3.googleusercontent.com
 *               URL), only returned when Google has already confirmed the
 *               file is viewable. Used as an automatic retry if `src` fails.
 *   fallback2 — drive.google.com/uc?export=view&id=... — serves the RAW
 *               file directly rather than a generated thumbnail. Covers
 *               the case that was actually breaking two previews in the
 *               library: a file Drive hasn't finished generating a
 *               thumbnail preview for yet (or won't for that file type)
 *               still fails both `src` and `fallback` above, but this
 *               endpoint doesn't need a pre-rendered thumbnail at all.
 *
 * SmartImage (src/components/common/SmartImage.jsx) tries these in order
 * and silently retries the next one on error before ever showing a
 * placeholder.
 */
export function getDriveImageUrl(file, width = 1400) {
  const src = `https://drive.google.com/thumbnail?id=${file.id}&sz=w${width}`
  const fallback = file.thumbnailLink
    ? file.thumbnailLink.replace(/=s\d+$/, `=s${width}`)
    : `https://lh3.googleusercontent.com/d/${file.id}=w${width}`
  const fallback2 = `https://drive.google.com/uc?export=view&id=${file.id}`
  return { src, fallback, fallback2 }
}

/** Small sleep helper for backoff between retries. */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * fetch() wrapped with automatic retry + exponential backoff for the
 * errors that actually happen against a live, unauthenticated Drive API
 * key under load: 429 (rate limited) and transient 5xx. Anything else
 * (404, bad key, etc.) fails fast — retrying those would just waste time.
 */
async function fetchWithRetry(url, { retries = 3, baseDelay = 400 } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url)
    if (res.ok) return res

    const retryable = res.status === 429 || res.status >= 500
    if (!retryable || attempt >= retries) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err?.error?.message || `Google Drive API error (${res.status})`)
    }
    // Exponential backoff with a little jitter so many folders retrying
    // at once don't all slam the API again on the same tick.
    await sleep(baseDelay * 2 ** attempt + Math.random() * 200)
  }
}

/**
 * Reorders folders into a round-robin sequence across categories —
 * one folder from every category, then a second folder from every
 * category that has one, and so on — instead of the raw order Drive's
 * `orderBy=name` happens to return them in.
 *
 * Why this matters: mapWithConcurrency below processes folders through
 * a flat concurrency pool in whatever order the array arrives in. With
 * the raw (alphabetical) order, a category whose folders happen to
 * sort early gets first claim on both the concurrency slots and
 * Drive's per-key rate-limit budget; categories that sort later queue
 * up behind everything else, so if the API key comes under rate-limit
 * pressure partway through, that pressure lands disproportionately on
 * whichever categories were unlucky enough to sort last — exactly the
 * "some categories fully load, a few systematically only get 1-2
 * images" pattern. Round-robin ordering means every one of the 10
 * categories has a folder in flight almost immediately, so any
 * rate-limit pressure (and any retry/backoff cost it causes) is spread
 * evenly across all categories instead of concentrated on a few.
 */
function interleaveByCategory(folders) {
  const buckets = new Map()
  for (const folder of folders) {
    const catId = resolveCategory(folder.name) ?? '__unmapped__'
    if (!buckets.has(catId)) buckets.set(catId, [])
    buckets.get(catId).push(folder)
  }
  const bucketArrays = Array.from(buckets.values())
  const interleaved = []
  for (let i = 0; interleaved.length < folders.length; i++) {
    for (const bucket of bucketArrays) {
      if (i < bucket.length) interleaved.push(bucket[i])
    }
  }
  return interleaved
}

/**
 * Runs async jobs with a concurrency cap instead of firing all of them
 * at once. A channel root can have 30-40 subfolders — requesting all of
 * them (plus every folder's own paginated listing) in one Promise.all
 * burst is what was tripping Drive's per-key rate limit, which in turn
 * either slowed the whole load down (retry storms) or, worse, silently
 * dropped whichever categories happened to lose the race. Batches of 5
 * keep well under the limit while still loading in parallel.
 */
async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length)
  let cursor = 0

  async function run() {
    while (cursor < items.length) {
      const i = cursor++
      results[i] = await worker(items[i], i)
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run))
  return results
}

/** List every direct child (file or folder) of a Drive folder, paginated. */
export async function listChildren(folderId) {
  if (!API_KEY) {
    throw new Error('Missing VITE_GOOGLE_DRIVE_API_KEY — add it to your .env file.')
  }

  const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`)
  const fields = encodeURIComponent('nextPageToken, files(id,name,mimeType,thumbnailLink)')

  let files = []
  let pageToken = ''

  do {
    const url =
      `${DRIVE_API_BASE}?q=${q}&fields=${fields}&key=${API_KEY}` +
      `&pageSize=1000&orderBy=name` +
      (pageToken ? `&pageToken=${pageToken}` : '')

    const res = await fetchWithRetry(url)
    const data = await res.json()
    files = files.concat(data.files || [])
    pageToken = data.nextPageToken || ''
  } while (pageToken)

  return files
}

/**
 * Fetches every channel folder under root, routes each into its mapped
 * portfolio category, and returns CHANNELS in the same shape the old
 * local-file channels.js produced. Folders not present in
 * driveChannelMap.js are skipped (so adding a new client channel needs
 * one line in driveChannelMap.js, nothing else).
 *
 * Uses Promise.allSettled (via mapWithConcurrency) rather than
 * Promise.all: one folder failing after retries (a genuinely dead
 * folder, a one-off Drive hiccup) no longer wipes out every other
 * category that DID load successfully — it just logs a warning and the
 * rest of the library still renders.
 *
 * `onProgress`, if given, is called with a snapshot of everything
 * resolved SO FAR every time one more folder finishes — instead of the
 * caller having to wait for every one of the (often 30-40) channel
 * folders to resolve before a single thumbnail can render. This is
 * what actually fixes thumbnails feeling like they "don't load
 * properly": previously the whole grid sat on a blocking spinner until
 * the entire batch finished, then every image popped in at once; now
 * each category appears the moment its own folder is back, and the
 * rest continue filling in behind it. Fully optional/backward
 * compatible — omit it and this behaves exactly as before.
 */
export async function fetchChannels(rootFolderId = ROOT_FOLDER_ID, onProgress) {
  const rawFolders = (await listChildren(rootFolderId)).filter(isFolder)
  const driveFolders = interleaveByCategory(rawFolders)

  const imagesByCategory = {}

  const buildSnapshot = () =>
    META
      .map((meta) => ({
        ...meta,
        portfolioCategory: meta.portfolioCategory ?? null,
        images: [...(imagesByCategory[meta.id] || [])],
      }))
      .filter((ch) => ch.images.length > 0)

  await mapWithConcurrency(driveFolders, 3, async (folder) => {
    const categoryId = resolveCategory(folder.name)
    if (!categoryId) return // unmapped Drive folder — ignored on purpose

    try {
      const children = await listChildren(folder.id)
      const images = children.filter(isImage).map((f) => getDriveImageUrl(f, 1400))

      if (!imagesByCategory[categoryId]) imagesByCategory[categoryId] = []
      imagesByCategory[categoryId].push(...images)

      onProgress?.(buildSnapshot())
    } catch (err) {
      // Log and skip — this folder didn't load, but the rest of the
      // library shouldn't disappear because of it.
      console.warn(`[DriveLibrary] skipped folder "${folder.name}":`, err.message)
    }
  })

  return buildSnapshot()
}
