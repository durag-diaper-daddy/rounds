import sys,time
from playwright.sync_api import sync_playwright
A=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
def ctx(b,w=390,h=844,dpr=1.5,mobile=True):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=mobile,has_touch=mobile,user_agent=UA if mobile else None); p=c.new_page(); p.errs=[]
    p.on('pageerror',lambda e:p.errs.append('PAGE '+str(e)+' '+(e.stack or '')[:300])); p.on('console',lambda m:p.errs.append(m.text) if m.type=='error' else None); p.on('requestfailed',lambda r:p.errs.append('REQ '+r.url)); p.on('response',lambda r:p.errs.append(f'{r.status} {r.url}') if r.status>=400 else None)
    p.goto('http://localhost:8123/'); p.wait_for_function('window.__rounds',timeout=60000); return p
