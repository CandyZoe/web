from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text('utf8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text('utf8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text('utf8')+'</script>',html)
checks=[];errors=[]
def ck(name,val,details=None):checks.append({'name':name,'passed':bool(val),'details':details if not val else None})
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 for width,height,kind in [(1440,900,'desktop'),(820,1180,'tablet'),(390,844,'phone'),(320,680,'narrow')]:
  page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=2 if width<500 else 1)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,timeout=60000,wait_until='load')
  data=page.evaluate('''()=>({components:CandyUI.catalog().length,variants:CandyUI.catalog().reduce((a,c)=>a+c.variants.length,0),themes:CandyUI.theme.names.length})''')
  ck(kind+' component count',data['components']==41,data)
  ck(kind+' variant count',data['variants']==720,data)
  ck(kind+' theme count',data['themes']==17,data)
  ck(kind+' component directory',page.locator('#componentCards .comp-card').count()==41)
  page.locator('[data-mode="theme"]').evaluate('(e)=>e.click()')
  ck(kind+' theme directory',page.locator('#themeCards .theme-card').count()==17)
  ck(kind+' no document overflow',page.evaluate('document.documentElement.scrollWidth<=window.innerWidth+3'),page.evaluate('document.documentElement.scrollWidth'))
  # tested each live new variant directly
  result=page.evaluate('''()=>{const defs={card:['machined-panel','glass-vitrine','floating-island','book-fold'],dial:['turbine','instrument-glass','brass-watch','orbital-core'],lever:['flight-deck','hydraulic','glass-capsule','console-switch'],carousel:['gallery-wall','projector','floating-plates','vinyl-deck'],gauge:['watch-face','depth-meter','orbital-meter','turbine-meter'],button:['piston','ceramic-key','glass-switch','vault-key']};let passed=0,errors=[];for(const [name,variants] of Object.entries(defs)){for(const variant of variants){const el=document.createElement('div');document.body.append(el);let inst;try{inst=CandyUI[name].render({elem:el,variant,text:'Demo',value:name==='card'?false:35,items:[{id:'a',label:'A',value:'a',content:'A content'},{id:'b',label:'B',value:'b',content:'B content'}]});const actual=el.querySelector('.candy');if(!actual||actual.dataset.variant!==variant)throw Error('mount mismatch');if(name==='card'){inst.setValue(true);if(!inst.getValue())throw Error('card flip');inst.setValue(false)}if(name==='dial'){inst.setValue(60);if(inst.getValue()!==60)throw Error('dial state')}if(name==='gauge'){inst.setValue(60);if(inst.getValue()!==60)throw Error('gauge state')}if(name==='lever'){inst.setValue(true);if(inst.getValue()!==true)throw Error('lever state')}inst.setVariant(variant);inst.disable(true);inst.disable(false);inst.destroy();if(el.querySelector('.candy'))throw Error('destroy failed');passed++}catch(e){errors.push(name+':'+variant+':'+e.message);try{inst?.destroy()}catch(_){}}el.remove()}}return {passed,errors}}''')
  ck(kind+' 24 new variants',result['passed']==24 and not result['errors'],result)
  if kind=='desktop':
   # verify pointer-sensitive card and disabled reset
   res=page.evaluate('''async()=>{const el=document.createElement('div');el.style.cssText='width:350px;margin:40px auto';document.body.append(el);let i=CandyUI.card.render({elem:el,variant:'glass-vitrine'});let f=el.querySelector('.cc-front');const b=f.getBoundingClientRect();f.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:b.left+b.width*.85,clientY:b.top+b.height*.2,bubbles:true}));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const before=el.querySelector('.candy').style.getPropertyValue('--c3d-tilt-y');i.disable(true);const after=el.querySelector('.candy').style.getPropertyValue('--c3d-tilt-y');i.destroy();el.remove();return {before,after}}''')
   ck('card parallax state & cleanup',res['before'] not in ('','0deg') and res['after']=='0deg',res)
  if kind=='phone':
   res=page.evaluate('''()=>{const el=document.createElement('div');document.body.append(el);let i=CandyUI.lever.render({elem:el,variant:'hydraulic',orientation:'vertical',states:[{label:'Stop',value:'s'},{label:'Go',value:'g'}],value:'s'});const orientation=el.querySelector('.candy').dataset.orientation;i.setValue('g');const ok=orientation==='vertical'&&i.getValue()==='g';i.destroy();el.remove();return ok}''')
   ck('vertical lever state',res)
  if kind=='desktop':page.screenshot(path=str(root/'tests/deep3d-desktop.png'))
  if kind=='phone':page.screenshot(path=str(root/'tests/deep3d-phone.png'))
  page.close()
 browser.close()
report={'passed':sum(c['passed'] for c in checks),'total':len(checks),'checks':checks,'errors':errors}
(root/'tests/deep3d-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
print(json.dumps({'passed':report['passed'],'total':report['total'],'failures':[x for x in checks if not x['passed']],'errors':errors[:5]},ensure_ascii=False))
