# Implementation Plan: Real-Time Event Leaderboard (Frontend)

## Overview

Frontend-only Next.js 14+ App Router implementation. Mock data drives the leaderboard during development; two clearly bounded seams (`useLeaderboardStream` and `/api/find-me`) swap in real backend connections with no interface changes. All animation constants live in `motionVariants.ts`; all design tokens live in `globals.css`.

---

## Tasks

- [x] 1. Project scaffolding — Next.js setup, dependencies, tokens, globals
  - Initialise Next.js 14+ App Router project with TypeScript
  - Install dependencies: `framer-motion` (v12, import from `motion/react`), `fast-check`, `vitest`, `@testing-library/react`, `canvas-confetti`, `@types/canvas-confetti`
  - Copy `Intro-banner.png` and `header-bg.jpg` from workspace root into `public/`
  - Create `src/styles/globals.css` with all CSS custom properties from `design_system.md §12` and `@keyframes glow-gold`, `glow-orange`, `glow-amber` (§5.4), chevron pulse, and countdown urgency pulse; include `@media (prefers-reduced-motion: reduce)` overrides for all keyframe animations
  - Configure `tailwind.config.ts` to scan `src/**` and disable Tailwind's colour/typography utilities (layout utilities only)
  - Create `src/lib/motionVariants.ts` with all animation constants: `boardSlideUp`, `bannerBlur`, `bannerOverlay`, `layoutTransition`, `deltaIn`, `rowEntry`, `rowExit`
  - _Requirements: 2.1, 2.2, 6.5, 7.3, 15.1, 16.4_


- [x] 2. TypeScript types and mock data layer
  - Create `src/lib/types.ts` with all shared interfaces: `RankEntry`, `EventMeta`, `EventStats`, `FindMeResult`, `PrivateInfo`, `LeaderboardState`, `LeaderboardAction`, `UseLeaderboardStreamOptions`, `UseLeaderboardStreamReturn`
  - Create `src/lib/mockLeaderboard.ts` with `mockEventMeta`, `mockStats`, `mockRankings` (10 entries), and `mockIdentityMap` exactly as specified in the design document
  - Create `src/lib/confettiTrigger.ts` wrapping `canvas-confetti` with the brand palette config from design §6.6
  - _Requirements: 4.1, 4.5, 6.6, 17.1_

  - [ ]* 2.1 Write property test for public payload shape
    - **Property 2: Public payload shape** — for any `RankEntry` array, every entry contains exactly `aliasId`, `alias`, `rank`, `rank_delta` and no fields named `totalSpend`, `realName`, `phoneNumber`, or `userId`
    - **Validates: Requirements 4.5, 17.1**

- [x] 3. Core hooks
  - [x] 3.1 Implement `useLeaderboardStream` (mock mode)
    - Create `src/hooks/useLeaderboardStream.ts`
    - In mock mode: initialise from `mockRankings`, shuffle rankings on a configurable interval (default 5 s), compute `rank_delta` by comparing new order to previous order, dispatch updates via a callback to `LeaderboardPage`'s reducer
    - Set `connectionStatus` to `'connecting'` on mount, `'live'` after first mock tick
    - Design the hook so replacing the mock interval with a real `EventSource` requires only internal changes — the `UseLeaderboardStreamReturn` interface stays identical
    - _Requirements: 7.1, 7.2, 7.7, 8.1, 8.3_

  - [ ]* 3.2 Write property test for event data scoping
    - **Property 13: Event data scoped to eventId** — for any `eventId`, all data returned by the hook corresponds to that event and not a different one
    - **Validates: Requirements 12.3**

  - [x] 3.3 Implement `useAliasSearch`
    - Create `src/hooks/useAliasSearch.ts`
    - POST to `/api/find-me` with `{ query, eventId }`; on success dispatch `SET_HIGHLIGHTED_ALIAS` or `SET_SEARCH_STATUS`; on no-match dispatch `SET_SEARCH_STATUS` with `'not_found'`
    - _Requirements: 10.2, 10.7, 10.9_

  - [x] 3.4 Implement `useScrollCompression`
    - Create `src/hooks/useScrollCompression.ts`
    - Use Motion's `useScroll` + `useTransform` to derive `headerHeight` (`100vh → 56px` over `[0, 200]` scroll), `bannerBlur` (`0 → 10`), `titleScale` (`1 → 0.6`) — all as `MotionValue`s, zero React re-renders on scroll
    - _Requirements: 2.4, 2.5_


