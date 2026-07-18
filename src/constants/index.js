export const BRAND = {
  name:        'Stupidesigner',
  tagline:     'Stupid name. Smart design.',
  description: 'Crafting visual experiences that are bold, meaningful, and built to last.',
  email:       'hello@stupidesigner.com',
  handle:      '@xures_h',
  instagram:   'https://www.instagram.com/the.stupidesigner',
  dribbble:    'https://dribbble.com/stupidesigner',
  linkedin:    'https://www.linkedin.com/in/stupidesigner',
  location:    'Barwala, India',
  year:        new Date().getFullYear().toString(),
}

export const NAV_LINKS = [
  { label: 'Work',     href: '/#work' },
  { label: 'Process',  href: '/#process' },
  { label: 'Services', href: '/#work' },
  { label: 'About',    href: '/#about' },
]

/**
 * SERVICES — single source of truth for every individual service.
 * Declared above FILTER_CATEGORIES because the Work-section tabs pull
 * one pill per service directly from this list (see below).
 */
export const SERVICES = [
  { id: 'yt-consultation',  title: 'YouTube Channel Consultation',          description: 'A diagnostic look at underperforming channels — reviewing thumbnails, titles, and overall presentation to identify what may be holding growth back, with practical recommendations.', icon: 'consult', accent: 'teal' },
  { id: '3d-rendering',     title: '3D Home Rendering',                     description: '3D architectural renders of homes and properties, built for a realistic, walkthrough-ready presentation.', icon: '3d', accent: 'violet' },
]

/**
 * FILTER_CATEGORIES — tabs rendered across the top of the "Our Work"
 * section. The old single "Services" tab (which opened a grid of all
 * 9 services) has been replaced with one pill per service — each pill
 * opens just that one service's card. Everything else (All, the
 * special "Thumbnails" link-out to /library, Video, Short Video
 * Editing) keeps its exact previous behavior.
 */
export const FILTER_CATEGORIES = [
  { id: 'all',        label: 'All' },
  { id: 'thumbnails', label: 'YouTube Thumbnail Channel' },
  { id: 'video',      label: 'YouTube Video Editing' },
  { id: 'short-video-editing', label: 'Short Video Editing' },
  ...SERVICES.map(s => ({ id: s.id, label: s.title })),
]

/**
 * THUMBNAIL_CATEGORIES — the single source of truth for the
 * Thumbnail Library's category pills.
 *
 * This is the ONLY place a new category needs to be registered.
 * Add an entry here + tag channels in channelsMeta.js with the
 * matching `portfolioCategory` id, and the category automatically
 * appears in the Library — no other code changes required.
 */
export const THUMBNAIL_CATEGORIES = [
  { id: 'pov-history',           label: 'POV History',           description: 'Curated thumbnails for first-person, you-are-there history content.' },
  { id: 'educational-explainer', label: 'Educational / Explainer', description: 'Curated thumbnails for educational and explainer content.' },
  { id: 'fitness-health',        label: 'Fitness & Health',       description: 'Curated thumbnails for fitness, health and wellness content.' },
  { id: 'storytelling-fantasy',  label: 'Storytelling',           description: 'Curated thumbnails for narrative and story-driven content.' },
  { id: 'boomer-stories',        label: 'Boomer Stories',         description: 'Curated thumbnails for nostalgic, everyday life-style content.' },
  { id: 'wildlife-animal',       label: 'Wildlife',               description: 'Curated thumbnails for wildlife and animal-focused content.' },
  { id: 'documentary-crime',     label: 'Documentary',            description: 'Curated thumbnails for documentary and true-crime content.' },
  { id: 'sleep-mystery',         label: 'Sleep & Mystery',        description: 'Curated thumbnails for mystery, eerie and sleep-aid content.' },
  { id: 'automotive',            label: 'Automotive',             description: 'Curated thumbnails for automotive and machine-focused content.' },
  { id: 'space-science',         label: 'Space & Science',        description: 'Curated thumbnails for space, science and cosmic content.' },
]

