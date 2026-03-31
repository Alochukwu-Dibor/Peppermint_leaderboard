# Design Document
## Real-Time Event Leaderboard — Frontend

**Version:** 1.0
**Feature:** real-time-event-leaderboard
**Workflow:** Requirements-First
**Last Updated:** March 2026

---

## Overview

This document covers the frontend design for the real-time event leaderboard. The implementation is a **frontend-only build** that uses mock data during development and is architected to swap in a real backend with minimal changes.

The leaderboard is a Next.js 14+ App Router application. It delivers an immersive, brand-first experience: a full-screen event banner transitions cinematically into an animated, live-updating ranked list. Attendees can find their own alias via a private search. The entire experience is designed for mobile-first use at live events.

### Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | Next.js 14+ (App Router) | File-based routing, RSC for initial data, API routes for Find Me |
| Language | TypeScript | Type safety for payload shapes and state |
| Animation | Framer Motion v12 (`motion/react`) | FLIP layout animations, spring physics, `LazyMotion` for bundle size |
| Styling | CSS custom properties (design tokens) + Tailwind CSS (layout utilities) | Design system tokens in CSS; Tailwind for spacing/flex/grid utilities |
| Mock data | `mockLeaderboard.ts` + simulated SSE interval | Drives development; real SSE hook swaps in at integration time |

### Key Constraints from PRD v1.3

- **No spend amounts in the public payload** — rank, alias, and rank_delta only
- **Promo background image persists** at all scroll positions — never replaced with a solid colour
- **Clearing the search bar immediately removes all highlighting**
- **Find Me is server-side** — private payload never enters the public broadcast

---

## Architecture

### Page Structure

The leaderboard page (`/leaderboard/[eventId]`) is composed of two stacked full-viewport layers that animate relative to each other:

```
┌─────────────────────────────────────────────────────────┐
│  Layer 1 — Banner (position: fixed, z-index: 10)        │
│  Intro-banner.png as full-bleed background              │
│  Blurs + darkens as board slides up                     │
│  Compresses to sticky header strip on scroll            │
└─────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────┐
│  Layer 2 — Board (position: fixed, z-index: 20)         │
│  Starts at y: 100vh (off-screen below)                  │
│  Slides up on trigger (3s auto or user scroll/tap)      │
│  Contains: StickyHeader, FindMeBar, LeaderboardList     │
└─────────────────────────────────────────────────────────┘
```

The banner image (`Intro-banner.png`) is **never removed from the DOM**. It remains as the page background at all times — blurred and overlaid once the board is visible, compressed into the sticky header strip on scroll.

### Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        MOCK DATA LAYER                              │
│  mockLeaderboard.ts ──► useLeaderboardStream (mock mode)            │
│  (10 entries, event metadata)   │                                   │
│                                 │ simulated interval (5s)           │
│                                 ▼                                   │
│              LeaderboardPage (useReducer state)                     │
│                    │                                                │
│         ┌──────────┼──────────────────┐                            │
│         ▼          ▼                  ▼                            │
│   IntroBanner  StickyHeader    LeaderboardList                      │
│                CountdownTimer  ├── TopThreeCard (ranks 1-3)         │
│                EventStats      └── RankRow (ranks 4-10)             │
│                                                                     │
│  FindMeBar ──► /api/find-me ──► mock identity lookup               │
│                    │                                                │
│                    ▼                                                │
│           highlightedAlias (in LeaderboardPage state)              │
└─────────────────────────────────────────────────────────────────────┘

REAL BACKEND INTEGRATION POINTS (swap later):
  useLeaderboardStream: replace mock interval with real SSE EventSource
  /api/find-me: replace mock identity map with real DB lookup
