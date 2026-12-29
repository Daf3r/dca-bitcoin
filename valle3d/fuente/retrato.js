// El estudio: un oso solo, con fondo transparente, para retratos (el farolero de la barra, la portada de «Tu cuenta») y para revisar
// manos y movimientos. No entra en la app: `node retratos.mjs`.
import * as T from 'three';
import { animal } from './animales.js';
import { hay } from './aparte.js';
import { arma } from './enseres.js';
import { BODEGA } from './bodega.js';
import { CASA } from './casa.js';
import { CUARTOS } from './cuartos.js';
import { EN_MANO_ANO } from './enseres-ano.js';
import { pinoDelMes } from './bosque.js';
import { FAROLITOS } from './farolitos-lago.js';
import { GALERIA } from './galeria.js';
import { PELO } from './companero.js';
import { LARGO, PECES } from './peces.js';
import { cabinaDeCable, locomotora, tolva, vagonDeBloque, vapor } from './graficos.js';
import { BORDES } from './guirnaldas.js';
import { LUNA } from './luna.js';
import { MOSTRADOR } from './mostrador.js';
import { MUELLE } from './muelle.js';
import { NUBES } from './nubarron.js';
import { calidad, grosor, llegan, oso, PRENDAS, QUIENES } from './osos.js';
import { visten } from './peluche.js';
import { hecho } from './peluche-manos.js';
import { cuchara, sopa, tazon } from './chef.js';
import { TOMA } from './gestos.js';
import { U } from './materiales.js';
import { PIEZAS as SUELTAS } from './piezas.js';
import { RED } from './piezas-red.js';
import { recuerdo } from './recuerdos.js';
import { RELOJ } from './reloj.js';
import { SELLOS } from './piezas-sellos.js';
import { suelto } from './tu-recuerdos.js';
import { UTILERIA } from './utileria.js';

