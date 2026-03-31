# Design System & Visual Specification
## Real-Time Event Leaderboard — Payment Infrastructure

**Version:** 1.0  
**Audience:** Designers and frontend engineers  
**Last Updated:** March 2026

---

## 1. Design Principles

These four principles govern every visual and interaction decision in this product.

**1. Dark energy, not dark mode.**  
The dark background is not a preference setting — it is the brand. Deep indigo (`#2D1D82`) as the primary surface creates an atmosphere of prestige and nightlife energy appropriate for events. Every design decision should amplify this.

**2. Cards move. The board is alive.**  
The central mechanic of this product is cards animating up and down as spend amounts change. This is not a subtle touch — it is the feature. Card motion must be visible, physically plausible, and satisfying. Cards should feel like they have weight and momentum.

**3. Square is the shape of this product.**  
Zero border-radius on all cards and interactive components. Square edges communicate precision, confidence, and a slightly editorial, non-consumer aesthetic. No pill shapes. No soft rounds. Sharp corners only.

**4. Hierarchy through scale, not colour.**  
Rank 1 is the biggest element on the board. Rank 2 is smaller. Rank 3 smaller still. Ranks 4–10 are uniform. The visual weight of a card communicates its importance before the user reads a single number.

---

## 2. Colour Palette

### 2.1 Primary

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-primary` | `#2D1D82` | Page background, card surfaces, brand base |
| `--color-primary-dark` | `#1C1152` | Deeper backgrounds, header strip, overlays |
| `--color-primary-light` | `#3D2AA0` | Hover states on primary surfaces, subtle card differentiation |

### 2.2 Secondary

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-gold` | `#FCCD65` | Rank #1 accent — spend amount, rank badge, glow source, crown icon |
| `--color-green` | `#439373` | Positive indicators — rank moving up (▲), "Live" badge, success states |
| `--color-brown` | `#32270A` | Deep contrast surface — used for rank #3 bronze treatment and dark overlays |

### 2.3 Accent

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-accent` | `#D45500` | Primary CTA — "Find me" button, active search state, rank #2 silver alternative |
| `--color-accent-light` | `#FF802B` | Hover state of accent, rank delta flash highlight, confetti burst colour |

### 2.4 Neutral & System

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-text-primary` | `#FFFFFF` | All primary text on dark surfaces |
| `--color-text-secondary` | `rgba(255,255,255,0.55)` | Alias subtext, supporting labels, user IDs |
| `--color-text-muted` | `rgba(255,255,255,0.25)` | Placeholders, inactive states, rank delta neutral (—) |
| `--color-surface-card` | `rgba(255,255,255,0.05)` | Standard rank 4–10 card fill |
| `--color-surface-card-hover` | `rgba(255,255,255,0.08)` | Card hover state |
| `--color-border` | `rgba(255,255,255,0.08)` | Card borders, dividers |
| `--color-border-highlight` | `rgba(252,205,101,0.4)` | "Find me" highlighted card border |
| `--color-rank-up` | `#439373` | ▲ delta indicator |
| `--color-rank-down` | `#D45500` | ▼ delta indicator |

### 2.5 Colour in Context

```
Background (page)       #2D1D82  ──────────────────────────────
Header strip            #1C1152
Standard card fill      rgba(255,255,255,0.05) on #2D1D82
Rank #1 card accent     #FCCD65  (border-left + spend text + glow)
Rank #2 card accent     #D45500  (border-left + spend text + glow)
Rank #3 card accent     #FF802B  (border-left + spend text)
"Find me" highlight     rgba(252,205,101,0.12) fill + #FCCD65 border
CTA Button              #D45500 fill → #FF802B hover
▲ indicator             #439373
▼ indicator             #D45500
```

---

## 3. Typography

### 3.1 Typeface

**Inter Display** is the sole typeface across all headings, body text, labels, and numbers.

- Load via Google Fonts with `display=swap`
- Load only the weights used: **400** (regular), **500** (medium), **600** (semibold), **700** (bold)
- Never use system fallback fonts in production — Inter Display's optical sizing for display text is part of the product's aesthetic

```css
@import url('https://fonts.googleapis.com/css2?family=Inter+Display:wght@400;500;600;700&display=swap');

:root {
  --font-family: 'Inter Display', sans-serif;
}
```

### 3.2 Type Scale

