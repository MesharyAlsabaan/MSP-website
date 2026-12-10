# Design DNA

Why the MSP site looks and feels the way it does, and which parts of that you carry into a new company's site.

Everything here is derived from the shipped code (production commit f742af7). Exact values are in `DESIGN_TOKENS.json`. Where the shipped site differs from the original 2026-05 design spec, the shipped site wins. Section 7 lists those differences so you don't revive abandoned ideas.

---

## 1. The idea in one sentence

**The website is laid out like a printed architectural monograph: a warm paper ground, near-black ink, one clay-red thread, a strict 12-column grid with hairline rules, technical monospace annotations, and large photography that is allowed to be the loudest thing on the page.**

Each design decision below serves that idea. When you face a choice the package doesn't cover, ask: *would this look right in a well-designed printed monograph of the company's work?* If it needs a drop shadow, a gradient button, a rounded card or a bouncing icon to work, the answer is no.

---

## 2. The six forces that make the character

### 2.1 Paper and ink, not "light mode"
- The light theme is **cream paper** (`#f6f4ee`), not white. The ink is **warm near-black** (`#1a1712`), not `#000`. Both carry the same brown undertone, so the page reads as printed matter.
- A **fixed SVG noise grain** (3.5% opacity, `multiply`) sits over everything. You barely see it, but without it the cream looks like a flat CSS colour. In dark mode it switches to `screen` at 5%.
- Dark mode is **not an inversion**. It is the same paper at night: warm near-black ground (`#14110d`), bone text (`#f1ece1`), a slightly *lighter* clay accent (`#d6794f`) so it keeps its contrast.
- **Photography never changes with the theme**, so anything laid over photos (scrim, captions) uses tokens that deliberately do **not** invert (`--scrim`, `--on-scrim`). This rule came from a real bug: in an early dark mode the showcase caption turned black on a milky wash.

**Transfer:** derive a ground/ink pair with a shared undertone from the new brand, plus exactly one accent. Keep the no-invert scrim tokens.

### 2.2 One accent, used as a thread, not a fill
The accent appears in small, repeated places: section index numbers `(02)`, the first word of a meta row, the italic last line of the hero headline, arrows, focus rings, text selection, hover states, the stat suffix (`+`). It is used as a **full fill only once per page**: the CTA band near the end.

Because it is rare, every appearance reads as a cue: look here, this is interactive, this is the important word.

**Transfer:** one accent colour. If the new brand has two colours, the second becomes ink or band, not a second accent.

### 2.3 Two typographic voices
- **Voice 1, the author:** a grotesk sans (Hanken Grotesk) used for headlines *and* body. Hierarchy comes from **size, weight 500 and negative tracking** (−0.035em on display, −0.03em on section titles), not a second display face. Large headlines in medium weight with tight tracking look confident without shouting.
- **Voice 2, the annotation:** a monospace (IBM Plex Mono) at 12px, uppercase, widely tracked (0.12–0.2em). It is used for everything that *labels* rather than *says*: eyebrows, project numbers, typology · location lines, buttons, nav, chips, form labels, counters, coordinates, the live clock.

Their interplay is the "engineering signature". The technical character lives **in the typography and the grid, never in decoration**. The owner explicitly forbade CAD drawings, floor plans or technical graphics laid over project photos.

**Transfer:** pick one humanist or neo-grotesk sans (any licence-clean family with 400/500 and italics) and one monospace. Keep the role split exactly. In Arabic both voices collapse into one Arabic family with no uppercase, no tracking and no italics (see `RESPONSIVE_RTL.md`).

### 2.4 The grid is visible
- A 12-column grid with **asymmetric splits and an empty column between blocks** (7 + gap + 4, 8 + gap + 3, 4 sticky + gap + 7). Text never sits in a 6/6 split.
- **Hairline rules** (1px, `--hairline`) do the work boxes would do elsewhere: under eyebrows, between list rows, around fact grids, under the header, between filter rows.
- Card grids use the **`gap-px` on a hairline background** technique: a container with `bg-hairline gap-px border`, each cell `bg-bg`. The result is a ruled table with no visible box or shadow.
- **Sharp corners everywhere.** `rounded-full` is reserved for things that are literally pills: filter chips, the theme/language toggles and map pins.

