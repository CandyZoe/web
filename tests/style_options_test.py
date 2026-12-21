"""Test real CSS/DOM updates for all 123 premium combinations and both editors."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
root=Path(__file__).resolve().parents[1]
out=root/'tests'/'parameter-visual'
out.mkdir(exist_ok=True)
checks=[];errors=[]
themes=['obsidian','porcelain-3d','levitation']
def check(label,ok):
    checks.append({'name':label,'pass':bool(ok)})
    if not ok: print('FAIL',label,flush=True)
with sync_playwright() as p:
    kwargs={'args':['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}
    if os.environ.get('CHROMIUM_PATH'): kwargs['executable_path']=os.environ['CHROMIUM_PATH']
    b=p.chromium.launch(**kwargs);page=b.new_page(viewport={'width':1440,'height':1000})
    page.set_default_timeout(4000);page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.goto((root/'material-studio.html').as_uri())
    page.wait_for_function('Object.keys(materialStudio.instances).length===41')
    # Every component: style normalization, real text/size/color effects, isolation, theme switching and reset.
    print('all styles / components',flush=True)
    all_results=page.evaluate("""(themes)=>{
      const results=[];
      for(const theme of themes){
        materialStudio.setTheme(theme);
        for(const [name,instance] of Object.entries(materialStudio.instances)){
          const root=instance.root, before=root.getBoundingClientRect().width;
          const value=JSON.stringify(instance.getValue?.());
          const old=root.getAttribute('style');
          const schema=CandyUI.styles.schema(name);
          const styles={fontSize:19,textColor:'#ed7028',backgroundColor:'#396e8b',accentColor:'#c35780',borderColor:'#477e53',width:190,motionDuration:120,motionEnabled:false};
          for(const d of schema.slice(20))styles[d.key]=d.suggestion;
          instance.setStyle(styles);
          const cs=getComputedStyle(root), other=Object.entries(materialStudio.instances).find(([n])=>n!==name)[1];
          const check=Object.keys(styles).every(k=>instance.getStyle()[k]===styles[k])&&cs.fontSize==='19px'&&cs.color==='rgb(237, 112, 40)'&&root.getBoundingClientRect().width<=191&&other.getStyle().fontSize===undefined&&JSON.stringify(instance.getValue?.())===value&&root.dataset.candyCustomMotion==='off';
          instance.resetStyle();
          results.push([theme+'/'+name,check&&Object.keys(instance.getStyle()).length===0&&!root.dataset.candyStyle&&JSON.stringify(instance.getValue?.())===value&&Math.abs(root.getBoundingClientRect().width-before)<1.1]);
        }
      }
      return results;
    }""",themes)
    for n,v in all_results:check(n+' / actual style & reset',v)
    # Actual geometry and paint, not just CSS variables.
    specialized=page.evaluate("""()=>{
      const I=materialStudio.instances,R=[];
      const test=(n,props,selector,expected,prop)=>{let i=I[n];i.setStyle(props);let t=i.root.querySelector(selector)||i.root;let actual=prop.startsWith('--')?getComputedStyle(t).getPropertyValue(prop).trim():getComputedStyle(t)[prop];R.push([n+' '+prop,expected(actual),actual]);i.resetStyle()};
      test('button',{backgroundColor:'#b72749'},'.candy-button-face',v=>v.includes('183, 39, 73'),'backgroundImage');
      test('button',{fontSize:23},'.candy-button-text',v=>v==='23px','fontSize');
      test('button',{buttonHeight:71},'.candy-button-face',v=>parseFloat(v)>=71,'height');
      test('checkbox',{markSize:41},'.cc-mark',v=>v==='41px','width');
      test('radio',{markSize:37},'.cc-mark',v=>v==='37px','height');
      test('switch',{switchWidth:116,switchHeight:42},'.cc-mark',v=>v==='116px','width');
      test('slider',{thumbSize:34},'input[type=range]',v=>v==='34px','--cu-thumb-size');
      test('dial',{diameter:135},'.c17-surface',v=>Math.abs(parseFloat(v)-135)<1,'width');
      test('lever',{handleSize:46},'.c18-lever-handle',v=>v==='46px','width');
      test('gauge',{diameter:132},'.cg-face',v=>v==='132px','width');
      test('progress',{trackHeight:35},'.cf-track',v=>v==='35px','height');
      test('table',{rowHeight:55},'tbody tr[data-rowid] td',v=>parseFloat(v)>=55,'height');
      test('rating',{starSize:39},'.c19-rating-star',v=>v==='39px','fontSize');
      test('loading',{spinnerSize:72},'i',v=>v==='72px','width');
      test('loading',{cycleDuration:850},'i',v=>v==='0.85s','animationDuration');
      test('card',{cardHeight:260},'.cc-front',v=>parseFloat(v)>=260,'height');
      test('colorpicker',{swatchSize:42},'.color-palette button',v=>v==='42px','width');
      test('datepicker',{dayHeight:46},'.cd-calendar button',v=>v==='46px','height');
      test('form',{fieldHeight:56},'input',v=>parseFloat(v)>=56,'height');
      test('pagination',{pageSize:42},'button',v=>v==='42px','height');
      test('skeleton',{lineHeightPx:22},'.c19-sk-line',v=>v==='22px','height');
      test('steps',{nodeSize:42},'.csteps-index',v=>v==='42px','width');
      test('timepicker',{readoutSize:28},'output',v=>v==='28px','fontSize');
      test('upload',{dropHeight:180},'.cd-drop',v=>parseFloat(v)>=180,'height');
      return R;
    }""")
    for n,ok,actual in specialized:check(n+' / computed: '+actual,ok)
    # Preview actual state paints, including native pointer events, not merely variable assignment.
    btn=page.locator('[data-sample=button] .candy-button-control')
    page.evaluate("materialStudio.instances.button.setStyle({hoverColor:'#076e88',pressedColor:'#9a2341',disabledColor:'#6c6c6c'})")
    btn.hover()
    check('button hover color applied',btn.locator('.candy-button-face').evaluate('(e)=>getComputedStyle(e).backgroundImage.includes("7, 110, 136")'))
    page.mouse.down()
    check('button press color applied',btn.locator('.candy-button-face').evaluate('(e)=>getComputedStyle(e).backgroundImage.includes("154, 35, 65")'))
    page.mouse.up()
    page.evaluate("materialStudio.instances.button.disable(true)")
    check('button disabled color applied',btn.locator('.candy-button-face').evaluate('(e)=>getComputedStyle(e).backgroundImage.includes("108, 108, 108")'))
    page.evaluate("materialStudio.instances.button.disable(false);materialStudio.instances.button.resetStyle()")
    check('dial needle color',page.evaluate("()=>{let i=materialStudio.instances.dial;i.setStyle({needleColor:'#f08030'});let ok=getComputedStyle(i.root.querySelector('.c17-needle')).backgroundColor==='rgb(240, 128, 48)';i.resetStyle();return ok}"))
    # Invalid values must reject atomically.
    check('validation atomic',page.evaluate("""()=>{const i=materialStudio.instances.button;i.setStyle({fontSize:20});try{i.setStyle({fontSize:24,unknown:1})}catch{return i.getStyle().fontSize===20}return false}"""))
    check('style remains after theme change',page.evaluate("""()=>{let i=materialStudio.instances.button;materialStudio.setTheme('obsidian');return i.getStyle().fontSize===20}"""))
    page.evaluate('materialStudio.instances.button.resetStyle()')
    # Per-instance style updates and runtime motion duration.
    check('motion duration',page.evaluate("""()=>{let i=materialStudio.instances.segmented;i.setStyle({motionDuration:460});i.root.querySelector('button').click();let a=i.root.getAnimations({subtree:true}).find(a=>!(a instanceof CSSAnimation)&&!(a instanceof CSSTransition));let ok=a?.effect.getTiming().duration===460;i.resetStyle();return ok}"""))
    check('motion disabled',page.evaluate("""()=>{let i=materialStudio.instances.segmented;i.setStyle({motionEnabled:false});i.root.querySelectorAll('button')[1].click();let ok=i.root.getAnimations({subtree:true}).length===0;i.resetStyle();return ok}"""))
    # User edits through controls and actual JSON call.
    page.get_by_role('button',name='button 参数与代码',exact=True).click()
    dialog=page.locator('.cui-dialog');check('material editor opened',dialog.is_visible())
    dialog.locator('[data-style-key=backgroundColor]').fill('#af3658');dialog.locator('[data-style-key=backgroundColor]').press('Tab')
    dialog.locator('summary').filter(has_text='文字与尺寸').click()
    dialog.locator('[data-style-key=fontSize]').fill('22');dialog.locator('[data-style-key=fontSize]').press('Tab')
    source=dialog.locator('.cui-parameter-source')
    check('live code generated','"fontSize": 22' in source.input_value())
    check('preview font updated',dialog.locator('.candy-button-text').evaluate('(e)=>getComputedStyle(e).fontSize')=='22px')
    dialog.locator('summary').filter(has_text='文字与尺寸').click()
    page.screenshot(path=str(out/'material-parameters.png'))
    dialog.locator('[data-apply]').click()
    check('apply to source instance',page.evaluate("materialStudio.instances.button.getStyle().fontSize===22"))
    # Actual editor in original catalogue accepts edited invocation.
    page.goto((root/'index.html').as_uri());page.locator('.sidebar-item').filter(has_text='按钮').first.click();page.locator('#gallery .try-btn').first.click()
    page.locator('#inspectVariant').select_option('obsidian')
    src=page.locator('#inspectStyleEditor .cui-parameter-source')
    obj=json.loads(src.input_value().split('render(',1)[1].rsplit(')',1)[0])
    obj['text']='自定义按钮';obj['style']={'backgroundColor':'#4c78bb','fontSize':24,'buttonHeight':60}
    src.fill('CandyUI.button.render('+json.dumps(obj,ensure_ascii=False)+');')
    page.locator('#inspectStyleEditor .cui-primary').click()
    check('code applies functional and style fields',page.locator('#inspectStage .candy-button-text').inner_text()=='自定义按钮' and page.locator('#inspectStage .candy-button-text').evaluate('(e)=>getComputedStyle(e).fontSize')=='24px')
    page.screenshot(path=str(out/'catalog-parameters.png'))
    src.fill('CandyUI.button.render({"style":{"fontSize":999}});')
    page.locator('#inspectStyleEditor .cui-primary').click()
    check('invalid code retains preview',page.locator('#inspectStage .candy-button-text').inner_text()=='自定义按钮' and '未应用' in page.locator('#inspectStyleEditor .cui-parameter-status').inner_text())
    # Virtualized row sizing and runtime style change: select item through scroll after change.
    page.goto((root/'material-studio.html').as_uri())
    result=page.evaluate("""()=>{let host=document.createElement('div');document.body.append(host);let i=CandyUI.table.render({elem:host,variant:'obsidian',items:Array.from({length:500},(_,id)=>({id,label:'Row '+id})),columns:[{key:'label',label:'Label'}],virtualThreshold:40,style:{rowHeight:52}});const row=i.root.querySelector('tr[data-rowid]');const h=row.getBoundingClientRect().height;const wrapper=i.root.querySelector('.ctable14-viewport');wrapper.scrollTop=5200;wrapper.dispatchEvent(new Event('scroll'));let first=Number(i.root.querySelector('tr[data-rowid]').dataset.rowid);i.setStyle({rowHeight:40});let h2=i.root.querySelector('tr[data-rowid]').getBoundingClientRect().height;i.destroy();host.remove();return {h,h2,first}}""")
    check('virtual rows adapt height and scroll offset',abs(result['h']-52)<2 and abs(result['h2']-40)<2 and 85<=result['first']<=105)
    page.set_viewport_size({'width':390,'height':844});page.get_by_role('button',name='button 参数与代码',exact=True).click()
    check('mobile parameter dialog bounds',page.locator('.cui-dialog').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'))
    page.screenshot(path=str(out/'parameter-mobile.png'))
    check('no page errors',not errors)
    b.close()
result={'passed':sum(x['pass'] for x in checks),'total':len(checks),'checks':checks,'errors':errors}
(root/'tests'/'style-options-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
print(result['passed'],'/',result['total'],'errors',errors,flush=True)
if result['passed']!=result['total']:raise SystemExit(1)
