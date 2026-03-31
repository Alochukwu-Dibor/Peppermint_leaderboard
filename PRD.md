# Product Requirements Document (PRD)
## Real-Time Event Leaderboard — Payment Infrastructure

**Version:** 1.3  
**Status:** Draft  
**Owner:** Product Team  
**Last Updated:** March 2026  
**Changelog:** v1.3 — Updated "not found" search message copy; background image persists across search bar and sticky header; clearing search bar removes highlight; spend amount removed from public row display (used for ranking only)

---

## 1. Overview

### 1.1 Problem Statement

At events and programs where our payment infrastructure is deployed, there is no way for attendees to see how their spending compares to others in real time. There is no live, shareable interface that creates excitement around spending activity. This limits engagement and reduces the gamification potential of our payment product.

### 1.2 Product Vision

Build a live, shareable leaderboard web application that surfaces the top spenders at any event in real time. The experience should feel immersive and lifestyle-forward — anchored in the event's own visual branding — and transition smoothly into a competitive, animated ranking board. Attendees can find their own alias on the board and track their rank throughout the event, all without their real identity being exposed to other viewers.

### 1.3 Goals

- Create an immersive, brand-first entry experience before the leaderboard loads
- Give event attendees a compelling, real-time visual of their rank among peers
- Drive higher spending engagement through visible social competition
- Protect attendee privacy through a public alias system while still allowing personal self-identification
- Provide a zero-setup, shareable link that works for projections and mobile
- Integrate cleanly with existing Metabase data infrastructure

---

## 2. Users & Use Cases

### 2.1 Primary Users

| User | Description |
|------|-------------|
| **Event attendee** | Person who has made transactions at the event and wants to see their rank |
| **Spectator** | Person viewing the leaderboard on a shared screen or link, not necessarily a spender |

### 2.2 Core Use Cases

**UC-01 — Attendee experiences the branded intro moment**
An attendee opens the shared link and sees the event's promo image as a full-screen background. After a brief contextualising moment (auto-timed or tapped), the leaderboard slides up over the branding — the background image blurs and/or darkens as the board takes focus.

**UC-02 — Attendee finds themselves on the board**
An attendee types their real name or user ID into the search bar. The system matches their real identity to the alias assigned to them and highlights their alias row. If the attendee clears the search bar, the highlight is immediately removed and the board returns to its default state. If the attendee is not in the top 10, a specific encouraging message is shown instead of a generic error.

**UC-03 — Leaderboard is shared via link**
A leaderboard URL scoped to a specific event is shared via QR code, WhatsApp, or projected on a screen. All viewers see the same live top 10, with aliases displayed instead of real names.

**UC-04 — Real-time rank update**
A transaction is processed. Within seconds, the leaderboard re-ranks affected rows with smooth animation — rows move up or down and spend totals update.

**UC-05 — Attendee tracks time remaining**
A live countdown to the end of the event is displayed in the header, replacing per-row timestamps. This creates urgency and encourages continued spending.

---

## 3. Features & Requirements

### 3.1 Must-Have (MVP)

| ID | Feature | Description |
|----|---------|-------------|
| F-01 | Immersive intro banner | Full-screen event promo image on load; auto-transitions or tap-transitions into the leaderboard view |
| F-02 | Banner-to-board transition | Leaderboard slides/rises over the branding; background blurs and/or gets a dark overlay as board comes into focus |
| F-03 | Live leaderboard — top 10 default | Displays the top 10 spenders by default, updating in real time without page refresh |
| F-04 | Per-row display fields | Each row shows: rank, alias, total spend, and rank delta indicator |
| F-05 | Alias-based privacy system | Every attendee is assigned a fun public alias; real names and IDs are never shown publicly |
| F-06 | "Find me" search | User types their real name or user ID; their alias row is highlighted — search resolves privately, alias displayed publicly. Clearing the search bar immediately removes all highlighting. If the user is not in the top 10, a specific not-found message is shown. |
| F-07 | Top 3 elevated visual treatment | Ranks 1–3 are visually distinct and progressively larger/more prominent than ranks 4–10 |
| F-08 | Rank change animation | Rows animate up/down when rankings change; delta indicators show movement (e.g. ▲2, ▼1) |
| F-09 | Event countdown timer | Countdown to event end shown in the header; replaces per-row last transaction timestamps |
| F-10 | Event summary stats | Total volume, total transactions, and unique spender count in the header, updating in real time |
| F-11 | Event-scoped URL | Each event has a unique leaderboard URL (e.g. `/leaderboard/:eventId`) with no login required |
| F-12 | Metabase data source | Data is pulled from a Metabase saved question via the Metabase API |
| F-13 | Mobile responsive | Fully usable on mobile browsers — attendees will primarily view on phones |

