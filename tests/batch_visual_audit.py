from pathlib import Path
import json,re,collections,io
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text('utf8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text('utf8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text('utf8')+'</script>',html)
path=root/'tests/visual';path.mkdir(exist_ok=True)
checks=[];js_errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 page=browser.new_page(viewport={'width':1180,'height':1100})
 page.on('pageerror',lambda e:js_errors.append(str(e)))
 page.set_content(html,wait_until='load',timeout=60000)
 catalog=page.evaluate('CandyUI.catalog()')
 page.evaluate('''()=>{document.body.replaceChildren();const style=document.createElement('style');style.textContent=`html,body{background:#ecf0f5!important;margin:0!important;padding:0!important}body{width:1180px!important;min-height:0!important}.audit-grid{display:grid;grid-template-columns:repeat(4,280px);gap:8px;padding:8px}.audit-tile{box-sizing:border-box;background:#fff;height:206px;overflow:hidden;border:1px solid #cad2df;padding:7px}.audit-caption{height:20px;white-space:nowrap;overflow:hidden;font:11px sans-serif;color:#334155}.audit-content{height:172px;overflow:hidden;position:relative}.audit-content .candy{max-width:260px}*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;caret-color:transparent!important}`;document.head.append(style);const grid=document.createElement('div');grid.className='audit-grid';grid.id='auditGrid';document.body.append(grid);window.__auditInstances=[]}''')
 def opts(name):
  d={'text':'检测项目','label':'检测项目','title':'检测项目','content':'已完成','items':[{'id':'a','value':'a','label':'检测项目','title':'检测项目','content':'已完成'},{'id':'b','value':'b','label':'设备管理','title':'设备管理','content':'在线'}],'value':65}
  if name in ('checkbox','switch','lever','skeleton','loading','card'):d['value']=True
  if name in ('tabs','menu','dropdown','radio','segmented','select'):d['value']='a'
  if name=='lever':d['states']=[{'label':'停止','value':False},{'label':'运行','value':True}]
  if name=='table':d['columns']=[{'key':'label','label':'项目'},{'key':'content','label':'状态'}]
  if name=='form':d['fields']=[{'name':'project','label':'项目','required':True}]
  if name=='daterange':d['value']=['2026-12-01','2026-12-18']
  if name=='timepicker':d['value']='09:30:00'
  if name=='datepicker':d['value']='2026-12-18'
  if name=='colorpicker':d['value']='#5268b0'
  if name=='cascader':d['value']=['a']
  if name=='pagination':d['value']=2;d['total']=10
  if name=='rating':d['value']=3.5
  if name=='timeline':d['items']=[{'id':'a','title':'检测开始','time':'09:00'},{'id':'b','title':'完成','time':'10:00'}]
  if name=='transfer':d['value']=['a']
  return d
 for c in catalog:
  name=c['name']
  data=page.evaluate('''({name,variants,opts})=>{for(const i of window.__auditInstances){try{i.destroy()}catch(e){}}window.__auditInstances=[];const grid=document.getElementById('auditGrid');grid.replaceChildren();const records=[];for(const v of variants){const tile=document.createElement('div');tile.className='audit-tile';const cap=document.createElement('div');cap.className='audit-caption';cap.textContent=name+' / '+v.id;const host=document.createElement('div');host.className='audit-content';tile.append(cap,host);grid.append(tile);try{const instance=CandyUI[name].render({elem:host,variant:v.id,...opts});window.__auditInstances.push(instance);const el=host.querySelector('.candy');const r=el.getBoundingClientRect(),h=host.getBoundingClientRect();records.push({component:name,variant:v.id,label:v.label,status:r.width>0&&r.height>0?'captured':'review',overflow:r.right>h.right+3||r.bottom>h.bottom+3,width:Math.round(r.width),height:Math.round(r.height),childCount:el.querySelectorAll('*').length});}catch(e){records.push({component:name,variant:v.id,label:v.label,status:'broken',error:String(e)})}}return records;}''',{'name':name,'variants':c['variants'],'opts':opts(name)})
  checks.extend(data)
  page.locator('#auditGrid').screenshot(path=str(path/(name+'-contact.png')),timeout=60000,animations='disabled')
  print(f'{name}: {len(data)}',flush=True)
 browser.close()
report={'total':len(checks),'components':len(catalog),'status_counts':dict(collections.Counter(x['status'] for x in checks)),'overflow_candidates':[x for x in checks if x.get('overflow')],'broken':[x for x in checks if x['status']=='broken'],'page_errors':js_errors,'variants':checks,'contact_sheets':{x['name']:'tests/visual/'+x['name']+'-contact.png' for x in catalog},'method':'Every registered variant mounted as real CandyUI component and captured in a per-component contact sheet. Automated dimension and overflow checks are not human aesthetic approval.'}
(root/'tests/visual-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
print('SUMMARY',json.dumps({'total':report['total'],'status':report['status_counts'],'overflow':len(report['overflow_candidates']),'errors':js_errors[:3]},ensure_ascii=False),flush=True)
