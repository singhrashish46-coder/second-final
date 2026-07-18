/**
 * categoryBriefs.js — the rich, per-category "agency brief" copy shown in
 * the Brief panel on each category detail page (LibraryPage → CategoryDetail).
 *
 * Keyed 1:1 by THUMBNAIL_CATEGORIES id. Each entry is CUSTOM-written for
 * that specific style — not a template with swapped nouns. Editing the copy
 * for a category is a one-line change here; no component code needs touching.
 *
 * Shape:
 *   {
 *     subtitle,          // short tagline under the heading
 *     overview,          // lead paragraph
 *     goal,              // one sentence
 *     expectedResults,   // one sentence
 *     benefits: [..],    // 3 bullet points
 *     conclusion,        // closing statement
 *   }
 *
 * The big heading itself comes from the category's `label`
 * (THUMBNAIL_CATEGORIES), so the panel stays in sync with the pill name.
 */

export const CATEGORY_BRIEFS = {
  'pov-history': {
    subtitle: 'Don’t read about the past. Stand in it.',
    overview:
      'Most history thumbnails look like a textbook cover — and they get scrolled past like one. POV History flips that: the viewer isn’t looking at history, they’re dropped inside the moment, camera at eye level, dust and firelight and all.',
    goal: 'Turn a dry historical topic into an “I need to see what happens next” click.',
    expectedResults:
      'Higher CTR on educational history content that normally under-performs against reaction and gaming.',
    benefits: [
      'First-person framing that creates instant immersion',
      'Cinematic lighting that reads as premium, not academic',
      'Emotion on the face before the viewer even reads the title',
    ],
    conclusion: 'History stops being homework and starts being a doorway.',
  },

  'educational-explainer': {
    subtitle: 'Complex on the inside. Obvious on the thumbnail.',
    overview:
      'Explainer content lives or dies on one promise: you’ll finally get it. These thumbnails sell that clarity — one clean focal idea, a curiosity gap the viewer can’t leave unresolved, and zero clutter fighting for attention.',
    goal: 'Signal “this is the video that makes it click” in under a second.',
    expectedResults:
      'Stronger click-through on topics that sound intimidating, plus better retention because the promise matches the payoff.',
    benefits: [
      'One idea, one focal point — no visual noise',
      'A built-in curiosity gap that pulls the click',
      'Clean hierarchy that looks trustworthy, not clickbait',
    ],
    conclusion: 'Smart content deserves a thumbnail that looks like it respects your brain.',
  },

  'fitness-health': {
    subtitle: 'Aspiration you can actually believe.',
    overview:
      'The fitness niche is drowning in fake before/afters and shouty text. This category goes the other way — real transformation energy, credible bodies, aspirational but honest. It makes a viewer think that could be me instead of yeah right.',
    goal: 'Trigger desire and trust at the same time, without tipping into scam territory.',
    expectedResults:
      'More clicks from a skeptical audience, and a channel that reads as legit over time.',
    benefits: [
      'Transformation framing that feels earned, not faked',
      'Body-focused composition that stays tasteful',
      'Bold, readable typography that survives a tiny mobile screen',
    ],
    conclusion: 'Motivation lands harder when it looks believable.',
  },

  'storytelling-fantasy': {
    subtitle: 'A story you can feel before it’s told.',
    overview:
      'Narrative content needs a thumbnail that promises tension — a character mid-decision, a moment right before everything changes. These are built like film posters: mood, stakes, and a question the viewer needs answered.',
    goal: 'Make someone feel the story exists so they stay for it.',
    expectedResults:
      'Better click-through and longer watch time, because the emotional promise is set before the video even starts.',
    benefits: [
      'Character-driven framing that creates instant empathy',
      'Cinematic tension baked into the composition',
      'An open loop the viewer has to close by clicking',
    ],
    conclusion: 'Great stories don’t need clickbait. They need a moment worth pausing on.',
  },

  'boomer-stories': {
    subtitle: 'Nostalgia that feels like coming home.',
    overview:
      'This audience clicks on warmth and recognition, not spectacle. These thumbnails lean into familiar eras, soft nostalgic tones, and faces that feel like family — the kind of image that makes someone stop and go oh, I remember that.',
    goal: 'Spark instant recognition and comfort for a nostalgic, everyday-life viewer.',
    expectedResults:
      'Reliable clicks from an audience that rewards familiarity and consistency.',
    benefits: [
      'Era cues and palettes that trigger memory',
      'Warm, human framing over flashy design',
      'Large, legible text tuned for an older viewer’s screen',
    ],
    conclusion: 'Sometimes the strongest hook is simply this feels like mine.',
  },

  'wildlife-animal': {
    subtitle: 'Nature’s best moment, frozen at the peak.',
    overview:
      'Wildlife content wins on the moment — the strike, the stare, the split-second of drama. These thumbnails hunt for that single frame of awe or tension and put the animal’s eyes right where the viewer’s have to land.',
    goal: 'Deliver instant awe or predator/prey tension that stops the scroll cold.',
    expectedResults:
      'High CTR driven by raw emotion — curiosity, fear, wonder — that words alone can’t manufacture.',
    benefits: [
      'Peak-action framing that captures the decisive moment',
      'Eye contact that creates an immediate emotional pull',
      'Depth and drama that make nature feel cinematic',
    ],
    conclusion: 'When the moment is right, the viewer doesn’t decide to click — they just do.',
  },

  'documentary-crime': {
    subtitle: 'This really happened. And you need to know.',
    overview:
      'Documentary and true-crime thumbnails have to carry weight — credibility, gravitas, the sense that what’s inside is real and matters. These are cinematic and serious, built to make a topic feel important rather than exploitative.',
    goal: 'Convey real-story significance so the click feels justified, not baited.',
    expectedResults:
      'Trust-driven clicks and a channel identity that reads as authoritative.',
    benefits: [
      'Cinematic gravitas that signals a real, serious story',
      'Restraint that keeps sensitive topics from feeling cheap',
      'Strong contrast and hierarchy that command attention',
    ],
    conclusion: 'The truth hits hardest when the thumbnail treats it like it matters.',
  },

  'sleep-mystery': {
    subtitle: 'Intriguing enough to click. Calm enough to stay.',
    overview:
      'This is a balancing act: sleep content needs to soothe, mystery needs to unsettle — and both often share a channel. These thumbnails sit in that dark, moody, low-arousal-yet-curious zone that pulls a late-night viewer in without jolting them awake.',
    goal: 'Create quiet intrigue that fits a nighttime, wind-down state of mind.',
    expectedResults:
      'Clicks and long sessions from viewers looking to drift off or fall down a mystery rabbit hole.',
    benefits: [
      'Dark, atmospheric palettes tuned for night viewing',
      'Subtle intrigue instead of loud, jarring hooks',
      'Mood-first composition that matches the listening context',
    ],
    conclusion: 'The best late-night thumbnail whispers instead of shouts.',
  },

  automotive: {
    subtitle: 'Power, precision, and one perfect angle.',
    overview:
      'Gearheads notice everything, so these thumbnails are all about the machine — the aggressive stance, the detail shot, the sense of speed or raw engineering. Clean, punchy, and unmistakably built for people who love cars.',
    goal: 'Capture power and precision in a single frame that makes an enthusiast stop.',
    expectedResults:
      'Strong CTR from a detail-obsessed audience that rewards authenticity and craft.',
    benefits: [
      'Dynamic angles that convey speed and dominance',
      'Detail-rich framing that respects an enthusiast’s eye',
      'Bold, mechanical typography that matches the subject',
    ],
    conclusion: 'For a car crowd, the right angle is the hook.',
  },

  'space-science': {
    subtitle: 'Make the unimaginable feel enormous.',
    overview:
      'Space and science thumbnails have to sell scale and wonder — the cosmic sublime, the awe of something bigger than us. These take abstract, mind-bending ideas and make them feel epic, cinematic, and impossible to scroll past.',
    goal: 'Turn abstract science into visceral, jaw-dropping wonder.',
    expectedResults:
      'High CTR on complex topics by leading with emotion (awe) before information.',
    benefits: [
      'Epic scale that makes the cosmos feel vast and real',
      'Cinematic lighting and color that command attention',
      'Bold visual metaphors that make abstract ideas click',
    ],
    conclusion:
      'Curiosity about the universe is universal — the thumbnail just has to open the door.',
  },
}

/** Small helper so components don't need to guard for a missing id. */
export const getCategoryBrief = (categoryId) => CATEGORY_BRIEFS[categoryId] || null

export default CATEGORY_BRIEFS
