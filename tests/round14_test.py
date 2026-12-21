from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1280,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='load')
 output=page.evaluate('''()=>{const out=[];function check(name,run){try{run();out.push({name,passed:true})}catch(e){out.push({name,passed:false,error:String(e)})}}function ok(v,m){if(!v)throw Error(m||'assertion')}function mount(type,opts={}){let host=document.createElement('div');document.body.append(host);return {host,a:CandyUI[type].render({elem:host,...opts})}}function cleanup(x){x.a.destroy();x.host.remove()}
check('catalog 32 components and 485 styles',()=>{const c=CandyUI.catalog();ok(c.length===32,'components '+c.length);ok(c.reduce((s,x)=>s+x.variants.length,0)===485,'variants '+c.reduce((s,x)=>s+x.variants.length,0))});
check('transfer moving selections and events',()=>{let events=0;const x=mount('transfer',{items:[{id:'a',label:'Alpha'},{id:'b',label:'Beta'},{id:'c',label:'Gamma'}],value:['a'],onChange:()=>events++});ok(x.a.getValue().join()==='a');x.a.moveRight(['b']);ok(x.a.getValue().join()==='a,b');x.a.moveLeft(['a']);ok(x.a.getValue().join()==='b');ok(events===2);x.a.setItems([{id:'b',label:'Beta'}]);ok(x.a.getValue().join()==='b');cleanup(x)});
check('transfer UI real right-moving click',()=>{const x=mount('transfer',{items:[{id:'a',label:'Alpha'},{id:'b',label:'Beta'}]});const boxes=x.a.root.querySelectorAll('.ctran-panel:first-child .ctran-item input');boxes[1].click();x.a.root.querySelector('.ctran-actions button').click();ok(x.a.getValue().join()==='a');cleanup(x)});
check('steps state and buttons',()=>{let events=0;const x=mount('steps',{items:[{id:'a',label:'Create'},{id:'b',label:'Review'},{id:'c',label:'Done'}],value:1,onChange:()=>events++});ok(x.a.getValue()===1);x.a.next();ok(x.a.getValue()===2);x.a.root.querySelectorAll('button')[0].click();ok(x.a.getValue()===0);x.a.disable();ok(x.a.root.querySelector('button').disabled);ok(events===2);cleanup(x)});
check('table virtual 1200 rows',()=>{const x=mount('table',{items:Array.from({length:1200},(_,i)=>({id:'r'+i,label:'Pipe '+i,content:'Status '+i})),virtualThreshold:80,viewportHeight:180});ok(x.a.isVirtual(),'virtual');ok(x.a.getVisibleCount()===1200);ok(x.a.getRenderedCount()<30,'rendered '+x.a.getRenderedCount());x.a.setValue(['r1']);ok(x.a.getValue().join()==='r1');cleanup(x)});
check('table editing and row mutation',()=>{let changed=null;const x=mount('table',{items:[{id:'a',label:'Pipe A',content:'ok'}],columns:[{key:'label',label:'Name',editable:true},{key:'content',label:'State'}],onCellChange:e=>changed=e});const input=x.a.root.querySelector('.ctable14-editor');input.value='Edited';input.dispatchEvent(new Event('change',{bubbles:true}));ok(x.a.getRows()[0].label==='Edited');ok(changed?.value==='Edited');ok(x.a.setCell('a','content','done'));ok(x.a.getRows()[0].content==='done');cleanup(x)});
check('tree keyboard navigation and expand',()=>{const x=mount('tree',{items:[{id:'root',label:'Root',children:[{id:'child',label:'Child'}]}]});const root=x.a.root.querySelector('[data-id=root]');root.focus();root.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));ok(document.activeElement.dataset.id==='child','down focus '+document.activeElement.outerHTML.slice(0,80));const child=document.activeElement;child.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));ok(document.activeElement.dataset.id==='root','left parent');cleanup(x)});
check('select aria keyboard and retained values',()=>{const x=mount('select',{items:[{value:'a',label:'Alpha'},{value:'b',label:'Beta'}]});const q=x.a.root.querySelector('input[type=search]');q.value='Beta';q.dispatchEvent(new Event('input',{bubbles:true}));q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));ok(x.a.getValue()==='b');ok(x.a.root.querySelector('select').getAttribute('aria-keyshortcuts'));cleanup(x)});
check('themes all 32 components',()=>{for(const theme of CandyUI.theme.names){CandyUI.theme.set(theme);for(const c of CandyUI.catalog())ok(c.variants.some(v=>v.id===CandyUI.theme.variant(c.name)),theme+' '+c.name)}CandyUI.theme.set('modern')});
check('new styles in each group',()=>{for(const type of ['label','pagination','gauge','loading']){for(const variant of CandyUI[type].variants().slice(-3)){const x=mount(type,{variant});ok(x.a.root.dataset.variant===variant);cleanup(x)}}});
return out}''')
 result={'version':'0.14.0','tests':output,'passed':sum(x['passed'] for x in output),'total':len(output),'pageErrors':errors}
 (root/'tests/round14-results.json').write_text(json.dumps(result,indent=2,ensure_ascii=False))
 print(result['passed'],'/',result['total'],'errors',errors)
 for x in output:
  if not x['passed']:print('FAIL',x)
 b.close()
 assert result['passed']==result['total'] and not errors
