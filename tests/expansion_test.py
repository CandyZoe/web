import json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (ROOT/m.group(1)).read_text(encoding='utf-8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (ROOT/m.group(1)).read_text(encoding='utf-8')+'</script>',html)
results={'checks':[],'errors':[]}
def test(name,ok,info=None):results['checks'].append({'name':name,'ok':bool(ok),'info':info if not ok else None})
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 for w,h,kind in [(1440,900,'desktop'),(820,1180,'tablet'),(390,844,'phone'),(320,680,'narrow')]:
  p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
  p.on('pageerror',lambda error:results['errors'].append(str(error)))
  p.set_content(html,wait_until='load',timeout=60000)
  p.wait_for_timeout(120)
  counts=p.evaluate('''()=>({catalog:CandyUI.catalog().length,variants:CandyUI.catalog().reduce((a,c)=>a+c.variants.length,0),themes:CandyUI.theme.names.length})''')
  test(kind+' catalog 41',counts['catalog']==41,counts)
  test(kind+' variants 632',counts['variants']==632,counts)
  test(kind+' themes 14',counts['themes']==14,counts)
  test(kind+' search component navigation',p.locator('#componentCards .comp-card').count()==41)
  p.locator('#globalSearch').fill('骨架屏')
  test(kind+' Chinese search',p.locator('#componentCards .comp-card').count()==1)
  p.locator('#globalSearch').fill('')
  p.locator('[data-mode="theme"]').evaluate('(e)=>e.click()')
  test(kind+' theme cards 14',p.locator('#themeCards .theme-card').count()==14)
  p.locator('#themeCards .theme-card').filter(has_text='极光光谱').evaluate('(e)=>e.click()')
  test(kind+' theme component gallery',p.locator('#gallery .sample-card').count()>0)
  test(kind+' theme mappings',p.evaluate('''()=>{const current=CandyUI.theme.get();const ok=['aurora','carbon','sakura'].every(t=>{CandyUI.theme.set(t);return CandyUI.catalog().every(c=>c.variants.some(v=>v.id===CandyUI.theme.variant(c.name))) });CandyUI.theme.set(current);return ok}'''))
  p.locator('#gallery .try-btn').first.evaluate('(e)=>e.click()')
  test(kind+' code preview', 'CandyUI.' in p.locator('#inspectCode').inner_text())
  if kind in ('phone','narrow'):
   p.locator('#mobileDrawer').evaluate('(e)=>e.click()')
   test(kind+' touch drawer',p.locator('#appSidebar').evaluate('(e)=>e.classList.contains("open")'))
   p.locator('#mobileDrawer').evaluate('(e)=>e.click()')
  test(kind+' horizontal overflow',p.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),p.evaluate('document.documentElement.scrollWidth'))
  # Attach dedicated hosts and exercise real component interaction.
  details=p.evaluate('''()=>{
   const host=document.createElement('div');host.style.width='360px';document.body.append(host);
   let changes=0;
   const seg=CandyUI.segmented.render({elem:host,variant:'industrial',items:[{value:'live',label:'实时'},{value:'play',label:'回放'}],value:'live',onChange:()=>changes++});
   seg.root.querySelectorAll('button')[1].click();const segOk=seg.getValue()==='play'&&changes===1;seg.disable(true);const blocked=seg.root.querySelector('button').disabled;seg.destroy();
   const rating=CandyUI.rating.render({elem:host,variant:'hearts',value:3.5,step:.5,max:5});rating.setValue(4.5);const rateOk=rating.getValue()===4.5&&rating.root.getAttribute('data-variant')==='hearts';rating.setVariant('arcade');rating.disable(true);const rateDisabled=rating.root.querySelector('[role=slider]').getAttribute('aria-disabled')==='true';rating.destroy();
   const sk=CandyUI.skeleton.render({elem:host,variant:'profile',value:true,content:'加载完成'});sk.setValue(false);const skOk=sk.getValue()===false&&sk.root.querySelector('.c19-sk-content').textContent==='加载完成'&&sk.root.getAttribute('aria-busy')==='false';sk.destroy();const cleanup=host.children.length===0;host.remove();
   return {segOk,blocked,rateOk,rateDisabled,skOk,cleanup};
  }''')
  for key,val in details.items():test(kind+' '+key,val)
  # screenshot optional
  # screenshot optional
  p.close()
 b.close()
results['passed']=sum(t['ok'] for t in results['checks']);results['total']=len(results['checks'])
(ROOT/'tests/expansion-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps({'passed':results['passed'],'total':results['total'],'errors':results['errors'][:5],'failed':[t for t in results['checks'] if not t['ok']][:8]},ensure_ascii=False))