- [x] 4. `LeaderboardPage` — state shell and page route
  - [x] 4.1 Create `/leaderboard/[eventId]/page.tsx` RSC shell
    - RSC reads `params.eventId`; calls Next.js `notFound()` if `eventId` is absent or not in the mock event map; passes `eventId` to `<LeaderboardPage>`
    - _Requirements: 12.1, 12.4_

  - [x] 4.2 Implement `LeaderboardPage` client component
    - Create `src/components/leaderboard/LeaderboardPage.tsx` as a `'use client'` component
    - Implement `useReducer` with all actions: `UPDATE_RANKINGS`, `UPDATE_STATS`, `SET_CONNECTION_STATUS`, `SET_HIGHLIGHTED_ALIAS`, `CLEAR_HIGHLIGHT`, `SET_SEARCH_STATUS`, `SHOW_BOARD`
    - Wire `useLeaderboardStream` (mock mode), `useScrollCompression`, and `useAliasSearch`
    - Render layout shell: `<MotionConfig reducedMotion="user">` at root, `IntroBanner`, board layer (`motion.div` with `boardSlideUp` variant), `StickyHeader`, `FindMeBar`, `LeaderboardList`, `ConnectionBanner`
    - Add off-screen `aria-live="polite"` region for significant rank change announcements
    - _Requirements: 2.1, 7.3, 8.4, 8.5, 16.3, 16.4_

  - [ ]* 4.3 Write property test for reconnecting state preserving rankings
    - **Property 7: Reconnecting state preserves rankings** — when `connectionStatus` transitions to `'reconnecting'`, the `rankings` array remains unchanged and is not cleared
    - **Validates: Requirements 8.5**

  - [ ]* 4.4 Write property test for highlight set and cleared correctly
    - **Property 10: Highlight set and cleared correctly** — for any sequence of search results and clear actions, `highlightedAlias` equals the `aliasId` from the most recent successful search and is `null` immediately after a clear action
    - **Validates: Requirements 10.8, 11.1**

- [x] 5. Checkpoint — ensure mock data flows end-to-end
  - Ensure all tests pass, ask the user if questions arise.


- [x] 6. `IntroBanner` component
  - [x] 6.1 Implement `IntroBanner`
    - Create `src/components/leaderboard/IntroBanner.tsx`
    - Render `<Image priority fill sizes="100vw">` for `promoImageUrl`; `onError` sets fallback background `#2D1D82`
    - Apply gradient overlay `linear-gradient(to top, rgba(44,28,130,0.92) 0%, rgba(44,28,130,0.3) 50%, transparent 100%)`
    - Bottom-align event name (48px/700) and tagline (20px/400)
    - Render animated gold chevron (`#FCCD65`) with downward pulse `@keyframes` from `globals.css`
    - Accept `boardVisible` and `scrollY` props; apply `bannerBlur` and `bannerOverlay` motion variants when `boardVisible` is true
    - Trigger `onTransitionTrigger` on scroll/tap; auto-trigger after 3 s via `setTimeout`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.6, 1.7, 2.2, 2.5_

  - [ ]* 6.2 Write unit test for `IntroBanner`
    - Test: renders with correct background image and gradient overlay
    - Test: renders fallback background colour when image `onError` fires
    - _Requirements: 1.1, 1.6_

- [x] 7. Banner-to-board transition (Framer Motion spring)
  - Wire `boardVisible` state in `LeaderboardPage` to the `motion.div` board layer using `boardSlideUp` variant (`initial: { y: '100vh' }`, `animate: { y: 0 }`, spring stiffness 200 damping 30)
  - Wire `bannerBlur` and `bannerOverlay` variants to `IntroBanner` simultaneously on `boardVisible` change
  - Verify transition completes within 600 ms and the board is interactive after settling
  - _Requirements: 2.1, 2.2, 2.3, 2.6_


