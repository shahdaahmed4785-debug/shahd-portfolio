import './style.css';import type {Metadata} from 'next';import {content} from '../lib/db';
export async function generateMetadata():Promise<Metadata>{const c=await content();return {title:c.seo.ar,description:c.bio.ar,openGraph:{title:c.seo.en,description:c.bio.en,type:'website'},metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000')}}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body>{children}</body></html>}