| Token | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| `--text-display` | 48px | 700 | 1.05 | Event name on intro banner |
| `--text-hero` | 32px | 700 | 1.1 | Rank #1 spend amount |
| `--text-title` | 24px | 700 | 1.2 | Rank #2 spend amount |
| `--text-large` | 20px | 600 | 1.25 | Rank #3 spend amount, section headers |
| `--text-body` | 16px | 500 | 1.4 | Standard card alias name, rank numbers (4–10), stats values |
| `--text-small` | 14px | 400 | 1.5 | Supporting labels, countdown label text |
| `--text-xs` | 12px | 400 | 1.4 | "Find me" subtext (first name + last initial), timestamps, muted details |

### 3.3 Spend Amount Typography Rules

The spend amount is the hero data point on every card. It must be immediately readable at a glance.

- Rank #1: `--text-hero` (32px / 700) in `--color-gold` (`#FCCD65`)
- Rank #2: `--text-title` (24px / 700) in `--color-accent` (`#D45500`)
- Rank #3: `--text-large` (20px / 600) in `--color-accent-light` (`#FF802B`)
- Ranks 4–10: `--text-body` (16px / 500) in `--color-text-primary` (white)

Use tabular numerals for spend amounts so that digits do not shift width during animation:

```css
.spend-amount {
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum";
}
```

---

## 4. Spacing System

Based on a 4px base unit. All spacing values are multiples of 4.

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Tight internal gaps (icon to label) |
| `--space-2` | 8px | Internal card padding (small) |
| `--space-3` | 12px | Between rank number and alias |
| `--space-4` | 16px | Standard card internal padding |
| `--space-5` | 20px | Between cards in the list |
| `--space-6` | 24px | Section separation |
| `--space-8` | 32px | Large section padding, banner content padding |
| `--space-12` | 48px | Full-width section padding on mobile |

---

## 5. Card System

### 5.1 Core Card Rules

- **Border radius: 0** — square edges on all cards, no exceptions
- **Border:** `1px solid var(--color-border)` on standard cards
- **Card fill:** `var(--color-surface-card)` — a subtle translucent white on the primary background
- **Left accent border:** Each card has a `4px` left border in the rank's accent colour (see colour section). This is the only decorative element that distinguishes rank tier.
- **No drop shadows** — the dark background makes shadows invisible and adds render cost. Glow effects replace shadows for top 3.

### 5.2 Card Anatomy

Each leaderboard card contains the following zones:

```
┌─────────────────────────────────────────────────────┐
│ [4px accent border] │ [rank #] │ [alias]    [spend] │
│                     │          │ [delta badge]       │
└─────────────────────────────────────────────────────┘
```

- **Rank number:** Left-aligned, fixed 32px width column. Bold, large for top 3.
- **Alias:** Takes remaining flex space. Alias name on top. If "Find me" is active, first name + last initial shown in `--text-xs` muted below.
- **Spend amount:** Right-aligned. Tabular numerals. Animates as a counter roll-up when value changes.
- **Delta badge:** Positioned top-right of the alias column, inline. Appears on rank change, fades after 3s.

### 5.3 Card Heights

Card height is the key mechanism of rank visual hierarchy. Cards are not a uniform list.

| Rank | Card Height | Notes |
|------|-------------|-------|
| #1 | 88px | 1.4× standard. Padding `20px 16px`. |
| #2 | 72px | 1.2× standard. Padding `16px 16px`. |
| #3 | 64px | 1.1× standard. Padding `14px 16px`. |
| #4–10 | 56px | Standard. Padding `12px 16px`. |

On mobile (< 390px), reduce all heights by 8px.

### 5.4 Top 3 Card Glow

The glow is implemented as a CSS `box-shadow` animation — not a filter — for GPU performance.

