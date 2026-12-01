import { siteConfig } from './site-config';

/**
 * seo-config.ts
 * Default SEO values applied across all pages.
 * Individual pages override these via generateMetadata().
 */
export const seoConfig = {
  siteName: siteConfig.name,
  defaultDescription: siteConfig.description,
  // No default OG image: /images/ui/og-default.jpg does not exist, so none is published.

  defaultOpenGraph: {
    siteName: siteConfig.name,
    locale: 'fa_IR',
    type: 'website' as const,
  },

  // No twitter:site handle until an official account is confirmed.
  twitter: {
    card: 'summary_large_image' as const,
  },

  /**
   * Routes that should never be indexed by search engines.
   * Applies to all paths starting with these prefixes.
   */
  noIndexPrefixes: ['/admin', '/api'],
} as const;
