import json,re,time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(ROOT/m.group(1)).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(ROOT/m.group(1)).read_text()+'</script>',html)
results={'checks':[],'errors':[]}
def ck(name,fn):
 try:ok=fn();results['checks'].append({'test':name,'ok':bool(ok)})
 except Exception as e:results['checks'].append({'test':name,'ok':False,'detail':str(e)[:200]})
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 for w,h,mode in [(1440,900,'desktop'),(390,844,'phone')]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_default_timeout(2500)
  page.on('pageerror',lambda e:results['errors'].append(str(e)))
  page.set_content(html,wait_until='domcontentloaded',timeout=30000)
  ck(mode+' component count',lambda: page.locator('#componentCards .comp-card').count()==38)
  ck(mode+' variant count',lambda: page.locator('#variantCount').inner_text()=='590')
  ck(mode+' navigation mode',lambda:page.evaluate("(()=>{document.querySelector('[data-mode=theme]').click();return document.querySelectorAll('#themeCards .theme-card').length})()") ==11)
  ck(mode+' theme preview',lambda:page.evaluate("(()=>{[...document.querySelectorAll('#themeCards .theme-card')].find(e=>e.textContent.includes('深海夜幕')).click();return document.querySelectorAll('#gallery .sample-card').length})()") ==8)
  ck(mode+' inspector code',lambda:page.evaluate("(()=>{document.querySelector('.try-btn').click();return document.getElementById('inspectCode').textContent.includes('CandyUI.')})()"))
  ck(mode+' no overflow',lambda:page.evaluate('document.documentElement.scrollWidth<=window.innerWidth+3'))
  if mode=='phone':
   ck(mode+' drawer',lambda:page.evaluate("(()=>{document.querySelector('#mobileDrawer').click();return document.querySelector('#appSidebar').classList.contains('open')})()"))
  ck(mode+' library component link',lambda:page.evaluate("(()=>{document.querySelector('[data-mode=component]').click();document.querySelector('.comp-card').click();return document.querySelectorAll('#gallery .sample-card').length>0})()"))
  page.close()
 b.close()
results['passed']=sum(x['ok'] for x in results['checks']);results['total']=len(results['checks'])
(ROOT/'tests/explorer-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps({'passed':results['passed'],'total':results['total'],'errors':results['errors'][:3],'failed':[x for x in results['checks'] if not x['ok']]},ensure_ascii=False))
