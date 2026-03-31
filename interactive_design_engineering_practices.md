# Interactive Design & Engineering Best Practices
## Building a Mentimeter-Class Real-Time Leaderboard

**Version:** 1.0  
**Audience:** Frontend and full-stack engineers  
**Research basis:** Mentimeter, Kahoot, Wooclap architecture reviews; Motion v12 docs; CSS Scroll-Driven Animations spec (2025–2026); Ably case studies; React/Next.js 2025 best practices  
**Last Updated:** March 2026

---

## 1. What Makes Mentimeter Feel Like Mentimeter

Before any code, it is worth understanding what actually separates products like Mentimeter, Kahoot, and Wooclap from ordinary web apps. The research is unambiguous on three things:

**Real-time is non-negotiable — and it must be invisible.** Mentimeter's CTO has publicly stated that their entire engineering ethos around real-time is: *it has to work perfectly, every time, with zero perceptible lag*. When their previous provider crashed under ~35,000 concurrent connections, it caused hours of degraded experience. They rebuilt around managed infrastructure (Ably) specifically to never think about real-time reliability again. The lesson: real-time is not a feature you bolt on — it is the foundation everything else sits on.

**Motion is the product's personality.** Kahoot's live leaderboard feel — ranks jumping, podiums celebrating, streaks announced — is not cosmetic. Research on gamified audience engagement consistently shows that visible, animated feedback (rank movement, score ticks, rank-up celebrations) is what drives continued participation. The animation *is* the incentive loop.

**No-login, no-friction, instant.** Mentimeter, Kahoot, and Wooclap all share a key UX principle: participants join with a link or code, immediately, with zero account setup. Any friction before the board loads kills the experience. Speed to value (time from link open to seeing live content) is the single most important metric.

---

## 2. Real-Time Infrastructure

### 2.1 Protocol Decision: SSE vs. WebSockets vs. Managed Pub/Sub

Based on research into how production-scale live event products operate:

| Approach | Best For | Risk |
|----------|----------|------|
| **SSE (Server-Sent Events)** | Simpler setups, <1,000 concurrent viewers | No fallback if proxy blocks; limited to one direction |
| **WebSockets (self-managed)** | Full bidirectional control | High operational burden; scaling requires sticky sessions or pub/sub |
| **WebSockets + Redis Pub/Sub** | Mid-scale (up to ~10,000 concurrent) | You own the infra — connection drops, reconnection logic, monitoring |
| **Managed pub/sub (Ably, Pusher, Soketi)** | Mentimeter-scale (70,000+ concurrent spikes) | Cost at scale; vendor dependency |

**Recommendation for this product:**  
Start with **SSE + Redis Pub/Sub** (as documented in the main engineering practices doc). This is the right call for an event-scoped leaderboard with hundreds to low thousands of concurrent viewers. Design the abstraction layer cleanly so that swapping to a managed provider (Ably, Pusher) requires only a change to the broadcast adapter — not a rewrite of the frontend or polling service.

### 2.2 The "No Second Chances" Principle

Mentimeter's engineers call live events "no second chance" moments. A connection failure during a 2-hour event means attendees miss real movement. Apply these resilience patterns:

- **Heartbeat pings every 30 seconds** from server to client. If the client misses 2 consecutive pings, show a "reconnecting..." indicator and trigger reconnection.
- **Last-event-ID resumption.** SSE supports a `Last-Event-ID` header natively. Use it: when a client reconnects, the server replays any messages missed during the drop.
- **Optimistic UI.** Never block the visible leaderboard on a network state. The last received state stays visible during reconnection — only the live badge changes to indicate reduced confidence.
- **Connection state banner.** Show a non-intrusive, non-alarming banner ("Reconnecting...") during drops. Hide it immediately on reconnect. Do not show an error modal — that would break immersion during a live event.

---

## 3. The Immersive Intro Banner: Engineering the Transition

The banner-to-board transition is the first impression of the entire product. Getting it wrong (hard cut, jarring, slow) breaks the lifestyle feel before the leaderboard even loads.

