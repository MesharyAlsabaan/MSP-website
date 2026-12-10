# Component Specifications

Every reusable UI unit of the MSP public site, as shipped (f742af7). Class strings are Tailwind 4 utilities against the semantic tokens in `DESIGN_TOKENS.json` (`bg-bg`, `text-ink`, `border-hairline`, …). Source paths are relative to MSP's `FrontEnd/src/app/`. Sanitized code for the key components is in `IMPLEMENTATION_EXAMPLES/`.

**Conventions for every component**
- Angular standalone component, `ChangeDetectionStrategy.OnPush`, signal inputs (`input()`, `model()`), inline template.
- All visible text comes from a `{ en, ar }` record through `i18n.pick()`. No hard-coded single-language strings, including `aria-label`s (MSP's theme toggle is the one exception; fix that on the new site).
- Internal links go through the `loc` pipe.
- Data-driven sections have four states: **loading** (pulse skeleton shaped like the content), **content**, **empty** (mono message, or the whole section hidden when it's optional) and **error** (treated as empty, never a crash).
- Never render bundled sample data as if it were real content.

---

## 1. Foundations

### 1.1 `Container` (`shared/ui/container/container.ts`)
- **Purpose:** standard width and gutters.
- **Markup:** `<div class="mx-auto w-full max-w-[1200px] px-5 sm:px-8"><ng-content/></div>`.
- **Inputs:** none.

### 1.2 `Section` (`shared/ui/section/section.ts`)
- **Purpose:** vertical rhythm and tone alternation.
- **Inputs:** `tone: 'default' | 'surface'` (default `'default'`).
- **Output classes:** `py-20 sm:py-28` + `bg-bg` or `bg-surface`.
- **Rule:** adjacent sections alternate tone or are separated by a hairline.

### 1.3 `SectionHeading` (`shared/ui/section-heading/section-heading.ts`)
- **Inputs:** `index` (string, e.g. `"02"`, optional; `"—"` used on inner pages), `eyebrow` (required), `title` (required), `intro` (optional), `align: 'left' | 'center'`.
- **Structure:**
  ```
  <div class="max-w-3xl">                      (+ mx-auto text-center when centred)
    <div class="flex items-center gap-5 font-mono text-xs uppercase tracking-[0.18em] text-muted">
      <span class="text-accent">(02)</span><span>Eyebrow</span>
      <span class="h-px flex-1 bg-hairline"></span>      (left-aligned only)
    </div>
    <h2 appScrollReveal revealType="line" class="mt-6 t-section font-display font-medium tracking-[-0.03em] text-ink">Title</h2>
    <p appScrollReveal [revealDelay]="120" class="mt-6 max-w-xl text-lg leading-relaxed text-muted">Intro</p>
  </div>
  ```
- **Accessibility:** a real `h2`; the index is decorative text.
- Several home sections inline the same eyebrow markup instead of using the component, sometimes with a custom title. Behaviour is identical.

### 1.4 `Button` (`shared/ui/button/button.ts`)
- **Inputs:** `variant: 'primary' | 'outline' | 'ghost'`, `type: 'button' | 'submit' | 'reset'`, `disabled: boolean`. Content is projected.
- **Base:** `group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.12em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:pointer-events-none`.
- **Variants:**
  - primary: `bg-ink text-bg hover:bg-accent hover:text-accent-ink`
  - outline: `border border-ink/30 text-ink hover:bg-ink hover:text-bg`
  - ghost: `px-0 py-1 text-ink hover:text-accent`
- **States:** rest, hover, focus-visible (2px accent ring, offset 2px), disabled (50%), busy (the label switches to "Sending…" and the button is disabled).
- **Link-styled buttons:** hero CTAs are `<a>` elements with the same classes. Use an anchor for navigation and a button for actions.
- **Shape:** sharp corners, no icons by default.

### 1.5 Text link with arrow (pattern, inline)
`group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-ink` + `<span class="dir-flip text-accent transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">→</span>`. Used for "All projects", "View project", "Meet the full team", back links (`←`, muted → ink).

### 1.6 Eyebrow row (pattern)
`flex items-center gap-5 font-mono text-xs uppercase tracking-[0.18em] text-muted`. Contents: accent label or `(NN)`, a text label, an optional `h-px flex-1 bg-hairline` rule, and an optional right-aligned counter (`<span dir="ltr">7 / 12</span>`).

### 1.7 Fact grid / ruled card grid (pattern)
`grid grid-cols-2 sm:grid-cols-4 gap-px overflow-hidden border border-hairline bg-hairline`; each cell `bg-bg p-6 lg:p-8`. Content: `dt` mono xs accent tracking-[0.15em] + `dd` display xl ink. Also used for vision/mission, values, process steps and service-page lists (2–4 columns).

---

## 2. Global chrome

### 2.1 `Header` (`layouts/main-layout/components/header/header.ts`)
- **Container:** `<header class="sticky top-0 z-50 border-b border-hairline bg-bg/80 backdrop-blur-md">` → `<nav class="flex h-20 items-center justify-between gap-6">`.
- **Brand:** link to `/` (localized), `aria-label` "Company, descriptor". Logo `48×48` (`h-12 w-12 object-contain`, `dark:brightness-0 dark:invert` to turn a dark logo white). Optional 2-line caption in mono `0.65rem` tracking 0.18em muted, visible `sm`, hidden `md`, visible `lg`.
- **Primary nav (≥ md):** `ul.hidden.md:flex gap-9 font-mono text-xs uppercase tracking-[0.12em]`. Links are muted, hover ink, and the active link is ink (`routerLinkActive`, exact match for `/`). MSP items: About, Services, Projects, Team, Insights, Contact.
- **Utilities:** live clock (lg+), a 1px × 20px hairline divider, `LangToggle`, `ThemeToggle`, and the menu button (`< md`).
- **Menu button:** 40×40, `border border-hairline`, three 1px bars animating into an ×; `aria-controls="mobile-navigation"`, `aria-expanded`, localized `aria-label`.
- **Mobile panel:** `id="mobile-navigation" role="dialog" aria-modal="true"`, `absolute inset-x-0 top-20 border-b bg-bg shadow-lg`; a list with `divide-y divide-hairline border-y`; each item `flex justify-between py-4 font-display text-2xl` + accent `→`; active item accent.
- **Closes on:** Escape (document listener), a click outside the header, or choosing a link.
- **Required improvements (not in MSP):**
  - Move focus into the panel on open and return it to the button on close; trap focus while `aria-modal="true"`, or drop `aria-modal`.
  - Add a skip link ("Skip to content") as the first focusable element. It is missing on MSP, though the original spec required it.
  - Add a gap between the clock label and the time. MSP renders "RIYADH20:15:50" (see the screenshot) because whitespace between spans is stripped; add `gap-2` or a margin.

### 2.2 `LangToggle` (`shared/ui/lang-toggle/lang-toggle.ts`)
- 36px-high round pill: `inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-border px-3 font-mono text-xs font-medium uppercase tracking-[0.1em] text-ink hover:bg-surface focus-visible:ring-2 ring-accent`.
- A real `<a [href]="counterpartUrl">` with `hreflang`, `lang` and `aria-label` ("Switch to English" / "التبديل إلى العربية"). A plain left click is handled in-app (`router.navigateByUrl`); modified clicks fall through to the browser.
- Label: `ع` on English pages, `EN` on Arabic pages.

### 2.3 `ThemeToggle` (`shared/ui/theme-toggle/theme-toggle.ts`) + `ThemeService`
- 36px round button with an 18px stroke-2 moon (light mode) or sun (dark mode) icon, `currentColor`.
- `ThemeService`: `theme` signal from `localStorage['<brand>-theme']`, else `prefers-color-scheme`. An effect toggles `.dark` on `<html>` and persists the choice (try/catch around storage). On the server it is always light and never touches `document`.
- The **inline head script** applies the stored theme before first paint (no flash). Keep the storage key identical in both places.
- Localize the `aria-label` on the new site (MSP's is English-only).

### 2.4 Live clock (`shared/ui/riyadh-clock/riyadh-clock.ts`)
- `font-mono text-xs uppercase tracking-[0.15em] text-muted`; city label in accent, time `dir="ltr"`.
- `Intl.DateTimeFormat(locale, { timeZone, hour, minute, second: '2-digit', hour12: false })`. Locale `en-GB` or `ar-SA-u-nu-latn`.
- Ticks every second outside the zone. Renders `··:··:··` until hydrated.
- **Adapt:** company HQ city and IANA time zone, or remove.

### 2.5 `Footer` (`layouts/main-layout/components/footer/footer.ts`)
- `<footer class="border-t border-hairline bg-surface">`.
- Grid: `gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]`.
- **Column 1:** wordmark (display 3xl semibold tracking −0.02em), tagline (sm muted, max-w-xs), city line and "Established YYYY" (mono xs tracking 0.15em muted).
- **Column 2, "Navigate":** heading in mono xs accent tracking 0.18em; links in sm muted, hover ink. MSP: About, Services, Projects, Team, Insights, Careers.
- **Column 3, "Contact":** mailto, `tel:` (`dir="ltr"`), WhatsApp (`https://wa.me/<digits>`, new tab), map links per office (new tab, `rel="noopener noreferrer"`).
- **Bottom bar:** `border-t py-6 font-mono text-xs uppercase tracking-[0.12em] text-muted`, `sm:flex-row justify-between`: `© YEAR Company` + "Analytics choice" reset button (only when analytics is configured) │ brand strap line.
- **Data:** contact values come from `GET /api/settings` (CMS). MSP hard-codes fallback values when a key is empty. **On the new site, do not hard-code fallbacks** with real-looking data. Hide a row whose setting is empty.
- **Fix:** MSP hard-codes `year = 2026`. Compute it at build time.

### 2.6 `ConsentBanner` (`shared/ui/consent-banner/consent-banner.ts`) + `ConsentService` + `AnalyticsService`
- Rendered only after hydration, only when a GA4 ID is configured, and only while consent is `null`.
- `fixed inset-x-0 bottom-0 z-[60] border-t border-hairline bg-bg/95 backdrop-blur-md`, `role="region"` with a label. Text in sm `ink/90` with a privacy-policy link (accent underline).
- **Decline and Accept are equally prominent:** outline vs primary, same size.
- Nothing analytics-related loads before Accept. The footer offers a reset.
- Events used: `generate_lead` on a successful enquiry, plus contact-option clicks.

---

## 3. Home page sections (in order)

| # | Component | Tone | Key spec |
|---|---|---|---|
| — | `Hero` | bg, bottom hairline | §3.1 |
| — | `ProjectShowcase` | inside hero | `PROJECT_SHOWCASE.md` |
| 01 | `About` | bg | eyebrow + 7/12 statement (display 3xl→2.75rem, one phrase in accent) + 4/12 two muted paragraphs; then a 4-cell fact grid (Founded, Offices, Disciplines, Sectors) |
| 02 | `Services` | surface | SectionHeading + ruled rows (§3.2) |
| 03 | `FeaturedProjects` | bg | eyebrow + "All projects →" over a hairline; 2-col cards 4:3 (§3.3); skeleton ×4; empty text |
| 04 | `Stats` | **band** (dark border in dark mode) | `on-band/50` eyebrow; 2-col `dl` of count-up numerals (display 6xl→7xl) with an accent suffix and a mono label under an `on-band/15` rule. MSP shows only two **derivable** numbers: years in practice (computed from the founding year, so it never goes stale) and number of offices. The unverified "500+ projects" claim was removed |
| 05 | `WhyUs` | surface | lg: 4/12 sticky (`top-28`) eyebrow + t-section heading with an italic accent phrase + sub; 7/12 ordered list of numbered principles (mono accent no │ display 2xl/3xl title │ muted description), hairline between items |
| 06 | `Testimonials` | bg | **hidden entirely if there are none.** Lead quote: display 3xl→5xl with accent curly quotes; figcaption mono (name in ink — role). Supporting quotes: 2-col ruled grid |
| 07 | `Team` | surface | SectionHeading + 4-col 4:5 portraits (grayscale → colour + scale 1.04 on hover); missing photo → initials tile on `surface` with `role="img"`; "Meet the full team →" |
| 08 | `Partners` | bg strip `py-12 border-y` | **hidden if empty.** Centred mono heading; 1–2 marquee rows of 144×80 (sm 176×96) tiles `border-hairline bg-white dark:bg-ink`, grayscale logos with `mix-blend-mode: multiply` |
| 09 | `BlogPreview` | bg | **hidden if empty.** Ruled rows: category │ display title │ date │ reading time |
| 10 | `Cta` | **accent** | `py-24 sm:py-32`; mono kicker `accent-ink/70` (MSP: "(10) — Start a conversation", hard-coded, and reused on inner pages; on the new site pass the index as an input and omit it outside the home page); t-display heading with an italic phrase (9 cols); 3 cols: underlined mono link + a short note |
| 11 | `Contact` | bg | 5/12: t-section heading + phone quick actions + `dl` of details (mono accent labels, lg ink values, hairline above each); 6/12: underline form (§3.4) |

### 3.1 `Hero` (`pages/home/sections/hero/hero.ts`)
- `section.relative.overflow-hidden.border-b.border-hairline.bg-bg` → container → grid `gap-y-8 pt-10 pb-10 sm:gap-y-10 sm:pt-14 sm:pb-12 lg:grid-cols-12 lg:gap-8 lg:pt-20`.
- **Meta row** (12 cols): left `MSP / ARCHITECTURE & ENGINEERING` in accent, right `EST. 2010 — RIYADH, KSA` (hidden on phones); mono xs tracking 0.18em.
- **Headline** (8 cols): `h1.t-display.font-display.font-medium.tracking-[-0.035em]` with three block spans. The third is `italic font-normal text-accent`. Each line uses `appScrollReveal revealOnLoad revealVisible revealType="line"` with delays 0/100/200.
- **Intro:** `mt-8 max-w-xl text-lg leading-relaxed text-muted`, delay 380, visible.
- **Actions:** `mt-9 grid grid-cols-2 gap-3 sm:flex sm:gap-4`: primary "Start a project" → /contact; outline "Selected works" → /projects (delay 480).
- **Meta rail** (3 cols, start 10): `border-s border-hairline ps-5 sm:ps-6 lg:ps-8`; 2-col grid on phones and tablets, a stacked column on desktop. Contents: "Location" (accent) + city in ink + coordinates in muted `dir=ltr`; "Disciplines" (accent) + two ink lines.
- Then `<app-project-showcase/>` full width under the grid.

### 3.2 Ruled list row (Services, Insights, Careers)
```
<li appScrollReveal class="group relative border-b border-hairline">
  <a class="grid grid-cols-12 items-baseline gap-4 py-7 lg:py-9 transition-[padding] duration-500 hover:ps-3">
    <span class="pointer-events-none absolute start-0 top-0 h-full w-0 bg-accent/[0.06] transition-all duration-500 group-hover:w-full" aria-hidden></span>
    <span class="relative col-span-2 sm:col-span-1 font-mono text-xs tracking-[0.15em] text-accent">01</span>
    <h3 class="relative col-span-10 sm:col-span-5 font-display text-3xl sm:text-4xl font-medium leading-tight tracking-[-0.02em] text-ink group-hover:text-accent">Title</h3>
    <p class="relative col-span-10 col-start-3 sm:col-span-4 sm:col-start-7 text-muted">Description
       <span class="mt-2 block font-mono text-xs uppercase tracking-[0.12em] text-muted/70">Scope</span></p>
    <span class="dir-flip relative hidden sm:block sm:col-span-1 justify-self-end font-display text-2xl group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5 group-hover:text-accent" aria-hidden>→</span>
  </a>
</li>
```
The list sits in `ul.mt-16.border-t.border-hairline`.

### 3.3 Project card (Featured, Projects index, Sector, Related)
- `a.group.block` → `div.aspect-[4/3].overflow-hidden.bg-hairline/40` (`appScrollReveal revealType="line"`) → `img.h-full.w-full.object-cover.transition-transform.duration-[900ms].ease-[cubic-bezier(0.16,1,0.3,1)].group-hover:scale-[1.05]` (MSP repeats the arbitrary value; on the new site define `--ease-editorial: cubic-bezier(0.16,1,0.3,1)` in `@theme` and use `ease-editorial`) with srcset/sizes/width/height/lazy.
- Title row: `mt-5 flex items-baseline justify-between gap-4`. `h3` display 2xl–3xl (featured) or xl–2xl (grid), with the mono accent `no` + `&ensp;` before the title and the year in mono xs muted on the end side.
- Meta: `mt-2 font-mono text-xs uppercase tracking-[0.12em] text-muted` → `Category · Location`.
- Hover: image zoom + title to accent.

### 3.4 Enquiry form (home Contact and Contact page)
- Reactive form. Home fields: name (required), email (required + email), message (required, min 10). Contact page adds phone (optional, max 40, pattern `^[+\d][\d\s()-]{6,}$`) and service (a select that becomes the subject). See `BACKEND_CMS.md` for server validation.
- **Label:** `mb-3 block font-mono text-xs uppercase tracking-[0.12em] text-muted`, tied to its input with `for`/`id`.
- **Field:** `w-full border-0 border-b border-hairline bg-transparent px-0 py-3 text-lg text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none`. Underline only, no boxes.
- **Error:** `mt-2 font-mono text-xs uppercase tracking-[0.1em] text-accent`, shown after touch or submit.
- **Submit:** `Button` primary; label switches to "Sending…" and the button is disabled while sending.
- **Success:** the form is replaced by a panel with an accent mono kicker ("Message sent") and a display 3xl sentence. **Failure:** an inline accent error, and the form stays filled.
- **Analytics:** `generate_lead` on success (only after consent).
- **Required improvements (not in MSP):**
  - honeypot field (visually hidden, `tabindex=-1`, `autocomplete=off`) rejected server-side;
  - `aria-describedby` linking each error to its field and `aria-invalid` on invalid fields;
  - `autocomplete` attributes (`name`, `email`, `tel`);
  - `dir="ltr"` on the email and phone inputs in Arabic;
  - fix the focus style: the underline-only `focus:border-accent` is the only focus indicator, so add a 2px bottom border or a ring on `:focus-visible`.

---

## 4. Inner-page components

### 4.1 Page header (all inner pages)
`section.border-b.border-hairline.bg-bg.pt-16.pb-12|14.sm:pt-20` → eyebrow row (accent label, rule, optional counter) → `h1.mt-8.max-w-4xl.t-display` (`revealType="line"`) → `p.mt-6.max-w-xl|2xl.text-lg.text-muted` (delay 120). Optional sector chips (`border border-hairline px-3 py-1.5 font-mono text-xs uppercase tracking-[0.1em]`).

### 4.2 Two-level filter (Projects index)
- Sticky bar: `sticky top-20 z-30 border-b border-hairline bg-bg/90 py-5 backdrop-blur-md`.
- **Row 1, primary axis:** "All" + design-field chips. The chip styles are in `DESIGN_TOKENS.json → components_quick_values.chip_primary`.
- **Row 2, secondary axis:** "All sectors" + sector chips (quieter mono chips), separated from row 1 by `mt-3 border-t border-hairline/70 pt-3`.
- A chip is **disabled when selecting it would return zero** projects (counts per term, intersected with the other row's selection).
- Selecting one chip in each row **intersects** the two. The header counter shows `filtered / total` (`dir=ltr`).
- **Taxonomy:** a project carries arrays for each axis and appears under every term it has. Never duplicate records.
- **Gap:** filters are not reflected in the URL on MSP. On the new site, sync them to query params (`?field=architecture&sector=residential`) so filtered views are shareable. Keep canonical pointing at the unfiltered page.
- Chips are `<button>`s. Add `aria-pressed` for the active chip (missing on MSP).

### 4.3 Project detail (`pages/projects/project-detail.ts`)
1. **Header:** back link; eyebrow (`no` accent │ category label │ rule │ year `dir=ltr`); t-display title; summary lead.
2. **Cover:** `aspect-[16/9] overflow-hidden` + `appParallax` speed 0.05 on an inner `h-[112%] -mt-[6%]` box, `fetchpriority="high"`.
3. **Body + specs:**
   - 7/12 body. CMS paragraphs, where a paragraph starting `## ` becomes an `h2` (display 2xl). The first plain paragraph is preceded by a mono accent "Overview" label. Body text is lg `ink/90`.
   - 4/12 aside. Spec `dl`: rows `flex justify-between border-b border-hairline py-4`, `dt` mono xs muted, `dd` sm ink `text-end`. Location first.
   - Then "Services" scope tags linking to service pages where one exists.
4. **Gallery:** 2-col grid gap-6; the first image spans 2 columns at 16:9, the rest 4:3. Each is a `<button>` (`cursor-zoom-in`, `aria-label` "Enlarge image: Title") that opens the Lightbox at that index. Hover: scale 1.03 + scrim 15%. Context menu and drag are blocked (deterrence only).
5. **Related projects:** up to 3 from the same sector, plus a link to the sector page.
6. **Discuss strip:** sentence + "Contact →".
7. **Next project:** mono "Next project" + t-section title + a big accent arrow that moves 8px on hover.
8. **Not found:** mono `404` in accent + display heading + back link.

### 4.4 `Lightbox` (`shared/ui/lightbox/lightbox.ts`)
- **Inputs:** `images: string[]`, `caption: string`; two-way `index` and `open` models.
- **Overlay:** `fixed inset-0 z-[100] flex flex-col bg-scrim/95 backdrop-blur-sm`, `role="dialog" aria-modal="true" aria-label="Image viewer"`.
- **Top bar:** counter `n / total` (mono xs `on-scrim/70`, `dir=ltr`) and a close button (40px, border `on-scrim/30`, ×, hover accent).
- **Stage:** prev/next buttons (48px, `‹ ›`, `.dir-flip`, start/end positioned, shown only when there is more than one image). The image is a **CSS `background-image` with `bg-contain`** on a `role="img"` div with an `aria-label`, plus a transparent shield div, so there is no `<img>` to drag or save. Max width 1400px.
- **Caption:** mono xs uppercase `on-scrim/60`, centred.
- **Keyboard:** Escape closes; ArrowRight goes next and ArrowLeft goes previous (wrapping). Clicking the backdrop closes. Page scroll is locked while open.
- **Tests:** stays closed until opened; shows `2 / 3`; contains no `<img>`; has labelled controls; wraps around.
- **Required improvements:**
  - move focus to the close button on open and restore it on close;
  - trap Tab inside the dialog;
  - in RTL, map ArrowLeft to *next* (MSP maps arrows physically).

### 4.5 FAQ accordion (`pages/faq/faq-page.ts`, service pages)
- Native `<details class="group border-b border-hairline">`.
- `<summary class="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">` containing the question (display lg/xl, hover accent) and a `+` (2xl light accent) that rotates 45° when open.
- Answer: `pb-6 pe-10 leading-relaxed text-muted`.
- The page emits `FAQPage` JSON-LD from the same data. Questions must be **verified answers**, not marketing.

### 4.6 Services page rows (`pages/services/services-page.ts`)
- Alternating image/text rows: `grid items-center gap-8 lg:grid-cols-2 lg:gap-16`, `gap-20 lg:gap-28` between rows. Odd rows swap order on lg.
- Image 4:3 with a clip reveal and hover scale 1.04 over 1.2s.
- Text: mono accent number (`01`, `dir=ltr`) → t-section title → lg muted description → mono accent "What you need" + sm muted → mono accent "Scope" + a ruled list (`border-t`, each `li` `border-b py-2 text-sm text-ink`).
- Then a ruled grid of dedicated service pages, a process grid (`ol`, 3 columns) and the CTA band.

### 4.7 Service detail (`pages/services/service-detail.ts`)
- Header → needs / scope / project types (mono accent subheads) → 4-step method grid → related projects (3) → FAQ → "consultation" strip linking to the enquiry form with the service preselected → CTA band.
- **Only approved service slugs render and prerender** (a static allow-list). Others are a real 404.

### 4.8 Sector page (`pages/projects/sector-page.ts`)
- Header → 3-col project cards → related services → CTA.
- **Published only when the sector has enough projects** (MSP: ≥ 2 tagged projects), otherwise 404. This avoids thin pages.

### 4.9 Contact page extras
- Details list (address, phone, WhatsApp, email, hours) from settings; a WhatsApp button next to the number.
- **Location board** instead of an iframe map:
  - `aspect-[16/10] border border-hairline` box on `bg-surface`;
  - a 40px grid-paper background: `repeating-linear-gradient(0deg, var(--hairline) 0 1px, transparent 1px 40px), repeating-linear-gradient(90deg, …)`;
  - office pins absolutely placed at `x%`/`y%`: a 12px accent dot with a `ring-4 ring-accent/20` halo, a 0.65rem mono city and a 0.6rem coordinate line;
  - each pin links to its map. The layout is stylised, not to scale.

### 4.10 Blog list and article
- **List:** 3-col cards (16:10 image with clip reveal, mono category and date, display xl title).
- **Article:** t-display title, 16:9 cover, body parsed from plain text (`##` headings → display 3xl–4xl h2; blank-line paragraphs; **no HTML stored or rendered**), a 3:2 gallery grid with the lightbox, an end-of-article CTA to a related project, `Article` JSON-LD, `og:type=article`.

### 4.11 Team page, Careers, Legal, 404
- **Team:** 4-col 4:5 grayscale portraits (colour on hover), name, accent mono title, sm muted bio. Initials tile when there is no photo (an honest placeholder, never stock).
- **Careers:** ruled rows of roles. **MSP hides vacancies** until roles are confirmed (`rolesConfirmed = false` shows a general-application message).
- **Legal:** `data: { doc: 'privacy' | 'terms' }` route; numbered h2 sections, `max-w-3xl` text. **Mark as draft pending legal review.**
- **404:** `min-h-[70vh]` centred, mono accent `404`, heading, Button back home. `noindex`. Served with **HTTP 404** by nginx.

---

## 5. Directives and pipes

| Name | Selector / usage | Spec |
|---|---|---|
| `ScrollReveal` | `appScrollReveal [revealType] [revealDelay] revealOnLoad revealVisible` | `MOTION_SYSTEM.md §2.1–2.2` |
| `CountUp` | `[appCountUp]="16" [countDuration]="1600"` with a `<span data-count>` child | `MOTION_SYSTEM.md §2.6` |
| `Parallax` | `appParallax [parallaxSpeed]="0.05"` | `MOTION_SYSTEM.md §2.6` |
| `LocPipe` | `'/contact' \| loc`, `['/projects', slug] \| loc` | adds `/ar` in Arabic; impure |
| `AssetPipe` | `img \| asset` | resolves stored strings: absolute URL pass-through, `/api/uploads/*` (prefixed with the API origin in dev), `/images/*`, bare filename → `/images/<file>`, a token without an extension → `''` |
| `SrcsetPipe` | `[attr.srcset]="img \| srcset"` | `/api/uploads/_w/<base>.<w>.webp <w>w` for 640/1024/1600/2400; `null` for non-uploads, so the attribute is omitted |

## 6. Admin CMS components (summary)
- `AdminLayout` (sidebar nav defined in `core/data/admin-nav.ts`, role-filtered), `Login`, and one list+form screen per content type.
- Messages: an inbox with read/unread and delete.
- Settings: a key/value form.
- Users: SUPER_ADMIN only.
- `ImageUploadField`: a two-way bound URL with a 128×96 preview, upload/replace/clear and error text. It opens the picker from a button, not a nested label, to avoid a re-open loop.
- Project SEO checklist: `project-seo-checks.ts`, live hints for title length, description, alt text and so on.
- **Style:** the same tokens and type, denser: mono labels, hairline tables, no decorative motion.
- **Rendering:** client-only, never prerendered or indexed.
