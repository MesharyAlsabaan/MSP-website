# Backend, Content Models, API and CMS

The MSP backend as shipped in production (f742af7), followed by **required corrections** for the new site. Every "MSP:" statement was verified in source; inferences are marked. Sanitized code is in `IMPLEMENTATION_EXAMPLES/backend/`.

## 1. Stack

| Concern | MSP production | New site |
|---|---|---|
| Runtime | Node 22 (Docker `node:22-alpine`) | same |
| Framework | NestJS 10.4 (`@nestjs/core` 10.4.22) | **NestJS 11** (MSP upgraded on its platform branch) |
| ORM / DB | TypeORM 0.3 + PostgreSQL 16 (dev compose); production host runs Postgres 18 | same |
| Validation | class-validator 0.14 + class-transformer, global `ValidationPipe({ whitelist, transform, enableImplicitConversion })` | same, plus `forbidNonWhitelisted: true` on admin routes |
| Auth | `@nestjs/jwt` + passport-jwt, bcryptjs (cost 10) | same + server-side sessions (below) |
| Rate limit | `@nestjs/throttler` 6 | same, keyed by real client IP |
| Security headers | helmet 7 (API only) | helmet + HTML headers at nginx |
| Images | sharp 0.34 (responsive WebP variants) | same |
| Mail | nodemailer 6 (enquiry alerts) | same |
| Docs | Swagger at `/api/docs` (public in MSP prod) | Swagger **off in production** |
| Tests | Jest 29 + ts-jest + supertest; Postgres integration harness | same |

One process serves the public API and the CMS API under the global prefix `/api` (`API_PREFIX`).

## 2. Bootstrap (`src/main.ts`)
1. `NestFactory.create<NestExpressApplication>(AppModule)`; `setGlobalPrefix('api')`.
2. `helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })`.
3. `enableCors({ origin: CORS_ORIGIN.split(','), credentials: true })`. Production is same-origin through nginx anyway.
4. Global `ValidationPipe`, `LoggingInterceptor` → `TransformInterceptor`, `AllExceptionsFilter`.
5. The image-variant middleware is mounted at `/api/uploads/_w`; static originals at `/api/uploads/`.
6. Swagger at `/api/docs`.
7. `listen(PORT ?? 3000, '::')`: dual-stack bind (required for Railway private networking).

`AppModule` imports `ConfigModule` (global, `configuration.ts`), `TypeOrmModule.forRootAsync`, `ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }])` and the feature modules Auth, Users, Projects, Services, Team, Testimonials, Partners, Blog, Contact, Settings, Uploads (+ MSP-specific ProjectSync). Global guards in order: `JwtAuthGuard` → `RolesGuard` → `ThrottlerGuard`.

`configuration.ts` uses a `secret(name, devDefault)` helper that **throws at boot in production** when `DB_PASSWORD`, `JWT_SECRET`, `JWT_REFRESH_SECRET` or `SEED_ADMIN_PASSWORD` is missing. Keep this.

## 3. Environment variables (names only)

