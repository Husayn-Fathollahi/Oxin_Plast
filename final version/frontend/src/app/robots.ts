import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/config/site-config';
import { routing } from '@/lib/i18n/routing';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Block admin panels (every locale prefix) and all API routes
      disallow: [...routing.locales.map((l) => `/${l}/admin/`), '/api/'],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
