import {ITEMS} from '../src/data-items.js';import {PATHOGENS} from '../src/data-pathogens.js';import {BANK,TOPICS} from '../src/data-bank.js';
const all=[...ITEMS.flatMap(i=>i.q),...PATHOGENS.map(p=>p.q),...BANK];let bad=0;const seen=new Set();const by={};
for(const q of all){const [t,s,r,w,y]=q;const o=[r,...w];if(!TOPICS[t]||!s||!r||w.length!==3||!y||new Set(o).size!==4){bad++;console.log('BAD',s)}
 if(seen.has(s)){bad++;console.log('DUP',s)}seen.add(s);by[t]=(by[t]||0)+1;
 if(Math.max(...o.map(x=>x.length))>62)console.log('long opt',s.slice(0,50));if(s.length>150)console.log('long stem',s.length,s.slice(0,40));}
console.log(all.length,'questions',by,'items',ITEMS.length,'pathogens',PATHOGENS.length,'bad',bad);
// right answer longest?
let L=0;for(const q of all){if(q[2].length>Math.max(...q[3].map(x=>x.length)))L++}console.log('right is longest in',L);
