import { Lang } from '../services/translation.service';

/**
 * schema.org JSON-LD for the public site. Only facts BRAND has confirmed go
 * here: no ratings, reviews, awards, legal name or social profiles until they
 * are verified (see docs/audits/BRAND-WEBSITE-FINAL-REPORT.md).
 */

/** Canonical public origin. */
export const ORIGIN = 'https://www.example.com';

export const ORG_ID = `${ORIGIN}/#organization`;
export const SITE_ID = `${ORIGIN}/#website`;

export type JsonLd = Record<string, unknown>;

/** Page-level schema.org types the site uses. */
export type PageType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'FAQPage';

export interface Crumb {
  name: string;
  url: string;
}

export function organization(): JsonLd {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'BRAND',
    url: `${ORIGIN}/`,
    logo: { '@type': 'ImageObject', url: `${ORIGIN}/images/logo-144.png`, width: 144, height: 144 },
    image: `${ORIGIN}/images/og-default.jpg`,
    description:
      'BRAND is a multidisciplinary architecture and engineering consultancy based in City A, Saudi Arabia.',
    foundingDate: '2010',
    email: 'info@example.com',
    telephone: '+000000000001',
    address: [
      { '@type': 'PostalAddress', addressLocality: 'City A', addressCountry: 'SA' },
      { '@type': 'PostalAddress', addressLocality: 'City B', addressCountry: 'EG' },
    ],
    areaServed: { '@type': 'Country', name: 'Saudi Arabia' },
    knowsAbout: [
      'Architectural design',
      'Interior design',
      'Structural engineering',
      'MEP engineering',
      'Urban planning',
      'Project management',
      'Construction supervision',
    ],
  };
}

/**
 * BRAND's offices as local businesses — only the facts the site itself
 * publishes (district, city, phone, map). No opening hours: the CMS and the
 * page fallback disagree, so they wait for BRAND to confirm.
 */
export function offices(): JsonLd[] {
  const common = {
    '@type': 'ProfessionalService',
    name: 'BRAND',
    parentOrganization: { '@id': ORG_ID },
    url: `${ORIGIN}/`,
    image: `${ORIGIN}/images/og-default.jpg`,
    email: 'info@example.com',
  };
  return [
    {
      ...common,
      '@id': `${ORIGIN}/#office-a`,
      description: 'BRAND head office in City A: architecture and engineering consultancy.',
      telephone: '+000000000001',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'District A',
        addressLocality: 'City A',
        addressCountry: 'SA',
      },
      hasMap: 'https://www.google.com/maps?q=OFFICE_A',
      areaServed: { '@type': 'Country', name: 'Saudi Arabia' },
    },
    {
      ...common,
      '@id': `${ORIGIN}/#officeB-office`,
      description: 'BRAND office in City B.',
      telephone: '+000000000003',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Building B, District B',
        addressLocality: 'City B',
        addressCountry: 'EG',
      },
      hasMap: 'https://www.google.com/maps?q=OFFICE_B',
    },
  ];
}

/** BRAND's CEO, as named on the About page; LinkedIn from the CMS team record. */
export function ceo(): JsonLd {
  return {
    '@type': 'Person',
    '@id': `${ORIGIN}/about#ceo`,
    name: 'Full Name', // verified, as published on the About page
    alternateName: 'الاسم الكامل',
    jobTitle: 'Chief Executive Officer',
    worksFor: { '@id': ORG_ID },
    sameAs: ['https://www.linkedin.com/in/<confirmed-profile>'], // only if the person confirms it
  };
}

export function website(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: `${ORIGIN}/`,
    name: 'BRAND',
    publisher: { '@id': ORG_ID },
    inLanguage: ['en', 'ar'],
  };
}

export function webPage(
  type: PageType,
  url: string,
  name: string,
  description: string | undefined,
  lang: Lang,
  crumbs: readonly Crumb[],
): JsonLd[] {
  const page: JsonLd = {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name,
    isPartOf: { '@id': SITE_ID },
    about: { '@id': ORG_ID },
    inLanguage: lang,
  };
  if (description) page['description'] = description;
  if (crumbs.length < 2) return [page];
  page['breadcrumb'] = { '@id': `${url}#breadcrumb` };
  return [
    page,
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: c.url,
      })),
    },
  ];
}

/** Makes a root-relative path absolute on the canonical origin. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${ORIGIN}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

/** Serializes a graph so it is safe inside a <script> element. */
export function serializeGraph(nodes: readonly JsonLd[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
