'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { Content } from '../../lib/content';
import { invalidFields, isRecord } from '../../lib/public-content';
import { save, upload } from './actions';

export type Inquiry = { id: number; name: string; email: string; message: string; created_at: string | null };

const labels: Record<string, string> = {
  name: 'الاسم', title: 'المسمى / العنوان', tagline: 'الرسالة', bio: 'النبذة', portrait: 'رابط الصورة الشخصية',
  email: 'البريد', whatsapp: 'رابط واتساب', linkedin: 'رابط لينكدإن', instagram: 'رابط إنستجرام',
  pdf: 'رابط ملف PDF', seo: 'عنوان صفحة البحث', skills: 'المهارات والخدمات', tools: 'الأدوات',
  stats: 'الأرقام التعريفية', workflow: 'منهجية العمل', samples: 'نماذج الكتابة', testimonials: 'آراء العملاء',
  projects: 'المشاريع', performance: 'نتائج المنشورات', philosophy: 'فلسفة العمل', ar: 'العربية', en: 'English',
  slug: 'معرّف الرابط', category: 'التصنيف', about: 'النبذة', challenge: 'التحدي', role: 'الدور',
  steps: 'خطوات التنفيذ', result: 'النتيجة', image: 'رابط الصورة', url: 'رابط المشروع', videos: 'روابط الفيديو',
  views: 'المشاهدات', engagement: 'التفاعلات', quote: 'التقييم', value: 'القيمة', label: 'الوصف',
};

type Key = keyof Content;
type Section = { id: string; title: string; fields?: Key[] };

const sections: Section[] = [
  { id: 'profile', title: 'الملف الشخصي', fields: ['name', 'title', 'tagline', 'bio', 'portrait'] },
  { id: 'work', title: 'المشاريع ودراسات الحالة', fields: ['projects'] },
  { id: 'results', title: 'النتائج والإحصاءات', fields: ['performance', 'stats'] },
  { id: 'copy', title: 'الكتابة وآراء العملاء', fields: ['samples', 'testimonials'] },
  { id: 'practice', title: 'الخدمات والمنهجية', fields: ['skills', 'workflow', 'tools', 'philosophy'] },
  { id: 'links', title: 'روابط التواصل والبحث', fields: ['email', 'whatsapp', 'linkedin', 'instagram', 'pdf', 'seo'] },
  { id: 'media', title: 'رفع الوسائط' },
  { id: 'inbox', title: 'طلبات التعاون' },
];

const emptyPair = () => ({ ar: '', en: '' });
const templates: Record<string, () => unknown> = {
  projects: () => ({
    slug: 'project-' + crypto.randomUUID().slice(0, 8), name: emptyPair(), category: emptyPair(), about: emptyPair(),
    challenge: emptyPair(), role: emptyPair(), steps: [], result: emptyPair(), image: '', url: '', samples: [], videos: [],
  }),
  performance: () => ({ title: emptyPair(), views: 0, engagement: 0, image: '' }),
  stats: () => ({ value: '', label: emptyPair() }), testimonials: () => ({ name: '', quote: emptyPair() }),
  tools: () => '', videos: () => '',
};

function editable(data: Content): Content {
  return { ...data, projects: data.projects.map(p => ({
    ...p, image: p.image ?? '', url: p.url ?? '', samples: p.samples ?? [], videos: p.videos ?? [], result: p.result ?? emptyPair(),
  })) };
}

function itemLabel(value: unknown, fallback: string): string {
  if (typeof value === 'string') return value || fallback;
  if (!isRecord(value)) return fallback;
  for (const candidate of [value.name, value.title, value]) {
    if (typeof candidate === 'string' && candidate) return candidate;
    if (isRecord(candidate)) {
      if (typeof candidate.ar === 'string' && candidate.ar) return candidate.ar;
      if (typeof candidate.en === 'string' && candidate.en) return candidate.en;
    }
  }
  return fallback;
}