| Group | Variables |
|---|---|
| Server | `NODE_ENV`, `PORT`, `API_PREFIX`, `CORS_ORIGIN`, `PUBLIC_URL` |
| Database | `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `DB_SYNCHRONIZE` (**must be `false` in production on the new site**) |
| Auth | `JWT_SECRET`, `JWT_EXPIRES_IN` (15m), `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN` (7d), optional `JWT_PRIVATE_KEY`/`JWT_PUBLIC_KEY` (RS256), `JWT_ISSUER`, `JWT_AUDIENCE` |
| Seed | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` |
| Uploads | `UPLOAD_DIR` (relative to cwd, default `uploads`), `MAX_UPLOAD_MB` (5) |
| Mail | `SMTP_HOST`, `SMTP_PORT` (465), `SMTP_SECURE` (true), `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `INQUIRY_NOTIFY_TO` (comma list; alerts are off unless all are set) |
| Frontend build | `PRERENDER_API_ORIGIN` |

Document every variable in `.env.example` (MSP's example omitted several). Never commit `.env`.

## 4. Data model

### 4.1 Conventions
- Every entity extends `BaseEntity`: `id uuid PK`, `created_at`, `updated_at`.
- **Bilingual fields = one `jsonb` column `{ "en": string, "ar": string }`** (`Localized` class with `@IsString() en/ar`). No `titleEn`/`titleAr` columns. The frontend type `L` mirrors it.
- Snake_case column names via `name:`; camelCase TS properties.
- **No foreign keys between content entities.** Images are strings (`cover`) or `jsonb string[]` (`gallery`); blog → project is a slug string. This keeps the CMS simple; the trade-off is no referential integrity, so validate slugs in the service layer.
- Unique `slug` on projects, services and blog posts. MSP validates only `@IsString()`. **New site: enforce `^[a-z0-9]+(?:-[a-z0-9]+)*$`** and generate it from the English title in the admin, editable.
- Visibility: `status` enum (`draft|published`) on projects and blog; `published` boolean on services and testimonials; `active` boolean on team and partners. **New site: standardise on `status: draft|published` for every public entity.**
- Ordering: `sort_order int` ASC, then `created_at DESC` (blog: `published_at DESC NULLS LAST`).

### 4.2 Entities
**projects**
| Column | Type | Default |
|---|---|---|
| slug | varchar unique | — |
| no | varchar | `'00'` |
| title | jsonb L | — |
| typology | jsonb Term `{key,en,ar}` | — (legacy single category) |
| design_categories | jsonb Term[] | `[]` |
| sectors | jsonb Term[] | `[]` |
| disciplines | jsonb Term[] | `[]` |
| location | jsonb L | — |
| year | varchar | `''` |
| cover | varchar | `''` |
| gallery | jsonb string[] | `[]` |
| summary | jsonb L | — |
| description | jsonb L[] (paragraphs; `## ` prefix = heading) | `[]` |
| specs | jsonb `{label:L, value:L}[]` | `[]` |
| services | jsonb L[] (legacy scope) | `[]` |
| client_name, project_url | varchar | `''` |
| status | enum draft/published | published (**new site: default draft**) |
| featured | bool | false |
| sort_order | int | 0 |

Taxonomy keys are fixed lists duplicated in backend `modules/projects/taxonomy.ts` and frontend `core/data/taxonomy.ts`. **New site: one shared source** (a JSON file both import, or `GET /api/taxonomy`).

**services:** slug, title L, short_description L, full_description L, icon (image path), featured, sort_order, published.
**team_members:** name (string), title L, bio L, photo, email, phone, linkedin, sort_order, active.
**testimonials:** client_name, role L, quote L, photo, rating int (1–5), sort_order, published.
**partners:** name, logo, url, sort_order, active.
**blog_posts (Insights):** slug, title L, category, excerpt L, body L (plain text, no HTML), cover, gallery string[], author, related_project_slug, status, published_at timestamptz null, seo_title L null, seo_description L null, sort_order.
**contact_messages:** name, email, phone, subject, message text, read bool.
**newsletter_subscribers:** email unique, active.
**settings:** key unique, value jsonb (any). Keys used: `companyName` L, `tagline` L, `phone`, `whatsapp`, `email`, `addressEn`, `addressAr`, `mapUrl`, per-office extras, `workingHours` L, `social {linkedin, instagram, x}`.
**users:** email unique, name, password_hash (`select: false`), role enum, active.

Roles: `SUPER_ADMIN` (everything; always passes), `CONTENT_MANAGER` (content + messages + settings + delete), `EDITOR` (create/update content). MSP also has `VENDOR_REVIEWER` (MSP-specific).

### 4.3 Migrations (**do this differently**)
MSP production relies on `DB_SYNCHRONIZE=true` to create the content tables and has **no baseline migration** for the website database. `migrationsRun: true` executes before synchronize, so two later migrations assume tables and extensions that do not exist on an empty database (inferred from code order; the MSP team later added a baseline on its platform branch and hit a rollback hazard when synchronize ran against a migrated DB).

