// Stockroom rules: shelves hold layers of three. Match three identical items at the front of one shelf to clear them.
import { rng } from './map.js';
/* Shelf kinds: std (stands still), belt (rides past and comes round again), disp (hands out one item at a time, takes none back),
   drop (a column: when a shelf empties it goes, the ones above fall and a new one arrives on top). B.Q holds the shelves waiting above each column. */
export function params(lv) {
  const hard = lv % 5 === 0 ? 1 : 0, big = Math.min(1, lv / 26); let std = 6, belts = 0, trios = 0, drops = 0, locks = 0;
  if (lv === 3) { std = 4; belts = 1; } else if (lv === 4) { std = 4; belts = 1; locks = 1; } else if (lv === 5) { std = 8; locks = 1; } else if (lv === 6) { std = 6; trios = 2; } else if (lv === 7) { std = 4; belts = 2; } else if (lv === 8) { std = 3; drops = 1; }
  else if (lv > 8) { const c = [[6, 1, 2, 0, 1], [4, 0, 0, 2, 1], [6, 2, 0, 0, 1], [3, 1, 0, 1, 1], [6, 0, 2, 0, 2], [4, 1, 0, 0, 2], [5, 1, 1, 0, 1]][lv % 7]; [std, belts, trios, drops, locks] = c; if (hard && !drops && std + belts * 2 + trios < 10) std += 2; }
  const place = std + belts * 4 + drops * 3, sets0 = Math.min(34, 4 + Math.round(lv * 1.25) + hard * 2), empties = Math.max(5, 8 - Math.floor(lv / 7)) + belts * 2 + drops, disp = trios * 3, stack = Math.round(3 + big * 2), queue = drops * Math.round(2 + big * 2);
  const sets = Math.max(sets0, Math.ceil((place * 3 - empties - 6 + disp * stack + queue * 2) / 3)), types = Math.min(sets, 4 + Math.floor(lv * .55), 15), mystery = lv < 9 ? 0 : Math.min(.35, .1 + lv * .008);
  const time = Math.round((34 + sets * Math.max(6.2, 9 - lv * .07)) * (1 + belts * .1) * (lv > 3 ? .88 : 1) / 5) * 5; /* quick facts win the time back */ return { lv, std, belts, trios, drops, place, sets, types, empties, locks, mystery, time, hard, stack, queue };
}
const cl = B => { const C = B.map(s => ({ ...s, L: s.L.map(l => l.slice()) })); C.Q = {}; for (const k in B.Q) C.Q[k] = B.Q[k].map(L => L.map(l => l.slice())); return C; };
export const takes = s => s.k !== 'disp'; // can something be put here?
const none = s => takes(s) ? [0, 0, 0] : [0];
export const front = s => s.L[0] || (s.L[0] = none(s));
// empty front: the next layer comes forward. In a column, an empty shelf is replaced from above; returns true when that happens
export function settle(s, B) { while (s.L.length > 1 && s.L[0].every(v => !v)) s.L.shift(); if (!s.L.length) s.L = [none(s)]; if (s.k === 'drop' && B && s.L.length === 1 && s.L[0].every(v => !v) && B.Q[s.g] && B.Q[s.g].length) { s.L = B.Q[s.g].shift(); return true; } return false; }
export const isTriple = s => { const f = front(s); return !!f[0] && !!f[1] && !!f[2] && f[0].t === f[1].t && f[1].t === f[2].t; };
const cnt = L => L.reduce((m, l) => m + l.filter(Boolean).length, 0);
export const left = B => B.reduce((n, s) => n + cnt(s.L), 0) + Object.values(B.Q || {}).reduce((n, q) => n + q.reduce((m, L) => m + cnt(L), 0), 0);
export const freeSlots = B => B.reduce((n, s) => n + (s.lock || !takes(s) ? 0 : front(s).filter(v => !v).length), 0);
// randomised greedy player; proves a board can be cleared
export function solvable(B0, R, tries = 14) {
  const fr = s => takes(s) ? front(s).filter(v => !v).length : 0, any = a => a[R() * a.length | 0];
  for (let k = 0; k < tries; k++) {
    const B = cl(B0); B.forEach(s => { s.lock = 0; }); let steps = 0;
    const move = (a, i, b) => { const f = front(B[b]), j = f.findIndex(v => !v); f[j] = front(B[a])[i]; front(B[a])[i] = 0; steps++; if (isTriple(B[b])) B[b].L[0] = [0, 0, 0]; settle(B[a], B); settle(B[b], B); };
    while (steps < 900) {
      if (!left(B)) return true; const pos = {}; B.forEach((s, a) => front(s).forEach((v, i) => { if (v) (pos[v.t] = pos[v.t] || []).push([a, i]); })); const free = B.reduce((n, s) => n + fr(s), 0); let acted = false;
      for (const t of Object.keys(pos).filter(t => pos[t].length >= 3).sort(() => R() - .5)) { // gather a set on the shelf that needs least clearing
        const sc = B.map((s, a) => ({ a, own: front(s).filter(v => v && v.t == t).length, f: fr(s) })).filter(q => takes(B[q.a])).map(q => ({ ...q, bad: 3 - q.own - q.f })).sort((x, y) => x.bad - y.bad || y.own - x.own || R() - .5);
        for (const h of sc.slice(0, 5)) { if (h.bad > free - h.f) continue; const f = front(B[h.a]);
          if (h.bad > 0) { const i = f.findIndex(v => v && v.t != t), d = B.map((s, a) => a).filter(a => a !== h.a && fr(B[a])); if (i < 0 || !d.length) continue; move(h.a, i, d.find(a => front(B[a]).some(v => v && v.t == f[i].t)) ?? any(d)); }
          else { const src = pos[t].find(q => q[0] !== h.a); if (!src) continue; move(src[0], src[1], h.a); }
          acted = true; break; }
        if (acted) break; }
      if (acted) continue; // otherwise dig: empty the front of a shelf that hides something
      const more = s => s.L.length > 1 || s.k === 'drop' && B.Q[s.g] && B.Q[s.g].length, c = B.map((s, a) => ({ a, n: front(s).filter(Boolean).length })).filter(q => q.n && more(B[q.a]) && free - fr(B[q.a]) >= q.n).sort((x, y) => x.n - y.n || R() - .5); if (!c.length) break;
      const q = c[0], i = front(B[q.a]).findIndex(Boolean), v = front(B[q.a])[i], d = B.map((s, a) => a).filter(a => a !== q.a && fr(B[a])).sort((x, y) => front(B[y]).filter(z => z && z.t == v.t).length - front(B[x]).filter(z => z && z.t == v.t).length || R() - .5); if (!d.length) break; move(q.a, i, d[0]); }
  } return false;
}
export function generate(lv, seed) {
  const p = params(lv);
  for (let att = 0; att < 120; att++) {
    const R = rng(seed + att * 101), pool = [...Array(32).keys()].map(i => [R(), i]).sort((a, b) => a[0] - b[0]).slice(0, p.types).map(a => a[1] + 1); const bag = []; for (let i = 0; i < p.sets; i++) for (let k = 0; k < 3; k++) bag.push(pool[i % pool.length]); for (let i = bag.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
    const B = []; B.Q = {}; let id = 1; const it = m => ({ t: bag.pop(), id: id++, m }), sh = (k, g, u) => B.push({ k, g, u, lock: 0, L: [k === 'disp' ? [0] : [0, 0, 0]] }); for (let i = 0; i < p.std; i++) sh('std', 0, i); for (let b = 0; b < p.belts; b++) for (let i = 0; i < 4; i++) sh('belt', b, i); for (let d = 0; d < p.drops; d++) for (let i = 0; i < 3; i++) sh('drop', d, i); for (let d = 0; d < p.trios; d++) for (let i = 0; i < 3; i++) sh('disp', d, i);
    B.forEach(s => { if (s.k === 'disp') s.L = Array.from({ length: p.stack }, () => [it(false)]); }); // dispensers
    for (let d = 0; d < p.drops; d++) B.Q[d] = Array.from({ length: p.queue / p.drops }, () => { const l = [it(false), it(false), 0]; const j = R() * 3 | 0; [l[2], l[j]] = [l[j], l[2]]; return [l]; });
    const P = B.filter(takes), emp = Math.max(p.empties, P.length * 3 - bag.length), slots = P.flatMap(s => [0, 1, 2].map(i => [R(), s, i])).sort((a, b) => a[0] - b[0]); slots.slice(0, P.length * 3 - emp).forEach(([, s, i]) => { s.L[0][i] = it(false); });
    let a = 0, guard = 0; const order = [...P].sort(() => R() - .5); while (bag.length && guard++ < 400) { const s = order[a++ % P.length], n = Math.min(bag.length, R() < .55 ? 3 : 2), l = [0, 0, 0]; [0, 1, 2].sort(() => R() - .5).slice(0, n).forEach(i => { l[i] = it(R() < p.mystery); }); s.L.push(l); }
    B.forEach(s => settle(s, B)); const tri = l => l[0] && l[1] && l[2] && l[0].t === l[1].t && l[1].t === l[2].t; if (B.some(s => s.L.some(tri))) continue; if (!solvable(B, R)) continue;
    const lk = B.map((s, i) => i).filter(i => B[i].k === 'std' && front(B[i]).some(Boolean)).sort(() => R() - .5).slice(0, p.locks); lk.forEach((i, k) => { B[i].lock = 3 + k * 2 + (lv > 14 ? 1 : 0); }); if (freeSlots(B) < 3) continue; return { p, B };
  } if (lv > 1) return generate(lv - 1, seed + 7); throw Error('no board');
}
export function reshuffle(B, R) { // keep the shape, permute the goods, guarantee at least one ready triple if space is tight
  const items = []; B.forEach(s => { if (!s.lock) s.L.forEach(l => l.forEach(v => v && items.push(v))); });
  for (let k = 0; k < 40; k++) { const it = [...items]; for (let i = it.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [it[i], it[j]] = [it[j], it[i]]; } const C = cl(B); C.forEach(s => { if (!s.lock) s.L.forEach(l => l.forEach((v, i) => { if (v) l[i] = it.pop(); })); }); if (C.some(s => s.L.some(l => l[0] && l[1] && l[2] && l[0].t === l[1].t && l[1].t === l[2].t))) continue; const ok = solvable(C, R, 5); if (ok || k === 39) return C; } return B; }
