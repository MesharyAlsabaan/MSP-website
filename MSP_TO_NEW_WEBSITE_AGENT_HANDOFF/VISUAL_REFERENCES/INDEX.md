# Visual References

Screenshots of the **live MSP site** (`https://www.msp.sa`, production build f742af7), captured 2026-11-15 with Playwright Chromium (read-only browsing). Mobile captures use a 2× device scale factor; all files are JPEG (quality 72), down-sampled to ≤ 1440px wide. Full-page captures were taken after scrolling the page so lazy images loaded.

**How to use these:** they show composition, rhythm, tone and states. The **specifications are the source of truth** for values (`DESIGN_TOKENS.json`, `COMPONENT_SPECIFICATIONS.md`). Everything branded in them (logo, copy, photography, Riyadh/Cairo details) is MSP identity and must **not** be reproduced. MSP's project imagery is shown for reference only and must not be reused.

**Capture notes**
- Unless the state says otherwise, captures use `prefers-reduced-motion: reduce`, so scroll-reveals are visible and the showcase does not auto-advance. Showcase state captures use normal motion.
- Hero entrance animation frames were attempted but discarded: the prerendered page painted and finished its 0.9s entrance before the first frame could be grabbed. The entrance is specified numerically in `MOTION_SYSTEM.md §2.2`.
- Testimonials are absent on the live site because none are published; the section correctly hides itself.
- `showcase_en_light_mid-transition.jpg` shows a real polish issue (an outgoing caption wrapping inside the shrinking panel). See `PROJECT_SHOWCASE.md §7`.
- The header clock reads "RIYADH20:15:50" without a space: a small live defect, documented in `COMPONENT_SPECIFICATIONS.md §2.1`.
- The light-theme muted and accent text visible in these images fails WCAG AA at small sizes. Don't match it by eye; use the contrast rules.

`reference-build/`: screenshots of `IMPLEMENTATION_EXAMPLES/showcase-vanilla/index.html` (generated placeholder images), at 1440×800 (desktop, RTL, dark) and 390×844 (mobile).

`capture-log.json`: the raw capture log (page, language, theme, viewport, state per file).

## Home page

| File | Page | Lang | Theme | Viewport (CSS px) | State |
|---|---|---|---|---|---|
| `msp-live/home_en_light_desktop_viewport.jpg` | `/` | en | light | 1440×900 | first viewport (reduced motion: reveals visible, showcase auto-advance off) |
| `msp-live/home_en_light_desktop_full.jpg` | `/` | en | light | 1440×900 | full page |
| `msp-live/home_ar_light_desktop_viewport.jpg` | `/ar` | ar | light | 1440×900 | first viewport (reduced motion: reveals visible, showcase auto-advance off) |
| `msp-live/home_ar_light_desktop_full.jpg` | `/ar` | ar | light | 1440×900 | full page |
| `msp-live/home_en_dark_desktop_viewport.jpg` | `/` | en | dark | 1440×900 | first viewport (reduced motion: reveals visible, showcase auto-advance off) |
| `msp-live/home_en_dark_desktop_full.jpg` | `/` | en | dark | 1440×900 | full page |
| `msp-live/home_ar_dark_desktop_viewport.jpg` | `/ar` | ar | dark | 1440×900 | first viewport (reduced motion: reveals visible, showcase auto-advance off) |
| `msp-live/home_ar_dark_desktop_full.jpg` | `/ar` | ar | dark | 1440×900 | full page |
| `msp-live/home_en_light_mobile_viewport.jpg` | `/` | en | light | 390×844 | first viewport (reduced motion: reveals visible, showcase auto-advance off) |
| `msp-live/home_en_light_mobile_full.jpg` | `/` | en | light | 390×844 | full page |
| `msp-live/home_ar_dark_mobile_viewport.jpg` | `/ar` | ar | dark | 390×844 | first viewport (reduced motion: reveals visible, showcase auto-advance off) |
| `msp-live/home_ar_dark_mobile_full.jpg` | `/ar` | ar | dark | 390×844 | full page |
| `msp-live/home_en_light_tablet_viewport.jpg` | `/` | en | light | 834×1112 | first viewport (reduced motion: reveals visible, showcase auto-advance off) |
| `msp-live/home_en_light_tablet_full.jpg` | `/` | en | light | 834×1112 | full page |

