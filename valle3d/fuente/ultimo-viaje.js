// (561) El último viaje. Cuando el teleférico va a parar, el vecino baja de la amarilla con su farol, espera la roja y los tres oseznos se bajan
// con él: el andén, la escalera, la orilla de la laguna, el puentecito y el prado, hasta la puerta de la librería, donde viven: su luz es la última
// del pueblo en apagarse. Con aguacero, o cuando pasan los azacuanes, es de día y se van a la escuela, que queda más cerca. Antes del primer viaje es al
// revés: vienen corriendo y se suben. Las cabinas nunca esperan con gente dentro.
//
// Todo es una función del reloj: `w`, los segundos desde que la roja se paró. Al volver, el mismo camino con el tiempo al revés. No se guarda nada.
import * as T from 'three';
import { conGente, gira, mapa, ruta, SALIDAS, suelo } from './camina.js';
import { brillo, halos } from './camino.js';
import { arma, enCapa } from './enseres.js';
import { EN_MANO_ANO } from './enseres-ano.js';
import { deEscuela, FRENTE, PISO_E } from './escuela.js';
import { TOMA as V } from './gestos.js';
import { PUENTE } from './laguna.js';
import { U } from './materiales.js';
import { oso, pielDePuerta } from './osos.js';
import { PISO } from './pueblo.js';
import { ANDEN, ASIENTO, CABINA, LLENA, PUERTA, SITIO, TALLA } from './teleferico.js';
import { altura } from './terreno.js';
import { mezcla, Modelo, paso, tope } from './util.js';
import { sombras } from './vida.js';

const { PI, abs, atan2, ceil, cos, floor, hypot, max, min, sin, sqrt } = Math;
/** La vuelta del teleférico: a cada múltiplo, la roja llega abajo. Entre 40 y 46 segundos antes, está abajo la amarilla. */
const CICLO = 80, MEDIO = CICLO / 2;
/** La puerta de su casa, la librería (pueblo.js), que es la que se ve entera desde la portada: lo que mide y, a tantos metros de lado y de frente, el sitio. */
const CASA = { ry: -0.18, w: 0.95, h: 1.85, en: (a, b) => { const c = cos(-0.18), s = sin(-0.18), u = a - 1.65, v = b + 2.25; return [-19.2 + u * c + v * s, 90.8 - u * s + v * c]; } };
/** La hoja de luz del hueco de esa puerta: a cuánto queda, de qué color es, abajo y arriba, y por cuánto se multiplica de día. `SALE_LUZ`, lo que alumbra hacia afuera; `ADENTRO`, los metros que siguen caminando ya dentro. */
const HOJA = 0.125, LUZ_P = ['#e9a24e', '#fff0c4'].map((c) => new T.Color(c)), DE_DIA = '#5a4030', SALE_LUZ = 0.26, ADENTRO = 1.3;
/** El vecino, ya de pie en el andén, junto a los pequeños. En la cabina va más chico (561): crece mientras baja y espera, y no se nota. */
const GRANDE = 2.15;
/** La plaza queda más cerca de quien mira, y ahí todos son más grandes: en el camino crecen de a poquito, él más que ellos (que han de caber por la puerta). */
const CRECE = { el: 0.36, ella: 0.12 };
/** A qué altura del piso de la cabina van de pie: con eso la cara queda donde la llevan sentados (teleferico.js), y el cambio no se nota. */
const TARIMA = ASIENTO - 0.135;
/** De la mano: a qué distancia van, de centro a centro. */
const JUNTOS = 0.97, ladoDeEl = (k) => -0.37 - 0.12 * k, ladoDeElla = (k) => ladoDeEl(k) + JUNTOS + 0.26 * k;

// ── El suelo que pisan ──
/** La escalera de la estación (teleferico.js): dónde empieza, cuánto mide y cuánto baja cada escalón. */
const ESCALON = { z: 2.77, hondo: 0.36, baja: 0.24, x: -1.5 };
/** De un punto del valle a las medidas del andén. */
const enAnden = (x, z) => { const [ox, oz] = ANDEN.en(0, 0), c = cos(ANDEN.ry), s = sin(ANDEN.ry), u = x - ox, v = z - oz; return [u * c - v * s, u * s + v * c]; };
/** Al andar se baja un escalón por paso: plano casi todo y, al final, al siguiente. */
const escalera = (b) => { if (b <= ESCALON.z) return ANDEN.y; const n = (b - ESCALON.z) / ESCALON.hondo, i = floor(n); return ANDEN.y - 0.18 - ESCALON.baja * (i + paso(0.3, 1, n - i)) + (i ? 0 : 0.18 * (1 - paso(0, 0.45, n))); };
/** El prado, del puentecito a la plaza, entre la laguna y las matas: así nadie pisa ninguna. Cuando hay circo se le da la vuelta por delante (camina.js). */
const PRADO = [[37, 104.2], [31.4, 103.5], [27.2, 103.05], [22.6, 103.1], [17, 104.8], [12.6, 106.8], [8.4, 108], [4, 108], [0, 107.2]];
/** Dónde acaba la escalera. */
const PIE = (() => { let b = 3; while (b < 11 && escalera(b) > altura(...ANDEN.en(ESCALON.x, b)) + 0.02) b += 0.05; return b; })();
export function pisa(x, z) {
  const [a, b] = enAnden(x, z);
  if (abs(a) < 3.4 && b > -4 && b < PIE + 0.5) return b < ESCALON.z ? ANDEN.y : max(escalera(b), altura(x, z));
  if (x > 11 && x < 19 && z > 74 && z < 81) {
    const v = z - deEscuela(0, 0)[1] - FRENTE;
    return mezcla(PISO_E - 0.17 * paso(1.2, 1.55, v), altura(x, z), paso(1.75, 2.3, v));
  }
  const y = suelo(x, z);
  const [cx, cz] = CASA.en(0, 0), s = sin(CASA.ry), c = cos(CASA.ry), u = (x - cx) * c - (z - cz) * s, v = (x - cx) * s + (z - cz) * c;
  return abs(u) < 0.9 && v < 0.75 && v > -2 ? y + 0.11 * (1 - paso(0.45, 0.7, v)) : y;
}
/** Un camino por metros: los recodos, en curva; `en(d)`, el sitio, y `rumbo(d)`, hacia dónde va mirando `l` metros a cada lado. */
function senda(P) {
  for (let v = 0; v < 3; v++) P = P.flatMap((p, i) => { if (!i) return [p]; const q = P[i - 1], m = (k) => [mezcla(q[0], p[0], k), mezcla(q[1], p[1], k)], largo = hypot(p[0] - q[0], p[1] - q[1]), k = min(0.25, [1.3, 0.7, 0.35][v] / max(largo, 0.01)); return i === P.length - 1 ? [m(i === 1 ? 0.5 : k), p] : [m(i === 1 ? 0.5 : k), m(1 - k)]; });
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const largo = L.at(-1);
  const en = (d) => { const e = tope(d, 0, largo); let a = 1, b = L.length - 1; while (a < b) { const m = (a + b) >> 1; if (L[m] < e) a = m + 1; else b = m; } const k = (e - L[a - 1]) / (L[a] - L[a - 1] || 1); return [mezcla(P[a - 1][0], P[a][0], k), mezcla(P[a - 1][1], P[a][1], k)]; };
  return { largo, en, rumbo: (d, l = 0.45) => { const a = en(max(0, d - l)), b = en(min(largo, d + l)); return atan2(b[0] - a[0], b[1] - a[1]); } };
}
/** Cuántas vueltas de paso lleva quien ha andado `d` metros, si su talla cambia por el camino. */
function pasos(largo, alto) {
  const l = [0];
  for (let i = 1; i <= ceil(largo * 2) + 1; i++) l.push(l[i - 1] + 0.5 / alto((i - 0.5) / 2));
  return (d) => { const i = min(floor(d * 2), l.length - 2); return mezcla(l[i], l[i + 1], d * 2 - i); };
}
/**
 * Quién va por dónde a cada segundo: anda a `vel(d)`, arranca y frena suave, y en cada parada `[d, segundos]` se queda. Empieza en el segundo `sale`.
 * `d(w)`, por qué metro va; `cuando(d)`, a qué segundo pasa por ahí; `parte(d)`, a qué segundo sigue si ahí se paró.
 */