```

### Integration Points for Real Backend

Two clearly bounded seams exist for backend integration:

1. **`useLeaderboardStream` hook** — currently drives state from mock data on a timer. Replace the mock interval with a real `EventSource` connection to `/api/leaderboard/:eventId/stream`. The hook's output interface (`LeaderboardState`) does not change.

2. **`/api/find-me` route** — currently searches a mock identity map. Replace the mock lookup with a real database query. The request/response shape does not change.

---

## Components and Interfaces

### Directory Structure

Following the spec from `interactive_design_engineering_practices.md` §6.1:

```
src/
  app/
    leaderboard/
      [eventId]/
        page.tsx                  # RSC shell — passes eventId to LeaderboardPage
    api/
      find-me/
        route.ts                  # POST handler for alias search
  components/
    leaderboard/
      LeaderboardPage.tsx         # Client component — owns useReducer state + useLeaderboardStream
      IntroBanner.tsx             # Full-screen promo image + transition trigger
      StickyHeader.tsx            # Compressed banner strip (post-scroll)
      LeaderboardList.tsx         # AnimatePresence + LayoutGroup wrapper + row mapping
      RankRow.tsx                 # motion.li with layout prop (ranks 4-10)
      TopThreeCard.tsx            # Elevated card for ranks 1-3 (different height + glow)
      DeltaBadge.tsx              # Animated ▲/▼ rank change indicator
      FindMeBar.tsx               # Search input + alias resolution
      CountdownTimer.tsx          # Isolated countdown — own setInterval, no parent re-renders
      EventStats.tsx              # Total volume, txn count, spenders (CountUp)
      ConnectionBanner.tsx        # Non-intrusive "Reconnecting..." / "Connection lost" strip
  hooks/
    useLeaderboardStream.ts       # SSE connection (mock mode initially); reconnection logic
    useAliasSearch.ts             # Find Me search — calls /api/find-me
    useScrollCompression.ts       # useScroll + useTransform for banner compression
  lib/
    mockLeaderboard.ts            # Mock data: 10 entries + event metadata
    motionVariants.ts             # Centralised animation constants
    confettiTrigger.ts            # canvas-confetti wrapper for top-3 entry
    formatters.ts                 # Stats formatting (₦4.2M, 847 txns, etc.)
  styles/
    globals.css                   # CSS custom properties (design tokens) + @keyframes
```

### Component Interfaces

#### `LeaderboardPage`

```typescript
// Props (receives eventId from RSC page.tsx)
interface LeaderboardPageProps {
  eventId: string;
}

// Internal state shape (useReducer)
type LeaderboardState = {
  rankings: RankEntry[];
  eventMeta: EventMeta;
  stats: EventStats;
  connectionStatus: 'connecting' | 'live' | 'reconnecting' | 'error';
  highlightedAlias: string | null;
  privateInfo: PrivateInfo | null;       // first name + last initial, session only
  prevRankings: RankEntry[];             // for computing rank deltas + confetti trigger
  boardVisible: boolean;                 // controls banner-to-board transition
  searchStatus: 'idle' | 'not_found' | 'out_of_top10' | 'found';
};
```

#### `IntroBanner`

```typescript
interface IntroBannerProps {
  eventName: string;
  tagline?: string;
  promoImageUrl: string;           // 'Intro-banner.png' in dev
  boardVisible: boolean;
  onTransitionTrigger: () => void;
  scrollY: MotionValue<number>;    // from useScrollCompression
}
```

#### `StickyHeader`

```typescript
interface StickyHeaderProps {
  eventName: string;
  eventEndTime: string;            // ISO8601
  connectionStatus: LeaderboardState['connectionStatus'];
  stats: EventStats;
  headerHeight: MotionValue<string>; // from useScrollCompression (100vh → 56px)
  headerBgOpacity: MotionValue<number>;
}
```

#### `LeaderboardList`

```typescript
interface LeaderboardListProps {
  rankings: RankEntry[];
  highlightedAlias: string | null;
  privateInfo: PrivateInfo | null;
  prevRankings: RankEntry[];
}
```

#### `RankRow` / `TopThreeCard`

```typescript
interface RankCardProps {
  entry: RankEntry;
  rank: number;                    // 1-indexed
  isHighlighted: boolean;
  privateInfo: PrivateInfo | null; // only non-null when isHighlighted
  prevRank: number | null;         // for delta badge
  animationDelay: number;          // 40ms * index for stagger
}
```

#### `FindMeBar`

```typescript
interface FindMeBarProps {
  onSearchResult: (result: FindMeResult) => void;
  onClear: () => void;
  searchStatus: LeaderboardState['searchStatus'];
}
```

#### `CountdownTimer`

```typescript
interface CountdownTimerProps {
  eventEndTime: string;  // ISO8601 — component owns its own setInterval
}
```

#### `EventStats`

```typescript
interface EventStatsProps {
  totalVolume: number;
  totalTransactions: number;
  uniqueSpenders: number;
}
```

---

## Data Models

### Public Payload (per PRD v1.3 — no spend amounts)

```typescript
// Shape received from SSE stream (or mock data)
interface RankEntry {
  aliasId: string;       // stable unique ID — used as React key
  alias: string;         // e.g. "Silent Falcon"
  rank: number;          // 1-indexed
  rank_delta: number;    // positive = moved up, negative = moved down, 0 = no change
}
```

### Private Payload (Find Me response only)

```typescript
interface FindMeResult {
  found: boolean;
  inTop10: boolean;
  aliasId?: string;
  alias?: string;
  rank?: number;
  rank_delta?: number;
  firstNameInitial?: string;  // e.g. "Alo I." — shown only on highlighted card
}