### 2.5 Editorial numbering and metadata
- Home sections carry a **parenthesised index**: `(01) About`, `(02) Services` … `(11) Contact`.
- Projects carry a **catalogue number** (`no`, e.g. `01`) shown in accent before the title, and a mono meta line `Typology · Location`.
- The hero has a **meta rail**: office cities with their geographic coordinates (`24°41'N · 46°35'E`) and the disciplines; the header has a **live local clock**.

These small touches make the site feel *authored*: they suggest an archive and a real place. The 2026-10-04 design critique also flagged a risk: numbering **every** section turns from signature into template residue. Use the index where sections are a real sequence; don't force it on every block, and keep the sequence free of gaps.

### 2.6 Photography is the loudest element, and motion serves it
- Images are full-bleed within the container, sharp-cornered and large (16:9 covers, 4:3 cards, 4:5 portraits), with no frames or captions over the photo except in the showcase.
- **Grayscale is a state, not a style.** Inactive showcase panels and team portraits are grayscale; the focused one regains colour. Colour becomes the reward for attention.
- Motion is **slow, eased and restrained**: one easing curve (`cubic-bezier(0.16,1,0.3,1)`), 700–1000ms for spatial moves, 300ms for small UI feedback. Things settle into place like paper sliding on a table; nothing bounces, spins or flashes.
- The signature interaction, the **Project Showcase** (`PROJECT_SHOWCASE.md`), is the one place motion is generous. Everywhere else motion is under 30px of travel.

---

## 3. Composition: how a page is built

1. **Page header**: eyebrow row (accent label + hairline rule + optional counter) → `t-display` H1 (one or three lines) → lead paragraph in muted, `max-w-xl`. Bottom hairline.
2. **Alternating section tones**: bg → surface → bg → band → surface → bg …. A tone change or a hairline marks every section boundary. Vertical rhythm is fixed: `py-20 sm:py-28`.
3. **Each section opens the same way**: an eyebrow (index, label, rule), then a title, then content after a 48–64px gap. This repeated opening is what makes 12 sections read as one book.
4. **One inverted moment** (the stats band) in the middle of the home page and **one accent moment** (the CTA band) at the end. Without them, long pages go flat.
5. **Lists over cards.** Services, insights and careers are **full-width ruled rows** (number | big title | description | arrow) that indent 12px and wash with 6% accent on hover. Cards are kept for things that are inherently visual (projects, team).
6. **The page ends with action**: the CTA band, then the contact block, then a calm footer on `surface`.

---

## 4. Principles you must follow (transferable)

| # | Principle | Concrete rule |
|---|---|---|
| P1 | Paper & ink tonality | Ground and ink share an undertone; ink ≠ #000; ground ≠ #fff; subtle grain overlay. |
| P2 | Single accent | One accent hue; full fill at most once per page. |
| P3 | Two voices | Sans for statements, mono-uppercase for annotations; never a third family (Arabic aside). |
| P4 | Visible grid | 12 columns, asymmetric splits with an empty column, hairline rules instead of boxes, sharp corners. |
| P5 | Fixed rhythm | Container 1200px, gutters 20/32px, sections 80/112px, the same section opening every time. |
| P6 | Content-first imagery | Real photography only, large and sharp-cornered; grayscale→colour as an attention state; no decorative illustration over photos. |
| P7 | Restrained motion | One easing curve, ≤28px travel for reveals, 700–1000ms spatial, 300ms feedback, full reduced-motion support. |
| P8 | Bilingual parity | Arabic is a first-class edition at its own URL with its own typography rules, not a translation layer. |
| P9 | Truthful content | No invented facts, numbers, clients, awards or testimonials. Empty states instead of sample data. |
| P10 | Performance is design | First image prerendered and high-priority, responsive `srcset`, nothing hidden at hydration. |

