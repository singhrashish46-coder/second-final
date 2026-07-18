#!/usr/bin/env node
/**
 * migrate-assets.cjs — ONE-TIME migration helper
 *
 * Your images currently live as a flat list in  public/assets/*.jpg
 * The new auto-scanning system needs them organised like this instead:
 *
 *     src/assets/thumbnails/<channel-id>/<filename>
 *
 * This script COPIES (does not delete the originals) every image you
 * already had into its correct channel folder, using the exact same
 * grouping you had before. After running it, refresh the site —
 * everything should look identical, except now fully automatic:
 * drop a new file into one of these folders and it shows up; delete
 * a file and it disappears. No JS file editing required ever again.
 *
 * Run from your project root (where both `public/` and `src/` live):
 *
 *     node scripts/migrate-assets.cjs
 *
 * Safe to re-run — it skips files that don't exist and won't overwrite
 * files that are already in place.
 */

const fs = require('fs')
const path = require('path')

const ROOT       = process.cwd()
const SRC_DIR    = path.join(ROOT, 'public', 'assets')
const DEST_ROOT  = path.join(ROOT, 'src', 'assets', 'thumbnails')

/* channel-id -> [filenames]  (taken from the old channels.js) */
const MAP = {
  'ancient-engineer': [
    'ancient-viking-axe-forge.jpg', 'ancient-roman-siege-tower.jpg',
    'ancient-roman-spear-forge.jpg', 'ancient-viking-ship-build.jpg',
    'ancient-roman-road-build.jpg', 'ancient-roman-concrete.jpg',
    'ancient-japanese-sword-workshop.jpg', 'ancient-roman-aqueduct.jpg',
  ],
  'animal-pov': [
    'animal-only-one-place.jpg', 'animal-secretly-terrifying.jpg',
    'animal-cute-going-extinct.jpg',
  ],
  'candlelit-stories': [
    'candlelit-duke-ball-globe.jpg', 'candlelit-fever-quarantine.jpg',
    'candlelit-inn-storm-one-room.jpg', 'candlelit-library-catalogue.jpg',
    'candlelit-curtains-hired.jpg', 'candlelit-snow-manor-reading.jpg',
    'candlelit-carriage-axle-gate.jpg', 'candlelit-tide-trapped-room.jpg',
  ],
  'gangster-stories': [
    'ss-how-every-gangster-died.jpg', 'ss-world-leaders-killed-by-us.jpg',
    'ss-celebrity-deaths-2.jpg',
  ],
  'health-channel': [
    'health-back-pain-do-this.jpg', 'health-fast-sciatica-relief.jpg',
    'health-no-more-knee-pain.jpg', 'health-fast-shoulder-pain-relief.jpg',
  ],
  'health-old-people': [
    'health2-blueberries-warning.jpg', 'health2-medication-dementia.jpg',
    'health2-seniors-avoid-foods.jpg', 'health2-herbal-tea-cancer.jpg',
    'health2-chia-seed-mistakes.jpg', 'health2-nuts-live-longer.jpg',
    'health2-medications-brain.jpg', 'health2-shower-stroke.jpg',
    'health2-seed-eyes-retina.jpg', 'health2-exercise-legs.jpg',
  ],
  'marked-by-moonlight': [
    'm1.jpg', 'm2.jpg', 'm3.jpg', 'm4.jpg', 'm5.jpg', 'm6.jpg', 'm7.jpg', 'm8.jpg',
  ],
  'midnight-mysteries': [
    'mystery-unsolved-giant.jpg', 'mystery-cosmic-pyramids.jpg',
    'mystery-unsolved-statues-cave.jpg', 'mystery-ancient-unsolved-loch.jpg',
    'mystery-unexplained-ancient-designs.jpg', 'mystery-cosmic-moai.jpg',
    'mystery-ancient-china.jpg', 'mystery-aliens-or-gods.jpg',
  ],
  'old-iron': [
    'oldiron-girl-quarry-allis.jpg', 'oldiron-girl-euclid-mack.jpg',
    'oldiron-girl-crane-bridge.jpg', 'oldiron-girl-crane-pier.jpg',
    'oldiron-girl-pipeline-frozen.jpg', 'oldiron-girl-salvage-barge-action.jpg',
    'oldiron-girl-salvage-barge-sunset.jpg', 'oldiron-girl-peterbilt-281.jpg',
    'oldiron-girl-peterbilt-352-rain.jpg',
  ],
  'pov-history': [
    'pov-gladiator-training.jpg', 'pov-gladiator-tunnel.jpg',
    'pov-ancient-rome-chaos.jpg', 'pov-ww2-camp-sack.jpg',
    'pov-ww2-camp-soup.jpg', 'pov-viking-raid.jpg', 'pov-black-plague.jpg',
    'pov-pyramids.jpg', 'pov-medieval-london.jpg', 'pov-soviet-gulag.jpg',
  ],
  'scribble-scholar': [
    'ss-how-every-gangster-died.jpg', 'ss-how-every-celebrity-died.jpg',
    'ss-world-leaders-killed-by-us.jpg', 'ss-celebrity-deaths-2.jpg',
    'history-rap-legend-died.jpg', 'history-pirate-crew-rank.jpg',
    'history-samurai-died.jpg', 'history-gladiator-died.jpg',
    'ss-celebrity-liam-mj-whitney.jpg', 'ss-founding-fathers-died.jpg',
    'ss-celebrity-irwin-bruce-lee.jpg', 'ss-british-war-crimes.jpg',
    'ss-celebrity-mj-john-lennon.jpg',
  ],
  'space-documentary': [
    'space-does-space-has-limits.jpg', 'space-planet-changes-space.jpg',
    'space-biggest-ever-found.jpg', 'space-too-big-for-space.jpg',
  ],
  'steady-farmer': [
    'farmer-crankshafts-field.jpg', 'farmer-water-pumps-lot.jpg',
    'farmer-broken-shafts-yard.jpg', 'farmer-paper-maps-didnt-miss-a-row.jpg',
  ],
  'sticky-stories': [
    'sticky-roller-coaster-log-flume.jpg', 'sticky-crashed-meteorite.jpg',
    'sticky-narrow-cave-underwater.jpg', 'sticky-firework-stampede.jpg',
    'sticky-ate-insects-bicycle-crash.jpg', 'sticky-dc-characters-died.jpg',
    'sticky-ww3-leaders.jpg', 'sticky-ww2-war-crimes.jpg',
  ],
  'strength-mode': [
    'strength-73yo-bodybuilder.jpg', 'strength-pavel-greasing-the-groove.jpg',
    'strength-mr-olympia-70-bodyweight.jpg', 'strength-mr-olympia-70-bodyweight-2.jpg',
    'fitness-monastery-movements-mobility.jpg', 'fitness-monastery-movements-mobility-2.jpg',
  ],
}

let copied = 0, missing = 0, skipped = 0

for (const [channelId, files] of Object.entries(MAP)) {
  const destDir = path.join(DEST_ROOT, channelId)
  fs.mkdirSync(destDir, { recursive: true })

  for (const filename of files) {
    const from = path.join(SRC_DIR, filename)
    const to   = path.join(destDir, filename)

    if (!fs.existsSync(from)) {
      console.log(`  ⚠ missing, skipped: public/assets/${filename}`)
      missing++
      continue
    }
    if (fs.existsSync(to)) {
      skipped++
      continue
    }
    fs.copyFileSync(from, to)
    console.log(`  ✓ ${filename}  →  src/assets/thumbnails/${channelId}/`)
    copied++
  }
}

console.log(`\nDone. Copied ${copied}, already-there ${skipped}, missing ${missing}.`)
if (missing > 0) {
  console.log('Missing files were skipped — check the filenames/paths above against your public/assets folder.')
}
