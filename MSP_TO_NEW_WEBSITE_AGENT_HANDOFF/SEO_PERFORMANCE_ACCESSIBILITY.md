# SEO, Performance, Accessibility and Security Standards

What MSP implements (f742af7), the measured results, and the bar for the new site.

---

## 1. Technical SEO

### 1.1 Implemented on MSP (reproduce all of it)
| Area | Implementation |
|---|---|
| Rendering | Every public page **prerendered per language** (static HTML with real content). Detail pages prerendered for every published slug at build time |
| Canonical | Self-referencing absolute URL on the **www** origin, set on every navigation (`SeoService.setUrl`), query and hash dropped |
| hreflang | `en`, `ar`, `x-default` (→ en) on every page |
| Titles | `<Page title> \| <Brand>`; home uses a search-intent title ("Architecture & Engineering Consultancy in Riyadh") |
| Meta | description, `og:title/description/image/url/type/site_name/locale/locale:alternate`, `twitter:card=summary_large_image` + title/description/image. Default share image 1200×630 is a **real project image** |
| robots | `noindex` meta on 404 and utility pages; client-only routes (admin, auth) never prerendered; `robots.txt` in `public/` |
| JSON-LD | **One `@graph` per page** (`script#ld-json`): Organization (`@id` `/#organization`), WebSite (`/#website`), the page node (WebPage / AboutPage / ContactPage / CollectionPage / FAQPage) with `inLanguage`, BreadcrumbList (localized names), plus page nodes (ProfessionalService per office on home, Service, Article, CreativeWork / ItemList, FAQ). **Only verified facts**: no ratings, reviews, awards, legal name or unconfirmed `sameAs` |
| Sitemap | `scripts/build-sitemap.mjs` runs after `ng build`, walks the prerendered `index.html` files, includes a URL **only if** its HTML has a self-canonical and no noindex, copies its hreflang alternates, adds `lastmod` from the CMS `updatedAt` (from the page's own hydration state, else the API). No guessed dates |
| Redirects | apex → www (301); trailing slash → none (301, e.g. `/about/` → `/about`); legacy slugs 301 |
| Real 404s | Unknown top-level URLs and non-qualifying taxonomy pages return **HTTP 404** with the localized 404 page. Exception: unknown project/article slugs (see §1.3) |
| Headings | Exactly one H1 per page; sections use H2; cards H3 |
| Internal links | Related projects, sector pages, service pages ↔ projects, article → project, next project, footer services column |
| Images | Descriptive file names, alt text pattern, responsive `srcset`, width/height |
| Thin content | Sector pages only with ≥ 2 projects; service pages only when approved; placeholder articles unpublished/excluded (`EXCLUDED_POST_SLUGS` + nginx 404) |
| Search intent | Separate keyword maps per language (MSP's Arabic titles follow Arabic search phrasing, e.g. «مكتب … في الرياض») |

### 1.2 SEO acceptance (automate in CI, as MSP's prerender validation script did)
For every indexable prerendered page in both languages:
- [ ] exactly one `<h1>`
- [ ] unique `<title>` (≤ 60 chars) and meta description (70–160 chars)
- [ ] canonical = its own absolute www URL
- [ ] hreflang en/ar/x-default present and reciprocal
- [ ] exactly one JSON-LD graph that parses as JSON and passes the Rich Results Test (spot-check)
- [ ] `og:image` absolute and reachable
- [ ] `sitemap.xml` is well-formed XML, contains every indexable URL (both languages), and every URL returns 200
- [ ] nginx routing matrix passes (apex 301, trailing slash 301, EN/AR 404 with status 404, `/api` proxied)

### 1.3 Known limitation: soft 404s on unknown detail slugs
MSP returns real 404s for every unknown top-level URL and taxonomy page, **but** unknown `/projects/<x>` and `/blog/<x>` slugs receive the client shell (`index.csr.html`) with **HTTP 200**: the browser then renders a not-found view with `noindex`. MSP accepts this because a project published after the last build must still open before the next rebuild.

**New site: remove the limitation.** Pick one:
- **(a) Preferred:** trigger a frontend rebuild on publish (deploy hook, `BACKEND_CMS.md §14.3`), set `PrerenderFallback.None` for detail routes, and let nginx return the localized 404 page with status 404 for anything without a prerendered file.
- **(b)** Keep the client fallback, but have nginx consult a slug list generated at build time and refreshed by the backend (e.g. `map` include file or an `auth_request` to `/api/<res>/exists/:slug`) to return 404 for unknown slugs.

Add an e2e check that `/projects/does-not-exist` returns status 404 in both languages.

### 1.4 Post-launch (needs the user's accounts)
Search Console (domain property via DNS TXT, submit sitemap), Rich Results tests on a project, article and FAQ page, Bing Webmaster Tools, GA4 only after consent and privacy policy are ready, monthly report from GSC exports + a lead log.

---

## 2. Performance

### 2.1 Techniques used on MSP
1. **Static prerender + nginx** (no runtime SSR server): TTFB is a file read.
2. **LCP-safe hero:** the H1 and intro are painted from the first frame (position-only settle animation; never opacity/clip on the LCP element).
3. **Prerendered showcase** with the first image `fetchpriority=high`, everything else lazy.
4. **Responsive WebP variants** (640/1024/1600/2400) + accurate `sizes`; each image downloaded once.
5. **Slim hydration state:** `withNoHttpTransferCache()` + per-component slim TransferState, list views stripped of heavy fields.
6. **Hashed assets cached 1 year immutable**; HTML `no-cache`; image variants `immutable` from the API; fallbacks 5 min.
7. **gzip level 6** in nginx for text types (add **brotli** at the CDN if available).
8. Fonts: Google Fonts with `display=swap` + preconnect; self-hosted Arabic with `font-display: swap`. (An Arabic font preload was tested and **reverted**: no measurable effect.)
9. Zero animation/UI libraries; interval and scroll work outside change detection.
10. Lazy-loaded route components; the initial budget is 500 kB warning / 1 MB error.
11. CLS prevention: width/height on all images, skeletons shaped like content, prerendered detail pages (project page CLS went from 0.32 to 0.00 when prerendered).

### 2.2 Measured results (Lighthouse 12 lab, simulated mobile, median of 3, gzip on)
| Page | Performance | FCP | LCP | CLS |
|---|---|---|---|---|
| Home EN | 98 | 1.80s | 2.10s | 0.001 |
| Home AR | 93 | 2.41s | 2.73s | 0.013 |
| Projects | 98 | 1.80s | 1.80s | 0.001 |
| Project detail | 98 | 1.95s | 1.95s | 0.000 |
Accessibility 95–96, SEO 100, Best Practices 96 on every page. **Lab data only**: no field (CrUX) data existed at release. Measurement lesson recorded by MSP: measure with the same compression as production, or HTML-weight changes look like regressions.

### 2.3 Budgets for the new site
| Metric | Target (mobile lab, median of 3) |
|---|---|
| Lighthouse Performance | ≥ 95 home and detail pages, ≥ 90 Arabic pages |
| LCP | ≤ 2.5s (aim 2.0s) |
| CLS | ≤ 0.05 |
| INP (field) / TBT (lab) | ≤ 200ms / ≤ 150ms |
| Initial JS (gzip) | ≤ 200 kB |
| Home HTML (gzip) | ≤ 60 kB |
| Hero first image | ≤ 200 kB at 1024w |
| Lighthouse Accessibility / SEO / Best Practices | ≥ 98 / 100 / ≥ 96 |

### 2.4 Known MSP caveat
nginx caches **all** `jpg|png|svg|woff…` for 1 year as immutable, including non-fingerprinted files in `public/images` and fonts. Replacing such a file under the same name won't reach returning visitors. **New site:** fingerprint public assets (`logo.v2.png`) or give `/images/*` a shorter `max-age` with `must-revalidate`.

---

## 3. Accessibility

### 3.1 Implemented on MSP
- Semantic landmarks (`header`, `nav`, `main`, `footer`), one H1, ordered headings.
- Real links for navigation (`<a href>`, crawlable language switch with `hreflang` and `lang`), real buttons for actions.
- Focus-visible rings in accent (`ring-2 ring-offset-2 ring-offset-bg`) on buttons and toggles.
- `aria-label` on icon buttons; `aria-expanded`/`aria-controls` on the menu; `role="dialog"` + `aria-modal` on the menu and lightbox; Escape closes both.
- Lightbox keyboard navigation; labelled controls; counter.
- Form labels bound with `for`/`id`; inline validation messages.
- `prefers-reduced-motion` honoured globally plus in JS.
- `alt` text everywhere; decorative elements `aria-hidden`.
- `lang`/`dir` correct per page (screen readers switch voices).
- Lighthouse Accessibility 95–96.

### 3.2 Gaps found during this handoff review (fix on the new site)
| # | Issue | Fix |
|---|---|---|
| A1 | **Light-theme contrast:** muted text 3.80:1 and accent text 4.13:1 on cream (AA requires 4.5:1 for the 12px mono labels) | Contrast rules in `DESIGN_TOKENS.json`; separate `accent-text` token |
| A2 | No skip link | "Skip to content" as the first focusable element, targets `<main id="main" tabindex="-1">` |
| A3 | Mobile menu and lightbox don't move or trap focus | Focus the first item or close button on open, trap Tab, restore focus on close (CDK `FocusTrap`) |
| A4 | Showcase auto-advance has no pause control (WCAG 2.2.2) and keeps moving while a panel is keyboard-focused | `PROJECT_SHOWCASE.md §7` |
| A5 | Filter chips lack `aria-pressed`; result count is not announced | `aria-pressed`; `aria-live="polite"` on the `n / total` counter |
| A6 | Form errors not linked to fields | `aria-describedby`, `aria-invalid`, `autocomplete` |
| A7 | Underline-only input focus | Thicker accent underline or ring on `:focus-visible` |
| A8 | Theme toggle label English-only | Localize |
| A9 | Arabic 12px light text is hard to read | Arabic small text ≥ 13px |
| A10 | Lightbox arrows mapped physically | In RTL, ArrowLeft = next |
| A11 | Toggles 36px | ≥ 40px touch targets |

### 3.3 Accessibility acceptance
- axe-core (Playwright `@axe-core/playwright`) on every public page × 2 languages × 2 themes: **0 serious/critical violations**.
- Keyboard-only walkthrough of home, projects (filter), project detail (gallery + lightbox), contact form, mobile menu.
- Screen-reader smoke test (VoiceOver macOS/iOS) in English and Arabic.
- Contrast check of every token pair actually used, in both themes.
- 200% zoom and 320px width: no loss of content or horizontal scroll.

---

## 4. Security (website)

| Area | MSP production | New-site requirement |
|---|---|---|
| Draft leakage | Fixed: public endpoints return published only; staff preview needs a JWT (`BACKEND_CMS.md §5.4`) | Same, with the HTTP-level test |
| HTML security headers | **None** in nginx (helmet covers API responses only) | nginx: `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-Frame-Options: DENY` / CSP `frame-ancestors 'none'`, and a CSP allowing self + the font CDN + analytics (after testing; Angular needs `style-src 'unsafe-inline'` unless you configure CSP nonces) |
| Rate limiting | Global 120/min; contact 5/min; keyed by proxy IP (shared bucket, inferred) | Real client IP; login 10/min |
| Uploads | Extension check only; SVG allowed | Magic-byte check; no SVG for editors |
| Secrets | Required at boot in production | Same; secrets only in the host's variable store; secret scan before every commit |
| Swagger | Public | Disabled in production |
| Admin | `/admin` client-only, token in localStorage | Server-side sessions, short tokens, optional IP allow-list or SSO |
| Dependencies | npm audit, 0 high/critical after remediation (platform branch) | `npm audit --omit=dev` = 0 high/critical before each release; Renovate/Dependabot |
| Privacy | Consent banner; analytics off until consent; no PII in events | Same + a privacy policy reviewed by counsel; data-retention policy for enquiries |
| Staging | basic auth + `noindex`; mail catcher | Same; staging must never send real email or be indexed |
| E2E safety | The Playwright helper **refuses production URLs** | Same guard for the new domain |

## 5. nginx reference (sanitized)
`IMPLEMENTATION_EXAMPLES/deploy/nginx.conf.template` is MSP's production template with the domain parameterised and the recommended security headers added (clearly marked as additions).
