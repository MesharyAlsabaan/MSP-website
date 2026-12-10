// NEW-SITE NOTE: MSP falls back to the PRODUCTION origin when PRERENDER_API_ORIGIN is unset, so a preview
// build can silently prerender production content. On the new site, fail the build if it is unset.
// Writes sitemap.xml from the prerendered pages after `ng build`.
//
// The pages are the source of truth: a URL is listed only if its HTML has a
// self-referencing canonical and no noindex, and its hreflang alternates are
// copied from the same HTML. So the sitemap can't drift from what nginx serves
// (projects and insights included, since they are prerendered from the API).
//
// Project and insight URLs get <lastmod> from the CMS updatedAt: first from
// the record the page itself was prerendered with (its TransferState), else
// from the API (PRERENDER_API_ORIGIN). Other pages get none: a guessed date
// is worse than no date.
//
// Usage: node scripts/build-sitemap.mjs [browserDir]
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = process.argv[2] ?? 'dist/FrontEnd/browser';
const ORIGIN = 'https://www.example.com';

function* pages(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* pages(path);
    else if (name === 'index.html') yield path;
  }
}

const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function updatedAt(resource) {
  const origin = (process.env.PRERENDER_API_ORIGIN ?? ORIGIN).replace(/\/+$/, '');
  try {
    const res = await fetch(`${origin}/api/${resource}?pageSize=100`, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return new Map();
    const body = await res.json();
    return new Map((body.data ?? []).filter((d) => d.slug && d.updatedAt).map((d) => [d.slug, d.updatedAt.slice(0, 10)]));
  } catch {
    return new Map();
  }
}

const [projectDates, blogDates] = await Promise.all([updatedAt('projects'), updatedAt('blog')]);
/** updatedAt of the record this page was prerendered from, if any. */
function embeddedDate(html, resource, slug) {
  const state = html.match(/<script id="ng-state" type="application\/json">([\s\S]*?)<\/script>/)?.[1];
  if (!state) return undefined;
  try {
    const date = JSON.parse(state)[`content:${resource}/slug/${slug}`]?.updatedAt;
    return typeof date === 'string' ? date.slice(0, 10) : undefined;
  } catch {
    return undefined;
  }
}

function lastmodFor(dir, html) {
  const m = dir.match(/^(?:ar\/)?(projects|blog)\/([^/]+)$/);
  if (!m) return undefined;
  return embeddedDate(html, m[1], m[2]) ?? (m[1] === 'projects' ? projectDates : blogDates).get(m[2]);
}

const entries = [];
for (const file of pages(root)) {
  const html = readFileSync(file, 'utf8');
  const dir = relative(root, file).split(sep).slice(0, -1).join('/');
  const url = `${ORIGIN}/${dir}`.replace(/\/$/, dir ? '' : '/');
  const canonical = attr(html.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0] ?? '', 'href');
  const robots = attr(html.match(/<meta[^>]*name="robots"[^>]*>/)?.[0] ?? '', 'content') ?? '';
  if (canonical !== url || /noindex/i.test(robots)) continue;
  const alternates = [...html.matchAll(/<link[^>]*rel="alternate"[^>]*hreflang="[^"]*"[^>]*>/g)].map((m) => ({
    lang: attr(m[0], 'hreflang'),
    href: attr(m[0], 'href'),
  }));
  entries.push({ url, alternates, lastmod: lastmodFor(dir, html) });
}

entries.sort((a, b) => a.url.localeCompare(b.url));
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries.map(({ url, alternates, lastmod }) =>
    [
      '  <url>',
      `    <loc>${escapeXml(url)}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      ...alternates.map(
        (a) => `    <xhtml:link rel="alternate" hreflang="${a.lang}" href="${escapeXml(a.href)}"/>`,
      ),
      '  </url>',
    ].join('\n'),
  ),
  '</urlset>',
  '',
].join('\n');

writeFileSync(join(root, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${entries.length} URLs`);