**New site rules:**
1. Write a **baseline migration** generating the full schema (`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"` first).
2. `synchronize: false` in every environment except throwaway unit-test databases.
3. Every schema change = a generated migration with a working `down()`, reviewed in the diff.
4. Add a read-only `schema:check` script that compares entities with the live schema and fails on drift (MSP built one on its platform branch).
5. Test migrations on an empty DB **and** on a copy of production-like data, up and down.

## 5. API

### 5.1 Envelope
- Success: `{ "data": <payload|null> }`. Paginated lists: `{ "data": [...], "total": n, "page": p, "pageSize": s }` (passed through untouched by `TransformInterceptor`).
- Error (`AllExceptionsFilter`): `{ "statusCode", "error", "message": string|string[], "path", "timestamp" }`; no stack traces; 500s logged with stack.
- Pagination query: `page` (≥ 1, default 1), `pageSize` (1–100, default 12), `search` (ILIKE over title en/ar, slug or name).

### 5.2 Content endpoints (same pattern for each resource)
| Method & path | Auth | Behaviour |
|---|---|---|
| `GET /api/<res>` | Public (+ optional JWT) | Paginated, **published/active only** unless a content-staff JWT is present and `includeDrafts=true` / `includeInactive=true` |
| `GET /api/<res>/slug/:slug` | Public (+ optional JWT) | 404 if not published (unless previewing) |
| `GET /api/<res>/:id` (uuid) | Public (+ optional JWT) | same |
| `POST /api/<res>` | CONTENT_MANAGER, EDITOR | create |
| `PUT /api/<res>/:id` | CONTENT_MANAGER, EDITOR | update (`PartialType` DTO); drafts editable |
| `DELETE /api/<res>/:id` | CONTENT_MANAGER | delete |

Resources: `projects` (filters `typology`, `featured`), `services` (`featured`), `team`, `testimonials`, `partners`, `blog` (`category`).

### 5.3 Other endpoints
| Endpoint | Auth | Notes |
|---|---|---|
| `POST /api/auth/login` | Public | `{accessToken, refreshToken, user}`; email normalised; 401 "Invalid credentials" for every failure |
| `POST /api/auth/refresh` | Public | body `{refreshToken}` |
| `GET /api/auth/me` | JWT | |
| `/api/users` CRUD | SUPER_ADMIN | password hash never selected |
| `POST /api/contact` | Public, **5/min** | enquiry → DB → async email alert |
| `POST /api/contact/subscribe` | Public, 5/min | newsletter |
| `GET /api/contact`, `PATCH /api/contact/:id/read`, `DELETE /api/contact/:id`, `GET /api/contact/subscribers` | CONTENT_MANAGER | inbox |
| `GET /api/settings` | Public | **all** settings as one object (never store secrets in settings) |
| `GET /api/settings/:key` | Public | |
| `PUT /api/settings/:key` `{value}` | CONTENT_MANAGER | upsert |
| `DELETE /api/settings/:key` | SUPER_ADMIN | |
| `POST /api/uploads` (multipart `file`) | CONTENT_MANAGER, EDITOR | `{filename, url:'/api/uploads/<name>', size}` |
| `GET /api/uploads/<file>`, `/api/uploads/_w/<base>.<w>.webp` | Public | static + variant middleware |