interface PrivateInfo {
  aliasId: string;
  firstNameInitial: string;
}
```

### Event Metadata

```typescript
interface EventMeta {
  eventId: string;
  eventName: string;
  tagline?: string;
  eventEndTime: string;    // ISO8601
  promoImageUrl: string;
}

interface EventStats {
  totalVolume: number;
  totalTransactions: number;
  uniqueSpenders: number;
}
```

### Mock Data Structure (`mockLeaderboard.ts`)

```typescript
// src/lib/mockLeaderboard.ts

export const mockEventMeta: EventMeta = {
  eventId: 'event-demo-001',
  eventName: 'Lagos Gala Night 2026',
  tagline: 'The night belongs to the bold.',
  eventEndTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2h from now
  promoImageUrl: '/Intro-banner.png',
};

export const mockStats: EventStats = {
  totalVolume: 4200000,
  totalTransactions: 847,
  uniqueSpenders: 213,
};

export const mockRankings: RankEntry[] = [
  { aliasId: 'alias-001', alias: 'Silent Falcon',   rank: 1,  rank_delta: 2  },
  { aliasId: 'alias-002', alias: 'Velvet Rhino',    rank: 2,  rank_delta: -1 },
  { aliasId: 'alias-003', alias: 'Cosmic Mango',    rank: 3,  rank_delta: 0  },
  { aliasId: 'alias-004', alias: 'Iron Gazelle',    rank: 4,  rank_delta: 3  },
  { aliasId: 'alias-005', alias: 'Amber Sphinx',    rank: 5,  rank_delta: -2 },
  { aliasId: 'alias-006', alias: 'Neon Panther',    rank: 6,  rank_delta: 1  },
  { aliasId: 'alias-007', alias: 'Jade Condor',     rank: 7,  rank_delta: 0  },
  { aliasId: 'alias-008', alias: 'Solar Lynx',      rank: 8,  rank_delta: -1 },
  { aliasId: 'alias-009', alias: 'Onyx Stallion',   rank: 9,  rank_delta: 4  },
  { aliasId: 'alias-010', alias: 'Crimson Ibis',    rank: 10, rank_delta: -3 },
];

// Mock identity map for Find Me (server-side only — in /api/find-me route)
export const mockIdentityMap = [
  { userId: 'user-001', firstName: 'Alo',     lastName: 'Ibrahim',  aliasId: 'alias-001' },
  { userId: 'user-002', firstName: 'Chidi',   lastName: 'Okafor',   aliasId: 'alias-002' },
  { userId: 'user-003', firstName: 'Fatima',  lastName: 'Bello',    aliasId: 'alias-003' },
  { userId: 'user-004', firstName: 'Emeka',   lastName: 'Nwosu',    aliasId: 'alias-004' },
  { userId: 'user-005', firstName: 'Ngozi',   lastName: 'Adeyemi',  aliasId: 'alias-005' },
  { userId: 'user-006', firstName: 'Tunde',   lastName: 'Fashola',  aliasId: 'alias-006' },
  { userId: 'user-007', firstName: 'Amaka',   lastName: 'Eze',      aliasId: 'alias-007' },
  { userId: 'user-008', firstName: 'Seun',    lastName: 'Adesanya', aliasId: 'alias-008' },
  { userId: 'user-009', firstName: 'Kemi',    lastName: 'Okonkwo',  aliasId: 'alias-009' },
  { userId: 'user-010', firstName: 'Biodun',  lastName: 'Alabi',    aliasId: 'alias-010' },
];
```

### `useLeaderboardStream` Hook Design

```typescript
// Mock mode: drives state from mockLeaderboard.ts on a 5s interval
// Real mode: connects to EventSource at /api/leaderboard/:eventId/stream

interface UseLeaderboardStreamOptions {
  eventId: string;
  mockMode?: boolean;   // true during development
  pollInterval?: number; // ms, default 5000
}

