import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MODELS } from './items3d.js';
import * as X from '../src/models.js'; import * as PT from './portraits.js';
const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.setClearColor(0, 0);
const env = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .03).texture;
window.shot = async (kind, id, size, opt = {}) => {
  await document.fonts.load('900 40px "Red Hat Display"'); r.setPixelRatio(1); r.setSize(size, size, false);
  const s = new T.Scene(); s.environment = env; s.environmentIntensity = .75; const k = new T.DirectionalLight('#fff6e6', 2.4); k.position.set(3, 6, 5); s.add(k); const f = new T.DirectionalLight('#cfe8ff', .8); f.position.set(-5, 2, 3); s.add(f);
  let o; if (kind === 'item') o = MODELS[id](); else if (kind === 'path') { o = X.makePathogen(id, opt.c || 0); o.rotation.y = opt.ry ?? .45; } else if (kind === 'pet') { o = X.makePet(id); o.rotation.y = opt.ry ?? .6; } else if (kind === 'bust') { o = PT[id](); o.rotation.y = opt.ry ?? .5; } else if (kind === 'vet') { o = X.makeVet(opt.look); if (opt.gun) o.userData.gun.add(X.makeGun(opt.gun, 1)); if (opt.arms != null) o.userData.arms.rotation.x = opt.arms; o.rotation.y = opt.ry ?? .5; } else if (kind === 'gun') { o = X.makeGun(id, opt.tier || 0); o.rotation.y = Math.PI / 2 + .35; } else { o = X.mesh([[...['x']]].length && X.scn(id, opt.seed || 1), X.mattMat); }
  const g = new T.Group(); g.add(o); s.add(g); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g, true), c = b.getCenter(new T.Vector3()); g.position.sub(c);
  const cam = new T.PerspectiveCamera(22, 1, .1, 100), el = opt.el ?? .26, dir = new T.Vector3(opt.ax || 0, Math.sin(el), Math.cos(el)).normalize(); cam.position.copy(dir).multiplyScalar(10); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  g.updateMatrixWorld(true); let m = 0, cx = [9, -9], cy = [9, -9]; const v = new T.Vector3(); g.traverse(q => { if (!q.isMesh) return; const p = q.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld).project(cam); cx[0] = Math.min(cx[0], v.x); cx[1] = Math.max(cx[1], v.x); cy[0] = Math.min(cy[0], v.y); cy[1] = Math.max(cy[1], v.y); } });
  const span = Math.max(cx[1] - cx[0], cy[1] - cy[0]) / 2 * 1.06, ox = (cx[0] + cx[1]) / 2, oy = opt.floor === false || kind !== 'item' ? (cy[0] + cy[1]) / 2 : cy[0] + span * .94; cam.zoom = 1 / span; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] += ox / span; cam.projectionMatrix.elements[9] += oy / span; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  r.render(s, cam); return r.domElement.toDataURL('image/png');
};
window.ids = Object.keys(MODELS); window.scnIds = Object.keys(X.SCN); window.ready = true;
