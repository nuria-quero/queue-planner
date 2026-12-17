// Allowed values for every enum-like column in the schema (SPEC.md + decisions).
// One place to change them; chips, filters and forms all read from here.

export const PILLARS = ['thinking', 'making', 'sharing'] as const
export type Pillar = (typeof PILLARS)[number]

export const LETTER_STAGES = ['idea', 'next_up', 'drafted', 'published'] as const
export type LetterStage = (typeof LETTER_STAGES)[number]

export const VIDEO_STATUSES = ['idea', 'shot', 'edited', 'ready', 'posted'] as const
export type VideoStatus = (typeof VIDEO_STATUSES)[number]

export const POST_STATUSES = ['planned', 'drafted', 'ready', 'posted'] as const
export type PostStatus = (typeof POST_STATUSES)[number]

// substack_letter and youtube removed: letters and videos hold their own date and link.
export const PLATFORMS = ['note', 'linkedin', 'tiktok', 'ig_reel', 'ig_carousel'] as const
export type Platform = (typeof PLATFORMS)[number]

export const FORMATS = ['video_essay', 'essay', 'guide', 'making_post'] as const
export type Format = (typeof FORMATS)[number]

export const MAIN_JOBS = ['attention', 'authority', 'conversion', 'all_three'] as const
export type MainJob = (typeof MAIN_JOBS)[number]

export const ANGLES = ['launch', 'callback', 'test', 'reply'] as const
export type Angle = (typeof ANGLES)[number]

export const FORMAT_LABELS: Record<Format, string> = {
  video_essay: 'Video essay',
  essay: 'Essay',
  guide: 'Guide',
  making_post: 'Making-of post',
}

export const MAIN_JOB_LABELS: Record<MainJob, string> = {
  attention: 'Attention',
  authority: 'Authority',
  conversion: 'Conversion',
  all_three: 'All three',
}

export const ANGLE_LABELS: Record<Angle, string> = {
  launch: 'Launch',
  callback: 'Callback',
  test: 'Test',
  reply: 'Reply',
}

// Row shapes, matching the Postgres schema (owner / notion_id left out until step 8).
// Dates are ISO strings: 'YYYY-MM-DD' for date columns.

export type Letter = {
  id: string
  title: string
  idea_no: number | null
  stage: LetterStage
  format: Format | null
  pillar: Pillar | null
  main_job: MainJob | null
  first_win: string | null
  publish_date: string | null
  substack_url: string | null
  talking_points: string | null
  script_notes: string | null
  small_sections: string | null
  what_happened: string | null
  // From the editorial strategy (scripts/strategy). All optional.
  premise_angle: string | null
  why_readers_care: string | null
  builds: string | null
  suggested_format: string | null
  strategy_territory: string | null
  strategy_ref: number | null
  strategy_rank: number | null
  strategy_score: number | null
  strategy_why_here: string | null
  strategy_status: 'cut' | 'hold' | null
  strategy_note: string | null
  conversion_hook: string | null
  notes_plan: string | null
  created_at: string
  updated_at: string
}

export type Post = {
  id: string
  title: string
  platform: Platform
  status: PostStatus
  post_date: string | null
  hook: string | null
  angle: Angle | null
  link: string | null
  draft: string | null
  letter_id: string | null
  video_id: string | null
  created_at: string
  updated_at: string
}

export type Video = {
  id: string
  topic: string
  status: VideoStatus
  letter_id: string | null
  youtube_url: string | null
  talking_points: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

/** Platforms a short cut from a video can go to. */
export const SHORT_PLATFORMS = ['tiktok', 'ig_reel'] as const satisfies readonly Platform[]
export type ShortPlatform = (typeof SHORT_PLATFORMS)[number]
