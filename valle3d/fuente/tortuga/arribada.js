// (846) La arribada: dos noches de cada cuarto menguante, de agosto a octubre, muchas golfinas suben a la vez a poner sus huevos. Qué noches y a qué horas, en noches.js.
// Cada una hace lo mismo que Lola y con sus mismas cuentas (anidan.js: sePone): sube, hace su cama, abre el hoyo, pone, lo tapa y se va. Son un poco más chicas, para que quepan. Todas van en una sola malla y cada una trae su postura en sus atributos.
// Los carriles los busca `node valle3d/carriles-arribada.mjs`: con estos, ninguna toca a otra ni a una mata. Cada diez minutos vuelve a subir una por el mismo carril, cuando la huella de la anterior ya se borró.
import * as T from 'three';
import { simplifica } from '../../../app/static/detalle-3d.js';
import { camas, cuerpoDe, DE_LUNA, sePone } from './anidan.js';
import { visitaPor } from './anidan-dia.js';
import { sombritas } from './bajan-crias.js';
import { mate, RUIDO } from './materiales.js';
import { ARRIBAN, hayArribada, nocheDe } from './noches.js';
import { TORTUGAS } from './nombres.js';
import { pielDeMuchas } from './piel-de-tortuga.js';
import { AGUA } from './terreno.js';
import { hecho, Modelo, paso, tope } from './util.js';
import { piso } from './vida-playa.js';

const { cos, floor, max, sin } = Math, K = 'golfina';
/** Cada cuánto vuelve a subir una por el mismo carril, y su paso: más corto y más vivo que el de Lola, que es más grande. */
export const CADA = 600, SU_PASO = { juntas: false, avanza: 0.54, dura: 1.8, cada: 8, pausa: 2.4, jala: 1 };
/** De cada una: a qué segundo sale la primera vez, su talla al lado de la de Lola, por dónde sube y por dónde baja (sale de su nido). La primera es Lola. */
export const CARRILES = [
  [254, 0.71, [[2.1, 144.7], [6.3, 139.6], [9.8, 135.5], [16.9, 130], [20.6, 121.8]], [[13.6, 127.1], [9.7, 134.9], [6.5, 139.2], [2.5, 144.5]]],
  [324, 0.72, [[8.6, 145.7], [2.8, 143.4], [-2.4, 142], [-7.7, 129.3], [-9.8, 117.2]], [[-5.2, 127.2], [2, 136.2], [6, 139.8], [10.8, 144.3]]],
  [234, 0.77, [[1.7, 144.3], [7, 140.7], [11.7, 138], [17.1, 127.4], [21.8, 117.2]], [[14.4, 125.5], [11.2, 136.9], [6.6, 139.8], [1.4, 143.7]]],
  [36, 0.68, [[8.6, 145.7], [2.8, 143.4], [-2.4, 142], [-7.6, 131.9], [-10.6, 121.8]], [[-2.8, 127.2], [3.6, 134.2], [6.1, 139], [9.5, 144.6]]],
  [284, 0.66, [[-24.7, 164.9], [-24, 158.4], [-23.2, 153], [-27.6, 139.4], [-29.4, 126.4]], [[-28.3, 139.5], [-24.8, 153], [-24, 158.4], [-23.1, 164.9]]],
  [300, 0.71, [[-22.3, 165.5], [-24.9, 159.5], [-27.4, 154.7], [-26.7, 139.9], [-25, 126.4]], [[-28.4, 137.5], [-31.2, 150.2], [-36.1, 152.4], [-41.6, 155.5]]],
  [520, 0.72, [[10.5, 144.8], [4.9, 141.3], [0.3, 138.4], [-10.5, 132.4], [-20.6, 126.4]], [[-10.3, 132.9], [2.7, 135], [6.2, 139.1], [10.7, 143.8]]],
  [366, 0.74, [[9.2, 147.5], [3.9, 143.7], [-0.7, 141], [-5.4, 134.4], [-7.4, 126.4]], [[-2.2, 131.1], [2.7, 135.5], [6.3, 139.5], [10.8, 144.4]]],
  [567, 0.72, [[44, 147.5], [37.8, 145.6], [32.5, 144.6], [26.7, 133.9], [18.6, 126.4]], [[24.7, 135.9], [33, 144.9], [38.4, 145.2], [44.6, 146.4]]],
  [297, 0.74, [[1.8, 144.8], [7.5, 141.6], [12.3, 139.1], [15.7, 130.9], [23.2, 126.4]], [[17.8, 133.6], [13.8, 142.2], [8.9, 144.3], [3.2, 147.4]]],
  [270, 0.72, [[1.6, 144.6], [7.5, 141.6], [12.3, 139.1], [21.7, 131.1], [32.4, 126.4]], [[22.8, 133.5], [10.5, 136.7], [6.4, 140.2], [1.2, 144.2]]],
  [240, 0.73, [[-25.6, 165.8], [-23.3, 159.6], [-21.2, 154.7], [-20.4, 142.4], [-17.8, 131]], [[-24.9, 139.7], [-30.5, 150.6], [-35.8, 151.6], [-41.9, 153.5]]],
  [327, 0.77, [[-25.7, 165], [-24.1, 158.7], [-22.3, 153.6], [-25.9, 144.6], [-28.4, 135.8]], [[-27.5, 145.2], [-23.1, 154], [-24.2, 159.3], [-25.2, 165.8]]],
  [555, 0.68, [[10.4, 145.2], [4.8, 141.9], [0.3, 138.9], [-12.1, 136.3], [-24, 135.8]], [[-11.5, 134.8], [2, 136.2], [6, 139.8], [11.2, 143.6]]],
  [0, 0.78, [[10.5, 144.3], [4.5, 141.5], [-0.3, 139.1], [-7.3, 136.1], [-15.2, 135.8]], [[-6.3, 135.1], [3.3, 135.4], [6.5, 139.7], [10.8, 144.3]]],
  [267, 0.8, [[-22.3, 166], [-17.7, 161.6], [-13.4, 158.3], [-11, 146.8], [-10.8, 135.8]], [[-15.7, 144.7], [-20.6, 154], [-21.6, 159.3], [-23, 165.8]]],
  [285, 0.77, [[40.7, 157.5], [34.8, 155], [29.6, 153.4], [23.1, 145.2], [19.6, 135.8]], [[25.8, 143.7], [29.6, 153.9], [34.8, 155.5], [40.7, 157.9]]],
  [528, 0.76, [[-24.3, 166.1], [-22.5, 159.7], [-20.9, 154.6], [-18.4, 148], [-20, 140.6]], [[-22.9, 148.3], [-29.1, 153.4], [-34.3, 155], [-40.3, 157.3]]],
  [57, 0.7, [[-22.5, 165.4], [-18.4, 160.4], [-14.6, 156.6], [-14.1, 148.5], [-14, 140.6]], [[-18.8, 146.9], [-18.6, 154.5], [-19.7, 159.8], [-21.1, 166.3]]],
  [30, 0.79, [[44.9, 146], [38.4, 145.2], [33, 144.9], [28.4, 141], [22, 140.6]], [[28.2, 141.3], [33, 144.5], [38.4, 144.5], [45, 144.8]]],
];

