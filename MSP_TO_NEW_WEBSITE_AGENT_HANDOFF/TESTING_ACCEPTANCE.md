# Testing and Acceptance Criteria

What MSP tested, and the full acceptance suite for the new site. A release is **not** ready for approval until every MUST item passes or is explicitly waived by the user.

## 1. Test layers

| Layer | Tooling (MSP) | MSP scale | New-site requirement |
|---|---|---|---|
| Frontend unit/component | Vitest 4 via `ng test` (`@angular/build:unit-test`), jsdom, TestBed | 35 spec files (~124 cases); release report: 79/79 at the time | Every shared component, directive, pipe, service; every page's empty/loading state |
| Backend unit | Jest 29 + ts-jest | 21 spec files (~157 cases) | Guards, interceptors, config, DTOs, services, notifier, image variants |
| Backend HTTP-level | supertest with real guards and JWT strategy, in-memory repositories | `public-content-access.spec.ts` (35 cases) | Draft/preview rule for every content resource; role matrix for every write route |
| Integration (DB) | Jest + throwaway Postgres DB per run (`createDatabase/dropDatabase WITH (FORCE)`) | project-sync suite (18) | Migrations up/down on empty DB; repositories; uploads end to end |
| E2E | Playwright: desktop Chromium 1440×900, iPad WebKit, iPhone 13 WebKit, Pixel 7 Chromium | 136 passed / 4 skipped (platform branch, local + staging) | Specs in §3; refuses production URLs |
| Static validation | Node scripts over `dist/` | prerender SEO validator, sitemap check, nginx routing matrix | Same |
| Performance | Lighthouse 12, simulated mobile, median of 3, gzip on | see `SEO_PERFORMANCE_ACCESSIBILITY.md §2.2` | Budgets §2.3 there |
| Accessibility | Lighthouse a11y; manual | 95–96 | axe-core 0 serious/critical + manual keyboard/screen reader |
| Visual regression | Manual screenshot review (MSP) | — | Playwright `toHaveScreenshot` baselines (§4) |

## 2. Unit test patterns worth copying (from MSP)
- **No sample content:** showcase test mocks an empty API and asserts the empty-state text appears and sample project names don't.
- **Header:** logo `src`/`alt`, nav labels, mobile menu opens/closes on button, Escape and outside click.
- **Lightbox:** closed by default; `2 / 3` counter; no `<img>` in the dialog; labelled controls; wrap-around.
- **SeoService:** title format, canonical per edition, hreflang trio, JSON-LD single graph, noindex removes JSON-LD.
- **TranslationService / localizeUrl:** `/` ↔ `/ar`, `/about?x` ↔ `/ar/about?x`, hash handling.
- **ThemeService:** stored value wins, else media query, storage failure tolerated.
- **TransformInterceptor:** wraps plain payloads, passes paginated ones through.
- **Public-content access:** for each resource × {anonymous, anonymous+includeDrafts, editor+includeDrafts, expired token+includeDrafts} → expected visibility / 401.
- **Config:** production boot fails without required secrets.

## 3. E2E specs (Playwright)

`layout.spec` (from MSP): for every public page × {EN, AR}: status < 400; `<html lang dir>` correct; first `h1` visible and computed `direction` matches; no horizontal overflow (`scrollWidth ≤ innerWidth`); screenshot saved.

Add for the new site:
| Spec | Covers |
|---|---|
| `navigation.spec` | Header links, active state, mobile menu (open, Escape, outside click, link closes), language toggle keeps the page, theme toggle persists across reload without flash |
| `showcase.spec` | SC-01…SC-15 from `PROJECT_SHOWCASE.md §8` (use `page.clock` to control the 4s interval; `reducedMotion` context option) |
| `projects.spec` | Filters intersect, disabled chips, counter, URL params, card → detail, gallery → lightbox keyboard |
| `contact.spec` | Validation messages (EN/AR), honeypot rejection, success state, server 5/min limit, email captured by the mail catcher (staging) |
| `seo.spec` | Canonical/hreflang/JSON-LD/title per page; sitemap URLs all 200; 404 status for unknown EN/AR URLs; apex and trailing-slash redirects (against nginx) |
| `a11y.spec` | axe on all pages × languages × themes |
| `admin.spec` | Login, role-based nav, create draft → not public → publish → public, image upload + variants, settings edit reflected in footer, logout |
| `visual.spec` | Screenshot baselines §4 |