### 5.4 Public preview rule (security-critical; keep exactly)
`JwtAuthGuard` runs globally. On `@Public()` routes:
- no `Authorization` header → anonymous;
- header present → try to authenticate, swallow failure;
- if still anonymous **and** the query asks for drafts/inactive → **401 "Session expired"** (so the admin's refresh interceptor retries with a fresh token instead of silently getting published-only data);
- controllers pass `canPreviewContent(user)` (true for SUPER_ADMIN, CONTENT_MANAGER, EDITOR) to services, which only then honour `includeDrafts`/unpublished slug lookups.

MSP shipped this as a security fix after discovering public endpoints returned drafts. Its HTTP-level test (35 cases, 18 failed on the old code) is the model: `IMPLEMENTATION_EXAMPLES/backend/public-content-access.spec.ts`.

## 6. Uploads and responsive images
- `POST /api/uploads`: multer disk storage in `UPLOAD_DIR`; **filename = slugified original name** (lowercase, non-alphanumerics → `-`, ≤ 120 chars, `-2`, `-3` suffix on collision, never overwrite). Good for SEO and stable URLs.
- Size limit `MAX_UPLOAD_MB` (5 MB) + nginx `client_max_body_size 10M`.
- After saving, `generateVariants()` writes **WebP copies at 640, 1024, 1600 and 2400px** (`quality 82, effort 5, smartSubsample`, EXIF `rotate()`, `withoutEnlargement`; a width is generated only if < 90% of the original width) to `uploads/_w/<base>.<w>.webp` via temp file + rename. A failure is logged, not fatal.
- `/api/uploads/_w/*` middleware: serves the copy with `Cache-Control: public, max-age=31536000, immutable`; if the copy is missing, serves the original with `max-age=300` and queues background generation (self-healing).
- Backfill script `images:variants -- --dry-run` then `images:variants`.
- Frontend `VARIANT_WIDTHS` **must equal** backend widths.
- **New-site corrections:**
  - validate by magic bytes (`file-type`) and MIME, not just the extension;
  - **reject SVG** for editors (or sanitise it server-side);
  - strip EXIF GPS from originals;
  - put uploads on a **persistent volume** and back it up.

## 7. Enquiry flow
1. The form posts `{name, email, phone?, subject?, message}`. DTO: name 2–120, email `IsEmail`, phone ≤ 40, subject ≤ 160, message 5–4000; unknown fields stripped.
2. Saved to `contact_messages`; the response returns immediately.
3. `InquiryNotifier` sends a plain-text alert (nodemailer) with `replyTo` = enquirer, a header-safe subject `New website enquiry — <service> — <name>`, the local time zone and a link to `/admin/messages`. It never throws; it is disabled unless all SMTP vars and `INQUIRY_NOTIFY_TO` are set. The transport is injectable for tests.
4. The frontend fires `generate_lead` (only with analytics consent).

**New-site corrections:**
- add a **honeypot** field and a minimum fill time (reject < 3s);
- optionally Cloudflare Turnstile (with user approval, since it is a third party);
- key rate limits by real client IP;
- send an auto-acknowledgement email only if the user wants one;
- record consent/privacy-notice version with the message;
- define a retention period for messages and implement deletion.

## 8. Authentication and authorisation
- Login → access token (15m) + refresh token (7d), HS256 (RS256 when a key pair is set), payload `{sub, email, role, name}`, issuer/audience pinned, bcrypt cost 10, password min 8.
- The global `JwtAuthGuard` makes **everything private by default**; `@Public()` opts out. `RolesGuard` reads `@Roles(...)`; SUPER_ADMIN always passes.
- Frontend sends the `Authorization` header (no cookies).

**Gaps in MSP production, fix from day one on the new site** (MSP fixed most on its unreleased platform branch):
1. Refresh tokens are stateless and not revocable, and refresh does not re-check `active`. → **Server-side sessions, designed in §14.1** (mandatory; this supersedes the localStorage option mentioned in `FRONTEND_ARCHITECTURE.md §9`).
2. No login-specific throttle. → 10/min per IP on `/auth/login`.
3. The throttler tracks `req.ip`, which behind a proxy is the proxy (all visitors share one bucket). → `app.set('trust proxy', <hops>)` + a custom `getTracker` (`CF-Connecting-IP` only from Cloudflare ranges, else `X-Real-IP` set by nginx).
4. Swagger public in production → disable when `NODE_ENV=production`.
5. Consider bcrypt cost 12 or argon2id.

## 9. Settings-driven contact info
The footer, contact page and home contact section read `GET /api/settings`. MSP components hard-code fallback contact values; **the new site must not**. Missing settings hide their row, and the admin dashboard shows a "settings incomplete" warning.

## 10. CMS (admin) requirements checklist
- [ ] Login, logout, session expiry handling, role-filtered navigation
- [ ] CRUD for projects, services, team, testimonials, partners, insights, with bilingual field pairs side by side (EN | AR, the AR field `dir="rtl"`)
- [ ] Draft/published, featured, sort order, slug (validated, generated)
- [ ] Image upload with preview, replace, clear; gallery ordering
- [ ] Taxonomy pickers from the shared list
- [ ] SEO checklist per item (titles/descriptions both languages, alt-ready images, taxonomy)
- [ ] Preview of drafts (authenticated `includeDrafts`)
- [ ] Messages inbox (read/unread, delete, export CSV)
- [ ] Settings (company info, per office)
- [ ] Users and roles (super admin)
- [ ] **Rebuild trigger:** detail pages and the sitemap are prerendered at build time, so publishing new content requires a frontend rebuild. "Publish site changes" button + deploy hook, specified in §14.3.

Screen-by-screen admin spec: §14.2. Sessions: §14.1.

## 11. Seed data
MSP's `seed.ts` seeds an admin plus **sample** projects, testimonials and partners, and those samples once reached the production database. **New site:** the seed creates only the super admin, settings keys with empty values and the taxonomy; refuse to run against production (`NODE_ENV=production` guard). Sample content lives in test fixtures only.

## 12. Deployment topology (MSP)
```
Browser ──► (CDN / Cloudflare, optional) ──► Frontend container: nginx 1.27
                                              ├ static prerendered HTML + hashed assets
                                              └ /api/* ──proxy──► Backend container (NestJS :3000)
                                                                   ├ PostgreSQL
                                                                   └ uploads volume
```
- **Hosting:** MSP runs both containers on Railway (production builds from the main branch of the production GitHub repository) with a separate **staging** project (Postgres, backend, frontend with basic auth + `noindex`, and a mail catcher so no real email leaves staging).
- An alternative self-hosted path exists: `docker-compose.prod.yml` + Caddy (automatic TLS, apex → www).
- Release order: backend first (and migrations), then the frontend (whose build prerenders from the live API).
- Details in `DEVELOPMENT_WORKFLOW.md` and `SEO_PERFORMANCE_ACCESSIBILITY.md` (nginx).

## 13. MSP-specific subsystems (do not reproduce unless asked)
- **Supplier portal:** supplier registration and qualification on a separate service with its own database.
- **Document archiving:** an internal job that files approved supplier documents and registers.
- **Folder-based project publishing:** a scheduled job that publishes projects from a shared cloud folder (folder name = facts; AI-assisted bilingual summaries rejected if they add numbers or claims; perceptual de-duplication of images), then triggers a frontend rebuild and verifies the live sitemap.

These show the depth possible; mention them to the user as optional ideas only.

**Legacy slug note:** MSP has one uppercase legacy slug (`/projects/<OLD>` → 301 → `/projects/<NEW>` in nginx and the router). The lowercase slug rule in §4.1 applies to the new site from day one; it has no legacy to carry.

## 14. Designs MSP production does not have (required on the new site)

### 14.1 Server-side sessions (decision: mandatory)
```
auth_sessions
  id uuid PK · user_id uuid FK→users ON DELETE CASCADE · created_at · last_used_at · expires_at
  refresh_hash varchar(64)        -- SHA-256 of the current refresh token (never store the token)
  pwv varchar(16)                 -- fingerprint of users.password_hash + role + active at issue time
  user_agent varchar(200) · ip inet · revoked_at timestamptz null · revoked_reason varchar(40) null
```
- **Login:** create a session; access token (15 min, claims `sub, sid, role, pwv`); refresh token = random 256-bit value, returned in an **`HttpOnly; Secure; SameSite=Strict; Path=/api/auth` cookie**. The access token is kept **in memory** in the admin app, not localStorage.
- **Refresh** (`POST /api/auth/refresh`, cookie only): look up by hash. If it is unknown or revoked → 401, and if the hash matches a *previous* token of that session (reuse), revoke the whole session. Re-check `user.active` and recompute `pwv`; a mismatch revokes the session. **Rotate**: issue a new refresh token, store its hash and keep the previous hash for reuse detection.
- **Every authenticated request:** the JWT strategy loads the session by `sid` (cache it for ≤ 30s) and rejects it if revoked or if `pwv` differs. Password change, deactivation or role change therefore take effect immediately.
- **Logout** revokes the session and clears the cookie. **Admin "sign out user"** revokes all of a user's sessions.
- **CSRF:** the refresh/logout endpoints accept only the SameSite=Strict cookie plus a custom header (`X-Requested-With: admin`); all other API calls use the in-memory bearer token.
- **Tests:** rotation, reuse detection, revocation on password/role change, expiry, logout.

### 14.2 Admin CMS screens
All admin screens share one layout: a 240px left sidebar (role-filtered nav, logo, user menu) and a content area with a 64px top bar (page title, primary action). Tokens and type are the same as the public site; the density is higher (`text-sm`, 40px table rows, hairline tables).

| Screen | Layout | Key behaviour |
|---|---|---|
| Login | Centred 400px card on `surface`, email + password, error line | 10/min throttle; generic error; redirect to the originally requested admin URL |
| Dashboard | 4 stat tiles (unread messages, drafts, published projects, "settings incomplete" warnings) + a recent-messages list + a "Publish site changes" panel (§14.3) | Tiles link to filtered lists |
| Entity list (projects, services, team, testimonials, partners, insights) | Search, status filter (All/Draft/Published), table: thumbnail, title (EN), status pill, featured star, sort order, updated, actions | Drag or number to reorder; bulk publish/unpublish |
| Entity editor | Two columns on ≥ 1024px: **EN fields left, AR fields right** (AR inputs `dir="rtl" lang="ar"`); below, the shared fields (slug, taxonomy pickers, images, specs, status, featured, sort) | Slug generated from the EN title, editable, validated live; image fields with upload/preview/replace/clear; gallery drag-reorder; "SEO checklist" side panel (both titles and summaries present, cover set, ≥ 3 gallery images, taxonomy set, alt-ready); Save draft / Publish / Preview buttons; unsaved-changes guard |
| Preview | Opens the public route in a new tab with `?preview=1`. The public page, seeing a staff session, fetches with `includeDrafts=true` (client-rendered, `noindex`, a "Preview: draft" ribbon) | Never cached by nginx (`Cache-Control: no-store` on `?preview=1`); never prerendered |
| Messages | Inbox table (unread bold), detail drawer, mark read/unread, delete, CSV export | Retention notice per the privacy policy |
| Settings | Grouped forms: company (name/tagline EN/AR), offices (repeatable: address EN/AR, phone, map URL, coordinates, hours), contact (email, WhatsApp), social (only confirmed) | Shows which public elements each field feeds |
| Users | Table + invite form; role select; deactivate; "sign out everywhere" | SUPER_ADMIN only |

### 14.3 "Publish site changes" (rebuild hook contract)
Detail pages and the sitemap are prerendered at build time, so CMS changes need a frontend rebuild.
- **Backend:** `POST /api/site/rebuild` (CONTENT_MANAGER) → calls the hosting provider's deploy hook URL from the env var `FRONTEND_DEPLOY_HOOK_URL` (secret, server-side only) with no body, and records a row in `site_builds (id, requested_by, requested_at, provider_response, status)`. It is debounced: one build at a time; a second request within 10 minutes is queued.
- **Admin:** the dashboard panel shows "N changes since last build" (count of records with `updated_at` > last successful build) and the button. After the build, the backend can verify by fetching `/sitemap.xml` from the live site and checking the newest slug appears (a content marker, not just HTTP 200).
- **Optional:** a nightly scheduled rebuild if there are changes.
- **Without a deploy hook** (self-hosted Compose): run the frontend build on the server via a small authenticated webhook receiver, or document a manual `docker compose build frontend && up -d` step for the user.
