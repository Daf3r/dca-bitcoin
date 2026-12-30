// (560) A la altura del gato. Mientras alguien mira desde aquí, el gato de la plaza sale a dar una vuelta y la cámara lo sigue a ras de suelo:
// los ositos se ven enormes. Es el mismo gato de siempre: antes deja su banca, su escondite o el claro, y al acabar vuelve a pie.
// Nada está escrito: escoge a dónde ir según lo que haya hoy en la plaza, rodea lo que estorba y se aparta de quien camina.
// Detrás va la cámara, por donde él ya pisó: ahí se cabe seguro. Si él pasa a su lado, lo espera y solo lo mira pasar.
import * as T from 'three';
import { animal } from './animales.js';
import { conGente, FIJOS, largoDe, mapa, ruta } from './camina.js';
import { corrido, pideCeder, VA } from './cede.js';
import { alCallejon, FONDO } from './mascotas.js';
import { PISO } from './pueblo.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, atan2, cos, exp, hypot, max, min, sin, sqrt } = Math;
const ALTO = 1.75, ZANCADA = 1.05, LENTO = 1.35, PRISA = 2.7, ACELERA = 3, GIRO = 3.4;
const cerca = (a, b) => { const d = (a - b) % (2 * PI); return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };
/** Cuántos grados se puede abrir la mirada para que quepa entera una cara que pasa cerca. */
const ABRE = [0, 6, 12, 16];
/** A dónde le gusta ir: [x, z, qué mira]. Si hoy está ocupado, se lo salta. */
const SITIOS = [
  [-41, 108.8, [-45.6, 104.2]], [-51.4, 100.7, [-45.6, 104.2]], [-38.7, 100.9, [-39.4, 97.5]], [-29.4, 101.3, [-29.4, 97.4]], [-24.6, 101.6, [-24.3, 98.3]], [-37.4, 108.9, [-37.5, 111.7]],
  [-31.6, 107.6, [-29.6, 111.4]], [-49, 98.4, [-52.6, 93.5]], [-22.4, 104.6, [-17.4, 97.1]], [-34.2, 98.8, [-33.6, 94]], [-50.6, 106.6, [-51.6, 110.2]], [-33.4, 104.2, [-39.2, 91.2]], [-54.6, 104.4, [-57, 95]], [-27.6, 105.6, [-36, 96]],
];
/** Por dónde asoma, y a dónde mira la cámara mientras llega. */
const BOCA = [-36.7, 95.4];
/** Por detrás del kiosco y de la ceiba no se pasea: ahí la cámara miraría las casas por la espalda. */
const FONDO_CERRADO = [-47.8, -35.9, 84, 93.4];
/** Las macetas de las fachadas, con sus hojas: de lejos no estorban a nadie, a esta altura son una selva. */
const MACETAS = [[-41.8, 94.6, 0.8], [-30.25, 94.6, 0.95], [-23.35, 94.25, 0.9], [-19.6, 94.9, 0.85], [-54.6, 99, 0.95], [-20.4, 108.8, 1.1]];
/** Por dónde cuelga la guirnalda de focos, del kiosco a los faroles: se aterriza de este lado, para no cruzarla. */
const guirnalda = (x) => 95.65 + max(0, -36.9 - x) * 0.28 + max(0, x + 29.1) * 0.25;
/** Mientras corretean alrededor de la fuente, ese redondel es suyo. */
const CORRO = Object.assign([-45.7, 104.2, 5.5], { vivo: true });

/** Lo que mide un rayo desde (x, z) hacia `a` antes de tocar algo: círculos [x, z, r] y rectángulos [x0, x1, z0, z1], con `aire` alrededor. */
function rayo(x, z, a, L, cosas, aire) {
  const u = sin(a), v = cos(a);
  let d = L;
  for (const e of cosas) {
    if (e.length === 4) {
      const [x0, x1, z0, z1] = [e[0] - aire, e[1] + aire, e[2] - aire, e[3] + aire];
      let t0 = 0, t1 = d;
      for (const [p, w, a0, a1] of [[x, u, x0, x1], [z, v, z0, z1]]) {
        if (abs(w) < 1e-6) { if (p < a0 || p > a1) t1 = -1; continue; }
        const q = (a0 - p) / w, s = (a1 - p) / w;
        t0 = max(t0, min(q, s)); t1 = min(t1, max(q, s));
      }
      if (t0 < t1) d = min(d, t0);
    } else {
      const dx = e[0] - x, dz = e[1] - z, k = dx * u + dz * v, r = e[2] + aire, h = r * r - (dx * dx + dz * dz - k * k);
      if (k > 0 && h > 0) d = min(d, max(0, k - sqrt(h)));
    }
  }
  return d;
}
const FINOS = FIJOS.filter((e) => e.length === 3 && e[2] < 0.5), GRUESOS = FIJOS.filter((e) => !FINOS.includes(e));

/**
 * @param {{ osos: any, vis: any, estorbos: () => number[][], seVe: (p: number[], alto?: number) => boolean }} de el pueblo, las visitas (de ahí sale el
 *   gato), lo que haya hoy en la plaza y si un punto se ve ahora mismo en la pantalla
 */
