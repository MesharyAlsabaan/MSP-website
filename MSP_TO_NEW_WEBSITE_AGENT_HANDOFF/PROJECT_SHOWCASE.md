# Project Showcase: the signature interaction

> **Status in MSP:** shipped, in production, treated by the owner as **core visual identity**. The rule on MSP: "enhance only, never replace without approval."
> **Rule for the new site:** reproduce this interaction for the new company's signature work. **Do not substitute a carousel, slider, Swiper, masonry grid or fade gallery.** If you believe a different concept is stronger, you may *propose* it with a working demo, but you build the accordion first and change it only with explicit user approval.

Source: `FrontEnd/src/app/pages/home/sections/hero/project-showcase.ts` (262 lines) mounted at the bottom of `hero.ts`. A sanitized, framework-neutral reference build is in `IMPLEMENTATION_EXAMPLES/showcase-vanilla/` (open `index.html` directly) and the Angular version is in `IMPLEMENTATION_EXAMPLES/angular/sections/project-showcase.ts`.

Screenshots: `VISUAL_REFERENCES/msp-live/showcase_*.jpg` (see `VISUAL_REFERENCES/INDEX.md`).

---

## 1. What it is

A row of **vertical photographic strips** directly under the hero headline. One strip is **expanded** (about two-thirds of the row) in full colour, slightly zoomed, with a caption. The others are **collapsed** to narrow grayscale strips showing a **vertical mono label** (`01  Project Title`). Hovering or focusing a strip expands it; the row also **advances on its own every 4 seconds** until the pointer enters. Clicking any strip opens that project.

Below 640px it becomes a **horizontal swipe filmstrip** of 4:3 cards.

Why it works:
- It puts **real work above the fold** without a slider's "wait for slide 3" problem: all projects are visible at once, one is featured.
- **Grayscale → colour** gives attention a reward and keeps four photos from competing.
- The **vertical labels** read as spines on a bookshelf (the monograph idea again).
- **Slow flex-grow easing** (700ms expo-out) makes it feel physical rather than digital.

---

## 2. Anatomy (desktop ≥ 640px)

```
┌──────────── container max-w-[1200px] px-5 sm:px-8 pb-16 ─────────────────────────┐
│ ┌──────┐ ┌──────────────────────────────────────────┐ ┌──────┐ ┌──────┐            │
│ │  0   │ │                                          │ │  0   │ │  0   │            │
│ │  1   │ │      ACTIVE PANEL (flex-grow: 6)         │ │  3   │ │  4   │  h=460px   │
│ │      │ │      colour, image scale(1.05)           │ │      │ │      │  lg: 540px │
│ │  T   │ │                                          │ │  T   │ │  T   │            │
│ │  i   │ │  02 · TYPOLOGY · LOCATION   (mono/70)    │ │  i   │ │  i   │            │
│ │  t   │ │  Project Title  (display 2xl/3xl)        │ │  t   │ │  t   │            │
│ │  l   │ │  VIEW PROJECT →                          │ │  l   │ │  l   │            │
│ └──────┘ └──────────────────────────────────────────┘ └──────┘ └──────┘            │
│  grow 1    gap 6px (gap-1.5)                              grow 1   min-w 56px       │
└───────────────────────────────────────────────────────────────────────────────────┘
```

