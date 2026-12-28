import { T, G, merge, scn, mesh, mattMat, bodyMat, shade } from './models.js';
import { height, rawHeight, SEG, coast, SIZE, PATHS, BUILDINGS, POND, inIsland, inPond, pathDist, rng } from './map.js';
import { getMap } from './sim.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const TAU = Math.PI * 2;

export function makeRenderer(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.0;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; return r;
}
function paintGround() {
  const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), k = N / SIZE, R = rng(5);
  const X = v => (v + SIZE / 2) * k; x.fillStyle = '#e9d6a0'; x.fillRect(0, 0, N, N);
  const ring = (d, col, bl) => { x.save(); x.filter = bl ? `blur(${bl}px)` : 'none'; x.fillStyle = col; x.beginPath(); for (let i = 0; i <= 200; i++) { const a = i / 200 * TAU, r = coast(a) - d + Math.sin(a * 13) * .7 + Math.sin(a * 29) * .4; x.lineTo(X(Math.cos(a) * r), X(Math.sin(a) * r)); } x.fill(); x.restore(); };
  ring(2, '#f0dfae', 14); ring(9.5, '#a9c65c', 12); ring(12, '#86bb52', 16);
  const blot = (px, pz, r, col, al, bl = 22) => { x.save(); x.globalAlpha = al; x.filter = `blur(${bl}px)`; x.fillStyle = col; x.beginPath(); x.ellipse(X(px), X(pz), r * k, r * k * (.6 + R() * .5), R() * 3, 0, TAU); x.fill(); x.restore(); };
  for (let i = 0; i < 90; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 52; blot(Math.cos(a) * d, Math.sin(a) * d, 3 + R() * 6, ['#6fae4a', '#98c95d', '#7cb850', '#5fa24a'][i % 4], .42); }
  // mowing stripes in the sheep field and stable paddock
  for (const [px, pz, w, d] of [[0, -46.5, 17, 13], [33, 22, 15, 12]]) { x.save(); x.beginPath(); x.roundRect(X(px - w / 2), X(pz - d / 2), w * k, d * k, 18); x.clip(); for (let i = 0; i < w / 1.6; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,200,.13)' : 'rgba(30,90,30,.09)'; x.fillRect(X(px - w / 2 + i * 1.6), 0, 1.6 * k, N); } x.restore(); }
  // coffee terraces
  x.save(); x.lineCap = 'round'; for (let j = 0; j < 6; j++) { const z = 18.5 + j * 3.3, h = Math.sqrt(Math.max(0, 12.8 ** 2 - (z - 27) ** 2)); x.strokeStyle = '#8a5d3b'; x.lineWidth = 1.7 * k; x.globalAlpha = .85; x.beginPath(); x.moveTo(X(-32 - h), X(z)); x.lineTo(X(-32 + h), X(z)); x.stroke(); x.strokeStyle = '#a87349'; x.lineWidth = .8 * k; x.stroke(); } x.restore();
  // yards
  for (const b of BUILDINGS) { x.save(); x.filter = 'blur(9px)'; x.globalAlpha = .9; x.fillStyle = '#d9bf8b'; x.beginPath(); x.roundRect(X(b.x - b.w / 2 - 1.3), X(b.z - b.d / 2 - 1.1), (b.w + 2.6) * k, (b.d + 3.2) * k, 26); x.fill(); x.restore(); }
  // paths: edge, body, light centre
  const stroke = (w, col, al, bl) => { x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = al; x.filter = bl ? `blur(${bl}px)` : 'none'; x.strokeStyle = col; x.lineWidth = w * k; for (const p of PATHS) { x.beginPath(); x.moveTo(X(p[0][0]), X(p[0][1])); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(X(p[i][0]), X(p[i][1]), X((p[i][0] + p[i + 1][0]) / 2), X((p[i][1] + p[i + 1][1]) / 2)); const e = p[p.length - 1]; x.lineTo(X(e[0]), X(e[1])); x.stroke(); } x.restore(); };
  stroke(4, '#c2a468', .75, 8); stroke(3, '#dcc48e', 1, 4); stroke(1.3, '#ead7a8', .8, 9);
  x.fillStyle = '#dfc894'; x.beginPath(); x.arc(X(0), X(3.4), 5.4 * k, 0, TAU); x.fill(); x.save(); x.globalAlpha = .5; x.strokeStyle = '#c9ad74'; x.lineWidth = 2; for (let r = 1; r < 5.4; r += .7) { x.beginPath(); x.arc(X(0), X(3.4), r * k, 0, TAU); x.stroke(); for (let i = 0; i < r * 6; i++) { const a = i / (r * 6 | 0) * TAU + r; x.beginPath(); x.moveTo(X(Math.cos(a) * r), X(3.4 + Math.sin(a) * r)); x.lineTo(X(Math.cos(a) * (r + .7)), X(3.4 + Math.sin(a) * (r + .7))); x.stroke(); } } x.restore();
  // pond rim
  x.save(); x.filter = 'blur(6px)'; x.fillStyle = '#c9b37c'; x.beginPath(); x.ellipse(X(POND.x), X(POND.z), POND.rx * 1.14 * k, POND.rz * 1.16 * k, 0, 0, TAU); x.fill(); x.restore();
  // speckle: grass strokes, pebbles, petals
  for (let i = 0; i < 15000; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 64, px = Math.cos(a) * d, pz = Math.sin(a) * d, pd = pathDist(px, pz); if (d > coast(a) - 11 || inPond(px, pz, 1.1)) continue; if (pd < 1.7) { if (i % 9 === 0) { x.fillStyle = 'rgba(150,120,72,.35)'; x.beginPath(); x.arc(X(px), X(pz), 1 + R() * 1.6, 0, TAU); x.fill(); } continue; } x.strokeStyle = R() < .5 ? 'rgba(52,112,44,.32)' : 'rgba(200,232,120,.36)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(px), X(pz)); x.lineTo(X(px) + (R() - .5) * 5, X(pz) - 3 - R() * 6); x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; return t;
}
const COAST = `float coast(float a){return 67.+4.5*sin(3.*a+1.)+3.*sin(5.*a+2.3)+1.6*sin(9.*a);}`;
function building(b) {
  const L = [], w = b.w, d = b.d, h = b.h, y = .35;
  const C = { clinic: ['#fbfaf4', '#17907a', '#c9593a'], annex: ['#fbfaf4', '#17907a', '#c9593a'], barn: ['#c8402f', '#f6efe0', '#6a7478'], shed: ['#f3e3bd', '#b86a3a', '#b9573a'], stable: ['#f5ead2', '#8a5a34', '#c9593a'], coop: ['#ffe39a', '#e2664a', '#a84c33'], finca: ['#fdfbf3', '#2f7fc4', '#c9593a'], kiosk: ['#ffd9c4', '#e0574c', '#dcb25a'] }[b.k], [wall, trim, roof] = C;
  L.push([G.box(w + .5, .5, d + .5, .12), '#cfc4ab', [0, y - .15, 0]], [G.box(w, h, d, .08), wall, [0, y + h / 2, 0]], [G.box(w + .06, .75, d + .06, .05), trim, [0, y + .4, 0]]);
  for (const s of [-1, 1]) for (const t of [-1, 1]) L.push([G.box(.26, h, .26, .07), trim, [s * w / 2, y + h / 2, t * d / 2]]);
  // gable ends and tiled roof, ridge along x
  const over = .55, rise = Math.min(1.9, d * .3), sl = Math.hypot(d / 2 + over, rise * (1 + over / (d / 2))), ang = Math.atan2(rise, d / 2);
  const sh = new T.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, rise); const ge = new T.ExtrudeGeometry(sh, { depth: w - .1, bevelEnabled: false }); L.push([ge, wall, [-(w - .1) / 2, y + h - .02, 0], [0, Math.PI / 2, 0]]);
  const n = Math.round((w + .9) / .36), top = y + h + rise + .06;
  for (const s of [-1, 1]) { const my = top - Math.sin(ang) * sl / 2, mz = s * Math.cos(ang) * sl / 2; L.push([G.box(w + .9, .1, sl, .04), shade(roof, -.28), [0, my, mz], [s * ang, 0, 0]]); for (let i = 0; i < n; i++) L.push([new T.CylinderGeometry(.13, .15, sl, 8, 1, false, 0, TAU), i % 3 === 0 ? shade(roof, .1) : i % 3 === 1 ? roof : shade(roof, -.09), [-(w + .9) / 2 + (i + .5) * (w + .9) / n, my + .05, mz], [s * ang + Math.PI / 2, 0, 0], [1, 1, .75]]); }
  L.push([G.cap(.17, w + .7, 10), shade(roof, -.12), [0, top + .06, 0], [0, 0, Math.PI / 2]]);
  // front (+z): door and windows
  const win = (x, yy = 1.75, ww = .95, hh = 1) => { L.push([G.box(ww + .26, hh + .26, .1, .05), trim, [x, y + yy, d / 2 + .03]], [G.box(ww, hh, .12, .04), '#7fc3d6', [x, y + yy, d / 2 + .04]], [G.box(.07, hh, .14, .02), '#ffffff', [x, y + yy, d / 2 + .05]], [G.box(ww, .07, .14, .02), '#ffffff', [x, y + yy, d / 2 + .05]], [G.box(ww + .2, .22, .28, .06), '#a5633a', [x, y + yy - hh / 2 - .18, d / 2 + .2]]); for (let i = 0; i < 6; i++) L.push([G.ball(.1, 8), ['#e8445a', '#ffd04a', '#f47fb0'][i % 3], [x - ww / 2 + i * ww / 5, y + yy - hh / 2 - .02 + (i % 2) * .05, d / 2 + .24]], [G.ball(.11, 8), '#4f9d46', [x - ww / 2 + i * ww / 5 + .05, y + yy - hh / 2 - .1, d / 2 + .2]]); };
  const door = (x, ww = 1.1, hh = 2, col = trim) => L.push([G.box(ww + .28, hh + .14, .12, .06), shade(col, .55), [x, y + hh / 2 + .05, d / 2 + .02]], [G.box(ww, hh, .14, .05), col, [x, y + hh / 2, d / 2 + .04]], [G.ball(.07, 8), '#f4c33f', [x + ww * .36, y + hh * .48, d / 2 + .13]], [G.box(ww + .5, .16, .7, .05), '#cfc4ab', [x, .3, d / 2 + .5]]);
  if (b.k === 'clinic') { door(0, 1.7, 2.2); [-4, -2.35, 2.35, 4].forEach(x => win(x)); L.push([G.box(4.6, .16, 1.5, .06), roof, [0, y + 2.75, d / 2 + .7], [.18, 0, 0]], ...[-2, 2].map(x => [G.cyl(.09, .09, 2.6, 12), '#ffffff', [x, y + 1.3, d / 2 + 1.3]])); }
  else if (b.k === 'barn') { L.push([G.box(3.2, 2.7, .12, .05), '#8e2a1e', [0, y + 1.35, d / 2 + .02]], ...[[0, 1.35, 3.4, .16, 0], [0, 2.7, 3.4, .16, 0], [-1.6, 1.35, .16, 2.8, 0], [1.6, 1.35, .16, 2.8, 0], [0, 1.35, .16, 2.8, 0]].map(([x, yy, a, c]) => [G.box(a, c, .1, .03), '#f6efe0', [x, y + yy, d / 2 + .1]]), ...[-.8, .8].flatMap(x => [.72, -.72].map(r => [G.box(.13, 3, .08, .03), '#f6efe0', [x, y + 1.35, d / 2 + .1], [0, 0, r * .72], [1, .92, 1]]))); win(-4); win(4); }
  else if (b.k === 'stable') for (let i = 0; i < 5; i++) { const x = -6 + i * 3; L.push([G.box(1.9, 2.3, .1, .05), '#3b2a20', [x, y + 1.15, d / 2 + .02]], [G.box(1.9, 1.1, .14, .05), trim, [x, y + .6, d / 2 + .07]], [G.box(1.9, .1, .18, .03), '#ffffff', [x, y + 1.12, d / 2 + .08]], [G.box(.1, 1.6, .16, .03), '#ffffff', [x, y + .6, d / 2 + .08], [0, 0, 1.05]]); }
  else if (b.k === 'kiosk') { door(1.2, .9, 1.9); L.push([G.box(2.2, 1.1, .12, .05), '#7fc3d6', [-1, y + 1.6, d / 2 + .02]], [G.box(2.5, .12, .7, .04), '#ffffff', [-1, y + 1, d / 2 + .3]], ...[0, 1, 2, 3, 4].map(i => [G.box(.5, .06, .9, .02), i % 2 ? '#ffffff' : trim, [-2 + i * .5, y + 2.35, d / 2 + .4], [.4, 0, 0]])); }
  else { door(-w * .22); win(w * .2); if (w > 8) win(w * .38); }
  return merge(L);
}
function signTexture(txt, bg, fg) { const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d'); x.fillStyle = bg; x.roundRect(4, 4, 1016, 192, 60); x.fill(); x.fillStyle = fg; x.font = '800 92px "Red Hat Display Variable", "Red Hat Display", sans-serif'; x.textBaseline = 'middle'; x.fillText(txt, 230, 106, 750); const e = (a, b, r, s) => { x.beginPath(); x.ellipse(a, b, r, s, 0, 0, 7); x.fill(); }; e(125, 126, 34, 28); e(80, 92, 13, 18); e(107, 66, 14, 20); e(143, 66, 14, 20); e(170, 92, 13, 18); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

export function buildWorld(renderer) {
  const scene = new T.Scene(), M = getMap(); scene.background = new T.Color('#63c9d8'); scene.fog = new T.Fog('#a8e0e6', 60, 150);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .32; pm.dispose();
  const hemi = new T.HemisphereLight('#dff4ff', '#8fae62', 1.35); scene.add(hemi);
  const sun = new T.DirectionalLight('#fff0d2', 2.7); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); const sc = sun.shadow.camera; sc.left = sc.bottom = -24; sc.right = sc.top = 24; sc.near = 5; sc.far = 90; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; scene.add(sun, sun.target);
  // ground
  const seg = SEG, gg = new T.PlaneGeometry(SIZE, SIZE, seg, seg); gg.rotateX(-Math.PI / 2); const gp = gg.attributes.position, uv = gg.attributes.uv; for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i); gp.setY(i, rawHeight(x, z)); uv.setXY(i, x / SIZE + .5, z / SIZE + .5); } gg.computeVertexNormals();
  const ground = new T.Mesh(gg, new T.MeshStandardMaterial({ map: paintGround(), roughness: 1, metalness: 0, envMapIntensity: .4 })); ground.receiveShadow = true; ground.matrixAutoUpdate = false; scene.add(ground);
  // sea
  const uT = { value: 0 }; const sea = new T.Mesh(new T.CircleGeometry(260, 64).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { t: uT }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', transparent: true, fragmentShader: `uniform float t;varying vec3 w;${COAST}
    void main(){float a=atan(w.z,w.x),r=length(w.xz),d=r-coast(a);vec3 c=mix(vec3(.47,.88,.86),vec3(.13,.62,.76),smoothstep(-3.,16.,d));c=mix(c,vec3(.07,.45,.66),smoothstep(12.,60.,d));
    float n=sin(w.x*.9+t*1.1+sin(w.z*.6))*sin(w.z*1.1-t*.8+sin(w.x*.5));c+=smoothstep(.72,1.,n)*.13;
    float f=0.;for(int i=0;i<3;i++){float p=fract(t*.09+float(i)/3.);float q=mix(9.,-2.5,p);f+=smoothstep(.55,0.,abs(d-q+sin(a*40.+float(i)*2.+t*.4)*.35))*sin(p*3.1416)*.75;}
    c=mix(c,vec3(1.),clamp(f,0.,.85));float al=smoothstep(-5.2,-1.2,d);gl_FragColor=vec4(c,al*.96);\n#include <colorspace_fragment>\n}` })); sea.position.y = -.42; scene.add(sea);
  const pond = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { t: uT }, transparent: true, vertexShader: 'varying vec2 p;varying vec3 w;void main(){p=position.xz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `uniform float t;varying vec2 p;varying vec3 w;void main(){float r=length(p);vec3 c=mix(vec3(.12,.5,.6),vec3(.45,.85,.82),smoothstep(.45,1.,r));float n=sin(w.x*1.6+t)*sin(w.z*1.9-t*.9);c+=smoothstep(.7,1.,n)*.14;c=mix(c,vec3(1.),smoothstep(.93,.985,r+sin(atan(p.y,p.x)*14.+t)*.012)*.7);gl_FragColor=vec4(c,.95*smoothstep(1.,.985,r));\n#include <colorspace_fragment>\n}` })); pond.scale.set(POND.rx * 1.03, 1, POND.rz * 1.03); pond.position.set(POND.x, height(POND.x + POND.rx * 1.1, POND.z) - .16, POND.z); scene.add(pond);
  // buildings
  for (const b of BUILDINGS) { const m = new T.Mesh(building(b), mattMat); m.position.set(b.x, height(b.x, b.z) - .3, b.z); m.castShadow = m.receiveShadow = true; scene.add(m); if (b.k === 'clinic' || b.k === 'kiosk') { const s = new T.Mesh(new T.PlaneGeometry(b.k === 'clinic' ? 4.4 : 2.4, b.k === 'clinic' ? .86 : .5), new T.MeshStandardMaterial({ map: signTexture(b.k === 'clinic' ? 'VETERINARIA' : 'MIRADOR', b.k === 'clinic' ? '#17907a' : '#e0574c', '#ffffff'), transparent: true, roughness: .7 })); s.position.set(b.x, m.position.y + b.h + (b.k === 'clinic' ? .72 : .5), b.z + b.d / 2 + (b.k === 'clinic' ? .62 : .75)); s.rotation.x = -.12; scene.add(s); if (b.k === 'clinic') scene.userData.sign = s; } }
  // props, instanced by kind and variant, split in quadrants so off-screen ones are culled
  const D = new T.Object3D(), by = {}; for (const p of M.props) { const v = ['tree', 'guayacan', 'rock', 'coffee', 'bush'].includes(p.k) ? p.v : 0, key = p.k + ':' + v + ':' + (p.x > 0 ? 1 : 0) + (p.z > 0 ? 1 : 0); (by[key] = by[key] || []).push(p); }
  const geos = {}; for (const key in by) { const [k, v] = key.split(':'), gk = k + v, geo = geos[gk] || (geos[gk] = scn(k, 1 + +v * 3)), im = new T.InstancedMesh(geo, mattMat, by[key].length); by[key].forEach((p, i) => { D.position.set(p.x, height(p.x, p.z) - .03, p.z); D.rotation.set(0, p.r, 0); D.scale.setScalar(p.s); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }); im.castShadow = !['fence'].includes(k); im.receiveShadow = ['rock', 'tractor'].includes(k); im.computeBoundingSphere(); scene.add(im); }
  // grass tufts and flowers
  const R = rng(77), blade = []; for (let i = 0; i < 5; i++) { const g = new T.ConeGeometry(.035, .34 + R() * .16, 4); g.translate(0, .17, 0); blade.push([g, '#5a9e42', [(R() - .5) * .2, 0, (R() - .5) * .2], [(R() - .5) * .7, 0, (R() - .5) * .7], 1, '#b5dd6c']); } const tuft = merge(blade);
  const fl = c => merge([[G.cyl(.012, .012, .26, 5), '#5a9e42', [0, .13, 0]], ...[0, 1, 2, 3, 4].map(i => [G.ball(.05, 7), c, [Math.cos(i * 1.257) * .06, .28, Math.sin(i * 1.257) * .06], [0, 0, 0], [1, .5, 1]]), [G.ball(.035, 7), '#ffd24a', [0, .3, 0]]]);
  const sprinkle = (geo, n, s0, s1) => { const spots = [[], [], [], []]; for (let i = 0, t = 0; i < n && t < n * 5; t++) { const a = R() * TAU, d = Math.sqrt(R()) * 58, x = Math.cos(a) * d, z = Math.sin(a) * d; if (pathDist(x, z) < 2 || inPond(x, z, 1.2) || BUILDINGS.some(b => Math.abs(x - b.x) < b.w / 2 + 1 && Math.abs(z - b.z) < b.d / 2 + 1.6) || Math.hypot(x, z - 3.4) < 6) continue; spots[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)].push([x, z]); i++; } for (const q of spots) { const im = new T.InstancedMesh(geo, mattMat, q.length); q.forEach(([x, z], i) => { D.position.set(x, height(x, z) - .02, z); D.rotation.set(0, R() * TAU, 0); D.scale.setScalar(s0 + R() * (s1 - s0)); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }); im.computeBoundingSphere(); im.receiveShadow = true; scene.add(im); } };
  sprinkle(tuft, 1500, .8, 1.5); sprinkle(fl('#ffffff'), 130, .9, 1.4); sprinkle(fl('#f47fb0'), 110, .9, 1.4); sprinkle(fl('#ffb03a'), 90, .9, 1.4);
  const follow = (x, z) => { const s = 48 / 1536; x = Math.round(x / s) * s; z = Math.round(z / s) * s; sun.target.position.set(x, 0, z); sun.position.set(x - 19, 40, z + 17); sun.target.updateMatrixWorld(); };
  follow(0, 0); scene.traverse(o => { if (o.isMesh && o !== sun) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
  return { scene, sun, follow, tick: t => { uT.value = t; } };
}
export { T, G, merge, mesh, mattMat, bodyMat };
