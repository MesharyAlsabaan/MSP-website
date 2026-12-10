# Content Style Guide

How MSP's copy is structured and written, and the rules the new site must follow. The editorial quality of MSP comes as much from **what it refuses to say** as from what it says.

---

## 1. The truth rule (highest priority)

MSP's owner requires that **every public claim be verifiable**. During the content round of 2026-10-15 the site removed:
- "500+ projects" (not verified);
- a founding-story timeline;
- "first civic landmark";
- national-programme participation claims;
- green-building certification claims;
- sample testimonials and partner logos that had been seeded into the production database;
- a placeholder blog article with stock imagery.

**Rules for the new site:**
1. Never invent numbers, clients, awards, certifications, testimonials, team members, project facts, dates, addresses, phone numbers, legal names or social profiles.
2. If a fact is needed and missing, **ask the user**. Until it is supplied, leave the slot empty, hide the section, or use clearly marked placeholder text in the local preview only, never in production.
3. Numbers on the site must be **verified** (supplied by the user) or **derived** (e.g. years in practice = current year − founding year, computed in code).
4. Describe design intent, not outcomes, unless the company has evidence ("the design aims to…", not "reduced energy use by 30%").
5. Keep a running list of **pending verifications** and present it with every preview (MSP used numbered approval items A1–A15).
6. Legal pages (privacy, terms) are drafts until the user's counsel approves them.
7. Do not put unconfirmed social links into `sameAs` or the footer.

## 2. Voice

| Quality | Means | Avoid |
|---|---|---|
| Calm authority | Short declarative sentences; let the work speak | Superlatives ("world-class", "leading", "best-in-class"), exclamation marks |
| Specific | Name the discipline, the building type, the city, the stage | "Solutions", "synergy", "innovative", "cutting-edge" |
| Human-centred | Write about the people who use the spaces and the clients' decisions | Talking about "we" in every sentence |
| Professional, not salesy | Explain scope and process plainly | Promises ("guaranteed", "on time, every time") |
| Bilingual by intent | Each language written for its reader | Line-by-line translation |

MSP's positioning statement shows the pattern: a three-beat brand line ("Architecture / beyond / buildings."), one sentence of purpose, one plain sentence saying what the company is and where it is based.

## 3. Hierarchy of text on a page

| Level | Typical length | Typography | Example role |
|---|---|---|---|
| Eyebrow | 1–3 words, with optional `(NN)` index | mono xs uppercase, accent/muted | "(02) Services" |
| Display H1 | 1–6 words, or three short lines | t-display | Page promise |
| Section H2 | 3–9 words; may end in an italic accent phrase | t-section | "Start a *conversation.*" |
| Statement | 25–40 words | display 3xl–2.75rem | Positioning paragraph with one highlighted phrase |
| Lead | 1–2 sentences, ≤ 40 words | lg muted | Under every H1 and H2 |
| Body | 2–4 sentences per paragraph | base/lg | Case studies, articles |
| Meta line | `Category · Location` / `NN · Category · Place` | mono xs uppercase | Cards, showcase |
| Labels | 1–2 words | mono xs uppercase accent | Form labels, spec `dt`, "Overview" |
| Microcopy | ≤ 6 words | mono xs | "View project →", "All projects →", "Sending…" |

**Separators:** a middle dot ` · ` between meta items; an em dash ` — ` between a name and a role; `/` in the brand kicker (`BRAND / DESCRIPTOR`).

## 4. Content models and required fields

### Project
| Field | Rule |
|---|---|
| `no` | Two-digit catalogue number (`01`), stable over time |
| `title {en, ar}` | Official project name as the client allows it to be published |
| `designCategories[]`, `sectors[]`, `disciplines[]` | Keys from the fixed taxonomy only |
| `location {en, ar}` | "City, Country" |
| `year` | Only if confirmed |
| `summary {en, ar}` | 1–2 sentences, intent-based |
| `description[] {en, ar}` | Paragraphs; a paragraph starting `## ` is a subheading (e.g. "## Design challenge", "## Our approach") |
| `specs[] {label, value}` | Only confirmed facts (client, built area, status) |
| `cover`, `gallery[]` | Real images, landscape ≥ 1600px wide (≥ 2400px preferred). Mark renders vs photos honestly if the user asks |
| `featured` | Set by the admin; drives the showcase |

