// DUMMY DATA for building the screens before Supabase exists (step 8 replaces this file).
// Titles follow the shape of real QUE letters; bodies are placeholder text.
import type { Letter, Post, Video } from '../types/content'

const ts = '2026-12-01T09:00:00Z'

type StrategyFields =
  | 'premise_angle' | 'why_readers_care' | 'builds' | 'suggested_format' | 'strategy_territory' | 'strategy_ref'
  | 'strategy_rank' | 'strategy_score' | 'strategy_why_here' | 'strategy_status' | 'strategy_note' | 'conversion_hook' | 'notes_plan'

// Sample letters carry no strategy info.
const NO_STRATEGY: Pick<Letter, StrategyFields> = {
  premise_angle: null, why_readers_care: null, builds: null, suggested_format: null, strategy_territory: null,
  strategy_ref: null, strategy_rank: null, strategy_score: null, strategy_why_here: null, strategy_status: null,
  strategy_note: null, conversion_hook: null, notes_plan: null,
}

export const MOCK_LETTERS: Letter[] = ([
  {
    id: 'l-31',
    title: '“I like it” is not an answer',
    idea_no: 31,
    stage: 'published',
    format: 'essay',
    pillar: 'thinking',
    main_job: 'authority',
    first_win: 'A reader replies with their own version of the question',
    publish_date: '2026-11-20',
    substack_url: 'https://quenewsletter.substack.com/p/i-like-it-is-not-an-answer',
    talking_points: `- Clients say "I like it" and we treat it as approval
- It tells you how they feel, and nothing about whether the work does its job
- Three questions I ask instead
- What changed when I stopped accepting it`,
    script_notes: `Open on the meeting where everyone liked the logo and nobody could say why.

Keep the three questions as a list. They're the part people will screenshot.`,
    small_sections: `**What I'm reading:** a book on critique in art school.

**One thing I made:** a feedback card I now send before every review.`,
    what_happened: `Most replies of any letter this year. People sent their own versions of the questions.

The Note with the three questions did better than the letter itself.`,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-33',
    title: 'The 60% problem',
    idea_no: 33,
    stage: 'published',
    format: 'video_essay',
    pillar: 'making',
    main_job: 'attention',
    first_win: '50 new subscribers from the video',
    publish_date: '2026-11-27',
    substack_url: 'https://quenewsletter.substack.com/p/the-60-problem',
    talking_points: `- Most projects stall at around 60%
- The fun part is over, the finish is still far away
- Why this is where good work dies
- How I push through: smaller finish lines, a deadline someone else can see`,
    script_notes: `**Hook:** "Every project I've abandoned died at the same point."

Show the folder of unfinished projects on screen. Real ones.

End card: read more in my Substack.`,
    small_sections: `**Tool of the week:** a plain checklist, on paper.`,
    what_happened: `The video did most of the work. The letter got fewer opens than usual but more new subscribers.

Worth doing another video essay in January.`,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-35',
    title: 'Being my own worst client',
    idea_no: 35,
    stage: 'published',
    format: 'essay',
    pillar: 'sharing',
    main_job: 'all_three',
    first_win: 'Someone books a call after reading it',
    publish_date: '2026-12-04',
    substack_url: 'https://quenewsletter.substack.com/p/being-my-own-worst-client',
    talking_points: `- I would never let a client brief me the way I brief myself
- No deadline, no scope, constant changes of mind
- Writing myself a proper brief for my own site`,
    script_notes: null,
    small_sections: `**Behind the scenes:** the brief I wrote for myself, as a template.`,
    what_happened: `Two calls booked in the same week. The template link got the most clicks.`,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-36',
    title: 'Pause what you know',
    idea_no: 36,
    stage: 'published',
    format: 'essay',
    pillar: 'thinking',
    main_job: 'authority',
    first_win: 'A reply from someone outside design',
    publish_date: '2026-12-11',
    substack_url: 'https://quenewsletter.substack.com/p/pause-what-you-know',
    talking_points: `- Experience makes you fast, and fast makes you skip the looking
- The best ideas this year came from questions I thought I already knew the answer to
- A small habit: one "beginner hour" a week`,
    script_notes: null,
    small_sections: null,
    what_happened: `Quiet week. A few thoughtful replies, one from a nurse, which I loved.`,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-38',
    title: 'What a brief is really for',
    idea_no: 38,
    stage: 'drafted',
    format: 'guide',
    pillar: 'making',
    main_job: 'conversion',
    first_win: '10 downloads of the brief template',
    publish_date: '2026-12-18',
    substack_url: null,
    talking_points: `- A brief is a tool for saying no, later
- The five questions every brief should answer
- Follow-up to "Being my own worst client"`,
    script_notes: `Draft is done. Needs a shorter intro and the template link at the end.`,
    small_sections: `**From the inbox:** the question that started this one.`,
    what_happened: null,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-39',
    title: 'Notes I never sent',
    idea_no: 39,
    stage: 'next_up',
    format: 'making_post',
    pillar: 'sharing',
    main_job: 'attention',
    first_win: 'Three people share their own unsent note',
    publish_date: '2027-01-08',
    substack_url: null,
    talking_points: `- My drafts folder of Substack Notes I never posted
- What they have in common
- Posting three of them, finally`,
    script_notes: null,
    small_sections: null,
    what_happened: null,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-40',
    title: 'Taste you can practise',
    idea_no: 40,
    stage: 'next_up',
    format: 'video_essay',
    pillar: 'thinking',
    main_job: 'authority',
    first_win: 'Someone tries the exercise and sends it back',
    publish_date: null,
    substack_url: null,
    talking_points: `- People talk about taste as if you're born with it
- A weekly exercise: copy one thing you admire, then change one thing`,
    script_notes: null,
    small_sections: null,
    what_happened: null,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-41',
    title: 'The feedback I wish I’d had at 25',
    idea_no: 41,
    stage: 'idea',
    format: 'essay',
    pillar: 'sharing',
    main_job: null,
    first_win: 'A reply from someone early in their career',
    publish_date: null,
    substack_url: null,
    talking_points: null,
    script_notes: null,
    small_sections: null,
    what_happened: null,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-42',
    title: 'Designing for the second read',
    idea_no: 42,
    stage: 'idea',
    format: 'guide',
    pillar: 'making',
    main_job: null,
    first_win: null,
    publish_date: null,
    substack_url: null,
    talking_points: null,
    script_notes: null,
    small_sections: null,
    what_happened: null,
    created_at: ts,
    updated_at: ts,
  },
  {
    id: 'l-43',
    title: 'Why I stopped saying “quick question”',
    idea_no: 43,
    stage: 'idea',
    format: null,
    pillar: 'thinking',
    main_job: null,
    first_win: null,
    publish_date: null,
    substack_url: null,
    talking_points: null,
    script_notes: null,
    small_sections: null,
    what_happened: null,
    created_at: ts,
    updated_at: ts,
  },
] satisfies Omit<Letter, StrategyFields | 'publish_time'>[]).map((l) => ({ ...l, publish_time: null, ...NO_STRATEGY }))