interface UseLeaderboardStreamReturn {
  rankings: RankEntry[];
  eventMeta: EventMeta;
  stats: EventStats;
  connectionStatus: 'connecting' | 'live' | 'reconnecting' | 'error';
}

// The hook dispatches to LeaderboardPage's useReducer via a callback
// This keeps all state in one place and makes the hook a pure data source
```

The mock mode simulates rank changes by shuffling the mock rankings array on each interval tick, computing new rank_delta values by comparing to the previous order.

### `useReducer` Actions

```typescript
type LeaderboardAction =
  | { type: 'UPDATE_RANKINGS'; payload: { rankings: RankEntry[] } }
  | { type: 'UPDATE_STATS'; payload: EventStats }
  | { type: 'SET_CONNECTION_STATUS'; payload: LeaderboardState['connectionStatus'] }
  | { type: 'SET_HIGHLIGHTED_ALIAS'; payload: { aliasId: string; privateInfo: PrivateInfo } }
  | { type: 'CLEAR_HIGHLIGHT' }
  | { type: 'SET_SEARCH_STATUS'; payload: LeaderboardState['searchStatus'] }
  | { type: 'SHOW_BOARD' };
```

---

## Animation Specifications

All animation constants are centralised in `src/lib/motionVariants.ts`.

### Banner-to-Board Transition

```typescript
// Board layer slides up
boardSlideUp: {
  initial: { y: '100vh' },
  animate: { y: 0 },
  transition: { type: 'spring', stiffness: 200, damping: 30 }
}

// Banner blurs simultaneously
bannerBlur: {
  animate: { filter: 'blur(10px)' },
  transition: { duration: 0.6, ease: 'easeOut' }
}

// Dark overlay fades in
bannerOverlay: {
  animate: { opacity: 0.65 },
  transition: { duration: 0.5 }
}
```

### Scroll Compression (`useScrollCompression`)

```typescript
// scrollY [0, 200] → banner height [100vh, 56px]
// scrollY [0, 200] → banner blur [0, 10]
// scrollY [0, 200] → title scale [1, 0.6]
// All driven by Motion MotionValues — zero React re-renders on scroll
```

### FLIP Row Reordering

```typescript
// Applied to every motion.li in LeaderboardList
layoutTransition: {
  type: 'spring',
  stiffness: 280,
  damping: 28,
  mass: 0.9,
  delay: (index: number) => index * 0.04  // 40ms stagger
}
```

### Delta Badge

```typescript
deltaIn: {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { opacity: 0, scale: 0.8 },
  transition: { type: 'spring', stiffness: 500, damping: 22 }
}
// Auto-dismiss: setTimeout 3000ms after onAnimationComplete
```

### Top 3 Entry Celebration

```typescript
// In confettiTrigger.ts
// Fires when prevRank > 3 && newRank <= 3
confetti({
  particleCount: 70,
  spread: 60,
  origin: { y: 0.55 },
  colors: ['#FCCD65', '#FF802B', '#D45500', '#439373', '#FFFFFF'],
  scalar: 0.85,
  gravity: 1.2
});
```

### Glow Animations (CSS only — `globals.css`)

Three `@keyframes` variants: `glow-gold` (rank 1), `glow-orange` (rank 2), `glow-amber` (rank 3). Each runs 2.5s ease-in-out infinite. Rank 2 has 0.4s delay, rank 3 has 0.8s delay. All disabled via `@media (prefers-reduced-motion: reduce)`.

### Animation Timing Reference

| Element | Duration | Easing |
|---------|----------|--------|
| Board slide-up | spring (stiffness 200, damping 30) | Spring |
| Banner blur | 600ms | easeOut |
| Banner overlay | 500ms | linear |
| Row FLIP reorder | spring (stiffness 280, damping 28) | Spring |
| Delta badge in | spring (stiffness 500, damping 22) | Spring |
| Delta badge out | 300ms after 3s hold | easeIn |
| Top 3 glow pulse | 2500ms | ease-in-out infinite |
| Entry celebration bounce | spring overshoot | Spring |

---

## Sticky Header Design

The sticky header uses `header-bg.jpg` as its background image. It is the compressed form of the intro banner after scroll.

```
┌──────────────────────────────────────────────────────────────────┐
│ [header-bg.jpg background, overlaid with rgba(28,17,82,0.85)]   │
│ Lagos Gala Night 2026          ● LIVE          ⏱ 01:42:08       │
│ ₦4.2M · 847 txns · 213 spenders                                 │
└──────────────────────────────────────────────────────────────────┘
```

- Height: 56px (header row) + stats row below = ~80px total
- Background: `header-bg.jpg` with `rgba(28,17,82,0.85)` overlay for legibility
- `padding-top: env(safe-area-inset-top)` for iOS notch/Dynamic Island
- Event name: Inter Display 14px/600 white, truncated
- LIVE badge: green dot `#439373` + "LIVE" text
- Countdown: gold `#FCCD65` tabular numerals, urgency colour escalation
- Stats: inline, CountUp animated on change

