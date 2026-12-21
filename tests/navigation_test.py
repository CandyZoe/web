from pathlib import Path
from playwright.sync_api import sync_playwright
import json, threading, http.server, functools
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));
 import re
 html=(root/'index.html').read_text();html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html);html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html);page.set_content(html)
 for name,count in [('tabs',8),('menu',6),('dropdown',6),('breadcrumb',6)]:
  page.locator(f'[data-nav={name}]').click();assert page.locator('.tile').count()==count;results.append(name+' gallery')
 page.evaluate('''()=>{let h=document.createElement('div');h.id='extra';document.body.append(h);window.x=CandyUI.dropdown.render({elem:h,variant:'chips',multiple:true,items:[{id:'a',label:'A'},{id:'b',label:'B'}]})}''');page.locator('#extra .cn-trigger').click();page.locator('#extra [data-id=a]').click();page.locator('#extra [data-id=b]').click();assert page.evaluate('x.getValue()')==['a','b'];page.locator('#extra [data-id=a]').click();assert page.evaluate('x.getValue()')==['b'];page.locator('#extra [data-id=b]').press('Escape');assert page.locator('#extra .cn-options').count()==0;results.append('multi select and Escape')
 page.evaluate('''x.destroy();window.x=CandyUI.menu.render({elem:'#extra',variant:'tree',items:[{id:'a',label:'A',children:[{id:'b',label:'B'}]}]})''');page.locator('#extra .cn-toggle').click();page.locator('#extra [data-id=b]').click();assert page.evaluate('x.getValue()')=='b';page.locator('#extra .cn-toggle').click();assert page.locator('#extra [data-id=b]').count()==0;results.append('nested menu')
 page.evaluate('''x.destroy();window.x=CandyUI.tabs.render({elem:'#extra',items:[{id:'a',label:'A'},{id:'b',label:'B'}]})''');page.locator('#extra [data-id=a]').press('ArrowRight');assert page.evaluate('x.getValue()')=='b';assert page.locator('#extra [data-id=b]').evaluate('(e)=>e===document.activeElement');results.append('tab keyboard')
 assert not errors;assert page.locator('iframe').count()==0;b.close()
server.shutdown();(root/'tests/navigation-results.json').write_text(json.dumps({'passed':results,'pageErrors':errors},indent=2));print(results)
