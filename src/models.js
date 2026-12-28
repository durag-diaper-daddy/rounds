import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ---------- small geometry kit ----------
const TAU = Math.PI * 2;
export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const c3 = new T.Color(), c4 = new T.Color();
const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3();
export const G = {
  ball: (r = 1, d = 18) => new T.SphereGeometry(r, d, Math.max(8, d * .7 | 0)),
  cap: (r, l, d = 14) => new T.CapsuleGeometry(r, l, 6, d),
  cyl: (a, b, h, d = 16, open = false) => new T.CylinderGeometry(a, b, h, d, 1, open),
  box: (x, y, z, r = .06, s = 3) => new RoundedBoxGeometry(x, y, z, s, Math.min(r, x / 2.01, y / 2.01, z / 2.01)),
  tor: (r, t, a = TAU, d = 24) => new T.TorusGeometry(r, t, 8, d, a),
  lathe: (pts, d = 22) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), d),
  tube: (pts, r, seg = 14, d = 7) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, d),
  cone: (r, h, d = 14) => new T.ConeGeometry(r, h, d),
  blob: (r, amp, seed, det = 3) => {
    let g = new T.IcosahedronGeometry(r, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
    const R = rng(seed), k = [0, 1, 2, 3].map(() => [R() * 3 - 1.5, R() * 3 - 1.5, R() * 3 - 1.5, R() * 6]), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i); const n = v3.clone().normalize(); let f = 0; k.forEach((a, j) => f += Math.sin((n.x * a[0] + n.y * a[1] + n.z * a[2]) * (1.6 + j) + a[3]) / (1.4 + j)); v3.multiplyScalar(1 + f * amp); p.setXYZ(i, v3.x, v3.y, v3.z); }
    g.computeVertexNormals(); return g;
  } };
// piece list -> one merged, vertex-coloured geometry. piece: [geo, color, pos, rot, scale, color2 (top)]
export function merge(list) {
  const out = [];
  for (const [g0, col, pos = [0, 0, 0], rot = [0, 0, 0], sc = 1, top] of list) {
    let g = g0.index ? g0.toNonIndexed() : g0.clone();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    if (!g.attributes.normal) g.computeVertexNormals();
    const s = Array.isArray(sc) ? sc : [sc, sc, sc];
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;
    const n = g.attributes.position.count, a = new Float32Array(n * 3); c3.set(col); if (top) c4.set(top);
    for (let i = 0; i < n; i++) { const k = top ? Math.min(1, Math.max(0, (g.attributes.position.getY(i) - y0) / (y1 - y0 || 1))) : 0; a[i * 3] = c3.r + (top ? (c4.r - c3.r) * k : 0); a[i * 3 + 1] = c3.g + (top ? (c4.g - c3.g) * k : 0); a[i * 3 + 2] = c3.b + (top ? (c4.b - c3.b) * k : 0); }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    g.applyMatrix4(m4.compose(v3.set(...pos), q4.setFromEuler(e4.set(...rot)), s3.set(...s)));
    if (s[0] * s[1] * s[2] < 0) { const p = g.attributes.position.array, q = g.attributes.normal.array; for (let i = 0; i < p.length; i += 9) for (const A of [p, q]) for (let j = 0; j < 3; j++) { const t = A[i + j]; A[i + j] = A[i + 3 + j]; A[i + 3 + j] = t; } }
    out.push(g);
  }
  const g = mergeGeometries(out); out.forEach(x => x.dispose()); return g;
}
export const bodyMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 });
export const mattMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 });
export const glowMat = c => new T.MeshBasicMaterial({ color: c });
const mesh = (list, mat = bodyMat) => { const m = new T.Mesh(Array.isArray(list) ? merge(list) : list, mat); m.castShadow = true; m.receiveShadow = false; return m; };
const at = (o, x, y, z) => (o.position.set(x, y, z), o);

// ---------- eyes ----------
const eye = (x, y, z, r, look = 0) => [
  [G.ball(r, 14), '#ffffff', [x, y, z], [0, look, 0], [1, 1.12, .6]],
  [G.ball(r * .62, 12), '#15211f', [x * .96, y, z + r * .34], [0, look, 0], [1, 1.1, .6]],
  [G.ball(r * .2, 8), '#ffffff', [x * .96 - r * .2, y + r * .3, z + r * .68]] ];
const dotEye = (x, y, z, r) => [[G.ball(r, 12), '#17211f', [x, y, z], [0, 0, 0], [.85, 1.15, .6]], [G.ball(r * .32, 8), '#ffffff', [x - r * .25, y + r * .4, z + r * .5]]];

// ---------- the vet ----------
export const LOOKS = {
  scrub: [['Surgical green', '#16806c'], ['Sky', '#3c8fc7'], ['Berry', '#a83e6c'], ['Lilac', '#7f6bc4'], ['Coral', '#e0634c'], ['Ink', '#27434c']],
  skin: ['#f6d2b5', '#e8b48e', '#cf9268', '#a86c45', '#744629'],
  hair: [['Dark brown', '#33211a'], ['Black', '#17161b'], ['Chestnut', '#6e3f23'], ['Honey', '#b9854a'], ['Red', '#9c3f25'], ['Rose', '#c9688c']] };
