// Quién más vive aquí: el gato en la banca de la plaza, el perro del pueblo, el animal que marca la hora en la plaza y el claro del prado,
// con la visita de cada hora. Quién toca y cuándo lo decide la app (`arte-fauna.js: faunaAhora`, `cielo.js: animalDelPueblo`); por dónde anda
// cada uno, cómo llega y cómo se va, sueltos.js y rutas.js (610).
import * as T from 'three';
import { animal, hoja } from './animales.js';
import { brillo, halos } from './camino.js';
import { escondite } from './escondite.js';
import { SUYA } from './flora-suya.js';
import { mascotas } from './mascotas.js';
import { AHORRA, CLARO_DE_PIE } from './mundo.js';
import { mate } from './materiales.js';
import { PISO } from './pueblo.js';
import { PALO, paloSeco, prado } from './prado.js';
import { ALTO_TOCON, FLOR, PIEDRA, TOCON } from './paseo.js';
import { sueltos } from './sueltos.js';
import { altura } from './terreno.js';
import { Modelo, paso, semilla } from './util.js';
import { sombras } from './vida.js';

/** El claro: a lo ancho, en el prado, entre la salida del pueblo y la laguna (la semana del circo, más cerca del pueblo); en vertical, en el césped junto a la entrada de la plaza y más grande: por encima del letrero (697). Lo sembrado no se mete en ninguno. */
export const CLAROS = { ancho: [11, 112.6, 1], circo: [0.4, 112.4, 1], alto: [...CLARO_DE_PIE, 1.2] };
/** (532) Donde se tienden a mirar las estrellas fugaces: [x, z, tamaño, giro]. En vertical, en el mismo claro. */
export const CIELO = { ancho: [0.6, 110.8, 1, 0], alto: [CLARO_DE_PIE[0] + 0.2, CLARO_DE_PIE[1], 0.88, -0.5] };
/** (534) La arena donde se pone el pueblo cuando va a la laguna (verano.js). */
const ARENA = [[43.5, 88.7, 1], [37.3, 87.9, 0.45], [28.4, 89.8, 0.7]];
export const enClaro = (x, z, r = 0) => [...Object.values(CLAROS), ...[-3.6, 0, 3.6].map((d) => [CIELO.ancho[0] + d, CIELO.ancho[1] + 0.2, 1.6]), ...ARENA].some(([a, b, k]) => Math.hypot(x - a, z - b) < 2.5 * k + r);

