import sys,base64,io,json
from playwright.sync_api import sync_playwright
from PIL import Image
def shots(jobs):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
        pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print(m.text) if m.type=='error' else None)
        pg.goto('file:///home/claude/rounds/tools/render.html'); pg.wait_for_function('window.ready')
        ids=pg.evaluate('ids'); sc=pg.evaluate('scnIds'); out=[]
        for j in jobs(ids,sc):
            u=pg.evaluate('([k,i,s,o])=>shot(k,i,s,o)',j); out.append((j,Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')))
        b.close(); return out
def sheet(res,cols,path,bg=(225,236,233)):
    w=res[0][1].width; rows=-(-len(res)//cols); S=Image.new('RGB',(cols*w,rows*w),bg)
    for i,(j,im) in enumerate(res): S.paste(im,((i%cols)*w,(i//cols)*w),im)
    S.save(path)
if __name__=='__main__':
    sheet(shots(lambda a,b:[['item',i,200,{}] for i in a]),8,'/tmp/items.png')
    J=[['path',t,220,{'c':c}] for t,c in [('virus',0),('bacteria',0),('fungus',0),('worm',0),('tick',0),('protozoa',0)]]+[['pet',t,220,{}] for t in ['canela','luna','chiqui','guaca']]+[['vet','x',220,{}],['vet','x',220,{'ry':3.6}]]+[['gun',g,220,{'tier':i%3}] for i,g in enumerate(['pistol','smg','sprayer','rifle','sniper'])]
    sheet(shots(lambda a,b:J),6,'/tmp/chars.png')
    sheet(shots(lambda a,b:[['scn',i,220,{'floor':False}] for i in b]),6,'/tmp/scn.png')