---

## Find Me — API Route Design

```
POST /api/find-me
Body: { query: string, eventId: string }
Response: FindMeResult
```

The route searches the mock identity map (dev) or real DB (prod) by:
1. Case-insensitive first name match
2. Case-insensitive last name match
3. Exact user ID match

It returns the `FindMeResult` shape. The `firstNameInitial` field (e.g. "Alo I.") is constructed server-side and never stored in the public leaderboard state.

The `useAliasSearch` hook calls this route and dispatches `SET_HIGHLIGHTED_ALIAS` or `SET_SEARCH_STATUS` to the `LeaderboardPage` reducer.

---

## CSS Design Tokens

All design system tokens from `design_system.md` are implemented as CSS custom properties in `globals.css`. Tailwind CSS is used only for layout utilities (flex, grid, padding, margin). No Tailwind colour or typography classes — all colours and typography use the CSS custom property tokens.

Key tokens:
```css
:root {
  --color-primary: #2D1D82;
  --color-primary-dark: #1C1152;
  --color-gold: #FCCD65;
  --color-green: #439373;
  --color-accent: #D45500;
  --color-accent-light: #FF802B;
  --color-text-primary: #FFFFFF;
  --color-text-secondary: rgba(255,255,255,0.55);
  --color-text-muted: rgba(255,255,255,0.25);
  --color-surface-card: rgba(255,255,255,0.05);
  --color-border: rgba(255,255,255,0.08);
  --color-border-highlight: rgba(252,205,101,0.40);
  --card-radius: 0;
  --card-height-rank1: 88px;
  --card-height-rank2: 72px;
  --card-height-rank3: 64px;
  --card-height-standard: 56px;
  --font-family: 'Inter Display', sans-serif;
}
```

---

## Error Handling

| Scenario | Behaviour |
|----------|-----------|
| Promo image fails to load | `onError` on `<Image>` sets fallback background `#2D1D82` |
| SSE connection drops | `connectionStatus → 'reconnecting'`; `ConnectionBanner` shows non-intrusive strip; last state preserved |
| 2 missed heartbeats | Same as above; reconnection triggered automatically |
| SSE persistent error (exhausted retries) | `connectionStatus → 'error'`; static "Connection lost — please refresh" shown inline, no modal |
| Find Me — no match | `searchStatus → 'not_found'`; "No match found — check your name or ID" shown in FindMeBar |
| Find Me — out of top 10 | `searchStatus → 'out_of_top10'`; card surfaced below list with encouraging message |
| Invalid eventId | Next.js `notFound()` renders "Event not found" page |
| Empty leaderboard | `rankings.length === 0`; empty state with 👑 + "The board is wide open." |
| Mock data in dev | `useLeaderboardStream` runs in mock mode; no network errors possible |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. Unit tests cover specific examples and edge cases. Property-based tests verify universal correctness across all inputs.

**Property-based testing library:** `fast-check` (TypeScript-native, works with Vitest)

**Configuration:** Each property test runs a minimum of 100 iterations (`numRuns: 100`).

**Tag format:** Each property test is tagged with a comment:
`// Feature: real-time-event-leaderboard, Property N: <property_text>`

### Unit Tests (Vitest + React Testing Library)

