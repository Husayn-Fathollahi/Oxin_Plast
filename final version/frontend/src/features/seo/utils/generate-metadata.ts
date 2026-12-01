import type { Metadata } from 'next';
import { seoConfig } from '@/config/seo-config';
import { absoluteUrl } from '@/config/site-config';
import { routing } from '@/lib/i18n/routing';

export function getTitleBrand(locale: string): string {
  if (locale === 'en') return 'Salman Plastic';
  if (locale === 'ar') return 'سلمان بلاستيك';
  return 'سلمان پلاستیک';
}

/** Absolute URL of one page in one locale; path is locale-stripped, without leading slash. */
export function localizedUrl(locale: string, path = ''): string {
  return absoluteUrl(`/${locale}${path ? `/${path}` : ''}`);
}

/** hreflang map for fa/en/ar plus x-default → the default-locale version of the same page. */
export function buildLanguageAlternates(path = ''): Record<string, string> {
  return {
    ...Object.fromEntries(routing.locales.map((l) => [l, localizedUrl(l, path)])),
    'x-default': localizedUrl(routing.defaultLocale, path),
  };
}

/**
 * Builds canonical + hreflang alternates for a given locale and path.
 * @param locale  – current locale, e.g. 'fa', 'en' or 'ar'
 * @param path    – locale-stripped path WITHOUT leading slash, e.g. 'products/my-slug'
 */
export function buildAlternates(locale: string, path = '') {
  return {
    canonical: localizedUrl(locale, path),
    languages: buildLanguageAlternates(path),
  };
}

export interface GenerateMetadataOptions {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImageUrl?: string;
  noIndex?: boolean;
}

/**
 * Merges page-specific SEO options with global site defaults.
 * Use this in `generateMetadata()` functions across route segments.
 */
export function generatePageMetadata(options: GenerateMetadataOptions = {}): Metadata {
  const {
    title,
    description = seoConfig.defaultDescription,
    canonicalUrl,
    ogImageUrl,
    noIndex = false,
  } = options;

  return {
    title: title
      ? { absolute: `${title} | ${seoConfig.siteName}` }
      : seoConfig.siteName,
    description,
    ...(noIndex && { robots: { index: false, follow: false } }),
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    openGraph: {
      ...seoConfig.defaultOpenGraph,
      title: title ?? seoConfig.siteName,
      description,
      images: ogImageUrl ? [{ url: ogImageUrl }] : [],
    },
  };
}
