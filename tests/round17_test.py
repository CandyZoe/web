from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,height,mobile in [(1440,900,False),(820,1180,True),(390,844,True),(320,680,True)]:
  page=browser.new_page(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  try:
   page.set_content(html,timeout=45000)
   data=page.evaluate('''()=>{const cat=CandyUI.catalog();return {types:cat.length,variants:cat.reduce((s,x)=>s+x.variants.length,0),dialVariants:CandyUI.dial.variants().length,theme:CandyUI.theme.variant('dial')};}''')
   assert data['types']==37,data
   assert data['variants']==543,data
   assert data['dialVariants']==6
   for test in ['roundtrip','keys','touch','variant','disable','themes','showcase']:
    if test=='roundtrip':
     page.evaluate('''()=>{window.c17host=document.createElement('div');document.body.append(c17host);window.c17=CandyUI.dial.render({elem:c17host,min:-20,max:80,step:5,value:30,unit:'°C'}); c17.setValue(54); if(c17.getValue()!==55)throw Error('quantize'); if(c17.root.querySelector('[aria-valuenow]').getAttribute('aria-valuenow')!=='55')throw Error('aria');}''')
    if test=='keys':
     page.evaluate("c17.root.querySelector('.c17-surface').focus()")
     page.keyboard.press('ArrowUp')
     assert page.evaluate('c17.getValue()')==60
     page.keyboard.press('End');assert page.evaluate('c17.getValue()')==80
     page.keyboard.press('Home');assert page.evaluate('c17.getValue()')==-20
    if test=='touch':
     if mobile:
      page.locator('.c17-surface').last.scroll_into_view_if_needed()
      box=page.locator('.c17-surface').last.bounding_box()
      if box:
       # dispatch pointer event at top center of dial; verifies pointer path and value
       page.evaluate('''()=>{const s=c17.root.querySelector('.c17-surface'),r=s.getBoundingClientRect();s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,clientX:r.left+r.width/2,clientY:r.top+10}));s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));}''')
       assert -20<=page.evaluate('c17.getValue()')<=80
    if test=='variant':
     page.evaluate("c17.setValue(40);c17.setVariant('jelly')")
     assert page.evaluate('c17.getValue()')==40
    if test=='disable':
     page.evaluate('c17.disable(true)');assert page.evaluate("c17.root.querySelector('.c17-surface').getAttribute('aria-disabled')")=='true'
     page.evaluate('c17.disable(false)')
    if test=='themes':
     v=page.evaluate('''()=>{const names=CandyUI.theme.names;return names.map(name=>{CandyUI.theme.set(name);return [name,CandyUI.theme.variant('dial')]});}''')
     assert len(v)==7 and all(x[1] in ['machined','inkstone','crystal','jelly','oscilloscope','porcelain'] for x in v)
    if test=='showcase':
     # UI nav handler switches gallery and mounts dial samples
     page.evaluate("document.querySelector('[data-nav=dial]').click()")
     assert page.locator('#gallery .tile').count()==6
   page.evaluate('''()=>{c17.destroy();if(c17host.children.length)throw Error('destroy');c17host.remove()}''')
   results.append({'viewport':f'{width}x{height}','passed':7,'errors':errors,'catalog':data})
  except Exception as ex:
   results.append({'viewport':f'{width}x{height}','failed':str(ex),'errors':errors})
  finally:page.close()
 browser.close()
(root/'tests/round17-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps(results,ensure_ascii=False,indent=2))
assert all(r.get('passed')==7 and not r['errors'] for r in results)
