import type { MetadataRoute } from 'next';
import { publicContent } from '../lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://shahdsaleh.vercel.app'
  ).replace(/\/+$/, '');

  const pages: MetadataRoute.Sitemap = [
    {
      url: base,
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];

  try {
    const data = await publicContent();

    for (const project of data.projects ?? []) {
      if (!project.slug) continue;

      pages.push({
        url: `${base}/work/${project.slug}`,
        alternates: {languages: {ar: `${base}/work/${project.slug}`, en: `${base}/work/${project.slug}?lang=en`}},
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  } catch (error) {
    console.error('Sitemap database error:', error);
  }

  return pages;
}
