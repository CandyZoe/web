import json,subprocess,time,urllib.request,re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['python','-m','http.server','8768','--directory',str(ROOT)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
results={'tests':[],'errors':[],'count':None}
def record(name,fn):
 try: fn();results['tests'].append({'name':name,'ok':True})
 except Exception as e:results['tests'].append({'name':name,'ok':False,'error':str(e)})
try:
 time.sleep(.8)
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
  original=(ROOT/'index.html').read_text()
  html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (ROOT/m.group(1)).read_text()+'</style>',original)
  html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (ROOT/m.group(1)).read_text()+'</script>',html)
  for w,h,name in [(1440,900,'desktop'),(820,1180,'tablet'),(390,844,'phone'),(320,680,'narrow')]:
   page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
   page.on('pageerror',lambda e:results['errors'].append(str(e)))
   page.set_content(html,wait_until='load',timeout=60000)
   page.wait_for_timeout(300)
   record(name+' overview',lambda: (page.locator('#componentCards .comp-card').count()==38 or (_ for _ in ()).throw(Exception('component count '+str(page.locator('#componentCards .comp-card').count())))))
   record(name+' counts',lambda: (page.locator('#variantCount').inner_text()=='590' or (_ for _ in ()).throw(Exception('variant '+page.locator('#variantCount').inner_text()))))
   record(name+' theme directory',lambda: (page.locator('[data-mode="theme"]').click(), page.locator('#themeCards .theme-card').count()==11 or (_ for _ in ()).throw(Exception('themes '+str(page.locator('#themeCards .theme-card').count())))))
   record(name+' theme view',lambda: (page.locator('#themeCards .theme-card').filter(has_text='深海夜幕').click(),page.locator('#gallery .sample-card').count()>0 or (_ for _ in ()).throw(Exception('gallery missing'))))
   record(name+' theme functional preview',lambda: (page.locator('#gallery .try-btn').first.click(),page.locator('#inspectCode').inner_text().find('CandyUI.')>=0 or (_ for _ in ()).throw(Exception('code missing'))))
   record(name+' layout overflow',lambda: (page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+2') or (_ for _ in ()).throw(Exception('horizontal overflow '+str(page.evaluate('document.documentElement.scrollWidth'))))))
   if name=='desktop':
    page.screenshot(path=str(ROOT/'tests/explorer-desktop.png'),full_page=True)
   if name=='phone':page.screenshot(path=str(ROOT/'tests/explorer-phone.png'),full_page=True)
   page.close()
  browser.close()
finally:server.terminate();server.wait(timeout=5)
results['passed']=sum(t['ok'] for t in results['tests']);results['total']=len(results['tests'])
(ROOT/'tests/explorer-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps({'passed':results['passed'],'total':results['total'],'errors':results['errors'][:5],'failures':[t for t in results['tests'] if not t['ok']][:10]},ensure_ascii=False))
