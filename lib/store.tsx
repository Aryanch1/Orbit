import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  auth,
  db,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from './firebase';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from './firebase';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { firebaseConfigured } from './config';
import {
  liveStories,
  seedComments,
  seedNotifications,
  seedPeople,
  seedPosts,
  seedStories,
} from './data';
import { signInWithGoogle } from './google';
import type {
  Comment,
  HistoryEntry,
  OrbitNotification,
  Person,
  PhotoKey,
  Post,
  Story,
} from './types';

const PEOPLE_KEY = 'orbit:people:v1';
const POSTS_KEY = 'orbit:posts:v1';
const STORIES_KEY = 'orbit:stories:v1';
const COMMENTS_KEY = 'orbit:comments:v1';
const NOTIFS_KEY = 'orbit:notifications:v1';
const FOLLOWS_KEY = 'orbit:follows:v1';
const HISTORY_KEY = 'orbit:history:v1';
const SEEDED_KEY = 'orbit:seeded:v1';
const HISTORY_LIMIT = 30;

export interface AuthUser {
  uid: string;
  name: string | null;
  email: string | null;
  photo: string | null;
  /** 'google.com' or 'password' — how this account signs in. */
  provider: string | null;
}

export interface AddPostInput {
  caption: string;
  photoKey: PhotoKey | null;
  photoUri: string | null;
}

export interface AppState {
  people: Person[];
  posts: Post[];
  stories: Story[];
  comments: Comment[];
  notifications: OrbitNotification[];
  history: HistoryEntry[];
  /** Stories younger than 24h, newest first. */
  liveStories: Story[];
  /** Feed posts, newest first. */
  feedPosts: Post[];
  followingIds: string[];
  isFollowing: (personId: string) => boolean;
  toggleFollow: (personId: string) => void;
  /** Demo people/posts hidden (not deleted) while off. */
  showDemoData: boolean;
  setShowDemoData: (show: boolean) => void;
  user: AuthUser | null;
  authReady: boolean;
  guest: boolean;
  /** The signed-in/guest user's own person record (id 'me'). */
  me: Person;
  signIn: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  setAvatarData: (dataUrl: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  continueAsGuest: () => void;
  addPost: (input: AddPostInput) => Post;
  addStory: (input: { photoKey: PhotoKey | null; photoUri: string | null; text: string }) => Story;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  addComment: (postId: string, text: string) => Comment;
  commentsForPost: (postId: string) => Comment[];
  recordHistory: (entry: Omit<HistoryEntry, 'id' | 'at'>) => void;
  applyHistory: (entry: HistoryEntry) => Post | null;
  clearHistory: () => void;
  clearDemoData: () => void;
  personById: (id: string) => Person | undefined;
  postById: (id: string) => Post | undefined;
}

const AppContext = createContext<AppState | null>(null);

function loadJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const TILE_COLORS = ['#7C3AED', '#06B6D4', '#059669', '#E11D74', '#F59E0B', '#312E81'];

async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try {
    const ref = doc(db, 'users', u.uid);
    const snap = await getDoc(ref);
    const base = {
      displayName: u.displayName ?? '',
      email: u.email ?? '',
      photoURL: u.photoURL ?? '',
      lastLoginAt: serverTimestamp(),
    };
    if (!snap.exists()) {
      await setDoc(ref, { ...base, createdAt: serverTimestamp() });
    } else {
      await setDoc(ref, base, { merge: true });
    }
  } catch {
    // Sync is best-effort; the app keeps working offline.
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [notifications, setNotifications] = useState<OrbitNotification[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showDemoData, setShowDemoDataState] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const peopleRef = useRef<Person[]>([]);
  const postsRef = useRef<Post[]>([]);
  const storiesRef = useRef<Story[]>([]);
  const commentsRef = useRef<Comment[]>([]);
  const notifsRef = useRef<OrbitNotification[]>([]);
  const followsRef = useRef<string[]>([]);
  const historyRef = useRef<HistoryEntry[]>([]);
  const historyLoadedRef = useRef(false);
  const unsubsRef = useRef<(() => void)[]>([]);

  // Local data loads once at startup; first launch seeds demo people/posts.
  useEffect(() => {
    void (async () => {
      const [peRaw, poRaw, stRaw, coRaw, noRaw, foRaw, hRaw, seeded] = await Promise.all([
        AsyncStorage.getItem(PEOPLE_KEY),
        AsyncStorage.getItem(POSTS_KEY),
        AsyncStorage.getItem(STORIES_KEY),
        AsyncStorage.getItem(COMMENTS_KEY),
        AsyncStorage.getItem(NOTIFS_KEY),
        AsyncStorage.getItem(FOLLOWS_KEY),
        AsyncStorage.getItem(HISTORY_KEY),
        AsyncStorage.getItem(SEEDED_KEY),
      ]);
      const pe = loadJson<Person[]>(peRaw);
      if (pe && pe.length > 0) {
        setPeople(pe);
        setPosts(loadJson<Post[]>(poRaw) ?? []);
        setStories(loadJson<Story[]>(stRaw) ?? []);
        setComments(loadJson<Comment[]>(coRaw) ?? []);
        setNotifications(loadJson<OrbitNotification[]>(noRaw) ?? []);
        setFollowingIds(loadJson<string[]>(foRaw) ?? []);
        setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
      } else if (!seeded) {
        setPeople(seedPeople());
        setPosts(seedPosts());
        setStories(seedStories());
        setComments(seedComments());
        setNotifications(seedNotifications());
        setFollowingIds(['demo-maya', 'demo-sana']);
        setHistory([]);
        await AsyncStorage.setItem(SEEDED_KEY, '1');
      }
      historyLoadedRef.current = true;
    })();
  }, []);

  // Local mirrors.
  useEffect(() => {
    peopleRef.current = people;
    AsyncStorage.setItem(PEOPLE_KEY, JSON.stringify(people)).catch(() => undefined);
  }, [people]);
  useEffect(() => {
    postsRef.current = posts;
    AsyncStorage.setItem(POSTS_KEY, JSON.stringify(posts)).catch(() => undefined);
  }, [posts]);
  useEffect(() => {
    storiesRef.current = stories;
    AsyncStorage.setItem(STORIES_KEY, JSON.stringify(stories)).catch(() => undefined);
  }, [stories]);
  useEffect(() => {
    commentsRef.current = comments;
    AsyncStorage.setItem(COMMENTS_KEY, JSON.stringify(comments)).catch(() => undefined);
  }, [comments]);
  useEffect(() => {
    notifsRef.current = notifications;
    AsyncStorage.setItem(NOTIFS_KEY, JSON.stringify(notifications)).catch(() => undefined);
  }, [notifications]);
  useEffect(() => {
    followsRef.current = followingIds;
    AsyncStorage.setItem(FOLLOWS_KEY, JSON.stringify(followingIds)).catch(() => undefined);
  }, [followingIds]);
  useEffect(() => {
    historyRef.current = history;
    if (!historyLoadedRef.current) return;
    AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined);
  }, [history]);