- [x] 8. `CountdownTimer` component
  - [x] 8.1 Implement `CountdownTimer`
    - Create `src/components/leaderboard/CountdownTimer.tsx`
    - Own its own `setInterval` (1 s tick); derive remaining seconds from `eventEndTime` ISO8601 prop; format as `HH:MM:SS` using `font-variant-numeric: tabular-nums`
    - Apply gold `#FCCD65` when > 30 min, warm orange `#FF802B` when 10–30 min, red-orange `#D45500` + pulse CSS class when < 10 min
    - Display "EVENT ENDED" in muted white when time reaches zero
    - Never store tick state in parent — component is fully isolated
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

  - [ ]* 8.2 Write property test for countdown display and urgency colour
    - **Property 8: Countdown display and urgency colour** — for any `eventEndTime` and current time, `CountdownTimer` formats remaining duration as `HH:MM:SS` and applies the correct urgency colour based on the three time thresholds
    - **Validates: Requirements 9.1, 9.3**

  - [ ]* 8.3 Write unit tests for `CountdownTimer`
    - Test: formats `HH:MM:SS` correctly for various durations (e.g. 3661 s → `01:01:01`)
    - Test: displays "EVENT ENDED" when remaining time is zero or negative
    - _Requirements: 9.1, 9.4_

- [x] 9. `StickyHeader` component
  - Create `src/components/leaderboard/StickyHeader.tsx`
  - Background: `header-bg.jpg` with `rgba(28,17,82,0.85)` overlay; height driven by `headerHeight` MotionValue from `useScrollCompression`
  - Apply `padding-top: env(safe-area-inset-top)` for iOS notch/Dynamic Island
  - Render event name (Inter Display 14px/600, truncated), `● LIVE` badge (green `#439373`, visible only when `connectionStatus === 'live'`), and `<CountdownTimer>`
  - _Requirements: 2.4, 7.6, 9.1, 14.7_

  - [ ]* 9.1 Write property test for live badge reflecting connection status
    - **Property 6: Live badge reflects connection status** — `StickyHeader` renders the `● LIVE` badge if and only if `connectionStatus === 'live'`
    - **Validates: Requirements 7.6**


- [x] 10. `DeltaBadge` component
  - [x] 10.1 Implement `DeltaBadge`
    - Create `src/components/leaderboard/DeltaBadge.tsx`
    - Render `▲{n}` in green `#439373` for positive delta, `▼{n}` in red-orange `#D45500` for negative, `—` in muted white `rgba(255,255,255,0.25)` for zero
    - Animate in with `deltaIn` variant (spring stiffness 500, damping 22); auto-dismiss via `setTimeout(3000)` after `onAnimationComplete`
    - Use `key={aliasId + '-' + updateTimestamp}` so each rank change forces a fresh entrance animation
    - _Requirements: 5.4, 5.5_

  - [ ]* 10.2 Write property test for delta badge symbol and colour
    - **Property 4: Delta badge symbol and colour** — for any `rank_delta` value, `DeltaBadge` renders the correct symbol and colour for positive, negative, and zero deltas
    - **Validates: Requirements 5.4**

  - [ ]* 10.3 Write unit tests for `DeltaBadge`
    - Test: renders `▲` in green for positive delta
    - Test: renders `▼` in red-orange for negative delta
    - Test: renders `—` in muted white for zero delta
    - _Requirements: 5.4_

- [x] 11. `RankRow` component (ranks 4–10)
  - [x] 11.1 Implement `RankRow`
    - Create `src/components/leaderboard/RankRow.tsx`; wrap in `React.memo`
    - Render as `motion.li` with `layout` prop (FLIP), `layoutTransition` variant, stagger delay `animationDelay` prop
    - Display rank number (left-aligned, fixed 32px column), alias (Inter Display 16px/500, flex-fill), `<DeltaBadge>`
    - Height 56px; left accent border `4px solid rgba(255,255,255,0.15)`; `border-radius: 0`
    - Apply `will-change: transform` during animation; remove after `onAnimationComplete`
    - Set `aria-label="Rank {rank}: {alias}"` on the `<li>`
    - When `isHighlighted`: apply gold wash background, full gold border, `4px solid #FCCD65` left accent; show `privateInfo.firstNameInitial` in 12px muted subtext below alias
    - _Requirements: 5.1, 5.2, 5.3, 5.6, 6.4, 10.3, 10.5, 15.2, 15.3, 15.4, 16.2_

  - [ ]* 11.2 Write property test for rank row field display
    - **Property 3: Rank row field display** — for any `RankEntry`, `RankRow` displays rank number, alias, and delta badge and does not render any spend amount, real name, phone number, or user ID
    - **Validates: Requirements 5.1**

  - [ ]* 11.3 Write unit tests for `RankRow`
    - Test: renders rank, alias, and delta badge — no other personal data fields
    - _Requirements: 5.1_