### 3.1 The Two-Phase Page Structure

Structure the page as two stacked layers rather than a router transition:

```
[Layer 1 — Banner]  position: fixed, z-index: 10, full viewport
[Layer 2 — Board]   position: fixed, z-index: 20, starts translateY(100vh)
```

On trigger (auto-timer or scroll/tap), animate Layer 2 sliding up while simultaneously:
- Applying `backdrop-filter: blur(12px)` and a dark overlay (`rgba(0,0,0,0.6)`) to Layer 1
- Reducing Layer 1 height to a compressed sticky strip (~80px) via a smooth height transition

This keeps the event branding visible as a contextual backdrop at all times — the board lives *on top of* the brand, not instead of it.

### 3.2 Implementation with Motion (Framer Motion v12+)

```jsx
// Banner layer: blurs and darkens as board slides up
<motion.div
  className="banner-layer"
  animate={{
    filter: boardVisible ? 'blur(12px)' : 'blur(0px)',
  }}
  transition={{ duration: 0.6, ease: 'easeOut' }}
  style={{ backgroundImage: `url(${promoImageUrl})`, backgroundSize: 'cover' }}
>
  <motion.div
    className="overlay"
    animate={{ opacity: boardVisible ? 0.6 : 0 }}
    transition={{ duration: 0.5 }}
    style={{ position: 'absolute', inset: 0, background: '#000' }}
  />
  <EventBrandingContent />
</motion.div>

// Board layer: slides up from below
<motion.div
  className="board-layer"
  initial={{ y: '100vh' }}
  animate={{ y: boardVisible ? 0 : '100vh' }}
  transition={{ type: 'spring', stiffness: 200, damping: 30 }}
>
  <LeaderboardContent />
</motion.div>
```

### 3.3 Scroll-Compression Behaviour

Once the board is visible, the banner should compress into the sticky header on scroll. Use Motion's `useScroll` hook to drive this:

```jsx
const { scrollY } = useScroll();
const bannerHeight = useTransform(scrollY, [0, 200], ['100vh', '80px']);
const bannerBlur = useTransform(scrollY, [0, 200], [0, 12]);
```

This creates a smooth, continuous compression as the user scrolls — no abrupt resize, no layout shift.

### 3.4 Promo Image Performance

The full-screen background image is the heaviest asset on the page. Handle it properly:

- Serve in **WebP format**, max 300kb (target 150kb for 4G mobile)
- Use `<img loading="eager" fetchpriority="high">` for the hero image — do not lazy-load the first visible element
- Generate a **low-quality image placeholder (LQIP)** at 20px wide and blur it up while the full image loads. This avoids a blank flash before the image arrives.
- In Next.js, use `<Image priority fill sizes="100vw">` which handles all of the above automatically

---

## 4. Animation Engineering

### 4.1 The Golden Rule: Only Animate Compositor Properties

The single biggest cause of janky animation is animating properties that trigger browser layout recalculation. Research and browser engine documentation are clear: animate only `transform` and `opacity` for 60fps on all devices. Anything else — `width`, `height`, `top`, `left`, `padding`, `margin` — triggers layout and paint, which runs on the main thread.

| Animate this | Not this |
|---|---|
| `transform: translateY()` | `top`, `bottom`, `margin-top` |
| `transform: scale()` | `width`, `height` |
| `opacity` | `visibility`, `display` |
| `filter: blur()` | (use sparingly — GPU-intensive) |

Add `will-change: transform` to elements that will animate frequently (leaderboard rows). Remove it after animation ends to free GPU memory.

### 4.2 FLIP for Row Reordering

FLIP (First, Last, Invert, Play) is the only correct technique for animating reordering of a list. It works by:
1. **First:** Record the element's starting position
2. **Last:** Let the DOM update to the final position
3. **Invert:** Apply a transform to move the element back to where it started (visually)
4. **Play:** Animate the transform to 0 — the element appears to travel from its old position to its new one