## Project Showcase states

| File | Page | Lang | Theme | Viewport (CSS px) | State |
|---|---|---|---|---|---|
| `msp-live/showcase_en_light_active-1-of-4.jpg` | `/` | en | light | 1440×900 | panel 1 hovered/active (flex-grow 6, colour, scale 1.05, caption shown); others collapsed grayscale with vertical labels; auto-advance paused while pointer is inside |
| `msp-live/showcase_en_light_active-2-of-4.jpg` | `/` | en | light | 1440×900 | panel 2 hovered/active (flex-grow 6, colour, scale 1.05, caption shown); others collapsed grayscale with vertical labels; auto-advance paused while pointer is inside |
| `msp-live/showcase_en_light_active-3-of-4.jpg` | `/` | en | light | 1440×900 | panel 3 hovered/active (flex-grow 6, colour, scale 1.05, caption shown); others collapsed grayscale with vertical labels; auto-advance paused while pointer is inside |
| `msp-live/showcase_en_light_active-4-of-4.jpg` | `/` | en | light | 1440×900 | panel 4 hovered/active (flex-grow 6, colour, scale 1.05, caption shown); others collapsed grayscale with vertical labels; auto-advance paused while pointer is inside |
| `msp-live/showcase_en_light_mid-transition.jpg` | `/` | en | light | 1440×900 | ~280 ms into the 700 ms flex-grow transition from panel 1 to panel 4 |
| `msp-live/showcase_en_light_keyboard-focus-2.jpg` | `/` | en | light | 1440×900 | panel 2 activated by keyboard focus (Tab) |
| `msp-live/showcase_ar_light_active-1-of-4.jpg` | `/ar` | ar | light | 1440×900 | panel 1 hovered/active (flex-grow 6, colour, scale 1.05, caption shown); others collapsed grayscale with vertical labels; auto-advance paused while pointer is inside |
| `msp-live/showcase_en_dark_active-1-of-4.jpg` | `/` | en | dark | 1440×900 | panel 1 hovered/active (flex-grow 6, colour, scale 1.05, caption shown); others collapsed grayscale with vertical labels; auto-advance paused while pointer is inside |
| `msp-live/showcase_en_light_mobile-filmstrip.jpg` | `/` | en | light | 390×844 | phone filmstrip (snap-x, 82% cards, next card peeking) |
| `msp-live/showcase_en_light_mobile-filmstrip-swiped.jpg` | `/` | en | light | 390×844 | filmstrip after one swipe |
| `msp-live/showcase_ar_dark_mobile-filmstrip.jpg` | `/ar` | ar | dark | 390×844 | phone filmstrip (snap-x, 82% cards, next card peeking) |
| `msp-live/showcase_ar_dark_mobile-filmstrip-swiped.jpg` | `/ar` | ar | dark | 390×844 | filmstrip after one swipe |

## Hover and interaction states

| File | Page | Lang | Theme | Viewport (CSS px) | State |
|---|---|---|---|---|---|
| `msp-live/home_en_light_desktop_services-row-hover.jpg` | `/` | en | light | 1440×900 | first service row hovered (accent wash, inline-start padding, arrow nudge) |

## Projects, sector, project detail, lightbox

| File | Page | Lang | Theme | Viewport (CSS px) | State |
|---|---|---|---|---|---|
| `msp-live/projects_en_light_desktop_full.jpg` | `/projects` | en | light | 1440×900 | full page |
| `msp-live/projects_ar_dark_desktop_full.jpg` | `/ar/projects` | ar | dark | 1440×900 | full page |
| `msp-live/projects_en_light_desktop_filter-active.jpg` | `/projects` | en | light | 1440×900 | design-field filter chip selected (ink pill), counter updated |
| `msp-live/project-detail_en_light_desktop_viewport.jpg` | `/projects/private-residential-villa-wood-accents` | en | light | 1440×900 | first viewport |
| `msp-live/project-detail_en_light_desktop_full.jpg` | `/projects/private-residential-villa-wood-accents` | en | light | 1440×900 | full page |
| `msp-live/lightbox_en_light_desktop_open.jpg` | `/projects/private-residential-villa-wood-accents` | en | light | 1440×900 | gallery lightbox open (scrim 95%, counter, close, prev/next) |
| `msp-live/lightbox_en_light_desktop_next.jpg` | `/projects/private-residential-villa-wood-accents` | en | light | 1440×900 | lightbox after ArrowRight |
| `msp-live/sector_en_light_desktop_full.jpg` | `/projects/sector/residential` | en | light | 1440×900 | full page |
| `msp-live/project-detail_ar_dark_desktop_full.jpg` | `/ar/projects/private-residential-villa-wood-accents` | ar | dark | 1440×900 | full page |
| `msp-live/projects_en_light_mobile_full.jpg` | `/projects` | en | light | 390×844 | full page |
| `msp-live/project-detail_en_light_mobile_full.jpg` | `/projects/private-residential-villa-wood-accents` | en | light | 390×844 | full page |
| `msp-live/projects_ar_light_mobile_full.jpg` | `/ar/projects` | ar | light | 390×844 | full page |
| `msp-live/project-detail_ar_light_mobile_full.jpg` | `/ar/projects/private-residential-villa-wood-accents` | ar | light | 390×844 | full page |

