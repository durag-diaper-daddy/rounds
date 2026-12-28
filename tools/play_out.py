import sys; sys.path.insert(0,'/home/claude/rounds/tools')
from shots import *
from play_sort import answer
# runs the real match frame function with a simple bot, answering the questions through the UI
BOT='''(n)=>{const g=__rounds.out;if(!g)return 'gone';const I=g.I;window.__t=window.__t||0;for(let k=0;k<n;k++){if(g.over)return 'over';if(g.pause)return 'pause';const s=g.api.sim();if(!s){g.frame(1/30,__t+=1/30);continue}if(s.down)return 'down';const p=s.p,Z=s.zone;let tx=null,tz=null;
 const out=Math.hypot(p.x-Z.nx,p.z-Z.nz)>Z.nr*.8;const cr=s.crates.filter(c=>!c.open&&c.land<=s.t).map(c=>[Math.hypot(c.x-p.x,c.z-p.z),c]).sort((a,b)=>a[0]-b[0])[0];const lt=s.loot.filter(l=>l.kind!=='gun').map(c=>[Math.hypot(c.x-p.x,c.z-p.z),c]).sort((a,b)=>a[0]-b[0])[0];
 if(s.near){window.__crates=(window.__crates||0);if(__crates<6&&!p.tgt){return 'crate'}}
 if(out){tx=Z.nx;tz=Z.nz}else if(p.tgt&&p.tgt.alive){const a=Math.atan2(p.x-p.tgt.x,p.z-p.tgt.z)+1.2*Math.sin(s.t);tx=p.x+Math.sin(a)*3;tz=p.z+Math.cos(a)*3}else if(lt&&lt[0]<10){tx=lt[1].x;tz=lt[1].z}else if(cr&&cr[0]<30&&(window.__crates||0)<6){tx=cr[1].x;tz=cr[1].z}else{const e=s.en.filter(e=>e.alive).map(e=>[Math.hypot(e.x-p.x,e.z-p.z),e]).sort((a,b)=>a[0]-b[0])[0];if(e){tx=e[1].x;tz=e[1].z}}
 window.__st=window.__st||{x:p.x,z:p.z,t:s.t,k:0};if(s.t-__st.t>1.2){if(Math.hypot(p.x-__st.x,p.z-__st.z)<.6)__st.k=1.0;__st.x=p.x;__st.z=p.z;__st.t=s.t}
 let a=Math.atan2(tx-p.x,tz-p.z);if(__st.k>0){__st.k-=1/30;a+=1.7}I.mx=Math.sin(a);I.mz=Math.cos(a);I.fire=!!p.tgt;if(p.hp<50&&p.kits&&p.heal<=0)s.useKit();if(p.tgt&&p.walls&&p.hp<70&&s.t%5<.05)s.useWall();if(p.skill<=0&&p.hp<60)s.useSkill();
 if([p.x,p.z,p.hp].some(v=>!isFinite(v)))return 'nan';g.frame(1/30,__t+=1/30)}return 'ok'}'''
def match(p,shots=(),good=.85,limit=60*60*6):
    import random
    p.evaluate("()=>{window.__crates=0;window.__st=null;__rounds.go('outbreak')}"); p.wait_for_timeout(200); p.click('#drop'); p.wait_for_function('__rounds.out',timeout=60000)
    p.evaluate("()=>{const r=__rounds.st.r;if(!r.__o){r.__o=r.render.bind(r);r.render=()=>{}}}"); n=0; sh=dict(shots); log=[]
    while n<limit:
        r=p.evaluate(BOT,45); n+=45
        if r in('gone','over','nan'): log.append(r); break
        if r=='crate': p.evaluate("()=>{__crates++;__rounds.out.api.act()}"); answer(p,random.random()<good); log.append('c')
        elif r in('down','pause'):
            if p.query_selector('.card.how .btn'): p.click('.card.how .btn'); p.wait_for_timeout(200)
            elif p.query_selector('.quiz .opt:not([disabled])'): log.append('D'); answer(p,random.random()<good)
            else: p.wait_for_timeout(300)
        t=p.evaluate("()=>__rounds.out&&__rounds.out.api.sim()?.t||0")
        for k in list(sh):
            if t>=k: p.evaluate("()=>{const s=__rounds.st;s.r.__o(s.scene,s.cam)}"); p.screenshot(path=sh.pop(k))
    s=p.evaluate("()=>{const g=__rounds.out,s=g.api.sim();return {t:+s.t.toFixed(0),place:s.place,kills:s.kills.length,xp:g.xp,right:g.right,asked:g.asked}}")
    return s,''.join(log)
if __name__=='__main__':
    N=int(sys.argv[1]) if len(sys.argv)>1 else 3
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=A); p=ctx(b,dpr=1); p.wait_for_selector('.titlev',timeout=60000)
        for i in range(N):
            t0=time.time(); s,l=match(p,{6:f'/tmp/p{i}a.png',35:f'/tmp/p{i}b.png',70:f'/tmp/p{i}c.png'}); print(i,s,l,'%.0fs'%(time.time()-t0),flush=True)
            p.wait_for_selector('.end #eh',timeout=20000); p.wait_for_timeout(900); p.screenshot(path=f'/tmp/p{i}d.png')
            if p.query_selector('#chk'): p.click('#chk'); [answer(p) for _ in range(min(2,s['kills']))]; p.wait_for_timeout(400)
            print('  mem',p.evaluate("()=>{const i=__rounds.st.r.info.memory;return [i.geometries,i.textures,__rounds.st.scene.children.length]}"),p.inner_text('#chk') if p.query_selector('#chk') else ''); p.click('#eh'); p.wait_for_timeout(500)
            if p.query_selector('.card.how .btn'): p.screenshot(path='/tmp/inst.png'); p.click('.card.how .btn'); p.wait_for_timeout(400); print('  install hint shown once')
        print('errors',p.errs); b.close()
