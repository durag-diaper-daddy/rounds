import sys,json; sys.path.insert(0,'/home/claude/rounds/tools')
from shots import *
# Runs across the island at phone frame timings and measures how evenly Luisa moves on screen
JS='''([mode,sec])=>{const g=__rounds.out,st=__rounds.st,I=g.I,v=st.vetM;let real=0,last=0,T=1000;const d=[],rel=[],cpu=[];let a=0;const s=g.api.sim();s.p.inv=1e9;s.zone.t=1e9;for(const e of s.en){e.x+=0}
 const n=sec*60;let px=null,pz,pr=null;for(let i=0;i<n;i++){real+=mode==='30'?1000/30:1000/60;const t=mode==='exact'?real:Math.round(real+(mode==='jitter'?Math.sin(i*1.7)*1.5:0));let dt=(t-last)/1000;last=t;if(i===0)continue;{const q=Math.round(dt*120)/120;if(q&&Math.abs(dt-q)<.0022)dt=q}a=Math.floor(i/90)*1.1;I.mx=Math.sin(a);I.mz=Math.cos(a);I.fire=false;if(g.pause||s.down||s.over)break;const c0=performance.now();g.frame(dt,T+=dt);cpu.push(performance.now()-c0);
  const q=v.position.clone().project(st.cam),mv=px===null?0:Math.hypot(v.position.x-px,v.position.z-pz);if(i%90>25&&s.p.sp>3)d.push(mv/(mode==='30'?2:1));if(pr&&i%90>50&&s.p.sp>3)rel.push(Math.hypot(q.x-pr.x,q.y-pr.y)*422);px=v.position.x;pz=v.position.z;pr=q}
 const m=d.reduce((x,y)=>x+y,0)/d.length;cpu.sort((x,y)=>x-y);return {mode,frames:d.length,meanStep:+m.toFixed(4),still:d.filter(x=>x<m*.3).length,double:d.filter(x=>x>m*1.6).length,unevenPct:+(100*Math.sqrt(d.reduce((x,y)=>x+(y-m)**2,0)/d.length)/m).toFixed(1),screenShakePx:+(Math.max(...rel)).toFixed(2),cpuMedian:+cpu[cpu.length>>1].toFixed(2),cpu99:+cpu[Math.floor(cpu.length*.99)].toFixed(2),cpuMax:+cpu[cpu.length-1].toFixed(2)}}'''
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=A); p=ctx(b,390,844,1,True); p.wait_for_selector('.titlev',timeout=60000)
        p.evaluate("()=>{__rounds.S.tut.out=1;__rounds.S.tut.inst=1;const r=__rounds.st.r;r.__o=r.render.bind(r);r.render=()=>{}}")
        for mode in ('exact','ms','jitter','30'):
            p.evaluate("__rounds.go('home')"); p.wait_for_timeout(200); p.evaluate("__rounds.go('outbreak')"); p.wait_for_timeout(200); p.click('#drop'); p.wait_for_function('__rounds.out',timeout=60000)
            p.evaluate("()=>{const g=__rounds.out;let t=0;while(!g.api.sim())g.frame(1/30,t+=1/30);__rounds.st.fn=null}"); print(p.evaluate(JS,[mode,20]))
        print('draw',p.evaluate("()=>{const st=__rounds.st;st.r.__o(st.scene,st.cam);const i=st.r.info.render;let v=0,q=0;st.vetM.traverse(o=>{if(o.isMesh&&o.visible)v+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});st.pet.traverse(o=>{if(o.isMesh)q+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});return {calls:i.calls,tri:i.triangles,vet:v,pet:q}}"),p.errs); b.close()
