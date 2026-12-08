import type { Content, Project } from '../lib/content';

type Language = 'ar' | 'en';
type Props = {
  c: Content;
  project?: Project;
  lang?: Language;
  notice?: string;
  query?: string;
  category?: string;
};

const collection = 'The Signature Collection';
const covers: Record<string, string> = {
  '/work/79.jpeg': '/work/79-cover.webp',
  '/work/90.jpeg': '/work/90-cover.webp',
  '/work/98.jpeg': '/work/98-cover.webp',
  '/work/106.jpeg': '/work/106-cover.webp',
};

export default function Portfolio({ c, project, lang = 'ar', notice, query = '', category = '' }: Props) {
  const ar = lang === 'ar';
  const t = (arabic: string, english: string) => ar ? arabic : english;
  const suffix = ar ? '' : '?lang=en';
  const home = '/' + suffix;
  const path = project ? '/work/' + project.slug : '/';
  const marker = <span className="link-mark" aria-hidden="true" />;
  const matches = c.projects.filter(p => (!category || p.category[lang] === category) &&
    (!query || [p.name[lang], p.category[lang], p.role[lang]].join(' ').toLowerCase().includes(query.toLowerCase())));
  const projectLink = (p: Project) => '/work/' + p.slug + suffix;
  const next = project && c.projects.length > 1
    ? c.projects[(c.projects.indexOf(project) + 1) % c.projects.length]
    : undefined;
  const number = new Intl.NumberFormat('en-US');
  const results = [...c.performance].sort((a, b) => b.views - a.views);
  const views = results.reduce((sum, item) => sum + item.views, 0);
  const engagements = results.reduce((sum, item) => sum + item.engagement, 0);

  return <div className="signature" lang={lang} dir={ar ? 'rtl' : 'ltr'}>
    <a className="skip" href="#main">{t('انتقل إلى المحتوى', 'Skip to content')}</a>
    <header className="site-header">
      <div className="frame header-inner">
        <a className="wordmark" href={home} aria-label={t('شهد صالح، الرئيسية', 'Shahd Saleh, home')}>
          <span className="monogram" aria-hidden="true">S<span>.</span></span>
          <span lang="en" dir="ltr">SHAHD <b>SALEH</b></span>
        </a>
        <nav aria-label={t('التنقل الرئيسي', 'Main navigation')}>
          <a href={home + '#work'}>{t('الأعمال', 'Work')}</a>
          {c.performance.length > 0 && <a href={home + '#results'}>{t('النتائج', 'Results')}</a>}
          <a href={home + '#about'}>{t('عن شهد', 'About')}</a>
          <a href={home + '#contact'}>{t('تواصل', 'Contact')}</a>
        </nav>
        <a className="language" href={path + (ar ? '?lang=en' : '?lang=ar')} lang={ar ? 'en' : 'ar'}>
          {t('EN', 'عربي')}
        </a>
      </div>
    </header>

    <main id="main">
      {project ? <>
        <section className="case-hero">
          <div className="frame case-intro">
            <a className="text-link" href={home + '#work'}>{t('كل الأعمال', 'All work')} {marker}</a>
            <div className="category">{project.category[lang]}</div>
            <h1>{project.name[lang]}</h1>
            <p>{project.about[lang]}</p>
          </div>
        </section>
        <section className="frame case-body">
          <div>
            <div className="case-block"><h2>{t('التحدي', 'The challenge')}</h2><p>{project.challenge[lang]}</p></div>
            <div className="case-block"><h2>{t('دوري في المشروع', 'My role')}</h2><p>{project.role[lang]}</p></div>
            {project.steps.length > 0 && <div className="case-block">
              <h2>{t('كيف نفّذنا العمل؟', 'How the work came together')}</h2>
              <ol className="steps">{project.steps.map((step, i) => <li key={i}>{step[lang]}</li>)}</ol>
            </div>}
            {project.result?.[lang] && <div className="case-block outcome"><h2>{t('النتيجة', 'The outcome')}</h2><p>{project.result[lang]}</p></div>}
            {project.url && <a className="button button-dark" href={project.url} target="_blank" rel="noopener noreferrer">{t('زيارة المشروع', 'Visit project')} {marker}</a>}
          </div>
          {project.image && <figure className="case-proof">
            <a href={project.image} data-evidence target="_blank" rel="noopener noreferrer">
              <img src={project.image} alt={t('لقطة من مشروع ', 'Project screenshot for ') + project.name[lang]} width={1112} height={1538} decoding="async" />
            </a>
            <figcaption>{t('لقطة من العمل · افتحها بالحجم الكامل', 'From the project · open full size')}</figcaption>
          </figure>}
        </section>
        {!!project.samples?.length && <section className="frame writing section-space">
          <h2>{t('عينات من الكتابة', 'Writing samples')}</h2>
          <div className="writing-list">{project.samples.map((sample, i) => <blockquote key={i}>{sample[lang]}</blockquote>)}</div>
        </section>}
        {!!project.videos?.length && <section className="frame section-space">
          <h2>{t('الفيديوهات', 'Videos')}</h2>
          <div className="videos">{project.videos.filter(Boolean).map((video, i) => <video key={i} src={video} controls preload="none" playsInline />)}</div>
        </section>}
        {next && <a className="next-case frame" href={projectLink(next)}>
          <span><small>{t('المشروع التالي', 'Next case study')}</small><strong>{next.name[lang]}</strong></span>{marker}
        </a>}
      </> : <>
        <section className="hero">
          <div className="frame hero-inner">
            <div className="hero-copy">
              <p className="collection" lang="en" dir="ltr">{collection}</p>
              <h1>{c.name[lang]}</h1>
              <p className="hero-role">{c.title[lang]}</p>
              <p className="hero-note">{c.tagline[lang]}</p>
              <div className="hero-actions">
                <a className="button button-ivory" href="#work">{t('استكشف الأعمال', 'Explore the work')} {marker}</a>
                {c.pdf && <a className="text-link" href={c.pdf} download>{t('البورتفوليو PDF', 'Portfolio PDF')} <span aria-hidden="true">↓</span></a>}
              </div>
            </div>
            <figure className="hero-image">
              <img src={c.portrait || '/signature-cover.webp'} alt={c.portrait ? c.name[lang] : ''} width={1200} height={800} fetchPriority="high" />
            </figure>
          </div>
        </section>

        <section className="frame section-space" id="work">
          <div className="section-head">
            <div><h2>{t('أعمال مختارة', 'Selected work')}</h2>
              <p>{t('مشروعات في استراتيجية المحتوى، والكتابة، وإدارة التنفيذ.', 'Projects across content strategy, copywriting and production.')}</p></div>
            <form method="get" action="/#work" className="filter" role="search" aria-label={t('البحث في الأعمال', 'Search work')}>
              {lang === 'en' && <input type="hidden" name="lang" value={lang} />}
              <label><span>{t('البحث', 'Search')}</span><input name="q" defaultValue={query} maxLength={100} /></label>
              <label><span>{t('التصنيف', 'Category')}</span><select name="category" defaultValue={category}>
                <option value="">{t('كل التصنيفات', 'All categories')}</option>
                {Array.from(new Set(c.projects.map(item => item.category[lang]))).map(item => <option key={item}>{item}</option>)}
              </select></label>
              <button type="submit" className="button button-dark">{t('عرض', 'Apply')}</button>
            </form>
          </div>
          {matches.length ? <div className="project-list">
            {matches.map((p, i) => <article key={p.slug} className="project-entry">
              <a href={projectLink(p)}>
                <div className={'project-art ' + (p.image ? '' : 'type-art')}>
                  {p.image ? <img src={Object.hasOwn(covers, p.image) ? covers[p.image] : p.image} alt="" width={720} height={350} loading="lazy" decoding="async" />
                    : <span>{p.name[lang]}</span>}
                </div>
                <div className="project-summary">
                  <p className="category">{p.category[lang]}</p>
                  <h3>{p.name[lang]}</h3>
                  <p>{p.role[lang]}</p>
                  <span className="case-link">{t('اقرأ دراسة الحالة', 'Read case study')} {marker}</span>
                </div>
                <span className="project-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              </a>
            </article>)}
          </div> : <p className="empty-state">{t('لا توجد أعمال تطابق البحث.', 'No projects match your search.')} <a href={home + '#work'}>{t('عرض كل الأعمال', 'View all work')}</a></p>}
        </section>

        {results.length > 0 && <section className="results section-space" id="results">
          <div className="frame">
            <div className="section-head"><div><h2>{t('نتائج المحتوى', 'Content performance')}</h2>
              <p>{t('إجمالي أداء المنشورات المختارة أدناه، حسب إحصاءات المنصة.', 'Combined performance for the posts below, as reported by the platform.')}</p></div></div>
            <dl className="metrics">
              <div><dt>{t('المشاهدات', 'Views')}</dt><dd>{number.format(views)}</dd></div>
              <div><dt>{t('التفاعلات', 'Engagements')}</dt><dd>{number.format(engagements)}</dd></div>
              <div><dt>{t('التفاعلات ÷ المشاهدات', 'Engagements / views')}</dt><dd>{views ? (100 * engagements / views).toFixed(2) + '%' : '—'}</dd></div>
            </dl>
            <div className="result-list">
              {results.map((r, i) => <article className="result-row" key={i}>
                <a className="evidence-thumb" href={r.image} data-evidence target="_blank" rel="noopener noreferrer"
                  aria-label={t('فتح إثبات: ', 'Open evidence: ') + r.title[lang]}>
                  <img src={r.image} alt="" width={718} height={1600} loading="lazy" decoding="async" />
                </a>
                <div className="result-copy"><h3>{r.title[lang]}</h3>
                  <div className="track" aria-hidden="true"><span style={{ width: (100 * r.views / Math.max(1, results[0].views)) + '%' }} /></div>
                </div>
                <p className="result-value"><strong>{number.format(r.views)}</strong> {t('مشاهدة', 'views')}</p>
                <p className="result-value"><strong>{number.format(r.engagement)}</strong> {t('تفاعل', 'engagements')}</p>
              </article>)}
            </div>
          </div>
        </section>}

        <section id="about" className="frame section-space about">
          <div><h2>{t('عن شهد', 'About Shahd')}</h2><p className="about-bio">{c.bio[lang]}</p>
            {c.philosophy[lang] && <blockquote>{c.philosophy[lang]}</blockquote>}
            {!!c.stats.length && <dl className="profile-stats">{c.stats.map((s, i) => <div key={i}><dt>{s.label[lang]}</dt><dd>{s.value}</dd></div>)}</dl>}
          </div>
          <div><h3>{t('مجالات العمل', 'Areas of practice')}</h3>
            <ul className="practice">{c.skills.map((skill, i) => <li key={i}>{skill[lang]}</li>)}</ul>
            {!!c.workflow.length && <details className="workflow"><summary>{t('منهجية العمل', 'How I work')}</summary>
              <ol className="steps">{c.workflow.map((step, i) => <li key={i}>{step[lang]}</li>)}</ol></details>}
            {!!c.tools.length && <p className="tools">{c.tools.join(' · ')}</p>}
          </div>
        </section>
        {!!c.samples.length && <section className="writing-band"><div className="frame writing section-space">
          <h2>{t('من دفتر الكتابة', 'From the writing desk')}</h2>
          <div className="writing-list">{c.samples.map((sample, i) => <blockquote key={i}>{sample[lang]}</blockquote>)}</div>
        </div></section>}
        {!!c.testimonials.length && <section className="frame writing section-space">
          <h2>{t('آراء العملاء', 'Client notes')}</h2>
          <div className="writing-list">{c.testimonials.map((item, i) => <figure key={i}><blockquote>{item.quote[lang]}</blockquote><figcaption>{item.name}</figcaption></figure>)}</div>
        </section>}
      </>}

      <section className="contact section-space" id="contact">
        <div className="frame contact-inner">
          <div><h2>{t('نتكلم عن مشروعك؟', 'Let’s talk about your project.')}</h2>
            <div className="contact-links">
              <a href={'mailto:' + c.email} dir="ltr">{c.email}</a>
              {c.whatsapp && <a href={c.whatsapp}>WhatsApp {marker}</a>}
              {c.linkedin && <a href={c.linkedin}>LinkedIn {marker}</a>}
              {c.instagram && <a href={c.instagram}>Instagram {marker}</a>}
            </div>
          </div>
          <form className="contact-form" method="post" action="/api/contact">
            <input type="hidden" name="lang" value={lang} />
            <label>{t('الاسم', 'Name')}<input name="name" autoComplete="name" required maxLength={100} /></label>
            <label>{t('البريد الإلكتروني', 'Email')}<input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
            <label>{t('الشركة (اختياري)', 'Company (optional)')}<input name="company" autoComplete="organization" maxLength={120} /></label>
            <label>{t('الخدمة', 'Service')}<select name="service"><option value="">{t('اختر الخدمة', 'Select a service')}</option>{c.skills.map((x, i) => <option key={i}>{x[lang]}</option>)}</select></label>
            <label>{t('الهاتف (اختياري)', 'Phone (optional)')}<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
            <label className="message">{t('تفاصيل المشروع', 'Project details')}<textarea name="message" rows={3} required maxLength={2000} /></label>
            <input hidden name="website" tabIndex={-1} autoComplete="off" />
            <button className="button button-ivory" type="submit">{t('إرسال طلب تعاون', 'Send an inquiry')} {marker}</button>
            {notice === 'sent' && <p role="status">{t('تم إرسال طلبك.', 'Your inquiry was sent.')}</p>}
            {notice === 'failed' && <p role="alert">{t('تعذر الإرسال الآن. يمكنك التواصل عبر البريد أو واتساب.', 'Sending failed. You can reach me by email or WhatsApp.')}</p>}
          </form>
        </div>
      </section>
    </main>
    <footer className="site-footer"><div className="frame footer-inner">
      <span>© {new Date().getFullYear()} {c.name[lang]}</span>
      <a href="https://aymetrax.com/" target="_blank" rel="noopener noreferrer">{t('تصميم وتطوير', 'Design & development')} · Aymetra X {marker}</a>
      <a href="/admin">{t('الإدارة', 'Admin')}</a>
    </div></footer>
    <dialog className="evidence-dialog" aria-label={t('عرض الصورة', 'Image preview')}>
      <form method="dialog"><button type="submit" aria-label={t('إغلاق الصورة', 'Close image')}>×</button></form>
    </dialog>
  </div>;
}
