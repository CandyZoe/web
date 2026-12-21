"""Real browser tests of the full 41-control, three-material studio.
Use CHROMIUM_PATH to select a local Chromium if needed.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
root=Path(__file__).resolve().parents[1]
out=root/'tests'/'material-studio-visual'
out.mkdir(exist_ok=True)
checks, errors, shots=[],[],[]
themes=['obsidian','porcelain-3d','levitation']

def check(name, condition):
    checks.append({'name':name,'pass':bool(condition)})
    if not condition: print('FAIL',name,flush=True)

with sync_playwright() as p:
    args={'headless':True,'args':['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']}
    if os.getenv('CHROMIUM_PATH'): args['executable_path']=os.environ['CHROMIUM_PATH']
    browser=p.chromium.launch(**args)
    page=browser.new_page(viewport={'width':1440,'height':1000})
    page.set_default_timeout(3500)
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.goto((root/'material-studio.html').as_uri())
    page.wait_for_function('window.materialStudio && Object.keys(materialStudio.instances).length===41')
    def s(t, q=''): return page.locator('[data-sample="'+t+'"] '+q)
    def val(t): return page.evaluate('(n)=>materialStudio.instances[n].getValue?.()',t)
    def log(): return page.locator('#studioLog').inner_text()
    def click(t,q='button',i=0): s(t,q).nth(i).click()
    def fill(t,q,v,i=0):
        k=s(t,q).nth(i);k.fill(v);k.press('Tab')
    def key(t,q,k): s(t,q).first.press(k)
    def action(t):
        before=val(t)
        if t=='button': click(t);return 'button / click' in log()
        if t in ('switch','checkbox'): click(t,'input');return val(t)!=before
        if t=='radio': click(t,'input',0);return val(t)!=before
        if t=='input': fill(t,'input','New device');return val(t)!=before
        if t=='select': s(t,'select').select_option('manual');return val(t)=='manual'
        if t=='slider': key(t,'input[type=range]','ArrowRight');return abs(val(t)-before-.1)<1e-7
        if t=='dial': key(t,'[role=slider]','ArrowRight');return abs(val(t)-before-.1)<1e-7
        if t=='lever': key(t,'[role=slider]','End');return val(t)=='run'
        if t=='gauge': key(t,'input[type=range]','ArrowRight');return val(t)!=before
        if t=='segmented': click(t,'button',2);return val(t)!=before
        if t=='rating': key(t,'[role=slider]','ArrowRight');return abs(val(t)-before-.5)<1e-7
        if t=='colorpicker': click(t,'button',0);return val(t)!=before
        if t=='tabs': click(t,'button',1);return val(t)!=before
        if t=='accordion':
            click(t,'.candy-acc-head',1);return s(t,'.candy-acc-head').nth(1).get_attribute('aria-expanded')=='true'
        if t=='breadcrumb': click(t,'button',0);return val(t)!=before
        if t=='dropdown':
            click(t,'.cn-trigger');s(t,'.cn-options button').nth(1).click();return val(t)!=before
        if t=='menu': s(t,'button').filter(has_text='系统设置').click();return val(t)!=before
        if t=='pagination': s(t,'button[aria-label="Page 4"]').click();return val(t)==4
        if t=='steps': click(t,'button',2);return val(t)==2
        if t=='tree': s(t,'.ctree-label').filter(has_text='管段 B').click();return val(t)!=before
        if t=='cascader': s(t,'button').filter(has_text='检测记录').click();return val(t)!=before
        if t=='transfer':
            click(t,'.ctran-item input[type=checkbox]',1);click(t,'.ctran-actions button',0);return val(t)!=before
        if t=='datepicker': s(t,'button').filter(has_text='17').first.click();return val(t)!=before
        if t=='daterange': fill(t,'input[type=date]','2026-12-16');return val(t)!=before
        if t=='timepicker': fill(t,'input[type=number]','10');return val(t)!=before
        if t=='form': fill(t,'input','New project');click(t,'button[type=submit]');return 'form / submit' in log()
        if t=='login':
            fill(t,'input[aria-label="用户名"]','demo');fill(t,'input[type=password]','demo-test');click(t,'button[type=submit]');return 'login / submit' in log() and 'demo-test' not in log()
        if t=='upload':
            s(t,'input[type=file]').set_input_files({'name':'demo.txt','mimeType':'text/plain','buffer':b'CandyUI test'});return s(t,'.cd-file').count()==1
        if t=='table': click(t,'tbody input[type=checkbox]');return s(t,'tbody input:checked').count()==1
        if t=='descriptions': fill(t,'input','C-002');return val(t)!=before
        if t=='timeline': click(t,'button',2);return val(t)!=before
        if t=='progress': click(t,'.cf-plus');return val(t)>before
        if t=='label':
            page.evaluate("materialStudio.instances.label.setValue('离线')");return val(t)=='离线' and '离线' in s(t,'.candy').inner_text()
        if t in ('loading','skeleton'): page.locator('[data-demo-toggle="'+t+'"]').click();return val(t)==False
        if t=='toast': click(t);return 'toast / show' in log()
        if t=='tooltip': s(t,'button').focus();return page.evaluate("materialStudio.instances.tooltip.isVisible()")
        if t=='modal':
            click(t,'.cf-trigger');opened=s(t,'dialog').evaluate('(x)=>x.open');click(t,'.cf-confirm');return opened and not s(t,'dialog').evaluate('(x)=>x.open')
        if t=='card':
            click(t,'.cc-action');page.wait_for_timeout(600);flipped=val(t)==True;s(t,'.cc-back').click();return flipped and val(t)==False
        if t=='carousel': click(t,'.cd-head button',1);return val(t)!=before
        raise RuntimeError(t)
    types=page.evaluate('Object.keys(materialStudio.instances)')
    check('41 mounted control types',len(types)==41)
    for theme in themes:
        page.locator('[data-style="'+theme+'"]').click()
        page.locator('#studioReset').click()
        print('theme',theme,flush=True)
        check(theme+' variants',page.evaluate('(id)=>Object.values(materialStudio.instances).every(x=>x.root.dataset.variant===id)',theme))
        check(theme+' desktop bounds',page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
        page.wait_for_timeout(400)
        shot=out/(theme+'-desktop.png');page.screenshot(path=str(shot),full_page=True);shots.append(str(shot.relative_to(root)))
        for t in types:
            try: check(theme+'/'+t,action(t))
            except Exception as exc: check(theme+'/'+t,False);print(str(exc).splitlines()[0],flush=True)
        # Ensure real animation is emitted on selection and honors reduced motion.
        page.locator('#studioReset').click()
        anim=page.evaluate("""()=>{let root=materialStudio.instances.segmented.root;root.querySelectorAll('button')[0].click();return root.getAnimations({subtree:true}).filter(a=>a instanceof Animation && !(a instanceof CSSAnimation)&&!(a instanceof CSSTransition)).length}""")
        check(theme+' real selection animation',anim>0)
        # Pointer drag and Shift-relative fine drag on the actual knob.
        dial=s('dial','[role=slider]');dial.scroll_into_view_if_needed()
        page.evaluate("materialStudio.instances.dial.setValue(50)")
        box=dial.bounding_box()
        cx,cy=box['x']+box['width']/2,box['y']+box['height']/2
        radius=min(box['width'],box['height'])*.36
        page.mouse.move(cx,cy-radius);page.mouse.down()
        page.mouse.move(cx+radius,cy,steps=8);page.mouse.up()
        check(theme+' rotary pointer drag',abs(val('dial')-83.3)<=.2)
        page.evaluate("materialStudio.instances.dial.setValue(50)")
        page.keyboard.down('Shift')
        page.mouse.move(cx,cy-radius);page.mouse.down()
        page.mouse.move(cx+radius,cy,steps=8);page.mouse.up()
        page.keyboard.up('Shift')
        check(theme+' Shift fine rotary drag',abs(val('dial')-53.3)<=.2)
        page.locator('#studioDisabled').check()
        check(theme+' disabled switch',s('switch','input').is_disabled())
        page.locator('#studioReset').click()
        check(theme+' reset slider',abs(val('slider')-56.7)<1e-7)
    page.evaluate("materialStudio.instances.slider.setValue(12.3)")
    page.locator('[data-style="obsidian"]').click()
    check('theme switch retains slider value',abs(val('slider')-12.3)<1e-7)
    page.emulate_media(reduced_motion='reduce')
    page.locator('#studioReset').click()
    check('reduced motion disables WAAPI feedback',page.evaluate("""()=>{let root=materialStudio.instances.segmented.root;root.querySelectorAll('button')[0].click();return root.getAnimations({subtree:true}).filter(a=>!(a instanceof CSSAnimation)&&!(a instanceof CSSTransition)).length===0}"""))
    page.emulate_media(reduced_motion='no-preference')
    page.set_viewport_size({'width':390,'height':844})
    for theme in themes:
        page.locator('[data-style="'+theme+'"]').click()
        page.locator('#studioReset').click()
        check(theme+' mobile bounds 390',page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
        page.wait_for_timeout(350)
        shot=out/(theme+'-mobile.png');page.screenshot(path=str(shot),full_page=True);shots.append(str(shot.relative_to(root)))
    page.set_viewport_size({'width':320,'height':680})
    for theme in themes:
        page.locator('[data-style="'+theme+'"]').click()
        check(theme+' mobile bounds 320',page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
    check('no page errors',not errors)
    browser.close()
result={'checks':checks,'passed':sum(x['pass'] for x in checks),'total':len(checks),'errors':errors,'screenshots':shots}
(root/'tests'/'material-studio-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
print(result['passed'],'/',result['total'], 'errors',errors,flush=True)
if result['passed']!=result['total']: raise SystemExit(1)
