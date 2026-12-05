'use client';
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}) {
  return <main className="section"><h1>تعذر تحميل الصفحة / Unable to load</h1><p>يمكنك إعادة المحاولة أو التواصل مباشرة.</p><button className="pill" onClick={reset}>إعادة المحاولة / Retry</button> <a className="pill" href="/">الصفحة الرئيسية / Home</a> <a className="pill" href="https://wa.me/201221458729">WhatsApp</a></main>;
}
