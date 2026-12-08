# Handoff: BdRanks Home Page (desktop + mobile)

## Overview
New home page for bdranks.com — Bangladesh's review platform whose signature feature is **timeline reviews** (reviewers update their rating after 3 mo / 6 mo / 1 yr). The page explains the idea in the first screen, puts search first, and keeps navigation to 3 links.

## About the Design Files
The `.dc.html` files are **design references built in HTML** — they show intended look and behavior. Do **not** ship them. Recreate them in the existing BdRanks codebase (React SPA + Go API), using its components, routing, i18n, data fetching and styling conventions. Open them in a browser (keep `support.js` beside them) to see the live behavior.

## Fidelity
**High-fidelity.** Colors, type, spacing, copy and interactions are final. Product images are striped placeholders; all names/numbers are sample data — wire to real API data.

## Responsive strategy
- Desktop file = fluid layout (max-width 1240px, padding 24px) that already reflows via CSS grid `auto-fit`.
- Mobile file = the < 640px layout (390px reference). Differences: bottom tab bar, full-screen search sheet, horizontal swipe rows, 2×2 grids, shorter lists.
- Recommended: one `HomePage` component; switch layout pieces at `max-width: 640px`.

## Page sections (top → bottom)
1. **Header (sticky)** — bg `rgba(250,248,245,.92)` + `backdrop-filter: blur(10px)`, bottom border `#ebe5dd`. Logo (left) · compact search (appears only after hero scrolls out of view) · nav: Categories, Rewards, For businesses · EN/বাং pill toggle · Log in · "Write a review" (navy pill, hover amber).
2. **Hero** — bg `#f4efe8`. Left: "New" badge (pulsing amber dot), H1 *"Don't just read how it unboxed. See how it holds up."* (Bricolage Grotesque 700, `clamp(40px,5.6vw,72px)`, lh 1.02, ls -.035em; "holds up." in `#f29600` with animated amber underline), sub-copy 19px, big search (white, 16px radius, amber "Search" button) with **live suggestion dropdown**, "Popular:" chips, live stats row (reviews · timelines · members).
   Right: **stacked deck of 3 timeline review cards** (see Interactions).
3. **How it works** — 3 numbered steps (navy / navy / amber circles).
4. **Categories** — 4 tiles (Physical, Digital, Services, Food) with live review count + 3 product thumbnails. Grid: 4 → 2×2 → 1.
5. **How it holds up** — timeline review cards: product, "↻ N updates" pill, rating trail chips (★5 → ★4 → ★4 with time label), quote, author + level badge. 4 → 2×2 → 1.
6. **Recently reviewed** — horizontal scroll-snap carousel, ← → buttons scroll 512px.
7. **Latest reviews** — filter pills (All/Physical/Digital/Services/Food); cards with avatar, level, time-ago, stars, title, body, optional photo thumbs, optional **Official response** block, product link, likes. "Browse all reviews" button.
8. **Write CTA** — navy panel, 4 step pills, amber button "Write a review · earn 50 pts".
9. **Trust strip** — 4 bordered cells: Human moderation, Verified owners, Timelines can't be faked, Honest imports.
10. **Two doors** — Rewards (top 5 leaderboard with Week/Month/All-time tabs) and For businesses (QR poster, Official replies, Website widget; "Claim your business — free").
11. **Footer** — navy, wordmark + tagline, 4 link columns.

Mobile adds: **bottom tab bar** (Home, Search, center amber "+ Review" FAB, Rewards, Account; ≥44px targets) and **full-screen search sheet** (popular chips + categories when empty; live suggestions when typing).