---

### 3.2 Immersive Intro Banner

The intro banner is not a separate landing page — it is a **contextualising moment** that precedes the leaderboard. Think of it as an extended, full-bleed header that compresses or gets overlaid as the board loads in.

**Behaviour:**
- On page load, the event's promo image fills the full screen (100vh) as the background
- The event name, logo, and any promo copy are overlaid on the image
- After a configurable delay (default: 3 seconds) **or** on user tap/scroll, the leaderboard transitions in
- Transition: the leaderboard panel slides up from the bottom, the background image simultaneously blurs (CSS `backdrop-filter: blur`) and/or receives a dark overlay (`rgba(0,0,0,0.55)`) so the board is readable against it
- On scroll, the banner compresses into a sticky top strip (showing event name + countdown + live badge) — it does not disappear entirely
- **The promo background image persists as the background of the entire page** — it remains visible (blurred and overlaid) behind the sticky header, the "Find me" search bar, and the leaderboard cards at all times. The image is never replaced with a solid colour at any scroll position.

**Visual requirements:**
- Promo image must be configurable per event (uploaded or URL-referenced per event ID)
- Overlay and blur values must work across a variety of image types (light, dark, busy)
- The transition must feel smooth and cinematic — not a hard cut

---

### 3.3 Top 3 Visual Treatment

Ranks 1, 2, and 3 must feel meaningfully different from ranks 4–10 in both scale and atmosphere.

| Rank | Treatment |
|------|-----------|
| **#1** | Largest card — approximately 1.4× the height of a standard row. Gold glow effect (`box-shadow` with amber/gold). Crown emoji or 👑 icon. Spend amount in large bold gold text. Subtle animated shimmer or particle effect on the card. |
| **#2** | Medium-large card — approximately 1.2× standard height. Silver glow. 🥈 badge. |
| **#3** | Slightly elevated card — approximately 1.1× standard height. Bronze glow. 🥉 badge. |
| **#4–10** | Standard row height. Uniform neutral treatment. Rank delta indicator only. |

The glow effect should animate gently (pulsing opacity, 2–3s cycle) to signal that these positions are live and contested — not static.

---

### 3.4 Alias Privacy System

**Decision:** The recommended approach is a **generated fun alias** for all public display, combined with **"first name + last initial"** shown privately only to the user on their own highlighted card after searching.

**Rationale:** This gives full anonymity on the public board while preserving personal recognition — users know the alias is theirs because their own card echoes back their first name. It's also more engaging and memorable than redacted names or initials alone.

**How it works:**

1. When an attendee's transaction is first recorded, the system assigns them a unique alias (e.g. *Silent Falcon*, *Velvet Rhino*, *Cosmic Mango*) — generated from an adjective + animal/noun wordlist, similar to Google Docs anonymous naming.
2. The alias is stored server-side mapped to the attendee's real identity (`user_id`).
3. **Public view:** All leaderboard rows display the alias only — no real name, no ID, no phone number.
4. **Private view (after "Find me" search):** When a user searches their real name or ID, their alias row is highlighted. Their highlighted card additionally shows their first name + last initial (e.g. *Alo I.*) in a small subtext below the alias — visible only to them, never broadcast to other viewers.
5. After onboarding / first transaction, the system should surface the user's assigned alias to them (e.g. in a receipt, confirmation screen, or SMS) so they know what to look for on the board.

**Alias generation rules:**
- Adjective + animal/noun format (two words)
- No offensive, culturally insensitive, or diminutive words
- Unique per event (two attendees at the same event cannot share an alias)
- Consistent for the duration of the event (alias does not change if rank changes)