function marcha(largo, vel, paradas, sale, A = 1.5) {
  const DD = 0.05, n = max(2, ceil(largo / DD)), dd = largo / n, v = Array.from({ length: n + 1 }, (_, i) => vel(i * dd)), queda = new Map(paradas.map(([d, s]) => [tope(Math.round(d / dd), 1, n - 1), s]));
  v[0] = v[n] = 0;
  for (const i of queda.keys()) v[i] = 0;
  for (let i = 1; i <= n; i++) v[i] = min(v[i], sqrt(v[i - 1] ** 2 + 2 * A * dd));
  for (let i = n - 1; i >= 0; i--) v[i] = min(v[i], sqrt(v[i + 1] ** 2 + 2 * A * dd));
  const llega = [sale], sigue = [sale];
  for (let i = 1; i <= n; i++) { llega.push(sigue[i - 1] + (2 * dd) / (v[i - 1] + v[i])); sigue.push(llega[i] + (queda.get(i) ?? 0)); }
  const i0 = (d) => tope(Math.round(d / dd), 0, n);
  return {
    fin: llega[n], cuando: (d) => llega[i0(d)], parte: (d) => sigue[i0(d)],
    d(w) {
      if (w <= sale) return 0;
      if (w >= llega[n]) return largo;
      let a = 1, b = n;
      while (a < b) { const m = (a + b) >> 1; if (sigue[m] < w) a = m + 1; else b = m; }
      if (w >= llega[a]) return a * dd;
      const t = w - sigue[a - 1], T1 = llega[a] - sigue[a - 1];
      return (a - 1) * dd + v[a - 1] * t + ((v[a] - v[a - 1]) * t * t) / (2 * T1);
    },
  };
}

// ── Lo que llevan ──
/** El farol del vecino, colgado de su asa: de latón y vidrio, en medidas de oso. */
function farol() {
  const m = new Modelo(), v = new Modelo(), H = '#3a2a2a';
  m.tubo([[-6.4, -13, 0], [-6, -6, 0], [-3.6, 0.4, 0], [0, 2, 0], [3.6, 0.4, 0], [6, -6, 0], [6.4, -13, 0]], 0.85, H, { n: 7, tramos: 18 });
  m.torno([[0, -9.4], [1.8, -9.8], [2.4, -11.6], [7.4, -14.6], [7.6, -15.8], [0, -15.8]], H, { n: 18 }).torno([[0, -26.4], [7.4, -26.4], [7.6, -27.8], [6.6, -28.8], [0, -28.8]], H, { n: 18 });
  for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.5708; m.cil(0.65, 0.65, 11, H, { x: sin(a) * 5.8, y: -21, z: cos(a) * 5.8, n: 6 }); }
  v.cil(5, 5, 10.6, ['#ffb648', '#fff0b8'], { y: -21, n: 18 });
  const G = arma(m, v);
  return enCapa(G);
}
/** Con el farol al andar, y en alto para hacer señas a la cabina o alumbrar la puerta. */
const LLEVA = { ...V.vara, en: [20, 45, 32], dedos: [-0.25, 0.12, 1] };
/** De la mano: la del grande baja y la del pequeño sube, al mismo punto del aire. */
const manoDe = (alto, l, y, z) => { const e = alto / 100; return { en: [l / e, y / e, z / e], dedos: [0.12, -0.55, 0.75], palma: [-0.7, -0.2, 0.2], polo: [l / e + 9, y / e - 9, -4] }; };
const TOMADAS = 0.5, delGrande = (k, alto) => manoDe(alto, TOMADAS + 0.17 * k, 0.66 + 0.1 * k, 0.2), delChico = (k, alto) => manoDe(alto, JUNTOS - TOMADAS + 0.05 * k, 0.66 + 0.1 * k, 0.2);
/** Empujar la puerta con las dos patitas. */
const EMPUJA = { en: [12, 47, 34], dedos: [-0.05, 0.75, 0.65], palma: [0, -0.3, 1], polo: [38, 32, 4] };

/** Una hoja de puerta que ya está en la malla del pueblo: se saca de ahí mientras se mueve y después se devuelve. */
function hojaDe(malla, [de, a], bisagra) {
  const g = malla.geometry, P = g.attributes.position, suya = P.array.slice(de * 3, a * 3), h = new T.BufferGeometry(), ix = g.index, G = new T.Group();
  for (const [n, q] of Object.entries(g.attributes)) h.setAttribute(n, new T.BufferAttribute(q.array.slice(de * q.itemSize, a * q.itemSize), q.itemSize, q.normalized));
  if (ix) { const l = []; for (let i = 0; i < ix.count; i++) { const k = ix.getX(i); if (k >= de && k < a) l.push(k - de); } h.setIndex(l); }
  h.translate(-bisagra[0], -bisagra[1], -bisagra[2]);
  const o = new T.Mesh(h, malla.material);
  o.castShadow = o.receiveShadow = true;
  G.position.set(...bisagra);
  G.add(o);
  G.visible = false;
  const pon = (fuera) => { if (fuera) for (let i = de; i < a; i++) P.setXYZ(i, ...bisagra); else P.array.set(suya, de * 3); P.addUpdateRange?.(de * 3, (a - de) * 3); P.needsUpdate = true; };
  return {
    grupo: G,
    /** `giro`, cuánto está abierta; con 0 vuelve a ser parte de la casa. */
    abre(giro) {
      const si = abs(giro) > 1e-3;
      if (si !== G.visible) {
        // Si alguien de la casa la pintó (familia.js), se abre pintada.
        if (si) h.attributes.color?.array.set(g.attributes.color.array.subarray(de * g.attributes.color.itemSize, a * g.attributes.color.itemSize));
        if (si && h.attributes.color) h.attributes.color.needsUpdate = true;
        pon(si);
        G.visible = si;
      }
      G.rotation.y = giro;
    },
  };
}