  // Auth state: profile write, cloud subscriptions.
  // Readiness waits for Firebase to finish restoring any persisted
  // session from storage — the gate must not decide "signed out" (and
  // show Welcome) before the saved session has had its chance to load.
  useEffect(() => {
    let alive = true;
    void auth.authStateReady().then(() => {
      if (alive) setAuthReady(true);
    });
    const unsub = onAuthStateChanged(auth, (u) => {
      for (const fn of unsubsRef.current) fn();
      unsubsRef.current = [];
      if (!u) {
        setUser(null);
        return;
      }
      setUser({
        uid: u.uid,
        name: u.displayName,
        email: u.email,
        photo: u.photoURL,
        provider: u.providerData[0]?.providerId ?? null,
      });
      void upsertProfile(u);
      if (!firebaseConfigured) return;

      const subscribe = <T,>(
        colName: string,
        apply: (items: T[]) => void,
        local: () => T[],
        idOf: (item: T) => string,
      ) => {
        const col = collection(db, 'users', u.uid, colName);
        unsubsRef.current.push(
          onSnapshot(
            col,
            (snap) => {
              apply(snap.docs.map((d) => d.data() as T));
            },
            () => undefined,
          ),
        );
        // One-time merge: anything saved locally before sign-in joins the account.
        void (async () => {
          try {
            const cloud = await getDocs(col);
            const cloudIds = new Set(cloud.docs.map((d) => d.id));
            for (const item of local()) {
              const id = idOf(item);
              if (!cloudIds.has(id)) {
                await setDoc(
                  doc(db, 'users', u.uid, colName, id),
                  item as unknown as Record<string, unknown>,
                );
              }
            }
          } catch {
            // Best-effort merge only.
          }
        })();
      };
      subscribe<Person>('people', setPeople, () => peopleRef.current, (e) => e.id);
      subscribe<Post>('posts', setPosts, () => postsRef.current, (e) => e.id);
      subscribe<Story>('stories', setStories, () => storiesRef.current, (e) => e.id);
      subscribe<Comment>('comments', setComments, () => commentsRef.current, (e) => e.id);
      subscribe<OrbitNotification>('notifications', setNotifications, () => notifsRef.current, (e) => e.id);
      subscribe<HistoryEntry>('history', setHistory, () => historyRef.current, (h) => h.id);

      // Profile doc: a custom avatar / edited name stored there overrides
      // the auth copy.
      void (async () => {
        try {
          const snap = await getDoc(doc(db, 'users', u.uid));
          if (snap.exists()) {
            const data = snap.data();
            setUser((prev) =>
              prev && prev.uid === u.uid
                ? {
                    ...prev,
                    name: (data.displayName as string) || prev.name,
                    photo: (data.photoData as string) || prev.photo,
                  }
                : prev,
            );
          }
        } catch {
          // Keep the auth profile.
        }
      })();
    });
    return () => {
      alive = false;
      unsub();
    };
  }, []);