export function makeVet({ scrub = '#16806c', skin = '#e8b48e', hair = '#33211a' } = {}) {
  const g = new T.Group(), dk = '#' + new T.Color(scrub).multiplyScalar(.72).getHexString();
  const torso = mesh([
    [G.lathe([[0, 0], [.2, 0], [.245, .04], [.235, .2], [.215, .34], [.25, .5], [.235, .6], [.12, .67], [0, .68]]), scrub, [0, .58, 0], [0, 0, 0], [1, 1, .78]],
    [G.cyl(.255, .25, .05), dk, [0, .66, 0], [0, 0, 0], [1, 1, .79]],
    [G.cyl(.075, .085, .14), skin, [0, 1.28, 0]],
    [G.box(.13, .1, .02, .015), dk, [.1, 1.02, .19], [0, .2, 0]],
    [G.box(.09, .06, .02, .01), '#ffffff', [-.11, 1.06, .185], [0, -.2, 0]],
    [G.tor(.135, .016, Math.PI * 1.15), '#26343a', [0, 1.2, .03], [Math.PI / 2 - .35, 0, Math.PI * -.07 + Math.PI], [1, 1.05, 1]],
    [G.tube([[-.13, 1.2, .13], [-.115, 1.1, .205], [-.06, .97, .215]], .014, 10, 6), '#26343a'],
    [G.tube([[.13, 1.2, .13], [.11, 1.1, .205], [.07, .95, .215]], .014, 10, 6), '#26343a'],
    [G.cyl(.04, .04, .02), '#dfe7e8', [.07, .93, .215], [Math.PI / 2, 0, 0]],
    [G.box(.34, .4, .17, .07), '#f2f6f4', [0, .98, -.24]], [G.box(.24, .18, .06, .04), '#e2ebe8', [0, .9, -.33]],
    [G.box(.035, .11, .02, .008), '#17907a', [0, 1.06, -.335]], [G.box(.11, .035, .02, .008), '#17907a', [0, 1.06, -.335]],
  ]);
  const hd = [
    [G.ball(.3, 28), skin, [0, 0, 0], [0, 0, 0], [1, 1.02, .95]],
    [G.ball(.055, 10), skin, [.295, -.02, 0]], [G.ball(.055, 10), skin, [-.295, -.02, 0]], [G.ball(.03, 10), skin, [0, -.045, .29]],
    ...dotEye(.105, .01, .262, .043), ...dotEye(-.105, .01, .262, .043),
    [G.cap(.011, .055, 6), hair, [.108, .095, .272], [0, .3, Math.PI / 2 - .12]], [G.cap(.011, .055, 6), hair, [-.108, .095, .272], [0, -.3, Math.PI / 2 + .12]],
    [G.tor(.045, .009, Math.PI, 12), '#a34a44', [0, -.108, .262], [.15, 0, Math.PI]],
    [G.ball(.04, 10), '#ef9c8c', [.175, -.075, .222], [0, .6, 0], [1, .65, .3]], [G.ball(.04, 10), '#ef9c8c', [-.175, -.075, .222], [0, -.6, 0], [1, .65, .3]],
    [new T.SphereGeometry(.325, 28, 18, 0, TAU, 0, Math.PI * .56), hair, [0, .02, -.025], [-.42, 0, 0], [1.02, 1.03, 1]],
    [G.ball(.15, 16), hair, [-.13, .2, .185], [.2, .1, .5], [1.05, .62, .55]], [G.ball(.14, 16), hair, [.11, .215, .185], [.2, -.1, -.35], [1.1, .52, .55]],
    [G.ball(.09, 12), hair, [.27, .02, .08], [0, 0, .1], [.45, 1.5, .8]], [G.ball(.09, 12), hair, [-.27, .02, .08], [0, 0, -.1], [.45, 1.5, .8]],
    [G.tor(.055, .022, TAU, 14), '#f4c33f', [0, .13, -.315], [.35, 0, 0]] ];
  const head = at(mesh(hd), 0, 1.6, 0); head.scale.setScalar(1.16);
  const pony = at(mesh([[G.ball(.12, 14), hair, [0, -.06, -.07], [.5, 0, 0], [.9, 1.15, .9]], [G.ball(.115, 14), hair, [0, -.2, -.13], [.25, 0, 0], [.92, 1.3, .85]], [G.ball(.085, 12), hair, [0, -.36, -.145], [0, 0, 0], [.85, 1.35, .8]], [G.cone(.06, .16, 10), hair, [0, -.5, -.13], [Math.PI - .15, 0, 0]]]), 0, .13, -.33);
  head.add(pony);
  const leg = s => { const l = mesh([[G.cap(.092, .3), dk, [0, -.2, 0]], [G.cyl(.095, .1, .1), dk, [0, -.38, 0]], [G.box(.16, .13, .28, .06), '#f5f8f7', [0, -.51, .045]], [G.box(.17, .045, .29, .02), '#f4a33b', [0, -.565, .045]]]); return at(l, .11 * s, .62, 0); };
  const L = leg(-1), R = leg(1);
  const arms = new T.Group(); at(arms, 0, 1.12, 0);
  arms.add(mesh([
    [G.cap(.072, .13), scrub, [.255, -.05, .02], [-.35, 0, .28]], [G.cap(.055, .2), skin, [.245, -.15, .19], [1.25, .3, 0]], [G.ball(.066, 12), '#7fd0e4', [.195, -.13, .34]],
    [G.cap(.072, .13), scrub, [-.255, -.05, .02], [-.35, 0, -.28]], [G.cap(.055, .24), skin, [-.19, -.15, .22], [1.25, -.55, 0]], [G.ball(.066, 12), '#7fd0e4', [-.03, -.12, .46]] ]));
  const gun = new T.Group(); at(gun, .13, -.09, .36); arms.add(gun);
  g.add(torso, head, L, R, arms); g.userData = { torso, head, pony, L, R, arms, gun, t: 0 };
  return g;
}
export function animVet(g, dt, speed, recoil = 0, air = false) {
  const u = g.userData; u.t += dt * (2 + speed * 1.75); const w = Math.min(1, speed / 3), s = Math.sin(u.t);
  if (air) { u.L.rotation.x = .5; u.R.rotation.x = .25; u.arms.rotation.x = -1.9; u.head.rotation.x = .2; return; }
  u.L.rotation.x = s * .85 * w; u.R.rotation.x = -s * .85 * w;
  const b = Math.abs(Math.cos(u.t)) * .05 * w + Math.sin(u.t * .9) * .008 * (1 - w);
  u.torso.position.y = b; u.head.position.y = 1.62 + b * 1.15; u.arms.position.y = 1.12 + b;
  u.torso.rotation.x = .1 * w; u.arms.rotation.x = -recoil * .28; u.arms.position.z = -recoil * .07; u.head.rotation.x = .04 * w;
  u.pony.rotation.x = -.15 * w + Math.sin(u.t * 2) * .13 * w; u.pony.rotation.z = Math.sin(u.t) * .2 * w;
}
// ---------- applicators ----------
const GUNS = {
  pistol: c => [[G.box(.075, .12, .3, .03), '#f3f7f6', [0, .03, .06]], [G.cyl(.026, .026, .2, 12), '#5a6b70', [0, .05, .28], [Math.PI / 2, 0, 0]], [G.box(.06, .16, .08, .025), '#34474c', [0, -.08, -.02], [.25, 0, 0]], [G.cap(.032, .1), c, [0, .11, .04], [Math.PI / 2, 0, 0]]],
  smg: c => [[G.box(.09, .15, .4, .04), '#f3f7f6', [0, .03, .1]], [G.cyl(.034, .034, .2, 12), '#5a6b70', [0, .05, .38], [Math.PI / 2, 0, 0]], [G.box(.06, .15, .08, .025), '#34474c', [0, -.09, -.02], [.25, 0, 0]], [G.cyl(.05, .05, .2, 14), c, [0, -.1, .17], [.2, 0, 0]], [G.box(.05, .03, .26, .012), c, [0, .12, .1]]],
  sprayer: c => [[G.box(.11, .14, .38, .05), '#f3f7f6', [0, .03, .08]], [G.cyl(.075, .035, .15, 18), '#5a6b70', [0, .04, .36], [Math.PI / 2, 0, 0]], [G.cap(.075, .16), c, [0, .16, .04], [Math.PI / 2, 0, 0]], [G.box(.06, .16, .08, .025), '#34474c', [0, -.09, -.04], [.25, 0, 0]]],
  rifle: c => [[G.box(.085, .13, .5, .04), '#f3f7f6', [0, .03, .1]], [G.cyl(.025, .028, .4, 12), '#5a6b70', [0, .05, .52], [Math.PI / 2, 0, 0]], [G.box(.065, .11, .2, .03), '#34474c', [0, .01, -.24]], [G.box(.055, .17, .09, .02), c, [0, -.1, .15], [-.15, 0, 0]], [G.box(.06, .15, .07, .02), '#34474c', [0, -.09, -.04], [.25, 0, 0]], [G.box(.03, .04, .2, .01), c, [0, .12, .12]]],
  sniper: c => [[G.box(.08, .12, .5, .035), '#f3f7f6', [0, .03, .06]], [G.cyl(.02, .025, .66, 12), '#5a6b70', [0, .05, .62], [Math.PI / 2, 0, 0]], [G.cyl(.04, .04, .24, 14), '#26343a', [0, .16, .08], [Math.PI / 2, 0, 0]], [G.cyl(.045, .045, .02, 14), c, [0, .16, .2], [Math.PI / 2, 0, 0]], [G.box(.065, .13, .24, .03), c, [0, 0, -.28]], [G.box(.06, .15, .07, .02), '#34474c', [0, -.09, -.04], [.25, 0, 0]]] };