```css
/* Rank #1 — Gold glow */
.card-rank-1 {
  border-left: 4px solid #FCCD65;
  animation: glow-gold 2.5s ease-in-out infinite;
}

@keyframes glow-gold {
  0%, 100% {
    box-shadow:
      -4px 0 16px 2px rgba(252, 205, 101, 0.35),
       0   0 24px 4px rgba(252, 205, 101, 0.12);
  }
  50% {
    box-shadow:
      -4px 0 28px 6px rgba(252, 205, 101, 0.6),
       0   0 48px 10px rgba(252, 205, 101, 0.22);
  }
}

/* Rank #2 — Accent orange glow */
.card-rank-2 {
  border-left: 4px solid #D45500;
  animation: glow-orange 2.5s ease-in-out infinite;
  animation-delay: 0.4s;
}

@keyframes glow-orange {
  0%, 100% {
    box-shadow: -4px 0 14px 2px rgba(212, 85, 0, 0.3), 0 0 20px 3px rgba(212, 85, 0, 0.1);
  }
  50% {
    box-shadow: -4px 0 24px 5px rgba(212, 85, 0, 0.5), 0 0 38px 8px rgba(212, 85, 0, 0.18);
  }
}

/* Rank #3 — Light orange glow */
.card-rank-3 {
  border-left: 4px solid #FF802B;
  animation: glow-amber 2.5s ease-in-out infinite;
  animation-delay: 0.8s;
}

@keyframes glow-amber {
  0%, 100% {
    box-shadow: -4px 0 12px 2px rgba(255, 128, 43, 0.25), 0 0 16px 3px rgba(255, 128, 43, 0.08);
  }
  50% {
    box-shadow: -4px 0 20px 4px rgba(255, 128, 43, 0.45), 0 0 32px 6px rgba(255, 128, 43, 0.15);
  }
}

/* Standard cards #4–10 */
.card-standard {
  border-left: 4px solid rgba(255, 255, 255, 0.15);
}

/* Reduce motion override */
@media (prefers-reduced-motion: reduce) {
  .card-rank-1,
  .card-rank-2,
  .card-rank-3 {
    animation: none;
    box-shadow: -4px 0 12px 2px rgba(252, 205, 101, 0.3);
  }
}
```

---

## 6. Card Motion & Animation

### 6.1 The Core Mechanic: Cards Animate Up and Down

When spend amounts change and rankings shift, cards physically travel up or down the board to their new position. This is the defining interaction of the product. It must feel:

- **Physical** — cards have inertia. They overshoot slightly before settling (spring easing, not linear).
- **Readable** — the eye should be able to follow a card moving 2–3 positions. Stagger concurrent moves by 40ms so multiple cards don't all move at once.
- **Fast but not instant** — 400–500ms travel time. Slower feels laggy; faster feels like a flash.

### 6.2 FLIP Animation Implementation

Use Framer Motion's `layout` prop on every card. This implements FLIP (First, Last, Invert, Play) automatically, animating only `transform: translateY()` — a compositor-only property that never triggers layout recalculation.

```jsx
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';

<LayoutGroup>
  <AnimatePresence>
    {rankings.map((entry, index) => (
      <motion.div
        key={entry.aliasId}           // stable alias ID — never use array index
        layout                         // FLIP: animates up/down on reorder
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{
          layout: {
            type: 'spring',
            stiffness: 280,
            damping: 28,
            mass: 0.9
          },
          opacity: { duration: 0.2 }
        }}
        className={`card card-rank-${index < 3 ? index + 1 : 'standard'}`}
      >
        <RankCard entry={entry} rank={index + 1} />
      </motion.div>
    ))}
  </AnimatePresence>
</LayoutGroup>
```

**Why `LayoutGroup`:** Wrapping the list ensures Motion coordinates layout animations across all cards simultaneously. Without it, cards can animate independently and appear to pass through each other.

**The stagger:** Apply `transition.layout.delay` scaled by a small offset per card for a cascade feel:

```jsx
transition={{
  layout: {
    type: 'spring',
    stiffness: 280,
    damping: 28,
    delay: index * 0.04  // 40ms stagger between cards
  }
}}
```

### 6.3 Spend Counter Animation

When a card's total spend updates, the number counts up from its previous value to the new value. This is the signal that "a transaction just happened."

```jsx
import CountUp from 'react-countup';

<CountUp
  start={entry.prevTotalSpend}
  end={entry.totalSpend}
  duration={0.75}
  separator=","
  prefix="₦"
  preserveValue
  className="spend-amount"
/>
```

The counter animates on the card in its current position first, then if the card needs to move (rank changed), it moves after the counter finishes — a 100ms delay between counter end and layout animation start creates a satisfying cause-and-effect sequence: *[number ticks up] → [card floats up]*.

### 6.4 Delta Badge Lifecycle

```
Transaction arrives → counter animates → card moves → delta badge appears → 3s pause → badge fades
```

```jsx
// Delta badge appears after card settles
<motion.span
  key={`delta-${entry.aliasId}-${updateTimestamp}`}
  initial={{ scale: 0, opacity: 0 }}
  animate={{ scale: 1, opacity: 1 }}
  exit={{ opacity: 0, scale: 0.8 }}
  transition={{ type: 'spring', stiffness: 500, damping: 22 }}
  style={{
    color: delta > 0 ? 'var(--color-rank-up)' : 'var(--color-rank-down)',
    fontSize: '11px',
    fontWeight: 600
  }}
>
  {delta > 0 ? `▲${delta}` : `▼${Math.abs(delta)}`}
</motion.span>
```

