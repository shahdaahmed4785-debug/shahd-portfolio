'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="frame section-space">
    <h1>تعذر تحميل الصفحة / Unable to load</h1>
    <p>جرّب مرة أخرى أو ارجع إلى الصفحة الرئيسية.</p>
    <button className="button button-dark" onClick={reset}>إعادة المحاولة / Retry</button>{' '}
    <a href="/">الصفحة الرئيسية / Home</a>
  </main>;
}
