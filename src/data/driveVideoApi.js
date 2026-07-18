/**
 * driveVideoApi.js — fetches short-form video edits from a single public
 * Google Drive folder, for the "Short Video Editing" tab inside Our Work
 * (alongside All / Thumbnails / Video / Services).
 *
 * Deliberately separate from driveApi.js's channel-folder walk — this one
 * just lists the video FILES that live directly inside one folder. Reuses
 * driveApi.js's `listChildren` (pagination) and `getDriveImageUrl`
 * (src/fallback pair for SmartImage) so poster-frame loading behaves
 * identically to every other thumbnail in the app — same retry logic,
 * same CDN, nothing new to maintain.
 *
 * PLAYBACK: videos play INSIDE this site, in a lightbox, via Drive's
 * embeddable `/preview` iframe — clicking a video never redirects to
 * drive.google.com or opens a new tab.
 *
 * Uses the same VITE_GOOGLE_DRIVE_API_KEY as the thumbnail library
 * (see .env.example / README_DRIVE_INTEGRATION.md). The folder must stay
 * shared "Anyone with the link — Viewer".
 */

import { listChildren, getDriveImageUrl } from './driveApi.js'

// https://drive.google.com/drive/folders/1YoAvWd7TxJWqcu-AardXSEQjI_kjfwHR
export const VIDEO_FOLDER_ID = '1YoAvWd7TxJWqcu-AardXSEQjI_kjfwHR'

export function isVideo(file) {
  return file.mimeType?.startsWith('video/')
}

/**
 * A Drive "preview" embed — the thing that actually plays inline in an
 * <iframe>, staying on our own page/URL the whole time (no redirect, no
 * new tab). Playback quality is whatever was uploaded to Drive.
 */
export function getDriveVideoEmbedUrl(fileId) {
  return `https://drive.google.com/file/d/${fileId}/preview`
}

/**
 * Fetches every video file directly inside VIDEO_FOLDER_ID and returns:
 *   [{ id, title, embedUrl, poster, posterFallback }]
 *
 * Throws only for a missing API key or a failed request — both are caught
 * by the caller (useShortFormVideos) and surfaced via DriveStatus, same
 * pattern as the thumbnail library, so a Drive hiccup here never breaks
 * the rest of the page.
 */
export async function fetchShortFormVideos(folderId = VIDEO_FOLDER_ID) {
  const files = (await listChildren(folderId)).filter(isVideo)

  return files.map((file) => {
    const poster = getDriveImageUrl(file, 800)
    return {
      id: file.id,
      title: file.name.replace(/\.[^/.]+$/, ''), // strip extension for display
      embedUrl: getDriveVideoEmbedUrl(file.id),
      poster: poster.src,
      posterFallback: poster.fallback,
    }
  })
}