Motion v12's `layout` prop handles all four steps automatically. This is how Mentimeter, Kahoot, and every production leaderboard achieves smooth row reordering.

```jsx
<AnimatePresence>
  {rankings.map((item) => (
    <motion.li
      key={item.id}            // CRITICAL: stable key, never use array index
      layout                   // enables FLIP automatically
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{
        layout: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 }
      }}
    >
      <RankRow item={item} />
    </motion.li>
  ))}
</AnimatePresence>
```

**Critical:** Keys must be stable identifiers (alias ID, not array position). React uses keys to track which element is which across re-renders. An unstable key makes every update look like a full list replacement — no animation, just a flash.

### 4.3 Spend Counter Roll-Up (Odometer Effect)

The spend number updating is a high-impact micro-moment. Animating it as a counter roll-up — rather than just swapping the number — signals "this person just spent money right now" and creates visceral excitement.

```jsx
// react-countup for the number animation
import CountUp from 'react-countup';

<CountUp
  start={prevAmount}
  end={newAmount}
  duration={0.8}
  separator=","
  prefix="₦"
  preserveValue   // don't reset to 0 on re-render
/>
```

Alternatively, use Motion's `useMotionValue` + `animate` for tighter integration with the rest of the animation system:

```jsx
const displayAmount = useMotionValue(prevAmount);
const rounded = useTransform(displayAmount, Math.round);

useEffect(() => {
  animate(displayAmount, newAmount, { duration: 0.7, ease: 'easeOut' });
}, [newAmount]);

<motion.span>{rounded}</motion.span>
```

### 4.4 Top 3 Glow Effects

The glow effect on top 3 cards must pulse continuously to signal "live and contested". Use a CSS keyframe animation — not a JavaScript-driven loop — so it runs entirely on the compositor thread without touching React:

```css
@keyframes glow-gold {
  0%, 100% {
    box-shadow:
      0 0 12px 2px rgba(255, 199, 0, 0.4),
      0 0 28px 6px rgba(255, 199, 0, 0.15);
  }
  50% {
    box-shadow:
      0 0 20px 6px rgba(255, 199, 0, 0.65),
      0 0 48px 12px rgba(255, 199, 0, 0.25);
  }
}

.rank-1-card {
  animation: glow-gold 2.5s ease-in-out infinite;
  will-change: box-shadow;
}
```

Apply `glow-silver` and `glow-bronze` variants with corresponding colour values. The animation should stop immediately and gracefully if a user activates `prefers-reduced-motion`.

### 4.5 Rank Delta Badge Animation

The ▲/▼ badge should draw the eye exactly when a rank change happens, then fade out so it does not become permanent visual noise.

```jsx
<AnimatePresence>
  {rankDelta !== 0 && (
    <motion.span
      key={`delta-${item.id}-${rankDelta}`}  // new key forces re-entrance on each update
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      onAnimationComplete={() => {
        setTimeout(() => setShowDelta(false), 3000);
      }}
    >
      {rankDelta > 0 ? `▲${rankDelta}` : `▼${Math.abs(rankDelta)}`}
    </motion.span>
  )}
</AnimatePresence>
```

### 4.6 Entrance Celebrations for New Top 3 Entries

When a user enters the top 3 for the first time, their card should do something more than just slide into position. Add a brief "wow" moment:

- A scale-up bounce on the card (`scale: [1, 1.08, 0.97, 1]`)
- A confetti burst using `canvas-confetti` (< 3kb gzipped) fired once
- Optionally, a brief sound cue (a short chime, played via Web Audio API — always behind a muted-by-default toggle, respecting venue audio environments)

```jsx
import confetti from 'canvas-confetti';

// Fire when a user's rank crosses into top 3
if (prevRank > 3 && newRank <= 3) {
  confetti({
    particleCount: 60,
    spread: 55,
    origin: { y: 0.5 },
    colors: ['#FFD700', '#FFA500', '#FF6B6B'],
    scalar: 0.9
  });
}
```

### 4.7 Animation Timing Standards