- `IntroBanner` renders with correct background image and gradient overlay
- `IntroBanner` renders fallback background when image fails
- `RankRow` renders rank, alias, and delta badge — no other fields
- `TopThreeCard` renders correct height, border colour, and badge for each of ranks 1, 2, 3
- `DeltaBadge` renders ▲ green / ▼ red-orange / — muted for positive / negative / zero delta
- `CountdownTimer` formats HH:MM:SS correctly for various durations
- `CountdownTimer` displays "EVENT ENDED" when time reaches zero
- `FindMeBar` calls onSearchResult with correct data on submit
- `FindMeBar` calls onClear when input is cleared
- `EventStats` renders all three metrics with correct formatting
- `ConnectionBanner` renders "Reconnecting..." when status is 'reconnecting'
- `ConnectionBanner` renders error message when status is 'error'
- `LeaderboardList` renders semantic `<ol>` with `<li>` children
- `LeaderboardList` renders empty state when rankings is empty
- `LeaderboardPage` renders with correct aria-live region
- `/api/find-me` route returns correct FindMeResult for known and unknown queries

### Property-Based Tests (fast-check + Vitest)

Each correctness property below maps to exactly one property-based test.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Leaderboard display invariants

*For any* array of `RankEntry` objects (of any length), the leaderboard component should display exactly `min(entries.length, 10)` rows, and those rows should be ordered by ascending rank number (rank 1 first).

**Validates: Requirements 3.1, 3.2**

### Property 2: Public payload shape

*For any* leaderboard update received from the stream, every entry in the rankings array should contain exactly the fields `aliasId`, `alias`, `rank`, and `rank_delta` — and should contain no fields named `totalSpend`, `realName`, `phoneNumber`, or `userId`.

**Validates: Requirements 4.5, 18.1**

### Property 3: Rank row field display

*For any* `RankEntry`, the rendered `RankRow` or `TopThreeCard` component should display the rank number, the alias, and the delta badge — and should not render any spend amount, real name, phone number, or user ID in its output.

**Validates: Requirements 5.1**

### Property 4: Delta badge symbol and colour

*For any* `rank_delta` value, the `DeltaBadge` component should render `▲` in green (`#439373`) when delta is positive, `▼` in red-orange (`#D45500`) when delta is negative, and `—` in muted white when delta is zero.

**Validates: Requirements 5.4**

### Property 5: Confetti fires on top-3 entry

*For any* pair of (prevRank, newRank) values, the confetti trigger should fire if and only if `prevRank > 3` and `newRank <= 3`. It should not fire when the card was already in the top 3, and should not fire when the card moves within the top 3.

**Validates: Requirements 6.6**

### Property 6: Live badge reflects connection status

*For any* `connectionStatus` value, the `StickyHeader` should render the `● LIVE` badge if and only if `connectionStatus === 'live'`.

**Validates: Requirements 7.6**

### Property 7: Reconnecting state preserves rankings

*For any* leaderboard state where `connectionStatus` transitions to `'reconnecting'`, the `rankings` array should remain unchanged — it should not be cleared or reset to an empty array.

**Validates: Requirements 8.5**

### Property 8: Countdown display and urgency colour

*For any* `eventEndTime` ISO8601 string and current time, the `CountdownTimer` should format the remaining duration as `HH:MM:SS` using tabular numerals, and should apply gold colour when > 30 minutes remain, warm orange when 10–30 minutes remain, and red-orange when < 10 minutes remain.

**Validates: Requirements 9.1, 9.3**

### Property 9: Stats formatting

*For any* `EventStats` object, the formatted output should express `totalVolume` as an abbreviated currency string (e.g. `₦4.2M`), `totalTransactions` with a "txns" suffix, and `uniqueSpenders` with a "spenders" suffix.

**Validates: Requirements 10.4**

### Property 10: Highlight set and cleared correctly

*For any* sequence of search results and clear actions, the `highlightedAlias` in `LeaderboardPage` state should equal the `aliasId` from the most recent successful search result, and should be `null` immediately after a clear action — regardless of how many updates arrive between the search and the clear.

**Validates: Requirements 11.3, 11.8, 12.1**

### Property 11: Private info shown only on highlighted card

*For any* leaderboard state with a non-null `highlightedAlias` and non-null `privateInfo`, the `firstNameInitial` string should be rendered on exactly one card (the highlighted one) and should not appear in the rendered output of any other card.

**Validates: Requirements 11.5, 18.3**

### Property 12: Aria-label format on every row

*For any* `RankEntry`, the rendered row element should have an `aria-label` attribute matching the pattern `"Rank N: Alias"` where N is the rank number and Alias is the alias string.

**Validates: Requirements 17.2**

### Property 13: Event data scoped to eventId

*For any* `eventId` passed to `useLeaderboardStream`, all rankings, stats, and event metadata returned by the hook should correspond to that specific event — the hook should not return data from a different event ID.

**Validates: Requirements 13.3**
