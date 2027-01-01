// (622) La maqueta: el valle entero sobre una mesa, para girarlo la vuelta completa y acercarse. Son las mismas piezas de siempre, a la hora de siempre y
// con todos en lo suyo; aquí se cambia lo que el borde corta (el suelo, el bosque, el puente), se guarda lo que no cabe en una mesa (el cielo, los
// cerros, el lago con su espejo, el faro) y se pone lo de una maqueta: el canto de tierra, el agua de resina, la mesa y un cuarto en penumbra. Se arma la
// primera vez que alguien la abre. Hasta entonces no pesa nada, y al salir todo vuelve a su sitio.
import * as T from 'three';
import { despejador } from './despeje.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { enEstacion } from './anden.js';
import { losaDePlaza } from './calle-del-prado.js';
import { enCirco } from './circo.js';
import { enEscuela, enLosas } from './escuela.js';
import { hay, trae } from './aparte.js';
import { fondos } from './fondos.js';
import { enHuerto } from './huerto.js';
import { aguacero, algodon } from './maqueta-cielo.js';
import { alBorde, BORDE, cabe, canto, CENTRO, contorno, fondoDeAtras, HONDO, materialCanto, parte, resina, soloDonde, TALLA_VELERO, velero } from './maqueta-corte.js';
import { BORDE_FARO, cantoDelFaro, mudaElFaro } from './maqueta-faro.js';
import { SUYA } from './maqueta-suya.js';
import { mate, RUIDO, U } from './materiales.js';
import { enSolar } from './obra.js';
import { boca } from './otra-orilla.js';
import { materialSuelo } from './suelo.js';
import { enElCable, estorba as bajoElCable } from './teleferico.js';
import { enMilpa } from './temporada.js';
import { AGUA, altura, LIMITE } from './terreno.js';
import { enVia, VIA } from './tren.js';
import { mezcla, paso, ruido, tope } from './util.js';
import { enClaro } from './visitas.js';

const { abs, atan2, cos, exp, floor, hypot, max, min, PI, sin, tan } = Math;
const [CX, CZ] = CENTRO;
/** El túnel por donde el tren entra y sale de la mesa: su boca, y desde dónde ya no se ve. */
const BOCA = -86.2, ADENTRO = BOCA - 5.6;
/** Las sombras, del tamaño de la mesa: dónde se miran, desde qué lejos y hasta dónde llegan. */
export const ALCANCE_MAQUETA = [[CX, 0, CZ], 330, { left: -170, right: 170, top: 150, bottom: -150, near: 20, far: 680 }];

/** Lo que tapa una capa: la cámara no la mira, la prenda o la apague quien sea. */
const GUARDADO = 31;

