from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='load')
 results=page.evaluate('''async()=>{const results=[];async function run(name,fn){const host=document.createElement('div');document.body.append(host);let a;try{const mount=(type,opts)=>a=CandyUI[type].render({elem:host,...opts});await fn(mount);results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:String(e)})}finally{a?.destroy();host.remove()}};
 await run('upload actual client transport callback, progress and statuses',async mount=>{let calls=0,progress=0;let a=mount('upload',{uploadFile:async(file,{onProgress})=>{calls++;onProgress(32);progress=32;return {ok:true}}});a.addFiles([new File(['abc'],'a.txt',{type:'text/plain'})]);if(a.getFileStatuses()[0].status!=='ready')throw Error('ready');const result=await a.uploadAll();if(result[0].status!=='done'||a.getFileStatuses()[0].status!=='done'||calls!==1||progress!==32)throw Error('transport');});
 await run('upload upload error path',async mount=>{const a=mount('upload',{uploadFile:async()=>{throw Error('network failed')}});a.addFiles([new File(['a'],'a.txt')]);let result=await a.uploadAll();if(result[0].status!=='error'||a.getFileStatuses()[0].status!=='error')throw Error('status');});
 await run('form validation false, reset and dynamic fields',async mount=>{const a=mount('form',{fields:[{name:'code',label:'Code',validate:v=>v==='yes'}]});a.setValue({code:'no'});if(a.validate()||!a.getErrors().code)throw Error('false validation');a.setFields([{name:'code',label:'Code'},{name:'new',required:true}]);if(a.getValue().code!=='no'||a.validate())throw Error('dynamic form');a.setValue({new:'ok'});if(!a.validate())throw Error('dynamic valid');});
 await run('daterange min max disabledDate and setLimits',async mount=>{const a=mount('daterange',{min:'2026-01-01',max:'2026-12-31',disabledDate:iso=>iso==='2026-06-01',value:['2026-06-01','2026-06-15']});if(a.getValue()[0]!==''||a.getValue()[1]!=='2026-06-15')throw Error('disabled');a.setValue(['2025-12-01','2027-01-01']);if(a.getValue().some(Boolean))throw Error('bounds');a.setValue(['2026-04-01','2026-05-01']);a.setLimits('2026-05-02','2026-12-31');if(a.getValue().some(Boolean))throw Error('limits');});
 await run('cascader async loadChildren',async mount=>{const a=mount('cascader',{items:[{id:'project',label:'Project'}],loadChildren:async path=>[{id:'pipe',label:'Pipe'}]});const out=await a.loadChildren(['project']);if(out.length!==1)throw Error('children');a.setValue(['project','pipe']);if(a.getValue().join()!=='project,pipe')throw Error('path');});
 return results;}''')
 report={'version':'0.16.0','checks':results,'passed':sum(x['pass'] for x in results),'total':len(results),'pageErrors':errors}
 (root/'tests/functional16-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print(report)
 b.close()
 assert report['passed']==report['total'] and not errors
