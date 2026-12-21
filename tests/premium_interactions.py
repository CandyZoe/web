import json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text('utf8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text('utf8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text('utf8')+'</script>',html)
checks=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1280,'height':800});page.set_content(html)
 checks.append(('segmented',page.evaluate('''()=>{const h=document.createElement('div');document.body.append(h);let i=CandyUI.segmented.render({elem:h,variant:'vault',value:'a',items:[{value:'a',label:'A'},{value:'b',label:'B'}]});h.querySelectorAll('button')[1].click();let ok=i.getValue()==='b';i.setVariant('holo3d');ok=ok&&i.getValue()==='b';i.destroy();h.remove();return ok}''')))
 checks.append(('rating',page.evaluate('''()=>{const h=document.createElement('div');document.body.append(h);let i=CandyUI.rating.render({elem:h,variant:'soft3d',value:2,step:0.5});let n=i.setValue(4.5);i.setVariant('vault');let ok=i.getValue()===4.5&&n===4.5;i.destroy();h.remove();return ok}''')))
 checks.append(('steps',page.evaluate('''()=>{const h=document.createElement('div');document.body.append(h);let i=CandyUI.steps.render({elem:h,variant:'origami',value:0,items:[{id:'a',label:'A'},{id:'b',label:'B'}]});i.next();let ok=i.getValue()===1;i.setVariant('soft3d');ok=ok&&i.getValue()===1;i.destroy();h.remove();return ok}''')))
 checks.append(('theme switch',page.evaluate('''()=>{const old=CandyUI.theme.get();let variants=[];for(const id of ['obsidian','porcelain-3d','levitation']){CandyUI.theme.set(id);variants.push(CandyUI.theme.variant('button')===id)}CandyUI.theme.set(old);return variants.every(Boolean)}''')))
 checks.append(('existing default stability',page.evaluate('''()=>{const c=CandyUI.catalog();return ['segmented','rating','skeleton','transfer','steps','button'].every(n=>!['vault','origami','holo3d','soft3d','obsidian','porcelain-3d','levitation'].includes(c.find(x=>x.name===n).variants[0].id))}''')))
 b.close()
output={'checks':[{'name':n,'pass':v} for n,v in checks],'passed':sum(bool(v) for n,v in checks),'total':len(checks)}
(root/'tests/premium-interactions.json').write_text(json.dumps(output,ensure_ascii=False,indent=2))
print(output)
