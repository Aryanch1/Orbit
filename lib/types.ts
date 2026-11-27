/** Orbit types — people, posts, stories, comments, follows, history, profile. */

export interface Person {
  id: string;
  name: string;
  username: string;
  bio: string;
  /** Tile colour for the initial avatar circle. */
  tileColor: string;
  followers: number;
  following: number;
  isDemo: boolean;
  createdAt: number;
}

export type PhotoKey =
  | 'demo-city-sunset'
  | 'demo-coffee'
  | 'demo-hike'
  | 'demo-dog'
  | 'demo-desk'
  | 'demo-beach';

export const PHOTO_KEYS: PhotoKey[] = [
  'demo-city-sunset',
  'demo-coffee',
  'demo-hike',
  'demo-dog',
  'demo-desk',
  'demo-beach',
];

export interface Post {
  id: string;
  authorId: string;
  caption: string;
  /** Local demo photo key, or a picked photo URI (data URI / file URI). */
  photoKey: PhotoKey | null;
  photoUri: string | null;
  likes: number;
  likedByMe: boolean;
  savedByMe: boolean;
  isDemo: boolean;
  createdAt: number;
}

export interface Story {
  id: string;
  authorId: string;
  /** Local demo photo key, or a picked photo URI. */
  photoKey: PhotoKey | null;
  photoUri: string | null;
  text: string;
  isDemo: boolean;
  createdAt: number;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  isDemo: boolean;
  createdAt: number;
}

export interface OrbitNotification {
  id: string;
  kind: 'like' | 'follow' | 'comment';
  actorId: string;
  postId: string | null;
  text: string;
  isDemo: boolean;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  at: number;
  postId: string;
  title: string;
  kind: 'liked' | 'commented' | 'posted' | 'viewed';
}

export interface UserProfile {
  uid: string;
  name: string | null;
  email: string | null;
  photo: string | null;
  provider: string | null;
}