export function aGatas({ osos, vis, estorbos, seVe }) {
  const G = new T.Group(), quieto = animal('gato', { alto: ALTO, fase: 0.4 }), de4 = animal('gatoAnda', { alto: ALTO, fase: 0.4 });
  G.add(quieto.obj, de4.obj);
  quieto.obj.visible = de4.obj.visible = false;
  G.visible = false;
  /** 'no' · 'llama' (deja lo que hacía) · 'pasea' · 'seVa' (al callejón, y de ahí a su sitio) */
  let fase = 'no', meta = null, via = [], por = 0, ancho = 9, desde = 0, sentado = 0, replan = 0, ultimos = [], toque = -99, semilla = 1, lluvia = 0, alto1 = 1, pedido = 0;
  const a = { x: 0, y: PISO, z: 0, ry: 0, v: 0, anda: 0, zanco: 0, sienta: 0, salto: 0 }, brinco = { de: null, a: null, u: 0 };
  const cabeza = new T.Vector3(), v3 = new T.Vector3(), azar = () => { semilla = (Math.imul(semilla ^ (semilla >>> 15), 2246822519) + 3266489917) >>> 0; return semilla / 4294967296; };

  // ── Quién anda por la plaza ──
  const antes = new Map();
  /** Los de ahora: { x, z, r, vx, vz }. A qué paso van sale de dónde estaban en el cuadro anterior. */
  let gente = [], corren = -99, hoy = [], reloj = 0;
  function mira(dt, t) {
    gente = []; reloj = t;
    const uno = (id, x, y, z, r, oso) => {
      if (y > PISO + 2 || z < 84 || z > 122 || x < -72 || x > -8) { antes.delete(id); return; }
      const [cx, cz] = oso ? corrido(oso) : [0, 0], bx = x - cx, bz = z - cz, p = antes.get(id) ?? { x: bx, z: bz, vx: 0, vz: 0 }, k = 1 - exp(-dt * 8); // a qué paso va, sin contar lo que se hizo a un lado (cede.js)
      if (dt > 0) {
        const vx = (bx - p.x) / dt, vz = (bz - p.z) / dt, salta = hypot(vx, vz) > 9, de = atan2(p.vx, p.vz), iba = hypot(p.vx, p.vz);
        p.vx += ((salta ? 0 : vx) - p.vx) * k; p.vz += ((salta ? 0 : vz) - p.vz) * k;
        p.w = (p.w ?? 0) + ((iba > 0.4 ? tope(cerca(atan2(p.vx, p.vz), de) / dt, -2, 2) : 0) - (p.w ?? 0)) * k * 0.5; // cuánto dobla: quien corre en redondo sigue en redondo
      }
      p.x = bx; p.z = bz;
      antes.set(id, p);
      const v = hypot(p.vx, p.vz), h = atan2(p.vx, p.vz), w = p.w ?? 0;
      gente.push({ x, z, r, oso, cy: oso ? y + 0.87 * oso.alto * (oso.crece ?? 1) : 0, vx: p.vx, vz: p.vz, v, en: v < 0.25 ? () => [x, z] : (s) => [x + sin(h + (w * s) / 2) * v * s, z + cos(h + (w * s) / 2) * v * s] });
    };
    for (const s of osos.todos) if (s.obj.visible) uno(s.quien, s.obj.position.x, s.obj.position.y, s.obj.position.z, 0.3 * s.alto * (s.crece ?? 1), s); else antes.delete(s.quien);
    const p = vis.mascotas(t).perro;
    if (vis.perro) uno('perro', p.x, p.y, p.z, 0.75);
    for (const [i, o] of vis.sueltos.plaza.aqui.entries()) uno(`suelto${i}`, o.x, o.y, o.z, 0.3 * o.alto);
    if (gente.some((q) => q.v > 1.7 && hypot(q.x - CORRO[0], q.z - CORRO[1]) < 6)) corren = t;
    hoy = [...estorbos(), ...MACETAS, ...(t - corren < 8 ? [CORRO] : [])];
  }
  const parados = () => gente.map((q) => [q.x, q.z, q.r + 0.7]);
  /** ¿Cabe ahí, sin nadie encima ni nada en medio? */
  const cabe = (x, z, aire = 0.75) => ![...GRUESOS, ...FINOS, ...hoy].some((e) => (e.length === 4 ? x > e[0] - aire && x < e[1] + aire && z > e[2] - aire && z < e[3] + aire : hypot(x - e[0], z - e[1]) < e[2] + aire)) && !gente.some((q) => hypot(x - q.x, z - q.z) < q.r + 1);

  /** ¿Pasa por ahí la cámara? */
  const cabeCam = (x, z) => !parados().some(([u, v, q]) => hypot(x - u, z - v) < q - 0.05) && ![...GRUESOS, ...FINOS, ...hoy].some((e) => (e.length === 4 ? hypot(x - tope(x, e[0], e[1]), z - tope(z, e[2], e[3])) : hypot(x - e[0], z - e[1]) - e[2]) < 0.45);

  // ── El paseo ──
  function escoge(t) {
    const libres = SITIOS.map((s, i) => ({ s, i, d: hypot(s[0] - a.x, s[1] - a.z) })).filter(({ s, i, d }) => d > 3.5 && !ultimos.includes(i) && cabe(s[0], s[1]));
    // De frente antes que de vuelta: así la cámara no tiene que dar media vuelta.
    for (const q of libres) q.c = abs(cerca(atan2(q.s[0] - a.x, q.s[1] - a.z), a.ry)) * 2.2 + abs(q.d - 9) * 0.22 + azar() * 1.6;
    libres.sort((p, q) => p.c - q.c);
    // Y por donde quepa también la cámara, que va detrás: si no, se queda atorada contra alguien.
    const pasa = (q) => { const [x, z] = q.s; meta = { x, z }; traza(); const l = largoDe(via); for (let d = 1; d < l; d += 0.4) if (!cabeCam(...enVia(d))) return false; q.ancho = ancho; return ancho > 2.4; }, unos = libres.slice(0, 6), mejor = unos.find(pasa) ?? unos.filter((q) => q.ancho).sort((p, q) => q.ancho - p.ancho)[0] ?? libres[0];
    if (!mejor) { ultimos = ultimos.slice(-1); meta = null; sentado = t + 4; return; }
    ultimos = [...ultimos, mejor.i].slice(-5);
    meta = { x: mejor.s[0], z: mejor.s[1], mira: mejor.s[2] };
    traza();
  }
  /** Lo más cerca que pasa ese camino de alguien parado, sin contar el primer paso ni el último. */
  const holgura = (V) => { const de = [a.x, a.z], l = largoDe(V); let m = 9; for (let s = 1.2; s < l - 1.2; s += 0.4) { const [x, z] = enVia(s, V); for (const q of gente) if (q.v < 0.5 && hypot(q.x - de[0], q.z - de[1]) > 1.6) m = min(m, hypot(q.x - x, q.z - z)); } return m; };
  /**
   * Por dónde va: una fila de gente se rodea, no se cruza, porque la cámara pasa por donde él pisó y a esa altura le quedarían medias caras
   * encima. De lo más ancho a lo más justo, el primer camino que de veras guarda esa distancia y no da un rodeo enorme.
   */
  function traza(sale) {
    por = 0;
    if (sale) { via = [[a.x, a.z], ...alCallejon([a.x, a.z], parados().map(([x, z]) => [x, z])).anda]; return; }
    const M = mapa([...hoy, FONDO_CERRADO]), yo = cam.hay && !pedido ? [[cam.x, cam.z, 1.9]] : [], va = (sitio) => ruta(conGente(M, [...gente.map((q) => [q.x, q.z, max(q.r + 0.7, q.v < 0.5 ? sitio : 0)]), ...yo]), [a.x, a.z], [meta.x, meta.z]);
    via = va(0);
    let mejor = holgura(via);
    const corto = largoDe(via);
    for (const sitio of [2.8, 2.3, 1.8]) {
      if (mejor > sitio - 0.3) break;
      const V = va(sitio), h = holgura(V);
      if (h > mejor + 0.2 && largoDe(V) < corto * 1.9 + 4) { via = V; mejor = h; }
    }
    ancho = mejor;
  }
  /** El punto del camino que va a tantos metros. */
  const enVia = (s, V = via) => { let q = max(0, s); for (let i = 1; i < V.length; i++) { const l = hypot(V[i][0] - V[i - 1][0], V[i][1] - V[i - 1][1]); if (q <= l || i === V.length - 1) { const k = min(1, q / (l || 1)); return [mezcla(V[i - 1][0], V[i][0], k), mezcla(V[i - 1][1], V[i][1], k)]; } q -= l; } return V.at(-1); };
  /** Hacia dónde lo empuja quien camina: el que va a pasar cerca en el próximo segundo y pico. */
  function empuja() {
    let x = 0, z = 0;
    for (const q of gente) for (const w of [0, 0.4, 0.8, 1.2, 1.6]) {
      if (w && q.v < 0.25) break;
      const [qx, qz] = q.en(w), dx = a.x - qx, dz = a.z - qz, d = hypot(dx, dz) || 0.01, f = tope((q.r + 1.45 - w * 0.2 - d) / 0.9);
      if (!f) continue;
      // De lado a su paso, no hacia donde va.
      const l = q.v, s = l > 0.25 ? Math.sign(dx * q.vz - dz * q.vx) || 1 : 0;
      x += f * (l > 0.25 ? (s * q.vz) / l + (dx / d) * 0.5 : dx / d);
      z += f * (l > 0.25 ? (-s * q.vx) / l + (dz / d) * 0.5 : dz / d);
    }
    const l = hypot(x, z);
    return l > 1 ? [x / l, z / l, 1] : [x, z, l];
  }
  /** Si al seguir se cruzaría con alguien, espera a que pase. */
  const cede = () => gente.some((q) => q.v > 0.4 && hypot(a.x - q.x, a.z - q.z) > q.r + 0.7 && [0.4, 0.8, 1.2, 1.6, 2].some((w) => { const [x, z] = enVia(por + LENTO * w), [qx, qz] = q.en(w); return hypot(x - qx, z - qz) < q.r + 0.95; }));
  function camina(dt, t) {
    const [ex, ez, e] = empuja(), largo = largoDe(via);
    // Por dónde va del camino: lo más cerca, sin volver atrás.
    let d0 = 1e9, s0 = por;
    for (let s = por; s <= min(largo, por + 2.5); s += 0.1) { const [x, z] = enVia(s), d = hypot(x - a.x, z - a.z); if (d < d0 - 1e-6) [d0, s0] = [d, s]; }
    por = s0;
    const queda = largo - por, sale = fase === 'seVa', fin = !meta && !sale;
    let [px, pz] = fin ? [a.x, a.z] : enVia(por + 1.1);
    px += ex * 1.6; pz += ez * 1.6;
    const falta = fin ? 0 : max(queda, hypot(px - a.x, pz - a.z) * (queda < 1.1 ? 1 : 0)), llego = !sale && (fin || falta < 0.35) && e < 0.12;
    const v = llego || (e < 0.12 && cede()) ? 0 : min(e > 0.35 ? PRISA : sale || lluvia > 0.05 ? 2.3 : LENTO, sqrt(2 * ACELERA * 0.5 * max(0, sale ? 9 : falta - 0.1) + e * 4));
    const rumbo = llego ? (meta ? atan2(meta.mira[0] - a.x, meta.mira[1] - a.z) : a.ry) : atan2(px - a.x, pz - a.z), gira1 = cerca(rumbo, a.ry), enPie = a.sienta < 0.15;
    const va = enPie ? v * max(0, cos(gira1)) ** 1.5 : 0;
    a.v += tope(va - a.v, -ACELERA * 1.6 * dt, ACELERA * dt);
    const g = enPie ? tope(gira1 * 5, -GIRO, GIRO) * dt : 0;
    a.ry += g;
    a.x += sin(a.ry) * a.v * dt;
    a.z += cos(a.ry) * a.v * dt;
    // A nadie se le echa encima, ni empujado.
    for (const q of gente) { const dx = a.x - q.x, dz = a.z - q.z, d = hypot(dx, dz) || 0.01, f = q.r + 0.4 - d; if (f > 0) { const k = min(f, (2 + q.v) * dt) / d; a.x += dx * k; a.z += dz * k; } }
    a.zanco += (a.v * dt + abs(g) * 0.35) / ZANCADA;
    a.anda += (min(1, a.v / 0.7 + abs(g / (dt || 1)) * 0.22) - a.anda) * min(1, dt * 12);
    const abajo = llego && a.v < 0.12 && abs(gira1) < 0.12;
    a.sienta = tope(a.sienta + (abajo ? 1.7 : -2.4) * dt);
    if (abajo && !sentado) sentado = t + (lluvia > 0.05 ? 3 : 5.5 + azar() * 4);
    return { llego, queda };
  }
  /** Quien lo tiene delante baja la vista a verlo: la cámara está a su lado. */
  function loVen(t) {
    for (const s of osos.todos) {
      if (!s.obj.visible || t - s.mirado < 16) continue;
      const p = s.obj.position, dx = a.x - p.x, dz = a.z - p.z, d = hypot(dx, dz);
      if (d < 4.6 && abs(cerca(atan2(dx, dz), s.obj.rotation.y)) < 0.9) { s.mirado = t; return; }
    }
  }
  function sale(d, t) {
    Object.assign(a, { x: d.x, y: PISO, z: d.z, ry: d.ry ?? 0, v: 0, anda: 0, sienta: d.sienta ?? 0 });
    // De lo alto de la banca baja de un brinco.
    if (d.y > PISO + 0.3) { brinco.de = [d.x, d.y, d.z]; brinco.a = [d.x, PISO, d.z + 1.4]; brinco.u = -0.35; } else brinco.de = brinco.a = null;
    fase = 'pasea'; sentado = 0; desde = t; replan = t + 1;
    if (!cam.hay || brinco.de || d.sienta === 1) planta(t);
  }
  function mueve1(dt, t) {
    if (brinco.de) {
      // Se levanta, brinca y cae.
      a.sienta = max(0, a.sienta - dt * 2.6);
      brinco.u += dt / 0.6;
      const u = tope(brinco.u), { de, a: b } = brinco;
      a.salto = u > 0 && u < 1 ? u : 0;
      a.ry += tope(cerca(atan2(b[0] - de[0], b[2] - de[2]), a.ry) * 6, -5, 5) * dt;
      a.x = mezcla(de[0], b[0], u); a.z = mezcla(de[2], b[2], u); a.y = mezcla(de[1], b[1], u * u) + 0.42 * sin(PI * u);
      if (u === 1) { brinco.de = null; a.y = PISO; a.salto = 0; if (meta) traza(); }
      return;
    }
    if (fase === 'seVa' && via.length < 2) traza(true);
    if (!meta && fase === 'pasea' && t > sentado) { sentado = 0; escoge(t); }
    const { queda } = camina(dt, t);
    if (fase === 'seVa') { if (queda < 0.3) termina(); return; }
    if (sentado && t > sentado && a.sienta === 1) { sentado = 0; escoge(t); }
    else if (sentado && a.sienta < 0.5 && a.v > 0.3) { sentado = 0; escoge(t); } // lo levantaron: sigue su camino
    if (t > replan) {
      replan = t + 1.1;
      // Si a donde va ya se sentó otro, o alguien se paró en el camino, cambia de idea.
      if (meta && !sentado && !cabe(meta.x, meta.z, 0.5)) escoge(t);
      else if (meta && !sentado) traza();
      loVen(t);
    }
  }
  function termina() { fase = 'no'; G.visible = false; via = []; meta = null; vis.gatoFuera(false); }

  // ── La cámara ──
  const cam = { hay: false, x: 0, z: 0, vx: 0, vz: 0, y: PISO + 1.15, mira: null, gira: 0, d: 4, lejos: 4.2, via: null, rehace: 0, espera: 0, junto: 99, sitio: null, juzga: 0, atora: 0, lado: 0, quiere: 0, abre: 0, abrira: 0, mide: 0, dobla: 0, lado0: 0, huye: null }, pose = { p: new T.Vector3(), o: new T.Vector3(), fov: 52, aire: 0, cerca: 0.35, pisa: 0.7, posa: true };
  /** Por dónde ha pisado el gato, cada palmo. */
  let huellas = [];
  const AIRE = 0.55, tapa = () => [...GRUESOS, ...hoy, ...gente.filter((q) => q.v < 0.6).map((q) => Object.assign([q.x, q.z, q.r], { vivo: true }))];
  const libre = (x, z, x1, z1, cosas, aire) => { const l = hypot(x1 - x, z1 - z); return rayo(x, z, atan2(x1 - x, z1 - z), l, cosas, aire) > l - 0.02; };
  /** A dónde va primero, y desde dónde se le ve llegar: delante de él y a un lado de su camino, donde quepa la cámara y nada lo tape. */
  function planta(t) {
    cam.hay = false; huellas = []; ultimos = [];
    semilla = (Math.floor(t * 7) * 2654435761 + 97) >>> 0 || 1;
    // El brinco de la banca cuenta desde donde cae.
    const { x, z } = a, [cx, cz] = brinco.a ? [brinco.a[0], brinco.a[2]] : [x, z];
    a.x = cx; a.z = cz;
    escoge(t);
    a.x = x; a.z = z;
    const cosas = tapa(), fijas = [...GRUESOS, ...hoy], largo = largoDe(via), pasos = Array.from({ length: 24 }, (_, i) => enVia(min(largo, i * 0.5))), sale0 = cz < 94 ? BOCA : [cx, cz];
    let mejor = null, c0 = 1e9;
    // Por dónde va a pasar la gente en los próximos segundos, tampoco.
    const pasan = gente.filter((q) => q.v > 0.25).flatMap((q) => [0.8, 1.6, 2.4, 3.2, 4].map((w) => [...q.en(w), q.r]));
    for (let i = 0; i < 72; i++) for (const r of [3.6, 4.6, 5.6, 6.8, 8.2]) {
      const w = (i / 72) * 2 * PI, px = sale0[0] + sin(w) * r, pz = sale0[1] + cos(w) * r;
      if (!cabe(px, pz, 0.7) || pz < 94.6) continue;
      const roce = min(...pasos.map(([u, v]) => hypot(u - px, v - pz))), c = abs(cerca(w, atan2(pasos[6][0] - sale0[0], pasos[6][1] - sale0[1]))) * 0.8 + max(0, 1.9 - roce) * 6 + abs(r - 4.6) * 0.3 + (!libre(px, pz, ...sale0, fijas, 0.25) ? 14 : !libre(px, pz, ...sale0, cosas, 0.25) ? 5 : 0) + (pz < guirnalda(px) + 0.9 ? 4 : 0) + pasan.reduce((l, [u, v, s]) => l + max(0, s + 1.2 - hypot(u - px, v - pz)), 0) * 1.5;
      if (c < c0) [mejor, c0] = [[px, pz], c];
    }
    const [px, pz] = mejor ?? [sale0[0], sale0[1] + 5];
    Object.assign(cam, { hay: true, x: px, z: pz, vx: 0, vz: 0, y: PISO + 1.15, mira: null, gira: 0, d: 4, lejos: 4.2, via: null, espera: t + 16, junto: 99, sitio: null, juzga: 0, atora: 0 });
    if (cz >= 94) traza(); // ahora que se sabe dónde está, que la rodee
  }
  /** Las caras de quienes están cerca: [x, y, z, medio ancho, hacia dónde mira]. */
  const caras = () => gente.filter((q) => q.oso && q.v < 0.5 && hypot(q.x - a.x, q.z - a.z) < 9).map(({ oso: s, x, z }) => {
    const alto = s.alto * (s.crece ?? 1);
    s.obj.updateWorldMatrix(true, false);
    s.huesos[7].getWorldPosition(v3);
    return [v3.x, max(s.obj.position.y + 0.3 * alto, v3.y) + 0.13 * alto, v3.z, 0.2 * alto, s.obj.rotation.y, x, z];
  });
  /** Desde ahí, mirando al gato, ¿a cuántos se les cortaría la cara con la orilla de la pantalla? Entera o fuera, bien; a medias, de cerca, parece un error. */
  function cortadas(px, pz, x, z, lista, holgura = 0) {
    const d = hypot(x - px, z - pz), m = atan2(x - px, z - pz), y = PISO + 1.15 + max(0, 2.8 - d) * 0.5, D = max(2.5, d), sube = atan2(PISO + 1.75 + min(D, 5) * 0.09 - y, D), alto = Math.tan(((alto1 < 1 ? 60 : 52) * PI) / 360);
    let n = 0;
    for (const [cx, cy, cz, r, ry, ox, oz] of lista) {
      const dx = cx - px, dz = cz - pz, e = hypot(dx, dz);
      const atras = cos(atan2(px - ox, pz - oz) - ry) < -0.2;
      if (e > (atras ? 2.8 : 4.2)) continue;
      const g = cerca(atan2(dx, dz), m), fondo = e * cos(g), va = (cy - y) * cos(sube) - fondo * sin(sube), z1 = fondo * cos(sube) + (cy - y) * sin(sube);
      if (z1 < 0.1) continue;
      const u = (e * sin(g)) / z1 / alto / alto1, w = va / z1 / alto, ru = (r * 1.1) / z1 / alto / alto1 + holgura * 0.2, rw = (r * 1.7) / z1 / alto + holgura * 0.1;
      const dentro = abs(u) + ru < 1 && abs(w) + rw < 1, fuera = abs(u) - ru > 1 || abs(w) - rw > 1;
      if (!dentro && !fuera) n += atras ? (alto1 < 1 ? 0.7 : 0) : 1 + max(0, 3 - e) * 0.5;
    }
    // Y que nadie se ponga en medio, ni quede tan cerca que sea una pared.
    for (const q of gente) {
      if (q.v >= 0.5) continue;
      const dx = q.x - px, dz = q.z - pz, e = hypot(dx, dz), g = cerca(atan2(dx, dz), m), l = abs(e * sin(g)), f = e * cos(g);
      if (f > 0.2 && f < d - 0.5 && l < q.r * 0.75 + holgura) n += 2.5;
      else if (f > 0 && f < 2.3 && l - q.r < f * alto * alto1) n += 0.6 + (2.3 - f) * 0.8;
    }
    return n;
  }
  /**
   * Andando, la mirada se corre un poco a un lado o se abre: así, a quien queda en la orilla de la pantalla se le ve la cara entera o no se le ve.
   * Se escoge para el segundo que viene, según a dónde van la cámara, el gato y la gente, y sin que el gato se salga del cuadro.
   */
  function ladea(x, z, d, delante) {
    // Con el gato sentado la imagen se queda quieta un buen rato: ahí se cuida también a los de más lejos.
    const quieto = a.sienta > 0.5 && a.v < 0.2, cerca1 = gente.filter((q) => q.oso && hypot(q.x - cam.x, q.z - cam.z) < (quieto ? 8.5 : 5.5));
    const base1 = alto1 < 1 ? 60 : 52, ve = [], luego = [];
    let mejor = [0, 0], c0 = 1e9;
    if (cerca1.length) {
      const va = hypot(cam.vx, cam.vz);
      // La cámara va por donde él pisó: de la huella que le queda más cerca, en adelante.
      let n = 0, d1 = 1e9;
      for (let i = huellas.length - 1; i >= 0; i--) { const e = hypot(huellas[i][0] - cam.x, huellas[i][1] - cam.z); if (e < d1) [n, d1] = [i, e]; }
      const sigue1 = !cam.sitio && va > 0.4 && d1 < 1.6 && n < huellas.length - 4;
      let px = cam.x, pz = cam.z, m = cam.mira - cam.lado, gira1 = cam.dobla;
      // Los próximos segundos, paso a paso: a dónde irá la cámara, a dónde el gato y hacia dónde estará mirando.
      for (let w = 0.15; w < 2.9; w += 0.15) {
        if (sigue1) { const [hx, hz] = huellas[min(huellas.length - 1, n + Math.round((va * w) / 0.13))]; px = hx + (cam.x - huellas[n][0]) * (1 - w * 0.4); pz = hz + (cam.z - huellas[n][1]) * (1 - w * 0.4); }
        else if (cam.sitio) { const q = hypot(cam.sitio[0] - cam.x, cam.sitio[1] - cam.z) || 1, f = min(1, (max(0.4, va) * w) / q) * 0.9; px = mezcla(cam.x, cam.sitio[0], f); pz = mezcla(cam.z, cam.sitio[1], f); }
        else { px += cam.vx * 0.15; pz += cam.vz * 0.15; }
        const [vx, vz] = a.v > 0.3 && via.length > 1 ? enVia(por + a.v * w) : [x, z], [ax, az] = a.v > 0.3 && via.length > 1 ? enVia(por + a.v * w + delante) : [x + sin(a.ry) * delante, z + cos(a.ry) * delante], D = max(2.5, hypot(vx - px, vz - pz)), y = cam.y;
        gira1 += tope((tope(cerca(atan2(ax - px, az - pz), m) * 3.4, -0.8, 0.8) - gira1) * 5, -2.6, 2.6) * 0.15;
        m += gira1 * 0.15;
        const sube = atan2(PISO + 1.75 + min(D, 5) * 0.09 - y, D);
        (w < 1.9 ? ve : luego).push({ px, pz, gx: vx, gz: vz, y, m, sube, w, quieto, peso: 1.12 - w * 0.5, caras: cerca1.map((q) => { const s = q.oso, alto = s.alto * (s.crece ?? 1), [qx, qz] = q.en(w), sale = 0.2 * alto; return [qx + sin(s.obj.rotation.y) * sale, q.cy, qz + cos(s.obj.rotation.y) * sale, 0.2 * alto, s.obj.rotation.y, qx, qz]; }) });
      }
      const cabe1 = (w, abre) => abs(w) + atan2(0.42, d) < Math.atan(Math.tan(((base1 + abre) * PI) / 360) * alto1) * (alto1 < 1 ? 0.95 : 0.74);
      for (const abre of ABRE) for (let i = -8; i <= 8; i++) {
        const w = i * 0.05;
        if (i && !cabe1(w, abre)) continue;
        let c = abs(w) * 1.2 + abre * 0.03 + abs(w - cam.quiere) * 1.6 + abs(abre - cam.abrira) * 0.015;
        // Girar y abrir también tarda: en cada momento se cuenta con lo que de veras habrá alcanzado a hacer.
        for (const q of ve) { if (c >= c0) break; const l = cam.lado + tope(w - cam.lado, -0.75 * q.w, 0.75 * q.w), ab = cam.abre + tope(abre - cam.abre, -12 * q.w, 12 * q.w); c += q.peso * enOrilla(q, l, Math.tan(((base1 + ab) * PI) / 360), (ab * PI) / 360); }
        if (c < c0) [mejor, c0] = [[w, abre], c];
      }
    }
    [cam.quiere, cam.abrira] = mejor;
    // Con el gato quieto es la cámara la que busca dónde ponerse: que nadie le cambie la cuenta. Quien ya se corrió, espera ahí.
    if (pedido) return; // lo mira la tele, desde otro lado: aquí no hay a quién hacerle sitio
    if (a.v > 0.2 && !cam.sitio) hazSitio(cerca1, [...ve, ...luego], base1); else for (const { oso: s } of cerca1) if (!s.cede?.camina && s.cede?.hasta > reloj - 0.2) s.cede.hasta = reloj + 0.6;
    // Si ni así cabe, además se aparta de quien se quedó a medias.
    cam.huye = null;
    for (const q of c0 > 0.8 && c0 < 1e9 ? cerca1 : []) {
      const e = hypot(cam.x - q.x, cam.z - q.z) || 1, s = q.oso, alto = s.alto * (s.crece ?? 1), base1 = alto1 < 1 ? 60 : 52;
      if (e < 3.6 && enOrilla({ px: cam.x, pz: cam.z, y: cam.y, m: cam.mira, sube: atan2(PISO + 1.75 + min(cam.d, 5) * 0.09 - cam.y, cam.d), caras: [[q.x + sin(s.obj.rotation.y) * 0.2 * alto, q.cy, q.z + cos(s.obj.rotation.y) * 0.2 * alto, 0.2 * alto, s.obj.rotation.y, q.x, q.z]] }, 0, Math.tan(((base1 + cam.abre) * PI) / 360), (cam.abre * PI) / 360)) { cam.huye = [(cam.x - q.x) / e, (cam.z - q.z) / e]; break; }
    }
  }
  /**
   * (659) Si ni corriendo ni abriendo la mirada cabe la cara de quien está parado, es él quien se hace a un lado (cede.js): lo justo para que se le vea
   * entera o no se le vea. Y vuelve a su sitio en cuanto desde ahí ya no se le corta.
   */
  function hazSitio(cerca1, ve, base1) {
    cerca1.forEach((q, i) => {
      const s = q.oso, [cx, cz] = corrido(s);
      if (!s.suelto1 || q.v > 0.25 || s.cede?.camina) return;
      const X = q.x - cx, Z = q.z - cz, r = q.r;
      /** Lo que se le cortaría en los próximos segundos si se fuera a (ox, oz) de su sitio. */
      const corta = (ox, oz) => {
        const l = hypot(ox - cx, oz - cz) || 1;
        let n = 0;
        for (const v of ve) {
          const f = min(1, (VA * max(0, v.w - 0.2)) / l), mx = (ox - cx) * f, mz = (oz - cz) * f, c = v.caras[i], w = cam.lado + tope(cam.quiere - cam.lado, -0.75 * v.w, 0.75 * v.w), ab = cam.abre + tope(cam.abrira - cam.abre, -12 * v.w, 12 * v.w);
          if (enOrilla({ ...v, caras: [[c[0] + mx, c[1], c[2] + mz, c[3], c[4], c[5] + mx, c[6] + mz]] }, w, Math.tan(((base1 + ab) * PI) / 360), (ab * PI) / 360)) n += hypot(c[0] + mx - v.px, c[2] + mz - v.pz) < 3.2 && cos(atan2(v.px - c[5] - mx, v.pz - c[6] - mz) - c[4]) > -0.2 ? 1 : 0.3;
        }
        return n;
      };
      const aqui = corta(0, 0), alla = s.cede ? corta(s.cede.ax, s.cede.az) : 99;
      if (aqui < 1.2) return;
      if (s.cede && alla < 2) { s.cede.hasta = reloj + 1.6; return; } // a donde va sirve: ahí se queda
      const lejos = (x, z, e) => (e.length === 4 ? hypot(x - tope(x, e[0], e[1]), z - tope(z, e[2], e[3])) : hypot(x - e[0], z - e[1]) - e[2]);
      const va = Array.from({ length: 7 }, (_, k) => enVia(por + k * 0.6)), fijas = [...GRUESOS, ...FINOS, ...hoy].filter((e) => lejos(X, Z, e) < 3), otros = gente.filter((o) => o !== q && hypot(o.x - X, o.z - Z) < 7);
      const hayCampo = (x, z) => hypot(x - cam.x, z - cam.z) > r + 0.55 && z > 94.6 && fijas.every((e) => lejos(x, z, e) > min(r * 0.9, lejos(X, Z, e) - 0.05)) && va.every(([u, v]) => hypot(u - x, v - z) > min(r + 0.45, hypot(u - X, v - Z) - 0.02))
        && otros.every((o) => (o.v < 0.25 ? [0] : [0, 0.6, 1.2, 1.8, 2.4, 3]).every((w) => { const [u, v] = o.en(w); return hypot(u - x, v - z) > min(r + o.r + 0.12, hypot(u - X, v - Z) - 0.02); }));
      /** Lo cerca que le queda, desde ahí, el camino de la cámara y lo que ella mira: apartarse no es ponérsele delante. */
      const estorba = (x, z) => ve.reduce((n, v) => { const ux = v.gx - v.px, uz = v.gz - v.pz, k = tope(((x - v.px) * ux + (z - v.pz) * uz) / (ux * ux + uz * uz || 1)); return min(n, hypot(x - v.px, z - v.pz) - 0.6, hypot(x - v.px - ux * k, z - v.pz - uz * k)); }, 9), yaEstorba = estorba(X, Z);
      let pone = null, k0 = aqui * 3;
      for (let j = 0; j < 12; j++) for (const l of [0.4, 0.7, 1, 1.35]) {
        const ox = sin((j / 12) * 2 * PI) * l, oz = cos((j / 12) * 2 * PI) * l, k = l + (s.cede ? hypot(ox - s.cede.ax, oz - s.cede.az) * 0.6 : 0);
        if (k >= k0 || !hayCampo(X + ox, Z + oz) || estorba(X + ox, Z + oz) < min(r + 0.7, yaEstorba)) continue;
        const queda = corta(ox, oz), n = k + queda * 3;
        if (queda <= min(aqui, alla) * 0.6 && n < k0) // por tan poco no se molesta a nadie, ni cambia de idea quien ya va
          [pone, k0] = [[ox, oz], n];
      }
      if (pone) pideCeder(s, ...pone, reloj + 1.6); else if (s.cede && alla < aqui) s.cede.hasta = reloj + 0.6;
    });
  }
  /** A cuántos se les corta la cara desde `v`, con la mirada corrida `w`. */
  function enOrilla({ px, pz, y, m, sube: s0, caras: lista, quieto }, w, alto, alza = 0) {
    let n = 0;
    const sube = s0 + alza;
    for (const [cx, cy, cz, r, ry, ox, oz] of lista) {
      const dx = cx - px, dz = cz - pz, e = hypot(dx, dz);
      const atras = cos(atan2(px - ox, pz - oz) - ry) < -0.25;
      if (e > (quieto ? 8 : atras ? 2.8 : 4.4) || e < 0.3) continue;
      const g = cerca(atan2(dx, dz), m + w), fondo = e * cos(g), z1 = fondo * cos(sube) + (cy - y) * sin(sube);
      if (z1 < 0.15) continue;
      const u = abs(e * sin(g)) / z1 / alto / alto1, h = abs((cy - y) * cos(sube) - fondo * sin(sube)) / z1 / alto, ru = (r * 1.7) / z1 / alto / alto1, rh = (r * 1.7) / z1 / alto;
      if (u - ru < 1 && h - rh < 1 && (u + ru > 1 || h + rh > 1)) n += atras ? 0.5 : e < 3.5 ? 1 + max(0, 3 - e) * 0.4 : quieto ? 0.85 : 4.4 - e;
    }
    return n;
  }
  /** Un sitio cerca desde donde se vea al gato, a nadie se le corte la cara y nadie tape. Si no hay, el que mejor. */
  function acomoda(x, z, todo, atorada) {
    const lista = caras(), ya = cortadas(cam.x, cam.z, x, z, lista);
    if (ya < 0.5) return null;
    let mejor = null, c0 = ya * 10 - 1;
    for (let i = 0; i < 36; i++) for (const r of [2.6, 3.4, 4.2, 5, 5.8]) {
      const w = (i / 36) * 2 * PI, px = x + sin(w) * r, pz = z + cos(w) * r, va = hypot(px - cam.x, pz - cam.z);
      if (va > 12 || pz < 94.6) continue;
      const c = min(va, 6) * 1.1 + abs(r - 4) * 0.5;
      if (c >= c0 || !cabe(px, pz, 0.6)) continue;
      const k = c + cortadas(px, pz, x, z, lista, 0.3) * 10;
      if (k >= c0 || !libre(px, pz, x, z, [...GRUESOS, ...hoy], 0.05)) continue;
      const k1 = k + (libre(cam.x, cam.z, px, pz, todo, AIRE * (atorada ? 0.2 : 0.8)) ? 0 : atorada ? 99 : 4);
      if (k1 < c0) [mejor, c0] = [[px, pz], k1];
    }
    return mejor;
  }
  /** Va a salir del callejón. */
  const asoma = (t) => { Object.assign(a, { x: FONDO[0], y: PISO, z: FONDO[2], ry: PI * 0.02 }); planta(t); };
  /** `x`, `z`: a quién se mira. */
  function sigue(dt, t, x, z, ry, parado) {
    const cosas = tapa(), todo = [...cosas.map((e) => (e.vivo && e !== CORRO ? Object.assign([e[0], e[1], e[2] + 0.2], { vivo: true }) : e)), ...FINOS], d = hypot(x - cam.x, z - cam.z), seLeVe = libre(cam.x, cam.z, x, z, cosas, -0.1), u = huellas.at(-1);
    // Si algo lo tapa, se arrima.
    const lejos = (cam.lejos += ((seLeVe ? (alto1 < 1 ? 4.9 : 4.2) : 2.4) - cam.lejos) * (1 - exp(-dt * 1.2)));
    if (fase === 'pasea' && (!u || hypot(x - u[0], z - u[1]) > 0.12)) { huellas.push([x, z]); if (huellas.length > 260) huellas.shift(); }
    // A dónde: la huella que queda a esa distancia. Si no se llega derecho, dando el rodeo que haría cualquiera.
    // Al principio lo espera donde está: hasta que pasa a su lado y sigue de largo, solo lo mira llegar.
    if (z > BOCA[1] - 1) cam.junto = min(cam.junto, d);
    if (d > cam.junto + 0.5 || t > cam.espera) cam.espera = 0;
    let quiere = [cam.x, cam.z], i = huellas.length - 1, queda = 0;
    for (let l = 0; i > 0 && l < lejos; i--) l += hypot(huellas[i][0] - huellas[i - 1][0], huellas[i][1] - huellas[i - 1][1]);
    // Con el gato quieto, la cámara también se para: si ahí a alguien se le corta la cara, o queda en medio, se corre a donde no.
    if (fase !== 'pasea' || a.v > 0.2 || z < 94) cam.sitio = null;
    else if (t > cam.juzga) {
      // Si entre dos no cabe y se quedó atorada, busca otro al que se llegue derecho.
      cam.atora = cam.sitio && hypot(cam.vx, cam.vz) < 0.15 && hypot(cam.sitio[0] - cam.x, cam.sitio[1] - cam.z) > 0.5 ? cam.atora + 1 : 0;
      cam.juzga = t + 0.5;
      cam.sitio = acomoda(x, z, todo, cam.atora > 0) ?? (cam.sitio && !cam.atora && cortadas(...cam.sitio, x, z, caras()) < 0.5 ? cam.sitio : null);
    }
    if (i >= 0 || cam.sitio) {
      quiere = cam.sitio ?? huellas[i];
      if (libre(cam.x, cam.z, ...quiere, todo, AIRE)) cam.via = null;
      else {
        if (!cam.via || t > cam.rehace) { cam.via = ruta(conGente(mapa(hoy), parados()), [cam.x, cam.z], quiere); cam.rehace = t + 0.6; }
        // Del rodeo, lo más lejos a donde se llega derecho.
        const largo = largoDe(cam.via);
        queda = largo;
        for (let l = min(largo, 3); l > 0.3; l -= 0.3) { const p = enVia(l, cam.via); if (l <= 0.9 || libre(cam.x, cam.z, ...p, todo, AIRE * 0.8)) { quiere = p; break; } }
      }
    }
    const dx = quiere[0] - cam.x, dz = quiere[1] - cam.z, l = hypot(dx, dz) || 1, v = min(2.4, max(l, queda) * 1.3) * (cam.sitio ? 1 : cam.espera ? 0 : seLeVe ? paso(lejos - 1.1, lejos + 0.3, d) : 1);
    let [wx, wz] = [(dx / l) * v, (dz / l) * v];
    // Quien camina no se topa con ella: se hace a un lado.
    for (const q of gente) for (const w of [0, 0.4, 0.8, 1.2, 1.6]) {
      if (w && q.v < 0.25) break;
      const [qx, qz] = q.en(w), ex = cam.x - qx, ez = cam.z - qz, e = hypot(ex, ez) || 0.01, f = tope((q.r + (q.v > 0.25 && q.oso ? 2.1 : 1.25) - e) / 0.8), s = q.v > 0.25 ? Math.sign(ex * q.vz - ez * q.vx) || 1 : 0;
      if (f) { const k = f * (1.2 + q.v * 0.6); wx += k * (s ? (s * q.vz) / q.v + (ex / e) * 0.5 : ex / e); wz += k * (s ? (-s * q.vx) / q.v + (ez / e) * 0.5 : ez / e); }
    }
    if (cam.huye && alto1 < 1 && !cam.sitio) { wx += cam.huye[0] * 1.1; wz += cam.huye[1] * 1.1; }
    // Si alguien queda en medio, se corre hacia el lado por donde asoma antes.
    if (fase === 'pasea' && d > 1.5 && !cam.espera) for (const q of gente) {
      const ux = (x - cam.x) / d, uz = (z - cam.z) / d, por1 = (q.x - cam.x) * ux + (q.z - cam.z) * uz, lado = (q.x - cam.x) * uz - (q.z - cam.z) * ux, f = por1 > 0.4 && por1 < d - 0.6 ? tope(1 - (abs(lado) - q.r * 0.6) / 0.7) : 0;
      if (f) { const k = f * 1.1 * (lado > 0 ? -1 : 1); wx += uz * k; wz -= ux * k; }
    }
    const ax = wx - cam.vx, az = wz - cam.vz, al = hypot(ax, az), k = al ? min(1, (3.2 * dt) / al, dt * 5) : 0;
    cam.vx += ax * k; cam.vz += az * k;
    // Lo que no se mueve no se atraviesa nunca: al arrimarse, resbala por el borde.
    for (const e of todo) {
      const caja = e.length === 4, px = caja ? tope(cam.x, e[0], e[1]) : e[0], pz = caja ? tope(cam.z, e[2], e[3]) : e[1], nx = cam.x - px, nz = cam.z - pz, n = hypot(nx, nz), falta = (caja ? 0 : e[2]) + 0.45 - n;
      if (falta <= -1 || n < 1e-6) continue;
      const va = (cam.vx * nx + cam.vz * nz) / n, deja = sqrt(6 * max(0, -falta));
      if (falta > 0 ? va < min(falta * 1.5, 1.6) : -va > deja) { const q = min((falta > 0 ? min(falta * 1.5, 1.6) : -deja) - va, (e.vivo ? 9 : falta > 0.2 ? 90 : 11) * dt); cam.vx += (nx / n) * q; cam.vz += (nz / n) * q; }
    }
    cam.x += cam.vx * dt; cam.z += cam.vz * dt;
    // Mira un poco por delante de él y por encima: el gato queda abajo y el mundo le crece alrededor. La cabeza gira con calma aunque él pase a un palmo.
    const delante = parado ? 0 : 0.7 * paso(1.5, 4, d);
    if (cam.mira === null) { cam.mira = atan2(x + sin(ry) * delante - cam.x, z + cos(ry) * delante - cam.z); cam.gira = cam.dobla = cam.lado0 = 0; cam.lado = cam.quiere = cam.abre = cam.abrira = 0; cam.mide = t; }
    if (t > cam.mide || t < cam.mide - 1) { cam.mide = t + 0.15; ladea(x, z, d, delante); }
    cam.lado += tope((cam.quiere - cam.lado) * 5, -0.85, 0.85) * dt; cam.abre += tope((cam.abrira - cam.abre) * 3, -14, 14) * dt;
    const hacia = atan2(x + sin(ry) * delante - cam.x, z + cos(ry) * delante - cam.z) + cam.lado;
    const g = tope(cerca(hacia, cam.mira) * 3.4, -0.8, 0.8);
    const antes1 = cam.mira - cam.lado0;
    cam.gira += tope((g - cam.gira) * 5, -2.6, 2.6) * dt; cam.mira += cam.gira * dt;
    if (dt) { cam.dobla += (cerca(cam.mira - cam.lado, antes1) / dt - cam.dobla) * min(1, dt * 4); cam.lado0 = cam.lado; }
    cam.y += (PISO + 1.15 + max(0, 2.8 - d) * 0.5 - cam.y) * (1 - exp(-dt * 2));
    cam.d += (max(2.5, d) - cam.d) * (1 - exp(-dt * 2));
    pose.p.set(cam.x, cam.y, cam.z);
    // Al abrir, abre hacia arriba: la orilla de abajo, por donde va el gato, no se mueve.
    pose.o.set(cam.x + sin(cam.mira) * cam.d, cam.y + Math.tan(atan2(PISO + 1.75 + min(cam.d, 5) * 0.09 - cam.y, cam.d) + (cam.abre * PI) / 360) * cam.d, cam.z + cos(cam.mira) * cam.d);
    pose.fov = (alto1 < 1 ? 60 : 52) + cam.abre;
  }
  return {
    grupo: G,
    /** Alguien mira desde aquí. */
    empieza(t) { if (fase === 'pasea' || fase === 'llama') return; if (fase === 'seVa') { fase = 'pasea'; sentado = 0; planta(t); return; } fase = 'llama'; brinco.de = brinco.a = null; vis.gatoFuera(true); asoma(t); sigue(0, t, ...BOCA, 0, true); },
    /** (813) Que ande mientras una toma de la tele se lo pida: si deja de pedirlo, se va por donde vino. */
    anda(t, hasta) { if (!pedido && fase !== 'pasea' && fase !== 'llama') this.empieza(t); pedido = hasta; },
    /** Ya no: se va por el callejón y vuelve a lo suyo. Si nadie lo ve, enseguida. */
    acaba() { if (fase === 'llama') termina(); if (fase === 'pasea') { fase = 'seVa'; via = []; meta = null; sentado = 0; } },
    /** `alto`: el ancho entre el alto de la pantalla. `vigila`: hay alguien recorriendo el valle; así, si lo pide, ya se sabe quién corre y hacia dónde. `deUna`: con todo quieto, sentado junto a la fuente. */
    mueve(t, dt, { alto, llueve = 0, deUna = false, vigila = false }) {
      alto1 = alto; lluvia = llueve;
      if (pedido && (t > pedido || t < pedido - 9)) { pedido = 0; this.acaba(); }
      if (fase === 'no') { if (vigila) mira(dt, t); return; }
      mira(dt, t);
      if (fase === 'llama') {
        const d = vis.gatoDeja(deUna ? () => false : pedido ? (p) => seVe(p, 0.03) : seVe); // (815) desde la portada mide unos píxeles: no hace falta esperar a que nadie lo vea
        if (deUna) { const s = SITIOS.find((q) => cabe(q[0], q[1])) ?? SITIOS[0]; sale({ x: s[0], z: s[1], ry: atan2(s[2][0] - s[0], s[2][1] - s[1]), sienta: 1 }, t); meta = null; sentado = 1e9; }
        else {
          // Mientras deja lo que hacía, se mira el callejón por donde va a asomar.
          if (d !== null && d !== true) sale(d, t);
          else { if (!cam.hay) asoma(t); if (d) sale({ x: FONDO[0], z: FONDO[2] }, t); else { sigue(dt, t, ...BOCA, 0, true); return; } }
        }
      }
      if (fase === 'seVa' && (deUna || (!seVe([a.x, a.y + 1, a.z]) && t - desde > 1))) { termina(); return; }
      let falta = min(dt, 0.1);
      while (falta > 1e-5 && fase !== 'no') { const h = min(falta, 1 / 30); if (deUna) break; mueve1(h, t); falta -= h; }
      if (fase === 'no') return;
      G.visible = true;
      const u = (t - toque) / 1.2, salto = u >= 0 && u < 1 ? 0.42 * sin(PI * min(1, u / 0.4)) : 0, sienta = paso(0, 1, a.sienta), brinca = a.salto > 0 ? sin(a.salto * PI) * 0.9 : 0;
      const o = sienta > 0.985 ? quieto : de4;
      quieto.obj.visible = o === quieto; de4.obj.visible = o === de4;
      o.obj.position.set(a.x, a.y + salto, a.z);
      o.obj.rotation.y = a.ry;
      o.anima(t, { anda: max(a.anda, brinca), zanco: brinca ? 0.25 : a.zanco, sienta });
      o.obj.updateWorldMatrix(true, false);
      o.obj.localToWorld(cabeza.set(0, 72, 6));
      vis.gatoPisa(a.x, a.y + 0.04, a.z, 1.2 * (1 - 0.8 * salto) * (1 - 0.7 * brinca));
      if (fase === 'pasea') sigue(dt, t, a.x, a.z, a.ry, a.sienta > 0.5);
    },
    toca(t) { toque = t; },
    get pose() { return pose; },
    get fase() { return fase; },
    get cabeza() { return G.visible ? cabeza : null; },
    /** (815) Por dónde irá en `s` segundos, si sigue su camino. */
    ira: (s) => (a.v > 0.1 && via.length > 1 ? enVia(por + LENTO * s) : [a.x, a.z]),
    /** Lo que se ve de él: sentado o andando. */
    get cuerpo() { return de4.obj.visible ? de4.obj : quieto.obj; },
    /** Para las pruebas: dónde va, a qué distancia está la cámara, quién anda cerca y si, con ella quieta, se corta una cara. */
    get va() { return { ...a, cam, meta, r: hypot(cam.x - a.x, cam.z - a.z), gente, corta: () => enOrilla({ px: cam.x, pz: cam.z, y: cam.y, m: cam.mira, sube: atan2(pose.o.y - cam.y, cam.d), caras: caras().filter((c) => hypot(c[0] - cam.x, c[2] - cam.z) < 3 && cos(atan2(cam.x - c[5], cam.z - c[6]) - c[4]) > -0.2) }, 0, Math.tan((pose.fov * PI) / 360)) > 0 }; },
  };
}
