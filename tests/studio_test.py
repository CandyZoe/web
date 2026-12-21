from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=browser.new_page();page.set_default_timeout(1800); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 import re
 html=(root/'index.html').read_text()
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
 html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
 page.set_content(html);catalog=page.evaluate('CandyUI.catalog()')
 new=json.loads((root/'tests/new-variants.json').read_text())
 for cat in catalog:
  for v in [v for v in cat['variants'] if v['id'] in new.get(cat['name'],[])]:
   name=cat['name'];variant=v['id'];status='pass'
   try:
    page.evaluate('''([name,variant])=>{window.host=document.createElement('div');host.id='testhost';document.body.append(host);window.events=[];window.calls=0;window.a=CandyUI[name].render({elem:host,variant,text:'Test',multiple:name==='accordion',items:[{id:'a',value:'a',label:'A',title:'A',content:'A content'},{id:'b',value:'b',label:'B',title:'B',content:'B content'}],onAction:e=>events.push(e.type),action:async()=>{calls++;await new Promise(r=>setTimeout(r,100));}})}''',[name,variant])
    if name=='button':
     b=page.locator('#testhost button');b.click();page.evaluate('a.click()');page.wait_for_timeout(150);assert page.evaluate('calls')==1;page.evaluate('a.disable()');assert b.is_disabled();page.evaluate('a.setText("Changed")');assert b.text_content()=='Changed';page.evaluate('a.disable(false)');b.focus();b.press('Enter');page.wait_for_timeout(150);assert page.evaluate('calls')==2
    elif name=='accordion':
     b=page.locator('#testhost button');b.nth(0).click();b.nth(1).click();assert page.evaluate('a.getExpanded()')==['a','b'];page.evaluate('a.setVariant("ink")');assert page.evaluate('a.getExpanded()')==['a','b'];page.evaluate('a.collapseAll();a.addItem({id:"c",title:"C",content:"C"});a.expand("c")');assert page.evaluate('a.getExpanded()')==['c'];page.evaluate('a.removeItem("c");a.disable()');assert b.nth(0).is_disabled();assert page.evaluate('a.getExpanded()')==[]
    elif name in ('tabs','menu','dropdown','breadcrumb'):
     if name=='dropdown':page.locator('#testhost .cn-trigger').click()
     page.locator('#testhost [data-id=b]').click();assert page.evaluate('a.getValue()')=='b'
     page.evaluate('a.setValue("a")');assert page.evaluate('a.getValue()')=='a'
     page.evaluate('a.setVariant(CandyUI[a.root.className.split(" ")[1].slice(6)].variants()[0])');assert page.evaluate('a.getValue()')=='a'
     page.evaluate('a.setItems([{id:"z",label:"Z",content:"New"}])');assert page.evaluate('a.getValue()')=='z'
     page.evaluate('a.disable()');assert page.locator('#testhost button').first.is_disabled()
    elif name=='modal':
     page.locator('#testhost .cf-trigger').click();assert page.evaluate('a.isOpen()');page.locator('#testhost .cf-confirm').click();assert not page.evaluate('a.isOpen()');assert 'confirm' in page.evaluate('events');page.evaluate('a.open()');page.keyboard.press('Escape');assert not page.evaluate('a.isOpen()')
    elif name=='toast':
     page.locator('#testhost .cf-trigger').click();assert page.evaluate('a.getCount()')==1;page.locator('#testhost .cf-close').click();assert page.evaluate('a.getCount()')==0;page.evaluate('a.show("test",{duration:30})');page.wait_for_timeout(80);assert page.evaluate('a.getCount()')==0
    elif name=='tooltip':
     page.locator('#testhost .cf-trigger').hover();assert page.evaluate('a.isVisible()');page.evaluate('a.hide()');assert not page.evaluate('a.isVisible()');page.locator('#testhost .cf-trigger').focus();assert page.evaluate('a.isVisible()');page.keyboard.press('Escape');assert not page.evaluate('a.isVisible()')
    elif name=='progress':
     page.locator('#testhost .cf-plus').click();assert page.evaluate('a.getValue()')==45;page.evaluate('a.setValue(120)');assert page.evaluate('a.getValue()')==100;page.evaluate('a.setVariant(CandyUI.progress.variants()[0])');assert page.evaluate('a.getValue()')==100
    elif name=='datepicker':
     page.evaluate('a.setValue("2026-12-10")');page.locator('#testhost .cd-calendar button').nth(11).click();assert page.evaluate('a.getValue()')=='2026-12-12'
    elif name=='upload':
     page.locator('#testhost input[type=file]').set_input_files({'name':'test.txt','mimeType':'text/plain','buffer':b'abc'});assert page.evaluate('a.getValue().length')==1;page.locator('#testhost .cd-file button').click();assert page.evaluate('a.getValue().length')==0
    elif name=='carousel':
     page.locator('#testhost .cd-head button').last.click();assert page.evaluate('a.getValue()')==1
    elif name=='table':
     page.locator('#testhost input[type=checkbox]').first.check();assert page.evaluate('a.getValue()')==['a'];page.locator('#testhost input[type=search]').fill('B');assert page.locator('#testhost tbody tr').count()==1
    elif name=='form':
     page.locator('#testhost input[name=project]').fill('Test');page.locator('#testhost button[type=submit]').click();assert 'submit' in page.evaluate('events');assert page.evaluate('a.getValue().project')=='Test'
    else:
     x=page.locator('#testhost input').first
     if name=='input':
      x.fill('Hello');assert page.evaluate('a.getValue()')=='Hello'
     elif name=='radio':
      page.locator('#testhost input').nth(1).click();assert page.evaluate('a.getValue()')=='b'
     elif name=='slider':
      x.focus();x.press('End');assert page.evaluate('a.getValue()')==100
      if variant=='webgl': assert page.evaluate('a.root.dataset.renderer') in ('webgl','css')
     else:
      x.click();assert page.evaluate('a.getValue()') is True
     page.evaluate('a.disable()');assert x.is_disabled()
    assert page.locator('#testhost iframe').count()==0
    page.evaluate('a.destroy()');assert page.locator('#testhost .candy').count()==0
   except Exception as e:status=repr(e)
   finally:page.evaluate('document.querySelector("#testhost")?.remove()')
   results.append({'component':name,'variant':variant,'status':status})
 page.locator('[data-nav=accordion]').click();assert page.locator('.tile').count()==23
 page.locator('#search').fill('ink');assert page.locator('.tile').count()==1
 browser.close()
(root/'tests/studio-results.json').write_text(json.dumps({'results':results,'pageErrors':errors},ensure_ascii=False,indent=2))
print(sum(r['status']=='pass' for r in results),'/',len(results),'page errors',errors)
