// El estudio: un oso solo, con fondo transparente, para retratos (el farolero de la barra, la portada de «Tu cuenta») y para revisar
// manos y movimientos. No entra en la app: `node retratos.mjs`.
import * as T from 'three';
import { animal } from './animales.js';
import { calidad, grosor, oso, QUIENES } from './osos.js';
import { U } from './materiales.js';

// La bruma del valle cuenta metros: aquí los osos miden lo mismo que allí y la cámara se acerca en proporción.
const K = 0.035;
calidad.detalle = 1.5;
const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.SRGBColorSpace;
r.toneMapping = T.ACESFilmicToneMapping;
r.toneMappingExposure = 1.08;
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
document.body.append(r.domElement);
const E = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 0.5, 80);
cam.layers.enable(1);
E.add(new T.HemisphereLight('#f4f7ff', '#e7b48c', 1.5));
const sol = new T.DirectionalLight('#ffe9c6', 2.5), lado = new T.DirectionalLight('#9fc4ff', 0.7);
sol.position.set(70, 150, 160).multiplyScalar(K);
lado.position.set(-140, 60, -40);
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 2048);
Object.assign(sol.shadow.camera, { left: -300 * K, right: 300 * K, top: 160 * K, bottom: -60 * K, near: 0.5, far: 30 });
sol.shadow.bias = -0.0008;
sol.shadow.normalBias = 0.02;
E.add(sol, lado);
U.uNoche.value = 0;
// Un borde que no se ve: tapa lo que quede detrás y deja pasar las patitas que se apoyan encima.
const borde = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ colorWrite: false }));
borde.renderOrder = -9;
const hechos = new Map();
const dame = (quien, fase, prendas = []) => {
  const k = quien + fase + prendas.join();
  if (!hechos.has(k)) {
    const o = quien.startsWith('animal:') ? animal(quien.slice(7), { alto: 100 * K, fase }) : oso(quien, { alto: 100 * K, fase });
    for (const p of prendas) o.viste(...[p].flat());
    hechos.set(k, o);
  }
  return hechos.get(k);
};
/** Una lista de osos en fila: `[{ quien, x, y, ry, t, pose, fase, prendas }]`. `vista` = { an, al, x, y, d, sube, ry }: el centro y la distancia. */
window.retrata = (lista, { an = 600, al = 600, x = 0, y = 50, d = 420, sube = 0.12, gira = 0, k = 1, linea = 0.0014, tapa } = {}) => {
  if (tapa) {
    borde.scale.set(20, 6, 4);
    borde.position.set(0, tapa.y * K - 3, tapa.z * K - 2);
    E.add(borde);
  } else E.remove(borde);
  r.setPixelRatio(1);
  r.setSize(an * k, al * k);
  cam.aspect = an / al;
  [x, y, d] = [x * K, y * K, d * K];
  cam.position.set(x + Math.sin(gira) * d, y + d * sube, Math.cos(gira) * d);
  cam.lookAt(x, y, 0);
  cam.updateProjectionMatrix();
  grosor.value = linea;
  const puestos = lista.map((q) => {
    const o = dame(q.quien, q.fase ?? 0, q.prendas);
    o.obj.position.set(q.x ?? 0, q.y ?? 0, q.z ?? 0).multiplyScalar(K);
    o.obj.rotation.y = q.ry ?? 0;
    o.anima(q.t ?? 1, q.pose);
    E.add(o.obj);
    return o;
  });
  r.render(E, cam);
  const url = r.domElement.toDataURL('image/png');
  for (const o of puestos) E.remove(o.obj);
  return url;
};
window.QUIENES = QUIENES;
window.listo = true;
