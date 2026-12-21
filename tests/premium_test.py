import re,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];html=(root/'index.html').read_text('utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text('utf8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text('utf8')+'</script>',html)
checks=[];page_errors=[]
def check(n,v):checks.append({'name':n,'pass':bool(v)});print(n,bool(v))
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 for width,height,tag in [(1440,900,'desktop'),(820,1180,'tablet'),(390,844,'phone'),(320,680,'narrow')]:
  page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
  page.on('pageerror',lambda e:page_errors.append(str(e)))
  page.set_content(html,wait_until='load',timeout=60000)
  check(tag+' 41 components',page.evaluate('CandyUI.catalog().length')==41)
  check(tag+' 696 variants',page.evaluate('CandyUI.catalog().reduce((s,c)=>s+c.variants.length,0)')==696)
  check(tag+' 17 themes',page.locator('#themeCards .theme-card').count()==0 or page.evaluate('CandyUI.theme.names.length')==17)
  check(tag+' horizontal viewport',page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
  # switch navigation on each viewport
  if width<=820:
   page.locator('#mobileDrawer').click()
  page.locator('[data-mode="theme"]').click()
  check(tag+' 17 theme cards',page.locator('#themeCards .theme-card').count()==17)
  page.locator('#themeCards .theme-card').last.click()
  check(tag+' theme detail', '磁悬浮舱' in page.locator('#detailTitle').inner_text())
  check(tag+' live cards',page.locator('.sample-card').count()>0)
  check(tag+' premium selection',page.evaluate("(()=>{const t=CandyUI.theme.get();CandyUI.theme.set('levitation');const result=CandyUI.theme.variant('button');CandyUI.theme.set(t);return result})()")=='levitation')
  check(tag+' no page errors',len(page_errors)==0)
  if width==1440:page.screenshot(path=str(root/'tests/premium-desktop.png'),full_page=False)
  if width==390:page.screenshot(path=str(root/'tests/premium-phone.png'),full_page=False)
  page.close()
 # verify actually visually different computed styles
 page=browser.new_page(viewport={'width':1200,'height':800});page.set_content(html)
 result=page.evaluate('''()=>{const host=document.createElement('section');document.body.append(host);let arr=[];for(const v of ['vault','origami','holo3d','soft3d']){let el=document.createElement('div');host.append(el);let ins=CandyUI.segmented.render({elem:el,variant:v,items:[{value:'a',label:'A'},{value:'b',label:'B'}]});let t=el.querySelector('.c19-seg-track');const st=getComputedStyle(t);arr.push([v,st.backgroundImage,st.borderTopColor,st.boxShadow,st.borderRadius]);ins.destroy()}host.remove();return arr}''')
 check('distinct computed backgrounds',len(set(r[1] for r in result))==4)
 check('distinct shadows',len(set(r[3] for r in result))==4)
 # functional interaction sampled newly styled components
 result=page.evaluate('''()=>{let out=[];for(const c of ['segmented','rating','lever','steps','transfer']){const el=document.createElement('div');document.body.append(el);let inst=CandyUI[c].render({elem:el,variant:'holo3d',items:[{id:'a',value:'a',label:'A'},{id:'b',value:'b',label:'B'}],value:c==='rating'?2:c==='transfer'?['a']:c==='steps'?0:c==='lever'?false:'a'});out.push(!!inst.root.querySelector('*'));inst.destroy();el.remove()}return out}''')
 check('new low variants mount',all(result))
 browser.close()
output={'checks':checks,'passed':sum(x['pass'] for x in checks),'total':len(checks),'page_errors':page_errors,'styles':result}
(root/'tests/premium-results.json').write_text(json.dumps(output,ensure_ascii=False,indent=2))
print(json.dumps({'passed':output['passed'],'total':output['total'],'page_errors':page_errors[:4],'failed':[x['name'] for x in checks if not x['pass']]},ensure_ascii=False))