export const TIER = ['#4aa3df', '#8a63d2', '#f0a21c'];
export const makeGun = (k, tier = 0) => mesh(GUNS[k](TIER[tier]));

// ---------- pathogens ----------
export const PCOL = { virus: ['#e0563f', '#d23f7d', '#8e4fc9', '#e58a1f'], bacteria: ['#3fa66b', '#2d9aa8', '#7ea832', '#4a78c9'], fungus: ['#b0713c', '#8c6bb8', '#c9a13b'], worm: ['#d9828c', '#c96f4a', '#b7a07a'], tick: ['#6d3b2e', '#8a5a2b', '#4c4038'], protozoa: ['#5ba7a0', '#6a8fd6', '#9a78c4'] };
const shade = (c, k) => '#' + new T.Color(c).lerp(new T.Color(k < 0 ? '#000000' : '#ffffff'), Math.abs(k)).getHexString();
const brow = (x, y, z, r, a) => [G.cap(r * .16, r * .95, 6), '#17211f', [x, y, z], [0, 0, Math.PI / 2 - a]];
export function makePathogen(type, ci = 0) {
  const c = PCOL[type][ci % PCOL[type].length], d = shade(c, -.28), l = shade(c, .16), g = new T.Group(), u = g.userData = { type, t: Math.random() * 9, parts: [] };
  if (type === 'virus') {
    const list = [[G.ball(.5, 26), c, [0, 0, 0], [0, 0, 0], 1, l]], n = 26;
    for (let i = 0; i < n; i++) { const y = 1 - (i + .5) * 2 / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, v = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); if (v.z > .72 && Math.abs(v.y) < .5) continue; e4.setFromQuaternion(q4.setFromUnitVectors(new T.Vector3(0, 1, 0), v)); const R = [e4.x, e4.y, e4.z]; list.push([G.cyl(.032, .05, .2, 8), d, v.clone().multiplyScalar(.56).toArray(), R], [G.ball(.085, 10), l, v.clone().multiplyScalar(.69).toArray()]); }
    const b = at(mesh(list), 0, .95, 0); b.add(mesh([...eye(.17, .06, .42, .13), ...eye(-.17, .06, .42, .13), brow(.18, .23, .47, .13, -.35), brow(-.18, .23, .47, .13, .35), [G.tor(.09, .022, Math.PI, 12), '#3a1512', [0, -.2, .45], [.3, 0, 0]]]));
    g.add(b); u.body = b;
  } else if (type === 'bacteria') {
    const list = [[G.cap(.38, .55, 24), c, [0, 0, -.08], [Math.PI / 2, 0, 0], 1, l], [G.tor(.385, .02), d, [0, 0, -.25]], [G.tor(.385, .02), d, [0, 0, .1]]], R = rng(7);
    for (let i = 0; i < 34; i++) { const a = R() * TAU, z = R() * .9 - .5; list.push([G.cyl(.008, .014, .16, 5), l, [Math.cos(a) * .44, Math.sin(a) * .44, z], [0, 0, a - Math.PI / 2]]); }
    const b = at(mesh(list), 0, .62, 0); b.add(mesh([...eye(.15, .1, .5, .12), ...eye(-.15, .1, .5, .12), brow(.16, .26, .5, .12, -.35), brow(-.16, .26, .5, .12, .35), [G.box(.17, .035, .03, .012), '#173022', [0, -.11, .635]]]));
    for (let i = 0; i < 3; i++) { const f = at(mesh([[G.tube([[0, 0, 0], [.1, .05, -.25], [-.1, 0, -.5], [.08, -.04, -.75], [0, 0, -1]], .022, 20, 6), d]]), (i - 1) * .14, .02, -.62); b.add(f); u.parts.push(f); }
    g.add(b); u.body = b;
  } else if (type === 'fungus') {
    const b = at(mesh([[G.lathe([[0, 0], [.27, 0], [.29, .1], [.21, .35], [.19, .6], [0, .62]]), '#f0e4cf'], [G.lathe([[0, .1], [.3, .06], [.56, 0], [.6, .07], [.5, .28], [.28, .42], [0, .47]], 28), c, [0, .52, 0], [0, 0, 0], 1, l],
      ...[[.3, .33, .25], [-.28, .36, .2], [0, .45, -.1], [.2, .38, -.3], [-.35, .28, -.2], [.02, .36, .36]].map(([x, y, z], i) => [G.ball(.07 + (i % 3) * .02, 12), '#fff3dd', [x, .52 + y, z], [0, 0, 0], [1, .55, 1]])]), 0, 0, 0);
    b.add(mesh([...eye(.09, .34, .19, .085), ...eye(-.09, .34, .19, .085), brow(.1, .45, .22, .085, -.3), brow(-.1, .45, .22, .085, .3), [G.tor(.05, .014, Math.PI, 10), '#4a2c18', [0, .19, .235]]]));
    g.add(b); u.body = b;
  } else if (type === 'worm') {
    for (let i = 0; i < 7; i++) { const r = .3 - i * .03, s = at(mesh(i ? [[G.ball(r, 18), i % 2 ? c : d, [0, 0, 0], [0, 0, 0], [1, 1, .9], l]] : [[G.ball(.36, 22), c, [0, 0, 0], [0, 0, 0], 1, l], ...eye(.15, .12, .27, .11), ...eye(-.15, .12, .27, .11), brow(.16, .27, .28, .11, -.35), brow(-.16, .27, .28, .11, .35), [G.tor(.1, .03, TAU, 14), '#5c2230', [0, -.1, .32]], ...[0, 1, 2, 3, 4, 5].map(k => [G.cone(.018, .06, 6), '#fff8ec', [Math.cos(k * TAU / 6) * .07, -.1 + Math.sin(k * TAU / 6) * .07, .34], [0, 0, k * TAU / 6 + Math.PI / 2]])]), 0, i ? r : .55, -i * .34); g.add(s); u.parts.push(s); }
    u.body = u.parts[0];
  } else if (type === 'tick') {
    const b = at(mesh([[G.ball(.5, 26), c, [0, 0, -.12], [0, 0, 0], [.95, .55, 1.15], l], [G.ball(.34, 20), d, [0, .1, .16], [-.12, 0, 0], [1, .55, .8]], [G.ball(.15, 14), d, [0, -.02, .52], [0, 0, 0], [1, .8, 1]], [G.cone(.05, .18, 8), '#2a1812', [.05, -.05, .68], [Math.PI / 2, 0, 0]], [G.cone(.05, .18, 8), '#2a1812', [-.05, -.05, .68], [Math.PI / 2, 0, 0]], ...eye(.14, .17, .46, .085), ...eye(-.14, .17, .46, .085), brow(.15, .28, .48, .085, -.35), brow(-.15, .28, .48, .085, .35)]), 0, .52, 0);
    for (const s of [0, 1]) { const L = []; for (let i = 0; i < 4; i++) for (const k of [-1, 1]) if ((i + (k > 0)) % 2 === s) { const z = .32 - i * .22, zz = z + (1.5 - i) * .14; L.push([G.tube([[k * .35, 0, z], [k * .68, .2, zz], [k * .92, -.18, zz], [k * 1, -.5, zz + .04]], .042, 12, 7), d]); } const m = mesh(L); b.add(m); u.parts.push(m); }
    g.add(b); u.body = b;
  } else {
    const b = at(mesh([[G.lathe([[0, -.62], [.05, -.56], [.2, -.3], [.38, .02], [.42, .25], [.32, .47], [.14, .57], [0, .58]], 28), c, [0, 0, 0], [0, 0, 0], [1, 1, .7], l], [G.ball(.16, 14), l, [0, -.1, .2], [0, 0, 0], [1, 1.2, .4]], ...eye(.16, .2, .24, .14), ...eye(-.16, .2, .24, .14), brow(.17, .38, .25, .14, -.3), brow(-.17, .38, .25, .14, .3), [G.tor(.06, .016, Math.PI, 10), '#22343a', [0, -.05, .28]]]), 0, .95, 0);
    for (const k of [-1, 1]) for (const j of [0, 1]) { const f = at(mesh([[G.tube([[0, 0, 0], [k * .15, -.2, -.08], [k * .02, -.45, -.1], [k * .2, -.7, -.16]], .02, 14, 6), d]]), k * (.16 + j * .2), -.25 + j * .28, 0); b.add(f); u.parts.push(f); }
    g.add(b); u.body = b;
  }
  return g;
}
export function animPathogen(g, dt, speed, hit = 0) {
  const u = g.userData; u.t += dt * (1.4 + speed * .8); const t = u.t, b = u.body;
  if (u.type === 'virus') { b.position.y = .95 + Math.sin(t * 2.2) * .1; b.rotation.z = Math.sin(t * 1.5) * .12; }
  else if (u.type === 'bacteria') { b.position.y = .62 + Math.abs(Math.sin(t * 3)) * .06; u.parts.forEach((f, i) => { f.rotation.z = t * 6 + i * 2; f.rotation.y = Math.sin(t * 5 + i) * .3; }); }
  else if (u.type === 'fungus') { const s = Math.sin(t * 3) * .05; b.scale.set(1 - s, 1 + s, 1 - s); b.rotation.z = Math.sin(t * 2) * .07; }
  else if (u.type === 'worm') u.parts.forEach((s, i) => { s.position.x = Math.sin(t * 3.2 - i * .75) * .16 * Math.min(1, i * .5 + .2); s.position.y = (i ? .3 - i * .03 : .55) + Math.max(0, Math.sin(t * 3.2 - i * .75)) * .07; });
  else if (u.type === 'tick') { b.position.y = .52 + Math.sin(t * 8) * .02; u.parts[0].rotation.y = Math.sin(t * 7) * .16; u.parts[1].rotation.y = -Math.sin(t * 7) * .16; }
  else { b.position.y = .98 + Math.sin(t * 2) * .13; b.rotation.z = Math.sin(t * 2.4) * .2; u.parts.forEach((f, i) => f.rotation.z = Math.sin(t * 6 + i * 1.4) * .35); }
  const k = 1 + hit * .16; g.scale.setScalar((u.size || 1) * k);
}
// ---------- companions ----------
const QUAD = {
  canela: { body: '#c98444', belly: '#f0d3a8', legs: '#c98444', len: .5, r: .19, h: .42, leg: .3, neck: .2, head: .19, muz: '#f0d3a8', ear: 'flop', tail: 'curl', band: '#e24b3f' },
  luna: { body: '#474c59', belly: '#f2f2f0', legs: '#474c59', len: .4, r: .14, h: .34, leg: .25, neck: .13, head: .165, muz: '#f2f2f0', ear: 'point', tail: 'long', band: '#f4c33f' },
  chiqui: { body: '#8f5f38', belly: '#a97a4d', legs: '#6e4627', len: .56, r: .27, h: .42, leg: .2, neck: .2, head: .2, muz: '#75492a', ear: 'nub', tail: '', band: '#2aa18a' } };
