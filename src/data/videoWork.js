/**
 * videoWork.js — sub-sections shown inside WorkSection's "Video" tab.
 *
 * Each sub-section is its own little category (Exercise, Mystery &
 * Storytelling, Fact Channel, Health Channel, Whiteboard Explainer
 * Style). Every video plays INSIDE the site via an embedded YouTube
 * iframe (VideoLightbox) — clicking a card never redirects to
 * youtube.com / opens a new tab.
 *
 * To add more videos later: just add another `{ id, title, ytId }`
 * entry to the relevant sub-section's `videos` array below.
 */

const ytEmbed  = ytId => `https://www.youtube.com/embed/${ytId}?rel=0`
const ytPoster = ytId => `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`

/* Turns raw { id, title, ytId } entries into the shape VideoLightbox /
   the grid expect (embedUrl + poster + fallback poster). */
const build = (subId, entries) =>
  entries.map(({ id, title, ytId }) => ({
    id:             `${subId}-${id}`,
    title,
    embedUrl:       ytEmbed(ytId),
    poster:         ytPoster(ytId),
    posterFallback: `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`,
  }))

const VIDEO_SUBSECTIONS = [
  {
    id:    'exercise',
    label: 'Exercise',
    videos: build('exercise', [
      { id: '1', title: 'Exercise — Edit 01', ytId: 'hTNVNToL2QM' },
      { id: '2', title: 'Exercise — Edit 02', ytId: '3OtqapobnMk' },
    ]),
  },
  {
    id:    'mystery-storytelling',
    label: 'Mystery & Storytelling',
    videos: build('mystery-storytelling', [
      { id: '1', title: 'Mystery & Storytelling — Edit 01', ytId: 'npTujj3MMAw' },
      { id: '2', title: 'Mystery & Storytelling — Edit 02', ytId: '72pej7rezCE' },
    ]),
  },
  {
    id:    'fact-channel',
    label: 'Fact Channel',
    videos: build('fact-channel', [
      { id: '1', title: 'Fact Channel — Edit 01', ytId: 'cDf98hISlDA' },
      { id: '2', title: 'Fact Channel — Edit 02', ytId: 'pCOyMOJa_pI' },
    ]),
  },
  {
    id:    'health-channel',
    label: 'Health Channel',
    videos: build('health-channel', [
      { id: '1', title: 'Health Channel — Edit 01', ytId: 'qCi2IN-Q5bs' },
      { id: '2', title: 'Health Channel — Edit 02', ytId: 'I3t86fkdJNw' },
    ]),
  },
  {
    id:    'whiteboard-explainer',
    label: 'Whiteboard Explainer Style',
    videos: build('whiteboard-explainer', [
      { id: '1', title: 'Whiteboard Explainer — Edit 01', ytId: '42ys7tqwdEM' },
      { id: '2', title: 'Whiteboard Explainer — Edit 02', ytId: 'gmBFhPoFIJg' },
    ]),
  },
]

export default VIDEO_SUBSECTIONS
