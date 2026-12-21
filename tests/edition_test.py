from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 result=page.evaluate('''()=>{const out=[];for(const c of CandyUI.catalog())for(const v of c.variants){const h=document.createElement('div');document.body.append(h);try{const a=CandyUI[c.name].render({elem:h,variant:v.id});if(!a.root.isConnected)throw Error('mount');a.disable?.();a.disable?.(false);if(c.name==='pagination'){a.setValue(3);if(a.getValue()!==3)throw Error('value');}if(c.name==='tree'){a.setValue('b');if(a.getValue()!=='b')throw Error('value');}if(c.name==='gauge'){a.setValue(70);if(a.getValue()!==70)throw Error('value');}if(c.name==='loading'){a.setValue(false);if(a.getValue())throw Error('value');}if(c.name==='label'){a.setValue('Ready');if(a.getValue()!=='Ready')throw Error('value');}a.destroy();if(h.children.length)throw Error('cleanup');out.push({name:c.name,variant:v.id,status:'pass'});}catch(e){out.push({name:c.name,variant:v.id,status:String(e)});}finally{h.remove();}}return out;}''')
 for n in ['label','pagination','tree','loading','gauge']:
  page.locator(f'[data-nav={n}]').click();assert page.locator('#gallery .tile').count()==len(page.evaluate(f'CandyUI.{n}.variants()'))
 page.locator('[data-nav=pagination]').click();page.locator('#preview button').last.click();assert 'change 2' in page.locator('#log').inner_text()
 b.close()
 data={'results':result,'pageErrors':errors};(root/'tests/edition-results.json').write_text(json.dumps(data,indent=2));print(len(result),sum(x['status']=='pass' for x in result),errors);print([x for x in result if x['status']!='pass'][:10])
