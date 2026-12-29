import { ITEMS } from './data-items.js'; import { PATHOGENS } from './data-pathogens.js'; import { BANK, TOPICS } from './data-bank.js'; import { CASES } from './data-guide.js'; import { ES_ITEMS } from './es-items.js'; import { ES_PATH } from './es-path.js'; import { ES_BANK } from './es-bank.js'; import { ES_CASES } from './es-cases.js'; import { PROTOCOLS } from './data-protocols.js';
export const VERSION = '1.4.1';
const KEY = 'rounds.v1';
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const mk = (q, src, e) => ({ id: hash(q[1]), t: q[0], s: q[1], r: q[2], w: q[3], y: q[4], es: q[5] || '', src, en: { s: q[1], o: [q[2], ...q[3]], y: q[4] }, sp: { s: e[0], o: [e[1], ...e[2]], y: e[3] } });
export const QS = []; const byId = {};
const reg = q => { QS.push(q); byId[q.id] = q; return q; };
for (const i of ITEMS) i.qs = i.q.map((q, j) => reg(mk(q, 'item', ES_ITEMS[i.id][1][j])).id); for (const p of PATHOGENS) p.qid = reg(mk(p.q, 'path', ES_PATH[p.n][2])).id; BANK.forEach((q, i) => reg(mk(q, 'bank', ES_BANK[i])));
// content in the chosen language
const es = () => S.lang === 'es'; export const iName = i => es() ? i.es : i.n, iOther = i => es() ? i.n : i.es, iFacts = i => es() ? ES_ITEMS[i.id][0] : i.f, pName = p => es() ? ES_PATH[p.n][0] : p.n, pLine = p => es() ? ES_PATH[p.n][1] : p.line, qText = (q, l) => l === 'es' ? q.sp : q.en, cText = (c, l) => l === 'es' ? { s: ES_CASES[c[0]][0], o: ES_CASES[c[0]][1], y: ES_CASES[c[0]][2] } : { s: c[2], o: c[3].map(o => o[1]), y: c[5] };
export const Q = id => byId[id];
const LOOK = { outfit: 'jacket', scrub: '#16806c', skin: '#f1c4a2', hair: '#3a261e' }, myLang = () => /^es/i.test((typeof navigator !== 'undefined' && navigator.language) || '') ? 'es' : 'en';
const blank = () => ({ v: 1, lang: myLang(), name: 'Luisa', xp: 0, streak: 0, lastDay: '', best: 0, day: { d: '', ans: 0, right: 0, sort: 0, proc: 0, out: 0, done: [] }, proto: {}, run: { n: 0, b: 0 }, chest: 0, redo: {}, q: {}, tp: {}, boost: { assist: 2, shuffle: 2, time: 2 }, lv: 1, stars: {}, out: { m: 0, w: 0, best: 0, k: 0, sk: .1 }, look: { ...LOOK }, pet: 'canela', focus: 'all', cases: {}, tut: {}, exam: '', set: { sound: true, auto: false, lefty: false, es: true, calm: false }, seen: {} });
let mem = false; export let S = blank();
const merge = (a, b) => { for (const k in a) if (b && k in b && b[k] != null) { if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) { if (typeof b[k] === 'object') a[k] = Object.keys(a[k]).length && !['q', 'tp', 'stars', 'cases', 'tut', 'seen', 'proto'].includes(k) ? merge(a[k], b[k]) : b[k]; } else if (typeof b[k] === typeof a[k]) a[k] = b[k]; } return a; };
export function load(o) { try { const raw = o ?? JSON.parse(localStorage.getItem(KEY) || '{}'); S = merge(blank(), raw); if (!raw.lang) S.look = { ...LOOK }; /* saves from 1.0.0 get the new character */ } catch (e) { S = blank(); } roll(); return S; }
let tm = 0; export function save(now) { const f = () => { tm = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); mem = false; } catch (e) { mem = true; } }; if (now) { clearTimeout(tm); f(); } else if (!tm) tm = setTimeout(f, 250); }
export const memoryOnly = () => { try { localStorage.setItem(KEY + 't', '1'); localStorage.removeItem(KEY + 't'); return mem; } catch (e) { return true; } };
export const exportCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(S)))); export const importCode = c => { const o = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if (!o || o.v !== 1 || typeof o.xp !== 'number') throw 0; load(o); save(true); }; export const reset = () => { S = blank(); roll(); save(true); };
// ---- days and streak
export const dayNo = (t = Date.now()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export function roll() { const d = String(dayNo()); if (S.day.d !== d) S.day = { d, ans: 0, right: 0, sort: 0, proc: 0, out: 0, done: [] }; if (S.streak && dayNo() - +S.lastDay > 1) S.streak = 0; }
export const GOALS = [{ k: 'ans', n: 15, t: 'Answer 15 questions', xp: 60 }, { k: 'sort', n: 1, t: 'Finish a stockroom shift', xp: 40 }, { k: 'proc', n: 1, t: 'Treat a patient', xp: 40 }, { k: 'out', n: 1, t: 'Play an outbreak', xp: 40 }];
export function checkGoals() { roll(); const got = []; for (const g of GOALS) if (S.day[g.k] >= g.n && !S.day.done.includes(g.k)) { S.day.done.push(g.k); S.xp += g.xp; got.push(g); } if (got.length) save(); return got; }
// ---- levels
const need = l => 90 + (l - 1) * 45; export function level(xp = S.xp) { let l = 1, x = xp; while (x >= need(l) && l < 99) { x -= need(l); l++; } return { l, x, n: need(l) }; }
export const title = l => [[28, 'Chief of staff'], [21, 'Specialist'], [15, 'Clinician'], [10, 'Resident'], [6, 'Intern'], [3, 'Extern'], [1, 'Student']].find(t => l >= t[0])[1];
export function addXp(n) { const a = level().l; S.xp += Math.round(n); save(); return level().l > a ? level().l : 0; }
// ---- spaced repetition (five boxes)
const GAP = [0, 1, 3, 7, 16, 35]; const recent = [];
export function tally(ok) { roll(); const t = dayNo(); S.day.ans++; if (ok) S.day.right++; if (S.day.ans >= 5 && S.lastDay !== String(t)) { S.streak = +S.lastDay === t - 1 ? S.streak + 1 : 1; S.lastDay = String(t); S.best = Math.max(S.best, S.streak); } }
export function answer(id, ok) { roll(); const t = dayNo(), q = S.q[id] || { b: 0, n: 0, r: 0 }; q.n++; if (ok) { q.r++; if (!(q.d > t)) q.b = Math.min(5, q.b + 1); } else q.b = 0; q.d = t + GAP[q.b]; if (ok && q.b === 0) q.b = 1; S.q[id] = q; const tp = byId[id].t, a = S.tp[tp] || (S.tp[tp] = [0, 0]); a[0]++; if (ok) a[1]++; tally(ok); save(); }
export const due = () => { const t = dayNo(); return QS.filter(q => S.q[q.id] && S.q[q.id].d <= t && S.q[q.id].b < 5 || S.q[q.id] && S.q[q.id].d <= t); };
export const learned = () => QS.filter(q => S.q[q.id] && S.q[q.id].b >= 3).length;
const wt = { SX: 2.2, AN: 1.7 };
function note(q) { const i = recent.indexOf(q.id); if (i >= 0) recent.splice(i, 1); recent.push(q.id); while (recent.length > 24) recent.shift(); return q; }
export function pick(from, R = Math.random) { // from: optional list of question ids to prefer
  const ok = q => !recent.includes(q.id), t = dayNo(); let L;
  if (from && from.length) { L = from.map(Q).filter(ok); if (!L.length) L = from.map(Q); L.sort((a, b) => ((S.q[a.id]?.b ?? -1) - (S.q[b.id]?.b ?? -1)) || R() - .5); return note(L[0]); }
  const F = S.focus === 'all' ? null : S.focus, D = due().filter(ok); if (D.length && R() < .5) return note(D[R() * D.length | 0]);
  L = QS.filter(q => ok(q) && !S.q[q.id] && (!F || q.t === F)); if (!L.length && F) L = QS.filter(q => ok(q) && q.t === F); if (!L.length) L = QS.filter(ok).sort((a, b) => (S.q[a.id]?.d ?? 0) - (S.q[b.id]?.d ?? 0)).slice(0, 30);
  let tot = 0; const W = L.map(q => tot += F ? 1 : wt[q.t] || 1), x = R() * tot; return note(L[Math.max(0, W.findIndex(w => w >= x))]); }
// which procedure next: new ones first (surgery more often), then the weakest, then the oldest
export function nextProto(not, R = Math.random) { const L = PROTOCOLS.filter(p => p.id !== not), n = L.filter(p => !S.proto[p.id]); if (n.length) { const s = n.filter(p => p.k === 'SX' || p.k === 'AN'), P = s.length && R() < .6 ? s : n; return P[R() * P.length | 0]; } return [...L].sort((a, b) => S.proto[a.id].s - S.proto[b.id].s || S.proto[a.id].d - S.proto[b.id].d)[0]; }
export { ITEMS, PATHOGENS, TOPICS, CASES, PROTOCOLS };
