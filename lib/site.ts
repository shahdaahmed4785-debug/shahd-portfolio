const fallback = 'https://shahdsaleh.vercel.app';

function origin() {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || fallback);
    if (url.protocol === 'https:' && !url.username && !url.password) return new URL(url.origin);
  } catch { /* Use the portfolio's established public domain. */ }
  return new URL(fallback);
}

export const siteOrigin = origin();

export function localized(path: string, lang: 'ar' | 'en') {
  const en = path + '?lang=en';
  return { canonical: lang === 'en' ? en : path, languages: { ar: path, en, 'x-default': path } };
}
