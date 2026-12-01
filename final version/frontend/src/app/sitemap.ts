import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { routing } from '@/lib/i18n/routing';
import { buildLanguageAlternates, localizedUrl } from '@/features/seo/utils/generate-metadata';

type Entry = Omit<MetadataRoute.Sitemap[number], 'url' | 'alternates'>;

/** One <url> per locale, each listing every fa/en/ar version plus x-default. */
function localizedEntries(path: string, entry: Entry): MetadataRoute.Sitemap {
  const alternates = { languages: buildLanguageAlternates(path) };
  return routing.locales.map((locale) => ({
    url: localizedUrl(locale, path),
    alternates,
    ...entry,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ── Static pages ───────────────────────────────────────────────────────────
  const staticPaths = ['', 'about', 'contact', 'catalog', 'products', 'blog'];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.flatMap((path) =>
    localizedEntries(path, {
      changeFrequency: path === '' ? 'weekly' : 'monthly',
      priority: path === '' ? 1 : 0.8,
      lastModified: new Date(),
    }),
  );

  // ── Products (slugs + updatedAt only for efficiency) ──────────────────────
  const products = await prisma.product.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  });

  const productEntries: MetadataRoute.Sitemap = products.flatMap((p) =>
    localizedEntries(`products/${p.slug}`, {
      changeFrequency: 'weekly',
      priority: 0.7,
      lastModified: p.updatedAt,
    }),
  );

  // ── Blog articles (slugs + updatedAt only for efficiency) ─────────────────
  const articles = await prisma.article.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  });

  const articleEntries: MetadataRoute.Sitemap = articles.flatMap((a) =>
    localizedEntries(`blog/${a.slug}`, {
      changeFrequency: 'weekly',
      priority: 0.6,
      lastModified: a.updatedAt,
    }),
  );

  return [...staticEntries, ...productEntries, ...articleEntries];
}