- [x] 12. `TopThreeCard` component (ranks 1–3)
  - [x] 12.1 Implement `TopThreeCard`
    - Create `src/components/leaderboard/TopThreeCard.tsx`; wrap in `React.memo`
    - Render as `motion.li` with `layout` prop and `layoutTransition` variant
    - Rank 1: height 88px, `4px solid #FCCD65` left border, 👑 icon, CSS class `card-rank-1` (glow-gold keyframe)
    - Rank 2: height 72px, `4px solid #D45500` left border, 🥈 badge, CSS class `card-rank-2` (glow-orange, 0.4 s delay)
    - Rank 3: height 64px, `4px solid #FF802B` left border, 🥉 badge, CSS class `card-rank-3` (glow-amber, 0.8 s delay)
    - All glow animations are CSS `@keyframes` only — no JS loops
    - On mount, compare `prevRank` to `rank`; if `prevRank > 3 && rank <= 3` call `confettiTrigger()`
    - Apply `will-change: transform` during layout animation; remove after `onAnimationComplete`
    - Set `aria-label="Rank {rank}: {alias}"` on the `<li>`
    - When `isHighlighted`: same gold wash + border treatment as `RankRow`; show `privateInfo.firstNameInitial`
    - _Requirements: 6.1, 6.2, 6.3, 6.5, 6.6, 6.7, 10.3, 10.5, 15.2, 15.3, 16.2_

  - [ ]* 12.2 Write property test for confetti fires on top-3 entry
    - **Property 5: Confetti fires on top-3 entry** — for any `(prevRank, newRank)` pair, `confettiTrigger` fires if and only if `prevRank > 3 && newRank <= 3`; does not fire when already in top 3 or moving within top 3
    - **Validates: Requirements 6.6**

  - [ ]* 12.3 Write unit tests for `TopThreeCard`
    - Test: renders correct height, border colour, and badge for each of ranks 1, 2, 3
    - _Requirements: 6.1, 6.2, 6.3_

- [x] 13. `LeaderboardList` component
  - [x] 13.1 Implement `LeaderboardList`
    - Create `src/components/leaderboard/LeaderboardList.tsx`
    - Render a semantic `<ol>` wrapped in `<LayoutGroup>` + `<AnimatePresence>`
    - Map `rankings`: ranks 1–3 → `<TopThreeCard>`, ranks 4–10 → `<RankRow>`; use `aliasId` as React key (never array index); pass `animationDelay={index * 0.04}` for 40 ms stagger
    - When `rankings.length === 0`: render empty state — 👑 centred, "The board is wide open." headline, "Make your first transaction to claim the top spot" subtext
    - Scroll highlighted row into view when `highlightedAlias` changes and row is off-screen
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.6, 7.3, 7.4, 10.4, 11.2, 16.1_

  - [ ]* 13.2 Write property test for leaderboard display invariants
    - **Property 1: Leaderboard display invariants** — for any `RankEntry` array, the list displays exactly `min(entries.length, 10)` rows ordered by ascending rank number
    - **Validates: Requirements 3.1, 3.2**

  - [ ]* 13.3 Write unit tests for `LeaderboardList`
    - Test: renders semantic `<ol>` with `<li>` children
    - Test: renders empty state when `rankings` is empty
    - _Requirements: 3.4, 16.1_

- [x] 14. Checkpoint — leaderboard renders and animates with mock data
  - Ensure all tests pass, ask the user if questions arise.