/** Se ven de lejos y sobre arena del mismo tono: la luna les aclara el lomo, y de cerca apenas. */
const MAS_LUZ = 'if (uNoche > .01) { float lejos2 = smoothstep(30., 95., length(vMundo - cameraPosition)); outgoingLight += (diffuseColor.rgb*vec3(.55, .62, .74) + vec3(.030, .040, .055))*smoothstep(-.1, .8, nw.y)*mix(.18, .62, lejos2)*uNoche*(1. - brilla); }';
/** La visita de cada carril. */
export const visitasDe = (talla) => CARRILES.map(([de, t, sube, baja]) => { const nido = sube[sube.length - 1]; return { de, talla: talla * t, v: visitaPor({ nido, sube, baja: [nido, ...baja] }, 'frente', K, talla * t, SU_PASO) }; });
/** Cuántas veces sube alguien por ese carril en una arribada de `dura` segundos: la última tiene que alcanzar a irse. */
export const veces = ({ de, v }, dura) => max(0, floor((dura - 100 - v.T[6] - de) / CADA) + 1);
/** En qué va ese carril a los `t` segundos de empezada: los segundos que lleva su visita, o menos uno si no hay nadie. Se queda contando un rato más, mientras se borra la huella. */
export const enSuCarril = (c, t, dura) => { const q = t - c.de, n = floor(q / CADA); return q < 0 || n >= veces(c, dura) ? -1 : q - n * CADA; };

