from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
results=[];all_errors=[]
def check(name,fn):
 try: detail=fn();results.append({'name':name,'ok':True,'details':detail});print('PASS',name,detail,flush=True)
 except Exception as e: results.append({'name':name,'ok':False,'error':str(e)});print('FAIL',name,str(e),flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--enable-webgl','--use-gl=angle','--use-angle=swiftshader'])
 for label,w,h,touch in [('desktop',1440,900,False),('tablet',820,1180,True),('phone',390,844,True),('small-phone',320,680,True)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch)
  page=ctx.new_page();page.on('pageerror',lambda e:all_errors.append(str(e)));page.set_content(html,timeout=60000)
  check(label+' catalog',lambda:page.evaluate('''()=>{const c=CandyUI.catalog(),n=c.reduce((s,x)=>s+x.variants.length,0);if(c.length!==38||n!==558)throw Error(JSON.stringify([c.length,n]));return {components:c.length,variants:n}}'''))
  def test_lever():
   page.evaluate('''()=>{window.h18=document.createElement('div');document.body.append(h18);window.l18=CandyUI.lever.render({elem:h18,variant:'industrial',states:[{label:'停止',value:'stop'},{label:'运行',value:'run'},{label:'高速',value:'fast'}],value:'run'});if(l18.getValue()!=='run')throw Error('start');}''')
   page.evaluate("l18.root.querySelector('.c18-lever-socket').focus()")
   page.keyboard.press('ArrowRight');assert page.evaluate('l18.getValue()')=='fast'
   page.keyboard.press('Home');assert page.evaluate('l18.getValue()')=='stop'
   page.keyboard.press('End');assert page.evaluate('l18.getValue()')=='fast'
   page.evaluate("l18.disable(true)");page.keyboard.press('Home');assert page.evaluate('l18.getValue()')=='fast'
   page.evaluate("l18.disable(false);l18.setVariant('jelly');l18.setValue('run')");assert page.evaluate('l18.getValue()')=='run'
   return 'three-position, keyboard, disable, variant state'
  check(label+' lever keyboard/state',test_lever)
  def test_pointer():
   page.evaluate('l18.setValue("stop")')
   # Pointer event dispatched through actual Chromium event handlers, including capture fallback.
   out=page.evaluate('''()=>{const e=l18.root.querySelector('.c18-lever-socket'),r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:91,clientX:r.right-4,clientY:r.top+r.height/2}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:91}));return l18.getValue();}''')
   assert out=='fast',out
   return out
  check(label+' lever pointer drag',test_pointer)
  def test_webgl():
   return page.evaluate('''()=>{const host=document.createElement('div');document.body.append(host);const dial=CandyUI.dial.render({elem:host,variant:'mesh-live',min:0,max:100,value:37});const first=dial.getRenderer();if(!['webgl','fallback'].includes(first))throw Error('renderer');dial.setValue(67);if(dial.getValue()!==67)throw Error('value');dial.setVariant('crystal');if(dial.getRenderer()!=='fallback')throw Error('fallback switch');dial.setVariant('mesh-live');if(dial.getValue()!==67)throw Error('variant value');const result={renderer:first,reentry:dial.getRenderer(),value:dial.getValue()};dial.destroy();host.remove();return result;}''')
  check(label+' webgl dial or fallback',test_webgl)
  def galleries():
   for name in ['lever','dial','card','carousel','slider']:
    page.evaluate('(n)=>document.querySelector(`[data-nav="${n}"]`).click()',name)
    if page.locator('#gallery .tile').count()!=len(page.evaluate('(n)=>CandyUI[n].variants()',name)):raise Exception(name+' gallery mismatch')
    width=page.evaluate('''()=>({view:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})''')
    if width['scroll']>width['view']+3:raise Exception(name+' overflow '+str(width))
   return '5 galleries no document overflow'
  check(label+' responsive galleries',galleries)
  check(label+' destroy',lambda:page.evaluate('''()=>{l18.destroy();const count=h18.childElementCount;h18.remove();if(count)throw Error('leak');return 'clean'}'''))
  ctx.close()
 browser.close()
(root/'tests/round18-results.json').write_text(json.dumps({'checks':results,'passed':sum(x['ok'] for x in results),'total':len(results),'pageErrors':all_errors},ensure_ascii=False,indent=2))
print('TOTAL',sum(x['ok'] for x in results),'/',len(results),'page errors',all_errors)
if not all(x['ok'] for x in results) or all_errors:raise SystemExit(1)
