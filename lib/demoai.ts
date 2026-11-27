/**
 * Orbit on-device demo caption writer — honest, rule-based caption
 * suggestions used when the /api/caption endpoint is not configured
 * (no key, no backend). Every suggestion set is labelled DEMO in the
 * UI. The writer never pretends to see the photo: it works from the
 * words the user typed, plus a few gentle templates.
 */

export interface DemoCaption {
  caption: string;
  /** Which rule matched — shown nowhere in the UI, used by tests. */
  topic: string;
}

const FALLBACK_TOPIC = 'general';

function clean(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

function pickWords(input: string): string[] {
  return clean(input)
    .toLowerCase()
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .split(' ')
    .filter((w) => w.length > 2);
}

const RULES: { topic: string; match: RegExp; build: (words: string[]) => string[] }[] = [
  {
    topic: 'sunset',
    match: /sunset|sunrise|golden|dusk|skyline|city|evening/i,
    build: (words) => [
      `Golden hour did all the work — I just showed up with a camera.`,
      `The sky put on a show tonight, and ${words[0] ?? 'the city'} was the stage.`,
      `Some evenings ask for nothing but a pause and a good view.`,
    ],
  },
  {
    topic: 'coffee',
    match: /coffee|cafe|latte|brew|mug|morning/i,
    build: () => [
      `Slow morning, warm mug, nowhere to rush to.`,
      `Coffee first. Everything else can wait its turn.`,
      `Today's plan: one good cup, one quiet hour.`,
    ],
  },
  {
    topic: 'hike',
    match: /hike|trail|mountain|summit|walk|nature|outdoor/i,
    build: () => [
      `Miles in, worries out. The trail gives back what the week takes.`,
      `Up the hill, out of my head, into the view.`,
      `Every step up here is a small reset.`,
    ],
  },
  {
    topic: 'dog',
    match: /dog|puppy|pet|biscuit|golden|cat|animal/i,
    build: () => [
      `Certified good boy, on duty 24/7.`,
      `He runs the house. I just live here and take the photos.`,
      `Some friends have four legs and a better attitude than all of us.`,
    ],
  },
  {
    topic: 'beach',
    match: /beach|sea|ocean|wave|shore|sand|tide/i,
    build: () => [
      `Salt air, slow waves, and a full reset.`,
      `The tide came in and took the whole week with it.`,
      `Beach days: where doing nothing counts as doing something.`,
    ],
  },
  {
    topic: 'desk',
    match: /desk|work|setup|studio|make|create|project/i,
    build: () => [
      `Desk reset, head reset. Time to make something good.`,
      `A tidy desk and a fresh page — the best kind of starting line.`,
      `Small setup, big plans.`,
    ],
  },
];

/**
 * Write three caption suggestions from the user's own words. Always
 * returns three, never empty: the fallback uses the input verbatim so
 * the user's own voice stays in the captions.
 */
export function demoCaptions(input: string): DemoCaption[] {
  const text = clean(input);
  const words = pickWords(text);
  for (const rule of RULES) {
    if (rule.match.test(text)) {
      return rule.build(words).map((caption) => ({ caption, topic: rule.topic }));
    }
  }
  if (text) {
    return [
      { caption: text, topic: FALLBACK_TOPIC },
      { caption: `${text} — a small moment, kept.`, topic: FALLBACK_TOPIC },
      { caption: `Today, in one frame: ${text.toLowerCase()}.`, topic: FALLBACK_TOPIC },
    ];
  }
  return [
    { caption: 'A small moment, kept in orbit.', topic: FALLBACK_TOPIC },
    { caption: 'Some days are worth a photo.', topic: FALLBACK_TOPIC },
    { caption: 'Out in the world, one frame at a time.', topic: FALLBACK_TOPIC },
  ];
}

/** Suggested starter prompts shown on the Create screen. */
export const SUGGESTED_CAPTION_PROMPTS: string[] = [
  'City sunset after a long day',
  'Slow coffee morning',
  'Weekend hike with friends',
  'My dog being a good boy',
  'Beach day reset',
];
