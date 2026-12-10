# Page Architecture

The MSP public site, page by page (f742af7). Each page exists twice: English at `/path` and Arabic at `/ar/path`. Component details are in `COMPONENT_SPECIFICATIONS.md`; screenshots are in `VISUAL_REFERENCES/`.

## 1. Sitemap and rendering mode

| Route | Page | Rendering | Index | Data |
|---|---|---|---|---|
| `/` | Home (12 sections) | Prerender | yes | projects, services, team, testimonials, partners, blog, settings |
| `/about` | About | Prerender | yes | team (+ static copy) |
| `/services` | Services overview | Prerender | yes | services |
| `/services/:slug` | Service detail | Prerender, **approved slugs only**; others 404 | yes | static service data + projects |
| `/projects` | Projects index with a two-level filter | Prerender | yes | projects |
| `/projects/sector/:sector` | Sector collection | Prerender, **only sectors with ≥ 2 projects**; others 404 | yes | projects |
| `/projects/:slug` | Project detail | Prerender per API slug at build; new slugs fall back to client render until the next build | yes | project, related projects |
| `/blog` | Insights list | Prerender | yes | blog |
| `/blog/:slug` | Article | Prerender per slug | yes | blog post |
| `/team` | Team | Prerender | yes | team |
| `/careers` | Careers | Prerender | yes | static (roles hidden until confirmed) |
| `/faq` | FAQ | Prerender | yes | static verified Q&A |
| `/contact` | Contact | Prerender | yes | settings |
| `/privacy`, `/terms` | Legal | Prerender | yes | static |
| `/404` + `**` | Not found | Prerender; nginx returns status **404** | noindex | — |
| `/admin/**`, `/auth/**` | CMS | Client only | noindex (never prerendered) | authenticated API |
| `/vendors/**` | Vendor portal (MSP-specific) | Client only | noindex | separate service |

Navigation: header = About, Services, Projects, Team, Insights, Contact. Footer = About, Services, Projects, Team, Insights, Careers, plus contact details.

## 2. Universal page skeleton

```
<html lang dir class="(dark)">
 └ body (cream + grain)
    └ MainLayout: flex min-h-dvh flex-col
       ├ Header (sticky 80px)
       ├ <main class="flex-1">
       │   ├ Page header (eyebrow → t-display H1 → lead)       — inner pages
       │   ├ Sections (alternating bg / surface, py-20 sm:py-28)
       │   └ CTA band (accent) on most inner pages
       ├ Footer (surface)
       └ Consent banner (conditional)
```
Each page sets title, description, canonical, hreflang, Open Graph and **one JSON-LD graph** (Organization + WebSite + WebPage-type node + Breadcrumbs + page-specific nodes) through `SeoService.update()` in its constructor.

## 3. Page specifications

### 3.1 Home `/`
Screenshots: `home_*`, `showcase_*`, `home_en_light_desktop_services-row-hover.jpg`.

| Order | Section | Tone | Purpose | Content requirement |
|---|---|---|---|---|
| 1 | Hero + Project Showcase | bg | Who we are in 3 words + real work immediately | 3-line headline, 1 intro sentence (≤ 40 words), 2 CTAs, location(s) + disciplines, 2–4 featured projects with cover images ≥ 1600px wide |
| 2 | (01) About | bg | Positioning statement | one 25–40 word statement with a highlighted phrase, 2 short paragraphs, 4 verifiable facts |
| 3 | (02) Services | surface | What we do | 4–6 services: title, one-line description, scope line |
| 4 | (03) Selected Works | bg | Proof | up to 4 featured projects |
| 5 | (04) In figures | band | Scale | 2–4 **verified or derived** numbers only |
| 6 | (05) Approach / Why us | surface | Method | 3–5 principles: number, title, 1–2 sentences |
| 7 | (06) Testimonials | bg | Social proof | **only real, attributed, permission-granted quotes**; otherwise hidden |
| 8 | (07) Team | surface | People | up to 4 principals with real portraits (initials fallback) |
| 9 | (08) Clients | bg strip | Trust | real client logos with permission; otherwise hidden |
| 10 | (09) Insights | bg | Expertise | latest 3 articles; hidden if none |
| 11 | CTA | accent | Conversion | heading with an italic phrase + link to contact + a reassurance note |
| 12 | (11) Contact | bg | Conversion | contact details + short form |

SEO: title "Category in City | Brand"; `ProfessionalService`/`LocalBusiness` nodes per office.

Numbering on MSP: About (01), Services (02), Selected Works (03), Figures (04), Approach (05), Testimonials (06), Team (07), Clients (08), Insights (09), **CTA kicker "(10) — Start a conversation"**, Contact (11). Two flaws to fix on the new site:
1. Optional sections hide when empty (MSP has no testimonials, so the live page jumps 05 → 07), leaving gaps the design critique called template residue. **Compute indices from the sections actually rendered.**
2. The same CTA component, with its hard-coded "(10)", is reused at the end of inner pages (Projects, Services, Team…), where "(10)" means nothing. **On inner pages, render the CTA kicker without an index.**

### 3.2 About `/about`
Screenshots: `about_*`.
1. Page header: "About" + t-display headline + lead.
2. (01) Philosophy: 7/12 statement + 4/12 paragraphs.
3. Stats band: years and offices (count-up).
4. (02) Vision and mission: 2-cell ruled grid (mono accent title + display xl text).
5. (03) Values: 3-col ruled grid (number, title, sm body), surface.
6. (04) Collective expertise: statement + paragraphs.
7. (05) Practice areas: 2-col ruled grid of tag + title + body, surface.
8. (06) Leadership: CEO message (4/12 name/role + 7/12 quote paragraphs), then a 4-col team grid with bios.
9. CTA.