/** El tocón y la mata de flores altas. */
function deHierba(m, az) {
  const [tx, tz] = TOCON, [fx, fz] = FLOR;
  // El tocón: corteza con raíces y la tapa, con sus anillos.
  const g = new T.CylinderGeometry(1, 1, 1, 30, 6).translate(0, 0.5, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), q = Math.hypot(p.getX(i), p.getZ(i)), raiz = Math.max(0, Math.cos(a * 4 + 0.6)) ** 2 * 0.42 * (1 - y) ** 3;
    const r = q * (0.68 + 0.05 * Math.sin(a * 9) + 0.12 * (1 - y) ** 2 + raiz);
    p.setXYZ(i, Math.cos(a) * r, y * ALTO_TOCON - 0.06, Math.sin(a) * r);
  }
  g.computeVertexNormals();
  m.pon(g, ['#6b4630', '#8f6142'], { x: tx, z: tz });
  [[0.64, '#e2b678'], [0.46, '#cf9d60'], [0.4, '#e2b678'], [0.22, '#cf9d60'], [0.16, '#e2b678']].forEach(([r, c], i) => m.cil(r, r, 0.03, c, { x: tx, y: ALTO_TOCON - 0.055 + i * 0.008, z: tz, n: 26 }));
  // Un retoño y dos hongos al pie.
  for (const [a, l] of [[0.5, 0.5], [-0.5, 0.42], [0.05, 0.58]]) hoja(m, l, [[0, 0.03], [0.45, 0.12], [0.8, 0.08], [1, 0]], 0.03, '#76b855', { x: tx - 0.72, y: 0.1, z: tz + 0.42, rz: a, rx: 0.2, lleno: 0.1 });
  for (const [x, z, k] of [[0.62, 0.66, 1], [0.86, 0.5, 0.7]]) m.cil(0.06 * k, 0.05 * k, 0.24 * k, '#fff1da', { x: tx + x, y: 0.1 * k, z: tz + z, n: 10 }).torno([[0.17, 0], [0.16, 0.05], [0.1, 0.12], [0, 0.15]].map(([a, b]) => [a * k, b * k]), '#e2553f', { x: tx + x, y: 0.2 * k, z: tz + z, n: 16 });
  // La mata de flores altas, donde llegan el colibrí, la abeja y la mariposa.
  const F = [[0, 0, 1.62, '#ff6b5e', 0.3], [0.62, 0.2, 1.24, '#ffb35c', -0.35], [-0.42, 0.34, 1.02, '#ff8fb0', 0.1], [0.3, -0.42, 1.36, '#ffd45e', 0.5]];
  for (const [x, z, h, c, gi] of F) {
    m.tubo([[fx, -0.05, fz], [fx + x * 0.6, h * 0.5, fz + z * 0.7], [fx + x, h, fz + z]], 0.035, '#4f9447', { n: 7, tramos: 12 });
    for (const [q, l] of [[0.3, 1], [0.5, -1], [0.66, 1]]) hoja(m, 0.42, [[0, 0.03], [0.4, 0.12], [1, 0]], 0.02, '#5fa84e', { x: fx + x * q * 1.1, y: h * q, z: fz + z * q * 1.1, rz: -1.05 * l, ry: gi, lleno: 0.1 });
    m.en({ x: fx + x, y: h, z: fz + z, rx: 0.62, ry: gi }, () => {
      for (let i = 0; i < 5; i++) m.en({ ry: i * 1.2566 }, () => hoja(m, 0.34, [[0, 0.05], [0.5, 0.15], [0.85, 0.13], [1, 0.02]], 0.035, c, { rx: 1.12, lleno: 0.1 }));
      m.cil(0.028, 0.02, 0.26, '#ffe9a8', { y: 0.14, n: 7 }).esfera(0.06, '#ffce5a', { y: 0.28, n: 10 });
    });
  }
  for (let i = 0; i < 9; i++) { const a = i * 0.7; hoja(m, 0.5 + az() * 0.3, [[0, 0.05], [0.35, 0.11], [1, 0]], 0.03, i % 2 ? '#5fa84e' : '#76b855', { x: fx + Math.cos(a) * 0.16, y: -0.04, z: fz + Math.sin(a) * 0.16, ry: -a + Math.PI / 2, rx: 0.75 + az() * 0.25, lleno: 0.1 }); }
}
function claro(cual) {
  const m = new Modelo(), az = semilla(31);
  if (SUYA) SUYA.claro(m, { tocon: TOCON, alto: ALTO_TOCON, flor: FLOR });
  else deHierba(m, az);
  // La piedra plana, para tomar el sol.
  const pg = new T.SphereGeometry(1, 20, 12), q = pg.attributes.position;
  for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)); q.setXYZ(i, q.getX(i) * (0.95 + 0.07 * Math.sin(a * 3 + 1)), Math.min(q.getY(i), 0.62), q.getZ(i) * (0.95 + 0.06 * Math.sin(a * 5))); }
  pg.computeVertexNormals();
  m.pon(pg, SUYA?.losa ?? ['#8d9aa0', '#b9c2c0'], { x: PIEDRA[0], y: -0.02, z: PIEDRA[1], sx: 0.86, sy: 0.36, sz: 0.56 });
  paloSeco(m, cual);
  const malla = new T.Mesh(m.geometria(), mate());
  malla.castShadow = malla.receiveShadow = malla.userData.raso = true;
  return malla;
}
/** Las luciérnagas: puntos que se encienden y se apagan, cada uno a su ritmo. `cuantas`, de 0 a 1: las que ya salieron; `pasea`: si la nube recorre el prado. */
export function luciernagas(N = 11) {
  const G = new T.Group(), c = new T.InstancedMesh(new T.SphereGeometry(0.055, 8, 6), brillo({ dia: '#4a4430', noche: '#f4ff9a', fuerza: 1.4 }), N), h = halos(Array.from({ length: N }, () => [0, 1, 0, 0.6]), '#d8f06a', 0.95), en = h.geometry.attributes.en, M = new T.Matrix4();
  c.frustumCulled = false;
  c.layers.set(1);
  G.add(c, h);
  G.userData.mueve = (t, x0, y, z0, k, ancho = 1, cuantas = 1, pasea = 0) => {
    for (let i = 0; i < N; i++) {
      const x = x0 + pasea * 6.5 * Math.sin(t * 0.031 + i * 0.9), z = z0 + pasea * 2 * Math.cos(t * 0.023 + i * 1.7);
      const a = i * 2.4 + t * (0.13 + (i % 4) * 0.03), r = (0.9 + (i % 5) * 0.55) * k * ancho, px = x + Math.cos(a) * r * 1.35, pz = z + Math.sin(a) * r * (ancho > 1 ? 0.34 : 0.8), py = y + (0.55 + (i % 3) * 0.6 + 0.3 * Math.sin(t * 0.7 + i * 1.9)) * k;
      const luz = paso(-0.1, 0.55, Math.sin(t * (0.9 + (i % 3) * 0.22) + i * 2.1)) * paso(0, 1, cuantas * N - i);
      c.setMatrixAt(i, M.makeScale(k * paso(0, 0.2, cuantas * N - i), k * paso(0, 0.2, cuantas * N - i), k * paso(0, 0.2, cuantas * N - i)).setPosition(px, py, pz));
      en.setXYZW(i, px, py, pz, 0.62 * k * luz + 1e-3);
    }
    c.instanceMatrix.needsUpdate = en.needsUpdate = true;
  };
  return G;
}

