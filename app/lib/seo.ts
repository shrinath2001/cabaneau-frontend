import type { Metadata } from 'next';
import { locales, defaultLocale } from './i18n';
import { getSiteUrl } from './structured-data';

/**
 * Canonical + hreflang alternates for a page.
 *
 * Most pages exist in all locales under the same path (slugs are not translated),
 * so the language alternates only swap the locale prefix. x-default points to the
 * default locale. Pass the path WITHOUT the locale, e.g. '/cabins/bogota' ('' for home).
 *
 * CMS pages can have a different slug per language (e.g. /fr/cabane-eifel,
 * /de/baumhaeuser-eifel): pass `pathByLocale` to point each alternate at its own path.
 */
export function buildAlternates(
  locale: string,
  path = '',
  pathByLocale?: Partial<Record<string, string>>,
): NonNullable<Metadata['alternates']> {
  const siteUrl = getSiteUrl();
  const pathFor = (l: string) => pathByLocale?.[l] ?? path;
  const languages: Record<string, string> = {};
  for (const l of locales) {
    languages[l] = `${siteUrl}/${l}${pathFor(l)}`;
  }
  languages['x-default'] = `${siteUrl}/${defaultLocale}${pathFor(defaultLocale)}`;
  return { canonical: `${siteUrl}/${locale}${pathFor(locale)}`, languages };
}

/**
 * Meta title/description managed in the CMS (Pages > <page> > SEO) for the built-in
 * pages (activities, eat-drink, blog, gift-voucher). Empty values come back undefined
 * so the caller decides the fallback.
 */
export async function getPageSeo(
  slug: string,
  locale: string,
): Promise<{ metaTitle?: string; metaDescription?: string }> {
  const apiKey = process.env.API_KEY || '';
  const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api/v1';
  try {
    const res = await fetch(`${apiBaseUrl}/pages/slug/${slug}`, {
      headers: { 'x-api-key': apiKey, 'Accept-Language': locale },
      next: { revalidate: 300 },
    });
    if (!res.ok) return {};
    const page = await res.json();
    return {
      metaTitle: page.metaTitle || undefined,
      metaDescription: page.metaDescription || undefined,
    };
  } catch (error) {
    console.error(`Error fetching SEO fields for page "${slug}":`, error);
    return {};
  }
}
