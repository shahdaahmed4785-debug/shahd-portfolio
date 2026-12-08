import type { MetadataRoute } from 'next';
import { publicContent } from '../lib/db';
import { siteOrigin } from '../lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await publicContent();
  return ['/', ...content.projects.map(project => '/work/' + project.slug)].flatMap(path => {
    const ar = new URL(path, siteOrigin).href;
    const en = ar + '?lang=en';
    return [ar, en].map(url => ({ url, alternates: { languages: { ar, en, 'x-default': ar } } }));
  });
}
