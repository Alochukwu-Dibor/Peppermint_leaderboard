# Requirements Document

## Introduction

A live, shareable leaderboard web application that surfaces the top spenders at any event in real time. The experience is immersive and brand-first — anchored in the event's own promo image — and transitions smoothly into a competitive, animated ranking board. Attendees can find their own alias on the board and track their rank throughout the event without their real identity being exposed to other viewers.

The system integrates with existing Metabase data infrastructure, delivers updates via SSE + Redis Pub/Sub, and is designed for mobile-first use at live events with hundreds of concurrent viewers.

## Glossary

- **Leaderboard**: The ranked list of top spenders displayed to all viewers
- **Alias**: A fun two-word generated name (e.g. "Silent Falcon") assigned to each attendee for public display
- **Alias_Generator**: The server-side component that creates and stores unique aliases per event
- **Leaderboard_Service**: The backend service that computes rankings, manages aliases, and broadcasts updates
- **SSE_Stream**: The Server-Sent Events connection that pushes real-time updates to connected clients
- **Redis_PubSub**: The Redis Pub/Sub layer that distributes leaderboard update events across server instances
- **Metabase_Poller**: The server-side component that periodically queries the Metabase API for new transaction data
- **Intro_Banner**: The full-screen event promo image shown on initial page load before the leaderboard is visible
- **Leaderboard_Panel**: The animated ranked list component that slides up over the Intro_Banner
- **Sticky_Header**: The compressed banner strip (event name, live badge, countdown, stats) that persists after the Intro_Banner transitions
- **Find_Me_Bar**: The search input that allows an attendee to locate their own alias row by entering their real name or user ID
- **Top_Three_Card**: The visually elevated card component used for ranks 1–3
- **Rank_Row**: The standard card component used for ranks 4–10
- **Delta_Badge**: The animated ▲/▼ indicator showing rank movement since the last update
- **Countdown_Timer**: The live HH:MM:SS timer counting down to the event end time
- **Public_Payload**: The leaderboard data sent to all connected viewers (alias and rank only — no real names or spend amounts)
- **Private_Payload**: The session-specific response returned after a successful Find_Me_Bar search (includes first name + last initial)
- **FLIP_Animation**: The First-Last-Invert-Play animation technique used for smooth row reordering via Framer Motion's `layout` prop

---

## Requirements

### Requirement 1: Immersive Intro Banner

**User Story:** As an event attendee, I want to see the event's promo image full-screen when I first open the leaderboard link, so that the experience feels like it belongs to this specific event and not a generic app.

#### Acceptance Criteria

1. WHEN a user opens the leaderboard URL, THE Intro_Banner SHALL display the event's promo image as a full-viewport (100vh) background with no white edges or uncovered areas
2. THE Intro_Banner SHALL overlay the promo image with a bottom-to-top gradient (`linear-gradient(to top, rgba(44,28,130,0.92) 0%, rgba(44,28,130,0.3) 50%, transparent 100%)`) to ensure text legibility across all image types
3. THE Intro_Banner SHALL display the event name in 48px/700 weight Inter Display font and a promo tagline in 20px/400 weight below it, both bottom-aligned over the image
4. THE Intro_Banner SHALL display an animated downward-pulsing chevron indicator in gold (`#FCCD65`) to signal that the user can scroll or tap to proceed
5. WHEN the page loads, THE Leaderboard_Service SHALL begin fetching leaderboard data in the background so that the Leaderboard_Panel is ready to display when the transition triggers
6. IF the promo image fails to load, THEN THE Intro_Banner SHALL display the primary background colour (`#2D1D82`) as a fallback so that the page remains usable
7. THE Intro_Banner SHALL load the promo image using `fetchpriority="high"` and a low-quality image placeholder (LQIP) to prevent a blank flash on slow connections

---

### Requirement 2: Banner-to-Board Transition

**User Story:** As an event attendee, I want the leaderboard to appear over the event branding in a smooth, cinematic way, so that the transition feels intentional and premium, not jarring.

#### Acceptance Criteria

1. WHEN 3 seconds have elapsed since page load OR the user scrolls or taps, THE Leaderboard_Panel SHALL begin sliding up from `y: 100vh` to `y: 0` using a spring animation (stiffness 200, damping 30)
2. WHEN the transition begins, THE Intro_Banner SHALL simultaneously apply `filter: blur(10px)` over 600ms (easeOut) and a dark overlay (`rgba(18,10,55,0.65)`) over 500ms so the Leaderboard_Panel is readable against it
3. THE transition SHALL complete within 600ms of triggering
4. WHEN the user scrolls after the Leaderboard_Panel is visible, THE Intro_Banner SHALL compress into the Sticky_Header over the first 200px of scroll travel, reducing from 100vh to 56px height
5. THE promo background image SHALL remain visible (blurred and overlaid) behind the Sticky_Header, the Find_Me_Bar, and the Leaderboard_Panel at all scroll positions — it SHALL NOT be replaced with a solid colour
6. THE transition SHALL function correctly on both mobile and desktop viewports

