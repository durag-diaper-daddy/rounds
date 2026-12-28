// Outbreak rules. Pure logic: no DOM, no three.js, so it can be simulated thousands of times in tests.
import { buildMap, BUILDINGS, inIsland, inPond, coast, rng, POND } from './map.js';
const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const GUNS = {
  pistol: { n: 'Dart pistol', dmg: 13, cd: .34, mag: 12, rel: 1.1, range: 13, spread: .03, sp: 30, pel: 1, score: 1 },
  smg: { n: 'Rapid doser', dmg: 6.5, cd: .11, mag: 32, rel: 1.6, range: 11, spread: .13, sp: 30, pel: 1, score: 2.2 },
  sprayer: { n: 'Wide sprayer', dmg: 8, cd: .85, mag: 6, rel: 1.8, range: 7.5, spread: .36, sp: 26, pel: 8, score: 2.3 },
  rifle: { n: 'Dart rifle', dmg: 12, cd: .2, mag: 24, rel: 1.8, range: 15, spread: .06, sp: 36, pel: 1, score: 2.6 },
  sniper: { n: 'Long-range dart', dmg: 58, cd: 1.3, mag: 5, rel: 2, range: 24, spread: 0, sp: 52, pel: 1, score: 2.5 } };
export const PPE = [0, 45, 75, 110];
export const PETS = {
  canela: { n: 'Taquito', kind: 'Dog', skill: 'Dash', desc: 'Sprints out of danger. Sniffs out supply crates on the map.', cd: 12, lv: 1 },
  luna: { n: 'Bubbsy', kind: 'Cat', skill: 'Vanish', desc: 'Hides you for 4 seconds. Pathogens notice you later.', cd: 22, lv: 3 },
  guaca: { n: 'Guaca', kind: 'Macaw', skill: 'Scout', desc: 'Shows every pathogen for 8 seconds and sharpens your darts.', cd: 24, lv: 5 },
  chiqui: { n: 'Chiqui', kind: 'Capybara', skill: 'Calm', desc: 'Heals you and slows nearby pathogens. First-aid kits work better.', cd: 26, lv: 8 } };
export const KINDS = {
  virus: { hp: 85, sp: 4.6, range: 9.5, cd: 1.5, dmg: 7, r: .55 }, bacteria: { hp: 120, sp: 3.7, range: 11, cd: .75, dmg: 8, r: .55 }, fungus: { hp: 160, sp: 2.2, range: 8, cd: 2.3, dmg: 10, r: .6 },
  worm: { hp: 185, sp: 3, range: 10, cd: 2, dmg: 18, r: .6 }, tick: { hp: 95, sp: 5.3, range: 1.7, cd: .95, dmg: 14, r: .6 }, protozoa: { hp: 95, sp: 3.3, range: 14.5, cd: 2.6, dmg: 20, r: .5 } };
const PH = [[42, 26, 40], [28, 22, 24], [22, 18, 13], [15, 14, 5.5], [10, 12, .1]]; // wait, shrink, new radius
const ZDPS = [2, 3, 5, 8, 12];
let MAP; export const getMap = () => MAP || (MAP = buildMap());

