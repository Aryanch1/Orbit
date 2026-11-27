import type {
  Comment,
  OrbitNotification,
  Person,
  PhotoKey,
  Post,
  Story,
} from './types';

/** One day in milliseconds — stories live for 24 hours. */
export const STORY_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Pure story-expiry check: a story is expired once it is older than
 * 24 hours. Exported for the feed and for tests.
 */
export function isStoryExpired(createdAt: number, now: number = Date.now()): boolean {
  return now - createdAt >= STORY_TTL_MS;
}

/** Live stories only — expired ones drop off the rail. */
export function liveStories(stories: Story[], now: number = Date.now()): Story[] {
  return stories.filter((s) => !isStoryExpired(s.createdAt, now));
}

/** Milliseconds left on a story, clamped at zero. */
export function storyRemainingMs(createdAt: number, now: number = Date.now()): number {
  return Math.max(0, STORY_TTL_MS - (now - createdAt));
}

/** "23h left" / "45m left" countdown for the story viewer. */
export function storyCountdownLabel(createdAt: number, now: number = Date.now()): string {
  const remaining = storyRemainingMs(createdAt, now);
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${minutes}m left`;
  if (minutes > 0) return `${minutes}m left`;
  return 'Expiring now';
}

/** "2h ago" / "45m ago" / "just now" style time-ago label. */
export function timeAgo(createdAt: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - createdAt);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/** Compact count, e.g. 1.2k for 1,240. */
export function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

/**
 * Seeded DEMO people — six friends with varied bios and follower
 * counts. Avatars are designed initial circles (no photos). Clearable
 * from Settings.
 */
export function seedPeople(now: Date = new Date()): Person[] {
  const created = now.getTime();
  const mk = (
    id: string,
    name: string,
    username: string,
    bio: string,
    tileColor: string,
    followers: number,
    following: number,
  ): Person => ({ id, name, username, bio, tileColor, followers, following, isDemo: true, createdAt: created });
  return [
    mk('demo-maya', 'Maya Chen', 'maya.wanders', 'Chasing golden hour, one city at a time.', '#7C3AED', 1284, 312),
    mk('demo-leo', 'Leo Park', 'leo.brews', 'Coffee first, code second. Home barista in training.', '#06B6D4', 842, 198),
    mk('demo-sana', 'Sana Kapoor', 'sana.trails', 'Weekend hiker, weekday dreamer. Mountains over meetings.', '#059669', 2103, 421),
    mk('demo-noah', 'Noah Brooks', 'noah.and.biscuit', 'Biscuit the golden retriever runs this account.', '#E11D74', 3567, 289),
    mk('demo-ivy', 'Ivy Nguyen', 'ivy.makes', 'Making things with my hands — pottery, prints, playlists.', '#F59E0B', 964, 512),
    mk('demo-omar', 'Omar Haddad', 'omar.frames', 'Street photography and slow mornings by the sea.', '#312E81', 1742, 365),
  ];
}

/** Seeded DEMO posts — 9 photo moments across the six demo people. */
export function seedPosts(now: Date = new Date()): Post[] {
  const t = now.getTime();
  const hour = 3600000;
  const mk = (
    id: string,
    authorId: string,
    caption: string,
    photoKey: PhotoKey,
    likes: number,
    createdAt: number,
  ): Post => ({
    id,
    authorId,
    caption,
    photoKey,
    photoUri: null,
    likes,
    likedByMe: false,
    savedByMe: false,
    isDemo: true,
    createdAt,
  });
  return [
    mk('demo-p1', 'demo-maya', 'The city turned gold for exactly four minutes tonight. Worth the wait.', 'demo-city-sunset', 214, t - 2 * hour),
    mk('demo-p2', 'demo-leo', 'Sunday pour-over, slow morning, no meetings. This is the good life.', 'demo-coffee', 96, t - 4 * hour),
    mk('demo-p3', 'demo-sana', 'Twelve miles, one blister, zero regrets. The view at the top did all the talking.', 'demo-hike', 342, t - 6 * hour),
    mk('demo-p4', 'demo-noah', 'Biscuit has decided the couch is his now. I just pay rent here.', 'demo-dog', 521, t - 8 * hour),
    mk('demo-p5', 'demo-omar', 'Salt air, slow waves, and nowhere to be. Beach days reset everything.', 'demo-beach', 187, t - 10 * hour),
    mk('demo-p6', 'demo-ivy', 'Desk reset: new plant, old mug, fresh notebook. Ready to make things.', 'demo-desk', 143, t - 14 * hour),
    mk('demo-p7', 'demo-maya', 'Same skyline, different mood. The city never repeats itself.', 'demo-city-sunset', 178, t - 20 * hour),
    mk('demo-p8', 'demo-leo', 'Second cup, second chapter. Some mornings are for reading, not rushing.', 'demo-coffee', 88, t - 26 * hour),
    mk('demo-p9', 'demo-sana', 'Trail snacks taste better at 9,000 feet. Science, probably.', 'demo-hike', 265, t - 30 * hour),
  ];
}

/**
 * Seeded DEMO stories — 5 stories, all fresh at seed time. A 25-hour-old
 * story is never seeded; the viewer drops anything past 24h on its own.
 */
export function seedStories(now: Date = new Date()): Story[] {
  const t = now.getTime();
  const hour = 3600000;
  const mk = (id: string, authorId: string, photoKey: PhotoKey, text: string, createdAt: number): Story => ({
    id,
    authorId,
    photoKey,
    photoUri: null,
    text,
    isDemo: true,
    createdAt,
  });
  return [
    mk('demo-s1', 'demo-maya', 'demo-city-sunset', 'Golden hour, downtown', t - 1 * hour),
    mk('demo-s2', 'demo-leo', 'demo-coffee', 'Morning brew ritual', t - 3 * hour),
    mk('demo-s3', 'demo-sana', 'demo-hike', 'Summit in sight', t - 5 * hour),
    mk('demo-s4', 'demo-noah', 'demo-dog', 'Biscuit says hi', t - 7 * hour),
    mk('demo-s5', 'demo-omar', 'demo-beach', 'Tide is coming in', t - 11 * hour),
  ];
}

/** Seeded DEMO comments on the demo posts. */
export function seedComments(now: Date = new Date()): Comment[] {
  const t = now.getTime();
  const hour = 3600000;
  const mk = (id: string, postId: string, authorId: string, text: string, createdAt: number): Comment => ({
    id,
    postId,
    authorId,
    text,
    isDemo: true,
    createdAt,
  });
  return [
    mk('demo-c1', 'demo-p1', 'demo-leo', 'That light is unreal. What time was this?', t - 1 * hour),
    mk('demo-c2', 'demo-p1', 'demo-sana', 'Worth every minute of the wait.', t - 50 * 60000),
    mk('demo-c3', 'demo-p3', 'demo-noah', 'Twelve miles?! My legs hurt just reading this.', t - 5 * hour),
    mk('demo-c4', 'demo-p4', 'demo-maya', 'Biscuit owns the couch now. It is his house.', t - 7 * hour),
    mk('demo-c5', 'demo-p2', 'demo-ivy', 'That mug is perfect. Where did you get it?', t - 3 * hour),
    mk('demo-c6', 'demo-p9', 'demo-omar', 'Trail snacks are elite. No notes.', t - 24 * hour),
  ];
}

/** Seeded DEMO notifications — likes, follows and comments. */
export function seedNotifications(now: Date = new Date()): OrbitNotification[] {
  const t = now.getTime();
  const hour = 3600000;
  const mk = (
    id: string,
    kind: OrbitNotification['kind'],
    actorId: string,
    postId: string | null,
    text: string,
    createdAt: number,
  ): OrbitNotification => ({ id, kind, actorId, postId, text, isDemo: true, createdAt });
  return [
    mk('demo-n1', 'like', 'demo-sana', 'demo-p1', 'liked your sunset photo', t - 40 * 60000),
    mk('demo-n2', 'comment', 'demo-leo', 'demo-p1', 'commented: "That light is unreal."', t - 1 * hour),
    mk('demo-n3', 'follow', 'demo-noah', null, 'started following you', t - 2 * hour),
    mk('demo-n4', 'like', 'demo-maya', 'demo-p3', 'liked your trail photo', t - 5 * hour),
    mk('demo-n5', 'comment', 'demo-ivy', 'demo-p2', 'commented: "That mug is perfect."', t - 3 * hour),
    mk('demo-n6', 'follow', 'demo-omar', null, 'started following you', t - 9 * hour),
  ];
}

/** Trending tags for Discover, seeded DEMO. */
export const TRENDING_TAGS: { tag: string; posts: number }[] = [
  { tag: 'goldenhour', posts: 1284 },
  { tag: 'coffeemorning', posts: 964 },
  { tag: 'traildays', posts: 842 },
  { tag: 'dogsoforbit', posts: 2103 },
  { tag: 'beachreset', posts: 657 },
  { tag: 'desksetup', posts: 421 },
];

/** Demo photos offered as picks on the Create screen. */
export const DEMO_PHOTO_CHOICES: { key: PhotoKey; label: string }[] = [
  { key: 'demo-city-sunset', label: 'City sunset' },
  { key: 'demo-coffee', label: 'Coffee' },
  { key: 'demo-hike', label: 'Trail' },
  { key: 'demo-dog', label: 'Dog' },
  { key: 'demo-desk', label: 'Desk' },
  { key: 'demo-beach', label: 'Beach' },
];
