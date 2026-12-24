// (509) Los faroles del sendero: cada uno es una semana del libro. El de esta semana queda junto a «Tú», y hacia abajo van las de antes. Una semana sin
// compra tiene su farol, apagado; lo que aún no se ha subido, solo el poste. Sin libro (las visitas y el Modo ambiental) van todos encendidos.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate, U } from './materiales.js';
import { altura, camino, largos, lejosDelCamino } from './terreno.js';
import { Modelo, paso } from './util.js';

const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** Cuántos se avivan a la vez, lo que dura un destello, y a qué altura del poste va el vidrio. */
const VIVOS = 14, DURA = 1.5, ALTO = 0.98;
/** Lo que ocupa la peana de «Tú», en metros de camino a cada lado: ahí no cabe un poste. */
const PEANA = 2.5;

/** Dónde cabe un poste: a los dos lados del camino, menos en la arista, donde el suelo se escapa. De la salida a la cumbre. */
function sitios() {
  const en = [];
  for (let i = 3; i < camino.length - 2; i += 4) for (const l of [-1, 1]) {
    const q = camino[i], x = q.p.x + q.w.x * 1.38 * l, z = q.p.z + q.w.z * 1.38 * l;
    if (altura(x, z) > q.p.y - 0.75 && lejosDelCamino(x, z) > 1.25) en.push({ x, y: q.p.y + q.k * 1.38 * l * 0.9, z, s: largos[i] });
  }
  return en;
}
/** El resplandor de los que se avivan: se ve también de día. */
function resplandor() {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), en = new T.InstancedBufferAttribute(new Float32Array(VIVOS * 4), 4);
  en.setUsage(T.DynamicDrawUsage);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', en);
  g.instanceCount = 0;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U },
    vertexShader: 'attribute vec4 en; varying vec2 vP; varying float vK; void main(){ vP = position.xy*2.; vK = en.w; vec4 p = viewMatrix*vec4(en.xyz, 1.); p.xy += position.xy*(2.6 + 2.4*en.w); p.z += .6; gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 vP; varying float vK; void main(){ float r = length(vP), n = smoothstep(.24, .10, r), h = pow(max(1. - r, 0.), 2.4); gl_FragColor = vec4(mix(vec3(1., .60, .14), vec3(1., .95, .74), n), min(1., n + h*.95)*vK); ${FIN} }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 22;
  m.layers.set(1);
  return Object.assign(m, { en });
}