export function createSim(o) {
  const M = getMap(), R = rng(o.seed || 1), diff = clamp(o.diff ?? .3, 0, 1), N = o.count || 23;
  const S = { t: 0, over: null, ev: [], zone: { x: 0, z: 0, r: 76, nx: 0, nz: 0, nr: 76, ph: 0, st: 'wait', t: PH[0][0], sx: 0, sz: 0, sr: 76 }, en: [], bul: [], loot: [], walls: [], crates: [], near: null, nearGun: null, kills: [], N, place: null, revives: o.revives ?? 1, down: false, diff, slow: 0, reveal: 0, airT: [48, 112], id: 1 };
  const land = o.land || { x: 0, z: 8 };
  const P = S.p = { x: land.x, z: land.z, r: .42, hp: 100, max: 100, arm: 0, armLv: 0, ang: 0, slots: [{ k: 'pistol', tier: 0, ammo: 12 }, null], cur: 0, cd: 0, rel: 0, kits: 1, walls: 2, heal: 0, vx: 0, vz: 0, inv: 2.5, dash: 0, hide: 0, skill: 0, hidden: false, last: 9, tgt: null, pet: o.pet || 'canela' };
  const solid = (x, z, r, tallOnly) => { for (const b of BUILDINGS) if (Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r) return true; for (const q of M.obs) if (!(tallOnly && q.low) && (x - q.x) ** 2 + (z - q.z) ** 2 < (q.r + r) ** 2) return true; for (const q of S.walls) if ((x - q.x) ** 2 + (z - q.z) ** 2 < (q.r + r) ** 2) return true; return false; };
  const openSpot = (x, z, r = .8) => { for (let i = 0; i < 60; i++) { const a = i * 2.4, d = i * .22, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (inIsland(X, Z, 4) && !inPond(X, Z, 1.12) && !solid(X, Z, r)) return { x: X, z: Z }; } return { x: 0, z: 8 }; };
  Object.assign(P, openSpot(P.x, P.z));
  // opponents
  for (let i = 0; i < N; i++) { const pi = o.roster[i % o.roster.length], k = KINDS[pi.t]; let q; for (let t = 0; t < 40; t++) { const a = R() * TAU, d = 10 + Math.sqrt(R()) * 50; q = openSpot(Math.cos(a) * d, Math.sin(a) * d); if (hyp(q.x - P.x, q.z - P.z) > 17 && S.en.every(e => hyp(e.x - q.x, e.z - q.z) > 6)) break; } const el = i > 0 && i % 8 === 0, hp = k.hp * (.9 + diff * .55) * (el ? 1.9 : 1); S.en.push({ id: S.id++, i, k: pi.t, p: pi, elite: el, x: q.x, z: q.z, r: k.r * (el ? 1.25 : 1), hp, max: hp, ang: R() * TAU, cd: 1 + R() * 2, tgt: null, think: R(), wx: q.x, wz: q.z, stuck: 0, det: 0, da: 0, burst: 0, bt: 0, tele: 0, sp: 0, vis: false, strafe: R() < .5 ? 1 : -1, smart: .5 + R() * .5, alive: true, lastHit: 0 }); }
  // loot
  const drop = (kind, x, z, e = {}) => { const q = openSpot(x, z, .3); const l = { id: S.id++, kind, x: q.x, z: q.z, t: S.t, ...e }; S.loot.push(l); return l; };
  const tier = boost => { const v = R() + boost; return v > .93 ? 2 : v > .62 ? 1 : 0; }, gk = () => ['smg', 'sprayer', 'rifle', 'sniper', 'smg', 'rifle'][R() * 6 | 0];
  const rndSpot = () => { for (; ;) { const a = R() * TAU, d = Math.sqrt(R()) * 60, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inIsland(x, z, 5) && !inPond(x, z, 1.2)) return [x, z]; } };
  for (let i = 0; i < 26; i++) drop('gun', ...rndSpot(), { gun: gk(), tier: tier(0) });
  for (let i = 0; i < 14; i++) drop('kit', ...rndSpot()); for (let i = 0; i < 14; i++) drop('wall', ...rndSpot()); for (let i = 0; i < 12; i++) drop('ppe', ...rndSpot(), { lv: R() < .7 ? 1 : 2 });
  drop('gun', P.x + 5, P.z + 3, { gun: ['smg', 'rifle', 'sprayer'][R() * 3 | 0], tier: 0 }); // something close to the landing spot
  S.crates = M.crates.map(c => ({ id: S.id++, x: c.x, z: c.z, open: false, air: false }));
  const los = (x0, z0, x1, z1) => { const d = hyp(x1 - x0, z1 - z0), n = Math.ceil(d / .7); for (let i = 1; i < n; i++) { const t = i / n; if (solid(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, .05, true)) return false; } return true; };
  const push = (e, x, z) => { // slide movement with push-out
    e.x = x; e.z = z;
    for (let k = 0; k < 2; k++) {
      for (const b of BUILDINGS) { const dx = e.x - b.x, dz = e.z - b.z, ox = b.w / 2 + e.r - Math.abs(dx), oz = b.d / 2 + e.r - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) e.x += Math.sign(dx || 1) * ox; else e.z += Math.sign(dz || 1) * oz; } }
      for (const L of [M.obs, S.walls]) for (const q of L) { const dx = e.x - q.x, dz = e.z - q.z, rr = q.r + e.r, d2 = dx * dx + dz * dz; if (d2 < rr * rr) { const d = Math.sqrt(d2) || .001; e.x = q.x + (dx / d || 1) * rr; e.z = q.z + dz / d * rr; } }
      const px = (e.x - POND.x) / POND.rx, pz = (e.z - POND.z) / POND.rz, pd = hyp(px, pz); if (pd < 1.04) { const f = 1.04 / (pd || .01); e.x = POND.x + (px || .01) * f * POND.rx; e.z = POND.z + pz * f * POND.rz; }
      const r = hyp(e.x, e.z), c = coast(Math.atan2(e.z, e.x)) - 3; if (r > c) { e.x *= c / r; e.z *= c / r; }
    } };
  const shoot = (own, x, z, a, g, dmg, o2 = {}) => S.bul.push({ x, z, vx: Math.sin(a) * g.sp, vz: Math.cos(a) * g.sp, life: g.range / g.sp, dmg, own, k: o2.k || 'dart', r: o2.r || .12, id: S.id++, tier: o2.tier || 0 });
  const alive = () => S.en.reduce((n, e) => n + e.alive, 0);
  S.alive = N + 1;
  const count = () => { S.alive = alive() + (P.hp > 0 ? 1 : 0); };
  function finish(win) { if (S.over) return; count(); S.over = win ? 'win' : 'lose'; S.place = win ? 1 : S.alive + 1; S.down = false; S.ev.push({ k: 'over', win }); }
  function hurtP(d, src) {
    if (P.inv > 0 || S.over || S.down) return; if (src && S.t < 30) d *= .6 + S.t * .0133; if (P.arm > 0) { const a = Math.min(P.arm, d * .65); P.arm -= a; d -= a; if (P.arm <= .5) { P.arm = 0; P.armLv = 0; S.ev.push({ k: 'armBreak' }); } }
    P.hp -= d; P.last = 0; S.ev.push({ k: 'hurt', d, x: src?.x, z: src?.z, n: src?.p?.n });
    if (P.hp <= 0) { P.hp = 0; P.killer = src?.p || null; if (S.revives > 0) { S.down = true; S.ev.push({ k: 'down' }); } else finish(false); } }
  function hurtE(e, d, by) {
    if (!e.alive) return; e.hp -= d; e.lastHit = .16; if (by === 'p') { S.ev.push({ k: 'dmg', x: e.x, z: e.z, d: Math.round(d), id: e.id }); if (!e.tgt || e.tgt === 'p' || R() < .7) e.tgt = 'p'; }
    if (e.hp <= 0) { e.alive = false; count(); S.ev.push({ k: 'kill', e, by, x: e.x, z: e.z }); if (by === 'p') { S.kills.push(e.p); const v = e.elite ? .9 : R(); if (e.elite) drop('ppe', e.x + 1, e.z, { lv: 3 }); drop(v < .3 ? 'kit' : v < .62 ? 'wall' : v < .8 ? 'ppe' : 'gun', e.x, e.z, v >= .8 ? { gun: gk(), tier: e.elite ? 2 : tier(.12) } : v >= .62 && v < .8 ? { lv: R() < .7 ? 1 : 2 } : {}); } if (alive() === 0 && P.hp > 0) finish(true); } }
  S.revive = ok => { if (!S.down) return; S.down = false; S.revives--; if (!ok) { finish(false); return; } P.hp = 75; P.inv = 4; P.heal = 0; S.ev.push({ k: 'revive' }); for (const e of S.en) if (e.alive && hyp(e.x - P.x, e.z - P.z) < 7) { const a = Math.atan2(e.x - P.x, e.z - P.z); push(e, P.x + Math.sin(a) * 8, P.z + Math.cos(a) * 8); e.tgt = null; e.think = 1.2; } if (alive() === 0) finish(true); };
  S.openCrate = (id, ok) => { const c = S.crates.find(q => q.id === id); if (!c || c.open) return []; c.open = true; S.near = null; const L = []; const sp = (i, k, e) => { const a = i * 2.1 + 1; L.push(drop(k, c.x + Math.sin(a) * 1.5, c.z + Math.cos(a) * 1.5, e)); }; if (ok) { sp(0, 'gun', { gun: gk(), tier: c.air ? 2 : tier(.38) }); sp(1, 'kit'); if (c.air) { sp(2, 'ppe', { lv: 3 }); sp(3, 'wall'); } else sp(2, R() < .55 ? 'ppe' : 'wall', { lv: R() < .5 ? 1 : 2 }); } else sp(0, 'kit'); S.ev.push({ k: 'crate', x: c.x, z: c.z, ok }); return L; };
  S.swapGun = id => { const l = S.loot.find(q => q.id === id && q.kind === 'gun'); if (!l || hyp(l.x - P.x, l.z - P.z) > 2) return; const old = P.slots[P.cur]; P.slots[P.cur] = { k: l.gun, tier: l.tier, ammo: GUNS[l.gun].mag }; P.rel = 0; S.loot.splice(S.loot.indexOf(l), 1); if (old && !(old.k === 'pistol' && old.tier === 0)) drop('gun', P.x, P.z, { gun: old.k, tier: old.tier, hold: S.t + 2 }); S.nearGun = null; S.ev.push({ k: 'pick', kind: 'gun', gun: l.gun, tier: l.tier }); };
  S.setSlot = i => { if (P.slots[i] && i !== P.cur) { P.cur = i; P.rel = 0; P.cd = .2; S.ev.push({ k: 'swap' }); } };
  S.useKit = () => { if (P.kits > 0 && P.hp < P.max && P.heal <= 0 && !S.down && !S.over) { P.kits--; P.heal = 1.5; S.ev.push({ k: 'heal' }); return true; } return false; };
  S.useWall = () => { if (P.walls <= 0 || S.down || S.over) return false; const a = P.tgt ? Math.atan2(P.tgt.x - P.x, P.tgt.z - P.z) : P.ang, cx = P.x + Math.sin(a) * 1.6, cz = P.z + Math.cos(a) * 1.6, w = []; for (let i = -2; i <= 2; i++) w.push({ x: cx + Math.cos(a) * i * .6, z: cz - Math.sin(a) * i * .6, r: .36 }); const g = { hp: 170, t: 22, a, x: cx, z: cz, id: S.id++, w }; w.forEach(q => { q.g = g; S.walls.push(q); }); P.walls--; for (const e of S.en) if (e.alive) push(e, e.x, e.z); S.ev.push({ k: 'wall', g }); return true; };
  S.useSkill = () => { if (P.skill > 0 || S.down || S.over) return false; const t = P.pet; P.skill = PETS[t].cd; if (t === 'canela') { P.dash = .75; P.inv = Math.max(P.inv, .85); } else if (t === 'luna') P.hide = 4; else if (t === 'guaca') S.reveal = 8; else { P.calm = 4; S.slow = 4; } S.ev.push({ k: 'skill', t }); return true; };
  const kill = g => { S.walls = S.walls.filter(q => q.g !== g); S.ev.push({ k: 'wallEnd', id: g.id }); };
  S.step = (dt, I) => {
    if (S.over || S.down) return; S.t += dt;
    // ---- zone
    const Z = S.zone; Z.t -= dt;
    if (Z.t <= 0) { if (Z.st === 'wait') { Z.st = 'shrink'; Z.t = PH[Z.ph][1]; Z.sx = Z.x; Z.sz = Z.z; Z.sr = Z.r; if (Z.nr === Z.r || Z.pick !== Z.ph) pickNext(); S.ev.push({ k: 'zone', s: 'shrink' }); } else { Z.x = Z.nx; Z.z = Z.nz; Z.r = Z.nr; if (Z.ph < PH.length - 1) { Z.ph++; Z.st = 'wait'; Z.t = PH[Z.ph][0]; pickNext(); S.ev.push({ k: 'zone', s: 'wait' }); } else { Z.t = 99; } } }
    if (Z.st === 'shrink' && Z.t < 90) { const k = 1 - Math.max(0, Z.t) / PH[Z.ph][1]; Z.x = Z.sx + (Z.nx - Z.sx) * k; Z.z = Z.sz + (Z.nz - Z.sz) * k; Z.r = Z.sr + (Z.nr - Z.sr) * k; }
    const out = q => hyp(q.x - Z.x, q.z - Z.z) > Z.r;
    // ---- air drops
    if (S.airT.length && S.t > S.airT[0]) { S.airT.shift(); const a = R() * TAU, d = R() * Z.nr * .6, q = openSpot(Z.nx + Math.cos(a) * d, Z.nz + Math.sin(a) * d, 1.2); S.crates.push({ id: S.id++, x: q.x, z: q.z, open: false, air: true, land: S.t + 5 }); S.ev.push({ k: 'air', x: q.x, z: q.z }); }
    // ---- player
    for (const k of ['inv', 'dash', 'hide', 'skill', 'cd', 'calm']) if (P[k] > 0) P[k] = Math.max(0, P[k] - dt); if (S.slow > 0) S.slow -= dt; if (S.reveal > 0) S.reveal -= dt; P.last += dt;
    let mx = I.mx || 0, mz = I.mz || 0; const ml = hyp(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
    let sp = 5.6 * (P.hide > 0 ? 1.2 : 1) * (P.fk = (P.fk ?? 1) + ((I.fire ? .85 : 1) - (P.fk ?? 1)) * Math.min(1, dt * 8)); if (P.dash > 0) { sp = 14.5; if (ml < .1) { mx = Math.sin(P.ang); mz = Math.cos(P.ang); } }
    P.vx = mx * sp; P.vz = mz * sp; const ox = P.x, oz = P.z; push(P, P.x + P.vx * dt, P.z + P.vz * dt); P.sp = hyp(P.x - ox, P.z - oz) / dt;
    P.hidden = P.hide > 0 || (P.last > 1.5 && P.cd <= 0 && M.hide.some(h => hyp(h.x - P.x, h.z - P.z) < h.r));
    if (P.heal > 0) { P.heal -= dt; P.hp = Math.min(P.max, P.hp + 30 * (P.pet === 'chiqui' ? 1.25 : 1) * dt); } if (P.calm > 0) P.hp = Math.min(P.max, P.hp + 9 * dt);
    if (out(P)) { P.zt = (P.zt || 0) + dt; if (P.zt > .5) { P.zt = 0; const inv = P.inv; P.inv = 0; const a = P.arm; P.arm = 0; hurtP(ZDPS[Z.ph] * .5, null); if (!S.over) { P.arm = a; P.inv = inv; } } P.outside = true; } else { P.outside = false; P.zt = 0; }
    if (S.down || S.over) return;
    // aim + fire
    const gs = P.slots[P.cur], g = GUNS[gs.k], rng2 = g.range * (P.pet === 'guaca' ? 1.1 : 1); let best = null, bs = 1e9;
    for (const e of S.en) { if (!e.alive) continue; const d = hyp(e.x - P.x, e.z - P.z); e.dp = d; if (d > rng2 + 1) continue; let df = Math.abs(Math.atan2(Math.sin(Math.atan2(e.x - P.x, e.z - P.z) - P.ang), Math.cos(Math.atan2(e.x - P.x, e.z - P.z) - P.ang))); const s = d + df * 1.2 - (P.tgt === e ? 1.6 : 0); if (s < bs && (e.seen = los(P.x, P.z, e.x, e.z))) { bs = s; best = e; } }
    P.tgt = best;
    let want = null; if (I.aim != null) want = I.aim; else if (best && (I.fire || I.auto)) { const lead = best.dp / g.sp; want = Math.atan2(best.x + (best.vx || 0) * lead * .8 - P.x, best.z + (best.vz || 0) * lead * .8 - P.z); } else if (ml > .15) want = Math.atan2(mx, mz);
    if (want != null) { const d = Math.atan2(Math.sin(want - P.ang), Math.cos(want - P.ang)); P.ang += d * Math.min(1, dt * (I.fire || I.auto ? 26 : 13)); }
    const firing = (I.fire || (I.auto && best && best.dp < rng2)) && P.dash <= 0;
    if (P.rel > 0) { P.rel -= dt; if (P.rel <= 0) { gs.ammo = g.mag; P.rel = 0; S.ev.push({ k: 'reloaded' }); } }
    else if (gs.ammo <= 0 || (I.reload && gs.ammo < g.mag)) { P.rel = g.rel; S.ev.push({ k: 'reload' }); }
    else if (firing && P.cd <= 0) { const a0 = want != null ? want : P.ang; P.cd = g.cd; gs.ammo--; P.hide = 0; P.last = Math.min(P.last, 1); const mul = [1, 1.18, 1.38][gs.tier] * (S.reveal > 0 && P.pet === 'guaca' ? 1.25 : 1); for (let i = 0; i < g.pel; i++) shoot('p', P.x + Math.sin(a0) * .7, P.z + Math.cos(a0) * .7, a0 + (g.pel > 1 ? (i / (g.pel - 1) - .5) * g.spread * 2 : (R() - .5) * 2 * g.spread), { ...g, range: rng2 }, g.dmg * mul, { tier: gs.tier }); S.ev.push({ k: 'shot', g: gs.k, x: P.x, z: P.z, a: a0 }); }
    // pickups
    S.nearGun = null; const pr = P.pet === 'canela' ? 1.55 : 1.2;
    for (let i = S.loot.length - 1; i >= 0; i--) { const l = S.loot[i]; if (l.hold > S.t || hyp(l.x - P.x, l.z - P.z) > pr) continue; let take = false;
      if (l.kind === 'kit' && P.kits < 5) { P.kits++; take = true; } else if (l.kind === 'wall' && P.walls < 5) { P.walls++; take = true; }
      else if (l.kind === 'ppe') { if (l.lv > P.armLv || P.arm < PPE[l.lv] * .6 && l.lv >= P.armLv) { P.armLv = l.lv; P.arm = PPE[l.lv]; take = true; } }
      else if (l.kind === 'gun') { const nw = { k: l.gun, tier: l.tier, ammo: GUNS[l.gun].mag }, same = P.slots.findIndex(s => s && s.k === l.gun); if (same >= 0) { if (l.tier > P.slots[same].tier) { P.slots[same] = nw; if (same === P.cur) P.rel = 0; take = true; } } else if (!P.slots[1]) { P.slots[1] = nw; P.cur = 1; P.rel = 0; take = true; } else { const pi = P.slots.findIndex(s => s.k === 'pistol'); if (pi >= 0) { P.slots[pi] = nw; if (pi === P.cur) P.rel = 0; take = true; } else S.nearGun = l; } }
      if (take) { S.loot.splice(i, 1); S.ev.push({ k: 'pick', kind: l.kind, gun: l.gun, tier: l.tier, lv: l.lv }); } }
    S.near = null; for (const c of S.crates) if (!c.open && !(c.land > S.t) && hyp(c.x - P.x, c.z - P.z) < 2.3) S.near = c;
    // ---- walls
    for (const g2 of new Set(S.walls.map(q => q.g))) { g2.t -= dt; if (g2.t <= 0) kill(g2); }
    // ---- pathogens
    const grace = S.t < 10;
    for (const e of S.en) {
      if (!e.alive) continue; const K = KINDS[e.k]; e.lastHit = Math.max(0, e.lastHit - dt); e.cd -= dt; e.think -= dt; const near8 = e.dp < 8;
      if (e.think <= 0) { e.think = .28 + R() * .2; let tg = null, td = 1e9; const sight = (13.5 + diff * 5) * (P.pet === 'luna' ? .8 : 1);
        const busy = e.tgt !== 'p' && e.dp > 5 && S.en.reduce((n, q) => n + (q.alive && q.tgt === 'p'), 0) >= 2 + Math.round(diff * 3); // never the whole island at once
        if (!busy && !P.hidden && !(grace && e.dp > 6) && (e.dp < sight || e.tgt === 'p' && e.dp < sight + 6) && los(e.x, e.z, P.x, P.z)) { tg = 'p'; td = e.dp * (e.tgt === 'p' ? .7 : 1); } else if (P.hidden && e.dp < 2.2 && P.hide <= 0) { tg = 'p'; td = e.dp; }
        for (const q of S.en) if (q !== e && q.alive) { const d = hyp(q.x - e.x, q.z - e.z); if (d < 6.5 && d < td && S.t > 22 && los(e.x, e.z, q.x, q.z)) { tg = q; td = d; } } e.tgt = tg; if (R() < .12) e.strafe *= -1;
        if (!tg && hyp(e.wx - e.x, e.wz - e.z) < 2 || out({ x: e.wx, z: e.wz }) || (Z.ph !== e.zp && R() < e.smart * .3)) { e.zp = Z.ph; const a = R() * TAU, d = Math.sqrt(R()) * Math.max(2, Z.nr * .85), q = openSpot(Z.nx + Math.cos(a) * d, Z.nz + Math.sin(a) * d); e.wx = q.x; e.wz = q.z; } }
      const T = e.tgt === 'p' ? (S.over ? null : P) : e.tgt && e.tgt.alive ? e.tgt : null; let dx, dz, sp2 = K.sp * (S.slow > 0 && near8 ? .5 : 1) * (.92 + diff * .16);
      if (T && !out(e)) { const tx = T.x - e.x, tz = T.z - e.z, d = hyp(tx, tz) || .01, ld = (.35 + diff * .5) * d / (20 + diff * 7), a = Math.atan2(tx + (T.vx || 0) * ld, tz + (T.vz || 0) * ld); e.ang += Math.atan2(Math.sin(a - e.ang), Math.cos(a - e.ang)) * Math.min(1, dt * 9); const keep = e.k === 'tick' ? .9 : K.range * .62;
        if (d > keep + 1) { dx = tx / d; dz = tz / d; } else if (d < keep - 1.5 && e.k !== 'tick') { dx = -tx / d; dz = -tz / d; sp2 *= .7; } else { dx = tz / d * e.strafe; dz = -tx / d * e.strafe; sp2 *= .55; }
        if (e.tele > 0) { sp2 = 0; e.tele -= dt; if (e.tele <= 0) { shoot(e, e.x, e.z, e.ta, { sp: 27 + diff * 6, range: K.range * 1.2 }, K.dmg, { k: 'spit', r: .2 }); S.ev.push({ k: 'eshot', x: e.x, z: e.z }); } }
        else if (e.burst > 0) { e.bt -= dt; if (e.bt <= 0) { e.bt = .13; e.burst--; shoot(e, e.x, e.z, a + (R() - .5) * (.2 - diff * .08), { sp: 19 + diff * 7, range: K.range * 1.25 }, K.dmg, { k: 'spit', r: .16 }); S.ev.push({ k: 'eshot', x: e.x, z: e.z }); } }
        else if (e.cd <= 0 && d < K.range) { e.cd = K.cd * (1.25 - diff * .35) * (.85 + R() * .3); const err = (R() - .5) * (.26 - diff * .17);
          if (e.k === 'virus') { e.burst = 3; e.bt = 0; } else if (e.k === 'bacteria') { shoot(e, e.x, e.z, a + err, { sp: 20 + diff * 7, range: K.range * 1.2 }, K.dmg, { k: 'spit', r: .17 }); S.ev.push({ k: 'eshot', x: e.x, z: e.z }); }
          else if (e.k === 'fungus') { for (let i = 0; i < 9; i++) shoot(e, e.x, e.z, a + i * TAU / 9, { sp: 7.5, range: K.range * 1.1 }, K.dmg, { k: 'spore', r: .24 }); S.ev.push({ k: 'eshot', x: e.x, z: e.z }); }
          else if (e.k === 'worm') { shoot(e, e.x, e.z, a + err * .7, { sp: 13 + diff * 4, range: K.range * 1.3 }, K.dmg, { k: 'glob', r: .34 }); S.ev.push({ k: 'eshot', x: e.x, z: e.z }); }
          else if (e.k === 'tick') { if (d < 1.9) { const dm = K.dmg * (.85 + diff * .8); T === P ? hurtP(dm, e) : hurtE(T, dm * .34, e); S.ev.push({ k: 'bite', x: e.x, z: e.z }); } else e.cd = .1; }
          else { e.tele = .62; e.ta = a; S.ev.push({ k: 'tele', e }); } }
      } else { e.tele = 0; e.burst = 0; let gx = e.wx, gz = e.wz; if (out(e)) { gx = Z.nx; gz = Z.nz; } const tx = gx - e.x, tz = gz - e.z, d = hyp(tx, tz) || .01; dx = tx / d; dz = tz / d; if (d < 1.2 && !out(e)) sp2 = 0; else sp2 *= out(e) ? 1.05 : .72; if (sp2) { const a = Math.atan2(dx, dz); e.ang += Math.atan2(Math.sin(a - e.ang), Math.cos(a - e.ang)) * Math.min(1, dt * 7); } }
      if (e.det > 0) { e.det -= dt; const a = Math.atan2(dx, dz) + e.da; dx = Math.sin(a); dz = Math.cos(a); }
      const ex = e.x, ez = e.z; push(e, e.x + dx * sp2 * dt, e.z + dz * sp2 * dt); const mv = hyp(e.x - ex, e.z - ez); e.vx = (e.x - ex) / dt; e.vz = (e.z - ez) / dt; e.sp = mv / dt; if (sp2 > .5 && mv < sp2 * dt * .35) { e.stuck += dt; if (e.stuck > .25) { e.stuck = 0; e.det = .5 + R() * .7; e.da = (R() < .5 ? 1 : -1) * (1 + R() * .9); } } else e.stuck = Math.max(0, e.stuck - dt);
      for (const q of S.en) if (q !== e && q.alive) { const ax = e.x - q.x, az = e.z - q.z, d = hyp(ax, az); if (d < e.r + q.r && d > 0) { e.x += ax / d * .04; e.z += az / d * .04; } }
      if (out(e)) { e.hp -= ZDPS[Z.ph] * dt * 1.15; if (e.hp <= 0) hurtE(e, 0, 'zone'); if (S.over) return; }
    }
    // ---- projectiles
    for (let i = S.bul.length - 1; i >= 0; i--) { const b = S.bul[i]; b.life -= dt; const n = Math.max(1, Math.ceil(hyp(b.vx, b.vz) * dt / .45)); let gone = b.life <= 0;
      for (let s = 0; s < n && !gone; s++) { b.x += b.vx * dt / n; b.z += b.vz * dt / n;
        if (b.own === 'p') { for (const e of S.en) if (e.alive && (e.x - b.x) ** 2 + (e.z - b.z) ** 2 < (e.r + .22) ** 2) { hurtE(e, b.dmg, 'p'); S.ev.push({ k: 'hit', x: b.x, z: b.z }); gone = true; break; } }
        else { const e0 = b.own; if (!S.over && (P.x - b.x) ** 2 + (P.z - b.z) ** 2 < (P.r + b.r) ** 2) { if (P.dash <= 0) { hurtP(b.dmg * (.85 + diff * 1.0), e0); gone = true; } } else for (const e of S.en) if (e !== e0 && e.alive && (e.x - b.x) ** 2 + (e.z - b.z) ** 2 < (e.r + b.r) ** 2) { hurtE(e, b.dmg * .25, e0); gone = true; break; } }
        if (!gone && solid(b.x, b.z, .02, true)) { if (b.own !== 'p') for (const q of S.walls) if (hyp(q.x - b.x, q.z - b.z) < q.r + .1) { q.g.hp -= b.dmg; if (q.g.hp <= 0) kill(q.g); break; } S.ev.push({ k: 'puff', x: b.x, z: b.z, p: b.own === 'p' }); gone = true; } }
      if (gone) S.bul.splice(i, 1); if (S.over || S.down) return; }
  };
  function pickNext() { const nr = PH[Z0().ph][2], z = Z0(), a = R() * TAU, d = Math.sqrt(R()) * Math.max(0, z.r - nr) * (z.ph ? .85 : .45); let nx = z.x + Math.cos(a) * d, nz = z.z + Math.sin(a) * d; if (nr < 30) { const q = openSpot(nx, nz, 1.4); nx = q.x; nz = q.z; } z.nx = nx; z.nz = nz; z.nr = nr; z.pick = z.ph; }
  function Z0() { return S.zone; }
  pickNext(); return S;
}