  const visiblePeople = useMemo(
    () => (showDemoData ? people : people.filter((p) => !p.isDemo)),
    [people, showDemoData],
  );
  const visiblePosts = useMemo(
    () => (showDemoData ? posts : posts.filter((p) => !p.isDemo)),
    [posts, showDemoData],
  );
  const visibleStories = useMemo(
    () => (showDemoData ? stories : stories.filter((s) => !s.isDemo)),
    [stories, showDemoData],
  );
  const visibleComments = useMemo(
    () => (showDemoData ? comments : comments.filter((c) => !c.isDemo)),
    [comments, showDemoData],
  );
  const visibleNotifications = useMemo(
    () => (showDemoData ? notifications : notifications.filter((n) => !n.isDemo)),
    [notifications, showDemoData],
  );

  const feedPosts = useMemo(
    () => [...visiblePosts].sort((a, b) => b.createdAt - a.createdAt),
    [visiblePosts],
  );
  const liveStoriesList = useMemo(
    () => liveStories(visibleStories).sort((a, b) => b.createdAt - a.createdAt),
    [visibleStories],
  );

  const me: Person = useMemo(
    () => ({
      id: 'me',
      name: user?.name ?? (guest ? 'Guest' : 'You'),
      username: user?.email ? user.email.split('@')[0] : 'you',
      bio: 'Sharing moments as they happen.',
      tileColor: TILE_COLORS[0],
      followers: 0,
      following: followingIds.length,
      isDemo: false,
      // The synthetic "me" record is not a stored row; its createdAt is unused.
      createdAt: 0,
    }),
    [user, guest, followingIds.length],
  );

