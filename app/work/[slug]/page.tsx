import { publicContent } from '../../../lib/db';
import { localized } from '../../../lib/site';
import { notFound } from 'next/navigation';
import Portfolio from '../../../components/Portfolio';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }> };

export default async function Page({ params, searchParams }: Props) {
  const [{ slug }, { lang }, content] = await Promise.all([params, searchParams, publicContent()]);
  const project = content.projects.find(item => item.slug === slug);
  if (!project) notFound();
  return <Portfolio c={content} project={project} lang={lang === 'en' ? 'en' : 'ar'} />;
}

export async function generateMetadata({ params, searchParams }: Props) {
  const [{ slug }, q, content] = await Promise.all([params, searchParams, publicContent()]);
  const lang = q.lang === 'en' ? 'en' : 'ar';
  const project = content.projects.find(item => item.slug === slug);
  if (!project) return { title: 'Shahd Saleh', robots: { index: false } };
  const title = project.name[lang] + ' | ' + content.name[lang];
  const description = project.about[lang];
  const alternates = localized('/work/' + slug, lang);
  return { title, description, alternates, openGraph: { title, description, url: alternates.canonical,
    images: [project.image || content.portrait || '/signature-cover.webp'] } };
}
