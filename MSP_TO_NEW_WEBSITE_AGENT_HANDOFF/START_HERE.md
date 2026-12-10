# START HERE

This package lets an AI development agent build a **new company website** with the same design and engineering quality as the MSP website (www.msp.sa), **without access to MSP's repository**. It transfers the method, the design system and the reference implementation, not MSP's brand.

- **Source of truth:** MSP production commit `f742af7` (live since 2026-11-03), read from source, plus 60 screenshots of the live site captured 2026-11-15.
- **What MSP is:** a bilingual (EN/AR) architecture and engineering consultancy site: Angular 21 prerendered frontend, NestJS + PostgreSQL CMS, nginx, Docker. Its signature is an editorial "architectural monograph" look and an expanding-strip **Project Showcase** on the home page.

## If you are the new agent
1. Read `MASTER_AGENT_PROMPT.md` completely. It is your operating instruction.
2. Follow its reading order (§2).
3. Your first action is the configuration questionnaire (§1, §10 of the master prompt). Do not invent missing information.

## Package contents

| File | Purpose |
|---|---|
| `START_HERE.md` | This entry point |
| `MASTER_AGENT_PROMPT.md` | **Executable instructions for the new agent**: rules, company configuration, adaptation method, phases and gates, deployment safety |
| `DESIGN_DNA.md` | Design philosophy: why it looks this way; transferable principles vs MSP identity; plan-vs-shipped history |
| `DESIGN_TOKENS.json` | Exact values: colour roles (both themes) with measured contrast, typography scale, layout grid, spacing, motion, component class recipes |
| `PAGE_ARCHITECTURE.md` | Every page: sections, rendering mode, data, content requirements |
| `COMPONENT_SPECIFICATIONS.md` | Every component: structure, classes, states, inputs, accessibility, required improvements |
| `PROJECT_SHOWCASE.md` | Full specification of the signature interaction + 15 acceptance tests |
| `MOTION_SYSTEM.md` | Easing, durations, distances, reveal mechanics, reduced motion |
| `RESPONSIVE_RTL.md` | Breakpoints, per-component adaptations, image `sizes`, Arabic/RTL rules and checks |
| `FRONTEND_ARCHITECTURE.md` | Stack, folders, conventions, theming, routing/prerender, data flow |
| `BACKEND_CMS.md` | Entities, API, envelope, draft-preview security rule, uploads/images, enquiries, auth, CMS checklist |
| `SEO_PERFORMANCE_ACCESSIBILITY.md` | SEO implementation, measured Lighthouse results, budgets, a11y gaps, security headers |
| `CONTENT_STYLE_GUIDE.md` | Truth rule, voice, text hierarchy, content models, bilingual writing, imagery rules |
| `DEVELOPMENT_WORKFLOW.md` | Research → … → Deployment with gates, version-control rules, rollback, report template |
| `TESTING_ACCEPTANCE.md` | Test layers, e2e specs, visual baselines, QA matrix, release checklist |
| `VISUAL_REFERENCES/` | 60 live-site screenshots (EN/AR, light/dark, desktop/tablet/mobile, showcase states) + index + capture log; reference-build screenshots |
| `IMPLEMENTATION_EXAMPLES/` | Sanitized real source (Angular, NestJS, nginx, Docker, Playwright) + a working framework-neutral showcase (`showcase-vanilla/index.html`) |

## What is deliberately NOT included
- MSP's secrets, environment values, database content, user data, enquiry data, internal hostnames and credentials.
- MSP's commercially licensed Arabic font files, logo files and photography (screenshots are for reference only).
- MSP-specific subsystems (supplier portal, document archiving, folder-based project publishing). They are described briefly in `BACKEND_CMS.md §13` as optional ideas.

Note: the screenshots show MSP's **public** website as any visitor sees it, including team names and portraits, public contact numbers and client logos. They are reference material for the agent's eyes only and must not be reproduced or published.

## Verified vs recommended
Each document separates **what MSP does** (verified in code or on the live site) from **what the new site must do better**: gaps found in MSP during this review, such as light-theme contrast, missing skip link and focus management, the showcase pause control, migrations and security headers. When the two conflict, the new-site requirement wins.
