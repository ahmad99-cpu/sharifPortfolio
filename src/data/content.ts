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

export const categories = ['Commercial', 'Social', 'YouTube', 'Documentary'] as const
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
  orientation?: Orientation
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
  { value: 5, suffix: '+', label: 'Years cutting professionally' },
  { value: 120, suffix: '+', label: 'Projects delivered' }, // PLACEHOLDER
  { value: 40, suffix: 'M+', label: 'Views across client channels' }, // PLACEHOLDER
  { value: 48, suffix: 'h', label: 'Typical first-cut turnaround' }, // PLACEHOLDER
]

export const services = [
  {
    title: 'Commercial & brand films',
    body: 'Launch films, product spots and brand stories cut to a brief, a runtime and a call to action.',
  },
  {
    title: 'Social-first content',
    body: 'Reels, TikToks and Shorts built for the first two seconds: hooks, captions and pacing that hold attention.',
  },
  {
    title: 'YouTube long-form',
    body: 'Story structure, retention pacing, b-roll and sound design for channels that need to grow.',
  },
  {
    title: 'Color grading',
    body: 'From flat LOG to a finished look, with every shot matched so the whole piece feels deliberate.',
  },
  {
    title: 'Motion & sound design',
    body: 'Titles, lower thirds, transitions and a mix that makes the edit feel expensive.',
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
