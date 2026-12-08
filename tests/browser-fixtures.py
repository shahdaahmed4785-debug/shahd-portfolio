from playwright.sync_api import sync_playwright
from pathlib import Path
import re,base64,mimetypes,os,sys
root=Path.cwd(); fixtures=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/shahd-fixtures'); errors=[]; n=0
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 for width,height in [(320,640),(360,800),(412,915),(768,1024),(1440,900)]:
  ctx=browser.new_context(viewport={'width':width,'height':height},java_script_enabled=False,is_mobile=width<500,has_touch=width<500)
  page=ctx.new_page()
  for name in ['ar','en','ar-shahenda','en-cheerful','ar-filter']:
   html=(fixtures/(name+'.html')).read_text(); html=re.sub(r'src="(/[^"]+)"',lambda m:'src="data:'+str(mimetypes.guess_type(m[1])[0])+';base64,'+base64.b64encode((root/'public'/m[1].lstrip('/')).read_bytes()).decode()+'"',html); page.set_content(html); page.locator('h1').wait_for(state='visible'); assert page.locator('header').is_visible(); assert page.locator('footer.end').is_visible(); assert page.locator('footer.end a[href="https://aymetrax.com/"]').count()==1
   # DOM measurement uses browser automation even with page script disabled.
   overflow=page.evaluate('document.documentElement.scrollWidth > innerWidth + 2')
   if overflow: errors.append((width,name,page.evaluate('({scroll:document.documentElement.scrollWidth,width:innerWidth})')))
   assert page.locator('form[action="/api/contact"]').count()==1
   if name in ('ar','en'): assert page.locator('.result-card').count()==5; assert page.locator('.project').count()==5; assert page.locator('.results-grid').is_visible()
   if name=='ar-filter': assert page.locator('.project').count()==1
   if width==360 and name=='ar': page.screenshot(path=str(fixtures/'mobile-preview.png'),full_page=False)
   if width==1440 and name=='en':page.screenshot(path=str(fixtures/'desktop-preview.png'),full_page=False)
   n+=1
  ctx.close()
 browser.close()
print('Browser fixture cases:',n,'overflow:',errors)
assert not errors
