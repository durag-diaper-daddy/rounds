import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ell, rod, chain, curve, field, sculpt, decals, noise, rgb, mix, ss, cl, memo } from './sculpt.js';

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

// ---------- the vet (modelled on Luisa) ----------
export const LOOKS = {
  outfit: [['Black jacket', 'jacket'], ['Scrubs', 'scrubs']],
  scrub: [['Surgical green', '#16806c'], ['Sky', '#3c8fc7'], ['Berry', '#a83e6c'], ['Lilac', '#7f6bc4'], ['Coral', '#e0634c'], ['Ink', '#27434c']],
  skin: ['#f8d9c0', '#f1c4a2', '#dba67e', '#bd8259', '#8a5638'],
  hair: [['Dark brown', '#3a261e'], ['Black', '#1b1a1f'], ['Chestnut', '#6e3f23'], ['Honey', '#b9854a'], ['Red', '#9c3f25'], ['Rose', '#c9688c']] };
export const LUISA = { outfit: 'jacket', scrub: '#16806c', skin: '#f1c4a2', hair: '#3a261e' };
const smesh = (g, mat = bodyMat) => { const m = new T.Mesh(g, mat); m.castShadow = true; return m; };
let Q = 1; const sq = (f, p, lo, hi, h, b) => sculpt(f, p, lo, hi, h * Q, b);
export function makeVet(look = {}, coarse = 1) { Q = coarse; // coarse: a lighter mesh for the far camera in Outbreak
  const { outfit, scrub, skin, hair } = { ...LUISA, ...look }, jk = outfit === 'jacket', top = rgb(jk ? '#2b2d33' : scrub), dkh = jk ? '#1a1c20' : shade(scrub, -.28), dk = rgb(dkh), pants = rgb(jk ? '#80503a' : dkh), sk = rgb(skin), hc = rgb(hair), hl = rgb('#' + new T.Color(hair).multiplyScalar(1.75).lerp(new T.Color('#a5623a'), .12).getHexString()), wh = rgb('#8b8f98');
  const g = new T.Group();
  // jacket or scrub top
  const TB = [rod([0, .7, 0], [0, .95, 0], .2, .185, { k: .1 }), rod([0, .95, 0], [0, 1.13, -.005], .185, .2, { k: .1 }), rod([-.14, 1.13, -.01], [.14, 1.13, -.01], .105, .105, { k: .08 }), rod([0, 1.18, 0], [0, 1.31, 0], .08, .076, { k: .05 })], flat = L => { const f = field(L); return (x, y, z) => f(x, y, z * 1.22) * .86; }, tb = flat(TB);
  const hem = (x, y, z) => { const d = tb(x, y, z), q = .605 - y; let r = d + max0(q, .02); if (jk) { const w = abs(y - .645) - .034; r = min(r, smax(d - .012, w, .012)); } return r; };
  const cowl = field([...curve([[-.1, 1.285, .075], [-.138, 1.27, 0], [-.1, 1.255, -.12], [0, 1.24, -.165], [.1, 1.255, -.12], [.138, 1.27, 0], [.1, 1.285, .075]], 14, .046, .046, { k: .03 }), ell([0, 1.17, -.175], [.15, .1, .07], [.25, 0, 0], { k: .05 }), rod([-.1, 1.285, .075], [-.035, 1.215, .125], .046, .026, { k: .03 }), rod([.1, 1.285, .075], [.035, 1.215, .125], .046, .026, { k: .03 })]);
  const bodyF = jk ? (x, y, z) => Math.min(hem(x, y, z), cowl(x, y, z)) : hem;
  const heather = (x, y, z) => { const n = noise(x * 13 + 40, y * 150, z * 13 + 40), m = noise(x * 30, y * 60, z * 30); return mix(top, wh, ss(.55, .95, n) * (.06 + m * .12)); };
  const cloth = (x, y, z) => jk ? heather(x, y, z) : mix(top, dk, .25 * noise(x * 9, y * 7, z * 9));
  const torso = smesh(sq(bodyF, (x, y, z) => { const n = tb(x, y, z); if (!jk && (Math.hypot(x, z) < .098 && y > 1.2 || z > .03 && y > 1.1 + abs(x) * 1.55 && abs(x) < .1)) return sk; if (jk && y < .682 && y > .6 && n > .004) return dk; if (jk && cowl(x, y, z) < .004) return mix(dk, wh, .1 * noise(x * 20, y * 90, z * 20)); return cloth(x, y, z); }, [-.32, .56, -.3], [.32, 1.36, .26], .0172));
  const flecks = []; if (jk) { const R = rng(11); for (let i = 0; i < 130; i++) { const y = .69 + R() * .5, a = R() * TAU, dx = Math.sin(a), dz = Math.cos(a); if (dz > 0 && abs(dx) < .13 || dz < -.55 && y > .72) continue; let q = .34; for (let j = 0; j < 30; j++) { const d = tb(dx * q, y, dz * q); if (d < .001) break; q -= max(d * .8, .001); } flecks.push([G.box(.022 + R() * .045, .0045, .005, .0015, 1), R() < .45 ? '#8d929b' : '#5b5f68', [dx * (q + .0005), y, dz * (q + .0005)], [0, a, 0]]); } }
  const zf = (x, y) => { let z = .3; for (let i = 0; i < 40; i++) { const d = bodyF(x, y, z); if (d < .001) break; z -= Math.max(d * .8, .001); } return z; }, lay = (pts, r, c, up = .004) => [G.tube(pts.map(([x, y]) => [x, y, zf(x, y) + up]), r, 24, 7), c];
  torso.add(mesh([
    ...flecks, ...(jk ? [lay([[0, .63], [0, .8], [0, 1], [0, 1.18]], .0065, '#0b0c0e'), [G.box(.02, .045, .014, .006), '#d6dade', [0, 1.165, zf(0, 1.165) + .008]], lay([[.115, .93], [.118, 1], [.121, 1.07]], .0055, '#a9afb7'), lay([[-.05, 1.2], [-.058, 1.12], [-.05, 1.05]], .0065, '#eef0f1', .008), lay([[.05, 1.2], [.06, 1.13], [.056, 1.07]], .0065, '#eef0f1', .008)] : [lay([[-.085, 1.24], [0, 1.1], [.085, 1.24]], .011, dkh, .002), [G.box(.1, .062, .014, .008), '#ffffff', [-.105, 1.04, zf(-.105, 1.04) + .004], [0, -.42, 0]]]),
    lay([[-.115, 1.27], [-.13, 1.17], [-.115, 1.06], [-.07, .97]], .0125, '#17a08a', .012), lay([[.115, 1.27], [.132, 1.15], [.12, 1.02], [.1, .92]], .0125, '#17a08a', .012),
    [G.cyl(.04, .04, .02, 22), '#e3eaeb', [.098, .885, zf(.098, .885) + .016], [Math.PI / 2 - .1, 0, -.2]], [G.cyl(.028, .028, .024, 20), '#9fb6b5', [.098, .885, zf(.098, .885) + .017], [Math.PI / 2 - .1, 0, -.2]],
    [G.box(.3, .34, .14, .06), '#f2f6f4', [0, .92, -.27]], [G.box(.21, .15, .05, .03), '#dfe9e6', [0, .85, -.34]], [G.box(.032, .1, .016, .006), '#17907a', [0, 1, -.343]], [G.box(.1, .032, .016, .006), '#17907a', [0, 1, -.343]] ]));
  // face
  const FC = [ell([0, .02, -.005], [.285, .3, .272]), ell([0, -.115, .045], [.215, .165, .2], null, { k: .1 }), ell([.115, -.1, .15], [.085, .075, .075], null, { k: .07 }), ell([-.115, -.1, .15], [.085, .075, .075], null, { k: .07 }), ell([0, -.225, .125], [.062, .045, .055], null, { k: .07 }), ell([.283, -.025, -.015], [.03, .062, .042], [0, .2, -.12], { k: .025 }), ell([-.283, -.025, -.015], [.03, .062, .042], [0, -.2, .12], { k: .025 }), ell([.112, .025, .335], [.062, .05, .05], null, { k: .06, cut: 1 }), ell([-.112, .025, .335], [.062, .05, .05], null, { k: .06, cut: 1 }), rod([0, .03, .262], [0, -.055, .282], .014, .022, { k: .04 }), ell([0, -.062, .288], [.03, .021, .022], null, { k: .022 })], ff = field(FC);
  const blush = rgb('#ee8f7e'), warm = rgb(shade(skin, -.12));
  const head = at(smesh(sq(ff, (x, y, z) => { const b = exp(-(((abs(x) - .175) / .062) ** 2 + ((y + .085) / .042) ** 2)) * (z > 0 ? .62 : 0), n = exp(-((x / .03) ** 2 + ((y + .065) / .022) ** 2)) * (z > .2 ? .22 : 0); return mix(mix(sk, blush, b), blush, n); }, [-.34, -.3, -.3], [.34, .34, .34], .0135)), 0, 1.6, 0); head.scale.setScalar(1.18);
  const eyeD = s => { const X = s * .112, Y = .012; return [{ at: [X, Y], pts: almond(.066, .056, s), c: '#fffdf9', up: .002 }, { at: [X - s * .004, Y - .001], r: [.041, .047], c: '#3d2013', c2: '#8a5430', up: .0032 }, { at: [X - s * .004, Y], r: [.0225, .027], c: '#140c09', up: .0042 }, { at: [X - .015, Y + .02], r: [.0125, .0135], c: '#ffffff', up: .0056 }, { at: [X + .014, Y - .019], r: [.006, .006], c: '#f3dccb', up: .0054 },
    { line: [[X - .066, Y + (s > 0 ? .012 : .022)], [X - .034, Y + .052], [X, Y + .06], [X + .034, Y + .052], [X + .066, Y + (s > 0 ? .022 : .012)]], w: .0165, up: .0062, c: '#211310', peak: s > 0 ? 1.3 : .76, n: 22 }, { line: [[X + s * .055, Y + .036], [X + s * .078, Y + .046]], w: .011, up: .006, c: '#211310', n: 5 }, { line: [[X + s * .062, Y + .028], [X + s * .083, Y + .031]], w: .009, up: .006, c: '#211310', n: 5 }, { line: [[X - .036, Y - .05], [X, Y - .058], [X + .036, Y - .05]], w: .004, up: .003, c: shade(skin, -.3) }, { line: [[X - .046, Y + .076], [X, Y + .087], [X + .046, Y + .076]], w: .005, up: .002, c: shade(skin, -.2) },
    { line: [[s * .052, .118], [s * .095, .139], [s * .14, .137], [s * .182, .112]], w: .021, up: .003, c: shade(hair, -.05), peak: s > 0 ? .8 : 1.2 }]; };
  const mouth = [], lipc = '#c4615a'; { const a = [], T2 = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * 2 - 1; a.push([t * .083, .013 + t * t * .012]); T2.push([t * .074, .009 + t * t * .012]); } for (let i = 14; i >= 0; i--) { const t = i / 14 * 2 - 1; a.push([t * .083, .021 - (1 - t * t) * .054]); T2.push([t * .074, .017 - (1 - t * t) * .037]); } mouth.push({ at: [0, -.142], pts: a, c: '#9e3f3e', up: .003 }, { at: [0, -.139], pts: T2, c: '#fffdfa', up: .0045 }); mouth.push({ line: [[-.09, -.112], [-.045, -.126], [0, -.13], [.045, -.126], [.09, -.112]], w: .011, up: .0052, c: lipc, taper: true }, { line: [[-.076, -.13], [-.045, -.163], [0, -.178], [.045, -.163], [.076, -.13]], w: .013, up: .0052, c: lipc }, { line: [[-.105, -.1], [-.098, -.113], [-.098, -.125]], w: .006, up: .003, c: shade(skin, -.24), n: 6 }, { line: [[.105, -.1], [.098, -.113], [.098, -.125]], w: .006, up: .003, c: shade(skin, -.24), n: 6 }); }
  head.add(smesh(decals(ff, .36, [...eyeD(1), ...eyeD(-1), ...mouth, { at: [-.083, -.066], r: [.0072, .0068], c: '#6d4030', up: .003 }, { line: [[-.012, -.082], [0, -.086], [.012, -.082]], w: .005, up: .002, c: shade(skin, -.24), n: 6 }])));
  head.children[0].castShadow = false; head.add(mesh([[G.ball(.0075, 10), '#f6f9fb', [.031, -.066, .305]]]));
  // hair: tied back, long fringe swept across, loose strands by the face
  const HC = [ell([0, .045, -.03], [.31, .315, .292]), ell([0, .06, .34], [.3, .3, .2], null, { cut: 1, k: .02 }), ell([0, -.3, .16], [.4, .33, .26], null, { cut: 1, k: .03 })];
  const root = [.075, .335, .06], lock = (pts, r0, r1, k = .016) => HC.push(...curve([root, ...pts], 16, r0, r1, { k }));
  lock([[.0, .322, .165], [-.1, .235, .245], [-.19, .125, .235]], .042, .017); lock([[-.03, .335, .13], [-.15, .25, .2], [-.24, .11, .19]], .05, .017); lock([[-.06, .335, .08], [-.19, .24, .14], [-.275, .08, .14]], .052, .016); lock([[.04, .325, .175], [-.04, .245, .262], [-.125, .165, .27]], .036, .012); lock([[-.09, .32, .02], [-.22, .2, .06], [-.29, .03, .09]], .05, .02);
  lock([[.12, .31, .14], [.19, .22, .2], [.235, .1, .19]], .042, .014); lock([[.15, .3, .09], [.235, .2, .14], [.275, .06, .14]], .045, .014); lock([[.17, .29, .03], [.26, .16, .06], [.293, .02, .08]], .046, .018); lock([[.1, .318, .16], [.15, .25, .23], [.18, .165, .24]], .03, .01);
  for (const s of [-1, 1]) { HC.push(...curve([[s * .262, .13, .13], [s * .292, .0, .125], [s * .29, -.12, .115], [s * .262, -.24, .1]], 22, .031, .012, { k: .02 }), ...curve([[s * .27, .1, .09], [s * .304, -.04, .075], [s * .3, -.16, .055], [s * .285, -.27, .05]], 22, .025, .01, { k: .018 })); HC.push(...curve([[s * .24, .1, .02], [s * .26, .06, -.12], [s * .18, .07, -.25], [s * .03, .1, -.32]], 8, .055, .035, { k: .025 }), ...curve([[s * .22, -.04, .0], [s * .235, -.05, -.12], [s * .16, .0, -.24], [s * .02, .07, -.31]], 8, .05, .035, { k: .025 }), ...curve([[s * .15, .28, .02], [s * .18, .26, -.12], [s * .11, .19, -.25], [s * .02, .12, -.32]], 8, .05, .035, { k: .02 })); }
  const hf0 = field(HC), hf = (x, y, z) => hf0(x, y, z), tone = (x, y, z) => mix(hc, hl, cl(.6 * noise(x * 8 + y * 10, y * 5, z * 26 + x * 16) + .2 * ss(.1, .34, y) - .2));
  head.add(smesh(sq(hf, tone, [-.36, -.31, -.4], [.36, .42, .33], .0152)));
  const PN = [...curve([[0, .0, -.02], [0, .015, -.09], [0, -.09, -.17], [0, -.25, -.175], [.01, -.43, -.13]], 12, .05, .02, { k: .03 }), ell([0, -.1, -.135], [.092, .13, .075], [.35, 0, 0], { k: .06 }), ell([0, -.25, -.16], [.082, .13, .068], null, { k: .06 }), ...curve([[.03, -.05, -.12], [.075, -.2, -.17], [.05, -.36, -.13]], 8, .035, .012, { k: .012 }), ...curve([[-.03, -.05, -.12], [-.075, -.22, -.17], [-.04, -.4, -.12]], 8, .035, .012, { k: .012 })];
  const pony = at(smesh(sq(field(PN), tone, [-.15, -.5, -.29], [.15, .1, .08], .0155)), 0, .1, -.31); pony.add(mesh([[G.tor(.047, .021, TAU, 18), '#17a08a', [0, .008, -.045], [.25, 0, 0]]])); head.add(pony);
  // legs and shoes, arms and gloves
  const legM = s => { const P = [rod([0, 0, 0], [0, -.4, 0], .1, .088, { k: .03 }), rod([s * .004, -.37, 0], [s * .004, -.42, .003], .096, .1, { k: .02 })], S2 = [ell([0, -.5, .05], [.083, .07, .15], null, { k: .03 }), rod([0, -.44, 0], [0, -.5, 0], .072, .08, { k: .05 })], sole = ell([0, -.565, .05], [.092, .045, .162], null, { k: .008 }), a = field(P), b0 = field(S2), b = (x, y, z) => Math.max(b0(x, y, z), -.545 - y), c = (x, y, z) => Math.max(sole.f(x, y, z), y + .54, -.59 - y), sh = rgb(jk ? '#565c63' : '#f5f8f7'), so = rgb(jk ? '#eef1f1' : '#f4a33b'), sm = rgb(jk ? '#69402d' : dkh);
    const l = smesh(sq((x, y, z) => Math.min(a(x, y, z), b(x, y, z), c(x, y, z)), (x, y, z) => { const A = a(x, y, z), B = b(x, y, z), C = c(x, y, z); return A < B && A < C ? mix(pants, sm, y < -.385 ? .55 : .3 * noise(x * 12, y * 9, z * 12)) : C < B ? so : mix(sh, so, .16 * ss(.06, .2, z)); }, [-.13, -.61, -.14], [.13, .11, .24], .0165)); if (jk) l.add(mesh([[G.box(.026, .13, .11, .012), '#74462f', [s * .098, -.2, .0]], [G.box(.03, .032, .115, .01), '#633a27', [s * .1, -.145, .0]]])); return at(l, .108 * s, .64, 0); };
  const L = legM(-1), Rr = legM(1), arms = new T.Group(); at(arms, 0, 1.12, 0);
  const hand = (p, s, dx) => [ell(p, [.05, .055, .058], null, { k: .02 }), rod([p[0] - .018 + dx * .3, p[1] - .012, p[2] + .03], [p[0] - .014 + dx, p[1] - .052, p[2] + .045], .03, .025, { k: .02 }), rod([p[0] + .018 + dx * .3, p[1] - .012, p[2] + .03], [p[0] + .02 + dx, p[1] - .052, p[2] + .045], .03, .025, { k: .02 }), rod([p[0] - s * .035, p[1] + .02, p[2]], [p[0] - s * .045, p[1] + .035, p[2] + .05], .021, .018, { k: .016 })], glove = rgb('#7fcfe4');
  const armOf = (sh, elb, w, hd) => { const hF = field(hd), sF = field(chain([sh, elb, w], [.092, .073, .058], { k: .035 })), m = smesh(sq((x, y, z) => min(hF(x, y, z), sF(x, y, z)), (x, y, z) => { if (hF(x, y, z) < sF(x, y, z)) return mix(glove, rgb('#c6eff7'), .3 * noise(x * 30, y * 30, z * 30)); if (Math.hypot(x - w[0], y - w[1], z - w[2]) < .066) return jk ? dk : sk; if (!jk && (z > .1 || y < -.1)) return sk; return cloth(x, y + 1.12, z); }, [sh[0] < 0 ? -.42 : .06, -.27, -.12], [sh[0] < 0 ? .07 : .42, .13, .53], .0158)), g2 = new T.Group(); m.position.set(-sh[0], -sh[1], -sh[2]); g2.position.set(...sh); g2.add(m); arms.add(g2); return g2; };
  const aR = armOf([.215, .01, 0], [.315, -.165, .055], [.215, -.135, .285], hand([.195, -.13, .345], 1, 0)), aL = armOf([-.215, .01, 0], [-.315, -.165, .06], [-.075, -.125, .375], hand([-.02, -.12, .435], -1, .01));
  const gun = new T.Group(); at(gun, .15, -.09, .39); arms.add(gun);
  const body = new T.Group(); body.position.y = -.05; body.add(torso, head, L, Rr, arms); g.add(body); g.userData = { torso, head, pony, L, R: Rr, arms, aL, aR, gun, t: 0 };
  return g;
}
const { abs, min, max, exp } = Math; const max0 = (q, k) => q > 0 ? q * 4 : 0, smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; };
const almond = (a, b, s) => Array.from({ length: 30 }, (_, i) => { const t = i / 30 * TAU, c = Math.cos(t), n = Math.sin(t); return [c * a, n * b * (n > 0 ? 1.04 : .92) * (1 - .16 * c * c * c * c) + c * s * .005]; });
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
// one smooth skin over a small skeleton. joints: [name, x, y, z]; the first is the body.
function creature(kind, prims, paint, lo, hi, h, J, extra) {
  const f = field(prims), geo = memo(kind, () => sculpt(f, paint, lo, hi, h, prims)), g = new T.Group(), B = J.map(([, x, y, z]) => { const b = new T.Bone(); b.position.set(x, y, z); return b; }); B.slice(1).forEach((b, i) => { b.position.sub(B[0].position); B[0].add(b); });
  const m = new T.SkinnedMesh(geo, bodyMat); m.castShadow = true; m.frustumCulled = false; m.add(B[0]); g.add(m); m.updateMatrixWorld(true); m.bind(new T.Skeleton(B)); const add = (i, o) => { o.position.x -= J[i][1]; o.position.y -= J[i][2]; o.position.z -= J[i][3]; B[i].add(o); }; extra(add, f);
  const root = B[0], y0 = root.position.y; g.userData = { kind, f, legs: B.slice(2, 6), head: B[1], tail: B[6], body: { position: { set y(v) { root.position.y = y0 + v; }, get y() { return root.position.y - y0; } } }, t: Math.random() * 5 }; return g;
}
const JOINTS = (hx, hy, hz, lx, ly, fz, bz, ty, tz) => [['body', 0, .4, 0], ['head', hx, hy, hz], ['fl', lx, ly, fz], ['fr', -lx, ly, fz], ['bl', lx, ly, bz], ['br', -lx, ly, bz], ['tail', 0, ty, tz]];
// Taquito: small ginger dog. Dark muzzle, wing ears, white chest, blue harness, red bandana, one dark paw
function taquito() {
  const C = rgb('#b4622a'), Lt = rgb('#d28a4c'), D = rgb('#8a4a1d'), M = rgb('#33201a'), W = rgb('#f7ecdd'), hx = 0, hy = .8, hz = .345, H = (x, y, z) => [x, hy + y, hz + z], b1 = { b: 1 };
  const P = [rod([0, .455, .19], [0, .455, -.02], .148, .125, { k: .08 }), rod([0, .455, -.02], [0, .465, -.23], .118, .128, { k: .08 }), rod([0, .5, .22], [0, .68, .3], .112, .086, { k: .07 }), rod([0, .66, .29], [0, .76, .33], .086, .09, { k: .05, b: 1 }),
    ell(H(0, .012, 0), [.162, .15, .158], null, { ...b1, k: .05 }), ell(H(.078, -.045, .055), [.08, .072, .085], null, { ...b1, k: .05 }), ell(H(-.078, -.045, .055), [.08, .072, .085], null, { ...b1, k: .05 }), rod(H(0, -.038, .11), H(0, -.052, .225), .077, .051, { ...b1, k: .05 }), ell(H(0, -.095, .165), [.05, .028, .085], null, { ...b1, k: .03 }),
    ell(H(.092, .035, .195), [.045, .045, .045], null, { ...b1, k: .03, cut: 1 }), ell(H(-.092, .035, .195), [.045, .045, .045], null, { ...b1, k: .03, cut: 1 }) ];
  for (const s of [-1, 1]) { P.push(rod(H(s * .1, .098, -.02), H(s * .185, .135, -.035), .04, .034, { ...b1, k: .035 }), ell(H(s * .175, .128, -.02), [.078, .021, .064], [.25, 0, s * .25], { ...b1, k: .022 }), ell(H(s * .245, .092, .0), [.056, .019, .058], [.3, s * .1, s * -.75], { ...b1, k: .024 }), ell(H(s * .272, .03, .018), [.018, .058, .04], [.2, 0, s * .12], { ...b1, k: .024 }));
    const F = s > 0 ? 2 : 3, R = s > 0 ? 4 : 5; P.push(ell([s * .092, .44, .19], [.056, .105, .08], null, { b: F, k: .05 }), ...chain([[s * .1, .4, .19], [s * .102, .22, .183], [s * .1, .055, .19]], [.048, .034, .029], { b: F, k: .025 }), ell([s * .1, .034, .213], [.041, .033, .06], null, { b: F, k: .02 }), ell([s * .088, .41, -.235], [.06, .115, .1], [.25, 0, 0], { b: R, k: .05 }), ...chain([[s * .1, .34, -.215], [s * .104, .215, -.18], [s * .102, .15, -.275], [s * .1, .05, -.265]], [.06, .037, .027, .027], { b: R, k: .025 }), ell([s * .1, .034, -.24], [.039, .032, .058], null, { b: R, k: .02 })); }
  P.push(...curve([[0, .5, -.33], [0, .58, -.43], [.012, .71, -.475], [.03, .82, -.42]], 10, .033, .017, { b: 6, k: .025 }));
  return creature('canela', P, (x, y, z, nx, ny) => { const n = noise(x * 34, y * 34, z * 34), q = noise(x * 90, y * 40, z * 40); let c = mix(C, Lt, cl(.5 * q + (ny < -.2 ? .3 : 0) - .12)); const u = y - hy, v = z - hz, hd = v > -.14 && u > -.16;
      c = mix(c, D, cl(ss(.1, .5, ny) * .3 * (z < .2 ? 1 : 0))); if (hd) { c = mix(c, Lt, ss(.0, .09, u) * ss(.02, .13, v) * .45); const mz = ss(.105, .19, v + (n - .5) * .05 - u * .45); c = mix(c, M, mz * ss(.035, -.035, u - .015 + (n - .5) * .02)); c = mix(c, M, .5 * ss(.055, .02, Math.hypot(abs(x) - .083, u - .035)) * ss(.05, .1, v)); const er = abs(x) - .15; if (er > 0 && u > -.04) c = mix(c, D, ss(0, .05, er) * .75); }
      const ch = Math.hypot(x / .062, (y - .44 + (n - .5) * .03) / .125); if (z > .24 && u < -.17) c = mix(c, W, ss(1.12, .75, ch + (n - .5) * .5)); if (y < .3 && x < -.05 && z > .1) c = mix(c, M, ss(.19, .1, y + (n - .5) * .06)); else if (y < .1) c = mix(c, Lt, .5 * ss(.1, .04, y)); return c; },
    [-.33, -.02, -.54], [.33, 1.0, .64], .0135, JOINTS(hx, .73, .31, .1, .4, .19, -.22, .5, -.33), (add, f) => {
      const L = [];
      for (const s of [-1, 1]) L.push([G.ball(.041, 22), '#2a1810', H(s * .083, .032, .126), [0, s * .35, 0], [1, 1.04, .72]], [G.ball(.0345, 20), '#0d0908', H(s * .0845, .032, .1335), [0, s * .35, 0], [1, 1.04, .72]], [G.ball(.0125, 12), '#ffffff', H(s * .085 - .0125, .047, .153)], [G.ball(.0058, 10), '#cfe0ea', H(s * .085 + .012, .02, .155)]);
      L.push([G.ball(.03, 20), '#120d0c', H(0, -.026, .268), [.1, 0, 0], [1.14, .8, .72]], [G.ball(.0075, 10), '#776a66', H(-.009, -.012, .286), [0, 0, 0], [1.6, .7, 1]], [G.tube([H(0, -.05, .283), H(0, -.07, .277)], .003, 4, 5), '#0f0a09'], [G.tube([H(-.045, -.083, .215), H(-.024, -.09, .258), H(0, -.072, .278), H(.024, -.09, .258), H(.045, -.083, .215)], .0042, 14, 6), '#0f0a09']); add(1, mesh(L));
      const trunk = field(P.slice(0, 3)), legs = field(P.filter(p => p.b >= 2 && p.b < 4 && !p.cut)), all = (x, y, z) => min(trunk(x, y, z), legs(x, y, z) + .01), hc = rgb('#3f6680'), gr = rgb('#c3ced3'), rd = rgb('#d8262f'), rk = rgb('#a5161f');
      const band = (x, y, z) => { const d = all(x, y, z), sh = abs(d - .009) - .0085, girth = abs(z - .035 + (y - .45) * .1) - .024, back = max(abs(x) - .03, abs(z - .1) - .09, .5 - y), y2 = max(abs(z - .145 - (.56 - y) * .32) - .026, .3 - y); return smax(sh, min(girth, back, y2), .008); };
      add(0, smesh(memo('harness', () => sculpt(band, (x, y, z) => mix(hc, gr, .22 * noise(x * 60, y * 60, z * 60)), [-.22, .24, -.03], [.22, .7, .33], .0095))));
      add(0, mesh([[G.tor(.02, .0055, TAU, 16), '#e3e8ea', [0, .612, .045], [0, .3, 0]], [G.box(.045, .03, .018, .007), '#1c2225', [.165, .44, .035], [0, 1.57, 0]]]));
      const nk = field(P.slice(0, 4)), axis = (y, z) => (y - .6) * .92 + (z - .265) * .39, ban = (x, y, z) => { const d = nk(x, y, z), t = axis(y, z), roll = smax(abs(d - .013) - .0125, abs(t - .012) - .03, .016), fl = smax(abs(d - .008) - .006, max(t - .02, abs(x) - .095 * cl((t + .15) / .15), .2 - z), .006); return min(roll, fl); };
      add(0, smesh(memo('bandana', () => sculpt(ban, (x, y, z) => mix(rd, rk, cl(.7 * noise(x * 26, y * 26 + 4, z * 26) - .1)), [-.17, .4, .12], [.17, .74, .47], .0092))));
    });
}
// Bubbsy: big white cat. Brown tabby cap split by a white blaze, dark saddle patch, dark ringed tail
function bubbsy() {
  const W = rgb('#f8f4ec'), S = rgb('#e9dfd0'), B = rgb('#8b7259'), K = rgb('#30251f'), Pk = rgb('#eeb3a9'), hy = .665, hz = .275, H = (x, y, z) => [x, hy + y, hz + z], b1 = { b: 1 };
  const P = [rod([0, .355, .15], [0, .34, -.03], .148, .17, { k: .09 }), rod([0, .34, -.03], [0, .345, -.19], .17, .18, { k: .09 }), rod([0, .42, .17], [0, .57, .235], .125, .112, { k: .08 }), ell(H(0, .005, 0), [.172, .15, .155], null, { ...b1, k: .05 }), ell(H(.078, -.05, .035), [.088, .078, .092], null, { ...b1, k: .05 }), ell(H(-.078, -.05, .035), [.088, .078, .092], null, { ...b1, k: .05 }), ell(H(.031, -.056, .13), [.043, .034, .036], null, { ...b1, k: .025 }), ell(H(-.031, -.056, .13), [.043, .034, .036], null, { ...b1, k: .025 }), ell(H(0, -.092, .115), [.036, .026, .036], null, { ...b1, k: .025 }), rod(H(0, .045, .125), H(0, -.018, .152), .024, .019, { ...b1, k: .04 })];
  for (const s of [-1, 1]) { P.push(...chain([H(s * .098, .1, -.012), H(s * .118, .165, -.014), H(s * .137, .232, -.012)], [.062, .04, .01], { ...b1, k: .03 }), ell(H(s * .12, .155, .04), [.036, .068, .032], [-.12, 0, s * -.25], { ...b1, k: .012, cut: 1 }));
    const F = s > 0 ? 2 : 3, R = s > 0 ? 4 : 5; P.push(ell([s * .085, .33, .155], [.065, .105, .085], null, { b: F, k: .06 }), rod([s * .092, .3, .16], [s * .094, .06, .165], .057, .044, { b: F, k: .035 }), ell([s * .094, .036, .19], [.05, .036, .066], null, { b: F, k: .02 }), ell([s * .1, .27, -.18], [.082, .125, .115], null, { b: R, k: .06 }), ...chain([[s * .11, .2, -.17], [s * .112, .1, -.21], [s * .11, .055, -.2]], [.062, .042, .04], { b: R, k: .035 }), ell([s * .11, .034, -.16], [.047, .034, .075], null, { b: R, k: .02 })); }
  const TL = [[0, .4, -.34], [0, .42, -.46], [.03, .55, -.555], [.07, .72, -.54]]; P.push(...curve(TL, 12, .046, .034, { b: 6, k: .03 })); const tc = new T.CatmullRomCurve3(TL.map(p => new T.Vector3(...p))), tp = Array.from({ length: 25 }, (_, i) => tc.getPoint(i / 24));
  const cap = (x, u, v, n) => { const a = abs(x), line = -.035 + (n - .5) * .03 + ss(.06, .16, v) * .052 + cl((.105 - a) / .105) * .035 * ss(.05, .14, v), side = ss(line - .009, line + .009, u), blaze = ss(.017 + (n - .5) * .012 + cl((.03 - u) * .35, 0, .03), .028 + (n - .5) * .012 + cl((.03 - u) * .35, 0, .03), a), rear = v > .03 ? blaze : 1; return side * rear * ss(-.155, -.13, v + (n - .5) * .04); };
  return creature('luna', P, (x, y, z, nx, ny, nz) => { const n = noise(x * 40, y * 40, z * 40), q = noise(x * 95, y * 45, z * 45), u = y - hy, v = z - hz; let c = mix(W, S, cl(q * .55 + (ny < -.35 ? .45 : 0) - .15)); const inHead = u > -.13 && v > -.2 && y > .54;
      if (inHead) { const m = cap(x, u, v, n); if (m > .001) { const a = abs(x), st1 = Math.sin((a * 150 + (v < .05 ? v * 6 : 0))) , top = u > .055 ? ss(.45, .85, st1) : 0, ck = u <= .055 && a > .1 ? ss(.4, .8, Math.sin(u * 190 + v * 30)) : 0; let t = mix(B, K, cl(max(top, ck) * .85 + q * .22 - .05)); if (a > .085 && u > .11 && nz > .25 && v > -.02) t = mix(t, Pk, ss(.25, .6, nz)); else if (u > .16) t = mix(t, K, .45); c = mix(c, t, m); } if (abs(x) < .06 && u < -.03 && v > .12) c = mix(c, rgb('#fbe6de'), .35); return c; }
      if (z < -.33) { let bd = 9, bi = 0; for (let i = 0; i < 25; i++) { const d = Math.hypot(x - tp[i].x, y - tp[i].y, z - tp[i].z); if (d < bd) { bd = d; bi = i; } } if (bd < .07 && bi > 0) { const k = bi / 24 + (n - .5) * .03; return mix(mix(B, K, .25 + .3 * q), K, k > .8 ? 1 : ss(.2, .7, Math.sin(k * 44))); } }
      const e = Math.hypot((x - .035) / .115, (z + .15) / .125) + (n - .5) * .3; if (y > .38 && ny > -.1) c = mix(c, mix(K, B, q * .35), ss(1.02, .88, e)); const r = Math.hypot(x / .1, (y - .43) / .075); if (z < -.27) c = mix(c, mix(B, K, .35 + q * .3), ss(1.15, .85, r + (n - .5) * .4)); return c; },
    [-.27, -.02, -.64], [.27, .94, .47], .0122, JOINTS(0, .6, .22, .095, .3, .16, -.17, .4, -.33), (add, f) => {
      const D = [], hf = (x, y, z) => f(x, y, z); for (const s of [-1, 1]) { const X = s * .07, Y = hy + .012, lid = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * TAU, c = Math.cos(t), k = Math.sin(t); return [c * .038, (k > 0 ? k * .0235 : k * .029) - c * s * .001]; }), rim = lid.map(p => [p[0] * 1.17, p[1] * 1.24]);
        D.push({ at: [X, Y], pts: rim, c: '#1d1613', up: .0016 }, { at: [X, Y], pts: lid, c: '#8e9a49', c2: '#c8cb78', up: .0032 }, { at: [X, Y - .004], r: [.0135, .021], c: '#0e0b0a', up: .0046 }, { at: [X - .011, Y + .006], r: [.0062, .0062], c: '#ffffff', up: .006 }, { line: [[X - .043, Y + (s > 0 ? .007 : .005)], [X, Y + .029], [X + .043, Y + (s > 0 ? .005 : .007)]], w: .0125, up: .0058, c: '#2b211c' });
        for (let i = 0; i < 6; i++) D.push({ at: [s * (.034 + (i % 3) * .011), hy - .05 - (i / 3 | 0) * .012], r: [.0021, .0021], c: '#a08d80', up: .002 }); }
      D.push({ at: [0, hy - .03], pts: [[-.0165, .009], [-.008, .0125], [0, .0105], [.008, .0125], [.0165, .009], [.0095, -.004], [0, -.012], [-.0095, -.004]], c: '#d9777f', c2: '#ee9ca0', up: .004 }, { line: [[0, hy - .042], [0, hy - .058]], w: .0042, up: .003, c: '#7d5a50', taper: false, n: 4 }, { line: [[-.04, hy - .068], [-.02, hy - .076], [0, hy - .058], [.02, hy - .076], [.04, hy - .068]], w: .006, up: .003, c: '#7d5a50', n: 20 }); add(1, smesh(memo('bubbsyface', () => decals(hf, .56, D)))); add(1, mesh([-1, 1].flatMap(s => [-1, 0, 1].map(d => [G.tube([H(s * .05, -.056 + d * .01, .158), H(s * .13, -.05 + d * .024, .168), H(s * .215, -.066 + d * .04, .135)], .0019, 9, 4), '#ffffff']))));
    });
}
const QUAD = { chiqui: { body: '#8f5f38', belly: '#a97a4d', legs: '#6e4627', len: .56, r: .27, h: .42, leg: .2, neck: .2, head: .2, muz: '#75492a', band: '#2aa18a' } };
function quad(k) {
  const p = QUAD[k], g = new T.Group(), dk = shade(p.body, -.2);
  const body = mesh([[G.cap(p.r, p.len, 20), p.body, [0, p.h, 0], [Math.PI / 2, 0, 0]], [G.ball(p.r * .92, 16), p.belly, [0, p.h - p.r * .16, p.len * .18], [0, 0, 0], [.9, .92, 1.45]], [G.cap(p.r * .62, p.neck, 14), p.body, [0, p.h + p.r * .7, p.len * .62], [.65, 0, 0]], [G.tor(p.r * .68, .022, TAU, 18), p.band, [0, p.h + p.r * .95, p.len * .7], [Math.PI / 2 + .6, 0, 0]]]);
  const h = p.head, head = at(mesh([[G.ball(h, 20), p.body, [0, 0, 0], [0, 0, 0], [1, .95, 1]], [G.box(h * 1.5, h * 1.25, h * 2, h * .5), p.body, [0, -.02, h * .7]], [G.ball(.03, 8), '#2b1a10', [.05, .03, h * 1.68]], [G.ball(.03, 8), '#2b1a10', [-.05, .03, h * 1.68]], ...dotEye(.14, .1, h * .75, .032), ...dotEye(-.14, .1, h * .75, .032), [G.ball(.055, 10), p.muz, [.13, .17, -.05]], [G.ball(.055, 10), p.muz, [-.13, .17, -.05]], [G.ball(.075, 12), '#f59b31', [0, .235, .06]], [G.ball(.03, 8), '#4d8b3a', [0, .31, .06], [0, 0, 0], [1, .5, 1]]]), 0, p.h + p.r * .7 + p.neck * .95 + .08, p.len * .62 + p.neck * .75);
  const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => at(mesh([[G.cap(p.r * .3, p.leg * .72, 10), p.legs, [0, -p.leg * .5, 0]], [G.ball(p.r * .36, 10), dk, [0, -p.leg * .98, .02], [0, 0, 0], [1, .65, 1.25]]]), x * p.r * .55, p.h - .08, z * p.len * .5));
  g.add(body, head, ...legs); g.userData = { kind: k, head, legs, body, t: Math.random() * 5 }; return g;
}
function macaw() {
  const g = new T.Group(), b = mesh([[G.lathe([[0, -.34], [.09, -.26], [.16, -.05], [.165, .1], [.1, .24], [0, .28]]), '#d8352e', [0, 0, 0], [1.05, 0, 0]], [G.ball(.13, 18), '#d8352e', [0, .13, .27]], [G.ball(.085, 14), '#fbf6ec', [0, .1, .33], [0, 0, 0], [1.25, .9, .8]], [G.cone(.06, .17, 10), '#efe3c8', [0, .085, .43], [2.25, 0, 0]], [G.cone(.045, .1, 8), '#1f1c1a', [0, .035, .39], [2.6, 0, 0]], ...dotEye(.1, .15, .33, .022), ...dotEye(-.1, .15, .33, .022), [G.box(.09, .02, .62, .01), '#d8352e', [0, -.14, -.52], [.18, 0, 0]], [G.box(.05, .02, .74, .01), '#2f6fd0', [.04, -.15, -.55], [.18, .04, 0]], [G.box(.05, .02, .7, .01), '#2f6fd0', [-.04, -.15, -.55], [.18, -.04, 0]]]);
  const w = s => at(mesh([[G.ball(.17, 14), '#d8352e', [s * .13, 0, 0], [0, 0, 0], [1.1, .16, .75]], [G.ball(.17, 14), '#f5c230', [s * .3, 0, -.04], [0, s * .2, 0], [1.05, .13, .8]], [G.ball(.19, 14), '#2f6fd0', [s * .5, 0, -.1], [0, s * .4, 0], [1.25, .11, .7]]]), s * .1, .06, .04);
  const A = w(1), B = w(-1); const inner = new T.Group(); inner.add(b, A, B); inner.position.y = 1.9; g.add(inner); g.userData = { kind: 'guaca', inner, A, B, t: 0 }; return g;
}
export const makePet = k => k === 'guaca' ? macaw() : k === 'canela' ? taquito() : k === 'luna' ? bubbsy() : quad(k);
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
