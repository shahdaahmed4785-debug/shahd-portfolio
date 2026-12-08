from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for reduced in ('reduce','no-preference'):
  page=b.new_page(viewport={'width':390,'height':844},reduced_motion=reduced)
  page.set_content(Path('/tmp/shahd-fixtures/ar.html').read_text())
  page.add_script_tag(path='public/editorial.js')
  a=page.locator('a[data-lightbox]').first
  a.evaluate("el => el.href = 'https://example.com/example.png'")
  a.click(); assert page.locator('dialog').is_visible(); page.keyboard.press('Escape'); assert not page.locator('dialog').is_visible()
  d=page.locator('.strategy-index details').first; d.locator('summary').click(); assert d.locator('p').is_visible()
  assert page.locator('h1').is_visible(); page.close()
 b.close()
print('PASS optional lightbox and native strategy disclosure, normal and reduced motion')
