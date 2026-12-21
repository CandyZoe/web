from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
low=['segmented','rating','skeleton','lever','transfer','steps','cascader','daterange','timepicker','descriptions']
for name in low:
 p=root/f'components/{name}/{name}.js';s=p.read_text();m=re.search(r'(variants\s*[:=]\s*\{)([^}]+)(\})',s);assert m,name
 parts=m.group(2).split(',',4);assert len(parts)==5,name
 s=s[:m.start(2)]+parts[4].rstrip(',')+','+','.join(parts[:4])+s[m.end(2):]
 p.write_text(s)
for name in ['button','input','switch','slider','tabs','progress','card','label']:
 p=root/f'components/{name}/{name}.js';s=p.read_text();m=re.search(r'(variants\s*:\s*\{)([^}]+)(\})',s);assert m,name
 parts=m.group(2).split(',',3);assert len(parts)==4,name
 s=s[:m.start(2)]+parts[3].rstrip(',')+','+','.join(parts[:3])+s[m.end(2):]
 p.write_text(s)