| Element | Exact implementation |
|---|---|
| Row | `div.hidden.sm:flex` · `h-[460px] lg:h-[540px]` · `gap-1.5` (6px) · `(mouseenter)=pause()` `(mouseleave)=resume()` |
| Panel | `<a>` (router link to `/projects/:slug`, localized) · `group relative block min-w-[56px] overflow-hidden` · `transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]` · inline `flex-grow: active ? 6 : 1` · `(mouseenter)` and `(focus)` → `setActive(i)` · `aria-label = project title` |
| Image | `absolute inset-0 h-full w-full object-cover` · `transition-all duration-700` same easing · inactive: `grayscale` · active: `scale-105` · `width=1600 height=1000` · first panel: `fetchpriority=high`, others `loading=lazy` |
| Scrim | `absolute inset-0 bg-gradient-to-t from-scrim/85 via-scrim/15 to-transparent` (always on, all panels) |
| Collapsed label | Wrapper `absolute inset-0 flex items-center justify-center transition-opacity duration-300` · `opacity-0` when active, `opacity-100` when not · `aria-hidden=true`. Text: `whitespace-nowrap font-mono text-xs uppercase tracking-[0.15em] text-on-scrim/90 [writing-mode:vertical-rl] rotate-180` → reads **bottom-to-top**. Content: `<span class=text-accent>{no}</span>&nbsp; {title}` |
| Active caption | `absolute inset-x-0 bottom-0 p-6 lg:p-8 transition-all duration-500` · inactive: `opacity-0 translate-y-3` (12px down). Meta line: `font-mono text-xs uppercase tracking-[0.15em] text-on-scrim/70` → `{no in accent} · {typology} · {location}`. Title: `mt-2 font-display text-2xl lg:text-3xl font-medium text-on-scrim` (an `h3`). Link cue: `mt-3 inline-flex gap-2 font-mono text-xs uppercase tracking-[0.12em] text-on-scrim` "View project" + arrow `.dir-flip text-accent` with `group-hover:translate-x-1 rtl:group-hover:-translate-x-1`, 300ms |

### Resulting geometry (verified by arithmetic, 1440px viewport)
Container content width = 1200 − 2×32 = **1136px**. With 4 panels and 3 × 6px gaps, 1118px is shared by flex-grow 6:1:1:1 (children are absolutely positioned, so the flex basis is effectively 0):
- active ≈ **745px** wide, each collapsed ≈ **124px**
- with 3 projects: active ≈ 840px, collapsed ≈ 140px; with 2: ≈ 960 / 160px
- `min-w-[56px]` only matters at narrow tablet widths

That is why the image `sizes` attribute says `(min-width:1200px) 760px`.

## 3. Behaviour and state machine

```
state: active ∈ [0, n-1] (signal, starts 0), intervalId | undefined, autoOk (bool)

on first browser render:
  autoOk = !matchMedia('(prefers-reduced-motion: reduce)').matches
  resume()                       // start auto-advance if allowed
  refetch projects (prerendered list may be stale) and clamp active to the new length

resume(): if autoOk and no interval → setInterval(4000ms, active = (active+1) % max(1,n))
          (runs OUTSIDE the framework's change detection; only writes the signal)
pause():  clearInterval

row mouseenter → pause()        row mouseleave → resume()
panel mouseenter → active = i   panel focus → active = i
click / Enter on panel → navigate to project
component destroy → pause()
```

| Situation | Behaviour (as shipped) |
|---|---|
| Page loads | Panel 1 expanded, auto-advance every 4000ms |
| Pointer enters the row | Advance stops; the hovered panel expands |
| Pointer moves across panels | Each hovered panel expands in turn (700ms ease, interrupted smoothly by the next) |
| Pointer leaves the row | The last-hovered panel stays expanded; auto-advance resumes from it |
| Keyboard Tab | Each panel link gets focus and expands; Enter opens the project |
| Reduced motion | No auto-advance; transitions collapse to 0.01ms (state changes instantly) |
| Touch (≥640px, tablets) | A tap is a link activation. **Not verified on real iPad hardware:** iOS may treat the first tap as hover because `mouseenter` changes the layout. Test it (see §8) |
| API slow or failing at prerender | Skeleton (`h-[320px] sm:h-[460px] lg:h-[540px] animate-pulse bg-hairline/40`) |
| API returns zero projects | Bordered empty state, mono text "No published projects yet." **Never sample data**. **MSP bug:** during prerender the component returns early on an empty list and leaves `loading=true`, so the HTML shows the pulsing skeleton until hydration replaces it. Fix (marked in the example): on the server, `null` (failure) keeps the skeleton but `[]` sets `loading=false` |