function post(
  p: Omit<Post, 'created_at' | 'updated_at' | 'video_id' | 'letter_id' | 'talk_id' | 'link' | 'draft' | 'post_time' | 'kind' | 'audience' | 'goal' | 'how' | 'asset_link'> & {
    link?: string
    draft?: string
    letter_id?: string
    video_id?: string
  },
): Post {
  return { post_time: null, kind: null, audience: null, goal: null, how: null, asset_link: null, link: null, draft: null, letter_id: null, video_id: null, talk_id: null, created_at: ts, updated_at: ts, ...p }
}

export const MOCK_POSTS: Post[] = [
  post({ id: 'p-1', title: 'The three questions', platform: 'note', status: 'posted', post_date: '2026-11-20', hook: 'Next time a client says "I like it", ask this.', angle: 'launch', letter_id: 'l-31' }),
  post({ id: 'p-2', title: 'Feedback is a brief in disguise', platform: 'note', status: 'posted', post_date: '2026-11-24', hook: 'A reader sent me this and I can’t stop thinking about it.', angle: 'callback', letter_id: 'l-31' }),
  post({ id: 'p-3', title: '“I like it” on LinkedIn', platform: 'linkedin', status: 'posted', post_date: '2026-11-21', hook: '"I like it" is the most useless feedback in design.', angle: 'launch', letter_id: 'l-31' }),
  post({ id: 'p-4', title: 'The folder of unfinished things', platform: 'note', status: 'posted', post_date: '2026-11-27', hook: 'Every project I’ve abandoned died at 60%.', angle: 'launch', letter_id: 'l-33' }),
  post({ id: 'p-5', title: 'Smaller finish lines', platform: 'linkedin', status: 'posted', post_date: '2026-11-30', hook: 'The trick that got me past 60%.', angle: 'callback', letter_id: 'l-33' }),
  post({ id: 'p-6', title: 'My brief, for me', platform: 'note', status: 'posted', post_date: '2026-12-04', hook: 'I wrote myself a client brief. It was humbling.', angle: 'launch', letter_id: 'l-35' }),
  post({ id: 'p-7', title: 'Worst client reply thread', platform: 'note', status: 'posted', post_date: '2026-12-07', hook: null, angle: 'reply', letter_id: 'l-35' }),
  post({ id: 'p-8', title: 'Beginner hour', platform: 'note', status: 'posted', post_date: '2026-12-11', hook: 'Once a week I pretend I know nothing.', angle: 'launch', letter_id: 'l-36' }),
  post({ id: 'p-9', title: 'Beginner hour, one week in', platform: 'note', status: 'drafted', post_date: '2026-12-19', hook: null, angle: 'callback', letter_id: 'l-36' }),
  post({ id: 'p-10', title: 'Five questions a brief answers', platform: 'note', status: 'ready', post_date: '2026-12-18', hook: 'If your brief can’t answer these five, it’s a wish list.', angle: 'launch', letter_id: 'l-38', draft: `If your brief can't answer these five, it's a wish list:\n\n1. Who is this for?\n2. What should they do after?\n3. What does done look like?\n4. What are we not doing?\n5. Who decides?` }),
  post({ id: 'p-11', title: 'A brief is a tool for saying no', platform: 'linkedin', status: 'planned', post_date: '2026-12-21', hook: null, angle: 'callback', letter_id: 'l-38' }),
  post({ id: 'p-12', title: 'Brief template test', platform: 'note', status: 'planned', post_date: null, hook: null, angle: 'test', letter_id: 'l-38' }),
  post({ id: 'p-13', title: 'What I learned from 40 letters', platform: 'ig_carousel', status: 'drafted', post_date: '2026-12-22', hook: '40 letters in. Here’s what I’d tell myself at letter 1.', angle: 'test', draft: `Slide 1: 40 letters in. Here's what I'd tell myself at letter 1.\n\nSlide 2: Write the title last.\n\nSlide 3: One idea per letter. Save the rest.\n\nSlide 4: Nobody minds a short one.` }),
  post({ id: 'p-14', title: 'Reply to the thread on design feedback', platform: 'linkedin', status: 'planned', post_date: null, hook: null, angle: 'reply' }),
  post({ id: 'p-15', title: 'The year in letters', platform: 'note', status: 'planned', post_date: '2026-12-31', hook: 'Every letter I sent this year, in one line each.', angle: 'callback' }),
  post({ id: 'p-16', title: 'Brief template, a week later', platform: 'note', status: 'planned', post_date: '2026-12-28', hook: null, angle: 'callback', letter_id: 'l-38' }),
]

