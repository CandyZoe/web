from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
def load(page):
 root=Path(__file__).resolve().parents[1];html=(root/"index.html").read_text();html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:"<style>"+(root/m[1]).read_text()+"</style>",html);html=re.sub(r'<script src="([^"]+)"></script>',lambda m:"<script>"+(root/m[1]).read_text()+"</script>",html);page.set_content(html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page();load(page);print(page.evaluate('CandyUI.catalog().reduce((n,c)=>n+c.variants.length,0)'));page.evaluate('''()=>{let h=document.createElement('div');document.body.append(h);window.w=CandyUI.datepicker.render({elem:h,variant:'week-strip',value:'2026-12-31'})}'''); loc=page.locator('.candy-datepicker[data-variant=week-strip]').last;assert loc.locator('.cd-calendar button').count()==7;loc.locator('.cd-head button').last.click();assert loc.locator('.cd-calendar button').first.get_attribute('aria-label')=='2027-01-03';loc.locator('.cd-calendar button').first.click();assert page.evaluate('w.getValue()')=='2027-01-03';page.evaluate("w.setVariant('calendar')");assert loc.count()==0;assert page.evaluate('w.getValue()')=='2027-01-03';b.close()
print('week navigation, year boundary, selection, variant state: pass')