| Element | Duration | Easing | Notes |
|---------|----------|--------|-------|
| Board slide-up (intro) | 600ms | spring (stiffness 200, damping 30) | Cinematic, not snappy |
| Banner blur | 500ms | easeOut | Slightly behind board slide |
| Row FLIP reorder | 400ms | spring (stiffness 300, damping 30) | |
| Spend counter roll-up | 700ms | easeOut | Feels like a slot machine |
| Rank delta badge in | 200ms | spring (stiffness 400, damping 20) | Sharp and immediate |
| Rank delta badge out | 300ms | easeIn (after 3s delay) | Quiet exit |
| Top 3 glow pulse | 2,500ms | ease-in-out infinite | CSS only, not JS |
| Entry celebration bounce | 400ms | spring overshoot | One-time, on entering top 3 |
| Confetti burst | ~1,500ms | (canvas-confetti handles) | Once per rank-entry-to-top-3 |

**Stagger rule:** Never animate more than 4 elements simultaneously. When multiple rows move at once, stagger them by 40–60ms each so the eye can follow the cascade.

---

## 5. Scroll-Driven Compression (Banner-to-Header)

The banner compressing as the user scrolls is the signature transition of the experience. As of 2026, the native CSS Scroll-Driven Animations API (Chrome 115+, Edge 115+, Firefox with flag, Safari polyfill) enables this without any JavaScript overhead. However, given Safari's incomplete support, use Motion's `useScroll` + `useTransform` as the production approach with a progressive enhancement path to native CSS.

```jsx
const { scrollY } = useScroll();

// Banner height: 100vh → 80px over first 200px of scroll
const bannerHeight = useTransform(scrollY, [0, 200], ['100vh', '80px']);

// Event name font: large hero → compact header over same range
const titleScale = useTransform(scrollY, [0, 200], [1, 0.6]);

// Countdown from below title → inline in header
const countdownY = useTransform(scrollY, [0, 200], [0, -40]);
```

This approach uses `requestAnimationFrame` under the hood via Motion's MotionValues — no React re-renders on scroll, preserving 60fps.

---

## 6. Component Architecture

### 6.1 Directory Structure

```
/src
  /components
    /leaderboard
      LeaderboardPage.tsx       # top-level, owns SSE connection + state
      IntroBanner.tsx           # full-screen promo image + transition trigger
      StickyHeader.tsx          # compressed banner strip (post-scroll)
      LeaderboardList.tsx       # AnimatePresence wrapper + row mapping
      RankRow.tsx               # individual row (motion.li with layout)
      TopThreeCard.tsx          # elevated card for ranks 1–3 (different layout)
      SpendCounter.tsx          # animated CountUp component
      DeltaBadge.tsx            # animated rank change indicator
      FindMeBar.tsx             # search input + alias resolution
      CountdownTimer.tsx        # live event end countdown
      EventStats.tsx            # volume, txn count, spenders
  /hooks
    useLeaderboardStream.ts     # SSE connection, reconnection, state
    useAliasSearch.ts           # "find me" search logic
    useScrollCompression.ts     # banner scroll animation values
  /lib
    motionVariants.ts           # centralised animation constants
    confettiTrigger.ts          # top-3 entry celebration
```

### 6.2 State Management

Keep leaderboard state local to the `LeaderboardPage` component using `useReducer`. Do not reach for a global state manager (Redux, Zustand) for a self-contained real-time display. The state shape:

```typescript
type LeaderboardState = {
  rankings: RankEntry[];
  stats: EventStats;
  connectionStatus: 'connecting' | 'live' | 'reconnecting' | 'error';
  highlightedAlias: string | null;       // from "find me" search
  prevRankings: RankEntry[];             // for computing rank deltas
};
```

### 6.3 Avoiding Unnecessary Re-Renders

With real-time data coming in every 5–10 seconds and animations running continuously, re-render budgeting is important:

- Wrap `RankRow` and `TopThreeCard` in `React.memo`. Row content only changes when that specific row's data changes — memoisation prevents cascade re-renders across all 10 rows on every update.
- Keep `CountdownTimer` as an isolated component with its own `setInterval`. Do not store countdown seconds in the top-level leaderboard state — a tick every second would re-render the entire page.
- Use Motion's `MotionValue` for scroll-driven values. `MotionValue` updates bypass React's render cycle entirely — the DOM updates directly via the animation engine.

---

## 7. Mobile-First Engineering

### 7.1 The Event Venue Reality

At an event, hundreds of people will open this link simultaneously on their phones, often on congested shared WiFi or throttled mobile data. Every engineering decision must assume this context.

- **Target 3G as your baseline.** Test with Chrome DevTools throttled to "Slow 3G" before every release. If the board is not interactive within 4 seconds on Slow 3G, something needs to be cut.
- **No layout shift.** The Cumulative Layout Shift (CLS) score must be 0. Pre-set height on all elements that receive dynamic data — especially the promo image container (use `aspect-ratio` or explicit height) and the leaderboard list container (set min-height based on 10 rows).
- **Promo image is the biggest risk.** A 1.5MB unoptimised JPEG will kill the intro experience. Enforce a 300kb WebP limit at the upload/configuration layer, not just as a guideline.

### 7.2 Touch and Tap Targets

- All interactive elements: minimum 44×44px (Apple HIG and Material Design both specify this)
- The "Find me" search bar should be at least 48px tall — larger than standard inputs — because it is the primary action
- Use `touch-action: manipulation` on tap targets to eliminate the 300ms click delay on iOS without disabling zoom

### 7.3 iOS Safe Areas

```css
.sticky-header {
  padding-top: env(safe-area-inset-top);
}

.find-me-bar {
  padding-bottom: env(safe-area-inset-bottom);
}
```

Without this, the sticky header overlaps the status bar on iPhones with notches/Dynamic Island, and the search bar hides behind the home indicator.

### 7.4 Preventing iOS Input Zoom

iOS Safari auto-zooms into any input with `font-size` below 16px. Set:

```css
input[type="text"],
input[type="search"] {
  font-size: 16px; /* Never lower than this */
}
```

---

## 8. Performance Budget

Based on the loading performance requirements and mobile-first constraints:

| Asset | Budget | Enforcement |
|-------|--------|-------------|
| Promo image (WebP) | ≤ 300kb | Server-side validation on upload |
| Total JS bundle (initial) | ≤ 150kb gzipped | Next.js bundle analyser in CI |
| Motion library (`motion/react`) | ~25kb gzipped | Use `LazyMotion` with `domAnimation` feature set to cut from 30kb to ~15kb |
| First Contentful Paint | ≤ 1.5s | Lighthouse CI gate |
| Time to Interactive | ≤ 2.5s on 4G | Lighthouse CI gate |
| Cumulative Layout Shift | 0 | Lighthouse CI gate |
| SSE connection establishment | ≤ 500ms | Server-side monitoring |

### LazyMotion Bundle Optimisation

```jsx
import { LazyMotion, domAnimation, m } from 'motion/react';

// Wrap the entire leaderboard page
<LazyMotion features={domAnimation} strict>
  <m.div layout animate={{ opacity: 1 }}>
    {/* All motion components use `m.` instead of `motion.` */}
  </m.div>
</LazyMotion>
```

This cuts the Motion bundle by ~40% by excluding 3D transform and drag features that are not needed.

---

## 9. Lessons from Mentimeter, Kahoot, and Wooclap

These are the concrete, researched practices extracted from how the leading live engagement products operate:

**From Mentimeter:**
- Do not build real-time infrastructure from scratch. Use a managed provider or a well-tested open-source layer (Redis Pub/Sub + SSE). Mentimeter tried to scale their own provider, failed at 35,000 connections, and migrated to managed infrastructure in under a month. The build-vs-buy decision for real-time is almost always buy.
- Presence and connection state must be transparent. If the connection degrades, users know — but the degradation itself should be a brief, calm indicator, not an error screen.
- Migrate your real-time abstraction layer to be provider-agnostic from day one. Mentimeter swapped providers in one month because their abstraction was clean. If they had coupled to their provider's API directly, it would have been a rewrite.