function Field({ value, name, change }: { value: unknown; name: string; change: (next: unknown) => void }) {
  const label = labels[name] || name;
  if (Array.isArray(value)) {
    const items: unknown[] = value;
    function move(index: number, target: number) {
      const reordered = items.slice();
      const [item] = reordered.splice(index, 1);
      reordered.splice(target, 0, item);
      change(reordered);
    }
    return <div className="cms-array">
      <h3>{label} <span>({items.length})</span></h3>
      {items.map((item, i) => <details key={i}>
        <summary>{itemLabel(item, label + ' ' + (i + 1))}</summary>
        <div className="cms-item">
          <Field name={typeof item === 'string' ? label : name} value={item}
            change={next => change(items.map((current, index) => index === i ? next : current))} />
          <div className="cms-controls">
            <button type="button" aria-label="تحريك لأعلى" disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
            <button type="button" aria-label="تحريك لأسفل" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>↓</button>
            <button type="button" onClick={() => {
              if (window.confirm('حذف العنصر من المسودة؟')) change(items.filter((_, index) => index !== i));
            }}>حذف</button>
          </div>
        </div>
      </details>)}
      <button type="button" className="cms-add" onClick={() => change([...items, (templates[name] || emptyPair)()])}>+ إضافة عنصر</button>
    </div>;
  }
  if (isRecord(value)) {
    const bilingual = typeof value.ar === 'string' && typeof value.en === 'string';
    const parts: [string, unknown][] = bilingual ? [['ar', value.ar], ['en', value.en]] :
      Object.entries(value).filter(([key]) => Object.hasOwn(labels, key));
    const fields = parts.map(([key, item]) => <Field key={key} name={key} value={item} change={next => change({ ...value, [key]: next })} />);
    return bilingual ? <fieldset className="cms-fields bilingual"><legend>{label}</legend>{fields}</fieldset>
      : <div className="cms-fields">{fields}</div>;
  }
  if (typeof value === 'number') return <label>{label}<input type="number" min={0} step={1} value={value}
    onChange={event => change(event.target.valueAsNumber || 0)} /></label>;
  const string = typeof value === 'string' ? value : '';
  if (name === 'ar' || name === 'en') return <label>{label}<textarea rows={3} dir={name === 'ar' ? 'rtl' : 'ltr'}
    lang={name} value={string} onChange={event => change(event.target.value)} /></label>;
  return <label>{label}<input type={name === 'email' ? 'email' : 'text'} dir="auto" value={string}
    onChange={event => change(event.target.value)} /></label>;
}

function Media() {
  const [state, update] = useState({ busy: false, url: '', message: '', error: false });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    update({ busy: true, url: '', message: 'جارٍ الرفع…', error: false });
    try {
      const result = await upload(data);
      update({ busy: false, url: result.url || '', error: !result.url, message: result.url ? 'تم رفع الملف.' : result.error || 'تعذر الرفع.' });
    } catch {
      update({ busy: false, url: '', error: true, message: 'تعذر الاتصال أثناء الرفع.' });
    }
  }
  return <div className="cms-media">
    <form onSubmit={submit}>
      <label>الملف<input type="file" name="file" required accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf" /></label>
      <p>حتى 4 ميجابايت. يحصل الملف على رابط عام عند الرفع.</p>
      <button type="submit" className="button button-dark" disabled={state.busy}>رفع إلى مكتبة الموقع</button>
    </form>
    {state.url && <div className="cms-media-link"><label>الرابط لاستخدامه في حقل الوسائط
      <input value={state.url} readOnly dir="ltr" onFocus={event => event.target.select()} /></label>
      <button type="button" onClick={async () => {
        try {
          await navigator.clipboard.writeText(state.url);
          update({ ...state, message: 'تم نسخ الرابط.' });
        } catch {
          update({ ...state, message: 'حدد حقل الرابط لنسخه يدويًا.' });
        }
      }}>نسخ الرابط</button>
    </div>}
    {state.message && <p role={state.error ? 'alert' : 'status'}>{state.message}</p>}
  </div>;
}

function Inbox({ inquiries }: { inquiries: Inquiry[] | null }) {
  if (!inquiries) return <p role="alert">تعذر تحميل طلبات التعاون.</p>;
  if (!inquiries.length) return <p>لا توجد طلبات تعاون حتى الآن.</p>;
  return <div className="cms-inbox">
    <p>أحدث {inquiries.length} من الطلبات المستلمة.</p>
    {inquiries.map(inquiry => <details key={inquiry.id}>
      <summary>{inquiry.name} {inquiry.created_at && <time dateTime={inquiry.created_at}>{inquiry.created_at.slice(0, 10)}</time>}</summary>
      <div><p dir="auto">{inquiry.message}</p><span dir="ltr">{inquiry.email}</span></div>
    </details>)}
  </div>;
}

type Props = {
  data: Content; version: string; accountId: string; inbox: Inquiry[] | null; visits: number | null; malformed: Key[];
};

