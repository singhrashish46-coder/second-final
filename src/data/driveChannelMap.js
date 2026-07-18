/**
 * driveChannelMap.js — maps each real Drive channel-folder name to one
 * of the 10 portfolio categories defined in channelsMeta.js.
 *
 * Drive folder (actual client channel) -> portfolioCategory id
 *
 * To add a new client channel later:
 *   1. Create its folder in the Drive root, drop images in
 *   2. Add one line here: 'Folder Name': 'category-id'
 * That's it — no other code changes needed.
 *
 * Matching is case/space-insensitive, so small retyping of the Drive
 * folder name won't break anything.
 */

const DRIVE_CHANNEL_MAP = {
  'Stubborn Farmwife':   'boomer-stories',
  'BIble History':       'pov-history',
  'Steady Farmer':       'boomer-stories',
  'POV HiSTORY':         'pov-history',
  'ANCient ENgineer':    'educational-explainer',
  'DUTCH DIARIES':       'boomer-stories',
  'OLD IRON':            'automotive',
  'Marked by Mooninght': 'sleep-mystery',
  'Strenthen Mode':      'fitness-health',
  'Sticky Stories':      'storytelling-fantasy',
  'Gangster Stories':    'documentary-crime',
  'Health Old People':   'fitness-health',
  'Health Channle':      'fitness-health',
  'SPACE DOCUMETRY':     'space-science',
  'MIDNIGH MYSTIES':     'sleep-mystery',
  'Candlelite Stories':  'storytelling-fantasy',
  'ANIMAL POV':          'wildlife-animal',
  'Scribble Scholar':    'educational-explainer',
}

export default DRIVE_CHANNEL_MAP
