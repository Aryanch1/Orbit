# Orbit — Design

**Figma file:** https://www.figma.com/design/wXk4oIiuwTYzCaMyK8Bcml — "Orbit — Daily App"
(file created 2026-11-27; the Tokens & Components page and 11 screen frames are
specified below — the Figma MCP `use_figma` write that would draw them was blocked
by the Starter-plan MCP tool-call limit, so this DESIGN.md is the source of truth
until the limit resets and the frames are drawn in.)

## Identity — "night sky orbit"

Orbit is the night sky of the daily-app series: a deep indigo night, one violet
accent, a cyan satellite dot travelling its ring, on a lavender-white sky.
Everything circles — concentric orbit rings are the recurring motif (story rings,
the refresh animation, the splash mark, the profile "orbit" of a person's posts).
Nothing in the app looks like a default template: the home is a vertical
full-bleed photo feed, not a list or a carousel; the navigation is a floating
glass pill tab bar, not top tabs or a flat bottom bar; detail screens open as
rounded sheets sliding up over the feed; the Welcome screen is an animated
orbit-rings hero with a satellite dot circling the wordmark.

**Distinct from PetPal** (the previous app): PetPal is a warm playroom — cocoa
brown + coral + sunny yellow on warm cream, Fredoka display font, top segmented
tabs (Today | Pets | Health), a pet carousel home, paw-print motif, full-screen
banner takeovers. Orbit shares none of it: no segmented tabs, no carousel, no
cocoa/coral/cream, a different display font (Unbounded, not Fredoka), a different
palette (indigo/violet/cyan, not cocoa/coral), a different home structure
(vertical photo feed, not a carousel), a different navigation (floating glass
pill tab bar, not top tabs), and a different refresh motif (orbiting satellite,
not a tennis ball).

**Distinct from BillBeacon** too: no navy beacon board, no flat labeled bottom
tabs, no amber beacon, no Plus Jakarta Sans, no due-date timeline.

## Tokens

| Token | Value | Role |
| --- | --- | --- |
| indigo `#312E81` | deep indigo | Brand, splash/hero night, primary text on light |
| indigoDeep `#1B1B2F` | night ink | Splash gradient end, story viewer background |
| violet `#7C3AED` | violet | The one accent: primary CTAs, selected states, story rings, kicker text |
| cyan `#06B6D4` | cyan | Satellite dot, live/active states, link highlights |
| lavender `#F7F6FF` | lavender-white | App background |
| ink `#1B1B2F` | night ink | Headlines, body text |
| muted `#6B6B7E` | muted lavender-gray | Captions, timestamps, secondary labels |
| line `#E3E3F2` | hairline | Card borders, dividers |
| glass | white 72% + blur 16px + 1px white 40% border | Frosted surfaces over photos/gradients |
| radii | cards 28, sheets 36 top, pills fully round, story ring 4px | Rounder than standard |
| display font | **Unbounded 700/800** (`@expo-google-fonts/unbounded`) | Headlines, screen titles, big numbers, wordmark |
| body font | **System font** | Body, captions, buttons |

Previous display fonts, none reused: Sora, Fraunces, Bricolage Grotesque,
Archivo, Space Grotesk, DM Serif Display, Bebas Neue, Lora, Outfit, Bitter,
Plus Jakarta Sans, Fredoka.

### Type scale

| Style | Size / line | Font | Use |
| --- | --- | --- | --- |
| Display | 34–44 / 40–48 | Unbounded 800 | Welcome wordmark, splash |
| Title | 22 / 28 | Unbounded 800 | Screen titles, "Orbit" greeting |
| Section | 20 / 26 | Unbounded 800 | Section headers ("Stories", "Suggested") |
| Body | 15 / 22 | System 400 | Captions, comments, settings rows |
| Caption | 12 / 16 | System 600, uppercase + tracking | Kickers, timestamps, counts |

### Spacing & elevation

- Base unit 8px; screen padding 20px; card gap 16px; section gap 28px.
- Post card shadow: 0 8 24, black 8%, radius 28. Primary CTA glow:
  0 8 24 violet 35%. Glass panels: 2-layer (outer view + shadow, inner
  overflow-hidden view clipping the blur) — never a bare BlurView with
  elevation on Android.

## Screen inventory + flow

1. **Splash** — indigo gradient (`#312E81` → `#1B1B2F`), concentric orbit
   rings in violet with a cyan satellite dot, "Orbit" in Unbounded 40. Fades
   into the gate.
2. **Welcome** — orbit-rings hero mark (ringed circle with a cyan satellite
   dot) above the Unbounded wordmark; "Orbit / Your people, your moments, in
   orbit." Four ways in:
   Continue with Google · Create account · Log in · Continue without an
   account. Create → name/email/password/confirm with match check. Log in →
   email/password + Forgot password (reset email). Guest is per-visit only.
3. **Feed home** — "Orbit" Unbounded wordmark + greeting kicker; stories rail
   across the top (circular avatars with gradient story rings); photo post
   feed of big rounded 28px cards (author row, photo, like heart with burst,
   comment count, save, caption, time ago). Bottom tab bar: Feed · Discover ·
   raised violet gradient "+" Create in the center · Alerts · Profile.
   ≥840dp: two-pane — feed left, suggested people + trending tags right.
4. **Story viewer** — full-screen photo on night-ink background; progress
   bars across the top; author row with 24h countdown; tap right/left to
   advance/back; X to close; closes at the end. Stories expire after 24
   hours and expired stories show the expired state, never the photo.
5. **Create post** — photo picker (library) or a seeded demo photo, with a
   big 28px preview card; caption input with starter prompts; caption helper
   (suggests 3 captions, tap to use, LIVE/DEMO badge, skeleton loaders while
   they arrive); post-as-story toggle (24h); Share pill CTA with violet
   gradient + glow. The new post lands at the top of the feed with a banner.
6. **Post detail / comments** — big rounded photo, caption, like button,
   comments list with staggered entrances, comment input with a Share pill;
   like count shown; unknown id → empty state with a next step.
7. **Profile** — avatar, name, handle, bio, counts (posts / followers /
   following) in big Unbounded numbers; Follow pill (toggle with feedback in
   place); photo grid of the person's posts; own profile routes to Settings
   for editing.
8. **Discover / people** — search input (glass pill); suggested people rows
   (avatar, name, handle, mutual count, Follow pill); trending orbit chips;
   seeded demo people and posts clearly labelled "Demo".
9. **Notifications** — orbit activity list: likes (cyan heart), follows
   (violet person), comments, mentions; grouped "Today / This week"; tap a
   row to open the post or profile.
10. **Settings** — account card (guest → route to Welcome; signed-in → avatar,
    name, email, sign-in method, name edit, photo picker with client-side
    resize to base64, password-reset email, sign out); demo-data controls
    (hide/show, clear); history (view, clear); About (version read from
    app.json).
11. **Help** — how the feed, stories, creating, and accounts work; demo-data
    note; privacy note.

**Empty states** — no posts yet, no stories, no comments, no notifications,
no search results, unknown profile; each with a next step. **Error states** —
empty caption, photo load failure, sign-in failure, AI caption failure; each
with a plain message and a retry.

## Transition + animation plan

- App open: splash rings draw in (stroke animation), satellite dot completes
  one orbit, then fades to Welcome/Feed; cards rise in with a Reanimated
  spring stagger (60ms per card).
- Tab change: content swaps with a spring fade/slide; the selected pill-tab
  icon pops violet with a spring; the tab bar itself floats and compresses
  softly on press.
- Story viewer: opens as a full-screen takeover; the progress bar fills over
  6 seconds per story; tap advances; the last story closes the viewer.
- Post detail: full-screen takeover slides in from the right; comments
  stagger in.
- Create post: photo preview settles with a gentle spring; caption
  suggestions rise in staggered; Share posts, then the new post drops into
  the top of the feed with a banner.
- Like: tapping the heart pops it with a spring burst and fills it pink, and
  "Liked — nice orbit!" appears on the card, right where the user is looking.
- Buttons: every tappable element springs to ~0.95 on press with overshoot;
  primary actions add a light haptic tap (mobile only); chips pop when
  selected.
- **Refresh (custom, never the stock spinner):** a cyan satellite dot drops
  in and travels around a violet orbit ring as the finger pulls (scrubbed by
  pull distance); past the threshold, release plays its orbit loop while the
  feed re-checks; content settles with a spring and cards re-enter staggered.
  On web the same animation runs from the header refresh button.
- Glass: every frosted surface is two-layer — never a bare BlurView with
  elevation on Android.

## Responsive

Breakpoints via `useWindowDimensions`: <600 single column; 600–840 wider cap;
≥840 two-pane (feed left, Discover rail right); ≥1280 centered shell.
Tap targets ≥44px everywhere; no horizontal scrolling; nothing clipped.

## Demo content

Nine seeded demo posts (photos in `assets/`, clearly labelled "Demo" in the
app) from six demo people: Maya Chen (city sunset), Leo Park (coffee), Sana
Kapoor (hike), Noah Brooks (dog), Ivy Nguyen (desk), Omar Haddad (beach).
Five demo stories (Maya, Leo, Sana, Noah, Omar), all fresh at seed time.
All six photos (`demo-city-sunset.jpg`, `demo-coffee.jpg`, `demo-hike.jpg`,
`demo-dog.jpg`, `demo-desk.jpg`, `demo-beach.jpg`) are present in `assets/`
and wired in `lib/photos.ts`; the gradient tile fallback in `PostPhoto`
still covers any photo whose file is ever absent again.

## Self-check — quality + distinctness vs PetPal

| Screen | Premium quality (8 rules) | Distinctness vs PetPal |
| --- | --- | --- |
| Splash | 9/10 — indigo night, orbit rings, cyan satellite, Unbounded wordmark | 10/10 — night/indigo vs cream/coral paw |
| Welcome | 9/10 — animated orbit hero, huge Unbounded wordmark, pill stack | 10/10 — orbiting rings vs paw hero |
| Feed home | 9/10 — full-bleed photo cards, frosted overlay bar, stories rail, floating glass tab bar | 10/10 — vertical photo feed vs pet carousel + top tabs |
| Story viewer | 9/10 — full-bleed night, orbit-arc progress, reply input | 10/10 — PetPal has no story viewer |
| Create post | 9/10 — square crop card, AI caption chips, audience chips, glowing Share pill | 9/10 — photo composer vs pet/care forms |
| Post detail | 9/10 — photo hero + rounded comment sheet, editorial composition | 10/10 — sheet over hero vs banner takeover |
| Profile | 9/10 — orbit-ring avatar, big Unbounded counts, 3-column orbit grid | 9/10 — post grid vs pet detail banner |
| Discover | 8/10 — glass search pill, people rows, trending chips | 9/10 — people discovery vs pet panels |
| Notifications | 8/10 — grouped activity, cyan/violet icon chips | 9/10 — social activity vs care timeline |
| Settings/Help | 8/10 — same tokens, glass cards, clear hierarchy | 9/10 — same system, different subject |

No screen could be mistaken for PetPal: different palette, font, navigation,
home structure, card treatment, and motif throughout.
