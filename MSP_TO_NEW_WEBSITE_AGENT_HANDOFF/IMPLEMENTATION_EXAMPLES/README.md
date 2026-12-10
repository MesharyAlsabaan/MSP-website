# Implementation Examples

Real source files from the MSP production commit (f742af7), **sanitized**: the domain is `example.com`, storage keys use `brand-`, the licensed Arabic font is renamed `Licensed Arabic Face` (font files are **not** included), the logo is `logo-144.png`, and brand copy in the hero and header is replaced with placeholders. Comments are kept, because they explain *why*.

They are **references to adapt**, not a drop-in project. Import paths reflect MSP's folder layout (`FRONTEND_ARCHITECTURE.md §2`), not this folder's flat layout. A few imported siblings are intentionally not included because they are thin or MSP-specific: `excluded-content`, `sector-pages`, `service-pages`, `AnalyticsService`, `ConsentService`, `LoadingService`, the vendor interceptor and the admin pages. Recreate them per the docs or drop those lines.

Contact values, places and people are replaced with obvious fakes (`+000000000001`, `City A`, `District A`, `Full Name`, `info@example.com`, `q=OFFICE_A`). Settings keys `cairo*` were renamed `officeB*`.

**These are MSP's files as shipped, including its flaws.** Search for these markers:
- `ADDITION`: something the new site needs that MSP lacks;
- `NEW-SITE FIX` / `NEW-SITE NOTE`: an MSP bug or risky default to change;
- `AS SHIPPED BY MSP`: insecure behaviour kept for reference.

Known unmarked divergences you must still implement from the docs:
- `contact.ts` has no honeypot, ARIA error linking or `autocomplete` (`COMPONENT_SPECIFICATIONS.md §3.4`);
- `footer.ts` and `contact.ts` hard-code contact fallbacks (remove them; hide empty rows);
- `cta.ts` hard-codes the "(10)" index;
- `projects.ts` doesn't sync filters to the URL or set `aria-pressed`;
- `header.ts` lacks the skip link and focus trap;
- the auth interceptors use localStorage (replace with the session design in `BACKEND_CMS.md §14.1`);
- `_themes.scss` has MSP's palette and no `accent-text`/`focus-ring`.