---

### Requirement 3: Live Leaderboard — Top 10 Default View

**User Story:** As an event attendee, I want the leaderboard to show the top 10 spenders when it loads, so that I can immediately see who is leading without any extra steps.

#### Acceptance Criteria

1. THE Leaderboard_Panel SHALL display exactly 10 ranked rows by default, or fewer rows if fewer than 10 attendees have transacted
2. THE Leaderboard_Panel SHALL order rows from rank 1 (highest spend) to rank 10 (lowest spend in the top 10)
3. THE Leaderboard_Panel SHALL display each row without requiring any user interaction to load or reveal
4. WHEN the Leaderboard_Panel has zero rows to display, THE Leaderboard_Panel SHALL show an empty state with the message "The board is wide open." as a headline and "Make your first transaction to claim the top spot" as subtext, with a 👑 emoji centred above the headline
5. WHEN the first transactions arrive after an empty state, THE Leaderboard_Panel SHALL transition smoothly from the empty state to the populated list

---

### Requirement 4: Alias-Based Privacy System

**User Story:** As an event attendee, I want every person on the leaderboard to be shown by a fun generated alias rather than their real name, so that no one's personal identity is exposed to other viewers.

#### Acceptance Criteria

1. THE Alias_Generator SHALL assign each attendee a unique two-word alias in adjective + animal/noun format (e.g. "Silent Falcon", "Velvet Rhino") upon their first recorded transaction at the event
2. THE Alias_Generator SHALL guarantee that no two attendees at the same event share the same alias
3. THE Alias_Generator SHALL use only words that are free from offensive, culturally insensitive, or diminutive connotations
4. THE Leaderboard_Service SHALL preserve each attendee's alias for the full duration of the event — the alias SHALL NOT change when the attendee's rank changes
5. THE Public_Payload SHALL contain only alias and rank delta fields — it SHALL NOT include real names, phone numbers, user IDs, or spend amounts
6. THE Leaderboard_Service SHALL store the alias-to-identity mapping server-side only and SHALL NOT include it in any client-facing API response
7. WHEN the Alias_Generator assigns an alias, THE Leaderboard_Service SHALL surface the alias to the attendee via a post-transaction communication channel (receipt, SMS, or confirmation screen) with the message "Your leaderboard name is: [alias]"

---

### Requirement 5: Per-Row Display Fields

**User Story:** As an event attendee, I want each row to show the spender's rank, alias, and whether their rank has moved, so that I have all the context I need at a glance.

#### Acceptance Criteria

1. THE Rank_Row SHALL display exactly three fields: rank number, alias, and Delta_Badge — no other personal data fields SHALL be shown
2. THE Rank_Row SHALL display the rank number left-aligned in a fixed 32px-wide column
3. THE Rank_Row SHALL display the alias in Inter Display 16px/500 weight taking the remaining flex space
4. THE Delta_Badge SHALL display ▲ in green (`#439373`) for upward rank movement, ▼ in red-orange (`#D45500`) for downward movement, and — in muted white (`rgba(255,255,255,0.25)`) for no change
5. THE Delta_Badge SHALL appear with a spring animation (stiffness 500, damping 22) when a rank change occurs and SHALL fade out 3 seconds after appearing
6. THE Rank_Row SHALL use a stable alias ID as the React list key — it SHALL NOT use array index as the key

---

### Requirement 6: Top 3 Elevated Visual Treatment

**User Story:** As an event attendee, I want the top 3 spots to look and feel completely different from the rest of the board, so that being in the top 3 feels like a real achievement and makes me want to compete for those positions.

#### Acceptance Criteria

