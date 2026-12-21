from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='load',timeout=30000)
 result=page.evaluate('''()=>{const results=[];function check(name,fn){try{fn();results.push({name,passed:true})}catch(e){results.push({name,passed:false,error:String(e)})}}function ok(v,msg){if(!v)throw Error(msg||'failed')}function mount(type,options={}){const host=document.createElement('div');document.body.append(host);return {host,a:CandyUI[type].render({elem:host,...options})}}
check('32 components and 485 variants',()=>{const c=CandyUI.catalog();ok(c.length===32);ok(c.reduce((a,b)=>a+b.variants.length,0)===485)});
check('virtual tree limits DOM rows for 1500 items',()=>{const x=mount('tree',{items:Array.from({length:1500},(_,i)=>({id:'n'+i,label:'Node '+i})),virtualThreshold:250});ok(x.a.isVirtual());ok(x.a.getVisibleCount()===1500);ok(x.a.getRenderedCount()<40,'rendered='+x.a.getRenderedCount());x.a.search('Node 1499');ok(!x.a.isVirtual());ok(x.a.getVisibleCount()===1);x.a.search('');ok(x.a.isVirtual());x.a.destroy();x.host.remove()});
check('tree parent cascade and partial state',()=>{const x=mount('tree',{multiple:true,items:[{id:'parent',label:'Parent',children:[{id:'a',label:'A'},{id:'b',label:'B'}]}]});x.a.root.querySelector('input[aria-label="Parent"]').click();ok(x.a.getValue().length===3,'parent cascade');x.a.root.querySelector('input[aria-label="A"]').click();ok(x.a.getValue().length===2,'child toggle');ok(x.a.root.querySelector('input[aria-label="Parent"]').checked,'parent explicit selection');x.a.setValue(['a']);const box=x.a.root.querySelector('input[aria-label="Parent"]');ok(box.indeterminate,'partial state');x.a.destroy();x.host.remove()});
check('select keyboard enter and escape',()=>{const x=mount('select',{items:[{value:'radar',label:'Radar'},{value:'camera',label:'Camera'}]});const q=x.a.root.querySelector('input[type=search]');q.value='Cam';q.dispatchEvent(new Event('input',{bubbles:true}));q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));ok(x.a.getValue()==='camera','enter selected');q.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));ok(q.value==='','escape');x.a.destroy();x.host.remove()});
check('18 new variants render and destroy',()=>{for(const type of ['tree','select','colorpicker','card','timeline','login']){for(const variant of CandyUI[type].variants().slice(-3)){const x=mount(type,{variant});ok(x.a.root.dataset.variant===variant);x.a.destroy();ok(!x.host.childElementCount);x.host.remove()}}});
check('CSS styling files and labels load',()=>{ok(document.querySelectorAll('style').length>100);ok(CandyUI.theme.names.length===7)});
return results}''')
 obj={'version':'0.14.0','tests':result,'passed':sum(a['passed'] for a in result),'total':len(result),'pageErrors':errors};(root/'tests/round14-compatibility.json').write_text(json.dumps(obj,indent=2,ensure_ascii=False));print(obj['passed'],'/',obj['total'],'page errors',errors)
 for x in result:
  if not x['passed']:print('FAIL',x)
 browser.close()
 assert obj['passed']==obj['total'] and not errors