**From Kahoot:**
- The podium for top 3 is a separate, elevated component — not just a styled list row. Kahoot celebrates the top 3 at the end of every quiz with a dedicated podium screen. In a leaderboard context, the equivalent is the `TopThreeCard` component that visually and hierarchically differs from ranks 4–10.
- Streaks and rank-up moments are the highest-engagement events. Kahoot announces when a player moves up 3+ spots. This is the principle behind the rank delta badge and the confetti on entering top 3.
- Background music (Kahoot uses it during countdowns) significantly lifts excitement. Optional ambient audio keyed to countdown phases is worth exploring in a later phase.

**From Wooclap:**
- Giving viewers control of how much they see (Wooclap lets presenters toggle top 3/5/10/15) maps directly to the top 10 default with "find me" surfacing rows beyond that. Show just enough to create competition without overwhelming or discouraging.
- The private view of your own rank (Wooclap shows participants their own score on their device while the presenter sees only the top N) is exactly the design pattern behind the private first name + last initial reveal on the "find me" highlighted card.
- Clean, modern, unobtrusive UI outperforms loud, colorful UI in professional and lifestyle contexts. Wooclap consistently wins over Kahoot in non-K12 settings because it is polished without being childish. This product should follow Wooclap's aesthetic register, not Kahoot's.

---

## 10. Accessibility

Real-time animated interfaces are one of the highest-risk areas for accessibility failures. The following are non-negotiable:

**Reduced motion.** Wrap all animation configuration in a `MotionConfig` at the app root:

```jsx
<MotionConfig reducedMotion="user">
  <App />
</MotionConfig>
```

When `prefers-reduced-motion: reduce` is active, Motion automatically reduces all layout animations to instant transitions. The CSS `glow-pulse` animations must also respect it:

```css
@media (prefers-reduced-motion: reduce) {
  .rank-1-card,
  .rank-2-card,
  .rank-3-card {
    animation: none;
  }
}
```

**Contrast.** All text against the dark background and against the glow-lit top 3 cards must meet WCAG 2.1 AA (4.5:1 for body text, 3:1 for large text). Use a contrast checker against the actual background colour — not a default dark value.

**Screen readers.** The leaderboard list should be a semantic `<ol>` (ordered list) with each row as a `<li>`. Rank number, alias, and spend should be readable as a coherent sentence via ARIA label: `aria-label="Rank 1: Silent Falcon, ₦185,000"`.

**Live region for updates.** Add an off-screen `aria-live="polite"` region that announces significant rank changes: "Silent Falcon has moved to rank 1." This gives screen reader users the same excitement as sighted users.

```jsx
<div aria-live="polite" aria-atomic="true" className="sr-only">
  {lastSignificantChange}
</div>
```

---

## 11. Testing Strategy

| Test type | What to test | Tool |
|-----------|-------------|------|
| Unit | Alias assignment logic, rank delta calculation, countdown timer | Vitest |
| Component | RankRow renders correct fields; "Find me" highlights correct row | React Testing Library |
| Visual regression | Animation states, top 3 styling, mobile layout | Playwright + Percy |
| Load | 500 concurrent SSE connections; memory stability over 30 min | k6 or Artillery |
| Performance | LCP, CLS, TTI on simulated 3G | Lighthouse CI in GitHub Actions |
| Accessibility | Contrast ratios, screen reader announcement, keyboard navigation | axe-core + manual |
| Mobile | Layout on iPhone SE (375px), iPhone 15 Pro, Android mid-range | BrowserStack |

Always run a **live event simulation test** before deploying to a real event: spin up the full stack locally, open 50+ browser tabs simultaneously, and trigger rapid ranking changes via the simulate script. Confirm animations remain smooth, SSE connections stay stable, and memory does not climb unboundedly.
