// Stockroom rules: shelves hold layers of three. Match three identical items at the front of one shelf to clear them.
import { rng } from './map.js';
export function params(lv) {
  const hard = lv % 5 === 0 ? 1 : 0, shelves = Math.min(12, 6 + 2 * Math.floor((lv + 1) / 3)), sets = Math.min(34, 4 + Math.round(lv * 1.25) + hard * 2), types = Math.min(sets, 4 + Math.floor(lv * .55), 15);
  const empties = Math.max(5, 8 - Math.floor(lv / 7)); const locks = lv < 4 ? 0 : lv < 12 ? 1 : 2, mystery = lv < 7 ? 0 : Math.min(.35, .1 + lv * .008), time = Math.round((34 + sets * Math.max(6.2, 9 - lv * .07)) / 5) * 5; return { lv, shelves, sets, types, empties, locks, mystery, time, hard };
}
const cl = B => B.map(s => ({ lock: s.lock, L: s.L.map(l => l.slice()) }));
export const front = s => s.L[0] || (s.L[0] = [0, 0, 0]);
export function settle(s) { while (s.L.length > 1 && s.L[0].every(v => !v)) s.L.shift(); if (!s.L.length) s.L = [[0, 0, 0]]; } // empty front: next layer comes forward
export const isTriple = s => { const f = front(s); return f[0] && typeOf(f[0]) === typeOf(f[1]) && typeOf(f[1]) === typeOf(f[2]); };
const typeOf = v => v && v.t; export const left = B => B.reduce((n, s) => n + s.L.reduce((m, l) => m + l.filter(Boolean).length, 0), 0);
export const freeSlots = B => B.reduce((n, s) => n + (s.lock ? 0 : front(s).filter(v => !v).length), 0);
// randomised greedy player; proves a board can be cleared
export function solvable(B0, R, tries = 14) {
  for (let k = 0; k < tries; k++) {
    const B = cl(B0); B.forEach(s => s.lock = false); let steps = 0;
    const move = (a, i, b) => { const f = front(B[b]), j = f.findIndex(v => !v); if (j < 0) return false; f[j] = front(B[a])[i]; front(B[a])[i] = 0; steps++; if (isTriple(B[b])) B[b].L[0] = [0, 0, 0]; settle(B[a]); settle(B[b]); return true; };
    while (steps < 900) {
      if (!left(B)) return true; const pos = {}; B.forEach((s, a) => front(s).forEach((v, i) => { if (v) (pos[v.t] = pos[v.t] || []).push([a, i]); }));
      let acted = false; const T = Object.keys(pos).filter(t => pos[t].length >= 3).sort(() => R() - .5);
      for (const t of T) { // choose a home shelf: most of this type plus free slots
        const sc = B.map((s, a) => { const f = front(s), own = f.filter(v => v && v.t == t).length, fr = f.filter(v => !v).length; return { a, own, bad: 3 - own - fr, fr }; }).sort((x, y) => x.bad - y.bad || y.own - x.own || R() - .5); const free = B.reduce((n, s) => n + front(s).filter(v => !v).length, 0);
        for (const h of sc.slice(0, 5)) { if (h.bad > free - h.fr) continue; const f = front(B[h.a]); for (let i = 0; i < 3 && h.bad > 0; i++) if (f[i] && f[i].t != t) { const d = B.map((s, a) => a).filter(a => a !== h.a && front(B[a]).some(v => !v) && !(front(B[a]).filter(v => !v).length === 1 && front(B[a]).every(v => !v || v.t == f[i].t) && false)); if (!d.length) break; d.sort(() => R() - .5); const same = d.find(a => front(B[a]).some(v => v && v.t == f[i].t)); move(h.a, i, same ?? d[0]); h.bad--; }
          if (front(B[h.a]).some(v => v && v.t != t)) continue; for (let g = 0; g < 3; g++) { if (!front(B[h.a]).some(v => v && v.t == t) && g > 0) break; let src = null; B.forEach((s, a) => { if (a !== h.a && !src) { const i = front(s).findIndex(v => v && v.t == t); if (i >= 0) src = [a, i]; } }); if (!src) break; const before = left(B); if (!move(src[0], src[1], h.a)) break; if (left(B) < before) break; } acted = true; break; }
        if (acted) break; }
      if (!acted) { // dig: empty the front of a shelf that hides something
        const c = B.map((s, a) => ({ a, n: front(s).filter(Boolean).length })).filter(q => B[q.a].L.length > 1).sort((x, y) => x.n - y.n || R() - .5); let dug = false;
        for (const q of c) { const d = []; B.forEach((s, a) => { if (a !== q.a) front(s).forEach(v => { if (!v) d.push(a); }); }); if (d.length < q.n) continue; for (let i = 0; i < 3; i++) { const v = B[q.a].L[0][i]; if (!v) continue; const dd = B.map((s, a) => a).filter(a => a !== q.a && front(B[a]).some(z => !z)).sort((x, y) => front(B[y]).filter(z => z && z.t == v.t).length - front(B[x]).filter(z => z && z.t == v.t).length || R() - .5); const f = front(B[dd[0]]), j = f.findIndex(z => !z); f[j] = v; B[q.a].L[0][i] = 0; steps++; if (isTriple(B[dd[0]])) { B[dd[0]].L[0] = [0, 0, 0]; } } B.forEach(settle); dug = true; break; }
        if (!dug) break; } }
  } return false;
}
export function generate(lv, seed) {
  const p = params(lv);
  for (let att = 0; att < 80; att++) {
    const R = rng(seed + att * 101), pool = [...Array(32).keys()].map(i => [R(), i]).sort((a, b) => a[0] - b[0]).slice(0, p.types).map(a => a[1] + 1); const bag = []; for (let i = 0; i < p.sets; i++) for (let k = 0; k < 3; k++) bag.push(pool[i % pool.length]); for (let i = bag.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
    const B = Array.from({ length: p.shelves }, () => ({ lock: false, L: [[0, 0, 0]] })); const emp = Math.max(p.empties, p.shelves * 3 - bag.length), frontN = p.shelves * 3 - emp; let id = 1;
    const slots = []; for (let a = 0; a < p.shelves; a++) for (let i = 0; i < 3; i++) slots.push([R(), a, i]); slots.sort((a, b) => a[0] - b[0]); const cnt = Array(p.shelves).fill(0); let put = 0; for (const [, a, i] of slots) { if (put >= frontN) break; B[a].L[0][i] = { t: bag.pop(), id: id++ }; cnt[a]++; put++; }
    let a = 0, guard = 0; const order = [...Array(p.shelves).keys()].sort(() => R() - .5); while (bag.length && guard++ < 400) { const s = B[order[a++ % p.shelves]], n = Math.min(bag.length, R() < .55 ? 3 : 2), l = [0, 0, 0], ix = [0, 1, 2].sort(() => R() - .5).slice(0, n); for (const i of ix) l[i] = { t: bag.pop(), id: id++, m: R() < p.mystery }; s.L.push(l); }
    B.forEach(settle); if (B.some(s => s.L.some(l => l[0] && l[1] && l[2] && l[0].t === l[1].t && l[1].t === l[2].t))) continue; if (!solvable(B, R)) continue;
    const lk = B.map((s, i) => i).filter(i => front(B[i]).some(Boolean)).sort(() => R() - .5).slice(0, p.locks); lk.forEach(i => B[i].lock = true); if (freeSlots(B) < 3) continue; return { p, B };
  } if (lv > 1) return generate(lv - 1, seed + 7); throw Error('no board');
}
export function reshuffle(B, R) { // keep the shape, permute the goods, guarantee at least one ready triple if space is tight
  const items = []; B.forEach(s => { if (!s.lock) s.L.forEach(l => l.forEach(v => v && items.push(v))); });
  for (let k = 0; k < 40; k++) { const it = [...items]; for (let i = it.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [it[i], it[j]] = [it[j], it[i]]; } const C = cl(B); C.forEach(s => { if (!s.lock) s.L.forEach(l => l.forEach((v, i) => { if (v) l[i] = it.pop(); })); }); if (C.some(s => s.L.some(l => l[0] && l[1] && l[2] && l[0].t === l[1].t && l[1].t === l[2].t))) continue; const ok = solvable(C, R, 5); if (ok || k === 39) return C; } return B; }
