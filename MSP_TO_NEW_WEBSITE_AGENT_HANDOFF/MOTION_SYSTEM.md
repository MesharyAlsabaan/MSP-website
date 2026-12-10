# Motion System

MSP's motion is **restrained, slow-settling and SSR-safe**. It is built from CSS transitions and keyframes plus three small directives (`ScrollReveal`, `CountUp`, `Parallax`) and the showcase's own interval; it uses no animation library. All values below are from `FrontEnd/src/styles.scss` and the component templates (commit f742af7). Machine-readable values are in `DESIGN_TOKENS.json → motion`.

## 1. Principles

1. **One easing curve for anything spatial:** `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out). Fast start, long soft landing, like paper settling. Use it for reveals, the showcase, image zooms and list-row indents.
2. **Small distances.** Reveals travel 24–28px. Hover nudges are 4–8px. Image zooms are 1.03–1.05. Nothing flies in from off-screen.
3. **Slow for space, quick for feedback.** 700–1000ms for layout and imagery; 300ms for buttons and arrows; 150ms (Tailwind default) for colour changes.
4. **Content is never hidden by the server.** The server HTML is always the final visible state; the browser adds hidden-then-reveal classes only after hydration, and never to above-the-fold primary text (LCP).
5. **Reduced motion is a first-class mode**, not an afterthought: one global media query neutralises everything and forces revealed content visible.
6. **No motion for decoration alone.** Every animation either guides attention (reveal, showcase), confirms an action (hover, press) or shows a state change (menu, accordion).

## 2. Catalogue

### 2.1 Scroll reveal (`appScrollReveal`, `shared/directives/scroll-reveal.directive.ts`)
| Variant | Start state | End state | Duration / ease | Used on |
|---|---|---|---|---|
| `rise` (default) → `.reveal` | `opacity:0; transform: translateY(28px)` | `opacity:1; transform:none` | 0.9s editorial | paragraphs, list rows, cards, figures |
| `line` → `.reveal-line` | `clip-path: inset(0 0 100% 0)` | `clip-path: inset(0 0 -10% 0)` | 1s editorial | section H2s, image frames (wipes up from the baseline) |

- **Trigger:** `getBoundingClientRect().top < innerHeight × 0.9 && bottom > 0`, checked on a rAF-throttled `scroll`/`resize` listener and once on load. **Not IntersectionObserver:** the `line` variant clips itself to zero height, so an observer would never fire. Listeners are removed after the reveal (one-shot).
- **Stagger:** `[revealDelay]` sets `transition-delay`. Conventions: intro paragraph after a heading = 120ms; second paragraph = 100ms; grid items = `index × 70 | 80 | 90` ms.
- **Server:** the directive does nothing on the server, so the HTML has no `.reveal` class and is fully visible.

### 2.2 On-load entrance for above-the-fold content (`revealOnLoad`, `revealVisible`)
Pure CSS keyframes that play from the first paint of the prerendered HTML. Nothing is re-hidden at hydration.

| Class | Keyframes | Duration | Delay |
|---|---|---|---|
| `.reveal-load` | `reveal-rise`: opacity 0→1, translateY 28px→0 | 0.9s editorial, `both` | `var(--reveal-delay)` |
| `.reveal-load--line` | `reveal-wipe`: clip-path inset(0 0 100% 0) → inset(0 0 -10% 0) | 1s | same |
| `.reveal-load--visible` | `reveal-settle`: translateY 24px→0 **only** (no opacity, no clip) | 0.9s | same |

Hero sequence (EN and AR): H1 line 1 at 0ms, line 2 at 100ms, line 3 (italic accent) at 200ms (all `--visible`, so they count for LCP immediately), intro paragraph at 380ms (`--visible`), CTA buttons at 480ms (normal rise).

> The `revealVisible` flag exists because of a measured problem: the original clip-wipe hid the LCP headline until the animation finished, which delayed LCP (MSP audit item A1). **Never fade or clip the LCP element.**

### 2.3 Project Showcase
See `PROJECT_SHOWCASE.md §2–3`. Summary: flex-grow 1→6 over 700ms editorial; image grayscale↔colour and scale 1→1.05 over 700ms; collapsed label opacity 300ms; caption opacity + translateY(12px) 500ms; arrow nudge 300ms; auto-advance every 4000ms, paused on hover, off under reduced motion.

### 2.4 Hover and press micro-interactions
| Element | Effect | Timing |
|---|---|---|
| Primary button | `bg-ink → bg-accent`, text `bg → accent-ink` | `transition-all 300ms` |
| Outline button | transparent → `bg-ink`, text `ink → bg` | 300ms |
| Text link + arrow | arrow `translateX(4px)` (RTL −4px), text → accent where specified | 300ms |
| CTA band link | underline `accent-ink/40 → 100%`; arrow `translateX(6px)` | 150ms / 300ms |
| Next-project link | title → accent; big arrow `translateX(8px)` | 150ms / 300ms |
| Ruled list row (services, insights, careers) | `padding-inline-start 0 → 12px`; accent wash `width 0 → 100%` at 6% opacity; title → accent; arrow `translateX(6px)` | 500ms (padding/wash), 150ms colour |
| Project / featured card image | `scale(1.05)` | 900ms editorial |
| Gallery image | `scale(1.03)` + scrim tint 0 → 15% | 700ms / 300ms |
| Team portrait | grayscale → colour, `scale(1.04)` (home) | 700ms |
| Service row image | `scale(1.04)` | 1.2s editorial |
| Client logo tile | grayscale(1) opacity .8 → colour opacity 1 | 400ms ease |
| Map pin | dot `scale(1.25)` | 300ms |
| Filter chip | border/background colour | 150ms |
| Nav link | `muted → ink` | 150ms |
| Theme / language toggle | background → surface | 150ms |

### 2.5 State transitions
| Element | Effect |
|---|---|
| Theme switch | `body { transition: background-color .4s ease, color .4s ease }`: a calm cross-fade, not a flash |
| Mobile menu button | three 1px lines; top `translateY(7px) rotate(45deg)`, middle `opacity 0`, bottom `translateY(-7px) rotate(-45deg)` (default 150ms) |
| Mobile menu panel | appears with no animation (`@if`), absolutely positioned under the 80px header |
| FAQ `<details>` | the `+` glyph rotates 45° to `×` over 300ms (`group-open:rotate-45`); the answer appears natively |
| Lightbox | appears instantly on `scrim/95` with a 4px backdrop blur; page scroll locked |
| Skeletons | `animate-pulse` on `hairline/40–60` blocks shaped like the final content |

### 2.6 Ambient motion
| Element | Spec |
|---|---|
| Partner marquee | `@keyframes marquee-scroll { from {translateX(0)} to {translateX(-50%)} }`, linear, infinite. The list is duplicated (second half `aria-hidden`); duration is set per row as `rowLength × 3s` (CSS default 38s); odd rows run in reverse; `animation-play-state: paused` on hover; edge fades are 96px gradients from `bg`; the row is forced `dir="ltr"` |
| Count-up stats (`appCountUp`) | 0 → value over 1600ms, `easeOutExpo` (`1 − 2^(−10p)`), starts when 25% visible (IntersectionObserver) or immediately if already on screen; server/reduced-motion render the final number. Only the `<span data-count>` child is written, so the suffix (`+`) stays |
| Parallax (`appParallax`) | `translate3d(0, −distanceFromViewportCentre × speed, 0)`, rAF-throttled passive scroll listener outside Angular's zone. Default speed 0.12; on project covers speed 0.05 with the image box at 112% height and −6% top margin so edges never show |
| Live clock | text updates every 1000ms (outside the zone); placeholder `··:··:··` during SSR to avoid a hydration mismatch |
| Paper grain | static: no motion |

## 3. Reduced motion (global)

```scss
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after {
    animation-duration: .01ms !important; animation-iteration-count: 1 !important;
    transition-duration: .01ms !important; scroll-behavior: auto !important;
  }
  .reveal-load { animation: none !important; }
  .reveal, .reveal-line { opacity: 1 !important; transform: none !important; clip-path: none !important; }
}
```
Plus in JavaScript: showcase auto-advance off, parallax not attached, count-up shows the final value. The marquee stops (iteration count 1).

## 4. Performance rules

- Animate only `transform`, `opacity`, `clip-path`, `filter` and `flex-grow` (the showcase, only 4 elements). Never animate `width`, `height`, `top` or `left` on lists.
- `will-change` only on elements that will move (`.reveal`, parallax targets).
- Every timer or scroll handler runs **outside the framework's change detection** and writes a signal or a style directly.
- No animation library. MSP ships zero JS animation dependencies.

## 5. Acceptance criteria

| ID | Check |
|---|---|
| MO-01 | With JS disabled, every page shows all content (server HTML has no hidden state) |
| MO-02 | The hero H1 is painted at first paint (Lighthouse LCP element is not delayed by opacity or clip) |
| MO-03 | Scrolling a long page reveals sections once; scrolling back up does not re-hide them |
| MO-04 | `prefers-reduced-motion: reduce`: no movement anywhere, nothing hidden, no auto-advance, stats show final numbers |
| MO-05 | No layout shift from reveals (CLS < 0.05): reveals use transform/clip only |
| MO-06 | Theme toggle cross-fades in ~400ms without a white or black flash, and the stored theme applies before first paint (inline head script) |
| MO-07 | Hover effects mirror in RTL (arrows move left in Arabic) |
| MO-08 | Performance trace: no long tasks caused by scroll handlers; zone-less intervals |