// Videos: the timeless bank. Some linked to a letter, most not.
function video(v: Omit<Video, 'created_at' | 'updated_at' | 'letter_id' | 'youtube_url' | 'talking_points' | 'notes' | 'publish_date' | 'publish_time'> & Partial<Video>): Video {
  return { letter_id: null, youtube_url: null, talking_points: null, notes: null, publish_date: null, publish_time: null, created_at: ts, updated_at: ts, ...v }
}

export const MOCK_VIDEOS: Video[] = [
  video({
    id: 'v-1',
    topic: 'The 60% problem',
    status: 'posted',
    letter_id: 'l-33',
    youtube_url: 'https://www.youtube.com/watch?v=example60',
    talking_points: `- Every abandoned project dies at the same point
- Show the folder of unfinished things
- Smaller finish lines, a deadline someone else can see`,
    notes: `Shot in one take at the desk. Ends with "read more in my Substack".`,
  }),
  video({
    id: 'v-2',
    topic: 'How I keep a swipe file I actually use',
    status: 'posted',
    youtube_url: 'https://www.youtube.com/watch?v=exampleswipe',
    talking_points: `- Most swipe files are graveyards
- One rule: write one line on why you saved it
- Review it every Sunday, delete half`,
    notes: `Screen recording of the folder plus talking head.`,
  }),
  video({
    id: 'v-3',
    topic: 'Three questions to ask instead of “do you like it?”',
    status: 'ready',
    letter_id: 'l-31',
    talking_points: `- What should this make people do?
- What's the first thing you noticed?
- What would you remove?`,
    notes: `Final cut exported. Thumbnail still to pick.`,
  }),
  video({
    id: 'v-4',
    topic: 'My desk on a slow morning',
    status: 'ready',
    talking_points: `- The three things always on the desk
- Why the laptop stays closed until 10`,
    notes: null,
  }),
  video({
    id: 'v-5',
    topic: 'What a brief is really for',
    status: 'edited',
    letter_id: 'l-38',
    talking_points: `- A brief is a tool for saying no, later
- Walk through the five questions on paper`,
    notes: `Edit is done. Needs captions and the end card.`,
  }),
  video({
    id: 'v-6',
    topic: 'Copying to learn taste',
    status: 'shot',
    letter_id: 'l-40',
    talking_points: `- Copy one thing you admire, then change one thing
- Show three before/afters from my sketchbook`,
    notes: `Footage is on the SD card. B-roll of the sketchbook too.`,
  }),
  video({
    id: 'v-7',
    topic: 'Why I write by hand first',
    status: 'shot',
    talking_points: `- Slower hands, fewer bad ideas
- The notebook I use and how I index it`,
    notes: null,
  }),
  video({
    id: 'v-8',
    topic: 'A week of sketchbook pages',
    status: 'idea',
  }),
  video({
    id: 'v-9',
    topic: 'How I name projects',
    status: 'idea',
    talking_points: `- The naming doc I keep for every project`,
  }),
]