1. THE Top_Three_Card for rank 1 SHALL have a height of 88px, a gold left accent border (`4px solid #FCCD65`), a 👑 icon, and a pulsing gold glow (`box-shadow` animation, 2.5s cycle)
2. THE Top_Three_Card for rank 2 SHALL have a height of 72px, an orange left accent border (`4px solid #D45500`), a 🥈 badge, and a pulsing orange glow (2.5s cycle, 0.4s delay)
3. THE Top_Three_Card for rank 3 SHALL have a height of 64px, an amber left accent border (`4px solid #FF802B`), a 🥉 badge, and a pulsing amber glow (2.5s cycle, 0.8s delay)
4. THE Rank_Row for ranks 4–10 SHALL have a uniform height of 56px with a standard left accent border (`4px solid rgba(255,255,255,0.15)`) and no glow effect
5. THE Top_Three_Card glow animations SHALL be implemented as CSS `@keyframes` only — not JavaScript-driven loops — so they run on the compositor thread
6. WHEN a card enters the top 3 for the first time, THE Leaderboard_Panel SHALL fire a confetti burst using the brand palette (`#FCCD65`, `#FF802B`, `#D45500`, `#439373`, `#FFFFFF`)
7. WHEN `prefers-reduced-motion: reduce` is active, THE Top_Three_Card SHALL disable all glow pulse animations and the Leaderboard_Panel SHALL disable all FLIP_Animation transitions

---

### Requirement 7: Real-Time Leaderboard Updates

**User Story:** As an event attendee, I want the leaderboard to update in real time as new transactions happen, so that I always see current rankings without refreshing the page.

#### Acceptance Criteria

1. WHEN a transaction is processed, THE Leaderboard_Service SHALL reflect the updated rankings in the Leaderboard_Panel within 10 seconds
2. THE Metabase_Poller SHALL query the Metabase API at a configurable interval (default: every 5 seconds) to detect new transactions
3. WHEN rankings change, THE Leaderboard_Panel SHALL animate affected rows to their new positions using FLIP_Animation (Framer Motion `layout` prop with spring stiffness 280, damping 28)
4. WHEN multiple rows move simultaneously, THE Leaderboard_Panel SHALL stagger their animations by 40ms per card so the eye can follow the cascade
5. WHEN a card's rank changes, THE Leaderboard_Panel SHALL animate the spend counter from its previous value to the new value over 750ms (easeOut) before the card travels to its new position, with a 100ms delay between counter completion and layout animation start
6. THE Sticky_Header SHALL display a "● LIVE" badge in green (`#439373`) at all times while the SSE_Stream connection is active
7. THE Leaderboard_Panel SHALL NOT require a manual page refresh to receive updates

---

### Requirement 8: SSE Real-Time Infrastructure

**User Story:** As an event attendee, I want the leaderboard to reconnect automatically if I lose signal briefly, so that I don't have to refresh the page after a network hiccup.

#### Acceptance Criteria

1. THE SSE_Stream SHALL use Server-Sent Events with Redis_PubSub as the broadcast layer to push leaderboard updates to all connected clients
2. THE SSE_Stream SHALL send heartbeat pings every 30 seconds; IF a client misses 2 consecutive heartbeat pings, THEN THE Leaderboard_Panel SHALL display a non-intrusive "Reconnecting..." indicator and trigger automatic reconnection
3. THE SSE_Stream SHALL support `Last-Event-ID` resumption so that a reconnecting client receives any updates missed during the disconnection
4. WHEN the SSE_Stream reconnects successfully, THE Leaderboard_Panel SHALL immediately hide the "Reconnecting..." indicator and resume displaying live updates
5. THE Leaderboard_Panel SHALL display the last received leaderboard state during any reconnection period — it SHALL NOT show a blank or loading state while reconnecting
6. THE SSE_Stream SHALL support a minimum of 500 concurrent viewer connections per event without degradation
7. IF the SSE_Stream enters a persistent error state after exhausting reconnection attempts, THEN THE Leaderboard_Panel SHALL display a static "Connection lost — please refresh" message without showing a modal or breaking the visible board layout

---

### Requirement 9: Event Countdown Timer

**User Story:** As an event attendee, I want to see a live countdown to when the event ends, so that I know how much time is left to climb the leaderboard and feel urgency to keep spending.

#### Acceptance Criteria

1. THE Countdown_Timer SHALL display the time remaining until the event's configured end time in HH:MM:SS format in the Sticky_Header
2. THE Countdown_Timer SHALL update every second
3. THE Countdown_Timer SHALL display digits in gold (`#FCCD65`) when more than 30 minutes remain, in warm orange (`#FF802B`) when 10–30 minutes remain, and in red-orange (`#D45500`) with a subtle pulse animation when fewer than 10 minutes remain
4. WHEN the countdown reaches 00:00:00, THE Countdown_Timer SHALL display "EVENT ENDED" in muted white and THE Leaderboard_Panel SHALL freeze on the final rankings
5. THE Countdown_Timer SHALL run in an isolated component with its own interval — it SHALL NOT store countdown state in the top-level leaderboard state to avoid triggering full-page re-renders on every tick
6. THE Countdown_Timer SHALL use tabular numerals (`font-variant-numeric: tabular-nums`) so digit widths do not shift during animation

