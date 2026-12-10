# Frontend Architecture

MSP's frontend as shipped (f742af7), with the corrections the new site should make. Code samples are in `IMPLEMENTATION_EXAMPLES/angular/`.

## 1. Stack (verified versions)

| Concern | Choice | Version |
|---|---|---|
| Framework | Angular, standalone components, signals, new control flow (`@if/@for`) | `^21.2` (installed 21.2.x; Angular CLI 21) |
| Rendering | `@angular/ssr` with **`outputMode: "static"`**: build-time prerender (SSG); no Node server in production | 21.2 |
| Styling | Tailwind CSS 4 via `@tailwindcss/postcss` (CSS-first `@theme`) + one global SCSS file | `^4.3` |
| HTTP | `HttpClient` + `withFetch()` + functional interceptors | — |
| Forms | Reactive forms | — |
| a11y primitives | `@angular/cdk` (installed, lightly used) | `^21.2.13` |
| Unit tests | Vitest through `@angular/build:unit-test`, jsdom | Vitest `^4.0.8`, jsdom `^28` |
| E2E | Playwright (on the platform branch; see `TESTING_ACCEPTANCE.md`) | — |
| Formatting | Prettier `^3.8`; `.editorconfig` | — |
| TypeScript | `~5.9.2`, strict | — |
| State management | **None** (signals + root services). NgRx was planned and dropped | — |
| i18n library | **None** (inline `{en, ar}` records). ngx-translate was planned and dropped | — |
| Animation library | **None** (CSS + 3 directives) | — |
| Runtime dependencies | angular/*, express (unused at runtime in static mode), rxjs, tslib | — |

**Recommendation for the new site:** use the same stack. It is proven, small (no UI kit), SEO-correct through prerendering, and every pattern in this package is written for it. If the user mandates another framework (Next.js, Astro, Nuxt…), keep the *patterns*: build-time prerender of every public page per language, a hydration-state hand-off, URL-based language, CSS-variable tokens with class-based dark mode, the same directive behaviours. `IMPLEMENTATION_EXAMPLES/showcase-vanilla/` shows the signature component without Angular.

## 2. Folder structure

```
FrontEnd/
├ angular.json                 builder @angular/build:application; outputMode static; budgets
├ .postcssrc.json              { "plugins": { "@tailwindcss/postcss": {} } }
├ nginx.conf.template          production web server (see SEO_PERFORMANCE_ACCESSIBILITY.md)
├ docker-entrypoint.sh         envsubst PORT / BACKEND_URL / DNS_RESOLVER → nginx
├ Dockerfile                   node:22-alpine build → nginx:1.27-alpine runtime
├ scripts/build-sitemap.mjs    post-build sitemap from the prerendered HTML
├ public/                      fonts/ (licensed Arabic: do not reuse), images/ (logo, og, favicons), robots.txt
└ src/
  ├ index.html                 fonts, theme-color metas, inline theme + lang/dir script
  ├ tailwind.css               @import "tailwindcss"; dark variant; @theme token map
  ├ styles.scss                global: tokens import, base, Arabic rules, type scale, grain, reveal, marquee, reduced motion
  ├ styles/themes/_themes.scss :root and .dark custom properties
  ├ main.ts / main.server.ts / server.ts
  ├ environments/environment(.prod).ts   apiUrl, ga4MeasurementId, (vendorApiUrl)
  └ app/
    ├ app.ts / app.config.ts / app.config.server.ts / app.routes.ts / app.routes.server.ts
    ├ core/
    │ ├ constants/api.constants.ts        API_URL, STORAGE_KEYS
    │ ├ data/                             static editorial data + taxonomy + allow-lists
    │ │   taxonomy.ts, service-pages.ts, sector-pages.ts, project-filter.ts, excluded-content.ts, admin-nav.ts …
    │ ├ guards/                           authGuard, roleGuard
    │ ├ interceptors/                     auth, authRefresh, error, loading
    │ ├ models/                           content.model.ts (L, ServiceItem, …), api-response.model.ts
    │ ├ seo/                              structured-data.ts, prerender-slugs.ts
    │ ├ services/                         api, public-content, translation, theme, seo, analytics, consent, auth, admin-api
    │ └ utils/                            asset-url.ts, responsive-image.ts, bidi.ts
    ├ layouts/                            main-layout (header, footer), admin-layout, auth-layout
    ├ pages/
    │ ├ home/home.ts + sections/<section>/<section>.ts (hero/project-showcase.ts …)
    │ ├ about/ services/ projects/ blog/ team/ careers/ faq/ contact/ legal/ not-found/
    │ └ admin/<entity>/<entity>-admin.ts, auth/login
    └ shared/
      ├ directives/                       scroll-reveal, count-up, parallax
      ├ pipes/                            loc, asset, srcset
      └ ui/                               button, container, section, section-heading, lightbox,
                                          lang-toggle, theme-toggle, riyadh-clock, consent-banner, image-upload
```
Spec files sit beside their source (`*.spec.ts`). MSP: 35 frontend spec files.

## 3. Coding conventions (as practised)

1. **Standalone + OnPush everywhere**; `inject()` instead of constructor parameters; signal `input()`/`model()`; `computed()` for derived state.
2. **Inline templates**; component styles are almost never used. All styling is utility classes on tokens (the budget is 4 kB warning / 8 kB error per component style).
3. **Bilingual copy in the component**: `protected readonly t = { key: { en: '…', ar: '…' } }`, rendered with `i18n.pick(t.key)`.
4. **Links** always pass through `| loc`.
5. **SSR-safety:** never touch `window`, `document`, `localStorage` or `matchMedia` outside `isPlatformBrowser`/`afterNextRender`; storage access wrapped in try/catch.
6. **Timers and scroll listeners** run in `NgZone.runOutsideAngular` and write signals or styles only.
7. **Data access** only through `PublicContentService` (public) or `AdminApiService` (CMS), never `HttpClient` in a component.
8. **No sample content at runtime:** `core/data/projects.ts` still holds MSP's original sample objects as types/fallback reference, but components never render them. A unit test asserts that the showcase shows the empty state instead of sample names. Replicate that test.
9. **Comments explain why** (most files open with a doc comment giving the reasoning, e.g. why the reveal uses `getBoundingClientRect` and not IntersectionObserver). Keep this habit; the new agent's successor will need it.
10. **Arbitrary Tailwind values** are acceptable for one-offs (`max-w-[1200px]`, `tracking-[0.18em]`), but repeated values should become `@theme` tokens. MSP repeats the easing curve inline. Add `--ease-editorial` on the new site.

## 4. Theming

- `_themes.scss` defines `:root` (light) and `.dark` custom properties (`DESIGN_TOKENS.json → color`).
- `tailwind.css` maps them into Tailwind's theme: `--color-bg: var(--bg)` …, so utilities like `bg-surface`, `text-muted`, `border-hairline`, `bg-scrim/85` exist and opacity modifiers work. Dark mode is `@custom-variant dark (&:where(.dark, .dark *))`.
- Switching theme = toggling one class; no duplicated `dark:` colour utilities are needed except for intentional differences (logo invert, stats-band border, partner tile background).
- The inline script in `index.html` sets `.dark` before first paint from `localStorage['<brand>-theme']` or `prefers-color-scheme`.

## 5. Routing, languages and rendering

- `app.routes.ts`: the `publicPages` array is mounted under `''` (`langGuard('en')`) and `'ar'` (`langGuard('ar')`) inside `MainLayout`. `admin` (with `authGuard`, per-route `roleGuard`) and `auth` sit outside. Every page is `loadComponent` (lazy).
- `app.routes.server.ts`:
  - `**` → `RenderMode.Prerender`.
  - `projects/:slug`, `blog/:slug` (+ `ar/…`) → prerender with `getPrerenderParams` fetching slugs from the live API at build (`PRERENDER_API_ORIGIN`), `PrerenderFallback.Client`.
  - Sector and service routes → prerender from allow-lists or computed eligible sets, `PrerenderFallback.None` (a real 404 otherwise).
  - `admin/**`, `auth/**`, `vendors/**` → `RenderMode.Client`.
- `app.config.ts`: `provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }))`; `provideClientHydration(withEventReplay(), withNoHttpTransferCache())`; `provideHttpClient(withFetch(), withInterceptors([...]))`.
- Output: `dist/FrontEnd/browser/` holds `index.html` per route (`about/index.html`, `ar/about/index.html`, …) plus `index.csr.html` (the client-only shell used for admin and unknown detail slugs).

## 6. Data flow (public pages)

```
Component ──► PublicContentService.projects()
                │  list(path, params, view)   → unwraps {data,total,…}
                │  one(path)                  → unwraps {data}
                ▼
        prerendered(key, source)
          server:   source.pipe(timeout(8000), tap(v => TransferState.set('content:'+key, v)))
          browser, first (hydrating) render with snapshot:
                    concat(of(snapshot), source.pipe(catchError(() => EMPTY)))   ← render cached, then refresh
          browser, later navigations: source
                ▼
             ApiService (server: absolute PRERENDER_API_ORIGIN + /api; browser: same-origin /api)
```
- Why: the prerendered HTML contains real content (SEO), hydration matches it (no flicker), and CMS edits after the deploy still appear without a rebuild.
- `withNoHttpTransferCache()` is deliberate: the automatic cache would inline every API response, including ones a page never renders. Instead `prerendered()` stores **only the responses the page actually requested**. Be precise about what that means: on MSP's home page, `projects?pageSize=100` is still inlined in full (slimmed by `listView`, which empties description, gallery, specs and services, but keeps every published project), plus the showcase's own 4-item slim key. **New site:** request only what a page renders (`featured=true&pageSize=4` for the showcase, `pageSize=4` for the home grid) and keep list views slim, so the home HTML stays within budget as the catalogue grows.
- A slow or failed API during the build never fails the build: the page renders its empty or skeleton state and the browser fetches.

## 7. HTTP interceptors

| Order | Interceptor | Role |
|---|---|---|
| 1 | `authInterceptor` | Adds `Authorization: Bearer <localStorage token>` in the browser to **every** request except vendor-portal URLs. **Fix on the new site:** attach it only to requests whose URL starts with the API base, so a token can never leak to a third-party host |
| 2 | `authRefreshInterceptor` | On 401: refresh tokens once and retry; on failure log out. Skips login/refresh |
| 3 | `errorInterceptor` | Logs `[API] status METHOD url — message` to the console and rethrows (toasts were planned, never built). Components handle errors themselves (empty state / inline message) |
| 4 | `loadingInterceptor` | Reference-counts in-flight requests in `LoadingService` (start/stop with `finalize`) |
| 5 | `vendorInterceptor` | MSP-specific vendor portal; omit |

## 8. Build, budgets and environments

- `npm run build` = `ng build && node scripts/build-sitemap.mjs`.
- Budgets: initial bundle 500 kB warn / 1 MB error; component styles 4 kB / 8 kB.
- `environment.prod.ts`: `apiUrl: '/api'` (same origin via nginx), `ga4MeasurementId: ''` (analytics off until set **and** the privacy policy covers it).
- `environment.ts` (dev): `apiUrl: 'http://localhost:3000/api'`; the frontend runs on `:4200` (`ng serve`).
- Build-time env: `PRERENDER_API_ORIGIN` (where the prerender fetches content). Point it at **staging** for preview builds and at production only for the production build.
- **Hard-coded origins to parameterise on the new site** (MSP has `https://www.msp.sa` literals in `structured-data.ts` `ORIGIN`, `api.service.ts`, `prerender-slugs.ts`, `build-sitemap.mjs` and the nginx apex redirect): put the canonical origin in one config constant and read it everywhere.

## 9. Admin CMS (frontend)

- Client-rendered under `/admin`, protected by `authGuard`; `roleGuard(...roles)` per screen; nav items filtered by role (`core/data/admin-nav.ts`).
- One screen per entity: list (includes drafts via `includeDrafts=true` / `includeInactive=true`) + create/edit form with bilingual field pairs, `ImageUploadField`, publish/featured toggles and sort order.
- Messages inbox, Settings (company info), Users (super admin).
- The project form shows **SEO checks** (`project-seo-checks.ts`): title/summary present in both languages, alt-ready cover, gallery count, taxonomy set.
- Tokens are stored in `localStorage` (MSP). **Decision for the new site (mandatory):** refresh token in an `HttpOnly; Secure; SameSite=Strict` cookie, access token in memory, server-side sessions with rotation and revocation, as designed in `BACKEND_CMS.md §14.1`. Admin screens are specified in `BACKEND_CMS.md §14.2`.

## 10. Analytics and consent

- `AnalyticsService.configured` is true only when `ga4MeasurementId` is set. `init()` loads gtag **only after consent is granted**.
- `ConsentService` stores `granted | denied | null` and supports `reset()` from the footer.
- Events: `generate_lead` (form success), contact-option clicks. **No PII in events.**
