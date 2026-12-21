from pathlib import Path
import re,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];html=(root/'index.html').read_text('utf8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text('utf8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text('utf8')+'</script>',html)
checks=[];errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 for w,h,label in [(1440,900,'desktop'),(820,1180,'tablet'),(390,844,'mobile'),(320,680,'narrow')]:
  page=browser.new_page(viewport={'width':w,'height':h});page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='load',timeout=60000)
  def ck(test,result):checks.append({'name':label+' '+test,'ok':bool(result)})
  meta=page.evaluate('''()=>({catalog:CandyUI.catalog().length,total:CandyUI.catalog().reduce((n,c)=>n+c.variants.length,0),triangles:CandyMechanical3D.triangleCount,curated:CandyUI.curation.count(),material:document.styleSheets.length})''')
  ck('catalog 41/720',meta['catalog']==41 and meta['total']==720)
  ck('triangle geometry',meta['triangles']>500)
  ck('curation 3',meta['curated']==3)
  ck('curation controls',page.locator('#showArchived').count()==1)
  page.locator('[data-mode="component"]').first.evaluate('(e)=>e.click()')
  page.locator('#globalSearch').fill('按钮')
  page.locator('#componentCards .comp-card').first.evaluate('(e)=>e.click()')
  info=page.evaluate('''()=>({visible:document.querySelectorAll('#gallery .sample-card').length,total:document.querySelector('#detailCount').textContent,archived:document.querySelector('#showArchived').checked})''')
  ck('archival enabled',not info['archived'])
  page.locator('#globalSearch').fill('')
  page.locator('#showArchived').check()
  ck('archival recovery',page.evaluate("document.querySelector('#detailCount').textContent.includes('38')"))
  # WEBGL mesh opt-in fallback and preserved keyboard/interaction
  check=page.evaluate('''()=>{let host=document.createElement('div');document.body.append(host);const inst=CandyUI.lever.render({elem:host,variant:'hydraulic',render3d:true,states:[{label:'停止',value:'stop'},{label:'运行',value:'run'}],value:'stop'});const a=inst.getRenderer(),geometry=host.querySelector('canvas.candy-lever-webgl')!==null;inst.setValue('run');let v=inst.getValue();inst.disable(true);inst.setVariant('flight-deck');let r=inst.getRenderer();inst.destroy();let removed=!host.querySelector('.candy');host.remove();return {renderer:a,variantRenderer:r,geometry,value:v,removed}}''')
  ck('lever WebGL/fallback',check['renderer'] in ('webgl','fallback') and check['geometry'])
  ck('lever state lifecycle',check['value']=='run' and check['removed'])
  # common scoped material tokens
  ck('material token CSS loaded',page.evaluate("[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>r.cssText?.includes('--candy-material-depth'))}catch(e){return false}})"))
  ck('no horizontal page overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+4'))
  page.close()
 browser.close()
report={'passed':sum(x['ok'] for x in checks),'total':len(checks),'checks':checks,'errors':errors}
(root/'tests/quality-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
print(json.dumps({'passed':report['passed'],'total':report['total'],'failures':[x for x in checks if not x['ok']],'errors':errors},ensure_ascii=False))