---

### Requirement 10: "Find Me" Search

**User Story:** As an event attendee, I want to type my real name or user ID to find my alias on the leaderboard, so that I can identify my own row even though my real name is not shown publicly.

#### Acceptance Criteria

1. THE Find_Me_Bar SHALL be displayed between the Sticky_Header and the first leaderboard card, full-width, with a minimum height of 52px and placeholder text "Find yourself on the board..."
2. WHEN the user submits a search (Enter key or button press), THE Leaderboard_Service SHALL match the input against real names and user IDs server-side and return the Private_Payload for the matched attendee
3. WHEN a match is found and the attendee is in the top 10, THE Leaderboard_Panel SHALL highlight the matched alias row with a gold wash background (`rgba(252,205,101,0.10)`), a full gold border (`1px solid rgba(252,205,101,0.45)`), and a `4px solid #FCCD65` left accent border
4. WHEN a match is found and the attendee is in the top 10, THE Leaderboard_Panel SHALL scroll to the highlighted row if it is not in the visible viewport
5. WHEN a match is found and the attendee is in the top 10, THE highlighted card SHALL additionally display the attendee's first name + last initial (e.g. "Alo I.") in 12px muted subtext below the alias — this SHALL NOT be visible on any other card
6. WHEN a match is found but the attendee is not in the top 10, THE Leaderboard_Panel SHALL surface the attendee's card below the top 10 list and display the message "You're not in the Top 10 yet. Keep spending to climb the leaderboard 💚"
7. WHEN no match is found, THE Find_Me_Bar SHALL display the message "No match found — check your name or ID"
8. WHEN the user clears the Find_Me_Bar input, THE Leaderboard_Panel SHALL immediately remove all row highlighting and return to its default unfiltered state
9. THE Find_Me_Bar search SHALL be resolved server-side — the Private_Payload SHALL NOT be included in the Public_Payload or any broadcast response
10. THE Find_Me_Bar SHALL use a translucent surface treatment (`rgba` fill + `backdrop-filter: blur`) — it SHALL NOT use a solid colour that covers the promo background image

---

### Requirement 11: Highlighted Row Persistence Across Updates

**User Story:** As an event attendee who has searched for themselves, I want my highlighted row to stay highlighted as the leaderboard updates in real time, so that I don't lose my position when rankings change.

#### Acceptance Criteria

1. WHILE a Find_Me_Bar search result is active, THE Leaderboard_Panel SHALL maintain the highlighted state on the matched alias row across all real-time ranking updates
2. WHEN the highlighted row changes rank position, THE Leaderboard_Panel SHALL animate the row to its new position using FLIP_Animation while preserving the highlight styling
3. WHEN the user closes or refreshes the page, THE Leaderboard_Panel SHALL reset the highlighted state — no persistent session storage of the search result is required

---

### Requirement 12: Event-Scoped URL and No-Login Access

**User Story:** As a spectator, I want to open a shared leaderboard link and immediately see the live board, so that I can view the rankings without any account setup.

#### Acceptance Criteria

1. THE Leaderboard_Service SHALL serve each event's leaderboard at a unique URL in the format `/leaderboard/:eventId`
2. THE Leaderboard_Service SHALL NOT require any login, account creation, or authentication to view the public leaderboard
3. THE Leaderboard_Service SHALL scope all data (rankings, aliases, event config, SSE stream) to the `eventId` in the URL — data from one event SHALL NOT appear on another event's leaderboard
4. WHEN an invalid or unknown `eventId` is provided, THE Leaderboard_Service SHALL display a clear "Event not found" message

---

### Requirement 13: Metabase Data Integration

**User Story:** As the system, I want to pull transaction data from Metabase, so that the leaderboard reflects real payment activity without requiring a separate data pipeline.

#### Acceptance Criteria

1. THE Metabase_Poller SHALL query a configured Metabase saved question via the Metabase API to retrieve transaction data for the event
2. THE Metabase_Poller SHALL run at a configurable polling interval (default: 5 seconds) and publish ranking updates to Redis_PubSub when changes are detected
3. IF the Metabase API returns an error or times out, THEN THE Metabase_Poller SHALL retry with exponential backoff and SHALL NOT push a corrupted or empty ranking update to connected clients
4. THE Metabase_Poller SHALL compute rank deltas by comparing the new ranking order against the previously published ranking order before broadcasting

---

### Requirement 14: Mobile-First Responsive Layout