## Other pages

| File | Page | Lang | Theme | Viewport (CSS px) | State |
|---|---|---|---|---|---|
| `msp-live/about_en_light_desktop_full.jpg` | `/about` | en | light | 1440×900 | full page |
| `msp-live/services_en_light_desktop_full.jpg` | `/services` | en | light | 1440×900 | full page |
| `msp-live/team_en_light_desktop_full.jpg` | `/team` | en | light | 1440×900 | full page |
| `msp-live/blog_en_light_desktop_full.jpg` | `/blog` | en | light | 1440×900 | full page |
| `msp-live/faq_en_light_desktop_full.jpg` | `/faq` | en | light | 1440×900 | full page |
| `msp-live/contact_en_light_desktop_full.jpg` | `/contact` | en | light | 1440×900 | full page |
| `msp-live/careers_en_light_desktop_full.jpg` | `/careers` | en | light | 1440×900 | full page |
| `msp-live/privacy_en_light_desktop_full.jpg` | `/privacy` | en | light | 1440×900 | full page |
| `msp-live/404-check-not-a-page_en_light_desktop_full.jpg` | `/404-check-not-a-page` | en | light | 1440×900 | full page |
| `msp-live/about_ar_dark_desktop_full.jpg` | `/ar/about` | ar | dark | 1440×900 | full page |
| `msp-live/services_ar_dark_desktop_full.jpg` | `/ar/services` | ar | dark | 1440×900 | full page |
| `msp-live/team_ar_dark_desktop_full.jpg` | `/ar/team` | ar | dark | 1440×900 | full page |
| `msp-live/blog_ar_dark_desktop_full.jpg` | `/ar/blog` | ar | dark | 1440×900 | full page |
| `msp-live/faq_ar_dark_desktop_full.jpg` | `/ar/faq` | ar | dark | 1440×900 | full page |
| `msp-live/contact_ar_dark_desktop_full.jpg` | `/ar/contact` | ar | dark | 1440×900 | full page |
| `msp-live/service-detail_en_light_desktop_full.jpg` | `/services/architectural-design` | en | light | 1440×900 | full page |
| `msp-live/contact_en_light_mobile_full.jpg` | `/contact` | en | light | 390×844 | full page |
| `msp-live/contact_ar_light_mobile_full.jpg` | `/ar/contact` | ar | light | 390×844 | full page |

## Mobile navigation

| File | Page | Lang | Theme | Viewport (CSS px) | State |
|---|---|---|---|---|---|
| `msp-live/menu_en_light_mobile_open.jpg` | `/` | en | light | 390×844 | mobile navigation open |
| `msp-live/menu_ar_light_mobile_open.jpg` | `/ar/` | ar | light | 390×844 | mobile navigation open |

## Reference build (no MSP assets)

| File | State |
|---|---|
| `reference-build/showcase-vanilla_desktop.jpg` | EN light, panel 1 active |
| `reference-build/showcase-vanilla_rtl.jpg` | AR/RTL, panel 3 active after hover, labels top-to-bottom, mirrored arrow |
| `reference-build/showcase-vanilla_dark.jpg` | Dark theme (scrim and caption unchanged) |
| `reference-build/showcase-vanilla_mobile.jpg` | 390px filmstrip with `01 / 04` position counter |