---

### 3.5 Display Fields per Row

Each leaderboard row shows the following fields:

| Field | Description |
|-------|-------------|
| **Rank** | Numeric position (1–10 for default view; revealed beyond top 10 via search) |
| **Alias** | Fun generated alias (e.g. *Silent Falcon*) — no real name ever shown publicly |
| **Rank delta** | Directional indicator showing rank change since last update (▲2, ▼1, —) |

> **Spend amount is not displayed on the leaderboard.** It is used solely by the backend to compute and update rankings. Showing spend amounts publicly would expose financial behaviour, which is a privacy concern. Users see only their relative rank — not how much anyone has spent.

> **Removed from rows:** Last transaction timestamp, user ID, and total spend amount. The event countdown in the header replaces the functional need for per-row timestamps.

> **Privacy rule:** Real names, phone numbers, user IDs, and spend amounts must never be rendered in any leaderboard row visible to other attendees.

---

### 3.6 "Find Me" Search Behaviour

| Scenario | Behaviour |
|----------|-----------|
| User is in the top 10 | Their alias row is highlighted. If it is outside the visible viewport, the page scrolls to it. Their first name + last initial appears in muted subtext below the alias on their card only. |
| User is found but not in the top 10 | Their card is surfaced below the top 10 list. The message displayed is: **"You're not in the Top 10 yet. Keep spending to climb the leaderboard 💚"** |
| No match found (name/ID not recognised) | Message displayed: *"No match found — check your name or ID"* |
| User clears the search bar | All highlighting is immediately removed. The leaderboard returns to its default unfiltered state. No highlighted row persists after the search input is empty. |

**Background continuity:** The promo background image remains visible behind the search bar at all times. The search component must use a translucent surface treatment (e.g. `rgba` fill + `backdrop-filter: blur`) — never a solid colour that covers the image.

---

## 4. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| **Latency** | Leaderboard should reflect new transactions within 5–10 seconds of processing |
| **Concurrency** | Must support at least 500 concurrent viewers per event without degradation |
| **Availability** | Target 99.9% uptime during active events |
| **Performance** | Initial page load under 2 seconds on a 4G mobile connection; promo image must be optimised (WebP, max 300kb) |
| **Security** | Real names, phone numbers, and user IDs must never appear in the client-side payload sent to browsers |
| **Privacy** | Alias-to-identity mapping stored server-side only; never exposed via API response to public leaderboard clients |
| **Accessibility** | Minimum WCAG 2.1 AA compliance for contrast and readability |
| **Compatibility** | Works on Chrome, Safari, Firefox — iOS and Android mobile browsers |

---

## 5. Data Model

### Public leaderboard payload (sent to all viewers)

```
{
  rank: number,
  alias: string,       // e.g. "Silent Falcon" — generated, never the real name
  rank_delta: number   // positive = moved up, negative = moved down, 0 = no change
}
```

> `total_spend` is **not included** in the public payload. It exists only in the backend to compute rankings. It is never sent to the browser.

### Private payload (sent only after successful "Find me" search, to that session only)

```
{
  rank: number,
  alias: string,
  first_name_initial: string,   // e.g. "Alo I." — shown only on the user's own highlighted card
  rank_delta: number,
  in_top_10: boolean            // false triggers the "not in top 10 yet" message
}
```

### Event-level aggregates

```
{
  event_id: string,
  event_name: string,
  event_end_time: string,      // ISO8601 — used to drive the countdown timer
  promo_image_url: string,     // full-bleed background image for the intro banner
  total_volume: number,
  total_transactions: number,
  unique_spenders: number
}
```

> **Alias mapping** (`user_id` → `alias`) is stored server-side only and is never included in any client-facing API response.

---

## 6. Success Metrics

| Metric | Target |
|--------|--------|
| Time from transaction to leaderboard update | ≤ 10 seconds |
| Leaderboard link open rate per event | > 40% of attendees |
| Average session duration on leaderboard | > 2 minutes |
| "Find me" feature usage rate | > 60% of sessions |