| Path | What it shows | Read with |
|---|---|---|
| `showcase-vanilla/index.html` | **Framework-neutral working build of the Project Showcase** with the required accessibility additions (pause control, focus/visibility pause, focus ring, list semantics, quick outgoing-caption fade, phone position counter). Open it directly in a browser. Verified with Playwright: 745/124 px panel geometry at 1440px, 4s advance, hover pause, RTL, no overflow at 390px, no console errors | `PROJECT_SHOWCASE.md` |
| `angular/sections/project-showcase.ts` (+ `.spec.ts`) | The production Angular showcase (prerender + TransferState hand-off, zone-less interval) and its "no sample content" test | `PROJECT_SHOWCASE.md` |
| `angular/sections/hero.ts` | Hero composition: meta row, 3-line LCP-safe headline, meta rail (placeholder copy) | `COMPONENT_SPECIFICATIONS.md §3.1` |
| `angular/sections/header.ts` | Sticky header, nav, toggles, mobile menu | `§2.1` |
| `angular/styles/_themes.scss`, `tailwind.css`, `styles.scss`, `index.html` | Token layer, Tailwind 4 `@theme` mapping, global rules (Arabic, title scale, grain, reveal keyframes, marquee, reduced motion), no-flash theme/lang script | `DESIGN_TOKENS.json`, `MOTION_SYSTEM.md` |
| `angular/core/translation.service.ts` | URL-based language, `pick()`, `localizeUrl`, `langGuard` | `RESPONSIVE_RTL.md` |
| `angular/core/seo.service.ts` | Title/meta/OG/Twitter, canonical, hreflang, single JSON-LD graph, breadcrumbs | `SEO_PERFORMANCE_ACCESSIBILITY.md` |
| `angular/core/public-content.service.ts`, `api.service.ts`, `app.config.ts`, `app.routes.server.ts` | Prerender data flow (TransferState snapshot, then refresh), server API origin, per-route render modes and prerender params | `FRONTEND_ARCHITECTURE.md §5–6` |
| `angular/core/app.routes.ts` | The route table mounted twice (`''` + `langGuard('en')`, `'ar'` + `langGuard('ar')`), admin with guards, legacy redirect | `RESPONSIVE_RTL.md §B1` |
| `angular/core/structured-data.ts`, `prerender-slugs.ts` | JSON-LD builders (Organization, WebSite, WebPage + breadcrumbs, ProfessionalService per office, Person) with placeholder facts; page-specific nodes (Service, Article, FAQPage, ItemList) are built in their page components; build-time slug lists | `SEO…md §1.1` |
| `angular/core/content.model.ts`, `taxonomy.ts`, `project-filter.ts`, `api.constants.ts` | View models (`L`, items, `CompanyInfo`), the three taxonomy axes, filter intersection + disabled-chip counting logic | `COMPONENT_SPECIFICATIONS.md §4.2` |
| `angular/core/auth.interceptor.ts`, `auth-refresh.interceptor.ts` | Bearer + refresh-once-and-retry (replace storage per §14.1; restrict the bearer to the API origin) | `FRONTEND_ARCHITECTURE.md §7` |
| `angular/sections/footer.ts`, `cta.ts`, `stats.ts`, `why-us.ts`, `featured-projects.ts`, `contact.ts` | Footer (settings-driven), CTA band, count-up stats band, sticky-heading principles list, featured cards, home enquiry form | `COMPONENT_SPECIFICATIONS.md §2.5, §3` |
| `angular/pages/home.ts`, `projects.ts`, `project-detail.ts` | Home composition + SEO call; projects index with sticky two-level filter; project detail (parallax cover, `##` body parsing, specs, gallery + lightbox, related, next) | `PAGE_ARCHITECTURE.md §3` |
| `deploy/docker-compose.prod.yml`, `Caddyfile` | Self-hosted topology: Caddy → nginx frontend → backend → Postgres (synchronize set to false for the new site) | `MASTER_AGENT_PROMPT.md §4` |
| `angular/core/build-sitemap.mjs` | Sitemap generated from prerendered HTML (canonical/noindex aware, hreflang, CMS lastmod) | `SEO…md §1` |
| `angular/core/asset-url.ts`, `responsive-image.ts`, `bidi.ts` | Image URL resolution, srcset builder, LTR isolation of numbers in Arabic | — |
| `angular/shared/*` | Button, Container, Section, SectionHeading, Lightbox (+spec), LangToggle, ThemeToggle, LocalClock (was "Riyadh clock"), ScrollReveal / CountUp / Parallax directives, loc / asset / srcset pipes | `COMPONENT_SPECIFICATIONS.md` |
| `backend/main.ts` | Bootstrap: prefix, helmet, CORS, pipes, interceptors, image-variant middleware, static uploads, Swagger (disable in prod on the new site) | `BACKEND_CMS.md §2` |
| `backend/transform.interceptor.ts`, `http-exception.filter.ts` | Response and error envelopes | `§5.1` |
| `backend/jwt-auth.guard.ts`, `roles.guard.ts`, `content-preview.ts` | Private-by-default auth, optional JWT on public routes, draft-preview rule | `§5.4` |
| `backend/public-content-access.spec.ts` | HTTP-level test of the draft-visibility rule (the model for security tests) | `TESTING_ACCEPTANCE.md` |
| `backend/base.entity.ts`, `localized.type.ts`, `project.entity.ts` | Entity conventions and bilingual jsonb fields | `§4` |
| `backend/uploads.controller.ts`, `image-variants.ts` | Slugified uploads and WebP variant generation and fallback (add magic-byte validation and SVG rejection on the new site) | `§6` |
| `deploy/nginx.conf.template` + `security-headers.conf` | Production nginx: caching, gzip, redirects, real 404s, `/api` proxy with re-resolving DNS, prerendered vs client routes; **plus** security headers (marked ADDITION, not in MSP) | `SEO…md §4` |
| `deploy/frontend.Dockerfile`, `backend.Dockerfile`, `docker-entrypoint.sh` | Multi-stage builds; envsubst of `PORT`, `BACKEND_URL`, `DNS_RESOLVER`. Add `COPY security-headers.conf /etc/nginx/snippets/` to the frontend image | `BACKEND_CMS.md §12` |
| `tests/playwright.config.ts`, `helpers.ts`, `layout.spec.ts` | 4-device Playwright projects, production-URL refusal guard (update the domain regex), EN/AR layout/overflow spec | `TESTING_ACCEPTANCE.md §3` |

**Licences:** these files are the MSP owner's code, provided to build the new company's site. Hanken Grotesk, IBM Plex Mono and IBM Plex Sans Arabic are OFL (free). The Arabic display face MSP uses is commercially licensed and is deliberately excluded. Choose and license the new company's own fonts.
