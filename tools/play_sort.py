import sys; sys.path.insert(0,'/home/claude/rounds/tools')
from shots import *
# plays whole shifts with real pointer drags, answering questions through the UI
NEXT='''()=>{const g=__rounds.sort;if(!g||g.over)return null;const B=g.B,f=s=>s.L[0];const lock=B.findIndex(s=>s.lock);const pos={};B.forEach((s,a)=>{if(!s.lock)f(s).forEach((v,i)=>{if(v)(pos[v.t]=pos[v.t]||[]).push([a,i])})});
 const TK=s=>s.k!=='disp',more=s=>s.L.length>1||s.k==='drop'&&B.Q[s.g]&&B.Q[s.g].length;const free=B.map((s,a)=>s.lock||!TK(s)?0:f(s).filter(v=>!v).length),tot=free.reduce((x,y)=>x+y,0);let best=null;
 for(const t in pos)if(pos[t].length>=3)for(let a=0;a<B.length;a++){if(B[a].lock||!TK(B[a]))continue;const own=f(B[a]).filter(v=>v&&v.t==t).length,bad=3-own-free[a];if(bad>tot-free[a])continue;const c=bad*2+(3-own);if(!best||c<best.c)best={c,t,a,bad}}
 if(best){const {a,t}=best;if(free[a]===0||best.bad>0&&f(B[a]).every(v=>!v||v.t!=t)&&free[a]+f(B[a]).filter(v=>v&&v.t==t).length<3||best.bad>0){const i=f(B[a]).findIndex(v=>v&&v.t!=t);const d=free.findIndex((n,b)=>n&&b!==a);if(i>=0&&d>=0)return[a,i,d,f(B[d]).findIndex(v=>!v)]}
  const s=pos[t].find(p=>p[0]!==a);if(s)return[s[0],s[1],a,f(B[a]).findIndex(v=>!v)]}
 if(lock>=0)return['lock'];let q=null;B.forEach((s,a)=>{if(s.lock||!more(s)||!f(s).some(Boolean))return;const n=f(s).filter(Boolean).length;if(tot-free[a]>=n&&(!q||n<q.n))q={a,n}});if(q){const i=f(B[q.a]).findIndex(Boolean),v=f(B[q.a])[i];let d=B.findIndex((s,b)=>b!==q.a&&free[b]&&f(s).some(z=>z&&z.t===v.t));if(d<0)d=free.findIndex((n,b)=>n&&b!==q.a);return[q.a,i,d,f(B[d]).findIndex(v=>!v)]}return['shuffle']}'''
def answer(p,good=True):
    p.wait_for_selector('.quiz .opt'); st=p.inner_text('.quiz .stem'); r=p.evaluate("s=>{const q=__rounds.QS.find(q=>q.en.s===s||q.sp.s===s);return (q.en.s===s?q.en:q.sp).o[0]}",st)
    for o in p.query_selector_all('.quiz .opt'):
        if (o.query_selector('span').inner_text()==r)==good: o.click(); break
    p.wait_for_timeout(420); p.click('.quiz .why .btn'); p.wait_for_timeout(260)
FT={'n':0,'ok':0,'fast':0}
def fact(p,good=True):
    p.wait_for_selector('.scrim.in .fcard .fw:not([disabled])',timeout=8000); t0=p.evaluate("__rounds.sort.time"); off=p.evaluate("[...__rounds.sort.off]"); p.wait_for_timeout(430)
    assert off==p.evaluate("[...__rounds.sort.off]") and t0==p.evaluate("__rounds.sort.time"),'clock or shelves ran behind the card'
    p.click('.fcard .fw[data-i="%d"]'%(0 if good else 1)); t1=p.evaluate("__rounds.sort.time"); cap=p.evaluate("__rounds.sort.p.time*1.25"); FT['n']+=1; FT['ok']+=good; FT['fast']+=t1>t0
    assert abs(t1-t0-5)<.01 if good else t1==t0,(good,t0,t1)
    p.click('.fcard .fe .btn',timeout=5000); p.wait_for_function("()=>!document.querySelector('.fcard')",timeout=5000)