/** @param {any} osos el pueblo (vida.js) @param {{ barca: any }} lleva lo que se mueve y puede llevar al gato encima */
export function visitas(osos, lleva) {
  const G = new T.Group(), claros = new Map(), S = sombras(14), M = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0), luces = luciernagas(), hechos = new Map(), prados = new Map();
  let encuadre = '', lugar = CLAROS.ancho, toca = '', cede = false, brillan = 0, solo = true, ahora = 0, deGolpe = true, conCirco = false, pasea = false, gatoYa = false, pisa = null, turna = false, posan = /** @type {any} */ (null);
  const dame = (k, alto, fase) => {
    const c = `${k},${alto.toFixed(3)},${fase}`;
    if (!hechos.has(c)) { const a = animal(k, { alto, fase }); a.obj.visible = false; G.add(a.obj); hechos.set(c, a); }
    return hechos.get(c);
  };
  // En el claro, la visita de cada hora; en la plaza, quien la marca: cada quien entra y sale por su lado (sueltos.js).
  const visita = sueltos(dame), marca = sueltos(dame);
  // El gato de la plaza acompaña a la abuela desde la banca de la ceiba, y el perro cuida la entrada.
  const deCasa = mascotas(osos), oculto = escondite({ ...lleva, gente: deCasa.gente }); // (600) o el gato amanece en otro sitio
  luces.visible = false;
  G.add(S, luces, deCasa.grupo, oculto.grupo);
  /** Si el claro es de otros por un rato, y si la visita no está por eso o porque anda de paseo. */
  const cedido = () => cede || (turna && encuadre === 'alto'), fuera = () => cedido() || (pasea && toca === 'gato');
  return {
    grupo: G,
    /** En vertical, el claro queda junto a la plaza; con el circo en el prado, se corre hacia el pueblo. */
    ponLugar(alto = encuadre === 'alto', circo = conCirco) {
      conCirco = circo;
      const e = alto ? 'alto' : circo ? 'circo' : 'ancho';
      if (e === encuadre) return;
      encuadre = e; lugar = CLAROS[e];
      const [x, z, k] = lugar;
      // El palo seco no está en el mismo sitio en los tres encuadres.
      if (!claros.has(e)) { const c = claro(e); c.layers.set(1); G.add(c); c.position.set(x, altura(x, z), z); c.scale.setScalar(k); claros.set(e, c); }
      for (const [c, s] of claros) s.visible = c === e;
      if (!prados.has(e)) { const p = prado(e); p.layers.set(1); p.castShadow = !AHORRA; G.add(p); prados.set(e, p); }
      for (const [c, p] of prados) p.visible = c === e;
      visita.ponLugar(e, lugar, ahora);
      marca.ponLugar(e, [0, 0, 1], ahora);
    },
    /** Quién está de visita en el claro y quién marca la hora en la plaza; `solos`: sin nada en la plaza, y entonces también andan ahí el perro y el gato. */
    pon({ fauna = '', animal: a = '', solos = true, venada, gato, andan = false, reyes = null }, yaEsta = false, quieta = false) {
      toca = fauna;
      deCasa.conReyes(reyes);
      oculto.pon(gato, yaEsta);
      // En una foto o con todo quieto, cada uno está ya a lo suyo (`venada`: los segundos que lleva; `andan`: como en la app).
      const foto = posan = quieta && !andan ? { venada } : null, ya = yaEsta || Boolean(foto); // (692) quien posa no se va andando: el siguiente ocupa su sitio de una vez
      // (697) En vertical, el gallo, el garrobo y los zanates andan por el mismo césped: ese rato el claro es suyo.
      turna = ['gallo', 'garrobo', 'zanates'].includes(a);
      visita.pon(fuera() ? '' : toca, ahora, ya, foto);
      marca.pon(a, ahora, ya, foto);
      deGolpe ||= yaEsta || quieta;
      if (yaEsta) brillan = toca === 'luciernagas' && !cedido() ? 1 : 0;
      solo = solos;
    },
    /** (532) El claro es de otros por un rato: la visita se va y después vuelve. */
    cede(si) { if (Boolean(si) !== cede) { cede = Boolean(si); visita.pon(fuera() ? '' : toca, ahora, Boolean(posan), posan); } }, // (692) quien posa, sigue posando
    get cedido() { return cedido(); },
    /** (560) El gato sale de paseo con quien mira desde su altura (a-gatas.js), o ya volvió: mientras, no está en ningún otro sitio. */
    gatoFuera(si) { pasea = si; gatoYa = false; pisa = null; if (toca === 'gato') visita.pon(fuera() ? '' : toca, ahora); },
    /** Por dónde lo toma quien lo lleva: los días de banca, desde donde está; si no, `true` cuando ya nadie lo ve. Nulo: todavía no. */
    gatoDeja(seVe) {
      if (toca !== 'gato' && oculto.cual === 'banca' && oculto.quiere === 'banca') {
        const d = deCasa.gato;
        if (d?.vuela && d.y < PISO + 0.6) return null; // va en el aire: que caiga
        gatoYa = true;
        return d ? { ...d } : true;
      }
      if (oculto.cabeza && seVe(oculto.cabeza.toArray())) return null;
      if (visita.cual === 'gato') { if (visita.aqui.some((o) => seVe([o.x, o.y + 1, o.z]))) return null; visita.pon('', ahora, true); }
      return (gatoYa = true);
    },
    /** Su sombra, mientras pasea. */
    gatoPisa(...en) { pisa = en; },
    get perro() { return deCasa.perro; },
    /** `falta`: los segundos que faltan para que asome el tren; `lluvia`, cuánto llueve. */
    mueve(t, dt, falta = 30, lluvia = 0) {
      ahora = t;
      const [x, z, e] = lugar;
      let n = 0;
      const sombra = (o, r) => { if (n < 14) S.setMatrixAt(n++, M.makeScale(r, 1, r * 0.8).setPosition(o.position.x, o.position.y + 0.04, o.position.z)); };
      visita.mueve(t, sombra);
      marca.mueve(t, sombra);
      // Las luciérnagas se encienden y se apagan de una en una, y la nube se pasea por el prado.
      const si = toca === 'luciernagas' && !cedido();
      brillan = Math.min(1, Math.max(0, brillan + (si ? dt : -dt) / 5));
      luces.visible = brillan > 0;
      if (luces.visible) luces.userData.mueve(t, x, altura(x, z), z, e, 1, brillan, encuadre === 'alto' ? 0.5 : 1);
      // El gato vive en la banca o en su escondite; si le toca el claro, la plaza está de fiesta o cambia de sitio, se va a pie y luego vuelve.
      const enBanca = !pasea && toca !== 'gato' && solo && oculto.quiere === 'banca' && oculto.cual === 'banca';
      deCasa.mueve(t, { perro: toca !== 'perro' && solo, gato: enBanca, falta, salto: oculto.salto, yaEsta: deGolpe, gatoYa }, sombra);
      oculto.mueve(t, { claro: pasea || toca === 'gato', lluvia, banca: deCasa.gato, yaEsta: deGolpe || gatoYa }, sombra);
      if (pasea && pisa) sombra({ position: { x: pisa[0], y: pisa[1] - 0.04, z: pisa[2] } }, pisa[3]);
      deGolpe = false;
      while (n < 14) S.setMatrixAt(n++, NADA);
      S.instanceMatrix.needsUpdate = true;
    },
    /** Las esquinas del claro, y las de lo que ocupa la visita, para su botón: quien va delante y los que lleve al lado; si no hay nadie a la vista, el claro. */
    /** (811) El palo seco: [x, el pie, z, tamaño]. */
    get palo() { const [x, z, e] = lugar, [a, b] = PALO[encuadre] ?? PALO.ancho; return [x + a * e, altura(x, z), z + b * e, e]; },
    get claro() { const [x, z, e] = lugar, y = altura(x, z); return [[x - 2.2 * e, y, z], [x + 2.2 * e, y, z], [x, y + 2.7 * e, z]]; },
    get esquinas() {
      const A = visita.aqui, [ella] = A;
      if (!ella) return this.claro;
      return A.filter((o) => Math.hypot(o.x - ella.x, o.y - ella.y, o.z - ella.z) < 3).flatMap((o) => [[o.x - 0.5 * o.alto, o.y, o.z], [o.x + 0.5 * o.alto, o.y, o.z], [o.x, o.y + 0.9 * o.alto, o.z]]);
    },
    /** (853) Dónde está ahora quien va delante, o nadie; y el claro: [x, z, tamaño]. */
    get ella() { return visita.aqui[0] ?? null; },
    get lugar() { return lugar; },
    get cual() { return visita.cual || (brillan > 0 ? 'luciernagas' : ''); },
    /** (600) El gato, en su escondite de hoy o en la banca. */
    oculto,
    /** (610) Los que andan sueltos, en el claro y en la plaza. */
    sueltos: { claro: visita, plaza: marca },
    /** Si el perro, el gato y el del escondite están en su sitio, se van o vuelven. */
    get modos() { return [...deCasa.modos, oculto.modo]; },
    /** Dónde andan el perro y el gato de la plaza. */
    mascotas: (t) => deCasa.sitio(t),
    /** La venada y su cría a los `t` segundos de asomar; quien sigue en el bosque no está. */
    familia: (t) => Object.fromEntries(visita.en('venado', t).map((o, i) => [i ? 'cria' : 'ella', o]).filter(([, o]) => !o.fuera)),
  };
}
