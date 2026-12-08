import Visit from '../components/Visit';
import {publicContent} from '../lib/db';import Portfolio from '../components/Portfolio';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const q=await searchParams;return <><Portfolio c={await publicContent()} lang={q.lang==='en'?'en':'ar'} notice={typeof q.contact==='string'?q.contact:''} query={typeof q.q==='string'?q.q.slice(0,100):''} category={typeof q.category==='string'?q.category.slice(0,200):''}/><Visit/></>}
