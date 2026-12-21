from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':850}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='load',timeout=30000)
 result=page.evaluate('''()=>{const results=[];function check(name,fn){try{fn();results.push({name,passed:true})}catch(e){results.push({name,passed:false,error:String(e)})}}function ok(v,msg){if(!v)throw Error(msg||'check failed')};function mount(type,options={}){const h=document.createElement('div');document.body.append(h);return {h,a:CandyUI[type].render({elem:h,...options})}};
check('457 registered variants and 30 modules',()=>{const c=CandyUI.catalog();ok(c.length===30,'modules '+c.length);ok(c.reduce((a,b)=>a+b.variants.length,0)===457,'count '+c.reduce((a,b)=>a+b.variants.length,0))});
check('tree multiple and text search preserve selected',()=>{let change;const x=mount('tree',{multiple:true,items:[{id:'project',label:'工程',children:[{id:'video',label:'视频'},{id:'report',label:'报告'}]},{id:'device',label:'设备'}],onChange:e=>change=e.value});x.a.setValue(['video','report']);ok(x.a.getValue().length===2);x.a.search('视频');ok(x.a.getVisibleCount()===2,'visible '+x.a.getVisibleCount());ok(x.a.getValue().length===2);x.a.search('');let box=x.a.root.querySelector('input[aria-label="设备"]');ok(!!box);box.click();ok(x.a.getValue().includes('device'));ok(change.includes('device'));x.a.collapseAll();ok(x.a.getVisibleCount()===2);x.a.expandAll();ok(x.a.getVisibleCount()===4);x.a.destroy();ok(!x.h.childElementCount);x.h.remove()});
check('tree single selection remains supported',()=>{const x=mount('tree',{value:'b',items:[{id:'a',label:'A'},{id:'b',label:'B'}]});ok(x.a.getValue()==='b');x.a.setValue('a');ok(x.a.getValue()==='a');x.a.disable(true);ok(x.a.root.querySelector('button.ctree-label').disabled);x.a.destroy();x.h.remove()});
check('cascade select three levels',()=>{let last;const x=mount('select',{variant:'cascade',items:[{value:'region',label:'Area',children:[{value:'city',label:'City',children:[{value:'district',label:'District'}]}]}],onChange:e=>last=e.value});ok(x.a.root.querySelectorAll('.cselect-cascade select').length===1);const choose=v=>{const s=x.a.root.querySelectorAll('.cselect-cascade select');s[s.length-1].value=v;s[s.length-1].dispatchEvent(new Event('change',{bubbles:true}))};choose('region');choose('city');choose('district');ok(JSON.stringify(x.a.getValue())===JSON.stringify(['region','city','district']),'path '+JSON.stringify(x.a.getValue()));ok(JSON.stringify(last)===JSON.stringify(x.a.getValue()));x.a.destroy();x.h.remove()});
check('select old multi search',()=>{const x=mount('select',{multiple:true,items:[{value:'a',label:'Radar'},{value:'b',label:'Camera'}],value:['a']});ok(JSON.stringify(x.a.getValue())==='["a"]');x.a.root.querySelector('input[type=search]').value='Camera';x.a.root.querySelector('input[type=search]').dispatchEvent(new Event('input'));ok(x.a.getValue()[0]==='a');x.a.setValue(['a','b']);ok(x.a.getValue().length===2);x.a.destroy();x.h.remove()});
check('color picker alpha and gradient',()=>{let last;const x=mount('colorpicker',{variant:'alpha',alpha:true,value:'#123456',onChange:e=>last=e.value});x.a.setValue('#11223380');ok(x.a.getValue()==='#11223380');ok(!x.a.root.querySelector('label').hidden);x.a.setGradient(['#112233','#aabbcc'],135);ok(x.a.getValue()==='linear-gradient(135deg, #112233, #aabbcc)');x.a.setVariant('gradient');ok(x.a.root.querySelector('.color-gradient-controls').hidden===false);x.a.setValue('not-a-color');ok(x.a.getValue().includes('linear-gradient'));x.a.destroy();x.h.remove()});
check('latest variants lifecycle',()=>{for(const type of ['tree','select','colorpicker','card','timeline','login']){for(const v of CandyUI[type].variants()){const x=mount(type,{variant:v});ok(x.a.root.dataset.variant===v,type+v);x.a.disable?.(true);x.a.destroy();ok(!x.h.childElementCount);x.h.remove()}}});
check('all theme variants exist',()=>{for(const name of CandyUI.theme.names){CandyUI.theme.set(name);for(const c of CandyUI.catalog()){const v=CandyUI.theme.variant(c.name);ok(c.variants.some(x=>x.id===v),name+' '+c.name+' '+v)}}CandyUI.theme.set('modern')});
return results}''')
 browser.close()
 obj={'version':'0.13.0','tests':result,'passed':sum(x['passed'] for x in result),'total':len(result),'pageErrors':errors}
 (root/'tests/round13-regression.json').write_text(json.dumps(obj,ensure_ascii=False,indent=2))
 print(obj['passed'],'/',obj['total'],'errors',errors)
 for a in result:
  if not a['passed']:print('FAIL',a)
 assert obj['passed']==obj['total'] and not errors