## 5. Reusable interaction patterns (adapt to the new content)

- **Expanding-panels showcase** with grayscale inactive panels, vertical labels, auto-advance and a phone filmstrip (`PROJECT_SHOWCASE.md`). Use it for whatever the new company's *signature work* is: projects, products, venues, case studies. Keep it unless the user rejects it.
- **Ruled list rows with indent + accent wash** for services, articles, careers.
- **Clip-wipe headline reveal** (`reveal-line`) and **rise reveal** (`reveal`) on scroll; CSS-only on-load entrance for the hero.
- **Count-up statistics** on an inverted band. Only with numbers the company has verified.
- **Two-level filter** (primary chips + quieter secondary mono chips) with disabled-when-empty chips and a live `n / total` counter.
- **Sticky left heading + scrolling numbered list** (Why Us).
- **Logo marquee** with grayscale→colour tiles, alternating direction, edge fades, pause on hover.
- **Gallery lightbox** with counter, keyboard navigation and a background-image stage.
- **Stylised location board** (grid-paper map with accent pins) instead of an embedded map iframe.
- **Live local clock** in the header as a place signature (adapt the city or drop it).

## 6. MSP-specific identity you must replace

| MSP element | Replace with |
|---|---|
| Name "MSP", logo `msp-logo-144.png`, favicon, OG image | New company's verified name, logo, favicon, a real 1200×630 share image |
| Palette values (cream `#f6f4ee`, clay `#b85c38`, …) | New palette in the same roles, meeting the contrast rules in `DESIGN_TOKENS.json` |
| Hanken Grotesk / IBM Plex Mono / Frutiger LT Arabic | New licence-clean families in the same roles (Frutiger is licensed to MSP: never reuse) |
| Headline "Architecture / beyond / buildings." and strap "Architecture Beyond Buildings" | The new company's own three-beat line, approved by the user |
| Riyadh + Cairo offices, coordinates, Riyadh clock (Asia/Riyadh) | The new company's real locations and time zone (or remove) |
| Disciplines (design, engineering, planning, PM, supervision), taxonomy (design fields, sectors) | The new company's real service and classification model |
| All project photography, project names, team portraits, client logos, copy | The new company's own licensed assets and approved copy |
| "Est. 2010", contact numbers, addresses | Verified facts from the user, or left out |

## 7. What changed between plan and shipped site (don't revive these)

| Original spec (2026-05-20) | Shipped (f742af7) | Why it changed |
|---|---|---|
| Dark theme default | Light paper default; dark follows `prefers-color-scheme` or the toggle | Paper tonality became the identity |
| Fraunces serif display face | Hanken Grotesk display, same family as body | Cleaner, more architectural; one voice for statements |
| NgRx store | Signals + small services, no global store | Content is read-mostly; NgRx was overhead |
| `@ngx-translate` JSON dictionaries | Inline `{ en, ar }` records + `pick()` | Copy stays next to its markup; compile-time safe |
| `/en/...` and `/ar/...` with redirect from `/` | English at `/`, Arabic at `/ar`, **no automatic redirect** | Owner decision 2026-10-06 |
| Mock API interceptor | Real NestJS API; empty states, never sample data | Sample projects were shown as real work: a trust problem |
| Testimonials carousel with dots | One lead quote + supporting quotes grid; section hidden when empty | Simpler, more editorial |
| Statistics folded into About | Dedicated inverted stats band | Needed a mid-page tonal break |
| Angular Animations API | CSS transitions/keyframes + small directives | Smaller bundle, SSR-safe, reduced-motion in one place |
| Jest | Vitest via `@angular/build:unit-test` | Angular 21 default |

## 8. Quality bar

A page is done when:
- It passes the 10 principles above in both themes and both languages.
- It has no rounded cards, drop shadows, gradients on UI, emoji, stock icons or stock photography.
- Every number, claim, client and testimonial on it is verified by the user.
- The showcase and the hero headline render in the prerendered HTML (view source shows them).
- It reads well with images off (the hairlines and mono annotations still structure the page).
