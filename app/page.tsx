import { publicContent } from '../lib/db';
import { localized } from '../lib/site';
import Portfolio from '../components/Portfolio';
import Visit from '../components/Visit';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props) {
  const q = await searchParams;
  const lang = q.lang === 'en' ? 'en' : 'ar';
  const content = await publicContent();
  const description = content.tagline[lang];
  const alternates = localized('/', lang);
  return {
    title: content.seo[lang], description, alternates,
    robots: q.q || q.category || q.contact ? { index: false, follow: true } : undefined,
    openGraph: { type: 'website', siteName: 'Shahd Saleh', locale: lang === 'en' ? 'en_US' : 'ar_EG',
      title: content.seo[lang], description, url: alternates.canonical, images: [content.portrait || '/signature-cover.webp'] },
  } as const;
}

export default async function Page({ searchParams }: Props) {
  const q = await searchParams;
  return <><Portfolio c={await publicContent()} lang={q.lang === 'en' ? 'en' : 'ar'}
    notice={typeof q.contact === 'string' ? q.contact : ''}
    query={typeof q.q === 'string' ? q.q.trim().slice(0, 100) : ''}
    category={typeof q.category === 'string' ? q.category.slice(0, 200) : ''} /><Visit /></>;
}
