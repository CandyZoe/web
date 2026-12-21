import json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(ROOT/m.group(1)).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(ROOT/m.group(1)).read_text()+'</script>',html)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 page=browser.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(html,wait_until='domcontentloaded',timeout=30000)
 report=page.evaluate('''() => {const types=['button','input','switch','slider','tabs','progress','card','label'],themes=['nocturne','botanical','sunset','blueprint'],out={variants:[],themeMappings:[],catalog:CandyUI.catalog().reduce((a,c)=>a+c.variants.length,0)};for(const n of types)for(const v of themes){const host=document.createElement('div');document.body.append(host);try{const instance=CandyUI[n].render({elem:host,variant:v,text:'测试',items:[{id:'a',label:'一',content:'内容'},{id:'b',label:'二',content:'内容'}],value:n==='slider'||n==='progress'?65:n==='switch'?true:'a'});const good=!!host.querySelector('.candy-'+n+'[data-variant="'+v+'"]');instance.setVariant(v);instance.disable?.(false);instance.destroy();out.variants.push({name:n,id:v,ok:good&&host.childElementCount===0});}catch(e){out.variants.push({name:n,id:v,ok:false,error:e.message});}host.remove()};for(const t of CandyUI.theme.names){CandyUI.theme.set(t);for(const c of CandyUI.catalog()){const v=CandyUI.theme.variant(c.name);out.themeMappings.push({theme:t,component:c.name,ok:!v||CandyUI[c.name].variants().includes(v)})}}CandyUI.theme.set('modern');return out;}''')
 browser.close()
report['pageErrors']=errs;report['variantPassed']=sum(v['ok'] for v in report['variants']);report['mappingPassed']=sum(v['ok'] for v in report['themeMappings']);(ROOT/'tests/variant-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({'catalog':report['catalog'],'variants':[report['variantPassed'],len(report['variants'])],'themeMappings':[report['mappingPassed'],len(report['themeMappings'])],'errors':errs[:4],'failed':[v for v in report['variants'] if not v['ok']][:5]},ensure_ascii=False))