export const MOCK_SHORTS: Post[] = [
  post({ id: 's-1', title: 'The folder of unfinished things', platform: 'tiktok', status: 'posted', post_date: '2026-11-28', hook: 'Every project I’ve abandoned died at the same point.', angle: 'launch', video_id: 'v-1' }),
  post({ id: 's-2', title: 'Smaller finish lines', platform: 'ig_reel', status: 'posted', post_date: '2026-12-01', hook: 'The trick that got me past 60%.', angle: 'callback', video_id: 'v-1' }),
  post({ id: 's-3', title: 'One line on why you saved it', platform: 'tiktok', status: 'posted', post_date: '2026-11-12', hook: 'Your swipe file is a graveyard. Here’s the fix.', angle: 'launch', video_id: 'v-2' }),
  post({ id: 's-4', title: 'Sunday swipe review', platform: 'ig_reel', status: 'posted', post_date: '2026-11-16', hook: 'Every Sunday I delete half my inspiration.', angle: 'callback', video_id: 'v-2' }),
  post({ id: 's-5', title: 'What should this make people do?', platform: 'tiktok', status: 'ready', post_date: '2026-12-20', hook: 'Stop asking clients if they like it.', angle: 'launch', video_id: 'v-3' }),
  post({ id: 's-6', title: 'What would you remove?', platform: 'ig_reel', status: 'planned', post_date: null, hook: 'The best feedback question is about deleting.', angle: 'test', video_id: 'v-3' }),
  post({ id: 's-7', title: 'A brief is a tool for saying no', platform: 'tiktok', status: 'planned', post_date: null, hook: 'Your brief is for later, when you need to say no.', angle: 'launch', video_id: 'v-5' }),
]