/** Las huellas de todas: el surco de la panza y, a los lados, las comas de las aletas, una y después la otra. Se borran antes de que suba la siguiente. */
function huellas(L, dura) {
  const p = [], por = [], cuando = [], de = [], I = [], A = [-1, -0.62, -0.32, 0, 0.32, 0.62, 1];
  for (const c of L) for (const [via, st, t0] of [[c.v.sube, c.v.a, 0], [c.v.baja, c.v.b, c.v.T[5]]]) {
    const n = floor(via.L / 0.5), W = 6.3 * c.talla, q0 = p.length / 3; let t = 0;
    for (let i = 0; i <= n; i++) {
      const d = (i / n) * via.L, [x, z, ry] = via.en(d); while (st.en(t).d < d - 2 * c.talla && t < st.tarda) t += 0.4;
      const seco = paso(AGUA + 0.02, AGUA + 0.14, piso(x, z)), borra = c.v.T[6] + 6 + 60 * tope((piso(x, z) - AGUA) / 1.4);
      for (const a of A) { const X = x + a * W * cos(ry), Z = z - a * W * sin(ry); p.push(X, piso(X, Z) + 0.024, Z); por.push(a * 6.3, d / st.p, seco); cuando.push(t0 + t + 0.6, borra); de.push(c.de, veces(c, dura)); }
      if (i) for (let k = 1; k < A.length; k++) { const b = q0 + i * A.length + k, m = A.length; I.push(b - m - 1, b - 1, b - m, b - m, b - 1, b); }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new Modelo(); hecho('seca', () => m.pon(g, '#ffffff'))(m);
  const G = m.geometria(); for (const [k, l, n] of [['por', por, 3], ['cuando', cuando, 2], ['desde', de, 2]]) G.setAttribute(k, new T.Float32BufferAttribute(l, n));
  const va = { value: 0 }, o = new T.Mesh(G, mate({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uVa: va } }, {
    cabezaV: 'attribute vec3 por; attribute vec2 cuando, desde; uniform float uVa; varying vec3 vPor;',
    vertice: `{ float q = uVa - desde.x, n = floor(q/${CADA}.), t = q - n*${CADA}.; vPor = vec3(por.xy, por.z*step(0., q)*step(n, desde.y - .5)*smoothstep(cuando.x, cuando.x + 1.2, t)*(1. - smoothstep(cuando.y, cuando.y + 14., t))); }`,
    cabeza: `varying vec3 vPor; ${RUIDO}`,
    color: `vec2 q = vPor.xy; q.x += (ruido(vec2(q.y*.45, 3.)) - .5)*1.1; float l = q.x > 0. ? 1. : -1., y = fract(q.y*.5 + (l > 0. ? .25 : .75)) - .5, x = abs(q.x) - 4.1, te = ruido(vMundo.xz*7.) - .5, ma = ruido(vMundo.xz*1.3);
      // La coma: donde se apoyó la aleta. Detrás de cada una queda un montoncito de arena clara, y en medio, un roce de la panza que va y viene.
      float coma = 1. - smoothstep(.45, 1.1, length(vec2((x + y*y*10.)/1.75, (y - .04*x)/.21)) + .5*te), monton = (1. - smoothstep(.3, 1.1, length(vec2((x + .3)/1.5, (y + .27)/.12)) + .6*te))*(1. - coma), surco = (1. - smoothstep(.7, 2.1, abs(q.x) + 1.5*te))*smoothstep(.22, .75, ma);
      diffuseColor.rgb *= mix(vec3(.44,.35,.23), vec3(1.05,.96,.76), monton); diffuseColor.a = vPor.z*max(max(coma*.66, surco*.26), monton*.42);` }));
  o.receiveShadow = true; o.renderOrder = 1; o.frustumCulled = false; return { o, pon: (t) => { va.value = t; } };
}

/** `compila` prepara lo nuevo sin detener la pantalla; `pide`, un cuadro más. */
export function arribada({ compila = async () => {}, pide = () => {} } = {}) {
  const G = new T.Group(), O = new T.Object3D(), V = new T.Vector3(); let hay = null, va = null, listo = false, toque = -99; O.rotation.order = 'YXZ'; G.visible = false;
  /** Con menos triángulos que Lola: son muchas y se ven de lejos. Se le enseña con la cabeza dos veces y media más grande, y así le cuida la cara. Va por ratos cortos, para que la pantalla no se detenga. */
  const menos = (g) => { const a = g.attributes, pos = Float32Array.from(a.position.array); for (let i = 0; i < pos.length; i += 3) { const k = 1 + 1.5 * paso(3.6, 4.6, pos[i + 2]); pos[i] *= k; pos[i + 1] *= k; pos[i + 2] = 3.6 + (pos[i + 2] - 3.6) * k; } const otras = Object.entries(a).filter(([k]) => !['position', 'normal', 'color', 'uv'].includes(k)).map(([, q]) => [q.array, q.itemSize]); return simplifica({ pos, indice: g.index?.array ?? null, nor: a.normal.array, col: a.color.array, cw: a.color.itemSize, ck: a.color.normalized ? 1 / 255 : 1, otras }, 0.06); };
  const arma = (dura, deUna) => {
    if (!va) { va = { C: cuerpoDe(K) }; if (!deUna) { pide(); return; } }
    if (!va.s) va.s = menos(va.C.g); for (const de = performance.now(); !va.ya && (deUna || performance.now() - de < 5);) { const r = va.s.next(); if (r.done) { va.ya = true; va.i = r.value; } } if (!va.ya) { pide(); return; }
    if (!va.L) { va.L = visitasDe(va.C.talla).map((c) => ({ ...c, C: { ...va.C, talla: c.talla } })); if (!deUna) { pide(); return; } }
    if (!va.hu) { va.hu = huellas(va.L, dura); if (!deUna) { pide(); return; } }
    if (!va.ca) { va.ca = camas(va.L.map((c) => [c.v, c.C]), piso); if (!deUna) { pide(); return; } }
    const { C, L } = va, g = new T.BufferGeometry(), n = L.length, at = {}; for (const [k, q] of Object.entries(C.g.attributes)) g.setAttribute(k, q); g.setIndex(va.i ? new T.BufferAttribute(va.i, 1) : C.g.index);
    for (const k of ['aCab', 'aAla0', 'aAla1', 'aTimon', 'aResto']) g.setAttribute(k, at[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4));
    const o = new T.InstancedMesh(g, pielDeMuchas(C.E, `${DE_LUNA} ${MAS_LUZ}`), n), so = sombritas(n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
    hay = { L, o, so, at, hu: va.hu, ca: va.ca, dura }; va = null; G.add(o, so, hay.hu.o, hay.ca.o); listo = deUna; if (!deUna) compila(G.children).then(() => { listo = true; pide(); });
  };
  const suelta = () => { for (const m of [hay.o, hay.so, hay.hu.o, hay.ca.o]) { m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } G.clear(); hay = null; };
  return {
    grupo: G,
    mueve(s, doce, hoy, deUna = false) {
      const w = hayArribada(nocheDe(hoy, doce)) ? ARRIBAN.find(([a, b]) => doce >= a - 60 && doce < b && (a < 43200) === (doce < 43200)) : null; G.visible = false;
      if (!w) { if (hay) suelta(); va = null; return; }
      if (!hay) arma(w[1] - w[0], deUna); if (!hay || !listo || doce < w[0]) return;
      const t = doce - w[0], { L, o, so, at, hu, ca, dura } = hay; G.visible = true; hu.pon(t);
      L.forEach((c, i) => {
        const e = enSuCarril(c, t, dura); ca.pon(i, e < 0 ? -1 : e); if (e < 0 || e >= c.v.T[6]) { O.scale.setScalar(0); O.position.set(c.v.nido[0], -4, c.v.nido[1]); O.updateMatrix(); o.setMatrixAt(i, O.matrix); so.setMatrixAt(i, O.matrix); return; }
        const si = s + i * 7.3, { a, pos, rot, flota, hondo } = sePone(c.v, e, c.C, K, si, piso), tk = i ? 99 : s - toque, oye = tk >= 0 && tk < 7 ? paso(0, 1.3, tk) * paso(6.6, 4.6, tk) : 0;
        at.aCab.setXYZW(i, a[12] + 0.22 * oye * sin(tk * 0.8), a[13] + 0.24 * oye - 0.05 * flota, a[14] * 0.5 + 0.1 * oye, 0); at.aAla0.setXYZW(i, a[0], a[1], a[2], a[3]); at.aAla1.setXYZW(i, a[4], a[5], a[6], a[7]); at.aTimon.setXYZW(i, a[10], a[11], 0.1 * sin(si * 0.9), 0); at.aResto.setXYZW(i, a[8], a[9], a[20] * (1 - oye), 0);
        O.position.set(...pos); O.rotation.set(...rot); O.scale.setScalar(c.talla); O.updateMatrix(); o.setMatrixAt(i, O.matrix);
        O.position.y = max(piso(pos[0], pos[2]) + 0.03, AGUA + 0.012); O.rotation.set(0, rot[1], 0); O.scale.setScalar(c.talla * 6.4 * (1 - hondo)); O.updateMatrix(); so.setMatrixAt(i, O.matrix); so.geometry.attributes.moja.setXYZ(i, flota, 0.62, 0.76);
      });
      for (const q of [o.instanceMatrix, so.instanceMatrix, so.geometry.attributes.moja, ...Object.values(at)]) q.needsUpdate = true;
    },
    /** Tocaron a Lola, que esa noche viene con todas. */
    toca(cerca, s) { if (!hay || !G.visible) return null; hay.o.getMatrixAt(0, O.matrix); V.setFromMatrixPosition(O.matrix); if (V.y < -2 || !cerca(V, 5 * hay.L[0].talla + 0.4)) return null; toque = s; return TORTUGAS[K]; },
    cabeza: (nombre, v) => { if (!hay || !G.visible || nombre !== TORTUGAS[K]) return null; hay.o.getMatrixAt(0, O.matrix); v.set(0, 2.4, 4.8).applyMatrix4(O.matrix); return v.y < -2 ? null : v; },
  };
}