export const PROOF_STATS = [
  { num: '100', suffix: '%',  desc: 'Job Success Score on Upwork' },
  { num: '24',  suffix: 'h',  desc: 'Average turnaround' },
]

export const PROCESS_STEPS = [
  { number: '01', title: 'Reach Out',                      description: 'Every project starts with an email — tell us about your project and goals.' },
  { number: '02', title: 'Book a Consultation Call',       description: 'We follow up with a link to a 30-minute call to get to know your project. No commitment needed.' },
  { number: '03', title: 'Scope, Style & Budget',          description: 'We discuss the full scope, timeline, budget, and any creative direction you already have in mind.' },
  { number: '04', title: 'Research & Concept Development', description: 'For thumbnails, we study your niche and audience — building on your style, or developing fresh directions to test.' },
  { number: '05', title: 'Style Testing',                  description: 'We create 2-3 distinct thumbnail styles and test what resonates, then keep producing in the top performer.' },
  { number: '06', title: 'Delivery',                       description: 'Turnaround is typically 24–48 hours from the moment a task is assigned to our team.' },
  { number: '07', title: 'Revisions',                      description: 'Unlimited revisions on every project — though in practice, requests are rare. First drafts are built to hit the mark.' },
]

export const TESTIMONIALS = [
  {
    name:  'Daniel H.',
    role:  'YouTuber · Scribble Scholar / Strength Mode',
    quote: 'Gets the brief on the first try and the turnaround is unreal. Our CTR jumped the week we switched to him.',
    stars: 5,
  },
  {
    name:  'Enrico V.',
    role:  'Channel Manager · multiple niches',
    quote: 'Reliable, fast, and actually understands what makes people click. He is part of the team now, not a vendor.',
    stars: 5,
  },
  {
    name:  'Janar T.',
    role:  'Founder · CarTech Explained',
    quote: 'Took our whole channel identity from scattered to sharp. The brand kit alone was worth it.',
    stars: 5,
  },
]

/* ── Branding showcase data ────────────────────────────────────────── */
export const BRANDING_PROJECT = {
  client:   'Air India',
  year:     '2024',
  scope:    'Brand Identity · Merchandise Design',
  brief:    'Air India needed a cohesive line of branded travel goods — duffels, a weekender, and a passport cover — that carried one identity across very different blank products from different suppliers.',
  approach: 'Each stock product was rebuilt in the Air India identity: the wing mark, woven logo straps, the signature warm palette, and a monogram pattern derived from the wing — so a green duffel and a beige weekender read as one airline.',
  hero:     '/assets/branding/airindia-duffel-red-after.jpg',
  outcomes: ['4 products rebranded', '1 cohesive identity', 'Print-ready files'],
  palette: [
    { name: 'Air India Red',  hex: '#C8102E' },
    { name: 'Gold Wing',      hex: '#B5922F' },
    { name: 'Cream',          hex: '#F2EAD7' },
    { name: 'Deep Navy',      hex: '#1A1F3C' },
    { name: 'Off White',      hex: '#FAF8F4' },
  ],
  beforeAfter: [
    { label: 'Passport Cover', before: '/assets/branding/airindia-passport-before.jpg',      after: '/assets/branding/airindia-passport-after.jpg'  },
    { label: 'Duffel — Red',   before: '/assets/branding/airindia-duffel-red-before.jpg',    after: '/assets/branding/airindia-duffel-red-after.jpg' },
    { label: 'Duffel — Black', before: '/assets/branding/airindia-duffel-black-before.jpg',  after: '/assets/branding/airindia-duffel-black-after.jpg' },
    { label: 'Weekender Tote', before: '/assets/branding/airindia-tote-before.jpg',          after: '/assets/branding/airindia-tote-after.jpg'       },
  ],
  gallery: [
    '/assets/branding/airindia-duffel-red-after.jpg',
    '/assets/branding/airindia-duffel-black-after.jpg',
    '/assets/branding/airindia-passport-after.jpg',
    '/assets/branding/airindia-tote-after.jpg',
  ],
}
