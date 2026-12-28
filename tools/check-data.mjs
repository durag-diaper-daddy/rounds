import {ITEMS} from '../src/data-items.js';import {PATHOGENS} from '../src/data-pathogens.js';import {BANK,TOPICS} from '../src/data-bank.js';
const all=[...ITEMS.flatMap(i=>i.q),...PATHOGENS.map(p=>p.q),...BANK];let bad=0;const seen=new Set();const by={};
for(const q of all){const [t,s,r,w,y]=q;const o=[r,...w];if(!TOPICS[t]||!s||!r||w.length!==3||!y||new Set(o).size!==4){bad++;console.log('BAD',s)}
 if(seen.has(s)){bad++;console.log('DUP',s)}seen.add(s);by[t]=(by[t]||0)+1;
 if(Math.max(...o.map(x=>x.length))>62)console.log('long opt',s.slice(0,50));if(s.length>150)console.log('long stem',s.length,s.slice(0,40));}
console.log(all.length,'questions',by,'items',ITEMS.length,'pathogens',PATHOGENS.length,'bad',bad);
// right answer longest?
let L=0;for(const q of all){if(q[2].length>Math.max(...q[3].map(x=>x.length)))L++}console.log('right is longest in',L);

// Spanish and the treatment room
import * as ei from '../src/es-items.js';import * as ep from '../src/es-path.js';import * as eb from '../src/es-bank.js';import * as ec from '../src/es-cases.js';import {PROTOCOLS} from '../src/data-protocols.js';import {VERSION} from '../src/store.js';
const nums=s=>(String(s).match(/\d+(?:[.,]\d+)?/g)||[]).join(' ');let b2=0;const say=(...a)=>{b2++;console.log(...a)};
const EB=Object.values(eb).find(Array.isArray);if(EB.length!==BANK.length)say('bank length',EB.length,BANK.length);
let cards=0;for(const p of PROTOCOLS){if(p.ph.length<3||p.ph.length>4)say('shelves',p.id);for(const h of p.ph){if(h.s.length!==3)say('steps',p.id);for(const s of h.s){cards++;if(s.length<4||s.some(x=>!x))say('empty',p.id,s);if(!p.gen&&nums(s[0])!==nums(s[1]))say('numbers differ',p.id,s[0],'|',s[1]);if(nums(s[2])!==nums(s[3]))say('numbers differ',p.id,s[2],'|',s[3])}}for(const d of p.d){if(d.slice(0,4).some(x=>!x))say('decoy',p.id,d)}}
console.log(VERSION,PROTOCOLS.length,'procedures',cards,'steps; Spanish problems',b2);if(bad||b2)process.exitCode=1;
