import './style.css';
import type { Metadata } from 'next';
import Script from 'next/script';

export const metadata: Metadata = {
  metadataBase: new URL('https://shahdsaleh.vercel.app'),

  title: 'شهد صالح | Content & Growth Marketing Strategist',

  description:
    'شهد صالح، استراتيجية المحتوى والتسويق للنمو. الجمع بين فهم الجمهور والاستراتيجية والكتابة الإبداعية وتحليل الأداء.',

  alternates: {canonical: '/', languages: {ar: '/', en: '/?lang=en'}},
  openGraph: {
    title: 'Shahd Saleh | Content & Growth Marketing Strategist',
    description:
      'Content Strategy, Creative Direction, Copywriting and Growth Marketing.',
    url: 'https://shahdsaleh.vercel.app',
    siteName: 'Shahd Saleh',
    type: 'website',
  },
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}<Script src="/editorial.js" strategy="afterInteractive" /></body>
    </html>
  );
}