- [x] 15. `FindMeBar` component and `/api/find-me` route
  - [x] 15.1 Implement `/api/find-me` route
    - Create `src/app/api/find-me/route.ts` as a Next.js POST handler
    - Accept `{ query: string, eventId: string }`; search `mockIdentityMap` by case-insensitive first name, last name, or exact user ID match
    - Construct `firstNameInitial` (e.g. "Alo I.") server-side; return `FindMeResult` — never expose `mockIdentityMap` in the response body
    - _Requirements: 10.2, 10.9, 17.2, 17.3_

  - [ ]* 15.2 Write unit tests for `/api/find-me`
    - Test: returns correct `FindMeResult` for a known first name query
    - Test: returns `found: false` for an unknown query
    - _Requirements: 10.2, 10.7_

  - [x] 15.3 Implement `FindMeBar`
    - Create `src/components/leaderboard/FindMeBar.tsx`
    - Full-width, `min-height: 52px`, `border-radius: 0`, translucent surface (`rgba` fill + `backdrop-filter: blur`)
    - Input: 16px minimum font-size (prevents iOS auto-zoom), placeholder "Find yourself on the board...", keyboard-submittable via Enter key
    - Button: `background: #D45500`, uppercase, hover `#FF802B`, `border-radius: 0`, `min 44×44px` touch target
    - On clear: call `onClear`; on submit: call `useAliasSearch` which dispatches to reducer
    - Display "No match found — check your name or ID" when `searchStatus === 'not_found'`
    - Display out-of-top-10 card with encouraging message when `searchStatus === 'out_of_top10'`
    - Apply `padding-bottom: env(safe-area-inset-bottom)`
    - _Requirements: 10.1, 10.6, 10.7, 10.8, 10.10, 14.5, 14.6, 14.7, 16.6_

  - [ ]* 15.4 Write unit tests for `FindMeBar`
    - Test: calls `onSearchResult` with correct data on submit
    - Test: calls `onClear` when input is cleared
    - _Requirements: 10.8_


- [x] 16. Private info display — highlighted row persistence
  - Wire `highlightedAlias` and `privateInfo` from `LeaderboardPage` state through `LeaderboardList` → `RankRow` / `TopThreeCard`
  - Verify `isHighlighted` is true on exactly one card (the matched `aliasId`) and false on all others
  - Verify `privateInfo.firstNameInitial` renders only on the highlighted card's subtext slot
  - Verify highlight styling persists across `UPDATE_RANKINGS` dispatches without resetting
  - Verify `CLEAR_HIGHLIGHT` action removes all highlighting immediately
  - _Requirements: 10.3, 10.5, 11.1, 11.2, 17.3_

  - [ ]* 16.1 Write property test for private info shown only on highlighted card
    - **Property 11: Private info shown only on highlighted card** — for any leaderboard state with non-null `highlightedAlias` and `privateInfo`, `firstNameInitial` renders on exactly one card and does not appear on any other card
    - **Validates: Requirements 10.5, 17.3**

- [x] 17. `ConnectionBanner` component
  - Create `src/components/leaderboard/ConnectionBanner.tsx`
  - Render a non-intrusive strip (not a modal) when `connectionStatus === 'reconnecting'`: "Reconnecting..."
  - Render static inline message when `connectionStatus === 'error'`: "Connection lost — please refresh"
  - Hide immediately when `connectionStatus` returns to `'live'`
  - _Requirements: 8.2, 8.4, 8.7_

  - [ ]* 17.1 Write unit tests for `ConnectionBanner`
    - Test: renders "Reconnecting..." when status is `'reconnecting'`
    - Test: renders error message when status is `'error'`
    - _Requirements: 8.2, 8.7_

- [x] 18. Scroll compression — banner-to-header wiring
  - Wire `headerHeight` and `bannerBlur` MotionValues from `useScrollCompression` into `StickyHeader` and `IntroBanner` respectively
  - Verify banner compresses from `100vh` to `56px` over the first 200 px of scroll with no React re-renders (MotionValue path only)
  - Verify promo background image remains visible (blurred, overlaid) at all scroll positions — never replaced with a solid colour
  - _Requirements: 2.4, 2.5_


