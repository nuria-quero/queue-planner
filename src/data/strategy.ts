// The editorial strategy, as a read-only reminder for the Strategy tab.
// Static on purpose: edit the text here, there's no database behind it.
import type { Tone } from '../components/ui/tones'

export const ONE_IDEA = {
  lead: 'Own one idea: the first win.',
  body: 'Every letter should leave a creative person able to start, unstick or finish something.',
}

export const CALLS: { title: string; body: string }[] = [
  {
    title: 'Lead with the AI-overwhelm moment, not XR.',
    body: 'The audience is tired and scared of the pace, not of being replaced. You use AI daily and still make things by hand.',
  },
  {
    title: 'Write first, then turn the letter into video.',
    body: 'Writing is the hard part, so the letter stays the source; a letter gets a video when it adds something for organisers, schools and clients, posted whenever.',
  },
  {
    title: 'Drop the 15–20 posts rule before promoting.',
    body: 'Growth happens inside the app (Notes, recommendations). Start both in January.',
  },
  {
    title: 'Turn your XR methods into everyday ideas.',
    body: 'Void→First Win and the Brief-Building Method, taken out of XR, are ideas anyone can use.',
  },
]

export type Job = 'attention' | 'authority' | 'conversion'

export const JOB_TONE: Record<Job, Tone> = { attention: 'rose', authority: 'blue', conversion: 'green' }
export const JOB_LABEL: Record<Job, string> = { attention: 'Attention', authority: 'Authority', conversion: 'Conversion' }

export const JOBS: { job: Job; does: string; how: string; signal: string }[] = [
  {
    job: 'attention',
    does: "Reaches people who don't know you.",
    how: 'One sharp claim, timely, short.',
    signal: 'Restacks, new followers, subscribers from Notes.',
  },
  {
    job: 'authority',
    does: 'Makes organisers, educators and studio leads take you seriously.',
    how: 'An original method, a diagram, specific examples.',
    signal: 'Forwards, saves, invitations.',
  },
  {
    job: 'conversion',
    does: 'Turns a reader into a subscriber.',
    how: 'Promises more: a series, a resource, "next week...".',
    signal: 'Subscribe rate per post.',
  },
]

export const JOBS_MIX = [
  'Monthly mix: two attention, one authority, one conversion. Every letter gets a small conversion hook: one line near the end saying what’s coming next.',
  'January leans to conversion; from February, two attention letters a month.',
]

export const TERRITORIES: { name: string; note?: string }[] = [
  { name: 'First wins', note: 'Flagship. The other four feed it.' },
  { name: 'Making in the slop era' },
  { name: 'Freelance without the filter' },
  { name: 'Everyone comes from somewhere else' },
  { name: 'How to think on day one' },
]

export const SERIES: { name: string; cadence: string; what: string }[] = [
  { name: 'First 30 Seconds', cadence: 'Monthly', what: 'Signature series.' },
  { name: 'Fuck it Friday', cadence: 'Monthly section', what: 'One ask, and what happened.' },
  { name: 'AI for dummies (aka me)', cadence: 'Weekly section', what: 'Small and real.' },
  { name: 'Half-made', cadence: 'Occasional', what: 'One unfinished thing and why it stalled.' },
]

export const NOTES_ROUTINE = {
  lead: '20 minutes a day, scheduled natively.',
  perLetter: [
    'The one-line claim',
    'A picture of the first win',
    'A question the letter answers',
    'A clip from the video',
  ],
  otherDays: 'Restack 2–3 writers with a real comment.',
  recommendations: 'Recommendations on now: 5–8 writers.',
}

export const COMING_BACK = {
  habits: [
    'Same day and time every week.',
    'Welcome email = the seven questions.',
    'Every letter ends with a question to reply to.',
    'Answer replies in the next letter.',
  ],
  measure: 'Subscribers from Notes and recommendations, replies, restacks.',
  ignore: 'Views.',
}

export const JANUARY: { date: string; title: string; jobs: Job[] }[] = [
  { date: 'Fri 8 Jan', title: 'The 60% problem', jobs: ['conversion'] },
  { date: 'Fri 15 Jan', title: 'You’re not scared of AI. You’re scared of the speed', jobs: ['attention'] },
  { date: 'Fri 22 Jan', title: 'The first 30 seconds of anything', jobs: ['authority', 'conversion'] },
  { date: 'Fri 29 Jan', title: 'Nobody tells you freelance is mostly waiting', jobs: ['conversion'] },
]

export const BEFORE_JANUARY = [
  'Turn on recommendations and add 5–8 writers.',
  'Rewrite the welcome email around the seven questions.',
  'Set up the Notes routine.',
  'Add ideas #1–#10 to the backlog.',
]

export const FULL_DOC_URL = 'https://claude.ai/artifact/TYWdcGvQHDVY1Qf1W355tV'
