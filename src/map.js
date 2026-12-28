// The island: pure data, shared by the simulation and the renderer.
const TAU = Math.PI * 2;
export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const SIZE = 160;
export const coast = a => 67 + 4.5 * Math.sin(3 * a + 1) + 3 * Math.sin(5 * a + 2.3) + 1.6 * Math.sin(9 * a);
export const PLACES = [
  { n: 'Clinic', x: 0, z: 0, r: 12 }, { n: 'Dairy', x: -35, z: -21, r: 13 }, { n: 'Stables', x: 32, z: -28, r: 13 }, { n: 'Coffee rows', x: -32, z: 27, r: 13 },
  { n: 'Henhouse', x: 31, z: 24, r: 12 }, { n: 'Fish pond', x: 2, z: 41, r: 12 }, { n: 'Sheep field', x: -2, z: -45, r: 12 }, { n: 'La Finca', x: 51, z: -3, r: 10 }, { n: 'Mirador', x: -54, z: 3, r: 9 } ];
export const POND = { x: 2, z: 42, rx: 8, rz: 5.6 };
// b: x, z, w (x size), d (z size), h, kind
export const BUILDINGS = [
  { x: -4, z: -3.5, w: 11, d: 6.5, h: 3.4, k: 'clinic' }, { x: 7.5, z: 4.5, w: 5, d: 4, h: 2.8, k: 'annex' },
  { x: -38, z: -25, w: 12, d: 7, h: 3.6, k: 'barn' }, { x: -28, z: -14.5, w: 6, d: 4, h: 2.8, k: 'shed' },
  { x: 32, z: -33, w: 15, d: 5, h: 3, k: 'stable' }, { x: 40, z: -21.5, w: 5, d: 6, h: 2.8, k: 'shed' },
  { x: 33, z: 28, w: 11, d: 5, h: 2.7, k: 'coop' }, { x: 53, z: -5, w: 7, d: 9, h: 3.2, k: 'finca' },
  { x: -56, z: 0, w: 5, d: 5, h: 2.8, k: 'kiosk' }, { x: -20, z: 33.5, w: 5.5, d: 4, h: 2.8, k: 'shed' }, { x: -10, z: -50, w: 5, d: 4, h: 2.7, k: 'shed' } ];
export const PATHS = [
  [[0, 3], [-10, 5], [-20, -4], [-28, -9], [-34, -18]], [[0, 3], [10, -4], [20, -14], [30, -26]], [[0, 3], [10, 10], [20, 16], [31, 22]], [[0, 3], [-8, 13], [-18, 20], [-25, 27]],
  [[0, 3], [-2, 16], [-6, 27], [-9, 38]], [[-20, -4], [-38, 0], [-51, 4]], [[20, -14], [34, -10], [47, -4]], [[-28, -9], [-18, -28], [-6, -40]], [[31, 22], [42, 10], [48, 1]], [[30, -26], [16, -38], [2, -44]] ];