- [x] 19. Accessibility wiring
  - Wrap the entire app in `<MotionConfig reducedMotion="user">` in the root layout so `prefers-reduced-motion: reduce` reduces all layout animations to instant transitions
  - Verify `LeaderboardList` renders a semantic `<ol>` with `<li>` children (not `<div>`)
  - Verify every row has `aria-label="Rank {N}: {Alias}"` matching the pattern exactly
  - Wire the off-screen `aria-live="polite"` region in `LeaderboardPage` to announce significant rank changes (e.g. "Silent Falcon has moved to rank 1") on each `UPDATE_RANKINGS` dispatch
  - Verify `FindMeBar` is keyboard-navigable (Enter submits, no mouse required)
  - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.6_

  - [ ]* 19.1 Write property test for aria-label format on every row
    - **Property 12: Aria-label format on every row** — for any `RankEntry`, the rendered row element has an `aria-label` matching `"Rank N: Alias"` where N is the rank number and Alias is the alias string
    - **Validates: Requirements 16.2**

  - [ ]* 19.2 Write unit test for `LeaderboardPage` aria-live region
    - Test: `LeaderboardPage` renders with correct `aria-live` region
    - _Requirements: 16.3_

- [x] 20. Mobile responsiveness — safe areas and small-viewport card heights
  - Verify `StickyHeader` has `padding-top: env(safe-area-inset-top)`
  - Verify `FindMeBar` has `padding-bottom: env(safe-area-inset-bottom)`
  - Add CSS rule: when viewport width < 390px, reduce all card heights by 8px (88→80, 72→64, 64→56, 56→48) using a `@media` query in `globals.css`
  - Verify all interactive elements meet 44×44px minimum touch target
  - Verify `FindMeBar` input `font-size` is at minimum 16px
  - _Requirements: 14.1, 14.4, 14.5, 14.6, 14.7, 14.9_

- [ ] 21. Property-based tests (fast-check + Vitest)
  - Create `src/__tests__/properties.test.ts`; configure each test with `numRuns: 100`; tag each with `// Feature: real-time-event-leaderboard, Property N: <property_text>`

  - [ ]* 21.1 Property 1 — Leaderboard display invariants
    - Generate arbitrary `RankEntry[]` arrays; assert rendered row count equals `min(entries.length, 10)` and rows are ordered by ascending rank
    - **Validates: Requirements 3.1, 3.2**

  - [ ]* 21.2 Property 2 — Public payload shape (wire to task 2.1)
    - **Validates: Requirements 4.5, 17.1**

  - [ ]* 21.3 Property 3 — Rank row field display (wire to task 11.2)
    - **Validates: Requirements 5.1**

  - [ ]* 21.4 Property 4 — Delta badge symbol and colour (wire to task 10.2)
    - **Validates: Requirements 5.4**

  - [ ]* 21.5 Property 5 — Confetti fires on top-3 entry (wire to task 12.2)
    - **Validates: Requirements 6.6**

  - [ ]* 21.6 Property 6 — Live badge reflects connection status (wire to task 9.1)
    - **Validates: Requirements 7.6**

  - [ ]* 21.7 Property 7 — Reconnecting state preserves rankings (wire to task 4.3)
    - **Validates: Requirements 8.5**

  - [ ]* 21.8 Property 8 — Countdown display and urgency colour (wire to task 8.2)
    - **Validates: Requirements 9.1, 9.3**

  - [ ]* 21.9 Property 10 — Highlight set and cleared correctly (wire to task 4.4)
    - **Validates: Requirements 10.8, 11.1**

  - [ ]* 21.10 Property 11 — Private info shown only on highlighted card (wire to task 16.1)
    - **Validates: Requirements 10.5, 17.3**

  - [ ]* 21.11 Property 12 — Aria-label format on every row (wire to task 19.1)
    - **Validates: Requirements 16.2**

  - [ ]* 21.12 Property 13 — Event data scoped to eventId (wire to task 3.2)
    - **Validates: Requirements 12.3**

- [x] 22. Final checkpoint — all tests pass, full flow verified
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests in task 21 consolidate sub-tasks defined inline under their respective component tasks — implement them there, not separately
- All animation constants must come from `motionVariants.ts`; all colours and typography from CSS custom properties in `globals.css` — no hardcoded values in components
- `EventStats` component and Property 9 (stats formatting) are intentionally excluded — Requirement 10 was removed from scope
- The two backend seams (`useLeaderboardStream` mock interval, `/api/find-me` mock identity map) are the only integration points needed to connect a real backend later
