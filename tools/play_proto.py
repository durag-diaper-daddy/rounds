import sys; sys.path.insert(0,'/home/claude/rounds/tools')
from shots import *
# plays every procedure to the end in both languages; checks layout at several sizes
FIT="""()=>{const o=[],H=innerHeight,W=innerWidth;document.querySelectorAll('.pcard:not(.gone),.slot3.full,.pfact,.chart,.pshelf,.hands,.hint').forEach(e=>{const r=e.getBoundingClientRect();if(!r.height)return;const s=e.querySelector('span,div')||e;if(r.bottom>H+1||r.right>W+1||r.left<-1)o.push(['off',Math.round(r.bottom-H),e.className,e.textContent.slice(0,40)]);if(e.scrollHeight>e.clientHeight+2&&!e.matches('.pshelf,.slot3')||e.matches('.slot3')&&s.getBoundingClientRect().height>r.height-4)o.push(['clip',e.className,e.textContent.slice(0,60)])});const pf=document.querySelector('.pfact div');if(pf){const a=pf.getBoundingClientRect(),b=pf.parentElement.getBoundingClientRect();if(a.height>b.height+1)o.push(['fact',Math.round(a.height-b.height),pf.textContent])}return o}"""
LOW={};SC={}
def run(p,lang,name,wrong=False):
    ids=p.evaluate("__rounds.PROTOCOLS.map(q=>q.id)"); p.evaluate("(l)=>{__rounds.S.tut.proc=1;__rounds.S.lang=l;__rounds.go('home');__rounds.S.lang=l==='es'?'en':'es';__rounds.language(l)}",lang); bad=[]; st={}
    for id in ids:
        p.evaluate("(id)=>{__rounds.go('treat');document.querySelector(`.bed[data-p=${id}]`).click()}",id); p.wait_for_timeout(420); n=p.evaluate("__rounds.proto.p.ph.length")
        for h in range(n):
            bad+= [(name,lang,id,h,*x) for x in p.evaluate(FIT)]
            assert p.evaluate("()=>{const g=__rounds.proto;return g.cards.filter(c=>c.k==='step').length===3&&g.cards.length>=4&&g.cards.length<=7&&new Set(g.cards.map(c=>c.s[0])).size===g.cards.length}"),(id,h,'hand')
            if wrong:
                p.evaluate("()=>{const g=__rounds.proto;g.hp=100;for(const c of g.cards)if(c.k!=='step'){g.attempt(c);g.hp=100}g.attempt(g.cards.find(c=>c.i===2));g.hp=100}"); p.wait_for_timeout(60); bad+=[(name,lang,id,h,*x) for x in p.evaluate(FIT)]
            for k in range(3):
                assert p.evaluate("(k)=>{const g=__rounds.proto;return g.attempt(g.cards.find(c=>c.k==='step'&&c.i===k))}",k),(id,h,k); p.wait_for_timeout(25); bad+=[(name,lang,id,h,*x) for x in p.evaluate(FIT)]
            if p.evaluate("([i,h])=>!!(__rounds.HANDS[i]||{})[h]",[id,h]):
                p.wait_for_function("()=>__rounds.proto.hands",timeout=9000); p.wait_for_timeout(420); bad+=[(name,lang,id,h,*x) for x in p.evaluate(FIT)]; pad=p.evaluate("document.querySelector('.hpad').getBoundingClientRect().height"); LOW[name]=min(LOW.get(name,999),pad); p.evaluate("__rounds.proto.hands.api.end(3)"); p.wait_for_timeout(60); bad+=[(name,lang,id,h,*x) for x in p.evaluate(FIT)]; p.evaluate("__rounds.proto.hands.api.go()")
            if h<n-1: p.wait_for_function("(h)=>__rounds.proto.h===h&&!__rounds.proto.lock",arg=h+1,timeout=9000); p.wait_for_timeout(380); SC[name]=min(SC.get(name,999),p.evaluate("document.querySelector('.scene').getBoundingClientRect().height"))
        p.wait_for_selector('.card.end',timeout=9000); st[id]=p.evaluate("(i)=>__rounds.S.proto[i].s",id); p.evaluate("document.querySelectorAll('.scrim').forEach(e=>e.remove())")
    return bad,st
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=A); seen=set()
        jobs=[('ip14',390,844,True),('safari',390,664,True),('se',320,568,True),('land',844,390,True),('desk',1280,800,False)]
        if len(sys.argv)>1: jobs=[j for j in jobs if j[0] in sys.argv[1].split(',')]
        for name,w,h,m in jobs:
            p=ctx(b,w,h,1,m); p.wait_for_selector('.titlev',timeout=90000); p.evaluate("()=>{const r=__rounds.st.r;r.render=()=>{};const o=setTimeout;window.setTimeout=(f,t,...a)=>o(f,t===1700||t===1500||t===2600?120:t,...a)}")
            for lang in (['es','en'] if name in('ip14','safari') else ['es']):
                bad,st=run(p,lang,name,wrong=lang=='en'); print(name,lang,len(st),'done; stars',sorted(set(st.values())),'problems',len(bad),flush=True)
                for x in bad:
                    k=(x[0],)+x[4:7]
                    if k not in seen: seen.add(k); print('  ',x)
            p.screenshot(path=f'/tmp/pp_{name}.png'); print('smallest play area',LOW.get(name),'smallest scene',SC.get(name),p.errs,flush=True); p.context.close()
        b.close()
