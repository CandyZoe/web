import json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text(encoding='utf-8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text(encoding='utf-8')+'</script>',html)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':900})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='load',timeout=60000)
 result=page.evaluate('''()=>{
 const catalog=CandyUI.catalog(), errors=[];let total=0;
 for(const c of catalog){for(const v of c.variants){const host=document.createElement('div');host.style.cssText='width:380px;height:180px';document.body.append(host);try{const opt={elem:host,variant:v.id,text:'演示项目',title:'项目',items:[{id:'a',value:'a',label:'A',title:'A',content:'A'},{id:'b',value:'b',label:'B',title:'B',content:'B'}],value:c.name==='rating'?3:c.name==='segmented'?'a':undefined};const ins=CandyUI[c.name].render(opt);ins.disable?.(true);ins.disable?.(false);ins.setVariant(v.id);ins.destroy();if(host.children.length)throw Error('destroy left nodes');total++}catch(e){errors.push(c.name+'/'+v.id+': '+e.message)}finally{host.remove()}}}
 return {catalog:catalog.length,total,variants:catalog.reduce((a,c)=>a+c.variants.length,0),errors}
 }''')
 b.close()
result['pageErrors']=errors
(root/'tests/catalog-smoke-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'registered':result['variants'],'tested':result['total'],'componentCount':result['catalog'],'errors':result['errors'][:8],'pageErrors':errors},ensure_ascii=False))
