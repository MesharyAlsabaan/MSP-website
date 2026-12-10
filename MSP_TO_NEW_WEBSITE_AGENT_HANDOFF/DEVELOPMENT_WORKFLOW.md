# Development Workflow

The method used to build and improve MSP, made explicit. MSP's owner enforced it strictly: **every step is previewed locally and approved before the next; nothing is committed, pushed or deployed without explicit approval; nothing is invented.**

```
Research → Architecture → Design System → Components → Pages → Integration
        → Testing → Local Preview → User Approval → Deployment (→ Verification → Report)
```
Each arrow is a **gate**: you stop, show evidence, and wait for the user.

---

## Phase 0: Intake (before writing any code)
1. Fill the configuration block in `MASTER_AGENT_PROMPT.md §1` with the user. **Ask; never assume.**
2. Collect assets: logo (vector), brand colours (if any), fonts (with licences), photography (with rights), real project/service/team data, contact details, domain, hosting preference.
3. List every missing fact as an **open question** with an ID (Q1, Q2…). These become the "pending verification" list attached to every preview.
4. Agree the scope: pages, languages (default EN + AR), CMS needs, integrations, launch date.

**Gate 0:** the user confirms the configuration and the scope list.

## Phase 1: Research
- Study the company: services, audience, competitors (3–5), how customers search (keywords in **each** language; Arabic search phrasing differs from translated English).
- Content inventory: what exists, what must be written, who approves it.
- Decide which MSP patterns fit (showcase for signature work, ruled lists, stats band only with verified numbers…).

**Deliverable:** a short research brief + keyword map per language + page list. **Gate 1.**

## Phase 2: Architecture
- Write a **spec** (`docs/specs/YYYY-MM-DD-<topic>.md`) with: Status ("Draft — awaiting user review"), Goals, Non-goals, Decisions log (a row for each decision the user made), Stack, Routes and rendering mode table, Data model, API, SEO plan, Testing and verification. MSP's specs followed this structure.
- Then an implementation **plan** (`docs/plans/…`) broken into tasks: files touched, interfaces consumed/produced, checkbox steps, a "Pause for review" checkpoint at the end of each task, and global constraints (no commits without approval, no invented content, TDD).

**Gate 2:** the user approves the spec. Plans are updated, not silently changed.

## Phase 3: Design system
1. Derive the palette in MSP's token roles (`DESIGN_TOKENS.json`); check every pair against the contrast rules in **both** themes. Present a token sheet (a single local HTML page showing colours, type scale, buttons, chips, eyebrow, ruled list and a card in light and dark, EN and AR).
2. Choose licence-clean fonts in the two roles plus an Arabic face; check Arabic shaping, digits and weights.
3. Implement `_themes.scss`, `tailwind.css` (`@theme`), `styles.scss` (global rules, Arabic rules, title scale, grain, reveal, reduced motion), `index.html` (fonts, theme-color metas, inline theme/lang script).

**Gate 3:** the user approves the token sheet. (Show it at 390px and 1440px.)

## Phase 4: Components
Build in this order, each with its unit test: Container, Section, SectionHeading, Button, LangToggle, ThemeToggle, Header (+ mobile menu), Footer, ScrollReveal/CountUp/Parallax directives, loc/asset/srcset pipes, Lightbox, **ProjectShowcase**, ConsentBanner, form field pattern.
- Put components on a local **component gallery** route (`/__gallery`, excluded from the production build) with every state: rest, hover, focus, active, disabled, loading, empty, error, light, dark, EN, AR.

**Gate 4:** gallery preview approved. **The showcase gets its own approval.**

## Phase 5: Pages
Home first (hero + showcase), then Projects index → Project detail → Services → About → Contact → Insights → Team → FAQ → Careers → Legal → 404. For each page: structure from `PAGE_ARCHITECTURE.md`, real content or empty states, SEO data, JSON-LD.

**Gate 5:** each page previewed in EN/AR × light/dark × phone/desktop and approved, or batched with the user's agreement.

## Phase 6: Integration (backend + CMS)
1. Backend skeleton: config with required secrets, TypeORM **baseline migration**, entities, envelope interceptor, exception filter, global JWT guard + `@Public`, RolesGuard, throttler with real client IP.
2. Content modules with the public-preview rule and its HTTP-level test.
3. Uploads + image variants + backfill script.
4. Contact + honeypot + notifier.
5. Settings.
6. Admin screens.
7. Wire the frontend `PublicContentService` with the prerender/TransferState pattern; remove any fixture usage from runtime paths.
8. Seed: super admin + empty settings + taxonomy only.

