// Allowed values for every enum-like column in the schema (SPEC.md + decisions).
// One place to change them; chips, filters and forms all read from here.

export const PILLARS = ['thinking', 'making', 'sharing'] as const
export type Pillar = (typeof PILLARS)[number]

export const LETTER_STAGES = ['idea', 'next_up', 'drafted', 'scheduled', 'published'] as const
export type LetterStage = (typeof LETTER_STAGES)[number]

export const VIDEO_STATUSES = ['idea', 'shot', 'edited', 'ready', 'scheduled', 'posted'] as const
export type VideoStatus = (typeof VIDEO_STATUSES)[number]

export const POST_STATUSES = ['planned', 'drafted', 'ready', 'scheduled', 'posted'] as const
export type PostStatus = (typeof POST_STATUSES)[number]

// substack_letter and youtube removed: letters and videos hold their own date and link.
export const PLATFORMS = ['note', 'linkedin', 'tiktok', 'ig_reel', 'ig_carousel', 'ig_post'] as const
export type Platform = (typeof PLATFORMS)[number]

export const FORMATS = ['video_essay', 'essay', 'guide', 'making_post'] as const
export type Format = (typeof FORMATS)[number]

export const MAIN_JOBS = ['attention', 'authority', 'conversion', 'all_three'] as const
export type MainJob = (typeof MAIN_JOBS)[number]

export const ANGLES = ['launch', 'callback', 'test', 'reply'] as const
export type Angle = (typeof ANGLES)[number]

// What a post is about when it doesn't come from a letter or video (work posts, LinkedIn on its own).
export const POST_KINDS = ['project', 'talk', 'teaching', 'process', 'studio', 'news', 'thought'] as const
export type PostKind = (typeof POST_KINDS)[number]

export const POST_KIND_LABELS: Record<PostKind, string> = {
  project: 'Project',
  talk: 'Talk or jury',
  teaching: 'Teaching',
  process: 'Process',
  studio: 'Studio core',
  news: 'News',
  thought: 'Random thought',
}

// Who a post is for (the five audiences in the socials brief).
export const AUDIENCES = ['agencies', 'clients', 'organisers', 'consultancy', 'beginners'] as const
export type Audience = (typeof AUDIENCES)[number]

export const AUDIENCE_LABELS: Record<Audience, string> = {
  agencies: 'Agencies and studios',
  clients: 'Direct clients',
  organisers: 'Organisers and schools',
  consultancy: 'Consultancy buyers',
  beginners: 'Early designers',
}

// Talks and pitches: talks, pitches, workshops and juries, from first idea to done.
export const TALK_KINDS = ['talk', 'pitch', 'workshop', 'jury'] as const
export type TalkKind = (typeof TALK_KINDS)[number]

export const TALK_STATUSES = ['idea', 'pitched', 'confirmed', 'done', 'declined'] as const
export type TalkStatus = (typeof TALK_STATUSES)[number]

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
  /** 'HH:MM', local time. Used when the letter is scheduled. */
  publish_time: string | null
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
  /** 'HH:MM', local time. */
  post_time: string | null
  kind: PostKind | null
  audience: Audience | null
  /** Why: what the post should do. */
  goal: string | null
  /** How: format and steps to make it. */
  how: string | null
  /** Figma frame, cover or video file. `link` is the live post. */
  asset_link: string | null
  hook: string | null
  angle: Angle | null
  link: string | null
  draft: string | null
  letter_id: string | null
  video_id: string | null
  /** The talk this post is about, if any. Independent of letter_id / video_id. */
  talk_id: string | null
  created_at: string
  updated_at: string
}

export type Talk = {
  id: string
  title: string
  kind: TalkKind
  /** Where: the conference, school or organiser. */
  event: string | null
  status: TalkStatus
  event_date: string | null
  /** When the pitch or application is due. */
  deadline: string | null
  fee_note: string | null
  link: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

// The four channels. Which platforms belong to each is fixed in src/data/channels.ts;
// the rules (rhythm, time, best days) live in the channel_rules table and are edited on the Strategy tab.
export const CHANNEL_IDS = ['substack', 'tiktok', 'instagram', 'linkedin'] as const
export type ChannelId = (typeof CHANNEL_IDS)[number]

export type ChannelRule = {
  id: string
  channel: ChannelId
  /** Posts a week, not counting the letter. Both null = not decided. */
  per_week_min: number | null
  per_week_max: number | null
  /** 'HH:MM', local time. */
  default_time: string
  /** 1 = Monday … 7 = Sunday. */
  best_days: number[]
  created_at: string
  updated_at: string
}

export type Video = {
  id: string
  topic: string
  status: VideoStatus
  /** When it goes out (set when scheduled). 'HH:MM', local time. */
  publish_date: string | null
  publish_time: string | null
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
