from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
checks=[];errors=[]
def test(name,fn):
 try: fn();print('pass',name,flush=True);checks.append({'name':name,'pass':True})
 except Exception as e: print('FAIL',name,e,flush=True);checks.append({'name':name,'pass':False,'error':str(e)})
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for label,w,h,touch in [('desktop',1440,900,False),('tablet',820,1180,True),('phone',390,844,True),('small-phone',320,680,True)]:
  print('viewport',label,flush=True)
  ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1)
  page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='load')
  def baseline():
   assert page.evaluate('CandyUI.catalog().length')==37
   assert page.evaluate('CandyUI.catalog().reduce((s,c)=>s+c.variants.length,0)')==543
  test(label+' catalog',baseline)
  def no_overflow():
   result=page.evaluate('''()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})''')
   assert result['scroll']<=result['width']+2,result
  test(label+' viewport overflow home',no_overflow)
  def galleries():
   for name in ('transfer','steps'):
    page.locator('[data-nav='+name+']').evaluate('(e)=>e.click()')
    assert page.locator('#gallery .tile').count()>0,name
    assert page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth+2'),(name,w,page.evaluate('document.documentElement.scrollWidth'))
  test(label+' component galleries fit viewport',galleries)
  if w<=760:
   def nav():
    toggle=page.locator('#mobileNavToggle');assert toggle.is_visible();toggle.click();assert page.locator('body').evaluate('(e)=>e.classList.contains("mobile-nav-open")');page.locator('[data-nav=table]').evaluate('(e)=>e.click()');assert not page.locator('body').evaluate('(e)=>e.classList.contains("mobile-nav-open")');toggle.click();page.keyboard.press('Escape');assert toggle.get_attribute('aria-expanded')=='false'
   test(label+' mobile drawer',nav)
  def components():
   result=page.evaluate('''()=>{const results=[];const check=(name,fn)=>{const h=document.createElement('div');document.body.append(h);let a;try{a=fn(h);results.push([name,true])}catch(e){results.push([name,false,String(e)])}finally{a?.destroy();h.remove()}};
   check('form required and custom validation',h=>{const a=CandyUI.form.render({elem:h,fields:[{name:'email',label:'邮箱',type:'email',required:true},{name:'name',label:'名称',validate:v=>v.length>=3?true:'至少3字符'}]});if(a.validate())throw Error('empty valid');a.setValue({email:'user@example.com',name:'AB'});if(a.validate()||!a.getErrors().name)throw Error('validator');a.setValue({email:'user@example.com',name:'ABC'});if(!a.validate())throw Error('valid fail');a.reset();if(a.getValue().email!=='')throw Error('reset');return a});
   check('upload accept max size and queue',h=>{const a=CandyUI.upload.render({elem:h,accept:'image/*,.txt',maxSize:150,maxFiles:2});a.addFiles([new File(['a'],'ok.txt',{type:'text/plain'}),new File(['x'.repeat(200)],'huge.txt',{type:'text/plain'}),new File(['x'],'bad.exe',{type:'application/octet-stream'})]);if(a.getValue().length!==1||a.getFileStatuses()[0].status!=='ready')throw Error('filter');return a});
   check('transfer responsive instance',h=>{const a=CandyUI.transfer.render({elem:h,items:[{id:'a',label:'A'},{id:'b',label:'B'}]});if(!a.root.querySelector('.ctran-layout'))throw Error('missing');return a});
   check('steps responsive instance',h=>{const a=CandyUI.steps.render({elem:h,items:[{id:'a',label:'A'},{id:'b',label:'B'}]});if(!a.root.querySelector('.csteps-list'))throw Error('missing');return a});
   return results}''')
   assert all(v[1] for v in result),result
  test(label+' core form/upload interactions',components)
  if touch:
   def touch_size():
    page.locator('[data-nav=steps]').evaluate('(e)=>e.click()')
    result=page.evaluate('''()=>{const btn=document.querySelector('#gallery .csteps-item button');return btn?btn.getBoundingClientRect().height:0}''')
    assert result>=44,result
   test(label+' steps touch target >=44px',touch_size)
  ctx.close()
 b.close()
report={'version':'0.16','checks':checks,'passed':sum(c['pass'] for c in checks),'total':len(checks),'pageErrors':errors}
(root/'tests/round16-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('PASSED',report['passed'],'/',report['total'],'pageerrors',errors)
for c in checks:
 if not c['pass']:print(c)
if report['passed']!=report['total'] or errors:raise SystemExit(1)