  const signIn = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const cleanName = name.trim();
      if (cleanName) {
        await updateProfile(cred.user, { displayName: cleanName });
        setUser({
          uid: cred.user.uid,
          name: cleanName,
          email: cred.user.email,
          photo: null,
          provider: 'password',
        });
        void upsertProfile({ ...cred.user, displayName: cleanName } as User);
      }
    },
    [],
  );

  const updateDisplayName = useCallback(async (name: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    const clean = name.trim();
    await updateProfile(currentUser, { displayName: clean });
    if (firebaseConfigured) {
      await setDoc(doc(db, 'users', currentUser.uid), { displayName: clean }, { merge: true });
    }
    setUser((prev) => (prev ? { ...prev, name: clean } : prev));
  }, []);

  const setAvatarData = useCallback(async (dataUrl: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    if (firebaseConfigured) {
      await setDoc(doc(db, 'users', currentUser.uid), { photoData: dataUrl }, { merge: true });
    }
    setUser((prev) => (prev ? { ...prev, photo: dataUrl } : prev));
  }, []);

  const sendPasswordReset = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser?.email) return;
    await sendPasswordResetEmail(auth, currentUser.email);
  }, []);

  const resetPasswordForEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    // Back to the welcome screen — the gate routes there as soon as the
    // user is signed out and not a guest.
    setGuest(false);
  }, []);

  const continueAsGuest = useCallback(() => {
    // Deliberately NOT persisted: guest lasts for this visit only, so the
    // next open asks for sign-in again. A signed-in user, by contrast,
    // stays signed in (Firebase Auth persistence).
    setGuest(true);
  }, []);

  const syncDoc = useCallback(
    (colName: string, id: string, data: unknown) => {
      if (!user || !firebaseConfigured) return;
      void setDoc(doc(db, 'users', user.uid, colName, id), data).catch(() => undefined);
    },
    [user],
  );

  const recordHistory = useCallback(
    (entry: Omit<HistoryEntry, 'id' | 'at'>) => {
      const full: HistoryEntry = { ...entry, id: uid('h'), at: Date.now() };
      setHistory((prev) => [full, ...prev].slice(0, HISTORY_LIMIT));
      syncDoc('history', full.id, full);
    },
    [syncDoc],
  );

  const addPost = useCallback(
    (input: AddPostInput): Post => {
      const post: Post = {
        id: uid('post'),
        authorId: 'me',
        caption: input.caption.trim(),
        photoKey: input.photoKey,
        photoUri: input.photoUri,
        likes: 0,
        likedByMe: false,
        savedByMe: false,
        isDemo: false,
        createdAt: Date.now(),
      };
      setPosts((prev) => [post, ...prev]);
      syncDoc('posts', post.id, post);
      recordHistory({ postId: post.id, title: `You posted: ${post.caption.slice(0, 60)}`, kind: 'posted' });
      return post;
    },
    [syncDoc, recordHistory],
  );

  const addStory = useCallback(
    (input: { photoKey: PhotoKey | null; photoUri: string | null; text: string }): Story => {
      const story: Story = {
        id: uid('story'),
        authorId: 'me',
        photoKey: input.photoKey,
        photoUri: input.photoUri,
        text: input.text.trim(),
        isDemo: false,
        createdAt: Date.now(),
      };
      setStories((prev) => [story, ...prev]);
      syncDoc('stories', story.id, story);
      return story;
    },
    [syncDoc],
  );

  const toggleLike = useCallback(
    (postId: string) => {
      const post = postsRef.current.find((p) => p.id === postId);
      if (!post) return;
      const liked = !post.likedByMe;
      const updated: Post = { ...post, likedByMe: liked, likes: post.likes + (liked ? 1 : -1) };
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      syncDoc('posts', postId, updated);
      if (liked) {
        recordHistory({ postId, title: `You liked ${post.caption.slice(0, 60) || 'a photo'}`, kind: 'liked' });
      }
    },
    [syncDoc, recordHistory],
  );

  const toggleSave = useCallback(
    (postId: string) => {
      const post = postsRef.current.find((p) => p.id === postId);
      if (!post) return;
      const updated: Post = { ...post, savedByMe: !post.savedByMe };
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      syncDoc('posts', postId, updated);
    },
    [syncDoc],
  );

  const addComment = useCallback(
    (postId: string, text: string): Comment => {
      const comment: Comment = {
        id: uid('c'),
        postId,
        authorId: 'me',
        text: text.trim(),
        isDemo: false,
        createdAt: Date.now(),
      };
      setComments((prev) => [...prev, comment]);
      syncDoc('comments', comment.id, comment);
      const post = postsRef.current.find((p) => p.id === postId);
      recordHistory({
        postId,
        title: `You commented: ${text.trim().slice(0, 60)}`,
        kind: 'commented',
      });
      if (post) {
        // Keep the author in the loop: a demo notification lands for your comment.
        const note: OrbitNotification = {
          id: uid('n'),
          kind: 'comment',
          actorId: 'me',
          postId,
          text: `commented on ${post.authorId === 'me' ? 'your' : 'a'} photo`,
          isDemo: false,
          createdAt: Date.now(),
        };
        setNotifications((prev) => [note, ...prev]);
      }
      return comment;
    },
    [syncDoc, recordHistory],
  );

  const commentsForPost = useCallback(
    (postId: string) => visibleComments.filter((c) => c.postId === postId).sort((a, b) => a.createdAt - b.createdAt),
    [visibleComments],
  );

  const isFollowing = useCallback(
    (personId: string) => followingIds.includes(personId),
    [followingIds],
  );

  const toggleFollow = useCallback((personId: string) => {
    setFollowingIds((prev) => {
      const next = prev.includes(personId) ? prev.filter((id) => id !== personId) : [...prev, personId];
      const person = peopleRef.current.find((p) => p.id === personId);
      if (person) {
        const delta = prev.includes(personId) ? -1 : 1;
        setPeople((all) =>
          all.map((p) => (p.id === personId ? { ...p, followers: Math.max(0, p.followers + delta) } : p)),
        );
      }
      return next;
    });
  }, []);

  const applyHistory = useCallback((entry: HistoryEntry): Post | null => {
    return postsRef.current.find((p) => p.id === entry.postId) ?? null;
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    if (user && firebaseConfigured) {
      void (async () => {
        try {
          const snap = await getDocs(collection(db, 'users', user.uid, 'history'));
          await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
        } catch {
          // The subscription will reconcile the visible list.
        }
      })();
    }
  }, [user]);

  const clearDemoData = useCallback(() => {
    const demoPersonIds = new Set(peopleRef.current.filter((p) => p.isDemo).map((p) => p.id));
    setPeople((prev) => prev.filter((p) => !p.isDemo));
    setPosts((prev) => prev.filter((p) => !p.isDemo));
    setStories((prev) => prev.filter((s) => !s.isDemo));
    setComments((prev) => prev.filter((c) => !c.isDemo));
    setNotifications((prev) => prev.filter((n) => !n.isDemo));
    setFollowingIds((prev) => prev.filter((id) => !demoPersonIds.has(id)));
    setHistory((prev) => {
      const demoPostIds = new Set(postsRef.current.filter((p) => p.isDemo).map((p) => p.id));
      return prev.filter((h) => !demoPostIds.has(h.postId));
    });
    if (user && firebaseConfigured) {
      for (const person of peopleRef.current.filter((p) => p.isDemo)) {
        void deleteDoc(doc(db, 'users', user.uid, 'people', person.id)).catch(() => undefined);
      }
      for (const post of postsRef.current.filter((p) => p.isDemo)) {
        void deleteDoc(doc(db, 'users', user.uid, 'posts', post.id)).catch(() => undefined);
      }
      for (const story of storiesRef.current.filter((s) => s.isDemo)) {
        void deleteDoc(doc(db, 'users', user.uid, 'stories', story.id)).catch(() => undefined);
      }
      for (const comment of commentsRef.current.filter((c) => c.isDemo)) {
        void deleteDoc(doc(db, 'users', user.uid, 'comments', comment.id)).catch(() => undefined);
      }
      for (const note of notifsRef.current.filter((n) => n.isDemo)) {
        void deleteDoc(doc(db, 'users', user.uid, 'notifications', note.id)).catch(() => undefined);
      }
    }
  }, [user]);

  const setShowDemoData = useCallback((show: boolean) => {
    setShowDemoDataState(show);
  }, []);

  const personById = useCallback(
    (id: string) => (id === 'me' ? me : people.find((p) => p.id === id)),
    [people, me],
  );

  const postById = useCallback(
    (id: string) => posts.find((p) => p.id === id),
    [posts],
  );

  const value = useMemo<AppState>(
    () => ({
      people: visiblePeople,
      posts: visiblePosts,
      stories: visibleStories,
      comments: visibleComments,
      notifications: visibleNotifications,
      history,
      liveStories: liveStoriesList,
      feedPosts,
      followingIds,
      isFollowing,
      toggleFollow,
      showDemoData,
      setShowDemoData,
      user,
      authReady,
      guest,
      me,
      signIn,
      signInWithEmail,
      signUpWithEmail,
      updateDisplayName,
      setAvatarData,
      sendPasswordReset,
      resetPasswordForEmail,
      signOut,
      continueAsGuest,
      addPost,
      addStory,
      toggleLike,
      toggleSave,
      addComment,
      commentsForPost,
      recordHistory,
      applyHistory,
      clearHistory,
      clearDemoData,
      personById,
      postById,
    }),
    [
      visiblePeople,
      visiblePosts,
      visibleStories,
      visibleComments,
      visibleNotifications,
      history,
      liveStoriesList,
      feedPosts,
      followingIds,
      isFollowing,
      toggleFollow,
      showDemoData,
      setShowDemoData,
      user,
      authReady,
      guest,
      me,
      signIn,
      signInWithEmail,
      signUpWithEmail,
      updateDisplayName,
      setAvatarData,
      sendPasswordReset,
      resetPasswordForEmail,
      signOut,
      continueAsGuest,
      addPost,
      addStory,
      toggleLike,
      toggleSave,
      addComment,
      commentsForPost,
      recordHistory,
      applyHistory,
      clearHistory,
      clearDemoData,
      personById,
      postById,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
