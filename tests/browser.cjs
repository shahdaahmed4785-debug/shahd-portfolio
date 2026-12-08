const assert = require('node:assert/strict');
const { chromium, devices } = require(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:3045';
const fixture = 'http://127.0.0.1:' + (process.env.FIXTURE_PORT || 45451);
const fixtureCall = async path => {
  const response = await fetch(fixture + '/_fixture/' + path);
  assert.equal(response.status, 200);
  return response.json();
};
const paths = ['/','/?lang=en','/work/cheerful','/work/shahenda?lang=en','/work/aymetra','/admin'];
const password = 'Fixture-password-52';
const login = async (page, email, secret = password) => {
  await page.goto(origin + '/admin');
  await page.locator('[name=email]').fill(email);
  await page.locator('[name=password]').fill(secret);
  await Promise.all([page.waitForURL(url => url.pathname === '/admin'), page.getByRole('button', { name: 'تسجيل الدخول' }).click()]);
};
const title = page => page.locator('h1').innerText();

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  try {
    await fixtureCall('reset');
    const errors = [];
    let layouts = 0;
    for (const width of [320, 360, 390, 412, 768, 1024, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, javaScriptEnabled: false });
      const page = await context.newPage();
      for (const path of paths) {
        const response = await page.goto(origin + path);
        assert.equal(response.status(), 200, path);
        assert((await title(page)).length > 0, path);
        assert.equal(await page.locator('html').getAttribute('lang'), path.includes('lang=en') ? 'en' : 'ar');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), width + ' ' + path);
        if (path !== '/admin') assert(await page.locator('footer a[href="https://aymetrax.com/"]').isVisible());
        layouts++;
      }
      await context.close();
    }
    console.log('PASS ' + layouts + ' production-build layouts with page JS disabled (7 widths / 6 URLs)');

    const desktop = await browser.newContext();
    const android = await browser.newContext(devices['Pixel 7']);
    const reduced = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await desktop.newPage();
    const mobile = await android.newPage();
    const still = await reduced.newPage();
    for (const target of [page, mobile, still]) {
      target.on('pageerror', error => errors.push(error.message));
      target.on('console', message => {
        if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text());
      });
    }
    await page.goto(origin);
    await mobile.goto(origin);
    await still.goto(origin);
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return { heading: getComputedStyle(document.querySelector('h1')).fontFamily,
        loaded: [...document.fonts].filter(font => font.family === 'Alexandria' && font.status === 'loaded').length };
    });
    assert(fonts.heading.startsWith('Alexandria'));
    assert(fonts.loaded >= 2, JSON.stringify(fonts));
    assert.equal(await still.locator('.hero-image img').evaluate(element => getComputedStyle(element).animationName), 'none');
    assert.equal(await mobile.locator('.hero-image img').evaluate(element => element.naturalWidth > 0), true);
    if (process.env.QA_SCREENSHOTS) {
      await page.screenshot({ path: process.env.QA_SCREENSHOTS + '/desktop.png' });
      await mobile.screenshot({ path: process.env.QA_SCREENSHOTS + '/mobile.png' });
    }
    const evidence = page.locator('[data-evidence]').first();
    await evidence.click();
    assert(await page.locator('dialog').isVisible());
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({ state: 'hidden' });
    assert(await evidence.evaluate(element => element === document.activeElement));
    await page.locator('input[name=q]').fill('Cheerful');
    await page.getByRole('button', { name: 'عرض', exact: true }).click();
    await page.waitForURL(/q=Cheerful/);
    assert.equal(await page.locator('.project-entry').count(), 1);
    await page.locator('.project-entry a').click();
    await page.waitForURL('**/work/cheerful');
    assert.equal(await title(page), 'Cheerful Companies');
    await page.locator('.next-case').click();
    await page.waitForURL('**/work/shahenda');
    assert.equal((await page.goto(origin + '/work/unknown-case')).status(), 404);
    const sitemap = await fetch(origin + '/sitemap.xml').then(r => r.text());
    assert(sitemap.includes('/work/cheerful?lang=en'));
    assert((await fetch(origin + '/robots.txt').then(r => r.text())).includes('Disallow: /admin'));
    console.log('PASS local font delivery, Android viewport, reduced motion, accessible dialog, filtering, case navigation, 404 and SEO routes');

    let response = await fetch(origin + '/');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert(response.headers.get('content-security-policy').includes("frame-ancestors 'none'"));
    assert(!response.headers.has('x-powered-by'));
    const opts = { method: 'POST', headers: { 'content-type': 'application/json', origin }, redirect: 'manual' };
    const payload = { name: 'Browser Fixture', email: 'writer@example.test', message: 'Portfolio inquiry' };
    const send = (content, from = origin) => fetch(origin + '/api/contact', { ...opts, headers: { ...opts.headers, origin: from }, body: JSON.stringify(content) });
    assert.equal((await send(payload, 'https://elsewhere.example')).status, 403);
    assert.equal((await send({ ...payload, email: 'bad' })).status, 400);
    assert.equal((await send({ ...payload, message: 'x'.repeat(13000) })).status, 413);
    assert.equal((await send({ ...payload, website: 'bot' })).status, 200);
    assert.equal((await fixtureCall('state')).inquiries.length, 0);
    assert.equal((await send(payload)).status, 200);
    assert.equal((await send(payload)).status, 200);
    assert.equal((await send(payload)).status, 200);
    assert.equal((await send(payload)).status, 429);
    await mobile.locator('[name=name]').fill('Native form');
    await mobile.locator('[name=email]').fill('native@example.test');
    await mobile.locator('[name=message]').fill('From a mobile context');
    await mobile.getByRole('button', { name: 'إرسال طلب تعاون' }).click();
    await mobile.waitForURL(/contact=sent/);
    assert(await mobile.getByText('تم إرسال طلبك.').isVisible());
    console.log('PASS runtime security headers, origin checks, body caps, validation, email rate limit, honeypot and native contact');

    await login(page, 'owner@example.test', 'wrong');
    await page.waitForURL(/error=credentials/);
    await login(page, 'visitor@example.test');
    await page.waitForURL(/error=permission/);
    assert.equal((await desktop.cookies()).filter(cookie => cookie.name.includes('-auth-token')).length, 0);
    await login(page, '  OWNER@EXAMPLE.TEST ');
    await page.getByRole('heading', { name: 'إدارة بورتفوليو شهد صالح' }).waitFor();
    assert((await desktop.cookies()).some(cookie => cookie.httpOnly && cookie.sameSite === 'Lax'));
    assert((await page.request.get(origin + '/admin')).headers()['cache-control'].includes('no-store'));
    await page.reload();
    assert((await title(page)).startsWith('إدارة'));
    await login(mobile, 'other@example.test');
    await mobile.getByRole('heading', { name: 'إدارة بورتفوليو شهد صالح' }).waitFor();
    console.log('PASS credentials and owner gating, two separate browser sessions, HttpOnly/Lax cookie and reload');

    const profile = page.locator('fieldset.bilingual').filter({ has: page.locator('legend', { hasText: /^الاسم$/ }) }).getByLabel('English');
    const profileMobile = mobile.locator('fieldset.bilingual').filter({ has: mobile.locator('legend', { hasText: /^الاسم$/ }) }).getByLabel('English');
    await profile.fill('Shahd Signature Fixture');
    await page.getByRole('button', { name: 'حفظ مسودة محلية' }).click();
    await page.reload();
    await page.getByRole('button', { name: 'استعادة مسودة' }).click();
    assert.equal(await profile.inputValue(), 'Shahd Signature Fixture');
    await page.getByRole('button', { name: 'نشر التغييرات' }).click();
    await page.getByText('تم نشر التغييرات على الموقع.').waitFor();
    await profileMobile.fill('Stale draft');
    await mobile.getByRole('button', { name: 'نشر التغييرات' }).click();
    await mobile.getByText(/نُشر إصدار أحدث/).waitFor();
    const data = await fixtureCall('state');
    assert.equal(data.portfolio.name.en, 'Shahd Signature Fixture');
    assert.deepEqual(data.portfolio.preservedMetadata, { legacy: true });
    assert((await fetch(origin + '/?lang=en').then(r => r.text())).includes('<h1>Shahd Signature Fixture</h1>'));
    await page.getByRole('button', { name: 'طلبات التعاون', exact: true }).click();
    assert(await page.getByText('Native form', { exact: false }).isVisible());
    await page.getByRole('button', { name: 'رفع الوسائط', exact: true }).click();
    await page.locator('[name=file]').setInputFiles({
      name: 'invalid.webp', mimeType: 'image/webp', buffer: Buffer.from('this is not an image'),
    });
    await page.getByRole('button', { name: 'رفع إلى مكتبة الموقع' }).click();
    await page.getByText('محتوى الملف لا يطابق صيغته.').waitFor();
    await page.locator('[name=file]').setInputFiles('public/signature-cover.webp');
    await page.getByRole('button', { name: 'رفع إلى مكتبة الموقع' }).click();
    await page.getByText('تم رفع الملف.').waitFor();
    assert.equal((await fixtureCall('state')).uploads, 1);
    await page.getByRole('button', { name: 'تسجيل الخروج' }).click();
    await page.getByRole('button', { name: 'تسجيل الدخول' }).waitFor();
    await page.reload();
    assert.equal(await title(page), 'لوحة الإدارة');
    assert.equal((await desktop.cookies()).filter(cookie => cookie.name.includes('-auth-token')).length, 0);
    await mobile.reload();
    assert((await title(mobile)).startsWith('إدارة'));
    console.log('PASS local CMS draft/restore, publish, stale edit protection, legacy field preservation, inbox, upload and local logout scope');

    await fixtureCall('outage');
    await page.goto(origin);
    assert.equal(await title(page), 'شهد صالح');
    assert(await page.locator('.hero-image').isVisible());
    await fixtureCall('outage');
    assert.deepEqual(errors, []);
    console.log('PASS fallback on unavailable backend and zero uncaught page errors or CSP console violations');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