function quad(k) {
  const p = QUAD[k], g = new T.Group(), dk = shade(p.body, -.2);
  const b = [[G.cap(p.r, p.len, 20), p.body, [0, p.h, 0], [Math.PI / 2, 0, 0]], [G.ball(p.r * .92, 16), p.belly, [0, p.h - p.r * .16, p.len * .18], [0, 0, 0], [.9, .92, 1.45]], [G.cap(p.r * .62, p.neck, 14), p.body, [0, p.h + p.r * .7, p.len * .62], [.65, 0, 0]], [G.tor(p.r * .68, .022, TAU, 18), p.band, [0, p.h + p.r * .95, p.len * .7], [Math.PI / 2 + .6, 0, 0]]];
  const body = mesh(b);
  const h = p.head, hl = [[G.ball(h, 20), p.body, [0, 0, 0], [0, 0, 0], [1, .95, 1]]];
  if (k === 'chiqui') hl.push([G.box(h * 1.5, h * 1.25, h * 2, h * .5), p.body, [0, -.02, h * .7]], [G.ball(.03, 8), '#2b1a10', [.05, .03, h * 1.68]], [G.ball(.03, 8), '#2b1a10', [-.05, .03, h * 1.68]], ...dotEye(.14, .1, h * .75, .032), ...dotEye(-.14, .1, h * .75, .032), [G.ball(.055, 10), p.muz, [.13, .17, -.05]], [G.ball(.055, 10), p.muz, [-.13, .17, -.05]], [G.ball(.075, 12), '#f59b31', [0, .235, .06]], [G.ball(.03, 8), '#4d8b3a', [0, .31, .06], [0, 0, 0], [1, .5, 1]]);
  else {
    const cat = k === 'luna';
    hl.push([G.ball(h * (cat ? .48 : .56), 14), p.muz, [0, -h * .28, h * (cat ? .75 : .95)], [0, 0, 0], [1, .75, cat ? .7 : 1.15]], [G.ball(h * (cat ? .13 : .22), 10), cat ? '#e88f98' : '#20160f', [0, -h * .12, h * (cat ? 1.08 : 1.52)]]);
    if (cat) hl.push(...[-1, 1].flatMap(s => [[G.ball(.042, 12), '#c8e25a', [s * .068, .03, h * .84], [0, 0, 0], [1, 1.1, .5]], [G.ball(.026, 10), '#14181c', [s * .068, .03, h * .96], [0, 0, 0], [.55, 1.2, .5]], [G.cone(.06, .13, 4), p.body, [s * .095, .165, 0], [0, .78, -s * .22]], [G.cone(.034, .08, 4), '#e8a7a7', [s * .092, .155, .028], [0, .78, -s * .22]]]));
    else hl.push(...dotEye(.078, .045, h * .84, .034), ...dotEye(-.078, .045, h * .84, .034), ...[-1, 1].map(s => [G.ball(.085, 14), dk, [s * .175, .05, -.01], [.1, 0, s * .35], [.45, 1.35, .85]]), [G.ball(.05, 10), '#f0d3a8', [0, .13, h * .7], [0, 0, 0], [.7, 1.3, .4]], [G.ball(.03, 8), '#e2747f', [0, -h * .62, h * 1.2], [.4, 0, 0], [1, .4, 1.4]]);
  }
  const head = at(mesh(hl), 0, p.h + p.r * .7 + p.neck * .95 + (k === 'chiqui' ? .08 : .1), p.len * .62 + p.neck * .75);
  const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => at(mesh([[G.cap(p.r * .3, p.leg * .72, 10), p.legs, [0, -p.leg * .5, 0]], [G.ball(p.r * .36, 10), k === 'luna' ? '#f2f2f0' : dk, [0, -p.leg * .98, .02], [0, 0, 0], [1, .65, 1.25]]]), x * p.r * .55, p.h - .08, z * p.len * .5));
  g.add(body, head, ...legs); g.userData = { kind: k, head, legs, body, t: Math.random() * 5 };
  if (p.tail) { const tl = at(mesh([[G.tube(p.tail === 'curl' ? [[0, 0, 0], [0, .16, -.1], [0, .3, -.04], [.02, .32, .1]] : [[0, 0, 0], [0, .08, -.2], [0, .26, -.3], [0, .42, -.24]], p.tail === 'curl' ? .045 : .03, 16, 9), p.body], [G.ball(p.tail === 'curl' ? .05 : .032, 10), p.belly, p.tail === 'curl' ? [.02, .32, .1] : [0, .42, -.24]]]), 0, p.h + .06, -p.len * .5 - p.r * .75); g.add(tl); g.userData.tail = tl; }
  return g;
}
function macaw() {
  const g = new T.Group(), b = mesh([[G.lathe([[0, -.34], [.09, -.26], [.16, -.05], [.165, .1], [.1, .24], [0, .28]]), '#d8352e', [0, 0, 0], [1.05, 0, 0]], [G.ball(.13, 18), '#d8352e', [0, .13, .27]], [G.ball(.085, 14), '#fbf6ec', [0, .1, .33], [0, 0, 0], [1.25, .9, .8]], [G.cone(.06, .17, 10), '#efe3c8', [0, .085, .43], [2.25, 0, 0]], [G.cone(.045, .1, 8), '#1f1c1a', [0, .035, .39], [2.6, 0, 0]], ...dotEye(.1, .15, .33, .022), ...dotEye(-.1, .15, .33, .022), [G.box(.09, .02, .62, .01), '#d8352e', [0, -.14, -.52], [.18, 0, 0]], [G.box(.05, .02, .74, .01), '#2f6fd0', [.04, -.15, -.55], [.18, .04, 0]], [G.box(.05, .02, .7, .01), '#2f6fd0', [-.04, -.15, -.55], [.18, -.04, 0]]]);
  const w = s => at(mesh([[G.ball(.17, 14), '#d8352e', [s * .13, 0, 0], [0, 0, 0], [1.1, .16, .75]], [G.ball(.17, 14), '#f5c230', [s * .3, 0, -.04], [0, s * .2, 0], [1.05, .13, .8]], [G.ball(.19, 14), '#2f6fd0', [s * .5, 0, -.1], [0, s * .4, 0], [1.25, .11, .7]]]), s * .1, .06, .04);
  const A = w(1), B = w(-1); const inner = new T.Group(); inner.add(b, A, B); inner.position.y = 1.9; g.add(inner); g.userData = { kind: 'guaca', inner, A, B, t: 0 }; return g;
}
export const makePet = k => k === 'guaca' ? macaw() : quad(k);
export function animPet(g, dt, speed) {
  const u = g.userData; u.t += dt * (u.kind === 'guaca' ? 9 : 2.5 + speed * 2.6); const w = Math.min(1, speed / 2.5), s = Math.sin(u.t);
  if (u.kind === 'guaca') { u.A.rotation.z = s * .7 + .1; u.B.rotation.z = -s * .7 - .1; u.inner.position.y = 1.9 + Math.sin(u.t * .33) * .08 - s * .04; return; }
  u.legs[0].rotation.x = u.legs[3].rotation.x = s * .75 * w; u.legs[1].rotation.x = u.legs[2].rotation.x = -s * .75 * w;
  const b = Math.abs(s) * .04 * w; u.body.position.y = b; u.head.rotation.x = Math.sin(u.t * .5) * .06; u.head.rotation.z = Math.sin(u.t * .31) * .07 * (1 - w);
  if (u.tail) u.tail.rotation.z = Math.sin(u.t * (u.kind === 'canela' ? 3 : .8)) * (u.kind === 'canela' ? .5 : .28);
}

