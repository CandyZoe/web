from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
results=[];errors=[]
def check(name,fn):
 try: d=fn();results.append({'name':name,'ok':True,'detail':d});print('PASS',name,d,flush=True)
 except Exception as e:results.append({'name':name,'ok':False,'error':str(e)});print('FAIL',name,str(e),flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--enable-webgl','--use-gl=angle','--use-angle=swiftshader'])
 for label,w,h,touch in [('desktop',1440,900,False),('tablet',820,1180,True),('phone',390,844,True),('narrow',320,680,True)]:
  context=browser.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=1)
  page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='load',timeout=60000)
  check(label+' registry',lambda:page.evaluate('''()=>{const c=CandyUI.catalog();const count=c.reduce((a,x)=>a+x.variants.length,0);if(c.length!==38||count!==558)throw Error(c.length+' '+count);return count}'''))
  check(label+' scope themes and state',lambda:page.evaluate('''()=>{const host=document.createElement('section');document.body.append(host);const scope=CandyUI.theme.mount(host,'industrial');const h=document.createElement('div');host.append(h);const input=CandyUI.input.render({elem:h,value:'Pipe 2026'});let before=input.getValue();if(before!=='Pipe 2026')throw Error('initial value');const original=CandyUI.theme.get();scope.setTheme('ink',{input});if(CandyUI.theme.get()!==original)throw Error('global theme mutated');if(scope.name!=='ink'||host.dataset.candyTheme!=='ink')throw Error('scope');if(input.getValue()!==before)throw Error('lost input state');const color=getComputedStyle(host).getPropertyValue('--candy-accent').trim();if(color!=='#934332')throw Error('token '+color);const applied=input.root.dataset.variant;scope.destroy();if(host.hasAttribute('data-candy-theme'))throw Error('cleanup scope');input.destroy();host.remove();return {color,applied}}'''))
  check(label+' preferences and renderer',lambda:page.evaluate('''()=>{let old=CandyUI.quality.getPreferences();CandyUI.quality.setPreferences({motion:'reduce',graphics:'fallback'});let x=document.createElement('div');document.body.append(x);let d=CandyUI.dial.render({elem:x,variant:'mesh-live',value:37});if(d.getRenderer()!=='fallback')throw Error('graphics policy');if(d.getValue()!==37)throw Error('value');d.setValue(56);d.setVariant('crystal');d.setVariant('mesh-live');if(d.getValue()!==56||d.getRenderer()!=='fallback')throw Error('switch');const current=CandyUI.quality.getPreferences();d.destroy();x.remove();CandyUI.quality.setPreferences(old);return current}'''))
  check(label+' mobile lab tools',lambda:page.evaluate('''()=>{const lab=document.querySelector('.theme-lab');if(!lab||!document.querySelector('#qualityViewport'))throw Error('quality toolbar absent');document.querySelector('#qualityViewport').value='phone';document.querySelector('#qualityViewport').dispatchEvent(new Event('change',{bubbles:true}));if(lab.dataset.preview!=='phone')throw Error('preview');document.querySelector('#qualityAudit').click();return document.querySelector('#qualityAuditResult').textContent}'''))
  check(label+' responsive geometry',lambda:page.evaluate('''()=>{const html=document.documentElement;const boxes=[...document.querySelectorAll('.theme-lab .theme-grid>section')];const overflow=html.scrollWidth-html.clientWidth;if(overflow>3)throw Error('page overflow '+overflow);if(!boxes.length)throw Error('missing theme showcase');return {pageWidth:html.scrollWidth,viewportWidth:html.clientWidth,themePanels:boxes.length}}'''))
  if label in ('desktop','phone'):
   page.evaluate('document.querySelector(\'[data-nav=\"dial\"]\').click()');page.screenshot(path=str(root/'tests'/('round19-'+label+'.png')),full_page=True,animations='disabled',timeout=30000)
  context.close()
 browser.close()
result={'checks':results,'passed':sum(c['ok'] for c in results),'total':len(results),'pageErrors':errors}
(root/'tests'/'round19-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('SUMMARY',result['passed'],'/',result['total'],'errors',len(errors))
if result['passed']!=result['total'] or errors:raise SystemExit(1)