Projects: desktop-chromium 1440×900, tablet-webkit (iPad), mobile-webkit (iPhone 13), mobile-chromium (Pixel 7). Plus a 360px run for overflow.

## 4. Visual regression baselines
Capture `toHaveScreenshot` with `animations: 'disabled'`, `reducedMotion: 'reduce'`, masked live clock and dynamic dates, for:
- Home first viewport and full page: EN/AR × light/dark × desktop/mobile (8)
- Showcase: active panel 1, hovered panel 3, keyboard focus, mobile filmstrip (EN), RTL panel 1 (AR)
- Projects index (default + one filter), project detail top + gallery, lightbox open
- Services, About, Contact (form + success state), Insights list/article, Team, FAQ (one open), 404
- Mobile menu open (EN/AR)
- Component gallery page (all states)
Threshold: `maxDiffPixelRatio: 0.01`. Baselines are approved by the user along with the preview; any later diff needs re-approval.

## 5. Manual QA matrix (each release candidate)
| Dimension | Values |
|---|---|
| Language | EN, AR |
| Theme | light, dark, system |
| Viewport | 360, 390, 768, 834, 1024, 1280, 1440 |
| Browsers | Chrome, Safari macOS, Safari iOS (real device), Firefox, Samsung Internet (if audience warrants) |
| Input | mouse, keyboard only, touch |
| Motion | default, reduced |
| Network | Fast 4G throttled first load |
| Content | full CMS, empty CMS (fresh DB), API down at build |

## 6. Release acceptance checklist (MUST)

**Build & code**
- [ ] `npm ci && npm run build` succeeds for frontend and backend from a clean export of the release commit
- [ ] All unit, HTTP-level, integration and e2e suites pass; counts recorded
- [ ] `npm audit --omit=dev`: 0 high/critical
- [ ] No `console.error` or hydration warnings on any public page
- [ ] Secret scan clean; no `.env`, credentials or licensed font files in the repo unless permitted

**Design fidelity**
- [ ] Tokens implemented in the MSP roles; contrast rules met in both themes (table attached)
- [ ] Showcase behaves per `PROJECT_SHOWCASE.md` and the user signed off on it
- [ ] Motion per `MOTION_SYSTEM.md`; reduced motion verified
- [ ] Visual baselines approved

**Bilingual**
- [ ] BI-01…BI-10 (`RESPONSIVE_RTL.md`)
- [ ] Arabic copy reviewed by the user's nominated reviewer

**SEO**
- [ ] Prerender validator passes for every page (one H1, unique title/description, self-canonical, hreflang trio, one valid JSON-LD graph)
- [ ] Sitemap valid; all URLs 200; robots.txt references it
- [ ] Redirect and 404 matrix passes on the real nginx config

**Performance**
- [ ] Lighthouse budgets met (median of 3, production-equivalent compression)
- [ ] Images: every CMS image has variants; first showcase image `fetchpriority=high`; no image downloaded twice

**Accessibility**
- [ ] axe: 0 serious/critical; keyboard walkthrough done; skip link; focus management in menu/lightbox; showcase pause control

**Security & privacy**
- [ ] Drafts invisible publicly (tested); admin routes require auth; role matrix tested
- [ ] HTML security headers present; Swagger off; rate limits keyed by client IP; honeypot active
- [ ] Analytics loads only after consent; privacy policy approved by the user's counsel

**Content truth**
- [ ] Every number, client, testimonial, award, address and phone verified by the user (list attached)
- [ ] No sample/placeholder content reachable in production; seed cannot run in production

**Operations**
- [ ] Staging deploy of the exact commit verified
- [ ] Backups taken; rollback plan written and the rollback commit identified
- [ ] User approval for deployment recorded (date, scope)