### Which projects appear
`featured` projects first; if none are marked featured, the newest published projects. **Maximum 4.** Only the fields the showcase renders are kept (`slug, no, title, typology, location, cover, featured`).

## 4. Rendering and performance (non-negotiable)

1. **Prerendered into the HTML.** During the build/prerender (server platform) the component fetches the projects (8s timeout, errors → skeleton), renders the panels, and writes the slim list into hydration state (`TransferState` key `showcase-projects`). The browser hydrates from that state, so it matches the HTML with no flash, then refetches to pick up CMS changes made since the deploy.
2. **First image is the LCP candidate:** `fetchpriority="high"`, no `loading=lazy`, and discoverable by the preload scanner because it is in the HTML.
3. **One download per image:** desktop panels and mobile cards share the same `srcset` + `sizes`, so the browser fetches one variant per project, not two:
   `sizes="(min-width: 1200px) 760px, (min-width: 640px) 64vw, 82vw"`
   `srcset = <base>.640.webp 640w, .1024.webp 1024w, .1600.webp 1600w, .2400.webp 2400w`.
4. **Collapsed panels load the expanded size** so they are sharp the moment they open.
5. The interval writes only a signal outside the framework's zone, so it never re-renders the whole app.
6. Global HTTP transfer cache is **off** (`withNoHttpTransferCache()`) and the showcase carries its own 4-item slim state. Note that on MSP the home page *also* inlines the full slimmed project list requested by the Selected Works section (`FRONTEND_ARCHITECTURE.md §6`); on the new site request `featured=true&pageSize=4` for the showcase.
7. `fetchpriority="high"` sits on the first desktop panel and the first phone card. Only one is displayed per viewport and both use the same URL, so there is one high-priority request.

## 5. Mobile adaptation (< 640px)

```
┌───────────────────────────── 390px ───┐
│ ┌──────────────────────────┐ ┌──────  │   flex snap-x snap-mandatory gap-4
│ │                          │ │        │   overflow-x-auto pb-2, scrollbar hidden
│ │   4:3 image (82% wide)   │ │  next  │   card: w-[82%] shrink-0 snap-start
│ │                          │ │  peek  │
│ └──────────────────────────┘ └──────  │
│ Project Title  (display xl, ink)      │   mt-3
│ TYPOLOGY · LOCATION (mono xs muted)   │   mt-1 tracking-[0.12em]
└───────────────────────────────────────┘
```
- Full colour, no grayscale (there is no hover on phones).
- No auto-advance.
- Caption sits **below** the image on the page ground, not over it.
- The 18% peek of the next card is the only swipe affordance. A clearer indicator was deferred on MSP; on the new site **add a subtle affordance**, e.g. a mono `01 / 04` counter that follows scroll, or progress hairlines. Keep it quiet.
- In RTL the filmstrip scrolls naturally right-to-left (flex follows `dir`).

## 6. RTL

- The row order follows `dir=rtl`: panel 1 sits on the **right**.
- The vertical label uses `writing-mode: vertical-rl` + `rotate-180`. **Observed on the live site** (`VISUAL_REFERENCES/msp-live/showcase_ar_light_active-1-of-4.jpg`): English labels read bottom-to-top with the number at the bottom; Arabic labels read **top-to-bottom with the number at the top**, correctly shaped. Both are accepted on MSP. Uppercase and tracking are neutralised globally for `lang=ar`.
- The arrow carries `.dir-flip` (mirrored with `scaleX(-1)`) and the hover nudge is `rtl:-translate-x-1`.
- Location coordinates and numbers live in `dir="ltr"` spans elsewhere in the hero; inside the caption the `no` is Latin digits.

## 7. Accessibility (shipped + required improvements)

Shipped:
- Each panel is a real `<a href>` with `aria-label` = project title; collapsed decorative labels are `aria-hidden`.
- Focus expands the panel (keyboard parity with hover).
- Reduced motion disables auto-advance.
- `alt` = project title on every image.