## Interactions & Behavior
- **Hero entrance**: elements fade-up (`opacity 0→1, translateY 18px→0`, 0.8s `cubic-bezier(.2,.7,.2,1)`), staggered delays 0 / .1 / .2 / .3 / .4 / .5s; deck at .35s. Underline under "holds up." scales X 0→1 at .8s delay.
- **Review deck**: 3 cards in one grid cell. Front card: `transform:none; z 3; opacity 1`. Back: `translate(16px,-16px) rotate(2.5deg) scale(.96)` op .85; last: `translate(30px,-30px) rotate(5deg) scale(.92)` op .6 (mobile uses half the offsets). Transition .7s same easing.
  - Autoplay: every **2.8s** advance step Day 1 → 6 mo → 1 yr; after the last step rotate to next card. Future steps opacity .35; current step has a 2px amber progress bar animating scaleX 0→1 over 2.8s linear.
  - Hover (desktop) / touch (mobile) pauses. Clicking a step or product pill selects it and pauses.
  - Desktop deck floats: translateY 0 → -8px → 0, 6s ease-in-out infinite.
  - `prefers-reduced-motion: reduce` → no animations, show the final step, no autoplay.
- **Search**: suggestions on input (debounce ~150ms in prod), match product name/category, max 4 (mobile 5), each shows thumbnail, name, category, rating. Empty result → "be the first to review it" link. Footer row: "See all reviews mentioning '…'".
- **Header search** appears when hero bottom < 60px from viewport top.
- **Language toggle**: EN/বাং — wire to the app's existing i18n (whole page, not just hero).
- **Hover**: cards lift `translateY(-2px)` + shadow; outline buttons fill navy.

## State
`q`, `searchFocused`, `lang`, `latestTab`, `leaderboardRange`, `deckCard`, `deckStep`, `deckPaused`, `headerSearchVisible` (mobile: `searchSheetOpen`, `activeTab`).

## Data needed from API
- Stats: total reviews, timeline reviews, members
- Search suggestions endpoint (products + review matches)
- Featured timeline reviews (for hero deck — 3 with ≥3 entries, ideally mixed: one that drops, one steady)
- Categories with counts + top 3 product thumbs
- "How it holds up" timeline reviews (4)
- Recently reviewed products (8+)
- Latest reviews by category (6), incl. owner reply
- Weekly/monthly/all-time top 5 leaderboard

## Design Tokens
Colors
- Navy (brand, ink): `#14213d` (text/buttons), `#1e3263` (logo navy), `#2a4785` (level badges, labels)
- Amber (brand accent): `#ffa514` (stars, CTAs), `#f29600` (hover / headline highlight), `#b86e00` (amber text on light)
- Background `#faf8f5`, hero `#f4efe8`, surface `#ffffff`, soft fill `#f8f5f0`
- Borders `#ebe5dd`, `#e3ddd4`; empty star `#e2dbd1`
- Text secondary `#5a534c`, muted `#6b645c`, placeholder `#958c82`
- Blue tint panel `#eaeef6` / border `#d5ddec` / pill `#e8edf6`
- Amber buttons use **navy text** (`#14213d`), not white (contrast).

Typography
- Headings: Bricolage Grotesque 600/700 (H1 clamp 40–72px; H2 30px; card titles 16–20px)
- Body: Hind Siliguri 400/500/600 (supports Bangla) — 15–19px
- Logo/wordmark: Poppins 800 italic / 900
- Labels: JetBrains Mono 500, 11–12px uppercase, ls .06–.08em

Radius: pills 999px · cards 16–20px · panels 24px · inputs 14–16px · thumbs 8–12px
Shadows: search `0 10px 30px -12px rgba(60,40,20,.18)`; deck `0 30px 60px -30px rgba(20,33,61,.35)`; hover card `0 16px 30px -18px rgba(60,40,20,.35)`
Spacing: section top padding 56–64px; grid gaps 16px (mobile 10–12px); page side padding 24px (mobile 16px)

## Assets
- Logo: use the official BdRanks logo files (SVG preferred). The HTML logo is a type-built approximation.
- All product/category images are placeholders → real product photos from the API.
- Icons in mobile tab bar are placeholder glyphs → use the codebase's icon set.

## Files
- `BdRanks Home.dc.html` — desktop/fluid page (all sections, interactions)
- `BdRanks Home Mobile.dc.html` — mobile layout in a 390×844 frame
- `support.js` — runtime needed only to open the references in a browser
