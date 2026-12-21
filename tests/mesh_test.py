from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).resolve().parents[1]; html=(root/'index.html').read_text();html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html);html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']);page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);result=page.evaluate('''()=>{let host=document.createElement('div');document.body.append(host);let a=CandyUI.slider.render({elem:host,variant:'mesh',value:35});let renderer=a.root.dataset.renderer;a.setValue(75);if(a.getValue()!==75)throw Error('value');a.setVariant('track');a.setVariant('mesh');if(a.getValue()!==75)throw Error('state');a.destroy();return {renderer,count:CandyUI.catalog().reduce((s,x)=>s+x.variants.length,0),themes:CandyUI.theme.names}}''');
 for t in result['themes']:
  page.locator('.theme-lab select').select_option(t);assert page.locator('.theme-grid').get_attribute('data-theme')==t
 result['errors']=errors;assert not errors;result['status']='pass';(root/'tests/mesh-results.json').write_text(json.dumps(result,indent=2));print(result);b.close()