**Gate 6:** an end-to-end demo: create a draft project in the admin → not visible publicly → publish → visible after rebuild → appears in sitemap.

## Phase 7: Testing
Run everything in `TESTING_ACCEPTANCE.md`. Record counts and results in a report. For security fixes, **prove the new tests fail on the old code**.

## Phase 8: Local preview
- Build the **production** frontend and serve it with the **production nginx config** (gzip on!), backed by a local or staging API. A dev server is not a preview.
- Provide the user with URLs for every page in both languages, screenshots (desktop + phone, both themes), Lighthouse results and the open-questions list.
- Preview packet = short summary, what changed, screenshots, test results, pending decisions (numbered A1…An with a recommendation each), known issues.

## Phase 9: User approval
- Wait for an explicit "approved" for **this** release. Approval of one step does not carry over to the next.
- Record decisions in the spec's decisions log.

## Phase 10: Deployment (only after approval)
1. **Staging first.** Deploy the exact commit to staging (basic auth, `noindex`, mail catcher). Run the e2e suite against staging. Verify.
2. **Pre-production checklist:** migrations reviewed and tested up/down; `.env` vars present in the host; backups taken (DB dump + uploads volume); rollback commit identified; content admin actions done (unpublish placeholders) **before** the frontend build; user approval recorded.
3. **Order:** backend (migrations run) → verify API → image backfill (dry run, then real) → frontend build (prerenders from the live API) → verify.
4. **Post-deploy verification:**
   - apex → www 301 and trailing slash 301;
   - `/sitemap.xml` is XML;
   - a project page's source shows its H1 and JSON-LD;
   - EN and AR 404s return status 404;
   - `/api/<res>?includeDrafts=true` without a token returns published only;
   - admin login works;
   - contact form delivers;
   - Lighthouse on the live site.
   - Hosting platforms may keep serving the old build for minutes after "deployed". **Use a content marker** (e.g. a new sitemap entry or build ID meta) rather than HTTP 200 to confirm the new build is live.
5. **Report** (see below).

## Rollback
| Situation | Action |
|---|---|
| Frontend regression | Redeploy the previous frontend commit/image (static, instant, no data impact) |
| Backend code regression, no migration | Redeploy the previous backend commit |
| Backend with migration | Run `migration:revert` **only if** `down()` was tested; otherwise restore the DB from the pre-deploy dump. **Never** let ORM synchronize run against a migrated database during rollback (MSP found this would drop enum values) |
| Content mistake | Fix in the admin, then rebuild the frontend |
| Uploads lost | Restore the volume backup, then run the variant backfill |
Write the rollback steps into the release plan **before** deploying.

## Version control rules (from MSP practice)
- Work on a feature branch; `main` = production. Never commit directly to `main` without approval.
- **Stage explicit file lists.** Never `git add -A`, `git add .`, `commit -a`, `reset --hard`, `clean` or `stash` on the user's working tree (MSP's tree had hundreds of line-ending-only changes from cloud sync that must never be committed).
- Small, focused commits with messages that explain *why*.
- Never commit `.env`, uploads, licensed fonts you're not allowed to redistribute, or credentials. Run a secret scan before each commit.
- Commit, push, merge and deploy are **four separate approvals**.
- Build release artifacts from a clean export of the approved commit (`git archive <commit>`), not from a working tree with local changes.

## Report template (after each phase or release)
```
# <Phase/Release> report: <date>
## Summary (3 lines)
## What changed (files by area)
## Evidence: tests (counts), build, Lighthouse table, screenshots list
## Decisions needed (A1…An, each with a recommendation)
## Pending verifications (facts the user must confirm)
## Known issues (P0 blocker / P1 soon / P2 later)
## Next step, which needs your approval
```
Reports for management can be in the user's preferred language (MSP: Arabic for management, English for technical docs). Ask.

## Environment notes (MSP lessons)
- When the repo lives in a cloud-synced folder (Google Drive, Dropbox), `node_modules` performs badly or breaks: build and test from a `git archive` export in a local directory.
- Keep a persistent local dev environment (Node version pinned, local Postgres) outside the synced folder.
- Use a production-like nginx locally (with gzip) for previews and Lighthouse; otherwise numbers mislead.
- Never run two Playwright runs into the same output folder at once.