### 6.5 New Card Entry (Entering Top 10 for First Time)

```jsx
initial={{ opacity: 0, y: 40, scale: 0.95 }}
animate={{ opacity: 1, y: 0, scale: 1 }}
transition={{ type: 'spring', stiffness: 220, damping: 24 }}
```

### 6.6 Top 3 Entry Celebration

When a card enters the top 3 for the first time, fire a confetti burst using the brand palette:

```javascript
import confetti from 'canvas-confetti';

confetti({
  particleCount: 70,
  spread: 60,
  origin: { y: 0.55 },
  colors: ['#FCCD65', '#FF802B', '#D45500', '#439373', '#FFFFFF'],
  scalar: 0.85,
  gravity: 1.2
});
```

---

## 7. Intro Banner & Transition

### 7.1 Banner Visual Specification

The intro banner is a full-viewport (100vh) layer showing the event's promo image as a full-bleed background.

**Overlay treatment:**
- A two-stop gradient overlay is applied on top of the promo image to ensure text legibility regardless of image content
- Bottom-to-top: `linear-gradient(to top, rgba(44,28,130,0.92) 0%, rgba(44,28,130,0.3) 50%, transparent 100%)`
- This pulls from the primary colour (`#2D1D82`) for a seamless blend into the leaderboard background below

**Banner content (bottom-aligned):**
- Event name in `--text-display` (48px / 700) white
- Subtext / promo tagline in `--text-large` (20px / 400) `--color-text-secondary`
- A scroll-down nudge indicator: a small animated chevron `∨` pulsing downward in `--color-gold`

### 7.2 Transition Timing

```
t = 0ms      Page loads. Banner fully visible. Board is y: 100vh (off-screen below).
t = 3000ms   Auto-trigger fires (or user scrolls/taps earlier).
t = 3000ms   Board begins sliding up. Banner begins blurring.
t = 3500ms   Board fully settled. Banner blurred + overlaid. Board interactive.
```

```css
/* Applied to the promo image layer on transition trigger */
.banner-image.transitioning {
  filter: blur(10px);
  transition: filter 600ms ease-out;
}

.banner-overlay.transitioning {
  background: rgba(18, 10, 55, 0.65);
  transition: background 500ms ease-out;
}
```

### 7.3 Compressed Banner (Post-Scroll)

Once the leaderboard is visible, scrolling compresses the banner into the sticky header strip.

**Sticky header anatomy:**
```
[Event name — Inter Display 14px/600 white]   [● LIVE]   [⏱ 01:42:08]
```

- Background: `#1C1152` (primary dark), height: `56px`
- Left: event name, truncated if needed
- Centre: `● LIVE` badge — green dot + "LIVE" text in `#439373`
- Right: countdown timer in `--color-gold` monospace digits

---

## 8. "Find Me" Search Component

### 8.1 Visual Specification

The search bar sits between the sticky header and the first leaderboard card.

```
┌──────────────────────────────────────────────┬────────────┐
│  🔍  Find yourself on the board...           │  FIND ME   │
└──────────────────────────────────────────────┴────────────┘
```

- **Container:** Full width. `border-radius: 0` (square). `border: 1px solid rgba(255,255,255,0.15)`. Background `rgba(255,255,255,0.06)`.
- **Input:** `--text-body` (16px) white text. Placeholder in `--color-text-muted`. `min-height: 52px`.
- **Button:** `background: #D45500`. `color: white`. `font-weight: 600`. `letter-spacing: 0.08em`. `text-transform: uppercase`. `border-radius: 0`. `padding: 0 20px`. Hover: `background: #FF802B`.
- On focus, the input border brightens: `border: 1px solid rgba(252,205,101,0.5)`.

### 8.2 Highlighted Card State

When a match is found, the matched card receives:
- Background: `rgba(252, 205, 101, 0.10)` (warm gold wash)
- Border: `1px solid rgba(252, 205, 101, 0.45)` (on all four sides, not just left)
- Left accent border: `4px solid #FCCD65`
- Below alias name, show `--text-xs` muted: "Alo I." (first name + last initial)

---

## 9. Event Stats Bar

