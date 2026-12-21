from pathlib import Path
import re,json,hashlib,io,collections
from PIL import Image,ImageOps,ImageDraw
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text('utf8');html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text('utf8')+'</style>',html);html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text('utf8')+'</script>',html)
out=root/'tests/visual';out.mkdir(exist_ok=True)
results=[];errors=[];collages={};catnames={}
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--disable-web-security'])
 page=browser.new_page(viewport={'width':1260,'height':820},device_scale_factor=1)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='load',timeout=90000)
 cat=page.evaluate('CandyUI.catalog()')
 def sample(name):
  d={'text':'检测项目','label':'检测项目','title':'检测项目','content':'已完成检测','items':[{'id':'a','value':'a','label':'检测项目','title':'检测项目','content':'完成'},{'id':'b','value':'b','label':'设备管理','title':'设备管理','content':'在线'}],'value':65}
  if name in ('button','input','label'):d['value']='P-001'
  if name in ('checkbox','switch','lever','card','skeleton','loading'):d['value']=True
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
  if name=='timeline':d['items']=[{'id':'a','label':'检测开始','title':'检测开始','time':'09:00'},{'id':'b','label':'检测结束','title':'检测结束','time':'10:00'}]
  return d
 page.evaluate('''()=>{const s=document.createElement('style');s.textContent=`html,body{background:#ecf0f5!important;margin:0!important}#auditHost{position:fixed;left:5px;top:5px;width:350px;height:220px;overflow:hidden;background:#fff;border:1px solid #cad2dd;box-sizing:border-box;padding:10px}#auditHost .candy{max-width:330px;max-height:196px}*{animation-duration:0s!important;transition-duration:0s!important;caret-color:transparent!important}`;document.head.append(s);const h=document.createElement('div');h.id='auditHost';document.body.append(h)}''')
 for c in cat:
  name=c['name'];cards=[];n=len(c['variants']);cols=4;rows=(n+cols-1)//cols
  canvas=Image.new('RGB',(cols*290,rows*216),(235,239,245));draw=ImageDraw.Draw(canvas)
  for i,v in enumerate(c['variants']):
   vid=v['id']; key=f'{name}/{vid}';err=None
   try:
    r=page.evaluate('''({name,variant,opts})=>{const h=document.getElementById('auditHost');h.replaceChildren();try{window.__auditInst?.destroy()}catch(e){};try{window.__auditInst=null;let inst=CandyUI[name].render({elem:h,variant,...opts});window.__auditInst=inst;const el=h.querySelector('.candy'), b=el.getBoundingClientRect(),sh=h.getBoundingClientRect();return {ok:true,dimensions:[b.width,b.height],childCount:el.querySelectorAll('*').length,overflow:b.right>sh.right+2||b.bottom>sh.bottom+2,variant:el.dataset.variant}}catch(e){return {ok:false,error:String(e)}}}''',{'name':name,'variant':vid,'opts':sample(name)})
    if r['ok']:
     raw=page.locator('#auditHost').screenshot(timeout=10000)
     im=Image.open(io.BytesIO(raw)).convert('RGB');im.thumbnail((275,178));
     small=ImageOps.grayscale(im.resize((12,12)));avg=sum(small.getdata())/144;bits=''.join('1' if px>avg else '0' for px in small.getdata());dhash=hex(int(bits,2))[2:].zfill(36)
     colors=len(im.quantize(colors=32).getcolors() or [])
     status='pass' if r['childCount']>=2 and r['dimensions'][0]>4 and not r['overflow'] else 'review'
     if r['overflow']:err='content overflow'
     if r['childCount']<2:err='very little content'
     if r['dimensions'][0]<=4:err='zero width'
     x=i%cols*290+5;y=i//cols*216+5;canvas.paste(im,(x,y+26));draw.text((x,y),f'{vid[:29]}',fill=(35,45,64));draw.text((x,y+193),status,fill=(25,119,75) if status=='pass' else (176,60,43))
     results.append({'component':name,'variant':vid,'label':v['label'],'status':status,'reason':err,'width':r['dimensions'][0],'height':r['dimensions'][1],'dom_children':r['childCount'],'phash':dhash,'color_bins':colors})
    else:
     results.append({'component':name,'variant':vid,'label':v['label'],'status':'broken','reason':r['error']})
   except Exception as ex:results.append({'component':name,'variant':vid,'label':v['label'],'status':'broken','reason':str(ex)[:160]})
  path=out/(name+'-contact.png');canvas.save(path,optimize=True);catnames[name]=str(path.relative_to(root))
  print(name,n,'checks',sum(x['component']==name and x['status']=='pass' for x in results),flush=True)
 # heuristic near duplicates: do not auto-remove based on appearance of variable underlying content
 duplicates=[]
 for component in {x['component'] for x in results}:
  group=[x for x in results if x['component']==component and x.get('phash')]
  for i,a in enumerate(group):
   for b in group[i+1:]:
    distance=(int(a['phash'],16)^int(b['phash'],16)).bit_count()
    if distance<=4:duplicates.append({'component':component,'a':a['variant'],'b':b['variant'],'distance':distance})
 report={'total':len(results),'component_count':len(cat),'status_counts':dict(collections.Counter(x['status'] for x in results)),'variants':results,'near_duplicate_candidates':duplicates,'contact_sheets':catnames,'page_errors':errors,'method':'Chromium actual screenshot per registered variant at 350×220, automated geometry/overflow heuristics and perceptual similarity. A screenshot is not equivalent to human visual approval.'}
 (root/'tests/visual-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
 print('FINAL',json.dumps({'total':report['total'],'status':report['status_counts'],'candidatePairs':len(duplicates),'errors':errors[:5]},ensure_ascii=False),flush=True)
 browser.close()