// La bruma del valle cuenta metros: aquí los osos miden lo mismo que allí y la cámara se acerca en proporción.
const K = 0.035;
calidad.detalle = 1.5;
const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.SRGBColorSpace;
r.toneMapping = T.ACESFilmicToneMapping;
r.toneMappingExposure = 1.08;
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
r.localClippingEnabled = true;
document.body.append(r.domElement);
const E = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 0.5, 80);
cam.layers.enable(1);
const cielo = new T.HemisphereLight('#f4f7ff', '#e7b48c', 1.5);
E.add(cielo);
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
// (735) El cachorrito y su vajilla, los de este mapa: en la app llegan en su propio archivo.
llegan(visten);
// (831) Y quienes solo viven en este mapa, si los hay.
for (const n of ['los-diez', 'los-guardianes']) if (hay(n)) llegan(hay(n).visten);
const DEL_CHEF = { tazon: (r) => hecho((m) => { tazon(m, r); }), sopa: (r) => hecho(sopa, r), cuchara: (l) => hecho(cuchara, l) };
const hechos = new Map(), RECUERDO = { recuerdo };
/** (691) Un recuerdo de la mochila de «Tú», aparte y en su sitio: `prendas: [["recuerdo", "descanso_faro_lago"]]`. Con `solo`, el oso no se ve, pero tapa. */
PRENDAS.recuerdo = (m, _baja, [clave]) => { m.hueso = 1; suelto(m, clave); };
const NADA = new T.MeshBasicMaterial({ colorWrite: false });
/** Un pino de «Dos años en el valle» (`bosque:0` a `bosque:4`), con el trato de un oso. */
const arbol = (k) => { const obj = pinoDelMes(k); obj.scale.setScalar(K); return { obj, anima() {} }; };
/** Una pieza de los gráficos (`cabina`, `locomotora`, `piedra`…), a la escala de un oso de 100. */
const PIEZAS = { cabina: cabinaDeCable, locomotora, piedra: () => vagonDeBloque(false), bronce: () => vagonDeBloque(true), 'tolva-vacia': () => tolva(false), 'tolva-llena': () => tolva(true), vapor };
const pieza = (k) => {
  const { obj, corte } = PIEZAS[k]();
  obj.scale.setScalar(25 * K);
  obj.userData.corta?.(corte * 25 * K);
  return { obj, anima() { if (obj.userData.luz) obj.userData.luz.intensity = 9 * U.uNoche.value; } };
};
/** Lo que sale de la laguna (606), a la altura de un oso: así se retrata y se le da la vuelta como a los demás. */
const pescado = (id) => {
  const obj = new T.Group(), o = arma(PECES[id]());
  o.position.y = LARGO[id];
  const g = new T.Group();
  g.add(o);
  g.scale.setScalar((92 * K) / LARGO[id]);
  g.position.y = 4 * K;
  obj.add(g);
  return { obj, anima() { /* cuelga quieto */ } };
};
/** La luz del estudio: la de siempre o la de una noche de luna. */
const luces = (noche) => {
  cielo.color.set(noche ? '#6f86cf' : '#f4f7ff');
  cielo.groundColor.set(noche ? '#35506b' : '#e7b48c');
  cielo.intensity = noche ? 2.5 : 1.5;
  sol.color.set(noche ? '#9db8ff' : '#ffe9c6');
  sol.intensity = noche ? 2.1 : 2.5;
  U.uNoche.value = U.uFaroles.value = noche ? 1 : 0;
};
const dame = (quien, fase, prendas = []) => {
  const k = quien + fase + prendas.join();
  if (!hechos.has(k)) {
    const o = quien.startsWith('grafico:') ? pieza(quien.slice(8)) : quien.startsWith('pesca:') ? pescado(quien.slice(6)) : quien.startsWith('bosque:') ? arbol(Number(quien.slice(7))) : quien.startsWith('animal:') ? animal(quien.split(':')[1], { alto: 100 * K, fase, pelo: quien.endsWith(':suyo') ? PELO[quien.split(':')[1]] : undefined }) : oso(quien, { alto: 100 * K, fase });
    for (const p of prendas) o.viste(...[p].flat());
    hechos.set(k, o);
  }
  return hechos.get(k);
};
/** Una postura por su nombre (gestos.js: TOMA) o escrita a mano. */
const toma = (q) => (typeof q === 'string' ? TOMA[q] : q);
/** De qué caja saca sus piezas cada lista: varias tienen una «luna», un «reloj» o una «medalla». Lo demás se busca en todas, en orden. */
const SUYA = { sala: CASA, luna: LUNA, reloj: RELOJ, piezas: SUELTAS, 'red-piezas': RED, red: RED, sellos: SELLOS, 'galeria-objetos': GALERIA };
const cosa = ({ que, con = [], x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, hueco }) => {
  const g = new T.Group();
  // `mano:ramo`: lo que un vecino lleva en la patita en sus fiestas (605).
  if (que.startsWith('mano:')) g.add(EN_MANO_ANO[que.slice(5)](...con)(1));
  else g.add((SUYA[window.lista]?.[que] ?? DEL_CHEF[que] ?? UTILERIA[que] ?? CASA[que] ?? RECUERDO[que] ?? MUELLE[que] ?? LUNA[que] ?? RELOJ[que] ?? FAROLITOS[que] ?? MOSTRADOR[que] ?? BODEGA[que] ?? CUARTOS[que] ?? SUELTAS[que] ?? RED[que] ?? SELLOS[que] ?? GALERIA[que] ?? NUBES[que] ?? BORDES[que] ?? hay('los-diez')?.COSAS?.[que])(...con));
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, rz);
  g.scale.setScalar(s);
  if (hueco) g.traverse((c) => { if (c.isMesh) { c.material = NADA; c.renderOrder = -9; } }); // (768) no se pinta, pero tapa
  return g;
};
/**
 * Una lista de osos: `[{ quien, x, y, z, s, ry, t, pose, fase, prendas, manos, da, junto, guarda }]`. `manos`: la postura de cada patita; `da`:
 * `[lado, cosa]`, lo que lleva en ella; `junto`: lo que está a su lado, en sus medidas. `vista` = { an, al, x, y, d, sube, gira, lente }.
 */
