// Fotos del valle en 3D para las tarjetas de la app: `node postales.mjs <lista.json> <carpeta>`. Cada toma es
// { nombre, an, al, dia, foto }, y `foto` es lo que recibe `cuadro` (montar.js): { t, p, o, fov, horas, altitud, anda, cerca },
// más `junto` (contar desde un sitio) y `reparto` ({ osos, cosas, sin }: quién sale y quién no). Sale en PNG.
// Con `capas` salen láminas sueltas con el fondo transparente, para el libro que se abre (laminas.py): cada una es { de, a } (de qué
// distancia a qué distancia de la cámara), con `cielo` si es la del fondo, o { solo: [actores] } para recortar a los osos sin suelo.
// Con `lugar`, la cámara y los osos se cuentan desde un sitio de la orilla (518); `cada: { horas, navidad }` saca una foto por cada hora y, si se pide,
// otra con sus luces, con el nombre `<nombre>-<hora>[-navidad]`.
// Con `tren: 'solo'` sale nada más el tren, y con `tren: 'sin'`, todo lo demás: en el libro va en su propia lámina, detrás del puente (604).
// `pie` es lo que tapa la barra de abajo en la app: el encuadre se hace con lo de encima y el prado sigue por detrás.
// `trama`: cuánto se nota la textura de cada material en esa foto (869); si no se dice, lo de su mapa.
// Con `CARAS=1` dice además a quién le tapa la cara algo en cada foto, y cuánto: otro oso, el portal, un farol (656). Lo transparente, como las chispas, no cuenta: eso se mira.
// O { todo, con: [actores], luces }: el cuadro entero con solo esos actores y las luces a la fuerza; de la diferencia sale cada capa con su
// sombra (capas.py). Una lámina puede llevar su propia cámara (`p`, `o`, `fov`), también contada desde el centro del valle (`suelta`).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alModo, build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , lista, carpeta] = process.argv;
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const entrada = `import * as T from 'three';
import { animal } from './animales.js';
import { refugio } from './bosque.js';
import { CALLES } from './calles.js';
import { CASITAS } from './casitas.js';
import { UC } from './cielo.js';
import { festejo, obra, pano } from './cumbres.js';
import { EN_MANO } from './enseres.js';
import { EN_MANO_ANO } from './enseres-ano.js';
import { GALERIA } from './galeria.js';
import { hacia, LISTAS } from './horas.js';
import { TOMA } from './gestos.js';
import { LAMPARAS, U } from './materiales.js';
import { montar } from './montar.js';
import { LUGARES as DE_LA_ORILLA } from './lago.js';
import { X0, Z0 } from './orilla.js';
import { calidad, oso } from './osos.js';
import { carpa } from './parada.js';
import { RED } from './piezas-red.js';
import { PORTON } from './porton.js';
import { SELLOS } from './piezas-sellos.js';
import { altura, camino, enCamino, enLargo, largos } from './terreno.js';
import { UTILERIA } from './utileria.js';
import { luciernagas } from './visitas.js';
let v, lienzo, armado, puestos = [], puestosDe = [];
/** La orilla de las fotos: los lugares con prado en medio, para que no asome nadie del de al lado, y sin letreros. */
let ancho = -9;
const LUGARES = [['prado'], ['faro'], ['molino'], ['embarcadero'], ['garzas'], ['vado'], ['ninfas'], ['arco', 36], ['escalinata', 36], ['alfiletero'], ['telar'], ['relojes'], ['gata'], ['cierre'], ['jardin'], ['dedal', 36], ['puntada', 36], ['hamaca'], ['golfina'], ['vela'], ['tortuguitas'], ['rayas'], ['poza'], ['aleta', 36], ['perla', 36], ['redmar'], ['veleria'], ['botadura'], ['cofagaviotas'], ['barriles'], ['pozonubes'], ['granproa', 36], ['campanaislas', 36]].filter(([id]) => id === 'prado' || DE_LA_ORILLA[id]).flatMap((l) => [l, ['prado']]).map(([id, w = 18]) => { ancho += w; return { id, region: 'lago', ancho: w, x: ancho - w / 2 }; });
const hechos = new Map();
/** Lo que se lleva en la mano: algunas piezas se eligen primero y se arman después. «mano:paraguas»: el mismo que en la plaza (656). */
const enMano = (que, con, lado) => { if (que.startsWith('mano:')) return EN_MANO_ANO[que.slice(5)](...con)(lado ? 1 : -1); const o = { ...EN_MANO, ...EN_MANO_ANO, ...UTILERIA, ...RED, ...SELLOS, ...GALERIA }[que](...con); return typeof o === 'function' ? o() : o; };
/** Luciérnagas quietas: cuántas, en qué instante, con qué tamaño y a lo ancho de cuánto. */
const enjambre = (n, t, k, ancho) => { const g = luciernagas(n); g.userData.mueve(t, 0, 0, 0, k, ancho); return g; };
const cosa = ({ que, con = [], p = [0, 0, 0], r = [0, 0, 0], s = 1 }, lado = 1) => {
  const g = new T.Group();
  g.add(CASITAS[que] ? CASITAS[que](...con) : PORTON[que] ? PORTON[que](...con) : CALLES[que] ? CALLES[que](...con) : que === 'carpa' ? carpa({ x: 0, y: 0, z: 0, firme: 0 }, ...con) : que === 'animal' ? animal(...con).obj : que === 'refugio' ? refugio(...con) : que === 'obra' ? obra(...con) : que === 'pano' ? pano(...con) : que === 'festejo' ? festejo(...con) : que === 'luciernagas' ? enjambre(...con) : enMano(que, con, lado));
  g.position.set(...p);
  g.rotation.set(...r);
  g.scale.setScalar(s);
  return g;
};
/** Los actores de una foto: osos y objetos en el valle. \`y\` nulo: sobre el suelo. */
function reparte({ osos = [], cosas = [], sin = [], vacio, tala = [], lamparas = [], quita = [], borra = [], fuera = [], sinAgujas }) {
  for (const f of puestos) f();
  puestos = [];
  puestosDe = [];
  for (const s of armado.osos.todos) if (sin === 'todos' || sin.includes(s.quien)) { const antes = s.obj.visible; s.obj.visible = false; puestos.push(() => { s.obj.visible = antes; }); }
  // «vacio»: tampoco lo que tienen al lado los osos (el farol de la cumbre).
  if (vacio) for (const c of armado.osos.grupo.children) if (!armado.osos.todos.some((s) => s.obj === c) && c.visible) { c.visible = false; puestos.push(() => { c.visible = true; }); }
  // «tala»: [x, z, radio] de cada claro sin árboles ni matas.
  if (tala.length) armado.e.traverse((o) => {
    if (!o.isInstancedMesh) return;
    const q = new T.Matrix4(), nada = new T.Matrix4().makeScale(0, 0, 0), quitados = [];
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, q);
      if (tala.some(([x, z, r]) => Math.hypot(q.elements[12] - x, q.elements[14] - z) < r)) { quitados.push([i, q.clone()]); o.setMatrixAt(i, nada); }
    }
    if (!quitados.length) return;
    o.instanceMatrix.needsUpdate = true;
    puestos.push(() => { for (const [i, k] of quitados) o.setMatrixAt(i, k); o.instanceMatrix.needsUpdate = true; });
  });
  // «fuera»: por su nombre, piezas enteras del borde del prado que quedarían delante de los osos.
  if (fuera.length) armado.e.traverse((o) => { if (o.visible && fuera.includes(o.name)) { o.visible = false; puestos.push(() => { o.visible = true; }); } });
  // «borra»: [x, z, radio, desde qué altura, y 1 si también lo que no hace sombra] de lo que va fundido con lo demás (una banca de la plaza, la baranda de un balcón): sus caras se recogen en un punto.
  // Solo en lo que se ve: los osos escondidos comparten su molde con los de la foto.
  if (borra.length) armado.e.traverseVisible((o) => {
    const suyas = borra.filter((b) => o.castShadow || b[4]);
    if (!o.isMesh || o.isInstancedMesh || !suyas.length) return;
    const q = o.geometry.attributes.position, k = o.geometry.index, era = [], v = new T.Vector3();
    const dentro = Array.from({ length: q.count }, (_, i) => { v.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld); return suyas.some(([x, z, r, y = -99]) => v.y > y && Math.hypot(v.x - x, v.z - z) < r); });
    if (!dentro.includes(true)) return;
    // Por caras enteras: si se fuera solo una esquina, la cara quedaría estirada por media foto.
    if (k) {
      for (let i = 0; i < k.count; i += 3) { const c = [k.getX(i), k.getX(i + 1), k.getX(i + 2)]; if (c.some((n) => dentro[n])) { era.push([i, ...c]); for (const n of [1, 2]) k.setX(i + n, c[0]); } }
      k.needsUpdate = true;
      puestos.push(() => { for (const [i, ...c] of era) c.forEach((n, m) => { k.setX(i + m, n); }); k.needsUpdate = true; });
      return;
    }
    for (let i = 0; i < q.count; i++) { const c = i - (i % 3); if (dentro[c] || dentro[c + 1] || dentro[c + 2]) { era.push([i, q.getX(i), q.getY(i), q.getZ(i)]); q.setXYZ(i, 0, -60, 0); } }
    q.needsUpdate = true;
    puestos.push(() => { for (const c of era) q.setXYZ(...c); q.needsUpdate = true; });
  });
  // «quita»: [x, z, radio] de lo que se aparta de la foto (el perro y el gato de la plaza, una maceta suelta).
  if (quita.length) armado.e.traverse((o) => { if (o.visible && o.parent && (o.position.x || o.position.z) && !o.isLight && quita.some(([x, z, r]) => Math.hypot(o.position.x - x, o.position.z - z) < r)) { o.visible = false; puestos.push(() => { o.visible = true; }); } });
  // El reloj de la torre sin agujas: la app pone las suyas, a la hora que es.
  if (sinAgujas) armado.e.traverse((o) => { if (Math.hypot(o.position.x + 56.3, o.position.z - 95.55) < 0.05 && o.children.length === 4) for (const a of o.children.slice(2)) { a.visible = false; puestos.push(() => { a.visible = true; }); } });
  // «lamparas»: [cuál, x, y, z, alcance], la luz que da en lo que tiene cerca (materiales.js: LAMPARAS).
  for (const [i, ...l] of lamparas) { const antes = LAMPARAS[i].clone(); LAMPARAS[i].set(...l); puestos.push(() => LAMPARAS[i].copy(antes)); }
  const pon = (o, [x, y, z]) => { o.position.set(x, y ?? altura(x, z), z); armado.e.add(o); puestosDe.push(o); puestos.push(() => o.removeFromParent()); };
  osos.forEach((q, i) => {
    const k = q.quien + i;
    if (!hechos.has(k)) hechos.set(k, oso(q.quien, { alto: q.alto ?? 3.4, fase: q.fase ?? i * 1.3 }));
    const o = hechos.get(k), manos = q.manos?.map((m) => (typeof m === 'string' ? TOMA[m] : m));
    o.obj.scale.setScalar((q.alto ?? 3.4) / 100);
    o.obj.rotation.y = q.ry ?? 0;
    if (q.guarda) o.guarda(true);
    for (const n of q.prendas ?? []) o.viste(...[n].flat());
    for (const [l, c] of q.da ?? []) { const g = o.da(l, cosa(c, l), manos[l]); puestos.push(() => g.removeFromParent()); }
    for (const c of q.junto ?? []) { const g = cosa(c); o.obj.add(g); puestos.push(() => g.removeFromParent()); }
    // (656) Primero a otra hora: a menos de dos décimas de la toma anterior, el mismo oso seguiría a medio gesto (gestos.js los enlaza).
    o.anima((q.t ?? 1) - 9);
    o.anima(q.t ?? 1, { ...q.pose, ...(manos && { manos }) });
    // «sombra»: solo la suya, para poner encima un retrato (la foto del «Equipo del guía»).
    if (q.sombra) o.obj.traverse((h) => { if (h.material) { h.material = h.material.clone(); h.material.colorWrite = h.material.depthWrite = false; } });
    pon(o.obj, q.p);
  });
  for (const c of cosas) { const g = cosa({ ...c, p: [0, 0, 0] }); pon(g, c.p); }
}
window.abre = async (an, al, dia, capas, pie = 0, orilla = false) => {
  v?.destruye();
  hechos.clear();
  puestos = [];
  calidad.detalle = 1.3;
  lienzo?.remove();
  lienzo = document.createElement('canvas');
  document.body.append(lienzo);
  const gl = capas ? lienzo.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: true }) : undefined;
  v = await montar(lienzo, { caja: () => [an, al], pie: () => pie, hora: 'dia', vista: orilla ? 'orilla' : 'portada', orilla: orilla ? { lugares: LUGARES, tu: -99 } : undefined, t: 0, foto: true, fijo: true, entero: capas, dia, cristales: dia?.cristales, gl, alArmar: (a) => {
    armado = a;
    // Con «vuelta», las banderas repiten justo cada 2.03 s (sus dos ondas llevan ritmos distintos): así una tira de cuadros cierra sin salto (604).
    a.e.traverse((o) => {
      const m = o.material;
      // (903) Las de las islas llevan 1.7 y 3.1: con 3.4 en vez de 3.1 repiten justo cada 3.7 s.
      if (m?.isMeshLambertMaterial && m.customProgramCacheKey() === 'islas-velamen') {
        const arma = m.onBeforeCompile;
        m.onBeforeCompile = (s) => { arma(s); s.uniforms.uVuelta = vuelta; s.vertexShader = 'uniform float uVuelta;' + s.vertexShader.replace('sin(3.1*tIsla', 'sin(3.1*tIsla + uVuelta/3.'); };
        return;
      }
      if (!m?.isMeshLambertMaterial || !m.customProgramCacheKey().includes('uTiempo*2.2')) return;
      const arma = m.onBeforeCompile;
      m.onBeforeCompile = (s) => { arma(s); s.uniforms.uVuelta = vuelta; s.vertexShader = s.vertexShader.replace('uniform float uTiempo', 'uniform float uVuelta, uTiempo').replace('uTiempo*2.2', '(uTiempo*2.2 + uVuelta)'); };
    });
  } });
};
const vuelta = { value: 0 };
// \`junto\`: la cámara y lo que mira, contados desde un sitio del valle («tu», un refugio) en vez de desde el centro.
/** Una cabina del teleférico: se busca por cómo gira. */
const cabina = () => { let c; armado.e.traverse((o) => { if (!c && o.isGroup && o.rotation.order === 'YXZ' && o.parent.userData.focos) c = o; }); return c.position.toArray(); };
/** Por dónde pasa el sendero en la foto, de una altitud a otra: el centro y los dos bordes, en milésimas del ancho y del alto. */
window.traza = ([a, b], [an, al], { p, o, fov }) => {
  const c = new T.PerspectiveCamera(fov, an / al, 0.5, 900);
  c.position.set(...p);
  c.position.y = Math.max(c.position.y, altura(p[0], p[2]) + 1.5);
  c.lookAt(...o);
  c.updateMatrixWorld();
  return Array.from({ length: 61 }, (_, i) => {
    const q = enCamino(a + ((b - a) * i) / 60), { w } = camino[q.i], n = 3 / (Math.hypot(w.x, w.z) || 1);
    return [0, -1, 1].flatMap((l) => { const v = q.p.clone().add(new T.Vector3(w.x * n * l, 0.3, w.z * n * l)).project(c); return [v.x * 500 + 500, 500 - v.y * 500].map(Math.round); });
  });
};
/** (656) Para poner cosas encima de la foto que se acaba de tomar (foto-fija.js), en milésimas de su ancho y de su alto: el camino cada cuatro metros, con lo que mide ahí
 * un metro; a qué metro del camino corresponde cada altitud, con tres, dos y un campamento; y dónde quedan las banderas, las cifras, la plaza, el poste, y los osos. */
window.plano = ([an, al]) => {
  const { cam } = armado, v3 = new T.Vector3(), lado = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), mil = ([x, y]) => [Math.round((x / an) * 1e4) / 10, Math.round((y / al) * 1e4) / 10];
  const en = (q) => { v3.copy(q).project(cam); return [(v3.x * 0.5 + 0.5) * an, (0.5 - v3.y * 0.5) * al]; }, caja = ([a, b, c, d]) => [...mil([a, b]), ...mil([c, d])];
  return {
    camino: Array.from({ length: Math.ceil(largos.at(-1) / 4) + 1 }, (_, i) => { const { p } = enLargo(i * 4), q = en(p); return [...mil(q), Math.round(((en(p.clone().add(lado))[0] - q[0]) / an) * 1e5) / 100]; }),
    metros: [3, 2, 1].map((c) => Array.from({ length: 61 }, (_, i) => Math.round(enCamino(i / 60, c).s * 10) / 10)),
    puntos: Object.fromEntries(['c100k', 'c1M', 'cima', 'b100k', 'b1M', 'bcima'].map((k) => { const q = v.proyecta(k); return [k, [...mil(q), ...q.slice(2)]]; })), plaza: caja(v.caja('plaza')), osos: v.cajasOsos().map(caja),
  };
};
window.toma = ({ junto, lugar, brasa, tu, reparto = {}, ...q }) => {
  if (q.trama !== undefined) U.uTrama.value.setScalar(q.trama); // (869) cuánto se nota la textura de cada material
  q.altitud ??= 1; // (656) si no dice cuánto se ha subido, todo: antes heredaba lo de la toma anterior
  if (lugar) {
    // (667) «Tú» no sale, salvo en las paradas donde hace algo: ahí «t» son los segundos desde que llegó. «tu»: a cuántos metros del centro va, y con qué ropa; con null, tampoco ahí (692).
    const { x } = LUGARES.find((l) => l.id === lugar), { gesto, alPaso } = tu === null ? {} : DE_LA_ORILLA[lugar] ?? {}, mueve = ([a, y, z]) => [a + X0, y, z + Z0];
    v.orilla.recorre(null);
    v.orilla.tu.en = gesto || alPaso ? x + (tu?.x ?? 0) : -99;
    v.orilla.ponTu(gesto || alPaso ? v.orilla.tu.en : brasa ? x + brasa : -99, tu?.anda ?? 0);
    if (gesto || alPaso) v.orilla.viste(tu?.traje ?? 'senda');
    v.paseaA(x);
    v.orilla.prepara();
    q.p = mueve(q.p);
    q.o = mueve(q.o);
    for (const c of reparto.osos ?? []) c.p = mueve([c.p[0], c.p[1] ?? v.orilla.suelo(x + c.p[0], c.p[2]) - 0.02, c.p[2]]);
  }
  if (junto) {
    v.cuadro({ ...q, p: undefined });
    const d = junto === 'cabina' ? cabina() : v.donde(junto);
    q.p = q.p.map((n, i) => n + d[i]);
    q.o = q.o.map((n, i) => n + d[i]);
    for (const c of q.capas ?? []) if (c.p && !c.suelta) for (const k of ['p', 'o']) c[k] = c[k].map((n, i) => n + d[i]);
    for (const x of [...(reparto.osos ?? []), ...(reparto.cosas ?? [])]) x.p = x.p.map((n, i) => (n === null ? null : n + d[i]));
  }
  reparte(reparto);
  vuelta.value = q.vuelta === undefined ? 0 : (q.t - q.vuelta) * (3.1 - 2.2);
  v.ponIncursion(q.horas?.[0] === 'incursion'); // (501) la noche de «Doomsday»
  armado.cam.near = q.cerca ?? 0.5; // «cerca»: desde qué distancia se ve (deja fuera la orilla de este lado)
  // (852) «astro»: en qué punto del lienzo de la portada quedan el sol o la luna de esta foto, para que el borde no los corte. Con la hora ya no se mueven.
  const deLaHora = q.astro && LISTAS[q.horas[0]], suyo = deLaHora?.astroEn;
  if (deLaHora) deLaHora.astroEn = hacia(...q.astro);
  v.cuadro(q);
  if (deLaHora) deLaHora.astroEn = suyo;
  // El valle mueve sus propias lámparas en cada cuadro: con «firmes», las de la foto se ponen después y se vuelve a pintar.
  if (reparto.firmes) { for (const [i, ...l] of reparto.lamparas) LAMPARAS[i].set(...l); armado.r.render(armado.e, armado.cam); }
  if (!q.capas) return lienzo.toDataURL('image/png');
  const { e, r, cam } = armado, [cerca, lejos] = [cam.near, cam.far];
  const luz = U.uFaroles.value, laminas = q.capas.map(({ de = cerca, a = lejos, cielo = false, solo, todo, con = [], luces, t, tren, p = q.p, o = q.o, fov = q.fov }) => {
    if (t !== undefined) v.cuadro({ ...q, t });
    cam.position.set(...p);
    cam.fov = fov;
    cam.lookAt(...o);
    const vuelve = [], quita = (o) => { if (o.visible) { o.visible = false; vuelve.push(o); } };
    const suyos = solo && new Set(solo.map((i) => puestosDe[i])), estos = new Set(con.map((i) => puestosDe[i]));
    if (luces !== undefined) U.uFaroles.value = luces;
    if (todo) UC.uAstroR.value = UC.uLuna.value > 0.5 ? 0 : UC.uAstroR.value; // la luna la pone la app, con la fase de hoy
    for (const o of e.children) {
      if (o.isLight) continue;
      if (tren && Boolean(o.userData.va) === (tren === 'sin')) { quita(o); continue; }
      if (todo ? puestosDe.includes(o) && !estos.has(o) : solo ? !suyos.has(o) : (puestosDe.includes(o) || (!cielo && o === e.children[0]) || (!cielo && (o === e.children[1] || o === e.children[2])))) quita(o);
    }
    // Los halos suman luz sobre lo de atrás: sin nada atrás serían cuadros negros. El agua no se deja cortar.
    if (todo) r.shadowMap.needsUpdate = true;
    if (!cielo && !todo) e.traverse((o) => { if (o.material?.blending === T.AdditiveBlending || o.getReflectionCamera) quita(o); });
    cam.near = de;
    cam.far = a;
    cam.updateProjectionMatrix();
    r.setClearColor(0x000000, 0);
    r.clear();
    r.render(e, cam);
    for (const o of vuelve) o.visible = true;
    U.uFaroles.value = luz;
    return lienzo.toDataURL('image/png');
  });
  cam.near = cerca;
  cam.far = lejos;
  cam.updateProjectionMatrix();
  return laminas;
};
/** (656) A quién se le tapa la cara en la foto que se acaba de tomar: [quién, cuánto, qué lo tapa]. Como caras.mjs, pero desde la cámara de la foto y con todo lo sólido de la escena. */
const CARA = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 2; j++) { const g = i * 0.24, e = j * 0.21; CARA.push(new T.Vector3(30 * Math.sin(g) * Math.cos(e), 22 + 26.5 * Math.sin(e), 1 + 28 * Math.cos(g) * Math.cos(e))); }
window.caras = (de) => {
  const { e, r } = armado, cam = armado.cam.clone(), AL = Math.round(1200 / cam.aspect), RT = new T.WebGLRenderTarget(1200, AL), pix = new Uint8Array(1200 * AL * 4), q = new T.Vector3(), quita = [], sale = [];
  const suyos = puestosDe.map((o) => [...hechos].find(([, x]) => x.obj === o)).filter(Boolean).map(([k, x]) => ({ quien: k, huesos: x.huesos, obj: x.obj })), osos = [...armado.osos.todos.filter((o) => o.obj.visible && o.obj.parent?.visible !== false), ...suyos].map((o) => {
    const m = o.huesos[2].matrixWorld; return { quien: o.quien, m, k: new T.Vector3().setFromMatrixScale(m).x * 100, centro: new T.Vector3(0, 22, 1).applyMatrix4(m), frente: new T.Vector3(0, 0, 1).transformDirection(m) };
  });
  e.traverseVisible((o) => { const m = [o.material].flat()[0]; if (m && (m.transparent || m.blending === T.AdditiveBlending || o.isPoints || o.isSprite || o.isLine)) quita.push(o); });
  for (const o of quita) o.visible = false;
  const antes = [e.background, e.fog, r.getClearColor(new T.Color()), r.getClearAlpha(), r.shadowMap.autoUpdate], hondo = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  e.background = null; e.fog = null; e.overrideMaterial = hondo; r.shadowMap.autoUpdate = false; r.setClearColor('#ffffff', 1);
  r.setRenderTarget(RT); r.clear(); r.render(e, cam); r.readRenderTargetPixels(RT, 0, 0, 1200, AL, pix); r.setRenderTarget(null);
  e.overrideMaterial = null; [e.background, e.fog] = antes; r.setClearColor(antes[2], antes[3]); r.shadowMap.autoUpdate = antes[4];
  for (const o of quita) o.visible = true;
  for (const x of osos) {
    const alla = cam.position.clone().sub(x.centro), lejos = alla.length(), ancho = (60 * x.k * 0.01) / lejos / (2 * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect);
    if (alla.normalize().dot(x.frente) < 0.3 || ancho < 0.012) continue; // de espaldas, o más chico que un botón
    let n = 0, tapan = 0, delante = 0;
    for (const c of CARA) {
      q.copy(c).applyMatrix4(x.m); const suyo = -q.clone().applyMatrix4(cam.matrixWorldInverse).z; q.project(cam);
      const i = (Math.round((q.y * 0.5 + 0.5) * AL) * 1200 + Math.round((q.x * 0.5 + 0.5) * 1200)) * 4; if (Math.abs(q.x) >= 0.999 || Math.abs(q.y) >= 0.999 || Math.abs(q.z) > 1) continue;
      n++; const z = (pix[i] / 255) * (255 / 256) + (pix[i + 1] / 255) * (255 / 65536) + (pix[i + 2] / 255) * (255 / 16777216), d = (cam.near * cam.far) / (cam.far - z * (cam.far - cam.near));
      if (d < suyo - 0.24 * x.k) { tapan++; delante += d; }
    }
    if (!n || tapan / n < de) continue;
    // El oso más pegado a la línea que va de la cámara a su cara, si está a la distancia de lo que la tapa.
    const rayo = new T.Ray(cam.position.clone(), x.centro.clone().sub(cam.position).normalize()), otro = osos.filter((y) => y !== x && Math.abs(y.centro.distanceTo(cam.position) - delante / tapan) < 1.1 * y.k && rayo.distanceToPoint(y.centro) < y.k).sort((y, u) => rayo.distanceToPoint(y.centro) - rayo.distanceToPoint(u.centro))[0];
    sale.push([x.quien, tapan / n, otro?.quien ?? 'algo a ' + Math.round(lejos - delante / tapan) + ' m delante']);
  }
  RT.dispose(); hondo.dispose();
  return sale;
};
window.donde = (k) => v.donde(k);
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
const HORAS = { amanecer: 'amanecer', dia: 'dia', atardecer: 'tarde', noche: 'noche' }, { SOLO = '' } = process.env;
/** (764) Donde salen los tres en su manta sale también el más chico, y desde que cae la noche, Puppy. Con `hermanos: null` en su `dia`, los tres solos. */
const A_LAS = { dia: 11.7586, tarde: 17.9494, noche: 20.013, amanecer: 7.2 };
const arribaTodos = (t) => { const { sin = [], vacio } = t.foto.reparto ?? {}; return 'hermanos' in (t.dia ?? {}) || vacio || sin === 'todos' || sin.includes('guia') ? t : { ...t, dia: { hora: A_LAS[t.foto.horas?.[0]] ?? 12, ...t.dia, hermanos: { f: '2026-11-18', ratos: [['descansan', 0, 24]] } } }; };
const tomas = JSON.parse(await readFile(lista, 'utf8')).map(alModo).flatMap((t) => (t.cada ? [{}, ...(t.cada.navidad ? [{ navidad: true }] : [])].flatMap((d) => (t.cada.horas ?? Object.keys(HORAS)).map((h) => ({ ...t, nombre: `${t.nombre}-${h}${d.navidad ? '-navidad' : ''}`, dia: { ...t.dia, ...d }, foto: { ...t.foto, horas: [HORAS[h]] } }))) : [t])).filter((t) => t.nombre.match(SOLO)).map(arribaTodos);
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.setDefaultTimeout(180000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 900)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  if (!(await p.evaluate(() => Boolean(window.toma)))) throw new Error('El valle no arrancó: el error está arriba.');
  await p.waitForFunction(() => window.listo);
  let antes = '';
  for (const { nombre, an, al, dia = {}, foto, traza, plano } of tomas) {
    const clave = JSON.stringify([an, al, dia, Boolean(foto.capas), foto.pie, Boolean(foto.lugar)]);
    if (clave !== antes) await p.evaluate((q) => window.abre(...q), [an, al, dia, Boolean(foto.capas), foto.pie, Boolean(foto.lugar)]);
    antes = clave;
    const url = await p.evaluate((q) => window.toma(q), foto), guarda = (n, u) => writeFile(resolve(carpeta, `${n}.png`), Buffer.from(u.split(',')[1], 'base64'));
    if (Array.isArray(url)) for (const [i, u] of url.entries()) await guarda(`${nombre}-${i}`, u);
    else await guarda(nombre, url);
    if (process.env.CARAS) for (const [quien, cuanto, que] of await p.evaluate((x) => window.caras(x), Number(process.env.CARAS) < 1 ? Number(process.env.CARAS) : 0.2)) console.log(`  ${nombre}: a ${quien} le tapa el ${Math.round(cuanto * 100)} % de la cara ${que}`);
    if (traza) await writeFile(resolve(carpeta, `${nombre}.json`), JSON.stringify(await p.evaluate(([a, m, f]) => window.traza(a, m, f), [traza, [an, al], foto])));
    if (plano) await writeFile(resolve(carpeta, `${nombre}-plano.json`), JSON.stringify(await p.evaluate((a) => window.plano(a), [an, al])));
  }
  console.log(`${tomas.length} fotos en ${resolve(carpeta)}`);
} finally { await b.close(); }
