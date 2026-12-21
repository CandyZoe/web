from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1366,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='load')
 checks=page.evaluate('''()=>{const out=[];function test(name,fn){let host=document.createElement('div');document.body.append(host);let a;try{const mount=(type,opts)=>{a=CandyUI[type].render({elem:host,...opts});return a};const assert=(v,message='assertion')=>{if(!v)throw Error(message)};fn({mount,assert,host});out.push({name,pass:true})}catch(e){out.push({name,pass:false,error:String(e)})}finally{a?.destroy();host.remove()}};
 test('catalog 37 / 543',({assert})=>{const c=CandyUI.catalog();assert(c.length===37,c.length);assert(c.reduce((s,x)=>s+x.variants.length,0)===543,'variants '+c.reduce((s,x)=>s+x.variants.length,0))});
 test('cascader three levels and labels',({mount,assert})=>{const a=mount('cascader',{items:[{value:'a',label:'A',children:[{value:'b',label:'B',children:[{value:'c',label:'C'}]}]}],value:['a']});a.setValue(['a','b','c']);assert(a.getValue().join()==='a,b,c');assert(a.getLabels().join()==='A,B,C');a.root.querySelector('.ccas-option').click();assert(a.getValue().length===1,'click path '+a.getValue().join(','))});
 test('cascader UI click',({mount,assert})=>{const a=mount('cascader',{items:[{id:'p',label:'Project',children:[{id:'s',label:'Section'}]}]});a.root.querySelector('.ccas-option').click();assert(a.getValue().join()==='p');a.root.querySelectorAll('.ccas-col')[1].querySelector('button').click();assert(a.getValue().join()==='p,s')});
 test('daterange reversed normalize and UI',({mount,assert})=>{const a=mount('daterange',{value:['2026-12-18','2026-12-03']});assert(a.getValue().join()==='2026-12-03,2026-12-18');a.setValue(['2026-11-20','2026-12-31']);assert(a.getValue()[0]==='2026-11-20');const inputs=a.root.querySelectorAll('input');inputs[1].value='2026-12-20';inputs[1].dispatchEvent(new Event('change',{bubbles:true}));assert(a.getValue()[1]==='2026-12-20')});
 test('timepicker normalization and hours',({mount,assert})=>{const a=mount('timepicker',{value:'18:35:22'});assert(a.getValue()==='18:35:22');a.setValue('25:99:99');assert(a.getValue()==='09:00:00');let input=a.root.querySelector('input');input.value='23';input.dispatchEvent(new Event('change',{bubbles:true}));assert(a.getValue()==='23:00:00')});
 test('descriptions edit API and UI',({mount,assert})=>{let count=0;const a=mount('descriptions',{editable:true,items:[{key:'id',label:'编号',value:'P-001'}],onChange:()=>count++});a.setField('id','P-002');assert(a.getValue()[0].value==='P-002');let input=a.root.querySelector('input');input.value='P-003';input.dispatchEvent(new Event('change',{bubbles:true}));assert(a.getValue()[0].value==='P-003');assert(count===2)});
 test('table client pagination and sizing',({mount,assert})=>{const a=mount('table',{pagination:true,pageSize:10,items:Array.from({length:35},(_,i)=>({id:'r'+i,label:'P'+i,content:'OK'}))});assert(a.getVisibleCount()===10);assert(a.getPageCount()===4);a.setPage(4);assert(a.getPage()===4);assert(a.getVisibleCount()===5);a.setColumnWidth('label',170);assert(a.getColumns()[0].width===170);a.setPageSize(15);assert(a.getPage()===1);assert(a.getPageCount()===3)});
 test('theme mapping for all components',({assert})=>{for(const theme of CandyUI.theme.names){CandyUI.theme.set(theme);for(const c of CandyUI.catalog())assert(c.variants.some(v=>v.id===CandyUI.theme.variant(c.name)),theme+' '+c.name)}CandyUI.theme.set('modern')});
 test('all new styles lifecycle',({mount,assert})=>{for(const type of ['cascader','daterange','timepicker','descriptions'])for(const variant of CandyUI[type].variants()){const h=document.createElement('div');document.body.append(h);const a=CandyUI[type].render({elem:h,variant});assert(a.root.dataset.variant===variant);a.disable(true);a.disable(false);a.destroy();assert(!h.children.length);h.remove()}});
 return out}''')
 for name in ['cascader','daterange','timepicker','descriptions']:
  page.locator('[data-nav='+name+']').click();assert page.locator('#gallery .tile').count()==8,(name,page.locator('#gallery .tile').count())
 result={'version':'0.15.0','checks':checks,'passed':sum(x['pass'] for x in checks),'total':len(checks),'pageErrors':errors}
 (root/'tests/round15-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print(result['passed'],'/',result['total'],'page errors',errors)
 for v in checks:
  if not v['pass']: print(v)
 b.close()
 assert result['passed']==result['total'] and not errors