JSON-LD type `AboutPage`; Person node for the CEO **only with verified facts**.

### 3.3 Services `/services`
Screenshots: `services_*`.
Header → alternating image/text rows per CMS service (number, title, description, "What you need", scope list) → grid of dedicated service pages → (process) 3-col numbered steps (surface) → CTA.

### 3.4 Service detail `/services/:slug`
Screenshot: `service-detail_en_light_desktop_full.jpg`.
Header → needs / scope / project types → method (4 steps) → related projects (3) → FAQ (verified) → consultation strip (link to the contact form with the service preselected) → CTA. JSON-LD `Service` + `FAQPage`. **Rendered only when the slug is in the approved allow-list.** Draft pages exist in code but stay unpublished until the user approves the copy.

### 3.5 Projects `/projects`
Screenshots: `projects_*`, `projects_en_light_desktop_filter-active.jpg`.
Header (eyebrow + `filtered/total` counter, H1, lead, "By sector" chips) → sticky two-level filter → 3-col grid (skeleton ×6; empty-filter message) → CTA. JSON-LD `CollectionPage` + `ItemList`.

### 3.6 Sector `/projects/sector/:sector`
Screenshot: `sector_en_light_desktop_full.jpg`.
Header with sector-intent H1 (e.g. "Residential architecture in Riyadh") → project grid → related services → CTA. Generated only when ≥ 2 published projects carry the sector.

### 3.7 Project detail `/projects/:slug`
Screenshots: `project-detail_*`, `lightbox_*`.
Header (back, number, category, year, title, summary) → parallax 16:9 cover → body (7/12) + specs and scope tags (4/12) → gallery + lightbox → related projects (same sector) → discuss strip → next project. JSON-LD `CreativeWork` (or the closest type) with images. `alt` text: "<Title> — <Category>, <Location>" for the cover and "<Title>, image n of N" for the gallery (`coverAlt`/`galleryAlt`).

### 3.8 Insights `/blog` and `/blog/:slug`
Screenshots: `blog_*`.
- **List:** header → 3-col cards.
- **Article:** header (category, date, reading time, H1) → 16:9 cover → body (plain text, `##` headings) → gallery + lightbox → CTA to the related project → share/next. JSON-LD `Article` with `datePublished`, `dateModified`, `author`, `image`.

### 3.9 Team `/team`
Screenshots: `team_*`. Header → 4-col portraits with bios → CTA.

### 3.10 Careers `/careers`
Screenshot: `careers_en_light_desktop_full.jpg`. Header → open roles (ruled rows) **or** a general-application message when there are no confirmed roles → how to apply (an email that must exist).

### 3.11 FAQ `/faq`
Screenshots: `faq_*`. Header → `<details>` list → CTA. JSON-LD `FAQPage`.

### 3.12 Contact `/contact`
Screenshots: `contact_*`.
Header → 5/12 details (offices, phones, WhatsApp, email, hours) + location board → 6/12 form (name, email, phone, service select, message) → success panel. JSON-LD `ContactPage`. On phones, Call/WhatsApp buttons come first.

### 3.13 Legal `/privacy`, `/terms`
Screenshot: `privacy_en_light_desktop_full.jpg`. Header → numbered sections. The privacy page must describe analytics, consent and enquiry-data handling accurately. **Requires the user's legal review before launch.**

### 3.14 Not found
Screenshot: `404-check-not-a-page_en_light_desktop_full.jpg`. Centred 404, heading, home button. noindex. Real 404 status.

## 4. Page-state matrix (partial and empty content)

The CMS will often hold incomplete records (MSP's live project page `project-detail_en_light_desktop_full.jpg` has no summary and an empty body column). Every template must degrade gracefully. **Rule: a missing field removes its element and its label; it never leaves an empty box, an empty column or a dangling separator.**

| Element | Missing data | Behaviour |
|---|---|---|
| Project summary | empty in the current language | Hide the lead paragraph. Do **not** fall back to the other language in production; flag it in the admin SEO checklist |
| Project body (`description[]`) | empty | Collapse the 7/12 + 4/12 split: the specs aside takes the full width as a 2-column `dl` (`sm:grid-cols-2`) and the "Overview" label is hidden |
| Specs + location + scope | all empty | Hide the whole aside; the body (if any) spans 8/12 |
| Year | empty | Remove the year slot from the eyebrow and card title row |
| Cover | empty | Card: `bg-hairline/40` aspect box with the mono project number centred (honest placeholder). Detail: skip the cover section. **Never exclude a published project from listings silently**; the admin checklist warns instead |
| Gallery | 0 images | Hide the gallery and lightbox. 1 image: show it full width 16:9 |
| Related projects | none in the sector | Hide the section; keep "Next project" |
| Next project | single project | Hide |
| Team portrait | missing | Initials tile (role `img`, labelled) |
| Team bio | missing | Name + title only |
| Settings field (phone, address…) | empty | Hide that row in the footer/contact; never hard-code a fallback |
| Optional home section (testimonials, clients, insights, figures) | no verified items | Hide the whole section and renumber indices |
| Required list (projects, services) | none published | Calm mono empty message inside the section (e.g. "No published projects yet.") |
| Arabic translation of a CMS field | missing | Admin blocks publishing until both languages are filled (recommended), or the user explicitly allows one-language items, in which case the item is listed only in that edition |

## 5. Information-architecture rules
1. Every page ends in a path to contact (CTA band or discuss strip).
2. Detail pages link sideways (related, next) so a visitor never hits a dead end.
3. Taxonomy pages (sectors, services) are published only when they have real content behind them.
4. No page shows sample, placeholder or "lorem" content in production. Empty optional sections disappear; empty required sections show a calm mono empty message.
5. The admin decides what is featured (showcase and home grid); the site falls back to the newest published items, never to bundled samples.
