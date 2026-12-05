import {publicContent} from '../../../lib/db';import {notFound} from 'next/navigation';import Portfolio from '../../../components/Portfolio';
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const c=await publicContent();const project=c.projects.find(p=>p.slug===slug);if(!project)notFound();return <Portfolio c={c} project={project}/>}