### Service
Title, one-line description, full description, "what clients need", a scope list (5–7 items), project types, FAQ (verified answers), and a related-projects mapping.

### Article (Insight)
Title, category, excerpt, plain-text body (`##` headings, blank-line paragraphs; **no HTML**), cover, gallery, author (a real person), published date, SEO title/description per language, and a related project slug.

**Insights editorial rules (adopted by MSP, keep them):**
1. Every article is written or directed by a company professional and technically reviewed by a second one.
2. No fabricated findings, statistics, outcomes or citations; quantitative statements need a checkable source.
3. Project articles describe intent unless there is post-occupancy evidence.
4. AI may help with outlines, translation drafts and editing. It is never the author, and its output is never published unreviewed.
5. Each language is written for its reader; the Arabic is reviewed by a native professional.
6. Each article links to at least one project or service page.
7. Quality over cadence.

### Team member
Name (single string), title {en, ar}, bio {en, ar} (2–3 sentences, verified credentials only), portrait (consistent crop 4:5, same lighting family; grayscale is applied by CSS, so upload colour).

### Testimonial
Client name, role {en, ar}, quote {en, ar}, **written permission on file**. No ratings or review schema unless the reviews are genuine and policy-compliant.

### Partner / client logo
Name, logo (transparent PNG or SVG, monochrome-friendly), URL, **permission to display**.

### Settings (company info)
Company name, tagline, phones, WhatsApp, email, addresses per office {en, ar}, map URLs, working hours {en, ar}, social links (only confirmed).

## 5. Bilingual writing rules

- Keep a **canonical glossary** (English term → one Arabic term) and use it everywhere. MSP's glossary, for example, fixed «الفراغات» for architectural "spaces" and «المخططات التنفيذية» for "construction documents", and decided the brand's grammatical gender in Arabic. Build one for the new company's domain with the user's Arabic reviewer.
- Arabic SEO titles follow how people search in Arabic. MSP research put the keyword order «استشارات هندسية ومعمارية» before the brand. Do this research for the new industry; don't translate the English title.
- Brand names stay in Latin script inside Arabic text when the company uses them that way (MSP stays «MSP»).
- Use Latin digits in both languages unless the user decides otherwise; keep numbers and ranges inside LTR isolates.
- Arabic is never uppercase, tracked or italicised. Emphasis comes from colour (accent) only.
- Length: Arabic often runs 10–25% longer or shorter; test every H1 at 360px.

## 6. Images

- Real project photography or real renders only. Never stock imagery, AI-generated "projects" or illustrations posing as work.
- No technical drawings, plans or graphics overlaid on photography (MSP owner rule; it keeps the photography clean).
- Consistent crops: 16:9 covers, 4:3 cards, 4:5 portraits.
- Alt text: "<Project> — <category>, <location>" for covers; "<Project>, image n of N" for galleries; the person's name for portraits; empty `alt=""` only for decorative images.
- File names are SEO-friendly (`riyadh-villa-courtyard-01.webp`). The upload endpoint slugifies names and never overwrites.
- Upload originals at the highest quality available. The backend generates 640/1024/1600/2400 WebP copies.

## 7. Microcopy reference (MSP, for tone, not to copy)

| Context | EN | AR |
|---|---|---|
| Primary CTA | Start a project | ابدأ مشروعك |
| Secondary CTA | Selected works | مختارات من أعمالنا |
| Card link | View project → | عرض المشروع ← |
| Empty showcase | No published projects yet. | لا توجد مشاريع منشورة بعد. |
| Form success | (kicker) Message sent + a sentence promising a reply from a person | — |
| Consent | "…It never receives your name, email, phone number or message." | — |
| Strap | Architecture Beyond Buildings | عمارةٌ تتجاوز المباني |

Write the new company's equivalents in the same register, and have the user approve them.
