# User Stories
## Real-Time Event Leaderboard — Payment Infrastructure

**Version:** 1.2  
**Format:** As a [user], I want to [action], so that [benefit]  
**Last Updated:** March 2026  
**Changelog:** v1.2 — Added intro banner stories; replaced timestamp stories with countdown; updated all name/identity stories to reflect alias system; updated top 3 treatment; revised "Find me" to reflect private alias reveal

---

## Epic 1: The Intro Banner Experience

---

**US-01 — See event branding when I first open the link**

> As an **event attendee**, I want to see the event's promo image full-screen when I first open the leaderboard link, so that the experience feels like it belongs to this specific event and not a generic app.

**Acceptance Criteria:**
- The event's promo image fills the full screen on load (100vh, no white edges)
- The event name and any promo copy are visible overlaid on the image
- The page loads within 2 seconds on a 4G connection (promo image is pre-optimised)
- No login or sign-up is required

---

**US-02 — Transition naturally into the leaderboard**

> As an **event attendee**, I want the leaderboard to appear over the event branding in a smooth, cinematic way — either automatically after a few seconds or when I scroll/tap — so that the transition feels intentional and premium, not jarring.

**Acceptance Criteria:**
- The leaderboard panel slides up from the bottom after a configurable delay (default 3 seconds) or on user scroll/tap — whichever comes first
- As the leaderboard rises, the background promo image simultaneously blurs and receives a dark overlay, keeping the board readable
- The transition animation completes within 600ms
- On scroll, the banner compresses into a sticky top strip showing the event name, countdown, and live badge — it does not disappear entirely
- The experience works correctly on both mobile and desktop

---

## Epic 2: Viewing the Leaderboard

---

**US-03 — See the top 10 spenders by default**

> As an **event attendee**, I want the leaderboard to show the top 10 spenders when it loads, so that I can immediately see who is leading without any extra steps.

**Acceptance Criteria:**
- Exactly 10 rows are shown (or fewer if fewer than 10 people have transacted)
- Rows are ordered from rank 1 (highest spend) to rank 10
- No interaction is required to see the default top 10

---

**US-04 — See aliases, not real names, on every row**

> As an **event attendee**, I want every person on the leaderboard to be shown by a fun generated alias rather than their real name, so that no one's personal identity is exposed to other viewers.

**Acceptance Criteria:**
- Every leaderboard row displays a two-word generated alias (e.g. *Silent Falcon*, *Velvet Rhino*)
- No real names, phone numbers, or user IDs appear in any publicly visible row
- Aliases are consistent throughout the event — they do not change when a user's rank changes
- No two attendees at the same event share the same alias

---

**US-05 — See rank, alias, total spend, and rank delta per row**

> As an **event attendee**, I want each row to show the spender's rank, alias, total spend, and whether their rank has moved, so that I have all the context I need at a glance.

**Acceptance Criteria:**
- Every row shows exactly: rank number, alias, total spend (formatted in local currency, e.g. ₦185,000), and rank delta indicator
- No other personal data fields are shown
- The rank delta indicator uses directional arrows (▲ up, ▼ down, — unchanged) with colour coding (green up, red down, muted neutral)

---

**US-06 — See ranks 1–3 as visually elevated and exciting**

> As an **event attendee**, I want the top 3 spots to look and feel completely different from the rest of the board, so that being in the top 3 feels like a real achievement and makes me want to compete for those positions.

**Acceptance Criteria:**
- Rank 1 is the largest card — approximately 1.4× the height of a standard row — with a gold glow, 👑 icon, and large bold spend amount in gold
- Rank 2 is medium-large (~1.2× standard) with a silver glow and 🥈 badge
- Rank 3 is slightly elevated (~1.1× standard) with a bronze glow and 🥉 badge
- The glow on top 3 cards pulses gently and continuously to signal live, contested positions
- Ranks 4–10 use a standard, uniform row style
- The top 3 treatment updates immediately and correctly if rankings change

---

**US-07 — See live ranking updates**

> As an **event attendee**, I want the leaderboard to update in real time as new transactions happen, so that I always see current rankings without refreshing the page.

**Acceptance Criteria:**
- New transactions are reflected within 10 seconds of processing
- Rows animate smoothly to their new positions when rankings change
- A "● LIVE" badge is visible at all times so I know the data is current
- The page does not require a manual refresh

---

**US-08 — See a countdown to the end of the event**

> As an **event attendee**, I want to see a live countdown to when the event ends, so that I know how much time is left to climb the leaderboard and feel urgency to keep spending.

**Acceptance Criteria:**
- A countdown timer (HH:MM:SS format) is displayed in the sticky header
- The countdown is driven by the event's configured end time
- The countdown updates every second
- When the event ends (countdown reaches 00:00:00), the timer displays "Event ended" or equivalent and the leaderboard freezes on the final rankings
- No per-row timestamps are shown anywhere on the board