def play(p,lv,tap=False,limit=400):
    p.evaluate(f"__rounds.S.tut.sort=1;__rounds.S.lv={lv};__rounds.S.boost={{assist:2,shuffle:30,time:9}};__rounds.go('sort')"); p.wait_for_timeout(150); n=0
    while n<limit:
        if p.evaluate("()=>!__rounds.sort||__rounds.sort.over"): break
        if p.evaluate("()=>{const g=__rounds.sort;return !!(g&&g.cards.length)}"):
            fact(p,FT['n']%4!=3); continue
        if p.query_selector('.card.small'): p.click('.card.small .btn'); p.wait_for_timeout(300); continue
        HOLE="()=>__rounds.sort&&!__rounds.sort.over&&__rounds.sort.B.some(s=>s.L.length>1&&s.L[0].every(v=>!v))"
        if p.evaluate(HOLE):
            p.wait_for_timeout(450); assert not p.evaluate(HOLE), 'shelf never advanced'; continue
        m=p.evaluate(NEXT)
        if not m: break
        if m[0]=='lock': p.click('.lockb'); answer(p,n%3!=0); n+=1; continue
        if m[0]=='shuffle': p.click('#bShuffle'); p.wait_for_timeout(600); n+=1; continue
        W=p.viewport_size['width']; AT="([a,i])=>__rounds.sort.debug.at(a,i)"; on=lambda q:6<q[0]<W-6
        for _ in range(400):  # moving shelves: wait until the item is on screen
            s=p.evaluate(AT,[m[0],m[1]])
            if 14<s[0]<W-14: break
            p.wait_for_timeout(60)
        if tap: p.mouse.click(*s)
        else: p.mouse.move(*s); p.mouse.down(); p.mouse.move(s[0]+12,s[1]-14)
        for _ in range(400):  # and until the target is
            d=p.evaluate(AT,[m[2],m[3]])
            if 14<d[0]<W-14: break
            p.wait_for_timeout(60)
        if tap: p.mouse.click(*d)
        else: p.mouse.move((s[0]+d[0])/2,(s[1]+d[1])/2); d=p.evaluate(AT,[m[2],m[3]]); p.mouse.move(*d); p.mouse.up()
        p.wait_for_timeout(170); n+=1
        dom=p.evaluate("()=>{const g=__rounds.sort;if(!g)return 0;const L=g.B.flatMap(s=>s.L.slice(0,2).flat().filter(Boolean)).length;return L-document.querySelectorAll('.item:not(.go)').length}")
        if dom and p.evaluate("()=>!__rounds.sort.over"): p.wait_for_timeout(500)
    p.wait_for_timeout(1400); return n
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=A); p=ctx(b,dpr=1); p.wait_for_selector('.titlev',timeout=60000)
        for lv,tap in [(int(x.rstrip('t')),x.endswith('t')) for x in (sys.argv[1] if len(sys.argv)>1 else '1,4t,8,13,20t').split(',')]:
            n=play(p,lv,tap); r=p.evaluate("()=>({lv:__rounds.S.lv,st:JSON.stringify(__rounds.S.stars),txt:document.querySelector('.end h2')?.innerText,left:document.querySelectorAll('.item').length,lead:document.querySelector('.end .lead')?.innerText})"); print(lv,'tap' if tap else 'drag','moves',n,r,'fact cards',FT,'redo',p.evaluate('Object.keys(__rounds.S.redo).length'),flush=True)
            if lv==8 and p.query_selector('#chk'):
                p.screenshot(path='/tmp/b1.png'); p.click('#chk'); [answer(p) for _ in range(3)]; p.wait_for_timeout(500); p.screenshot(path='/tmp/b2.png')
            p.click('#eh'); p.wait_for_timeout(400)
        # lose path
        p.evaluate("__rounds.go('sort');__rounds.sort.run=true;__rounds.sort.time=.3"); p.wait_for_timeout(1500); print('lose:',p.inner_text('.end h2')); p.click('#en'); p.wait_for_timeout(300); p.screenshot(path='/tmp/b3.png'); print('errors',p.errs); b.close()