export default function Editor({ data, version, accountId, inbox, visits, malformed }: Props) {
  const [published, setPublished] = useState(() => editable(data));
  const [draft, setDraft] = useState(published);
  const [currentVersion, setVersion] = useState(version);
  const [tab, setTab] = useState(sections[0]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [hasLocal, setHasLocal] = useState(false);
  const [fields, setFields] = useState<Key[]>([]);
  const storageKey = 'shahd-v5-draft:' + accountId;
  const changed = (Object.keys(draft) as Key[]).filter(key => JSON.stringify(draft[key]) !== JSON.stringify(published[key]));

  useEffect(() => {
    try { setHasLocal(Boolean(localStorage.getItem(storageKey))); } catch { /* Storage is optional. */ }
  }, [storageKey]);

  function store() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: currentVersion, draft }));
      setHasLocal(true);
      setMessage('حُفظت المسودة على هذا الجهاز.');
    } catch { setMessage('تعذر الحفظ على هذا الجهاز.'); }
  }

  function restore() {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!isRecord(value) || !isRecord(value.draft)) throw Error();
      const saved = value.draft;
      if (!Object.keys(published).every(key => Object.hasOwn(saved, key)) ||
        !Array.isArray(saved.projects) || !saved.projects.every(isRecord)) throw Error();
      const restored = Object.fromEntries(Object.keys(published).map(key => [key, saved[key]]));
      if (value.version !== currentVersion && !window.confirm('هذه المسودة من إصدار أقدم. راجع محتواها قبل النشر. استعادتها؟')) return;
      setDraft(editable(restored as Content));
      setMessage('تمت استعادة المسودة. راجعها قبل النشر.');
    } catch { setMessage('تعذر استعادة المسودة.'); }
  }

  async function publish() {
    const missing = invalidFields(draft);
    if (missing.length) {
      setFields(missing);
      setTab(sections.find(section => section.fields?.includes(missing[0])) || sections[0]);
      setMessage('راجع الحقول المحددة قبل النشر.');
      return;
    }
    if (changed.some(key => malformed.includes(key)) &&
      !window.confirm('بعض الحقول الأصلية في هذا القسم لا تطابق الصيغة المطلوبة. استبدالها بالقيم الحالية؟')) return;
    setBusy(true);
    setMessage('جارٍ النشر…');
    try {
      const result = await save(JSON.stringify(draft), currentVersion, changed);
      if (!result.version) {
        setMessage(result.error || 'تعذر النشر.');
        return;
      }
      setVersion(result.version);
      setPublished(draft);
      setMessage('تم نشر التغييرات على الموقع.');
      try {
        localStorage.removeItem(storageKey);
        setHasLocal(false);
      } catch { /* Publication has already succeeded. */ }
    } catch {
      setMessage('تعذر الاتصال أثناء النشر.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="cms-content">
    <div className="cms-overview">
      <div><span>المشاريع المنشورة</span><strong>{published.projects.length}</strong></div>
      <div><span>النتائج المنشورة</span><strong>{published.performance.length}</strong></div>
      <div><span>جلسات الزيارة المسجلة</span><strong>{visits ?? '—'}</strong></div>
      <div><span>طلبات التعاون المعروضة</span><strong>{inbox?.length ?? '—'}</strong></div>
    </div>
    <div className="cms-layout">
      <nav className="cms-nav" aria-label="أقسام الإدارة">{sections.map(section =>
        <button key={section.id} type="button" aria-current={tab.id === section.id ? 'page' : undefined}
          onClick={() => setTab(section)}>{section.title}</button>)}</nav>
      <section className="cms-panel" aria-labelledby="cms-section">
        <div className="cms-panel-title"><h2 id="cms-section">{tab.title}</h2>
          {!!changed.length && <span>تعديلات غير منشورة</span>}</div>
        {tab.fields && <>
          {tab.fields.some(key => malformed.includes(key)) && <p className="admin-error">بعض البيانات القديمة في هذا القسم تحتاج مراجعة قبل تعديلها.</p>}
          <fieldset className="cms-edit" disabled={busy}>
            {tab.fields.map(key => <div key={key} className={fields.includes(key) ? 'cms-invalid' : ''}>
              {fields.includes(key) && <p className="admin-error">راجع {labels[key]}.</p>}
              <Field name={key} value={draft[key]} change={value => {
                setDraft(current => ({ ...current, [key]: value }));
                setFields(current => current.filter(field => field !== key));
              }} />
            </div>)}
          </fieldset>
        </>}
        {tab.id === 'media' && <Media />}
        {tab.id === 'inbox' && <Inbox inquiries={inbox} />}
        <div className="cms-toolbar">
          <button type="button" className="button button-dark" disabled={busy || !changed.length} onClick={publish}>نشر التغييرات</button>
          <button type="button" disabled={busy || !changed.length} onClick={store}>حفظ مسودة محلية</button>
          <button type="button" disabled={busy || !hasLocal} onClick={restore}>استعادة مسودة</button>
          <button type="button" disabled={busy || !changed.length} onClick={() => {
            if (window.confirm('إلغاء التعديلات غير المنشورة؟')) { setDraft(published); setFields([]); setMessage('أُعيد تحميل النسخة المنشورة.'); }
          }}>إلغاء التعديلات</button>
          <p role="status">{message}</p>
        </div>
      </section>
    </div>
  </div>;
}