// ---------- scenery ----------
export const SCN = {
  tree: seed => { const R = rng(seed), gA = ['#3f8f4a', '#4a9a45', '#358a57'][seed % 3], gB = ['#8cc95a', '#9bd061', '#74c06a'][seed % 3]; const L = [[G.tube([[0, -.2, 0], [.05, .8, .04], [-.05, 1.6, 0], [.1, 2.3, .05]], .17, 10, 9), '#7a5638', [0, 0, 0], [0, 0, 0], 1, '#94704a'], [G.tube([[0, 1.3, 0], [.4, 1.8, .1], [.7, 2.2, .1]], .08, 6, 7), '#7a5638'], [G.tube([[0, 1.5, 0], [-.35, 1.9, -.1], [-.6, 2.3, -.2]], .07, 6, 7), '#7a5638']]; [[0, 3, 0, 1.15], [.85, 2.55, .25, .8], [-.8, 2.6, -.25, .85], [.1, 2.45, .85, .75], [-.1, 2.55, -.85, .78], [.35, 3.6, -.2, .7], [-.55, 3.2, .5, .62], [.6, 3.1, -.75, .6]].forEach(([x, y, z, r], i) => L.push([G.blob(r * (.9 + R() * .2), .16, seed * 7 + i, 3), gA, [x, y, z], [0, R() * 6, 0], [1, .82, 1], gB])); return L; },
  guayacan: seed => { const L = SCN.tree(seed); for (let i = 3; i < L.length; i++) { L[i][1] = '#d99a10'; L[i][5] = '#ffe05a'; } return L; },
  palm: seed => { const L = [[G.tube([[0, -.2, 0], [.15, 1.2, 0], [.35, 2.6, .05], [.7, 4, .1]], .13, 14, 9), '#8a7355', [0, 0, 0], [0, 0, 0], 1, '#b19a76']]; for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + seed, fr = new T.PlaneGeometry(.55, 2.1, 4, 8), p = fr.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = (p.getY(j) + 1.05) / 2.1, w = Math.sin(Math.min(1, y * 1.05 + .06) * Math.PI) ** .6; p.setXYZ(j, x * w, .28 * Math.sin(y * 2.2) - y * y * 1.15 - Math.abs(x) * .55 * w, y * 2); } fr.computeVertexNormals(); const back = fr.clone(); const ix = back.index.array; for (let j = 0; j < ix.length; j += 3) { const t = ix[j]; ix[j] = ix[j + 1]; ix[j + 1] = t; } back.computeVertexNormals(); for (const f of [fr, back]) L.push([f, '#3d9150', [.7, 4, .1], [0, a, 0], [1, 1, 1 + (i % 2) * .12], '#8fce5d']); } for (let i = 0; i < 4; i++) L.push([G.ball(.12, 10), '#7a5230', [.7 + Math.cos(i * 1.6) * .16, 3.86, .1 + Math.sin(i * 1.6) * .16]]); return L; },
  coffee: seed => { const R = rng(seed), L = []; for (let i = 0; i < 4; i++) L.push([G.blob(.36 - i * .05, .14, seed + i, 2), '#1f6b3c', [(R() - .5) * .3, .32 + i * .24, (R() - .5) * .3], [0, 0, 0], [1.15, .8, 1.15], '#4fa35a']); for (let i = 0; i < 14; i++) { const a = R() * TAU, y = .25 + R() * .75, r = .4 - y * .16; L.push([G.ball(.045, 7), '#d93a2b', [Math.cos(a) * r, y, Math.sin(a) * r]]); } return L; },
  bush: seed => { const L = []; for (let i = 0; i < 3; i++) L.push([G.blob(.5 - i * .08, .13, seed + i * 3, 2), '#3b8a48', [Math.cos(i * 2.1) * .32, .34, Math.sin(i * 2.1) * .32], [0, 0, 0], [1, .8, 1], '#93cf62']); return L; },
  rock: seed => [[G.blob(.7, .2, seed, 3), '#8d918b', [0, .28, 0], [0, seed, 0], [1.15, .75, .95], '#c9cbc2'], [G.blob(.35, .2, seed + 4, 2), '#8d918b', [.75, .14, .3], [0, 0, 0], [1, .7, 1], '#c0c3ba']],
  hay: () => [[G.cyl(.72, .72, 1.05, 26), '#dcb352', [0, .72, 0], [0, 0, Math.PI / 2]], ...[.2, .38, .56].flatMap(r => [1, -1].map(s => [G.tor(r, .018, TAU, 22), '#b98a30', [s * .53, .72, 0], [0, Math.PI / 2, 0]])), [G.tor(.727, .02, TAU, 26), '#c5973c', [.25, .72, 0], [0, Math.PI / 2, 0]], [G.tor(.727, .02, TAU, 26), '#c5973c', [-.25, .72, 0], [0, Math.PI / 2, 0]]],
  fence: () => [[G.cyl(.065, .075, 1, 9), '#f4f0e4', [-1, .45, 0], [0, 0, 0], 1], [G.ball(.08, 9), '#f4f0e4', [-1, .96, 0]], ...[.35, .7].map(y => [G.cap(.04, 1.95, 7), '#f4f0e4', [0, y, 0], [0, 0, Math.PI / 2]])],
  trough: () => [[G.lathe([[0, .06], [.42, .06], [.5, .5], [.55, .5], [.5, 0], [0, 0]], 26), '#93a3a6', [0, 0, 0], [0, 0, 0], [1.9, 1, .9]], [G.cyl(.47, .47, .03, 26), '#6cc4d8', [0, .4, 0], [0, 0, 0], [1.9, 1, .9]]],
  silo: () => [[G.cyl(1.25, 1.25, 5, 30), '#dfe6e6', [0, 2.5, 0], [0, 0, 0], 1, '#f6faf9'], [G.ball(1.25, 28), '#c4d0d1', [0, 5, 0], [0, 0, 0], [1, .55, 1]], ...[.6, 1.7, 2.8, 3.9].map(y => [G.tor(1.26, .045, TAU, 32), '#aebdbf', [0, y, 0], [Math.PI / 2, 0, 0]]), [G.box(.5, 1, .1, .05), '#2a7d6b', [0, .55, 1.24]]],
  tractor: () => [[G.box(.95, .75, 1.7, .16), '#d9392b', [0, 1, .6]], [G.box(1.05, .16, 1.1, .06), '#d9392b', [0, .95, -.65]], [G.box(1.15, .1, 1.05, .05), '#f5f1e6', [0, 2.2, -.55]], ...[[.5, -.1], [-.5, -.1], [.5, -1], [-.5, -1]].map(([x, z]) => [G.cyl(.035, .035, 1.15, 8), '#3a4a4d', [x, 1.6, z]]), [G.box(.5, .5, .4, .1), '#2c3a3d', [0, 1.2, -.75]], [G.cyl(.05, .05, .8, 9), '#3a4a4d', [.3, 1.6, .95]], ...[1, -1].flatMap(s => [[G.tor(.52, .2, TAU, 24), '#2b3032', [s * .68, .66, -.65], [0, Math.PI / 2, 0]], [G.cyl(.38, .38, .22, 18), '#f3c33c', [s * .68, .66, -.65], [0, 0, Math.PI / 2]], [G.tor(.28, .13, TAU, 20), '#2b3032', [s * .6, .4, 1.05], [0, Math.PI / 2, 0]], [G.cyl(.2, .2, .18, 14), '#f3c33c', [s * .6, .4, 1.05], [0, 0, Math.PI / 2]], [G.ball(.1, 10), '#fff4c4', [s * .3, 1.1, 1.45]]])],
  cow: () => [[G.cap(.42, .85, 18), '#faf7f0', [0, 1.02, 0], [Math.PI / 2, 0, 0]], [G.ball(.32, 14), '#2d2a2a', [.2, 1.18, .2], [0, 0, 0], [.75, .7, 1]], [G.ball(.3, 14), '#2d2a2a', [-.22, 1.1, -.35], [0, 0, 0], [.72, .8, .9]], [G.cap(.2, .3, 12), '#faf7f0', [0, 1.28, .85], [.8, 0, 0]], [G.ball(.24, 16), '#2d2a2a', [0, 1.48, 1.1], [0, 0, 0], [.9, 1, 1.1]], [G.ball(.17, 14), '#eab4a6', [0, 1.36, 1.32], [0, 0, 0], [1, .8, .8]], ...dotEye(.13, 1.55, 1.28, .035), ...dotEye(-.13, 1.55, 1.28, .035), ...[1, -1].flatMap(s => [[G.ball(.1, 10), '#2d2a2a', [s * .3, 1.53, 1.02], [0, 0, s * -.3], [1.4, .55, .7]], [G.cone(.035, .15, 8), '#efe6d2', [s * .13, 1.73, 1.04], [0, 0, -s * .3]], ...[.5, -.5].flatMap(z => [[G.cap(.09, .5, 9), '#faf7f0', [s * .24, .48, z]], [G.cyl(.09, .1, .12, 9), '#3b322c', [s * .24, .08, z]]])]), [G.ball(.16, 12), '#eab4a6', [0, .68, -.25]], [G.tube([[0, 1.2, -.85], [0, 1, -1], [.04, .6, -1]], .025, 8, 6), '#faf7f0']],
  hen: () => [[G.ball(.2, 14), '#fbf3e2', [0, .26, 0], [.2, 0, 0], [.85, .85, 1.15]], [G.cone(.14, .24, 10), '#fbf3e2', [0, .38, -.2], [-.9, 0, 0]], [G.ball(.1, 12), '#fbf3e2', [0, .47, .15]], [G.cone(.03, .08, 7), '#f0a52c', [0, .46, .27], [Math.PI / 2, 0, 0]], [G.ball(.04, 8), '#d93a2b', [0, .57, .14], [0, 0, 0], [.4, 1, 1.4]], ...dotEye(.06, .49, .22, .014), ...dotEye(-.06, .49, .22, .014), [G.cyl(.012, .012, .14, 5), '#f0a52c', [.06, .06, 0]], [G.cyl(.012, .012, .14, 5), '#f0a52c', [-.06, .06, 0]]],
  sheep: () => { const L = [], R = rng(3); for (let i = 0; i < 16; i++) { const a = R() * TAU, z = R() * .8 - .4; L.push([G.ball(.22, 10), '#f7f3e8', [Math.cos(a) * .2, .68 + Math.sin(a) * .16, z]]); } L.push([G.cap(.3, .5, 14), '#f1ecdf', [0, .68, 0], [Math.PI / 2, 0, 0]], [G.ball(.16, 14), '#4a4340', [0, .86, .66], [.4, 0, 0], [.85, 1, 1.25]], [G.ball(.17, 10), '#f7f3e8', [0, 1, .55]], ...[1, -1].flatMap(s => [[G.ball(.07, 9), '#4a4340', [s * .18, .9, .58], [0, 0, 0], [1.4, .55, .7]], ...[.28, -.28].map(z => [G.cap(.05, .3, 8), '#4a4340', [s * .15, .26, z]])]), ...dotEye(.08, .92, .8, .025), ...dotEye(-.08, .92, .8, .025)); return L; },
  crate: () => [[G.box(1.05, .7, .78, .12), '#f4f8f7', [0, .37, 0]], [G.box(1.09, .14, .82, .06), '#17806d', [0, .62, 0]], [G.box(.14, .4, .03, .02), '#17806d', [0, .32, .39]], [G.box(.4, .14, .03, .02), '#17806d', [0, .32, .39]], [G.box(.16, .1, .06, .03), '#f0b93a', [0, .62, .42]], [G.tor(.13, .025, Math.PI, 14), '#3a4a4d', [0, .73, 0]]],
  drop: () => [[G.box(1.4, 1, 1.1, .16), '#f0a21c', [0, .52, 0]], [G.box(1.45, .16, 1.15, .07), '#fff6e2', [0, .86, 0]], [G.box(.18, .52, .03, .02), '#ffffff', [0, .45, .55]], [G.box(.52, .18, .03, .02), '#ffffff', [0, .45, .55]], ...[[.55, .42], [-.55, .42], [.55, -.42], [-.55, -.42]].map(([x, z]) => [G.cyl(.05, .05, .14, 8), '#3a4a4d', [x, 1, z]])],
  kit: () => [[G.box(.5, .34, .24, .07), '#ffffff', [0, .2, 0]], [G.box(.07, .2, .02, .01), '#17907a', [0, .2, .12]], [G.box(.2, .07, .02, .01), '#17907a', [0, .2, .12]], [G.tor(.08, .02, Math.PI, 12), '#4b5a5d', [0, .37, 0]]],
  ppe: () => [[G.lathe([[0, 0], [.17, 0], [.21, .12], [.17, .28], [.21, .42], [.1, .5], [0, .5]]), '#57b8d8', [0, .05, 0], [0, 0, 0], [1, 1, .7]], [G.cap(.06, .16, 9), '#57b8d8', [.23, .36, 0], [0, 0, .5]], [G.cap(.06, .16, 9), '#57b8d8', [-.23, .36, 0], [0, 0, -.5]], [G.box(.02, .36, .02, .008), '#ffffff', [0, .27, .13]]],
  wall: () => [[G.box(.46, .2, .3, .05), '#8fe0ee', [0, .16, 0]], [G.box(.46, .2, .3, .05), '#c7f3f8', [0, .38, 0]]],
  chute: () => { const g = new T.SphereGeometry(1.9, 24, 10, 0, TAU, 0, Math.PI * .36); const b = g.clone(); b.scale(.985, .985, .985); const ix = b.index.array; for (let j = 0; j < ix.length; j += 3) { const t = ix[j]; ix[j] = ix[j + 1]; ix[j + 1] = t; } b.computeVertexNormals(); return [[g, '#ffffff', [0, 1.9, 0], [0, 0, 0], [1, .85, 1], '#e24b3f'], [b, '#f3d9d5', [0, 1.9, 0], [0, 0, 0], [1, .85, 1]], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6; return [G.tube([[0, 0, 0], [Math.cos(a) * .8, 1.2, Math.sin(a) * .8], [Math.cos(a) * 1.68, 2.6, Math.sin(a) * 1.68]], .012, 6, 4), '#5c6b6e']; })]; },
};
export const scn = (k, seed) => merge(SCN[k](seed));
export { mesh, at, shade, T };