const segDist = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t); };
export const pathDist = (x, z) => { let m = 99; for (const p of PATHS) for (let i = 1; i < p.length; i++) m = Math.min(m, segDist(x, z, p[i - 1], p[i])); return m; };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const boxDist = (x, z, b, pad = 0) => Math.hypot(Math.max(0, Math.abs(x - b.x) - b.w / 2 - pad), Math.max(0, Math.abs(z - b.z) - b.d / 2 - pad));
const YARD = { x: -3, z: 7, w: 11, d: 13 }; // level ground in front of the clinic
export function rawHeight(x, z) {
  const r = Math.hypot(x, z), c = coast(Math.atan2(z, x));
  let flat = 1; for (const b of BUILDINGS) flat = Math.min(flat, sm(0, 7, boxDist(x, z, b, .6))); flat = Math.min(flat, sm(0, 7, boxDist(x, z, YARD)));
  const pd = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz); flat = Math.min(flat, sm(1, 1.8, pd));
  let h = (Math.sin(x * .085 + 1) * Math.cos(z * .075) * .9 + Math.sin(x * .04 - z * .05) * 1.1 + 1.1) * flat * .75;
  h *= sm(c - 2, c - 20, r); h -= sm(c - 6, c + 3, r) * 2.4; if (pd < 1.05) h -= (1 - sm(.55, 1.05, pd)) * .9;
  return h + .4;
}
// The ground you see is made of flat triangles. Everything stands on those, not on the smooth formula, so nothing floats or sinks.
export const SEG = 150; let grid = null;
export function height(x, z) {
  const n = SEG + 1, c = SIZE / SEG; if (!grid) { grid = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) grid[j * n + i] = rawHeight(i * c - SIZE / 2, j * c - SIZE / 2); }
  const u = (x + SIZE / 2) / c, v = (z + SIZE / 2) / c, i = Math.floor(u), j = Math.floor(v); if (!(i >= 0 && j >= 0 && i < SEG && j < SEG)) return rawHeight(x, z);
  const a = u - i, b = v - j, o = j * n + i, q = grid[o + 1], r = grid[o + n]; return a + b < 1 ? grid[o] * (1 - a - b) + q * a + r * b : grid[o + n + 1] * (a + b - 1) + q * (1 - b) + r * (1 - a);
}
export const inIsland = (x, z, m = 3) => Math.hypot(x, z) < coast(Math.atan2(z, x)) - m;
export const inPond = (x, z, m = 1) => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) < m;
export function buildMap() {
  const R = rng(20261), props = [], obs = [], hide = [], crates = [];
  const P = (k, x, z, o = {}) => { props.push({ k, x, z, r: o.rot ?? R() * TAU, s: o.s ?? 1, v: o.v ?? (R() * 3 | 0) }); if (o.col) obs.push({ x, z, r: o.col, low: !!o.low }); };
  const free = (x, z, m) => inIsland(x, z, 6) && pathDist(x, z) > 2.6 && !inPond(x, z, 1.25) && BUILDINGS.every(b => boxDist(x, z, b) > m) && obs.every(o => Math.hypot(o.x - x, o.z - z) > o.r + m) && Math.hypot(x + 32, z - 27) > 13;
  // fixed set pieces
  P('silo', -45.5, -30, { col: 1.35 }); P('silo', -45.5, -26.6, { col: 1.35 }); P('tractor', -27, -22, { col: 1.15, rot: .6 }); P('cow', -31, -30, { col: .6, rot: 2 }); P('cow', -41, -17, { col: .6, rot: .4 }); P('cow', -44, -19.5, { col: .6, rot: 3.6 }); P('trough', -36, -17.5, { col: .8, low: 1, rot: 0 });
  [[26, -24], [27.8, -23.2], [38, -27.5], [26.8, -25.6], [-31, -20], [-29.8, -18.8], [45, -14], [22, 21], [-14, 5.5], [13.5, -9]].forEach(([x, z]) => P('hay', x, z, { col: .78 }));
  P('trough', 31, -28.6, { col: .8, low: 1, rot: 0 });
  for (let i = 0; i < 9; i++) { const a = R() * TAU, d = 2 + R() * 5; P('hen', 31 + Math.cos(a) * d, 21.5 + Math.sin(a) * d * .6, { s: 1.15 }); }
  for (let i = 0; i < 7; i++) P('sheep', -1 + (R() - .5) * 15, -47 + (R() - .5) * 8, { col: .5, low: 1 });
  for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) { const x = -42 + i * 1.95 + (R() - .5) * .3, z = 18.5 + j * 3.3 + (R() - .5) * .3; if (Math.hypot(x + 32, z - 27) > 12.5 || BUILDINGS.some(b => boxDist(x, z, b) < 1)) continue; P('coffee', x, z, { s: 1.05 + R() * .25 }); hide.push({ x, z, r: 1.05 }); }
  // fences
  const F = (x0, z0, x1, z1, gap) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2), a = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { if (gap && gap.includes(i)) continue; const t = (i + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; props.push({ k: 'fence', x, z, r: a, s: 1, v: 0 }); for (const o of [-.65, 0, .65]) obs.push({ x: x + Math.cos(a) * o, z: z - Math.sin(a) * o, r: .33, low: true }); } };
  F(-9, -39.5, 9, -39.5, [3, 4, 5]); F(9, -39.5, 9, -53.5, [3, 4]); F(-50, -12, -38, -12, [2, 3]); F(24, -39, 44, -39); F(24, 17, 24, 31, [2, 3, 4]); F(25, 33, 41, 33, [6]);
  // scattered nature
  const scat = (k, n, m, opt) => { for (let i = 0, t = 0; i < n && t < n * 60; t++) { const a = R() * TAU, d = Math.sqrt(R()) * 66, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, m)) continue; if (opt.beach && Math.hypot(x, z) < coast(a) - 13) continue; if (!opt.beach && Math.hypot(x, z) > coast(a) - 9) continue; P(k, x, z, { ...opt, s: (opt.s || 1) * (.85 + R() * .4) }); if (opt.hide) hide.push({ x, z, r: 1.15 }); i++; } };
  scat('palm', 26, 1.2, { col: .3, beach: 1, s: .95 }); scat('tree', 40, 1.9, { col: .42 }); scat('guayacan', 11, 1.9, { col: .42 }); scat('rock', 24, 1.6, { col: .95 }); scat('bush', 30, 1.2, { hide: 1 });
  // crate spots: beside places, clear of obstacles
  for (const p of PLACES) for (let i = 0, t = 0; i < 2 && t < 200; t++) { const a = R() * TAU, d = 4 + R() * p.r * .75, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (!inIsland(x, z, 6) || inPond(x, z, 1.25) || BUILDINGS.some(b => boxDist(x, z, b) < 1.2) || obs.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 1.3) || crates.some(c => Math.hypot(c.x - x, c.z - z) < 6)) continue; crates.push({ x, z }); i++; }
  return { props, obs, hide, crates };
}
