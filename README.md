# Orbit — Your people, your moments, in orbit

Orbit is a social app for sharing photo moments with friends. Stories that
last 24 hours, a photo feed with likes and comments, follows, suggested
people, trending tags, and a caption helper that suggests three captions
for every post.

**Figma design:** https://www.figma.com/design/wXk4oIiuwTYzCaMyK8Bcml
**Live web app:** https://orbitmoments.vercel.app
**License:** MIT — Copyright (c) 2026 Aryanmouli Cherupalli

## Who it helps

- Friends who want one calm place to share photo moments — no noise, no
  endless scrolling past strangers.
- People who like stories that disappear: a moment for a day, then gone.
- Anyone stuck on a caption — three honest suggestions, one tap to use.
- New accounts that want to find their people fast: suggested friends and
  trending tags on Discover.

## Features

- **Feed** — stories rail on top (gradient story rings, 24h expiry — expired
  stories drop off), then a photo post feed of big rounded cards with like
  (heart burst), comment count, save, caption and time ago. Two-pane layout
  on wide screens: feed left, suggested people + trending tags right.
- **Stories** — full-screen viewer with progress bars and a 24h countdown;
  closes at the end. “Your story” add tile sits first in the rail.
- **Create** — pick a photo from your library or choose a seeded demo photo,
  write a caption, tap “Suggest captions” for three ideas (tap to use), then
  share as a post or as a 24h story. Your post lands at the top of the feed
  with a banner right where you are looking.
- **Post detail & comments** — tap a post to open it big, read comments, and
  add your own.
- **Profiles** — avatar, bio, followers/following/posts counts, follow/unfollow
  toggle, photo grid.
- **Discover** — suggested people with follow buttons, trending tags, and the
  full photo feed.
- **Notifications** — likes, follows and comments, newest first.
- **Accounts** — sign in with Google or email, or continue as a guest for one
  visit. Signed-in users stay signed in; profile photo, display name and
  password reset live in Settings. Data is per-user only.
- **History** — posts you liked, commented on, or shared, saved for one-tap
  re-use, with a clear-history control.
- **Demo data** — six demo friends and nine demo photo moments come pre-loaded
  so the app can be tried right away. Demo data is clearly labelled and
  clearable from Settings.

## Tech stack

- React Native + Expo (SDK 58) + TypeScript, one codebase for Android, iOS
  and web (expo-router).
- Java serverless backend (`backend/`, owned separately) for caption
  suggestions at POST /api/caption — key server-side only. On-device demo
  caption writer when the endpoint is not configured.
- Firebase Authentication + Firestore for accounts and per-user data
  (owner-only rules in `firestore.rules`). Firebase is not wired in this
  build: TODO-ORBIT placeholders in `lib/firebase.ts` /
  `lib/firebase.native.ts` and `firebaseConfigured=false` in
  `lib/config.ts` — the account is at the 11-project limit, so an unused
  project must be deleted before Orbit gets one.
- Reanimated spring animations, expo-blur frosted glass, expo-haptics press
  feedback, Unbounded display type.

## How to run

```bash
npm install
npm run typecheck   # tsc --noEmit
npm run lint
npm start           # Expo dev server (Android / iOS / web)
npm run web         # web only
npx expo export --platform web      # static web build in dist/
npx expo export --platform android  # Android bundle check
```

For live caption suggestions, deploy the Java backend and set
`EXPO_PUBLIC_API_URL` to its origin; without it the app runs in honest
demo mode and says so. For Firebase accounts, delete an unused project
first (11-project limit), create the Orbit project, paste the real config
into `lib/firebase.ts` and `lib/firebase.native.ts`, and set
`firebaseConfigured=true` in `lib/config.ts`.

© Aryanmouli Cherupalli
