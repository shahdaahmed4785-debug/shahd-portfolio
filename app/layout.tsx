import './style.css';
import type { Metadata } from 'next';
import Script from 'next/script';
import { headers } from 'next/headers';
import { siteOrigin } from '../lib/site';

export const metadata: Metadata = {
  metadataBase: siteOrigin,
  title: 'شهد صالح | Shahd Saleh',
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const lang = (await headers()).get('x-portfolio-language') === 'en' ? 'en' : 'ar';
  return <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <body>{children}<Script src="/editorial.js" strategy="afterInteractive" /></body>
  </html>;
}
