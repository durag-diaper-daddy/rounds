import sys,math; sys.path.insert(0,'/home/claude/rounds/tools')
from shots import *
# plays every hands-on moment with real pointer input and checks the stars
SPOT="()=>{const c=document.querySelector('.hpad canvas').getBoundingClientRect();return [c.x,c.y,c.width,c.height]}"
def play(p,bad=False):
    k=p.evaluate("__rounds.proto.hands.api.spec.k"); v=p.evaluate("__rounds.proto.hands.api.spec.v||''"); x0,y0,W,H=p.evaluate(SPOT); m=p.mouse; over=lambda:p.evaluate("!!document.querySelector('.hwin')"); G="__rounds.proto.hands.G"
    if k=='scrub':
        if v=='skin':
            cx,cy=x0+W/2,y0+H/2; rx,ry=min(W*.455,250),min(H*.44,160)
            if bad: m.move(cx+rx*.85,cy); m.down(); m.move(cx+rx*.8,cy+8,steps=3); m.up(); p.wait_for_timeout(150)
            m.move(cx,cy); m.down()
            for ring in (.12,.22,.36,.5,.62,.74,.86,.93):
                for i in range(0,37):
                    a=i/36*2*math.pi; m.move(cx+math.cos(a)*rx*ring,cy+math.sin(a)*ry*ring)
                for i in range(0,37):
                    a=i/36*2*math.pi; m.move(cx+math.cos(a)*rx*ring,cy+math.sin(a)*ry*ring)
                if over(): break
            m.up()
        else:
            m.move(x0+W/2,y0+H*.1); m.down()
            for rep in range(4):
                for j in range(0,34):
                    y=y0+H*.05+j*H*.9/33
                    if y>y0+H-6: break
                    m.move(x0+W*.24,y); m.move(x0+W*.8,y,steps=4)
                if over(): break
            m.up()
    elif k=='cut':
        q=lambda i:(x0+W/2-min(W*.33,185)+i*2*min(W*.33,185),y0+H/2+math.sin(i*math.pi*1.6-.5)*min(H*.1,30))
        m.move(*q(0)); m.down()
        if bad: m.move(q(.3)[0],q(.3)[1]+70,steps=4); m.up(); p.wait_for_timeout(500); u=p.evaluate("0"); m.move(*q(0)); m.down()
        for i in range(1,61): m.move(*q(i/60))
        m.up()
        if not over():  # resume after a slip, wherever the ring is
            for s in range(0,60):
                m.move(*q(s/60)); m.down(); [m.move(*q(i/60)) for i in range(s,61)]; m.up()
                if over(): break
    elif k=='suture':
        D=p.evaluate(G+".D()")
        if bad: m.click(x0+D[7][0],y0+D[7][1])
        if bad: [m.click(x0+a,y0+b) for a,b in D]
        else: m.move(x0+D[0][0],y0+D[0][1]); m.down(); [m.move(x0+a,y0+b,steps=4) for a,b in D]; m.up()
    elif k=='syringe':
        if bad: p.click('.hbtn [data-d="0"]'); p.wait_for_timeout(400)
        n=p.evaluate(G+".want()"); tot=p.evaluate("(()=>{const s=__rounds.proto.hands.api.spec;return 0})()")
        m.move(x0+W*.2,y0+H/2); m.down(); m.move(x0+W*.2+40,y0+H/2,steps=5); m.up()
        for _ in range(60):
            t=p.evaluate("(()=>{const c=document.querySelector('.hint').textContent;return c})()")
            p.evaluate("0"); 
            cur=p.evaluate(G+".v()"); 
            if cur==n: break
            p.click('.hbtn [data-d="%d"]'%(1 if cur<n else -1))
        p.click('.hbtn [data-d="0"]')
    elif k=='cpr':
        for i in range(60):
            m.click(x0+W/2,y0+H*.56); p.wait_for_timeout(300 if bad and i<12 else 505)
            if over(): break
    elif k=='steady':
        if bad:
            p.wait_for_function("!"+G+".good()"); p.wait_for_timeout(300); 
            if not p.evaluate(G+".good()"): m.click(x0+W/2,y0+H/2)
            p.wait_for_timeout(450)
        for _ in range(12):
            if over(): break
            p.wait_for_function(G+".good()||document.querySelector('.hwin')",polling=8); p.evaluate("document.querySelector('.hbtn .btn')?.click()"); p.wait_for_timeout(420)
    elif k=='listen':
        p.click('.hbtn .btn'); p.wait_for_selector('.hbtn [data-r]',timeout=12000); r=p.evaluate("__rounds.proto.hands.api.spec.r"); o=p.evaluate("__rounds.proto.hands.api.spec.o")
        if bad: p.click(f'.hbtn [data-r="{[q for q in o if q!=r][0]}"]'); p.wait_for_timeout(300)
        p.click(f'.hbtn [data-r="{r}"]')
    p.wait_for_selector('.hwin',timeout=8000); st=p.evaluate("document.querySelectorAll('.hwin .on').length"); p.click('.hwin .btn'); return k+(':'+v if isinstance(v,str) and v else ''),st
def go(p,id,sh):
    p.evaluate("(id)=>{__rounds.go('treat');document.querySelector(`.bed[data-p=${id}]`).click()}",id); p.wait_for_timeout(200)
    for s in range(sh+1):
        p.evaluate("()=>{const g=__rounds.proto;for(let k=0;k<3;k++)g.attempt(g.cards.find(c=>c.k==='step'&&c.i===k))}")
        if s<sh:
            p.wait_for_function("(s)=>__rounds.proto.hands||__rounds.proto.h===s+1&&!__rounds.proto.lock",arg=s,timeout=9000)
            if p.evaluate("!!__rounds.proto.hands"): p.evaluate("__rounds.proto.hands.solve(3)"); p.wait_for_function("(s)=>__rounds.proto.h===s+1&&!__rounds.proto.lock",arg=s,timeout=9000)
    p.wait_for_selector('.hands',timeout=9000); p.wait_for_timeout(450)
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
        sizes=[(390,844,True),(844,390,True),(320,568,True),(390,664,True),(1280,800,False)]; sizes=[sizes[int(i)] for i in sys.argv[1].split(',')] if len(sys.argv)>1 else sizes
        for w,h,mob in sizes:
            p=ctx(b,w,h,1,mob); p.wait_for_selector('.titlev',timeout=60000); p.evaluate("()=>{__rounds.S.tut.proc=1;__rounds.S.tut.inst=1;const r=__rounds.st.r;r.__o=r.render;r.render=()=>{}}"); out=[]
            for id,sh in [('spay',0),('sterile',0),('fad',2),('spay',1),('spay',3),('dose',1),('insulin',0),('colt',0),('cpr',0),('gdv',0),('induction',2),('blocked',1),('colic',0)]:
                for bad in ((False,True) if (w,h)==(390,844) else (False,)):
                    go(p,id,sh); k,s=play(p,bad); out.append(f"{id}:{k}{'*' if bad else ''}={s}"); p.wait_for_timeout(120)
            print(w,h,' '.join(out),p.errs,flush=True); p.context.close()
        b.close()
