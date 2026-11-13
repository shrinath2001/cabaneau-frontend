import type { MetadataRoute } from 'next';
import { locales, defaultLocale } from './lib/i18n';
import { getSiteUrl } from './lib/structured-data';

export const revalidate = 3600;

const STATIC_PATHS = ['', '/cabins', '/activities', '/eat-drink', '/gift-voucher', '/blog'];

function apiHeaders() {
  return { 'x-api-key': process.env.API_KEY || '' };
}

function apiBase() {
  return process.env.API_BASE_URL || 'http://localhost:3000/api/v1';
}

async function fetchSlugs(url: string, pick: (json: any) => any[]): Promise<{ slug: string; updatedAt?: string }[]> {
  try {
    const res = await fetch(url, { headers: apiHeaders(), next: { revalidate: 3600 } });
    if (!res.ok) return [];
    return pick(await res.json()).filter((item) => item?.slug);
  } catch (error) {
    console.error(`Sitemap: failed to fetch ${url}:`, error);
    return [];
  }
}

async function fetchAllBlogSlugs() {
  const limit = 100;
  const all: { slug: string; updatedAt?: string }[] = [];
  for (let page = 1; page <= 20; page++) {
    const batch = await fetchSlugs(`${apiBase()}/blog?page=${page}&limit=${limit}`, (j) => j.data ?? []);
    all.push(...batch);
    if (batch.length < limit) break;
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();

  const [cabins, posts, pages] = await Promise.all([
    fetchSlugs(`${apiBase()}/cabins?limit=100`, (j) => j.data ?? []),
    fetchAllBlogSlugs(),
    // Custom CMS pages only (terms, privacy...). Built-in pages are in STATIC_PATHS.
    fetchSlugs(`${apiBase()}/pages`, (j) =>
      (Array.isArray(j) ? j : j.data ?? []).filter((p: any) => !p.isBuiltIn && p.isActive !== false),
    ),
  ]);

  const entries: { path: string; lastModified?: string }[] = [
    ...STATIC_PATHS.map((path) => ({ path })),
    ...cabins.map((c) => ({ path: `/cabins/${c.slug}`, lastModified: c.updatedAt })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastModified: p.updatedAt })),
    ...pages.map((p) => ({ path: `/${p.slug}`, lastModified: p.updatedAt })),
  ];

  return entries.flatMap(({ path, lastModified }) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      lastModified: lastModified ? new Date(lastModified) : undefined,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])),
          'x-default': `${siteUrl}/${defaultLocale}${path}`,
        },
      },
    })),
  );
}