/**
 * @param {{ tel: T.Group, osos: any, pueblo: { malla: T.Mesh, hojas: Record<string, { partes: number[], en: number[] }[]>, cuarto?: boolean }, estorbos?: () => number[][], alPoner?: (o: T.Object3D) => void }} de
 */
export function ultimoViaje({ tel, osos, pueblo, estorbos = () => [], mascotas = () => [], alPoner }) {
  const G = new T.Group(), D = tel.userData, [roja, amarilla] = D.cabinas, S4 = sombras(4), M4 = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0), v3 = new T.Vector3();
  let S0 = null, tS = 0, dentro = false, eventos = [], clave = '', tarde = {}, gente = null, plan = null, cual = '', viva = false, corre = true, luzEn = null, sabe = false, cuadros = 0;
  G.visible = false;

  // ── Cuándo ──
  /** Los cambios del día, con la hora en que de verdad ocurren: siempre con la roja abajo. */
  function agenda(l) {
    const c = JSON.stringify(l);
    if (c === clave) return;
    clave = c;
    tarde = {};
    eventos = l.map((e) => ({ ...e, t: ceil(e.s / CICLO) * CICLO })).sort((a, b) => a.t - b.t);
  }
  const cierra = (e) => e.t + (tarde[e.s] ?? 0);
  /** ¿Anda en el segundo `s` del día? Antes del primer cambio, lo contrario de lo que ese cambio hace. */
  const anda = (s) => { let si = !eventos[0]?.sale; for (const e of eventos) if (s >= (e.sale ? e.t : cierra(e))) si = Boolean(e.sale); return si; };

  // ── Quiénes ──
  const nuevos = { tres: [], vec: {}, faroles: {}, parasoles: {}, suyos: [], huecas: [], hojas: {} };
  /** El vecino de esa hora. El otro se queda guardado. */
  function vecino(quien) {
    const { vec, faroles } = nuevos;
    if (!vec[quien]) {
      const s = vec[quien] = { ...oso(quien, { alto: GRANDE, fase: 0.7 }), quien, alto: GRANDE };
      faroles[quien] = s.da(0, farol(), LLEVA);
      G.add(s.obj);
      alPoner?.(s.obj);
    }
    for (const [k, s] of Object.entries(vec)) s.obj.visible = k === quien;
    return vec[quien];
  }
  /** Los paraguas, solo el día que hacen falta. */
  function paraguas(quien) {
    const de = (s, i, lado, a) => s.da(i, EN_MANO_ANO.paraguas(a, '#fff4de')(lado), V.parasol);
    nuevos.parasoles[quien] ??= de(vecino(quien), 0, -1, '#2b7f86');
    if (!nuevos.suyos.length) nuevos.suyos.push(de(nuevos.tres[0], 1, 1, '#d9382f'), null, de(nuevos.tres[2], 1, 1, '#f0a23a'));
  }
  // (817) Los tres se van fundiendo con la luz de su puerta al llegar al umbral. Abajo y arriba, con la altura del piso y cuánto está abierta.
  const luzP = LUZ_P.map(({ r, g, b }) => new T.Vector4(r, g, b, PISO + 0.02)), [px, pz] = CASA.en(0, HOJA), telas = pielDePuerta({ en: { value: new T.Vector4(px, pz, sin(CASA.ry), cos(CASA.ry)) }, luz: { value: luzP }, dia: new T.Color(DE_DIA), azar: new T.Vector2(...[-0.465, 0.465].map((u) => { const [x, z] = CASA.en(u, HOJA + 0.01), n = sin(floor(x * 0.7) * 12.9 + floor(z * 0.5) * 7.3) * 437.5; return n - floor(n); })), cuarto: pueblo.cuarto });
  const porHacer = [
    ...LLENA.map(([, , alto, , tono], i) => () => {
      const s = oso('andariego', { alto, fase: 1.3 + i * 2.1 });
      s.viste('bufanda', ...tono);
      s.obj.traverse((o) => { if (o.isSkinnedMesh) o.material = telas[o.material.side === T.BackSide ? 1 : 0]; });
      nuevos.tres.push({ ...s, alto });
      G.add(s.obj);
      alPoner?.(s.obj);
    }),
    ...[0, 1].map((i) => () => { const h = D.conPuerta(i); nuevos.huecas.push(h); alPoner?.(h); }),
    () => {
      // En la cabina cada quien tiene su tarima, para asomarse.
      const t = new Modelo();
      for (const [x, z] of LLENA) t.bloque(0.6, TARIMA - 0.13, 0.46, '#d5a068', { x, y: CABINA.y0 + 0.13 + (TARIMA - 0.13) / 2, z, r: 0.025 });
      nuevos.huecas[0].add(new T.Mesh(t.geometria(), nuevos.huecas[0].children[0].material));
      // El hueco de su puerta, con la luz de adentro.
      const m = new Modelo(), [lx, lz] = CASA.en(0, HOJA), [hx, hz] = CASA.en(0, 0.22), brilla = nuevos.brilla = new T.Mesh(m.bloque(CASA.w - 0.02, CASA.h - 0.02, 0.02, (_x, y) => (y > 0.3 ? '#fff0c4' : y > -0.3 ? '#ffd98a' : '#e9a24e'), { x: lx, y: PISO + 0.01 + CASA.h / 2, z: lz, ry: CASA.ry, r: 0.005 }).geometria(), brillo({ vertexColors: true, dia: DE_DIA }));
      nuevos.suLuz = halos([[0, 0, 0, 1.02]], '#ffb648', 0.8);
      nuevos.deCasa = halos([[hx, PISO + 1, hz, 2.6]], '#ffb648', SALE_LUZ);
      brilla.layers.set(1);
      G.add(brilla, nuevos.suLuz, nuevos.deCasa, S4);
      for (const [k, l] of Object.entries(pueblo.hojas ?? {})) nuevos.hojas[k] = l.map((h) => { const o = hojaDe(pueblo.malla, h.partes, h.en); G.add(o.grupo); alPoner?.(o.grupo); return o; });
    },
  ];
  /** Arma lo que falte. Si se sabe con tiempo, una pieza por cuadro (`una`), para que el valle no dé un tirón. */
  function junta(una) {
    while (porHacer.length) { porHacer.shift()(); if (una) return; }
    gente ??= nuevos;
  }

  // ── El plan: por dónde y a qué hora ──
  const quienVa = (s) => (s >= 18000 && s < 61200 ? 'tallador' : 'astronomo');
  /** El patio de la escuela, el día en que se miden o pintan el mural: entonces van a su casa. */
  const conPatio = () => osos.todos.some((s) => s.obj.visible && hypot(s.obj.position.x - 14.8, s.obj.position.z - 83) < 8);
  /** `e`, el cambio; `mira`, si ya se sabe quién está en la plaza; `aCasa`, si ya se decidió a dónde van. */
  function traza(e, mira, aCasa = e.t >= 64800 || e.t < 25200 || conPatio()) {
    const deVuelta = Boolean(e.sale), h = e.t / 3600, agua = Boolean(e.moja), prisa = deVuelta || agua;
    const L = (x, z) => ANDEN.en(ANDEN.x + x, -2 + z), A = (a, b) => ANDEN.en(a, b);
    /** La orilla de la laguna y el puentecito. `s`: de qué lado del camino va cada quien, para no ir en fila india. */
    const orilla = (s = 0) => [A(ESCALON.x, PIE - 1.4), A(ESCALON.x, PIE + 0.3), [53.7 + 0.4 * s, 76.6], [55.8 + 0.3 * s, 79], [57.2 + 0.3 * s, 82.8], [55.4 + 0.3 * s, 87], [52.4 + 0.3 * s, 91.4], [51.3, 95], [51.2, 98.4], [50.9, PUENTE.z], [47, PUENTE.z], [43.2, PUENTE.z], [40.4, 103.4 + 0.3 * s]];
    let final;
    if (aCasa) {
      // Quien esté en la plaza a esa hora se queda en su sitio: se le da la vuelta.
      const quietos = osos.todos.filter((s) => s.obj.visible && s.obj.position.y < 3 && s.obj.position.x < -12 && s.obj.position.z > 88).map((s) => [s.obj.position.x, s.obj.position.z, 1.9]).concat(mascotas().filter(({ x, z }) => x < -12 && z > 88).map(({ x, z }) => [x, z, 1.5]));
      const M = conGente(mapa(estorbos()), quietos), al = CASA.en(0, 1.9), conCirco = (P) => P.some(([x, z]) => x > 5 && z > 112);
      const hasta = (fin) => { const P = ruta(M, [40.4, 103.2], fin).slice(1), Q = conCirco(P) ? P : [...PRADO, ...P.filter(([x]) => x < -8)]; return Q.filter(([x, z]) => hypot(x - fin[0], z - fin[1]) > 1.7); };
      // Los que van de la mano se paran a un lado, frente a los libros, y así no tapan la puerta.
      const aUnLado = CASA.en(1.75, 2.9), cabe = [...estorbos(), ...quietos.map(([x, z]) => [x, z, 0.7])].every(([x, z, r = 0.6]) => hypot(x - aUnLado[0], z - aUnLado[1]) > r + 1.5);
      final = { par: cabe && [...hasta(CASA.en(3.6, 4.2)), CASA.en(3.6, 4.2), aUnLado], P: [...hasta(al), al, CASA.en(0, -ADENTRO)], umbral: CASA.en(0, 0.9), seVa: (de) => [...ruta(M, de, [SALIDAS[1].x, SALIDAS[1].z], { sale: SALIDAS[1] })] };
    } else final = { P: [...PRADO.slice(0, 3), [21.6, 102.8], [15, 102.2], [9, 96.4], [10.2, 91.4], [13.6, 87], deEscuela(0.1, 9.4), deEscuela(0, FRENTE + 2.4), deEscuela(0, FRENTE - 1.6)], umbral: deEscuela(0, FRENTE + 0.9) };
    // Los dos que van de la mano: el centro de su camino.
    const centro = senda([A(-1.6, 0.72), A(ESCALON.x, 1.6), A(ESCALON.x, 2.6), ...orilla(), ...(final.par || final.P)]);
    /** Cuánto han crecido por ese metro del camino. */
    const crece = (d) => paso(12, centro.largo - 18, d), tallaDe = (alto, k, d) => alto * (1 + k * crece(d));
    const deLaMano = (d) => { const [x, z] = centro.en(d), r = centro.rumbo(d, 1.1); return [x, z, r]; }, alLado = ([x, z, r], l) => [x + l * cos(r), z - l * sin(r)];
    const ella0 = alLado(deLaMano(0), ladoDeElla(0));
    // Cada quien, desde su sitio en la cabina.
    const B = senda([L(-0.66, 0.36), L(-0.28, 0.58), L(-0.03, 0.9), L(0.04, 1.7), A(ESCALON.x, 1.2), A(ESCALON.x, 2.6), ...orilla(1), ...final.P]);
    const C = senda([L(0, -0.44), L(-0.2, 0.1), L(-0.16, 0.62), L(0, 1), L(0.04, 1.7), A(ESCALON.x, 1.2), A(ESCALON.x, 2.6), ...orilla(-1), ...final.P]);
    const Asola = senda([L(0.66, 0.42), L(0.3, 0.6), L(0.05, 0.9), L(-0.02, 1.6), ella0]);
    // A qué paso va cada quien según dónde: la escalera, despacio.
    const llano = prisa ? 2.45 : 1.5, sube = prisa ? 1.35 : 0.92, dentroVa = 0.95;
    const vel = (s) => (d) => { const [x, z] = s.en(d), [a, b] = enAnden(x, z); if (abs(a) < 3.4 && b < PIE + 0.6) return b < -0.7 ? dentroVa : b < 2.2 ? mezcla(1.15, sube, paso(1.2, 2.2, b)) : mezcla(sube, llano, paso(PIE, PIE + 0.6, b)); return mezcla(1.5, llano, paso(4, 9, s.largo - d)); };
    const metros = (s, cerca) => { let k = 0, m = 1e9; for (let d = 0; d <= s.largo; d += 0.1) { const [x, z] = s.en(d), q = hypot(x - cerca[0], z - cerca[1]); if (q < m) { m = q; k = d; } } return k; };
    // Paran a saludar en el prado, pasado el puente, con la laguna detrás. Con prisa, no.
    const saluda = prisa ? 0 : 3.6, prado = metros(centro, [33.8, 103.9]);
    // De la puerta hacia atrás: dónde se queda cada quien mientras se abre.
    const frente = (s, m) => s.largo - ADENTRO - m;
    const salen = prisa ? 5.6 : 7.4; // (652) con un segundo menos, el de adelante no alcanzaba a sacar sus dos metros y llegaba a la puerta casi pegado
    const abre = 0.9, dosAntes = final.par ? centro.largo : frente(centro, 4.5), dos = marcha(dosAntes, vel(centro), saluda ? [[prado, saluda]] : [], salen + 0.75);
    /** Cuánto más ha andado cada quien al llegar al puentecito: con eso se sabe quién va delante, aunque sus caminos no midan lo mismo. */
    const comun = metros(centro, [43.2, PUENTE.z]), restas = [B, null, C].map((s) => (s ? metros(s, [43.2, PUENTE.z]) - comun : 0));
    /** Un pequeño que va delante: baja, espera al pie de la escalera a que lleguen los otros dos y sigue `antes` metros por delante. */
    const delante = (s, sale, antes, espera, puerta, primera = []) => {
      const pie = metros(s, orilla()[1]) + espera, resta = restas[s === B ? 0 : 2], en = (d) => d + resta + antes;
      if (prisa) return marcha(s.largo, vel(s), [...primera, [frente(s, puerta), abre]], sale);
      // Arranca antes de que lleguen: a los ocho metros ya les lleva justo eso.
      const alla = marcha(s.largo, vel(s), [...primera, [pie, 1]], sale).cuando(pie + 8), sigue = max(0.2, 1 + dos.cuando(pie + 8 - resta - antes) - alla);
      return marcha(s.largo, vel(s), [...primera, [pie, sigue], ...(saluda ? [[en(prado), saluda]] : []), [frente(s, puerta), abre + (s === C ? 0.35 : 0)]], sale);
    };
    const mB = delante(B, 0.15, 3.9, 2.7, 1.35, [[0.45, 0.55]]), mC = delante(C, prisa ? 1.55 : 1.6, 2.1, 1.1, 2.95), mA = marcha(Asola.largo, () => 1.05, [], prisa ? 2.95 : 3.25);
    // En la puerta: se sueltan, ella se despide y entra; él espera, y se va o entra detrás.
    const llegan = dos.fin, suelta = llegan + (prisa ? 0.3 : 0.9), fin2 = deLaMano(dosAntes), ella1 = alLado(fin2, ladoDeElla(1)), el1 = alLado(fin2, ladoDeEl(1));
    const alDoor = final.P.at(-1), delUmbral = final.umbral, Aentra = senda([ella1, [ella1[0] + 1.2 * sin(fin2[2]), ella1[1] + 1.2 * cos(fin2[2])], delUmbral, alDoor]), vaElla = prisa ? 1.5 : 1.05, entraA = marcha(Aentra.largo, () => vaElla, [], max(suelta + (prisa ? 0.1 : 2.1), mC.fin + 0.3 - (Aentra.largo - 1.3) / vaElla)); // nunca antes de que pase el de adelante
    const seVa = senda(aCasa ? [el1, ...final.seVa(el1).slice(1)] : [el1, delUmbral, alDoor]), vaEl = marcha(seVa.largo, () => (prisa ? 2 : 1.45), [], entraA.fin + (aCasa ? 1.7 : -0.3));
    const cierraPuerta = aCasa ? entraA.fin + 0.1 : vaEl.fin + 0.1, abrePuerta = mB.cuando(frente(B, 1.35)) + 0.1;
    // El que baja de la amarilla y espera.
    const K = (x, z) => ANDEN.en(-ANDEN.x + x, -2 + z), espera = A(-2.5, 0.72), sale0 = senda([K(...SITIO), K(-0.1, 0.25), K(0.05, 1.0), K(0.05, 1.8), A(0.9, 0.95), A(-0.6, 0.9), espera]), bajaEl = marcha(sale0.largo, () => 1.15, [], -MEDIO + 0.75);
    const anda3 = LLENA.map(([, , alto], i) => { const s = [B, null, C][i], resta = restas[i]; return { alto: (d) => tallaDe(alto, CRECE.ella, d - resta), va: pasos(s ? s.largo : dosAntes, (d) => 0.68 * tallaDe(alto, CRECE.ella, d - resta)) }; });
    const altoEl = (d) => tallaDe(GRANDE, CRECE.el, d);
    return {
      P: final.P, restas, anda3, altoEl, andaEl: pasos(dosAntes, (d) => 0.6 * altoEl(d)), crece, e, deVuelta, aCasa, agua, prisa, prado, saluda, centro, B, C, Asola, mB, mC, mA, dos, dosAntes, deLaMano, alLado, salen, llegan, suelta, Aentra, entraA, seVa, vaEl, abrePuerta, cierraPuerta, sale0, bajaEl, espera, fin2,
      quien: quienVa(e.t), fin: max(vaEl.fin, cierraPuerta + 1) + 0.2, conPlaza: mira,
    };
  }

  // ── Dónde está cada quien y qué hace ──
  const dir = () => (plan.deVuelta ? PI : 0);
  /** Se voltea dando pasitos: cuánto anda en su sitio. */
  const pasitos = (k) => 1.7 * k * (1 - k);
  function pequeno(i, w, t) {
    const { deVuelta, prisa, agua, dos, deLaMano, alLado } = plan, s = gente.tres[i], o = s.obj, [sx, sz, , ry0] = LLENA[i], ella = i === 1;
    const cab = roja.rotation.y + ry0, h = { baja: 0 };
    /** Al subir entran de espaldas a quien mira, y ya en su sitio se voltean. */
    const seVoltea = (s1, m1) => gira(s1.rumbo(0.3) + PI, cab, 1 - paso(m1.cuando(0) - 1.1, m1.cuando(0) + 0.3, w));
    if (w <= 0) {
      // En la cabina, asomados: saludan a quien los espera.
      s.va = s.alto;
      o.position.copy(roja.localToWorld(v3.set(sx, CABINA.y0 + TARIMA, sz)));
      o.rotation.y = deVuelta ? seVoltea(ella ? plan.Asola : i ? plan.C : plan.B, ella ? plan.mA : i ? plan.mC : plan.mB) : cab;
      const cerca = paso(-9 + i, -8 + i, w) * (1 - paso(-3.2 + i * 0.5, -2.2 + i * 0.5, w));
      return { ...h, saluda: ella && !prisa ? 0 : cerca, brazo: i ? 1 : -1, duerme: ella && !deVuelta ? 0.5 : 0, gira: 0.35 * sin(t * 0.31 + i * 2) * (1 - cerca) };
    }
    const S1 = ella ? plan.Asola : i ? plan.C : plan.B, m = ella ? plan.mA : i ? plan.mC : plan.mB, suyo = plan.anda3[i], d = m.d(w), alto = suyo.alto(ella ? dos.d(w) : d), zanca = 0.68 * alto;
    s.va = alto;
    let x, z, r, rapido = (m.d(w + 0.06) - m.d(w - 0.06)) / 0.12;
    [x, z] = S1.en(d);
    r = S1.rumbo(d) + dir();
    let y = pisa(x, z), zanco = ella ? d / (0.68 * s.alto) : suyo.va(d);
    const umbral = i === 1 ? 1.02 : i ? 1.62 : 1.03; // a cuántos metros de su sitio está el canto de la cabina
    // Del asiento al piso, y del piso de la cabina a las tablas del andén, de un brinquito.
    const piso = roja.position.y + CABINA.y0 + 0.13, baja0 = paso(0.05, 0.34, d);
    if (d < umbral + 1) y = mezcla(mezcla(piso + TARIMA - 0.13, piso, baja0), y, paso(umbral - 0.12, umbral + 0.34, d));
    const salto = tope((d - (umbral - 0.24)) / 0.8);
    if (salto > 0 && salto < 1 && !deVuelta) h.brinca = salto;
    if (deVuelta && salto > 0 && salto < 1) h.brinca = 1 - salto;
    // Dentro se está de frente; al salir ya va para donde va.
    const sale = paso(0, 0.5, d);
    if (deVuelta && d < 0.6) r = gira(seVoltea(S1, m), r, sale);
    else if (d < 0.6) r = gira(cab, r, sale);
    if (ella) {
      // De la mano del vecino: su sitio es el lado de él.
      const k = paso(plan.salen, plan.salen + 0.7, w), D2 = dos.d(w);
      if (k > 0 && w < plan.suelta + 0.001) {
        const p = deLaMano(D2), c = plan.crece(D2), q = alLado(p, ladoDeElla(c));
        x = mezcla(x, q[0], k); z = mezcla(z, q[1], k); y = pisa(x, z); r = gira(r, p[2] + dir(), k);
        rapido = max(rapido, (dos.d(w + 0.06) - dos.d(w - 0.06)) / 0.12);
        zanco += suyo.va(D2);
        const pica = 0.5 + 0.5 * sin(t * 0.9), duerme = deVuelta || prisa ? 0 : 0.42 + 0.22 * pica;
        Object.assign(h, { duerme, baja: duerme ? 0.35 + 0.4 * pica : 0, ladea: duerme ? 0.1 : 0 });
        const toma = k * (1 - paso(plan.suelta - 0.5, plan.suelta, w));
        h.manos = [{ capas: [[delChico(c, alto), toma]] }, null];
      } else if (w >= plan.suelta) {
        // Se despide y entra.
        const q = plan.entraA.d(w), [ax, az] = plan.Aentra.en(q), hola = prisa ? 0 : paso(plan.suelta + 0.1, plan.suelta + 0.6, w) * (1 - paso(plan.suelta + 1.6, plan.suelta + 2.1, w));
        x = ax; z = az; y = pisa(x, z);
        const va = gira(plan.fin2[2] + dir(), plan.Aentra.rumbo(q) + dir(), paso(0.1, 0.9, q));
        r = va + 0.9 * hola * (deVuelta ? -1 : 1);
        rapido = max((plan.entraA.d(w + 0.06) - plan.entraA.d(w - 0.06)) / 0.12, pasitos(hola) * 0.6);
        zanco += suyo.va(D2) + q / zanca + hola * 0.3;
        Object.assign(h, { saluda: hola, brazo: 1, duerme: deVuelta || prisa ? 0 : 0.45 });
      }
    } else {
      const para = plan.saluda ? m.cuando(plan.prado + plan.restas[i] + (i ? 2.1 : 3.9)) : 1e9;
      // En el prado se voltean a saludar, y siguen.
      const k = paso(para - 0.1, para + 0.6, w) * (1 - paso(para + plan.saluda - 0.6, para + plan.saluda + 0.1, w));
      if (k) {
        r = gira(r, 0.12 * (i ? 1 : -1), k);
        h.saluda = paso(para + 0.5, para + 0.9, w) * (1 - paso(para + plan.saluda - 1.1, para + plan.saluda - 0.6, w));
        h.brazo = i ? 1 : -1;
        rapido = max(rapido, pasitos(k));
        zanco += 0.35 * k;
      }
      // Al pie de la escalera esperan a los otros dos, viéndolos bajar.
      if (rapido < 0.05 && w > 4 && w < 30) h.gira = 0.9;
      // Va delante: cada tanto, un brinco.
      if (!prisa && !agua && rapido > 1.2) { const c = (w + i * 4.3) % 9; if (c < 0.6 && w > 24) h.brinca = c / 0.6; }
      // Abre la puerta de la cabina con las patitas, y la de su casa.
      if (!i) { const a = paso(0.35, 0.55, w) * (1 - paso(1, 1.25, w)); if (a) h.manos = [{ capas: [[EMPUJA, a]] }, { capas: [[EMPUJA, a]] }]; }
      // El paraguas se abre ya en el andén y se cierra antes de la puerta.
      if (agua) { const k3 = paso(umbral + 0.25, umbral + 1, d) * (1 - paso(S1.largo - 3, S1.largo - 2.2, d)); s.tapa = k3; if (k3) h.manos = [null, { capas: [[V.parasol, paso(0, 0.5, k3)]] }]; }
    }
    o.position.set(x, y, z);
    o.rotation.y = r;
    h.anda = tope(rapido / 0.8);
    h.zanco = (deVuelta ? -1 : 1) * zanco;
    return h;
  }
  function elVecino(w, t) {
    const { deVuelta, dos, deLaMano, alLado, prisa, agua } = plan, s = gente.v, o = s.obj, zanca = 0.6 * GRANDE, h = {}, D2 = dos.d(w), c = plan.crece(D2);
    s.va = w < 0 ? mezcla(TALLA, GRANDE, paso(-MEDIO, -4, w)) : plan.altoEl(D2);
    const cab = amarilla.rotation.y - PI / 2, u = w + MEDIO;
    if (u <= 0) {
      o.position.copy(amarilla.localToWorld(v3.set(SITIO[0], CABINA.y0 + 0.13, SITIO[1])));
      o.rotation.y = cab;
      return { manos: agua ? [null, null] : [{ capas: [[LLEVA, 1]] }, null], gira: 0.3 * sin(t * 0.4) };
    }
    let x, z, r, y, rapido = 0, zanco = 0;
    const lleva = agua ? [V.parasol, 1] : [LLEVA, 1], capas = [lleva], otra = [];
    const mira = ANDEN.ry + PI + 0.42, aPuerta = atan2(0.95, -1) + ANDEN.ry;
    if (w < plan.salen - 0.3) {
      const d = plan.bajaEl.d(w);
      [x, z] = plan.sale0.en(d);
      rapido = (plan.bajaEl.d(w + 0.06) - plan.bajaEl.d(w - 0.06)) / 0.12;
      const piso = amarilla.position.y + CABINA.y0 + 0.13;
      y = d < 2.4 ? mezcla(piso, ANDEN.y, paso(1.2, 1.85, d)) : ANDEN.y;
      zanco = d / zanca;
      // Sale de frente; ya en su sitio, mira subir el cable hasta que llega la roja, y entonces la puerta.
      const llega = plan.bajaEl.fin, k1 = paso(llega - 0.3, llega + 0.9, w), k2 = paso(-1.2, 0, w);
      r = gira(cab, plan.sale0.rumbo(d) + dir(), paso(0, 0.95, d));
      r = gira(gira(r, mira, k1), aPuerta, k2);
      rapido = max(rapido, pasitos(k1), 0.7 * pasitos(k2));
      zanco += 0.5 * k1 + 0.2 * k2;
      // Les hace señas al verla venir.
      const hola = paso(-9.5, -8.9, w) * (1 - paso(-3.4, -2.6, w));
      Object.assign(h, { saluda: hola, brazo: 1, cielo: 0.4 * k1 * (1 - paso(-12, -3, w)), baja: 0.5 * paso(-0.5, 0.6, w) });
      // Y cierra la puerta cuando ya salieron.
      const cierra = paso(plan.salen - 1.5, plan.salen - 1.15, w) * (1 - paso(plan.salen - 0.6, plan.salen - 0.2, w));
      if (cierra) otra.push([EMPUJA, cierra]);
    } else if (w < plan.vaEl.cuando(0) + 0.001) {
      const p = deLaMano(D2), q = alLado(p, ladoDeEl(c)), k = paso(plan.salen - 0.3, plan.salen + 1, w), ido = paso(plan.vaEl.cuando(0) - 0.9, plan.vaEl.cuando(0) + 0.5, w);
      x = mezcla(plan.espera[0], q[0], k); z = mezcla(plan.espera[1], q[1], k);
      r = gira(gira(aPuerta, p[2] + dir(), k), plan.seVa.rumbo(0.3) + dir(), ido);
      rapido = max(pasitos(k), pasitos(ido), (dos.d(w + 0.06) - dos.d(w - 0.06)) / 0.12);
      zanco = plan.sale0.largo / zanca + plan.andaEl(D2) + 0.7 + 0.8 * k + 0.5 * ido;
      y = pisa(x, z);
      const toma = paso(plan.salen + 0.1, plan.salen + 0.7, w) * (1 - paso(plan.suelta - 0.5, plan.suelta, w));
      otra.push([delGrande(c, s.va), toma]);
      // En el prado mira hacia acá; en la puerta, los ve entrar y les dice adiós.
      const para = plan.saluda ? dos.cuando(plan.prado) : 1e9, ve = paso(para + 0.1, para + 0.7, w) * (1 - paso(para + plan.saluda - 0.8, para + plan.saluda - 0.2, w));
      const adios = prisa ? 0 : paso(plan.suelta + 0.3, plan.suelta + 0.8, w) * (1 - paso(plan.vaEl.cuando(0) - 1.5, plan.vaEl.cuando(0) - 0.8, w));
      Object.assign(h, { gira: 0.75 * ve * (deVuelta ? -1 : 1) - 0.35 * adios, baja: 0.55 * adios + 0.15 * toma, saluda: paso(plan.suelta + 0.9, plan.suelta + 1.3, w) * adios, brazo: 1 });
      r -= 0.35 * adios;
    } else {
      const d = plan.vaEl.d(w);
      [x, z] = plan.seVa.en(d);
      r = gira(plan.fin2[2] + dir(), plan.seVa.rumbo(max(d, 0.3)) + dir(), paso(plan.vaEl.cuando(0) - 0.9, plan.vaEl.cuando(0) + 0.5, w));
      rapido = (plan.vaEl.d(w + 0.06) - plan.vaEl.d(w - 0.06)) / 0.12;
      zanco = plan.sale0.largo / zanca + plan.andaEl(D2) + d / (0.6 * s.va) + 2;
      y = pisa(x, z);
    }
    o.position.set(x, y, z);
    o.rotation.y = r;
    h.manos = [{ capas }, otra.length ? { capas: otra } : null];
    h.anda = tope(rapido / 0.9);
    h.zanco = (deVuelta ? -1 : 1) * zanco;
    return h;
  }

  /** El paraguas, de cerrado (0) a abierto. */
  const abreSe = (o, k) => { o.visible = k > 0.02; if (k > 0.02) o.scale.set(0.12 + 0.88 * k, 0.5 + 0.5 * k, 0.12 + 0.88 * k); };
  /** La hoja de una cabina: de cerrada (0) a abierta. */
  const gozne = (h, k) => { h.userData.hoja.rotation.y = -1.85 * k; };
  function pinta(w, t, deUna) {
    const { tres, huecas, brilla, suLuz, deCasa, hojas, faroles, parasoles, suyos } = gente, q = plan;
    gente.v = vecino(q.quien);
    if (q.agua) paraguas(q.quien);
    // La roja: hueca desde que está arriba. La amarilla, también.
    const rojaViva = w > -MEDIO + 3, suyaViva = true;
    pon(roja, huecas[0], rojaViva);
    pon(amarilla, huecas[1], suyaViva);
    D.ocupa(!rojaViva, false, true);
    if (rojaViva) roja.children[0].visible = roja.children[1].visible = false;
    if (suyaViva) amarilla.children[0].visible = amarilla.children[1].visible = false;
    const u = w + MEDIO;
    gozne(huecas[0], paso(0.5, 1.15, w) * (1 - paso(q.salen - 1.35, q.salen - 0.55, w)));
    gozne(huecas[1], paso(0.15, 0.8, u) * (1 - paso(4.3, 5.3, u)));
    // El foco de cada cabina se apaga cuando ya no queda nadie.
    huecas[0].children[1].visible = w < q.salen + 0.2;
    huecas[1].children[1].visible = u < 4.6;
    let tapa = 0;
    tres.forEach((s, i) => {
      const m = i === 1 ? q.entraA : i ? q.mC : q.mB, S1 = i === 1 ? q.Aentra : i ? q.C : q.B;
      s.obj.visible = rojaViva && (w < m.cuando(0) || m.d(w) < S1.largo - 0.4); // adentro ya no se ve
      if (s.obj.visible) {
        // Lo que le falta para el umbral. Ya en él se va haciendo un poco más chico, como quien se aleja hacia adentro: así no roza el marco.
        const h = pequeno(i, w, t), falta = q.aCasa && w > 0 ? S1.largo - m.d(w) - ADENTRO : 9;
        tapa = max(tapa, paso(-0.5, 0, falta) * (1 - paso(1.1, 1.9, falta)));
        s.obj.scale.setScalar((s.va / 100) * (1 - 0.17 * (1 - paso(0.1, 1.3, falta))));
        s.anima(t + i * 0.4, h);
      }
      if (suyos[i]) abreSe(suyos[i], q.agua && w > 0 ? s.tapa ?? 0 : 0);
      sombra(i, s.obj, s.va ?? s.alto, w > 0.8);
    });
    gente.v.obj.visible = q.aCasa ? w < q.vaEl.fin : q.vaEl.d(w) < q.seVa.largo - 0.4;
    if (gente.v.obj.visible) { const h = elVecino(w, t); gente.v.obj.scale.setScalar(gente.v.va / 100); gente.v.anima(t, h); }
    faroles[q.quien].visible = !q.agua;
    if (parasoles[q.quien]) abreSe(parasoles[q.quien], q.agua ? paso(1.5, 2.4, q.bajaEl.d(w)) * (1 - paso(q.seVa.largo - 3.4, q.seVa.largo - 2.2, q.vaEl.d(w))) : 0);
    sombra(3, gente.v.obj, gente.v.va ?? GRANDE, u > 1.5);
    S4.instanceMatrix.needsUpdate = true;
    // Su farol alumbra de noche.
    const deNoche = U.uNoche.value > 0.1;
    suLuz.visible = deNoche && !q.agua && gente.v.obj.visible;
    faroles[q.quien].updateWorldMatrix(true, false);
    faroles[q.quien].localToWorld(v3.set(0, -21, 0));
    suLuz.position.copy(v3);
    luzEn = suLuz.visible ? [v3.x, v3.y, v3.z, 6] : null;
    // La puerta de su casa o las de la escuela, y la ventana.
    const abierta = paso(q.abrePuerta, q.abrePuerta + 0.8, w) * (1 - paso(q.cierraPuerta, q.cierraPuerta + 0.8, w));
    const l = hojas[q.aCasa ? 'casa' : 'escuela'] ?? [];
    l.forEach((h, i) => h.abre(abierta * (q.aCasa || !i ? -1.75 : 1.75)));
    const seVe = q.aCasa && abierta > 0.001;
    brilla.visible = seVe && !pueblo.cuarto;
    luzP[1].w = q.aCasa ? paso(0, 0.3, abierta) : 0;
    deCasa.visible = seVe && deNoche;
    deCasa.material.uniforms.uF.value = SALE_LUZ * (1 - tapa); // quien pasa por la puerta tapa la luz que sale
  }
  function sombra(i, o, alto, si) {
    const r = si && o.visible ? alto * 0.78 : 0;
    S4.setMatrixAt(i, r ? M4.makeScale(r, 1, r * 0.92).setPosition(o.position.x, o.position.y + 0.03, o.position.z + alto * 0.04) : NADA);
  }
  /** Pone la hueca en su cabina, o la quita. */
  function pon(cab, hueca, si) {
    if (si === (hueca.parent === cab)) return;
    if (si) { cab.add(hueca); hueca.position.set(0, 0, 0); hueca.rotation.set(0, 0, 0); } else { cab.remove(hueca); if (!dentro) cab.children[0].visible = true; }
  }
  function guarda() {
    if (!viva) return;
    viva = false;
    G.visible = false;
    pon(roja, gente.huecas[0], false);
    pon(amarilla, gente.huecas[1], false);
    for (const l of Object.values(gente.hojas)) for (const h of l) h.abre(0);
    luzEn = null;
  }

  return {
    grupo: G,
    /** Si el teleférico anda ahora, por el reloj, y si uno se puede subir: en la última vuelta y en la primera, la amarilla va sola. */
    get corre() { return corre; },
    get puede() { return corre && !(viva && plan && !dentro); },
    get luz() { return luzEn; },
    get plan() { return plan; },
    /** Para las pruebas: quiénes se ven y dónde, el vecino al final. */
    get va() {
      const gente1 = () => (viva ? [...gente.tres, gente.v].filter((s) => s.obj.visible).map((s, i) => ({ n: s.quien + (s === gente.v ? '' : gente.tres.indexOf(s)), i, p: s.obj.position.clone(), r: s.obj.rotation.y, alto: s.va ?? s.alto })) : []), l = gente1().map((q) => q.p.toArray().map((n) => Number(n.toFixed(2))));
      return { viva, corre, sentados: D.sentados, gente: gente1, quien: l.at(-1) ?? [ANDEN.en(0, 0)[0], ANDEN.y, ANDEN.en(0, 0)[1]], todos: l, plan: plan && { fin: plan.fin, llegan: plan.llegan, abre: plan.abrePuerta, cierra: plan.cierraPuerta, P: plan.P } };
    },
    /**
     * Se llama antes de mover las cabinas. `s`, los segundos del día; `hoy`, los cambios del día (dia-3d.js: `cabinas`); `anda`, lo que dice el día si no hay
     * reloj; `alguien`, si uno va en la amarilla: entonces todo espera a que se baje. Devuelve los segundos por los que van las cabinas, o null.
     */
    mira(t, s, { hoy, anda: siempre, alguien = false, deUna = false }) {
      if (s !== S0 || t < tS) tS = t;
      if (s !== null && s < S0 - 3600) tarde = {}; // otro día
      S0 = s;
      dentro = alguien;
      sabe = Boolean(hoy && s !== null && !deUna);
      if (!hoy || s === null || t - tS > 0.5) { corre = siempre; sabe = false; return null; } // una hora prestada (Modo ambiental) no pasa
      agenda(hoy);
      if (dentro) for (const e of eventos) if (!e.sale) while (abs(s - cierra(e)) < 3 * CICLO && s > cierra(e) - MEDIO - 6 && s < cierra(e) + 6) tarde[e.s] = (tarde[e.s] ?? 0) + CICLO;
      corre = anda(s);
      return s;
    },
    /** Después de mover las cabinas. `foto`: en una captura no hay paseo; `sola`: las cabinas salen vacías, que es como quedan de noche. */
    mueve(t, { foto = false, calma = false, sola = false } = {}) {
      let w = null, e = null;
      cuadros++;
      if (sabe && !foto && !calma && !dentro) for (const q of eventos) {
        const x = q.sale ? q.t + 6 - S0 : S0 - cierra(q);
        if (x < -MEDIO - 57 || x > 400) continue;
        // Un poco antes se va armando todo, de a una pieza por cuadro.
        if (q.sale ? x > 330 : x < -MEDIO - 37) { if (porHacer.length) junta(true); else vecino(quienVa(q.t)); continue; }
        // Al volver hace falta saber cuánto tardan: el plan de esa mañana se traza un poco antes.
        const c = `${clave}|${q.s}`;
        // Se traza otra vez con quien de verdad esté en la plaza: de noche, al ir llegando; por la mañana, justo antes de salir. Y al abrir la app,
        // cuando ya cada quien está en su sitio, que en el primer cuadro todavía no.
        if (cual !== c) { junta(); plan = traza(q, x > 50 || Boolean(q.sale)); cual = c; plan.aCiegas = cuadros < 3; plan.pronto = Boolean(q.sale) && x > plan.fin + 6; } else if (plan.aCasa) {
          if (plan.aCiegas && cuadros >= 3) plan = Object.assign(traza(q, plan.conPlaza, true), { pronto: plan.pronto });
          else if ((!plan.conPlaza && x > plan.dos.fin - 32) || (plan.pronto && x < plan.fin + 6)) plan = traza(q, true, true);
        }
        if (x < plan.fin) { w = x; e = q; }
      }
      if (e) {
        viva = G.visible = true;
        pinta(w, t, false);
        return;
      }
      guarda();
      if (dentro) return;
      // Sin nadie esperando: si para, las dos vacías y a oscuras.
      const si = corre && !sola;
      D.ocupa(si, si, si);
      roja.children[0].visible = amarilla.children[0].visible = true;
    },
  };
}