/** La loma del túnel: ancha y con zacate, cortada por el borde. Hacia el valle cae casi a plomo, como tajada para la vía. */
function alturaPeña(x, z) {
  const u = max(0, x - (BOCA - 7.5)) / 11, w = (z - 31.2) / 19, r = hypot(u, w) + (ruido(x * 0.13, z * 0.13) - 0.5) * 0.24;
  return -5.6 + (VIA + 13.6) * paso(1.06, 0.24, r) ** 0.85 + (ruido(x * 0.3 + 3, z * 0.3) - 0.5) * 1.6 * paso(1.1, 0.6, r);
}
/** Los pinos de la loma: [x, z, talla]. */
const copa = [[-97.2, 27.4, 1.15], [-98.4, 33.8, 1.4], [-95.4, 38.2, 1.0], [-93.9, 30.8, 0.85], [-98.6, 42.4, 1.2], [-96.6, 22.6, 0.9], [-92.4, 35.2, 0.72]];
function peña() {
  const n = 40, m = 54, x0 = BORDE.x0 - 3, ancho = 28, z0 = 4, largo = 54, pos = [], zona = [], ix = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const x = x0 + (i / n) * ancho, z = z0 + (j / m) * largo, y = alturaPeña(x, z);
    pos.push(x, abs(z - 31.2) < 2.9 && x > BOCA - 1.2 ? min(y, VIA - 2.5) : y, z);
    zona.push(paso(AGUA + 0.9, AGUA + 0.3, y), 0, 0, 0);
    if (i < n && j < m) { const q = i * (m + 1) + j; ix.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('zona', new T.Float32BufferAttribute(zona, 4));
  g.setAttribute('sendero', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

const MADERA = `
  // La veta corre a lo largo de cada tabla; la zona dice de cuál es y hacia dónde va.
  vec2 q = vV.z > .5 ? vMundo.zx : vMundo.xz; if (abs(nm.y) < .5) q = vec2(abs(nm.x) > .5 ? vMundo.z : vMundo.x, vMundo.y*1.0);
  float tabla = floor(q.y/vV.x), s = azar1(vec2(tabla, floor(vV.y + .5))), u = q.x*.030 + s*40., v = q.y*.55 + s*9.;
  // De lejos, la veta fina se apaga: si no, hormiguea.
  float veta = ruido(vec2(u*1.5, v + 1.7*ruido(vec2(u*2.2, v*.35)))), cerca = 1. - smoothstep(110., 330., distance(vMundo, cameraPosition)), fina = mix(.5, ruido(vec2(q.x*.12 + s*7., q.y*1.6)), cerca);
  vec3 c = diffuseColor.rgb*(.86 + .22*s)*(.84 + .28*veta)*(.94 + .12*fina); c = mix(c, c*vec3(.66, .58, .52), smoothstep(.55, .95, abs(sin((v*.55 + veta*2.2)*1.7)))*.28);
  c *= 1. - .62*smoothstep(.5 - .35/vV.x, .5, abs(fract(q.y/vV.x) - .5))*step(.5, nm.y);
  diffuseColor.rgb = c;`;
/** La mesa y el marco donde va encajada la maqueta. `veta`: el ancho de la tabla, cuál es y si corre de lado (1). */
function madera() {
  const partes = [], pone = (g, color, veta) => {
    const n = g.attributes.position.count, C = new T.Color(color), c = new Float32Array(n * 3), v = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { C.toArray(c, i * 3); v.set(veta, i * 3); }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('veta', new T.BufferAttribute(v, 3));
    g.deleteAttribute('uv');
    partes.push(g.index ? g.toNonIndexed() : g);
  };
  const forma = (l) => new T.Shape(l.map(([x, z]) => new T.Vector2(x, -z)));
  /** Una pieza con el contorno de la maqueta, `mas` metros más ancha, entre dos alturas y con el canto vivo quitado. */
  const placa = (mas, y0, y1, color, veta, bisel = 0.7, hueco = null, B = BORDE) => {
    const s = forma(contorno(mas - bisel, 9, B));
    if (hueco !== null) s.holes.push(new T.Path(contorno(hueco, 9, B).map(([x, z]) => new T.Vector2(x, -z)).reverse()));
    pone(new T.ExtrudeGeometry(s, { depth: y1 - y0 - bisel * 2, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 1 }).rotateX(-PI / 2).translate(0, y0 + bisel, 0), color, veta);
  };
  for (const [B, k] of [[BORDE, 1], [BORDE_FARO, 0.6]]) {
    placa(5.2 * k, HONDO - 6.4, HONDO - 1.6, SUYA.marco[0], [90, 1, 0], 0.9, null, B);
    placa(3.0 * k, HONDO - 1.8, HONDO + 1.5, SUYA.marco[1], [90, 2, 0], 0.5, -0.2, B);
  }
  // La mesa: tablas anchas y las esquinas redondas.
  const w = 212, d = 196, r = 46, l = [];
  for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let i = 0; i <= 10; i++) { const a = a0 + (i / 10) * (PI / 2); l.push([CX + sx * (w - r) + cos(a) * r, CZ + sz * (d - r) + sin(a) * r]); }
  pone(new T.ExtrudeGeometry(forma(l), { depth: 7, bevelSize: 1.6, bevelThickness: 1.6, bevelSegments: 3, curveSegments: 1 }).rotateX(-PI / 2).translate(0, HONDO - 6.4 - 8.6, 0), SUYA.marco[2], [27, 3, 0]);
  const g = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'color', 'veta']) g.setAttribute(k, new T.BufferAttribute(Float32Array.from(partes.flatMap((p) => [...p.attributes[k].array])), 3));
  const m = new T.Mesh(g, mate({}, { cabezaV: 'attribute vec3 veta; varying vec3 vV;', vertice: 'vV = veta;', cabeza: `varying vec3 vV;\n${RUIDO}`, color: MADERA, seco: true, brillo: 'float gris = dot(outgoingLight, vec3(.3, .5, .2)); outgoingLight = mix(outgoingLight, gris*vec3(1.45, 1., .62), .55)*mix(1., .66, smoothstep(110., 250., length(vMundo.xz - vec2(1., 24.))));' }));
  m.receiveShadow = m.castShadow = true;
  return m;
}
/** El cuarto: ni paredes ni muebles, solo la luz de la hora, más clara a la altura de la mesa. */
function cuarto() {
  const m = new T.Mesh(new T.SphereGeometry(1400, 24, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { uPared },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    // Una pared con luz: clara detrás de la pieza, y apenas más honda hacia el techo y hacia el piso.
    fragmentShader: `varying vec3 vD; uniform vec3 uPared;
      void main(){
        float y = normalize(vD).y; vec3 c = uPared*(1. - .20*smoothstep(-.30, -1., y) - .16*smoothstep(-.05, .75, y));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  m.position.set(CX, 0, CZ);
  m.renderOrder = -20;
  m.frustumCulled = false;
  return m;
}

// ── Hasta dónde se puede acercar la cámara ──
const CELDA = 3, X0 = BORDE.x0 - 90, Z0 = BORDE.z0 - 90, NX = Math.ceil((BORDE.x1 - BORDE.x0 + 180) / CELDA), NZ = Math.ceil((BORDE.z1 - BORDE.z0 + 180) / CELDA);
/** Lo más alto que hay en cada sitio (techos, copas, el tren, el cable), con holgura y sin escalones: la cámara nunca baja de ahí. */
function techos(e, troncos) {
  let h = new Float32Array(NX * NZ).fill(AGUA);
  const alza = (x, y, z) => { const i = floor((x - X0) / CELDA), j = floor((z - Z0) / CELDA); if (i >= 0 && j >= 0 && i < NX && j < NZ && y > h[j * NX + i]) h[j * NX + i] = y; };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + (i + 0.5) * CELDA, z = Z0 + (j + 0.5) * CELDA; if (alBorde(x, z) > -3) alza(x, altura(x, z) + 3.4, z); } // y la talla de un oso
  for (const [x, y, z, s] of troncos) alza(x, y + 4.5 * s, z);
  for (let i = 0; i <= 80; i++) { const p = enVia(i / 80), q = enElCable(i / 80); alza(p.x, VIA + 4.6, p.z); alza(q.x, q.y + 0.6, q.z); }
  const v = new T.Vector3();
  e.traverseVisible((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.material.isShaderMaterial || o.userData.mesa) return;
    const P = o.geometry.attributes.position;
    if (!P || P.count < 40) return;
    for (let i = 0; i < P.count; i += 4) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (v.y < 62) alza(v.x, v.y, v.z); }
  });
  for (const suma of [true, true, false, false]) { // dos veces lo más alto de alrededor; después, el promedio
    const s = new Float32Array(h.length);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      let a = suma ? -99 : 0, n = 0;
      for (let b = max(0, j - 1); b <= min(NZ - 1, j + 1); b++) for (let c = max(0, i - 1); c <= min(NX - 1, i + 1); c++) { const y = h[b * NX + c]; if (suma) a = max(a, y); else a += y; n++; }
      s[j * NX + i] = suma ? a : a / n;
    }
    h = s;
  }
  return (x, z) => {
    const a = tope((x - X0) / CELDA - 0.5, 0, NX - 1.001), b = tope((z - Z0) / CELDA - 0.5, 0, NZ - 1.001), i = floor(a), j = floor(b), u = a - i, w = b - j, y = (p, q) => h[q * NX + p];
    return mezcla(mezcla(y(i, j), y(i + 1, j), u), mezcla(y(i, j + 1), y(i + 1, j + 1), u), w) + 1.6;
  };
}

/** Los lugares a los que se acerca uno con el teclado: la plaza, la escuela, la laguna, la cumbre, el andén, la playa, el bosque de atrás y el del naciente. */
const SITIOS = [[-42, 101], [16, 76], [44, 100], [20, 6], [-62, 34], [-60, -44], [34, -62], [82, 70]];
/** El color de la pared, según la hora (horas.js: `cuarto`). */
const uPared = { value: new T.Color() };
/** Lo que tiene que caber: la bandeja, el filo del suelo y la bandera de la cumbre. */
const ORILLAS = [...contorno(5.2, 3).flatMap(([x, z]) => [[x, HONDO - 6.4, z], [x, HONDO + 1.5, z]]), ...contorno(0, 3).map(([x, z]) => [x, 0, z]), [22, 67, 0]].map((q) => new T.Vector3(...q)), FARO = new T.Vector3((BORDE_FARO.x0 + BORDE_FARO.x1) / 2, 18, (BORDE_FARO.z0 + BORDE_FARO.z1) / 2);
/** (904) Y lo que un mapa le ponga alrededor (el frasco de las islas), si la pantalla es ancha: de pie, la pieza quedaría chiquita. */
const CABE = (SUYA.cabe ?? []).map((q) => new T.Vector3(...q));
/** Desde dónde se mira al llegar: por el lado de la portada y un poco de esquina, tan cerca como quepa la pieza entera. `as`: ancho entre alto; `arriba` y
 * `abajo`: lo que dejan libre el cartel y la barra, en partes del alto; `gira`: desde qué lado, si ya se le dio la vuelta. Se mira siempre al eje de la mesa, para que al girar no se vaya de lado. */
export function mirada(as, [arriba, abajo] = [0.03, 0.03], gira = null) {
  const u = paso(0.5, 1.5, as), fov = mezcla(38, 27, u), k = tan((fov * PI) / 360), g = gira ?? mezcla(0.3, 0.46, u), cae = mezcla(0.8, 0.6, u), o = new T.Vector3(CX, 0, CZ + 6), q = new T.Vector3();
  const de = new T.Vector3(sin(g) * cos(cae), sin(cae), cos(g) * cos(cae)), lado = new T.Vector3(cos(g), 0, -sin(g)), alza = new T.Vector3().crossVectors(de, lado), medio = abajo - arriba, alto = 2 - 2 * (arriba + abajo);
  const todo = as > 1 ? [...ORILLAS, FARO, ...CABE] : ORILLAS; // de pie, el faro se descubre al girar
  let L = 600;
  for (let i = 0; i < 16; i++) {
    let x = 0, y0 = 9, y1 = -9;
    for (const c of todo) { q.copy(c).sub(o); const h = (L - q.dot(de)) * k, y = q.dot(alza) / h; x = max(x, abs(q.dot(lado)) / (h * as)); y0 = min(y0, y); y1 = max(y1, y); }
    o.y += (((y0 + y1) / 2 - medio) * L * k) / cos(cae);
    L *= max(x / 0.95, (y1 - y0) / alto);
  }
  return { p: o.clone().addScaledVector(de, L), o, fov, aire: 0 };
}

/** Lo mismo, al llegar: si el cartel llega hasta `izq` (en partes del alto), se da un poco más de vuelta hasta que la pieza del faro queda a su derecha. */
function llegada(as, [arriba, abajo, izq = 0]) {
  let v = mirada(as, [arriba, abajo]);
  const libra = () => {
    const l = v.p.distanceTo(v.o), de = v.p.clone().sub(v.o).divideScalar(l), k = tan((v.fov * PI) / 360), lado = new T.Vector3(de.z, 0, -de.x).normalize();
    return [BORDE_FARO.x0 - 3, BORDE_FARO.x1 + 3].every((x) => [BORDE_FARO.z0 - 3, BORDE_FARO.z1 + 3].every((z) => { const q = new T.Vector3(x, 0, z).sub(v.o); return (q.dot(lado) / ((l - q.dot(de)) * k) + as) / 2 > izq; }));
  };
  for (let g = 0.5; izq && g < 1 && !libra(); g += 0.04) v = mirada(as, [arriba, abajo], g);
  return v;
}

/**
 * @param {{ e: T.Scene, cam: T.PerspectiveCamera, ctl: any, rel: T.Light, suelo: T.Mesh, veg: T.Object3D, pue: T.Object3D, via: T.Object3D, tren: T.Object3D, laguna: T.Object3D, lago: any, faro: T.Group,
 *   fuera: T.Object3D[], quieto: () => boolean, aire: () => number[], estorba?: () => ((x: number, z: number, r: number) => boolean) | null }} op `estorba`: lo sembrado que quitan las casas nuevas (631); `fuera`: lo que no cabe en una mesa; `aire`: lo que tapan arriba, abajo y a la izquierda el cartel y la barra
 */
export function maqueta({ e, cam, ctl, rel, suelo, veg, pue, via, tren, laguna, lago, faro, fuera, quieto, aire, estorba }) {
  const G = new T.Group(), copias = [], apagadas = [], antes = new Map(), libre1 = {};
  /** @type {ReturnType<typeof despejador> | null} */
  let clarea = null;
  let armada = false, dentro = false, techo = null, llueve = null, nubes = null, gira = 0, hace = 99, llega = 1, desde = 0, cabe0 = 1, centro = 0, suya = false;
  G.visible = false;
  /** Todo lo que estorba un árbol: el claro de los animales, la milpa, la escuela, el circo, la vía… */
  const ocupado = (x, z, r) => enClaro(x, z, r) || enMilpa(x, z, r) || enEscuela(x, z, r, true) || enLosas(x, z) || enSolar(x, z, r) || enHuerto(x, z, r) || enCirco(x, z, r) || enEstacion(x, z, r) || bajoElCable(x, altura(x, z), z, r, 5) || (z > 14 && z < 40 && x < -26);

  /** Arma la maqueta por pasos, de menos de lo que dura un tirón cada uno: se reparten en cuadros (`alista`) o van todos seguidos (`prepara`). */
  function* arma() {
    e.updateMatrixWorld();
    // El suelo, con el fondo del lago que le falta atrás, y la peña del túnel.
    const a = parte(suelo.geometry.userData.entera ?? suelo.geometry);
    yield;
    const b = parte(fondoDeAtras(LIMITE.z0)), c = parte(peña()), mat = /** @type {T.Material} */ (suelo.material);
    yield;
    const tierra = [a, b].map(({ g }) => new T.Mesh(g, mat)), roca = new T.Mesh(c.g, SUYA.loma?.(c.g) ?? materialSuelo({ cen: new T.Vector3(BOCA - 8, 22, 31), nieve: 99, roca: 99 }));
    const tunel = new T.Mesh(boca(BOCA, 31.2, 8), mate()), corte = new T.Mesh(mergeGeometries([canto([...a.tramos, ...b.tramos], c.tramos), cantoDelFaro()]), materialCanto({ uAgua: lago.material.uniforms.uAgua, uAguaBaja: lago.material.uniforms.uAguaBaja, uBrillo: lago.material.uniforms.uBrillo, uSeca: U.uSeca }));
    for (const m of [...tierra, roca, tunel, corte]) m.castShadow = m.receiveShadow = true;
    corte.material.shadowSide = T.DoubleSide; // sin él, el sol pasaría por debajo del suelo y daría en la mesa
    yield;
    const mesa = madera();
    mesa.userData.mesa = true;
    yield;
    const plaza = new T.Mesh(losaDePlaza(BORDE.x0 + 0.02), pue.userData.plaza.material);
    plaza.receiveShadow = true;
    llueve = aguacero();
    nubes = algodon();
    // Lo que el borde corta: del bosque, lo que cabe entero; del puente, hasta la peña.
    veg.traverse((o) => { if (!o.isInstancedMesh) return; const n = cabe(o, 0.95, (x, y, z) => !(x < BOCA + 1 && z < 45 && z > 17)); if (n) { copias.push(n); apagadas.push(o); } });
    via.traverse((o) => { if (!o.isMesh || o.geometry.attributes.position.count < 60) return; const n = soloDonde(o, (x) => x > BOCA - 3); copias.push(n); apagadas.push(o); });
    apagadas.push(suelo, pue.userData.plaza);
    yield;
    const plantados = [...veg.userData.troncos, ...veg.userData.bajos].map(([x, , z, s]) => ({ x, z, r: s * 0.9 })), bosque = hay('espalda')?.bosqueDeAtras(plantados, ocupado, copa.map(([x, z, s]) => [x, alturaPeña(x, z), z, s])) ?? new T.Group(); // (874) si no llegó, la espalda queda en pasto
    bosque.userData.troncos ??= [];
    yield;
    const patios = fondos();
    yield;
    clarea = despejador(bosque);
    G.add(...tierra, roca, tunel, corte, mesa, cuarto(), llueve, nubes, resina(lago, [BORDE, BORDE_FARO]), bosque, ...patios, plaza, ...copias, ...(SUYA.adorno?.([[BORDE, 1], [BORDE_FARO, 0.6]], HONDO + 1.5) ?? []));
    e.add(G);
    G.updateMatrixWorld(true);
    mudaElFaro(faro, true);
    techo = techos(e, [...veg.userData.troncos, ...bosque.userData.troncos].filter(([x, , z]) => alBorde(x, z) > 0));
    mudaElFaro(faro, dentro);
    armada = true;
  }
  const pasos = arma();
  /** Lo que falte, de una vez. */
  function prepara() { while (!pasos.next().done); }
  /** @type {Promise<void> | null} */
  let lista = null;
  /** Lo mismo sin detener la pantalla: un paso y un respiro, y al final los sombreadores, de pocos en pocos. Pedirla otra vez da la misma promesa.
   * @param {(l: T.Object3D[]) => Promise<unknown>} compila */
  const alista = (compila) => (lista ??= (async () => {
    const respira = () => new Promise((f) => { setTimeout(f, 6); }), l = [], van = [];
    await Promise.race([trae('espalda').catch(() => {}), new Promise((f) => { setTimeout(f, 3000); })]); // con mala red, sale sin ese bosque
    for (; !pasos.next().done; ) await respira();
    G.traverse((o) => { if (/** @type {any} */ (o).material) l.push(o); });
    for (; l.length; await respira()) van.push(compila(l.splice(0, 4)));
    await Promise.all(van);
  })());
  /** Esconde una pieza y lo que cuelgue de ella, sin tocar su `visible`: de eso se ocupa quien la mueve. */
  const guarda = (o) => o.traverse((h) => { if (!antes.has(h)) { antes.set(h, [h.layers.mask, h.castShadow]); h.layers.set(GUARDADO); h.castShadow = false; } });
  function ve(si) {
    if (si === dentro) return;
    if (si && !armada) prepara();
    dentro = G.visible = si;
    U.uMesa.value = si ? 1 : 0;
    mudaElFaro(faro, si);
    for (const o of apagadas) o.visible = !si;
    if (si) {
      for (const c of copias) c.userData.copia?.();
      clarea?.(estorba?.() ?? null);
      for (const o of fuera) guarda(o);
      Object.assign(libre1, { minAzimuthAngle: ctl.minAzimuthAngle, maxAzimuthAngle: ctl.maxAzimuthAngle, minPolarAngle: ctl.minPolarAngle, maxPolarAngle: ctl.maxPolarAngle, minDistance: ctl.minDistance, maxDistance: ctl.maxDistance, near: cam.near });
      Object.assign(ctl, { minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, minPolarAngle: 0.12, maxPolarAngle: 1.36, minDistance: 26, maxDistance: 640 });
      cam.near = 2;
    } else {
      for (const [o, [capas, sombra]] of antes) { o.layers.mask = capas; o.castShadow = sombra; }
      antes.clear();
      const { near, ...topes } = libre1;
      Object.assign(ctl, topes);
      cam.near = near;
      rel.position.set(-0.7, 0.35, 0.6);
      gira = 0;
    }
    cam.updateProjectionMatrix();
  }
  // Al tocarla deja de girar sola; si nadie la toca un rato, sigue.
  ctl.addEventListener('start', () => { hace = 0; llega = 1; suya = true; });
  const S = new T.Spherical(), D = new T.Vector3();
  /** Da la vuelta a la cámara alrededor de lo que mira, `a` radianes, se acerca `k` veces y sube o baja `b` radianes. */
  function rueda(a, k = 1, b = 0) {
    S.setFromVector3(D.copy(cam.position).sub(ctl.target));
    S.theta += a; S.phi = tope(S.phi + b, ctl.minPolarAngle, ctl.maxPolarAngle); S.radius = tope(S.radius * k, ctl.minDistance, ctl.maxDistance);
    cam.position.setFromSpherical(S).add(ctl.target);
  }
  /** Lo que falta por mover de lo que se pidió con las teclas o los botones, hacia qué lugar se va, y a qué velocidad: arranca y frena suave, como un resorte. */
  const falta = { a: 0, b: 0, k: 0, x: CX, z: CZ }, va = { a: 0, b: 0, k: 0 }, RESORTE = 7;
  const para = () => { for (const q of ['a', 'b', 'k']) falta[q] = va[q] = 0; };
  function sigue(dt) {
    const paso1 = { a: falta.a, b: falta.b, k: falta.k }, t = ctl.target;
    if (abs(falta.a) + abs(falta.b) + abs(falta.k) + abs(va.a) + abs(va.b) + abs(va.k) < 0.002) { para(); return; }
    if (!quieto()) for (const q of ['a', 'b', 'k']) { const f = falta[q], c = va[q] - RESORTE * f, x = exp(-RESORTE * dt); paso1[q] = f - (f - c * dt) * x; va[q] = (va[q] - c * RESORTE * dt) * x; }
    const { a, b, k } = paso1;
    if (falta.k) { const v = 1 - exp(-abs(k) * 1.5), x = (falta.x - t.x) * v, z = (falta.z - t.z) * v; t.x += x; t.z += z; cam.position.x += x; cam.position.z += z; }
    rueda(a, exp(k), b);
    for (const q of ['a', 'b', 'k']) falta[q] -= paso1[q];
  }
  /** La cámara, donde se llega. */
  function pon(as) { const v = llegada(as, aire()); centro = v.o.y; cam.position.copy(v.p); cam.fov = v.fov; cam.updateProjectionMatrix(); ctl.target.copy(v.o); cabe0 = v.p.distanceTo(v.o); ctl.maxDistance = cabe0 * 1.25; para(); ctl.update(); return v; }
  return {
    grupo: G, alista, ve,
    /** Lo más abajo que puede estar la cámara en ese sitio. */
    alto: (x, z) => techo(x, z),
    /** Cambió la forma de la ventana (el teléfono se acostó): se ve lo mismo, más cerca o más lejos. Si nadie la ha movido, se acomoda como al llegar. */
    mide(as) { if (!suya && !gira) { pon(as); if (llega < 1) rueda(-0.55 * (1 - desde), 1.16 ** (1 - desde)); return; } const v = mirada(as, aire(), ctl.getAzimuthalAngle()), d = v.p.distanceTo(v.o); centro = v.o.y; ctl.maxDistance = d * 1.25; rueda(0, d / cabe0); cabe0 = d; cam.fov = v.fov; cam.updateProjectionMatrix(); },
    get dentro() { return dentro; },
    /** (622) Para el Modo ambiental: `v`, grados por segundo; 0, quieta. */
    gira(v) { gira = (v * PI) / 180; hace = 99; },
    /** Con las teclas o los botones: radianes hacia un lado y hacia arriba, y cuántas veces más lejos. Al acercarse va hacia el lugar que queda delante; al
     * alejarse, vuelve al centro. */
    empuja(a, b = 0, k = 1) {
      llega = 1; hace = 0; suya = true;
      falta.a = tope(falta.a + a, -2.2, 2.2); falta.b = tope(falta.b + b, -0.8, 0.8); falta.k = tope(falta.k + Math.log(k), -1.4, 1.4);
      if (k > 1) [falta.x, falta.z] = [CX, CZ];
      if (k < 1) [falta.x, falta.z] = SITIOS.reduce((m, q) => (hypot(q[0] - cam.position.x, q[1] - cam.position.z) < hypot(m[0] - cam.position.x, m[1] - cam.position.z) ? q : m));
    },
    /** Se acaba de abrir: la cámara llega dando un cuarto de vuelta despacio. */
    abre(as) { suya = false; const v = pon(as); llega = quieto() ? 1 : 0; desde = 0; hace = 99; if (!llega) rueda(-0.55, 1.16); ctl.update(); return v; },
    /** La cámara en cada cuadro: gira si toca, mira a ras del suelo que tiene delante y nunca se mete en una casa ni en un árbol. */
    encuadra(dt) {
      if (llega < 1) { llega = min(1, llega + dt / 2.6); const u = 1 - (1 - llega) ** 3, d = u - desde; desde = u; rueda(0.55 * d, 1.16 ** -d); }
      sigue(dt);
      hace += dt;
      if (gira && !quieto()) rueda(gira * dt * paso(8, 12, hace));
      const t = ctl.target, lejos = cam.position.distanceTo(t), centra = paso(230, 420, lejos) * (1 - exp(-dt * 1.6));
      // De lejos, la maqueta vuelve sola al centro.
      for (const [e, c] of /** @type {['x' | 'z', number][]} */ ([['x', CX], ['z', CZ + 6]])) { const v = (c - t[e]) * centra; t[e] += v; cam.position[e] += v; }
      t.set(tope(t.x, BORDE.x0 + 12, BORDE.x1 - 12), t.y, tope(t.z, BORDE.z0 + 14, BORDE.z1 - 12));
      // De cerca se mira a la altura de los osos; de lejos, al centro de la maqueta.
      const sube = (mezcla(max(altura(t.x, t.z), 0) + 2, centro, paso(70, 210, lejos)) - t.y) * (1 - exp(-dt * 3));
      t.y += sube; cam.position.y += sube;
      ctl.update(dt);
      const y = techo(cam.position.x, cam.position.z);
      if (cam.position.y < y) { cam.position.y = y; cam.lookAt(t); }
      this.luz(false);
    },
    /** La luz de relleno va con quien mira: por detrás de la montaña también se ve el tallado. */
    luz(cambia = true, h = null) {
      if (h) uPared.value.copy(h.cuarto);
      const a = atan2(cam.position.x - CX, cam.position.z - CZ) - 0.75;
      rel.position.set(sin(a), 0.42, cos(a));
      if (cambia) { U.uNieblaD.value = 0.00001; rel.intensity = max(rel.intensity, 0.55) * 1.35; } // a esta distancia, la bruma de siempre lo lavaría todo
    },
    /** Después de que cada quien se movió: el tren desaparece dentro de su túnel, y la lluvia solo cae sobre la mesa. */
    mueve(t) {
      const { piezas, humo } = tren.userData.taller, a = humo.instanceMatrix.array;
      for (const [g] of piezas) if (g.position.x < ADENTRO) g.visible = false;
      for (let i = 0; i < humo.count; i++) if (a[i * 16 + 12] < BOCA - 0.4) a[i * 16] = a[i * 16 + 5] = a[i * 16 + 10] = 0;
      const ve1 = laguna.userData.velero;
      [ve1.position.x, ve1.position.z, ve1.rotation.y] = velero(t);
      ve1.scale.setScalar(TALLA_VELERO);
      llueve.visible = U.uLluvia.value > 0.01;
      nubes.va(t, cam);
    },
  };
}