**User Story:** As an event attendee at a crowded venue, I want the leaderboard to load and remain usable on a slow or congested mobile connection, so that a poor network doesn't ruin the experience.

#### Acceptance Criteria

1. THE Leaderboard_Panel SHALL be fully usable on mobile browsers at viewport widths from 375px upward
2. THE Leaderboard_Service SHALL serve the promo image in WebP format optimised to under 300kb
3. THE Leaderboard_Panel SHALL achieve an initial page load within 4 seconds on a simulated 3G connection
4. THE Leaderboard_Panel SHALL achieve a Cumulative Layout Shift (CLS) score of 0 — all containers that receive dynamic data SHALL have pre-set dimensions
5. ALL interactive elements (Find_Me_Bar, buttons) SHALL have a minimum touch target size of 44×44px
6. THE Find_Me_Bar input SHALL use a minimum `font-size` of 16px to prevent iOS Safari auto-zoom
7. THE Sticky_Header SHALL apply `padding-top: env(safe-area-inset-top)` and the Find_Me_Bar SHALL apply `padding-bottom: env(safe-area-inset-bottom)` to respect iOS safe areas
8. THE Leaderboard_Panel SHALL transmit only text-based JSON via SSE_Stream during real-time updates — no images SHALL be transmitted during updates
9. WHERE the viewport width is below 390px, THE Leaderboard_Panel SHALL reduce all card heights by 8px

---

### Requirement 15: Performance Budget

**User Story:** As the system, I want the leaderboard to meet defined performance targets, so that the experience remains smooth on event-venue hardware and networks.

#### Acceptance Criteria

1. THE Leaderboard_Panel SHALL use Framer Motion's `LazyMotion` with the `domAnimation` feature set to keep the Motion bundle at or below 15kb gzipped
2. THE Leaderboard_Panel SHALL apply `will-change: transform` to animated card elements during animation and remove it after animation completes
3. THE Leaderboard_Panel SHALL wrap all `RankRow` and `Top_Three_Card` components in `React.memo` to prevent cascade re-renders across all rows on every update
4. THE Leaderboard_Panel SHALL animate only `transform` and `opacity` CSS properties for row movement — it SHALL NOT animate `top`, `left`, `width`, `height`, or `margin` properties
5. THE Leaderboard_Service SHALL establish the SSE_Stream connection within 500ms of the page becoming interactive
6. THE Leaderboard_Panel initial JavaScript bundle SHALL NOT exceed 150kb gzipped

---

### Requirement 16: Accessibility

**User Story:** As an event attendee using assistive technology, I want the leaderboard to be navigable and understandable, so that I can participate in the experience regardless of how I access the web.

#### Acceptance Criteria

1. THE Leaderboard_Panel SHALL render the ranked list as a semantic `<ol>` element with each row as a `<li>` element
2. THE Leaderboard_Panel SHALL provide an `aria-label` on each row in the format "Rank [N]: [Alias]" (e.g. "Rank 1: Silent Falcon") readable as a coherent sentence by screen readers
3. THE Leaderboard_Panel SHALL include an off-screen `aria-live="polite"` region that announces significant rank changes (e.g. "Silent Falcon has moved to rank 1") to screen reader users
4. THE Leaderboard_Panel SHALL wrap all animation configuration in a `MotionConfig reducedMotion="user"` at the app root so that `prefers-reduced-motion: reduce` automatically reduces all layout animations to instant transitions
5. ALL text rendered on dark surfaces SHALL meet WCAG 2.1 AA contrast ratio minimums (4.5:1 for body text, 3:1 for large text)
6. THE Find_Me_Bar SHALL be keyboard-navigable — the user SHALL be able to submit a search using the Enter key without requiring mouse interaction

---

### Requirement 17: Data Privacy and Security

**User Story:** As an event attendee, I want to be confident that my real name, phone number, and ID cannot be seen by other people viewing the leaderboard, so that my personal information stays private.

#### Acceptance Criteria

1. THE Public_Payload sent to all leaderboard viewers SHALL contain only alias and rank delta fields — it SHALL NOT contain real names, phone numbers, user IDs, or spend amounts
2. THE Leaderboard_Service SHALL store the alias-to-identity mapping server-side only — it SHALL NOT be included in any client-facing API response or SSE broadcast
3. THE Private_Payload (first name + last initial) SHALL only be returned in a session-specific response triggered by the user's own Find_Me_Bar search — it SHALL NOT be part of any broadcast or cached public response
4. THE Leaderboard_Service SHALL validate that the `eventId` in the URL matches the requested data before returning any payload, preventing cross-event data leakage
