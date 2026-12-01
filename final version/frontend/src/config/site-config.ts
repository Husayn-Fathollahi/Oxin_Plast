/**
 * site-config.ts
 * Single source of truth for site-wide static configuration.
 * Update this file when the company info changes.
 */

/** Official public origin. NEXT_PUBLIC_SITE_URL (inlined at build time) overrides it. */
export const DEFAULT_SITE_URL = 'https://salmanplastic.ir';

/** Single base URL for metadataBase, canonical, hreflang, sitemap, robots, OG and JSON-LD (no trailing slash). */
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL).replace(/\/+$/, '');

/** Builds an absolute public URL from a site-relative path such as '/fa/about'. */
export function absoluteUrl(path = ''): string {
  if (/^https?:\/\//i.test(path)) return path;
  if (!path) return SITE_URL;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export const siteConfig = {
  name: 'سلمان پلاستیک',
  legalName: 'Salman Plastic Industry',
  description:
    'تولیدکننده سطل‌های پدالی و سبدهای پیک‌نیک — محصولات پلیمری با مواد اولیه PP درجه یک.',
  /** English brand name, published as schema.org alternateName. */
  alternateName: 'Salman Plastic',
  siteUrl: SITE_URL,
  /** Real header logo (public/images/logo/logo.webp). */
  logoPath: '/images/logo/logo.webp',

  /**
   * Direct-download URL for the product catalog PDF.
   * Google Drive direct-download link (uc?export=download) so clicking any
   * "Download Catalog" button downloads the file directly.
   */
  catalogUrl:
    'https://drive.google.com/uc?export=download&id=1N86gsjJNQIO8tlmBLXc1lv9dLCJevsaF',

  contact: {
    address: 'Tehran, Iran',
    phone: '+98 9126766584',
    email: 'salmanplastic@gmail.com',
  },

  social: {
    instagram: "https://instagram.com/plasticcompany",
    linkedin: "https://linkedin.com/company/plasticcompany",
    whatsapp: "https://wa.me/+989928883595",
    telegram: "https://t.me/oxinplast",
    rubika: "https://rubika.ir/oxinplast",
    bale: "https://ble.ir/oxinplast",
  },

  /** Live chat (Crisp) placeholder — set the website ID from the Crisp dashboard. */
  crisp: {
    websiteId: process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID ?? '',
  },
} as const;
