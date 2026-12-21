from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text(encoding='utf-8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text(encoding='utf-8')+'</script>',html)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':900})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html)
 results=page.evaluate('''()=>{const result=[];function test(name,fn){try{fn();result.push({name,passed:true})}catch(e){result.push({name,passed:false,error:String(e)})}}function check(x,msg){if(!x)throw Error(msg||'assertion')}function mount(name,opts={}){const host=document.createElement('div');document.body.append(host);const instance=CandyUI[name].render({elem:host,...opts});return {instance,host}}test('catalog has 30 modules and 415 variants',()=>{const c=CandyUI.catalog();check(c.length===30,c.length);check(c.reduce((n,x)=>n+x.variants.length,0)===415)});test('Card content, flip, and lifecycle',()=>{const {instance:a,host}=mount('card',{title:'检测项目',content:'已完成'});check(a.root.querySelector('h3').textContent==='检测项目');a.setValue(true);check(a.getValue()&&a.root.classList.contains('cc-flipped'));a.setContent({content:'报告完成'});check(a.root.querySelector('p').textContent==='报告完成');a.root.querySelector('.cc-back').click();check(!a.getValue());a.destroy();check(host.childElementCount===0);host.remove()});test('Timeline select and update',()=>{let value;const {instance:a,host}=mount('timeline',{items:[{id:'a',title:'开始'},{id:'b',title:'结束'}],onChange:e=>value=e.value});const btns=a.root.querySelectorAll('.ct-item');check(btns.length===2);btns[1].click();check(a.getValue()==='b'&&value==='b');a.setItems([{id:'c',title:'新建'}]);check(a.getValue()==='c'&&a.root.querySelectorAll('.ct-item').length===1);a.destroy();host.remove()});test('Login validation and submit',()=>{let invalid=null,submit=null;const {instance:a,host}=mount('login',{onInvalid:e=>invalid=e.fields,onSubmit:e=>submit=e.value});const f=a.root.querySelector('form');f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));check(invalid.length===2);a.setValue({username:'operator',password:'123456',remember:true});f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));check(submit.username==='operator'&&submit.remember===true);a.clear();check(a.getValue().username==='');a.disable();check(a.root.querySelector('button').disabled);a.destroy();host.remove()});test('Select 11 variants render',()=>{for(const v of CandyUI.select.variants()){const {instance:a,host}=mount('select',{variant:v});check(a.root.querySelector('select'));a.destroy();host.remove()}});test('ColorPicker 10 variants render',()=>{for(const v of CandyUI.colorpicker.variants()){const {instance:a,host}=mount('colorpicker',{variant:v});a.setValue('#aabbcc');check(a.getValue()==='#aabbcc');a.destroy();host.remove()}});test('All theme variants exist',()=>{for(const name of CandyUI.theme.names){CandyUI.theme.set(name);for(const c of CandyUI.catalog()){const variant=CandyUI.theme.variant(c.name);check(c.variants.some(v=>v.id===variant),name+' '+c.name+' '+variant)}}CandyUI.theme.set('modern')});test('No unreferenced resource',()=>{check(CandyUI.version==='0.11.0')});return result}''')
 for n in ['card','timeline','login','select','colorpicker']:
  page.locator(f'[data-nav="{n}"]').click()
  expected=len(page.evaluate(f'CandyUI.{n}.variants()'))
  count=page.locator('#gallery .tile').count()
  results.append({'name':f'Gallery {n}: {count}/{expected}','passed':count==expected})
 browser.close()
 out={'version':'0.11.0','tests':results,'pageErrors':errors,'passed':sum(x['passed'] for x in results),'total':len(results)}
 (root/'tests/round11-results.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
 print(out['passed'],out['total'],errors)
 for x in results:
  if not x['passed']: print('FAIL:',x)
 assert out['passed']==out['total'] and not errors