window.retrata = (lista, { an = 600, al = 600, x = 0, y = 50, d = 420, sube = 0.12, gira = 0, k = 1, linea = 0.0014, tapa, noche = false, lente = 20, lugar = [], alcance = 1, faroles = 0, luz, niebla = 0.001 } = {}) => {
  U.uNieblaD.value = niebla; // 0: sin bruma, para una toma desde muy lejos (el lago de «Resultado»)
  luces(noche);
  if (luz) [cielo.color, cielo.groundColor, sol.color].forEach((c, i) => { c.set(luz[i]); [cielo, null, sol][i] && ([cielo, null, sol][i].intensity = luz[i + 3]); }); // otra hora: [cielo, suelo, sol, fuerza del cielo, , fuerza del sol]
  if (faroles) U.uFaroles.value = faroles; // encendidos también de día: es un cuarto cerrado
  // `alcance`: el sol, más lejos y con más campo, para que un mueble alto tenga todas sus sombras.
  sol.position.set(70, 150, 160).multiplyScalar(K * alcance);
  Object.assign(sol.shadow.camera, { left: -300 * K, right: 300 * K, top: 160 * K * alcance, bottom: -60 * K * alcance ** 2, far: 30 * alcance }).updateProjectionMatrix();
  if (tapa) {
    borde.scale.set(20, 6, 4);
    borde.position.set(0, tapa.y * K - 3, tapa.z * K - 2);
    E.add(borde);
  } else E.remove(borde);
  r.setPixelRatio(1);
  r.setSize(an * k, al * k);
  cam.aspect = an / al;
  cam.fov = lente;
  cam.far = 80 * alcance;
  [x, y, d] = [x * K, y * K, d * K];
  cam.position.set(x + Math.sin(gira) * d, y + d * sube, Math.cos(gira) * d);
  cam.lookAt(x, y, 0);
  cam.updateProjectionMatrix();
  grosor.value = linea;
  const puestos = lista.map((q) => {
    const o = dame(q.quien, q.fase ?? 0, q.prendas);
    // `hueco`: no se pinta, pero tapa lo que tiene detrás. Así una misma escena sale en dos piezas que encajan.
    o.obj.traverse((c) => { if (c.isMesh && (q.hueco || c.userData.hueco)) { c.userData.hueco = !!q.hueco; c.material.colorWrite = !q.hueco; c.renderOrder = q.hueco ? -9 : 0; } });
    if (q.solo) o.obj.children.filter((c) => c.isMesh).forEach((c, i) => { c.material = NADA; c.renderOrder = -9; c.visible = !i; c.castShadow = false; });
    // `corta`: lo que quede más abajo no sale (el maquinista, asomado al borde de su ventana).
    if (q.corta) o.obj.traverse((c) => { if (c.isMesh) { c.material.clipShadows = true; c.material.clippingPlanes = [new T.Plane(new T.Vector3(0, 1, 0), -q.corta * K)]; } });
    o.obj.position.set(q.x ?? 0, q.y ?? 0, q.z ?? 0).multiplyScalar(K);
    o.talla ??= o.obj.scale.x;
    o.obj.scale.setScalar(o.talla * (q.s ?? 1));
    o.obj.rotation.y = q.ry ?? 0;
    o.obj.rotation.z = q.rz ?? 0; // acostado: los peces del cuaderno (606)
    const manos = q.manos?.map(toma), puestas = [];
    if (q.guarda) { o.guarda(true); o.huesos[0].userData.tiene = 0; }
    for (const [l, c] of q.da ?? []) puestas.push(o.da(l, cosa(c), manos[l]));
    for (const c of q.junto ?? []) { const g = cosa(c); o.obj.add(g); puestas.push(g); }
    // (831) `suyo`: en su puesto, con lo que no se lleva cuando camina (el carretón, la tabla, la red).
    const D = q.suyo && hay('los-diez'), cosaSuya = D?.SUYAS?.[q.quien] && (o.cosaSuya ??= D.SUYAS[q.quien]());
    if (cosaSuya) { D.deja(o, cosaSuya); o.obj.add(cosaSuya); puestas.push(cosaSuya); }
    // (656) Primero a otra hora: a menos de dos décimas de la toma anterior, el mismo oso seguiría a medio gesto (gestos.js los enlaza).
    o.anima((q.t ?? 1) - 9);
    o.anima(q.t ?? 1, { ...(q.suyo && { puesto: 1 }), ...q.pose, ...(manos && { manos }) });
    E.add(o.obj);
    o.limpia = () => { for (const g of puestas) g.removeFromParent(); if (q.guarda) { o.guarda(false); o.huesos[0].userData.tiene = 1; } };
    return o;
  });
  // `lugar`: lo que no gira con ningún oso (el taller), en sus medidas y desde el centro.
  const sitio = new T.Group();
  for (const c of lugar) sitio.add(cosa(c));
  sitio.scale.setScalar(K);
  E.add(sitio);
  r.render(E, cam);
  E.remove(sitio);
  const url = r.domElement.toDataURL('image/png');
  for (const o of puestos) { o.limpia(); E.remove(o.obj); }
  return url;
};
window.QUIENES = QUIENES;
window.listo = true;