**Required improvements for the new site** (gaps found during this handoff review; not in MSP):
1. **WCAG 2.2.2 Pause, Stop, Hide:** auto-advance runs longer than 5 seconds and is paused only by mouse hover. Add: pause on `focusin` within the row, resume on `focusout`; pause when `document.visibilityState === 'hidden'`; and a small visible mono **pause/play** control (e.g. `❚❚ PAUSE` in the hero meta row) with `aria-pressed`.
2. Add a visible `focus-visible` ring on panels (`ring-2 ring-accent ring-inset`).
3. Give the row a label: `role="list"` with an `aria-label` such as "Featured projects", each panel in a `role="listitem"` wrapper, or a `<nav aria-label>`.
4. Make sure the active caption's title is the **accessible name** (it already matches `aria-label`).

**Visual polish fix (observed in `VISUAL_REFERENCES/msp-live/showcase_en_light_mid-transition.jpg`):** while a panel collapses, its caption fades over 500ms but the panel narrows faster, so the long title **wraps into a ghosted column** inside the shrinking strip for a few frames. On the new site, make the outgoing caption fade out quicker than the incoming one fades in (e.g. `opacity 150ms` out, `500ms` in with a 200ms delay) and, **from 1024px only**, give the caption a fixed min-width (`lg:min-w-[28rem]`) so it clips instead of re-wrapping. Below 1024px the active panel can be as narrow as ~370px (at 640px), where a 28rem caption would be cut off, so rely on the quick fade-out there. Both are implemented in `IMPLEMENTATION_EXAMPLES/showcase-vanilla/index.html`.

## 8. Acceptance tests for the showcase

| ID | Test | Pass criteria |
|---|---|---|
| SC-01 | View source of `/` | Panels, titles and first `<img fetchpriority="high">` are present in the HTML |
| SC-02 | Load at 1440×900, wait | Panel 1 expanded (~745px); after 4s panel 2 expands; cycles back to 1 after the last |
| SC-03 | Hover panel 3 | Panel 3 expands over 700ms, regains colour, scales to 1.05; caption fades up 12px over 500ms; its vertical label fades out over 300ms; others grayscale |
| SC-04 | Keep pointer in row 10s | No auto-advance while inside |
| SC-05 | Tab through | Each panel expands on focus; visible focus ring; Enter navigates to the localized project URL |
| SC-06 | Reduced motion on | No auto-advance; state changes are instant; nothing hidden |
| SC-07 | 390×844 | Filmstrip, 82% cards, snap; next card peeks; no horizontal page overflow |
| SC-08 | `/ar` | Panel 1 on the right; labels shaped correctly; arrow mirrored; project links go to `/ar/projects/...` |
| SC-09 | Dark theme | Scrim and caption identical to light (no inversion); grayscale panels still legible |
| SC-10 | Empty CMS | Empty-state text; no sample or placeholder projects |
| SC-11 | API down at build | Skeleton in HTML; browser fetch fills it later |
| SC-12 | Network panel | Each showcase image downloaded once (one width variant), not twice |
| SC-13 | iPad (real device or WebKit touch emulation) | Tap behaviour is acceptable: either navigates on first tap or expands on first tap and navigates on the second. Record which, and get user sign-off |
| SC-14 | Pause control (new) | Visible control stops and restarts auto-advance; focus inside the row also pauses |
| SC-15 | Lighthouse mobile | LCP element is the hero H1 or the first showcase image; LCP < 2.5s on simulated 4G |

## 9. Adapting it to a new company

Keep: the strip count (3–5; **4 is the tested value**), the 6:1 grow ratio, 700ms expo-out, the grayscale/colour state, vertical mono labels, bottom-up scrim, the caption structure (number · category · place / title / "View …" link), auto-advance with pause, prerendering, and the phone filmstrip.

Adapt: the data source (projects, products, venues, collections), the caption meta fields, the label wording ("View project" → "View case study"), the heights if the photography is portrait-heavy (keep the row ≥ 420px on desktop), and the number format.

Never: overlay drawings or graphics on the photos, add arrows/dots navigation, autoplay video in the strips, or show placeholder/sample projects.
