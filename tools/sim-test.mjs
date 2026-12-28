import { createSim, KINDS, GUNS, getMap, PETS } from '../src/sim.js'; import { PATHOGENS } from '../src/data-pathogens.js'; import { PLACES } from '../src/map.js';
const shuffle=(a,s)=>{a=[...a];for(let i=a.length-1;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function bot(S,I,sk,m){ // a mid-skill human stand-in
  const p=S.p;I.mx=I.mz=0;I.aim=null;const t=p.tgt,Z=S.zone;const o=Math.hypot(p.x-Z.nx,p.z-Z.nz)>Z.nr-1;
  let gx=null,gz;if(o&&(Z.st==='shrink'||Z.t<12)){gx=Z.nx;gz=Z.nz}
  else if(!t||t.dp>14){let b=1e9;for(const l of S.loot){const need=(l.kind==='gun'&&(!p.slots[1]||p.slots.some(s=>s.k==='pistol')))||(l.kind==='kit'&&p.kits<4)||(l.kind==='ppe'&&l.lv>p.armLv)||(l.kind==='wall'&&p.walls<3);const d=Math.hypot(l.x-p.x,l.z-p.z);if(need&&d<b&&d<26){b=d;gx=l.x;gz=l.z}}for(const c of S.crates)if(!c.open&&!(c.land>S.t)){const d=Math.hypot(c.x-p.x,c.z-p.z)*.7;if(d<b&&d<30){b=d;gx=c.x;gz=c.z}}
    if(gx==null){gx=Z.nx;gz=Z.nz}}
  if(gx!=null){I.mx=gx-p.x;I.mz=gz-p.z}else if(t){const d=t.dp,a=Math.atan2(t.x-p.x,t.z-p.z)+(d<6?2.4:1.5)*m.s;I.mx=Math.sin(a);I.mz=Math.cos(a);if(Math.random()<.01)m.s*=-1}
  m.k-=1;if(m.lx!==undefined&&Math.hypot(p.x-m.lx,p.z-m.lz)<.02&&(I.mx||I.mz)){m.st++;if(m.st>12){m.st=0;m.k=30;m.a=Math.random()*6.28}}m.lx=p.x;m.lz=p.z;if(m.k>0){I.mx=Math.sin(m.a);I.mz=Math.cos(m.a)}
  I.fire=!!t&&t.dp<GUNS[p.slots[p.cur].k].range&&Math.random()<sk;
  if(p.hp<55&&p.kits)S.useKit();if(p.hp<60&&t&&p.walls&&p.last<.3&&Math.random()<.1)S.useWall();if(p.skill<=0&&p.last<1)S.useSkill();
  if(S.near)S.openCrate(S.near.id,Math.random()<.7)}
export function run(seed,diff,sk=.75,pet='canela'){const pl=PLACES[seed%PLACES.length];const S=createSim({seed,diff,pet,roster:shuffle(PATHOGENS,seed+7),land:{x:pl.x,z:pl.z+8}});const I={},m={s:1,k:0,st:0};let n=0;
  while(!S.over&&n<60*400){bot(S,I,sk,m);S.step(1/60,I);if(S.down)S.revive(Math.random()<.7);for(const v of S.ev)if(v.k==='hurt')m.dm=(m.dm||0)+v.d;else if(v.k==='revive')m.rv=1;S.ev.length=0;n++;
    if(![S.p.x,S.p.z,S.p.hp,S.zone.r].every(Number.isFinite))throw Error('NaN player '+seed);for(const e of S.en)if(![e.x,e.z,e.hp].every(Number.isFinite))throw Error('NaN enemy '+seed+' '+e.k)}
  if(!S.over)throw Error('never ended '+seed+' alive '+S.alive);return{t:S.t,place:S.place,kills:S.kills.length,opened:S.crates.filter(c=>c.open).length,win:S.over==='win',dm:m.dm||0,rv:m.rv||0,left:S.p.kits}}
if(process.argv[1].endsWith('sim-test.mjs')){const M=getMap();console.log('props',M.props.length,'obs',M.obs.length,'crates',M.crates.length);const n=+process.argv[2]||60;
for(const d of (process.argv[3]||'0,.5,1').split(',').map(Number)){const r=[];const t0=Date.now();for(let s=1;s<=n;s++)r.push(run(s*13+d*100|0,d,+(process.argv[4]||.6),Object.keys(PETS)[s%4]));const a=k=>(r.reduce((q,x)=>q+x[k],0)/n).toFixed(1);console.log('diff',d,'win',a('win')*100+'%','place',a('place'),'top5',(r.filter(x=>x.place<=5).length/n*100|0)+'%','kills',a('kills'),'time',a('t'),'crates',a('opened'),'dmgTaken',a('dm'),'revived',a('rv'),'kitsLeft',a('left'),'max',Math.max(...r.map(x=>x.t)).toFixed(0),'ms',((Date.now()-t0)/n)|0)}}
