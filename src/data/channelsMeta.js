/**
 * channelsMeta.js — channel METADATA only (name, type, ytChannel, brief).
 *
 * portfolioCategory maps each channel to one of the 10 visual-style
 * categories shown in the Thumbnails tab.
 *
 * Each entry's `id` matches its THUMBNAIL_CATEGORIES id 1:1, and a
 * folder with that exact name must exist at:
 *
 *     src/assets/thumbnails/<id>/
 *
 * Drop images straight into that folder and they render under the
 * matching category automatically — channels.js scans the filesystem
 * at build time via Vite's `import.meta.glob`. No other code changes
 * needed to add/remove images.
 */

const CHANNEL_META = [
  {
    id: 'pov-history', name: 'POV History', type: 'history', ytChannel: null,
    portfolioCategory: 'pov-history',
    brief: 'You-are-there history thumbnails — first-person framing dropped straight into the past.',
  },
  {
    id: 'educational-explainer', name: 'Educational / Explainer', type: 'history', ytChannel: null,
    portfolioCategory: 'educational-explainer',
    brief: 'General-purpose educational and explainer thumbnails.',
  },
  {
    id: 'fitness-health', name: 'Fitness & Health', type: 'health', ytChannel: null,
    portfolioCategory: 'fitness-health',
    brief: 'General-purpose fitness, health and wellness thumbnails.',
  },
  {
    id: 'storytelling-fantasy', name: 'Storytelling', type: 'commentary', ytChannel: null,
    portfolioCategory: 'storytelling-fantasy',
    brief: 'General-purpose narrative and story-driven thumbnails.',
  },
  {
    id: 'boomer-stories', name: 'Boomer Stories', type: 'vlog', ytChannel: null,
    portfolioCategory: 'boomer-stories',
    brief: 'General-purpose nostalgic, everyday life-style thumbnails.',
  },
  {
    id: 'wildlife-animal', name: 'Wildlife', type: 'animal-pov', ytChannel: null,
    portfolioCategory: 'wildlife-animal',
    brief: 'General-purpose wildlife and animal-focused thumbnails.',
  },
  {
    id: 'documentary-crime', name: 'Documentary', type: 'history', ytChannel: null,
    portfolioCategory: 'documentary-crime',
    brief: 'General-purpose documentary and true-crime thumbnails.',
  },
  {
    id: 'sleep-mystery', name: 'Sleep & Mystery', type: 'history', ytChannel: null,
    portfolioCategory: 'sleep-mystery',
    brief: 'General-purpose mystery, eerie and sleep-aid thumbnails.',
  },
  {
    id: 'automotive', name: 'Automotive', type: 'tech', ytChannel: null,
    portfolioCategory: 'automotive',
    brief: 'General-purpose automotive and machine-focused thumbnails.',
  },
  {
    id: 'space-science', name: 'Space & Science', type: 'tech', ytChannel: null,
    portfolioCategory: 'space-science',
    brief: 'General-purpose space, science and cosmic thumbnails.',
  },
]

export default CHANNEL_META
