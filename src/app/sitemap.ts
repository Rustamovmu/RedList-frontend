import type { MetadataRoute } from 'next';
import { apiGet } from '@/lib/api';
import { absolute } from '@/lib/site';

/**
 * Rendered per request, like every page (D-091). Built ahead, it was generated while the image was built, when the
 * API is unreachable, so each new container served a sitemap without species for up to an hour. The API read below
 * still goes through the data cache: tagged `catalogue` (revalidated on publish), with the hourly backstop (D-071).
 */
export const dynamic = 'force-dynamic';

const STATIC = ['/', '/species', '/map', '/support', '/sources', '/credits', '/about', '/methodology', '/privacy', '/terms'];

/** sitemap.xml: published content only (PLAN §4 SEO). Drafts never appear, because the API lists published species only. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await apiGet('/api/v1/sitemap', { tags: ['catalogue'] }).catch(() => null);
  return [
    ...STATIC.map((p) => ({ url: absolute(p), changeFrequency: 'weekly' as const, priority: p === '/' ? 1 : 0.6 })),
    ...(data?.species ?? []).map((s) => ({ url: absolute(`/species/${s.slug}`), lastModified: s.publishedAt, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...(data?.regions ?? []).map((slug) => ({ url: absolute(`/regions/${slug}`), changeFrequency: 'monthly' as const, priority: 0.5 })),
  ];
}
