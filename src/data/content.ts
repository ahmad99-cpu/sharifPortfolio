/**
 * All editable site content lives here.
 *
 * Adding work:
 *  - Self-hosted video: drop the file in /public/videos and use { type: 'video', src: '/videos/name.mp4' }
 *  - YouTube: use { type: 'youtube', id: 'VIDEO_ID' } (the part after `watch?v=` or `/shorts/`)
 *  - `preview` is an optional short, muted clip (3–8s, ~1–3 MB) that plays when a card is hovered.
 *
 * Every URL below marked PLACEHOLDER is demo media — replace it with real work.
 */

export type Media =
  | { type: 'video'; src: string; poster?: string }
  | { type: 'youtube'; id: string }

export type Orientation = 'landscape' | 'portrait'

export const categories = ['Commercial', 'Gaming', 'Social', 'YouTube', 'Documentary'] as const
export type Category = (typeof categories)[number]

export interface Project {
  title: string
  client: string
  category: Category
  year: string
  role: string
  duration?: string
  /** Total views as a plain number (e.g. 2400000); shown on the card as "2.4M views". */
  views?: number
  media: Media
  /** Thumbnail image. YouTube projects fall back to the video's own thumbnail. */
  thumbnail?: string
  /** Short muted loop played on hover. */
  preview?: string
  orientation?: Orientation | 'square'
}

interface ComparisonBase {
  title: string
  tag: string
  description: string
}

/** One step of a grade breakdown: a still of the same frame at that stage. */
export interface Stage {
  label: string
  /** One short line on what changed at this stage. */
  note: string
  src: string
}

/** The same frame shown stage by stage (e.g. Raw → Corrected → Final look). */
export interface StagesComparison extends ComparisonBase {
  kind: 'stages'
  stages: Stage[]
}

export type Comparison = MediaComparison | StagesComparison

export interface MediaComparison extends ComparisonBase {
  /** 'youtube' takes video ids for before/after (unlisted is fine); no hosting cost. */
  kind: 'image' | 'video' | 'youtube'
  before: string
  after: string
  beforeLabel?: string
  afterLabel?: string
  /** Vertical (9:16) footage gets the side-by-side showcase with a slider mode. */
  orientation?: Orientation
  beforePoster?: string
  afterPoster?: string
  /** The "after" file has a soundtrack: shows a sound toggle. */
  hasAudio?: boolean
  /**
   * Demo helper: renders the "before" layer desaturated and flat like ungraded LOG footage.
   * Leave off when you supply a real ungraded source file.
   */
  simulateRaw?: boolean
}

export const site = {
  name: 'Sharif Vision',
  role: 'Video Editor & Colorist',
  email: 'sharif.videoeditor@gmail.com',
  phone: '(123) 456 7890', // PLACEHOLDER
  location: 'Working worldwide · Remote', // PLACEHOLDER
  availability: 'Booking projects for Q1 2027', // PLACEHOLDER
  portrait: 'https://picsum.photos/id/250/900/1200', // PLACEHOLDER: swap for a real portrait
  socials: [
    { label: 'Instagram', href: '#' }, // PLACEHOLDER
    { label: 'YouTube', href: 'https://www.youtube.com/@Sharif.editss' },
    { label: 'LinkedIn', href: '#' }, // PLACEHOLDER
    { label: 'Vimeo', href: '#' }, // PLACEHOLDER
  ],
}

export const showreel = {
  /**
   * Muted loop behind the hero headline. A YouTube video costs no hosting bandwidth;
   * a self-hosted MP4 ({ type: 'video', src }) starts faster and loops more cleanly (keep it <8 MB).
   */
  background: { type: 'youtube', id: '615cdYG6ES4' } as Media,
  /** What plays when someone hits "Watch showreel". */
  full: { type: 'youtube', id: '615cdYG6ES4' } as Media,
}

// Work = finished edits. Before / After = color transformations. Keep each piece in one section only.
export const projects: Project[] = [
  {
    title: 'Perfume Ad',
    client: 'Perfume',
    category: 'Commercial',
    year: '2026',
    role: 'Edit · Color',
    media: { type: 'youtube', id: 'McB1aQxufV0' },
    orientation: 'portrait',
  },
  {
    title: 'YSL Perfume Ad',
    client: 'YSL',
    category: 'Commercial',
    year: '2026',
    role: 'Edit · Color',
    media: { type: 'youtube', id: 'QZqQfJWQBUE' },
    orientation: 'portrait',
  },
  {
    title: 'Eixn Coaching Ad',
    client: 'Eixn',
    category: 'Gaming',
    year: '2026',
    role: 'Edit',
    duration: '0:37',
    media: { type: 'youtube', id: 'HI-DEGsmRR4' },
    // YouTube's square still: the standard one has black bars baked in.
    thumbnail: 'https://i.ytimg.com/vi/HI-DEGsmRR4/oardefault.jpg',
    orientation: 'square',
  },
  {
    title: 'Thermal Brush',
    client: 'Hair 101',
    category: 'Social',
    year: '2026',
    role: 'Edit',
    duration: '0:44',
    media: { type: 'youtube', id: 'L9-UdOkjDJ4' },
    orientation: 'portrait',
  },
  {
    title: 'Mixed Cuts',
    client: 'Sharif Vision',
    category: 'YouTube',
    year: '2025',
    role: 'Edit · Color · Sound design',
    duration: '0:50',
    media: { type: 'youtube', id: '615cdYG6ES4' },
  },
]