---

**US-09 — View event aggregate stats**

> As an **event attendee**, I want to see total transaction volume, number of transactions, and number of unique spenders, so that I can understand the overall activity at the event.

**Acceptance Criteria:**
- Total volume, transaction count, and unique spender count are shown in the header
- These stats update in real time
- Values are formatted clearly (e.g. ₦4.2M, 847 txns, 213 spenders)

---

## Epic 3: Finding Yourself on the Board

---

**US-10 — Search for myself using my real name or ID**

> As an **event attendee**, I want to type my real name or user ID to find my alias on the leaderboard, so that I can identify my own row even though my real name is not shown publicly.

**Acceptance Criteria:**
- A clearly visible search input is present on the leaderboard (labelled something like "Find yourself on the board")
- Searching by real name or user ID matches the attendee to their assigned alias
- The matching alias row is highlighted distinctly (e.g. accent colour border and background)
- The page scrolls to the highlighted row if it is not in the visible viewport
- The search works for users ranked outside the top 10 — their row is surfaced even if not in the default view
- If no match is found, a clear message is shown (e.g. "No match found — check your name or ID")
- Pressing Enter triggers the search

---

**US-11 — See my alias and a hint of my real identity on my highlighted card**

> As an **event attendee who has found themselves**, I want my highlighted card to show both my alias and a subtle confirmation of my real identity (first name + last initial), so that I'm certain the card is mine and I know what alias to look out for on the public board.

**Acceptance Criteria:**
- After a successful search, the highlighted row additionally shows the user's first name + last initial in small subtext below the alias (e.g. *Alo I.*)
- This first name + last initial is only shown on the highlighted card — it is never visible to other viewers browsing the board
- The subtext is styled subtly (smaller, muted) so it does not draw attention from other viewers
- Other rows on the board continue to show aliases only

---

**US-12 — Know my alias before I arrive at the leaderboard**

> As an **event attendee**, I want to be told my alias at some point after my first transaction (e.g. on my receipt or confirmation), so that I can recognise my card on the board when I open the leaderboard link.

**Acceptance Criteria:**
- The system surfaces the user's assigned alias via a post-transaction communication channel (receipt, SMS, or confirmation screen — specific channel to be determined by the broader product)
- The alias is communicated as "Your leaderboard name is: Silent Falcon" or equivalent
- This is a system-level requirement; the leaderboard interface itself does not need to handle alias delivery

---

**US-13 — Highlighted row persists across real-time updates**

> As an **event attendee who has searched for themselves**, I want my highlighted row to stay highlighted as the leaderboard updates in real time, so that I don't lose my position when rankings change.

**Acceptance Criteria:**
- Highlighting is maintained across all real-time updates during the session
- If my row moves up or down, it animates to its new position while staying highlighted
- Closing and reopening the page resets the highlight (no persistent state required)

---

## Epic 4: System Behaviour & Edge Cases

---

**US-14 — Reconnect automatically after network drop**

> As an **event attendee**, I want the leaderboard to reconnect automatically if I lose signal briefly, so that I don't have to refresh the page after a network hiccup.

**Acceptance Criteria:**
- The connection retries automatically after a drop
- A subtle "reconnecting..." state is shown during a disconnection
- The board resumes updating immediately on reconnect with the latest state

---

**US-15 — Graceful handling of no data**

> As an **event attendee**, I want to see a clear, energising empty state if no transactions have happened yet, so that I'm not confused by a blank screen.

**Acceptance Criteria:**
- If no transactions exist, an encouraging empty state is shown (e.g. "The board is wide open — make your first transaction to claim the top spot 👑")
- The intro banner remains visible during the empty state
- The board transitions smoothly from empty to populated when the first transactions arrive

---

**US-16 — Leaderboard works on a slow mobile connection**

> As an **event attendee at a crowded venue**, I want the leaderboard to load and remain usable on a slow or congested mobile connection, so that a poor network doesn't ruin the experience.

**Acceptance Criteria:**
- Initial page load completes in under 4 seconds on a 3G connection
- The promo image is served in WebP format and optimised to under 300kb
- The connection reconnects gracefully if intermittent
- Real-time updates are text-only (JSON via SSE) — no images are transmitted during updates

---

**US-17 — Real identities are never exposed to other attendees**

> As an **event attendee**, I want to be confident that my real name, phone number, and ID cannot be seen by other people viewing the leaderboard, so that my personal information stays private.

**Acceptance Criteria:**
- The public API response sent to all leaderboard viewers contains only alias and spend data — no real names, phone numbers, or user IDs
- The alias-to-identity mapping exists only on the server and is never included in any client-facing response
- The private first name + last initial is only returned in a session-specific response triggered by the user's own search — it is not part of the public leaderboard payload
