import sys,os; sys.path.insert(0,'tools')
from sheet import shots
from PIL import Image, ImageDraw, ImageFilter
D='docs/assets'
for k in ['items','pets','path','guns']: os.makedirs(f'{D}/{k}',exist_ok=True)
J=lambda ids,sc:[['item',i,512,{}] for i in ids]+[['pet',k,512,{}] for k in ['canela','luna','chiqui','guaca']]+[['path',t,512,{'c':c,'ry':.3}] for t,c in [('virus',0),('bacteria',0),('fungus',0),('worm',0),('tick',1),('protozoa',0)]]+[['gun',f'{g}',512,{'tier':t}] for g in ['pistol','smg','sprayer','rifle','sniper'] for t in range(3)]+[['bust','horse',640,{'ry':.55}],['bust','cow',640,{'ry':.4}],['vet','x',1000,{'ry':.18,'el':.05,'arms':.3}],['vet','x',1024,{'ry':.32,'el':.08,'arms':.75}],['pet','canela',1024,{'ry':-.35,'el':.1}]]
R=shots(J); big=[]
for (k,i,s,o),im in R:
    if s==1024: big.append(im); continue
    if s==1000: im.crop((290,20,710,440)).resize((256,256),Image.LANCZOS).save(f'{D}/pets/luisa.webp',quality=90,method=6); continue
    if k=='bust': im.crop((70,0,570,500)).resize((256,256),Image.LANCZOS).save(f'{D}/pets/{i}.webp',quality=90,method=6); im.save(f'/tmp/{i}.png'); continue
    n={'item':'items','pet':'pets','path':'path','gun':'guns'}[k]; nm=i+(str(o['tier']) if k=='gun' else '')
    im.resize((256,256),Image.LANCZOS).save(f'{D}/{n}/{nm}.webp',quality=88,method=6)
# mystery box
b=Image.new('RGBA',(1024,1024),(0,0,0,0)); d=ImageDraw.Draw(b)
d.rounded_rectangle((120,250,904,1000),90,fill=(196,150,98)); d.rounded_rectangle((120,250,904,470),90,fill=(217,175,124)); d.rectangle((120,400,904,480),fill=(196,150,98)); d.rectangle((450,250,574,1000),fill=(233,205,160)); d.rounded_rectangle((300,560,724,860),50,fill=(255,250,240))
from PIL import ImageFont
f=None
import glob
for p in glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True): f=ImageFont.truetype(p,260); break
d.text((512,705),'?',fill=(15,122,103),font=f,anchor='mm'); b.resize((256,256),Image.LANCZOS).save(f'{D}/items/box.webp',quality=88)
# app icon
N=1024; ic=Image.new('RGB',(N,N)); px=ImageDraw.Draw(ic)
for y in range(N):
    t=y/N; px.line((0,y,N,y),fill=(int(34-22*t),int(168-60*t),int(142-52*t)))
hl=Image.new('RGBA',(N,N),(0,0,0,0)); ImageDraw.Draw(hl).ellipse((170,120,854,804),fill=(255,255,255,46)); ic.paste(hl.filter(ImageFilter.GaussianBlur(6)),(0,0),hl.filter(ImageFilter.GaussianBlur(6)))
v=big[0].resize((1500,1500),Image.LANCZOS); dog=big[1].resize((600,600),Image.LANCZOS)
def put(im,x,y):
    sh=Image.new('RGBA',im.size,(4,50,42,0)); sh.putalpha(im.getchannel('A').point(lambda a:int(a*.4))); sh=sh.filter(ImageFilter.GaussianBlur(16)); ic.paste(sh,(x+10,y+22),sh); ic.paste(im,(x,y),im)
put(v,-300,60); put(dog,480,470)
for s in (180,192,512): ic.resize((s,s),Image.LANCZOS).save(f'{D}/icon-{s}.png')
ic.save('/tmp/icon.png')
