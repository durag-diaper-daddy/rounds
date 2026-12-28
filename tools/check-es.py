# walks every screen in Spanish and lists interface text that is still in English
import sys, re; sys.path.insert(0,'/home/claude/rounds/tools')
from shots import *
SCAN="""()=>{const W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),o=[];while(W.nextNode()){const n=W.currentNode,t=n.nodeValue.trim();if(!t||n.parentElement.closest('[data-raw],script,style'))continue;o.push(t)}document.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e=>{if(e.closest('[data-raw]'))return;for(const a of ['aria-label','placeholder','title'])if(e.getAttribute(a))o.push(e.getAttribute(a))});return o}"""
EN=re.compile(r"\b(the|and|your|you|of|to|a|is|are|with|for|in|it|on|from|left|right|step|shelf|home|again|next|play|time|level|open|close|get|not|this|all|correct|question|patient|mistake|done|best|out|start|leave|pause|tools?|shift|shuffle|days?)\b",re.I)
OK=re.compile(r"^(BCSE|NAVLE|XP|Rounds|Luisa|EN|ES|English|Español|A|B|C|D|E|La Finca|Mirador)$")
bad=set()
def scan(p,where):
    for t in p.evaluate(SCAN):
        if OK.match(t): continue
        if EN.search(t) and not re.search(r"[áéíóúñ¿¡]| de | la | el | que | los | las | en | un | una | y ",t): bad.add((where,t))