/** The featured case study between Work and Stats: one project told start to finish. */
export const featuredCase = {
  client: 'Energyze',
  role: 'Edit · Captions · Color',
  year: '2026',
  /** "Watch the final cut" plays this YouTube video, so full views cost no hosting bandwidth. */
  finalCut: '6_fpzHMbEdQ',
  comparison: {
    title: 'Energyze',
    tag: 'Edit · Captions · Color',
    description: '',
    // Self-hosted (~4.4 MB together): starts instantly with no YouTube controls to hide, and stays frame-accurate.
    // YouTube copies (unlisted): before JD4_UWqAay4, after 6_fpzHMbEdQ.
    kind: 'video',
    orientation: 'portrait',
    before: '/videos/energyze-before.mp4',
    after: '/videos/energyze-after.mp4',
    beforePoster: '/videos/energyze-before.jpg',
    afterPoster: '/videos/energyze-after.jpg',
    hasAudio: true,
  } satisfies MediaComparison,
  /** What changed between the raw takes and the finished ad. */
  changes: [
    { title: 'Pacing', body: 'Tighter cuts and punch-ins keep the energy up from the first second.' },
    { title: 'Captions', body: 'On-screen captions carry the message with the sound off.' },
    { title: 'Split-screen', body: 'Side-by-side moments show more of the product in less time.' },
    { title: 'Color', body: 'A warmer, cleaner grade so the product looks its best.' },
  ],
}

/**
 * Grade breakdown stills: drop raw.jpg, corrected.jpg and final.jpg (or .png / .webp) into
 * src/assets/breakdown/. The tab appears on its own once all three are there.
 */
const breakdownFiles = import.meta.glob('../assets/breakdown/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>
const breakdownStill = (name: string) =>
  Object.entries(breakdownFiles).find(([path]) => path.split('/').pop()?.split('.')[0].toLowerCase() === name)?.[1]

const breakdownStages = [
  { file: 'raw', label: 'Raw LOG', note: 'Flat, straight from the camera.' },
  { file: 'corrected', label: 'Corrected', note: 'Exposure, white balance and contrast set.' },
  { file: 'final', label: 'Final look', note: 'The creative grade, finished.' },
].map((s) => ({ label: s.label, note: s.note, src: breakdownStill(s.file) }))

const gradeBreakdown: StagesComparison[] = breakdownStages.every((s) => s.src)
  ? [
      {
        title: 'Grade breakdown',
        tag: 'Color · Step by step',
        description: 'One frame, three stages: how a flat camera original becomes the finished look.',
        kind: 'stages',
        stages: breakdownStages as Stage[],
      },
    ]
  : []

export const comparisons: Comparison[] = [
  ...gradeBreakdown,
  {
    title: 'Color grade · vertical',
    tag: 'Color',
    description: 'Flat footage graded for a finished look, with balanced skin tones and controlled highlights.',
    kind: 'youtube',
    orientation: 'portrait',
    before: '1asrLAC4OBw',
    after: 'Fu_eWCIWCig',
    beforeLabel: 'Ungraded',
    afterLabel: 'Graded',
  },
  {
    title: 'Color grade · widescreen',
    tag: 'Color',
    description: 'Camera original to final grade: contrast, color and exposure matched for a cinematic finish.',
    kind: 'youtube',
    before: 'vn3PDiVOnqM',
    after: 'bSbNGaUEUlY',
    beforeLabel: 'Ungraded',
    afterLabel: 'Graded',
  },
]

export const stats = [
  { value: 6, suffix: '', label: 'Years in video editing' },
  { value: 3000, suffix: '+', label: 'Long & short videos edited' },
  { value: 5, suffix: '', label: 'Monetized pages grown' },
  { value: 48, suffix: 'h', label: 'Typical first-cut turnaround' }, // PLACEHOLDER
]

export const services = [
  {
    title: 'Short & Long Form Videos',
    body: 'Reels, TikToks and Shorts through to full YouTube videos, each paced for where it will be watched.',
  },
  {
    title: 'Creative Ads',
    body: 'Product spots and brand ads cut to a brief, a runtime and a call to action.',
  },
  {
    title: 'Story Driven Editing',
    body: 'Footage shaped into a clear beginning, middle and end, so people stay to see how it finishes.',
  },
  {
    title: 'Transitions',
    body: 'Cuts and movement that carry one shot into the next without pulling attention from the story.',
  },
  {
    title: 'Hooks',
    body: 'Openings built to earn the first few seconds and give people a reason to keep watching.',
  },
  {
    title: 'Keyframing',
    body: 'Custom movement for text, graphics and footage, timed by hand to the beat of the edit.',
  },
  {
    title: 'Color Correction & Grading',
    body: 'Balanced, matched shots first, then a finished look that suits the piece.',
  },
  {
    title: 'Visual Effects',
    body: 'Compositing, clean-ups and effects that add impact and sit naturally in the shot.',
  },
  {
    title: 'Multi-cam Syncing',
    body: 'Several cameras and audio sources lined up and cut together as one continuous scene.',
  },
]

export const process = [
  { step: 'Brief', body: 'We align on goals, audience, references and deadlines in a short call.' },
  { step: 'First cut', body: 'A full rough cut, usually within 48 hours of receiving footage.' },
  { step: 'Refine', body: 'Two focused revision rounds on story, pacing, color and sound.' },
  { step: 'Deliver', body: 'Masters and every platform cut you need, exported and ready to post.' },
]

export const tools = ['Premiere Pro', 'DaVinci Resolve', 'After Effects', 'CapCut', 'Photoshop']

export const marquee = ['Commercials', 'Reels & Shorts', 'YouTube', 'Color grading', 'Documentary', 'Motion design']