export function faroles() {
  const G = new T.Group(), en = sitios(), N = en.length, M = new T.Matrix4(), vidrio = new T.SphereGeometry(0.19, 8, 6).translate(0, ALTO, 0);
  const poste = new Modelo().cil(0.12, 0.075, 1.75, '#2c3d4d', { y: -0.1, n: 6 }).cil(0.17, 0.17, 0.07, '#22303d', { y: 0.8, n: 6 }).geometria();
  const P = new T.InstancedMesh(poste, mate(), N), L = new T.InstancedMesh(vidrio, brillo({ dia: '#ffe2a6', noche: '#ffc062', fuerza: 1.5 }), N), A = new T.InstancedMesh(vidrio, mate({ vertexColors: false, color: '#76828c' }), N);
  en.forEach((q, i) => P.setMatrixAt(i, M.makeTranslation(q.x, q.y, q.z)));
  P.castShadow = true;
  P.frustumCulled = L.frustumCulled = A.frustumCulled = false;
  const H = halos(en.map(({ x, y, z }) => [x, y + ALTO, z, 2.1]), '#ff9a3c', 0.42), R = resplandor();
  G.add(P, L, A, H, R);

  /** Los que llevan vidrio, de abajo arriba: `i`, cuál de la lista (o -1, sin libro), y `luz`, si esa semana hubo compra. */
  /** Hasta dónde van encendidos con «Tú» a `s` metros: justo detrás de su peana; en los primeros pasos, el de la salida. */
  const tras = (s) => Math.max(s - PEANA, Math.min(s, en[0].s));
  /** Los postes que pillaría la peana se guardan, y vuelven cuando pasa. */
  let guardados = [];
  function aparta(s) {
    const junto = en.flatMap((q, i) => (Math.abs(q.s - s) < PEANA && q.s > tras(s) ? [i] : []));
    if (junto.join() === guardados.join()) return;
    for (const i of guardados) P.setMatrixAt(i, M.makeTranslation(en[i].x, en[i].y, en[i].z));
    for (const i of junto) P.setMatrixAt(i, M.makeScale(0, 0, 0));
    guardados = junto;
    P.instanceMatrix.needsUpdate = true;
  }
  let puestos = [], van = 0, deLista = '', yaVan = -1;
  /** Los que se avivan ahora: el puesto, desde cuándo y cuánto dura; el que se mira se queda vivo hasta que se suelte. */
  const vivos = [];
  let mirado = -1, brillaMirado = 0;

  /** Reparte la lista (de la semana más vieja a la de ahora: 1 con compra, 0 sin ella) por lo subido hasta `s` metros. Sin lista, todos encendidos. */
  function reparte(lista, s) {
    const k = en.filter((q) => q.s <= tras(s)).length, de = `${k}|${lista ? lista.join('') : '-'}`;
    if (de === deLista) return;
    deLista = de;
    if (!lista) puestos = en.map((q) => ({ ...q, i: -1, luz: true }));
    else {
      // Con más semanas que faroles, las últimas; con menos, repartidas desde la salida, y la de ahora siempre arriba.
      const n = Math.min(lista.length, k), desde = lista.length - n;
      puestos = Array.from({ length: n }, (_, j) => ({ ...en[n === k || n === 1 ? k - n + j : Math.round((j * (k - 1)) / (n - 1))], i: desde + j, luz: lista[desde + j] > 0 }));
    }
    const h = H.geometry.attributes.en;
    let a = 0, b = 0;
    for (const q of puestos) {
      M.makeTranslation(q.x, q.y, q.z);
      if (q.luz) { h.setXYZW(a, q.x, q.y + ALTO, q.z, 2.1); L.setMatrixAt(a++, M); } else A.setMatrixAt(b++, M);
    }
    h.needsUpdate = L.instanceMatrix.needsUpdate = A.instanceMatrix.needsUpdate = true;
    mirado = yaVan = -1;
    vivos.length = 0;
  }
  return Object.assign(G, {
    reparte,
    /** Enciende hasta `s` metros. `t`, el reloj: con él, los que se acaban de encender dan un destello, uno tras otro. */
    hasta(s, t) {
      aparta(s);
      van = 0;
      while (van < puestos.length && puestos[van].s <= tras(s)) van++;
      if (van === yaVan) return;
      if (t !== undefined && yaVan >= 0) for (let j = yaVan; j < van; j++) if (puestos[j].luz) vivos.push({ j, t, dura: DURA });
      yaVan = van;
      L.count = H.geometry.instanceCount = puestos.slice(0, van).filter((q) => q.luz).length;
      A.count = van - L.count;
    },
    /** Los que se ven con su semana, para saber cuál se toca. */
    todos() { return puestos.slice(0, van).filter((q) => q.i >= 0); },
    /** Aviva el de la semana `i` un rato (`dura`), o mientras se mira (`dura` 0). -1: ninguno. */
    aviva(i, t, dura = 0) {
      const j = puestos.findIndex((q) => q.i === i && i >= 0);
      if (dura) { if (j >= 0 && j < van) vivos.push({ j, t, dura }); } else mirado = j;
    },
    /** A qué altura del suelo está el vidrio. */
    vidrio: ALTO,
    /** La punta del farol de la semana `i`, o nada si no tiene. */
    punta(i) { const q = puestos.slice(0, van).find((o) => o.i === i); return q && new T.Vector3(q.x, q.y + ALTO + 0.5, q.z); },
    mueve(t, dt) {
      brillaMirado += ((mirado >= 0 ? 1 : 0) - brillaMirado) * Math.min(1, dt * 12);
      for (let i = vivos.length - 1; i >= 0; i--) if (t < vivos[i].t || t - vivos[i].t > vivos[i].dura) vivos.splice(i, 1);
      let n = 0;
      const pon = (q, k) => { if (n < VIVOS && k > 0.01) R.en.setXYZW(n++, q.x, q.y + ALTO, q.z, k); };
      if (mirado >= 0) pon(puestos[mirado], brillaMirado * (puestos[mirado].luz ? 1 : 0.32));
      for (const v of vivos) { const u = (t - v.t) / v.dura; pon(puestos[v.j], paso(0, 0.12, u) * (1 - paso(0.35, 1, u)) * (puestos[v.j].luz ? 1 : 0.32)); }
      if (n || R.geometry.instanceCount) R.en.needsUpdate = true;
      R.visible = n > 0;
      R.geometry.instanceCount = n;
    },
  });
}
