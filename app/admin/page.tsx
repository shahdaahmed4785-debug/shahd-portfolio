import { configured, owner, storedContent } from '../../lib/db';
import { invalidFields } from '../../lib/public-content';
import { revision } from '../../lib/revision';
import { logout } from './actions';
import Editor, { type Inquiry } from './ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'لوحة إدارة شهد صالح', robots: { index: false, follow: false } };

const errors: Readonly<Record<string, string>> = {
  credentials: 'راجع البريد الإلكتروني وكلمة المرور.',
  permission: 'هذا الحساب لا يملك صلاحية الإدارة.',
  rate: 'محاولات كثيرة. حاول بعد قليل.',
  auth: 'تعذر تسجيل الدخول. تحقق من حالة الحساب في Supabase.',
  connection: 'تعذر الاتصال أو التحقق من الصلاحيات. حاول مرة أخرى.',
  request: 'تعذر قراءة طلب الدخول. أعد تحميل الصفحة وجرب مرة أخرى.',
};

function Login({ error }: { error?: string }) {
  return <main className="admin-login">
    <div><a className="text-link" href="/">شهد صالح</a><h1>لوحة الإدارة</h1><p>ادخل بحسابك لإدارة البورتفوليو.</p>
      <form method="post" action="/api/admin/login">
        <label>البريد الإلكتروني<input name="email" type="email" dir="ltr" autoCapitalize="none" spellCheck={false}
          required maxLength={254} autoComplete="username" /></label>
        <label>كلمة المرور<input name="password" type="password" dir="ltr" autoCapitalize="none" spellCheck={false}
          required maxLength={1024} autoComplete="current-password" /></label>
        <button className="button button-dark" type="submit">تسجيل الدخول</button>
        {error && <p className="admin-error" role="alert">{error}</p>}
      </form>
    </div>
  </main>;
}

async function loadDashboard() {
  const auth = await owner();
  if (!auth) return null;
  const [content, inbox, visits] = await Promise.all([
    storedContent(auth.client),
    auth.client.from('inquiries').select('id,name,email,message,created_at').order('created_at', { ascending: false }).limit(100),
    auth.client.from('visits').select('id', { count: 'exact', head: true }),
  ]);
  return {
    content, accountId: auth.user.id, inbox: inbox.error ? null : inbox.data as Inquiry[],
    visits: visits.error ? null : visits.count,
  };
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!configured) return <main className="frame section-space"><h1>لوحة الإدارة</h1><p>يلزم ضبط اتصال Supabase لتسجيل الدخول.</p><a href="/">العودة إلى الموقع</a></main>;
  try {
    const q = await searchParams;
    const dashboard = await loadDashboard();
    if (!dashboard) return <Login error={typeof q.error === 'string' && Object.hasOwn(errors, q.error) ? errors[q.error] : undefined} />;
    const { content, accountId, inbox, visits } = dashboard;
    const malformed = content.raw ? invalidFields(content.raw).filter(key => Object.hasOwn(content.raw!, key)) : [];
    return <main className="cms" dir="rtl">
      <header className="cms-header"><div><a className="text-link" href="/">عرض الموقع</a><h1>إدارة بورتفوليو شهد صالح</h1></div>
        <form action={logout}><button className="button" type="submit">تسجيل الخروج</button></form></header>
      <Editor data={content.editor} version={revision(content.raw)} accountId={accountId} inbox={inbox} visits={visits} malformed={malformed} />
    </main>;
  } catch {
    return <main className="frame section-space"><h1>لوحة الإدارة</h1>
      <p role="alert">تعذر قراءة البيانات من Supabase.</p>
      <a className="button button-dark" href="/admin">إعادة المحاولة</a></main>;
  }
}