Sits in the sticky header or just below it. Three metrics displayed inline.

```
₦4.2M total volume   ·   847 transactions   ·   213 spenders
```

- Each metric: value in `--text-body` white bold, label in `--text-xs` `--color-text-secondary`
- Separator: `·` in `--color-text-muted`
- Updates animate using the same CountUp pattern as spend amounts

---

## 10. Countdown Timer

### 10.1 Display

```
ENDS IN   01 : 42 : 08
```

- "ENDS IN" label: `--text-xs` `--color-text-muted` `letter-spacing: 0.12em` uppercase
- Digits: `--text-body` (16px) `#FCCD65` (gold) `font-variant-numeric: tabular-nums`
- Colons: `--color-text-muted`, slightly smaller

### 10.2 Urgency States

As the countdown approaches zero, the timer colour escalates to signal urgency:

| Time Remaining | Colour |
|----------------|--------|
| > 30 minutes | `#FCCD65` (gold) |
| 10–30 minutes | `#FF802B` (accent light / warm orange) |
| < 10 minutes | `#D45500` (accent / red-orange) — with a subtle pulse animation |
| Ended | Static "EVENT ENDED" in `--color-text-muted` |

---

## 11. Empty State

Displayed when the event has zero transactions yet.

- Board area shows the promo banner fully (no leaderboard panel)
- A centred text overlay on the blurred banner: **"The board is wide open."** (display font, white)
- Subtext: *"Make your first transaction to claim the top spot"* (body, muted)
- A `👑` emoji centred above the headline
- No error states, no spinners — the empty state should feel like anticipation, not a loading failure

---

## 12. CSS Custom Properties Reference

Full token sheet for implementation:

```css
:root {
  /* Colours */
  --color-primary:          #2D1D82;
  --color-primary-dark:     #1C1152;
  --color-primary-light:    #3D2AA0;
  --color-gold:             #FCCD65;
  --color-green:            #439373;
  --color-brown:            #32270A;
  --color-accent:           #D45500;
  --color-accent-light:     #FF802B;

  --color-text-primary:     #FFFFFF;
  --color-text-secondary:   rgba(255, 255, 255, 0.55);
  --color-text-muted:       rgba(255, 255, 255, 0.25);

  --color-surface-card:     rgba(255, 255, 255, 0.05);
  --color-surface-hover:    rgba(255, 255, 255, 0.08);
  --color-border:           rgba(255, 255, 255, 0.08);
  --color-border-highlight: rgba(252, 205, 101, 0.40);

  --color-rank-up:          #439373;
  --color-rank-down:        #D45500;

  /* Typography */
  --font-family:            'Inter Display', sans-serif;
  --text-display:           48px;
  --text-hero:              32px;
  --text-title:             24px;
  --text-large:             20px;
  --text-body:              16px;
  --text-small:             14px;
  --text-xs:                12px;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;

  /* Cards */
  --card-radius:            0;       /* Square edges. Non-negotiable. */
  --card-border-accent:     4px;     /* Left accent border width */
  --card-height-rank1:      88px;
  --card-height-rank2:      72px;
  --card-height-rank3:      64px;
  --card-height-standard:   56px;

  /* Animation */
  --anim-card-travel:       400ms;
  --anim-counter-roll:      750ms;
  --anim-badge-in:          200ms;
  --anim-badge-hold:        3000ms;
  --anim-banner-blur:       600ms;
  --anim-glow-pulse:        2500ms;
}
```

---

## 13. Component Checklist

Before any component ships, verify all of the following:

- [ ] `border-radius: 0` on the component and all child cards
- [ ] Font is Inter Display, loaded from Google Fonts, not a system fallback
- [ ] Spend amounts use `font-variant-numeric: tabular-nums`
- [ ] `will-change: transform` is applied to animated card elements; removed after animation
- [ ] `prefers-reduced-motion` disables all keyframe and layout animations gracefully
- [ ] All text on dark surfaces meets WCAG 2.1 AA contrast (minimum 4.5:1)
- [ ] Card keys in React list use stable alias IDs, not array indices
- [ ] Countdown timer runs in an isolated component — does not trigger parent re-renders
- [ ] Glow pulse animations are CSS `@keyframes` only — no JS-driven loops
- [ ] Touch targets are minimum 44×44px on all interactive elements
- [ ] `font-size: 16px` minimum on all inputs to prevent iOS auto-zoom
- [ ] Promo image is WebP, ≤ 300kb, loaded with `fetchpriority="high"`
