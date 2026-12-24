// Quién más vive aquí: el gato en la banca de la plaza, el perro del pueblo, el animal que marca la hora en la plaza y el claro del prado,
// con la visita de cada hora. Quién toca y cuándo lo decide la app (`arte-fauna.js: faunaAhora`, `cielo.js: animalDelPueblo`); aquí, dónde
// se pone cada uno y cómo entra y sale.
import * as T from 'three';
import { animal, hoja } from './animales.js';
import { brillo, halos } from './camino.js';
import { escondite } from './escondite.js';
import { familia, mascotas } from './mascotas.js';
import { mate } from './materiales.js';
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';
import { Modelo, paso, semilla } from './util.js';
import { sombras } from './vida.js';

/** El claro: a lo ancho, en el prado, entre la salida del pueblo y la laguna; en vertical, al borde de la plaza y más grande. */
export const CLAROS = { ancho: [11, 112.6, 1], alto: [-30.8, 119.4, 1.3] };
/** Lo que hay sembrado no se mete en ninguno de los dos. */
/** (532) Donde se tienden a mirar las estrellas fugaces: [x, z, tamaño, giro]. En vertical, en el mismo claro. */
export const CIELO = { ancho: [0.6, 110.8, 1, 0], alto: [-33.4, 119.4, 1, -0.5] };
/** (534) La arena donde se pone el pueblo cuando va a la laguna (verano.js). */
const ARENA = [[43.5, 88.7, 1], [37.3, 87.9, 0.45], [28.4, 89.8, 0.7]];
export const enClaro = (x, z, r = 0) => [...Object.values(CLAROS), ...[-3.6, 0, 3.6].map((d) => [CIELO.ancho[0] + d, CIELO.ancho[1] + 0.2, 1.6]), ...ARENA].some(([a, b, k]) => Math.hypot(x - a, z - b) < 2.5 * k + r);

const TOCON = [-1.35, -0.3], FLOR = [1.55, -0.35], PIEDRA = [0.35, 0.75], ALTO_TOCON = 0.78;
function claro() {
  const m = new Modelo(), az = semilla(31), [tx, tz] = TOCON, [fx, fz] = FLOR;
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
  // La piedra plana, para tomar el sol.
  const pg = new T.SphereGeometry(1, 20, 12), q = pg.attributes.position;
  for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)); q.setXYZ(i, q.getX(i) * (0.95 + 0.07 * Math.sin(a * 3 + 1)), Math.min(q.getY(i), 0.62), q.getZ(i) * (0.95 + 0.06 * Math.sin(a * 5))); }
  pg.computeVertexNormals();
  m.pon(pg, ['#8d9aa0', '#b9c2c0'], { x: PIEDRA[0], y: -0.02, z: PIEDRA[1], sx: 0.86, sy: 0.36, sz: 0.56 });
  const malla = new T.Mesh(m.geometria(), mate());
  malla.castShadow = malla.receiveShadow = true;
  return malla;
}
/** Las luciérnagas: puntos que se encienden y se apagan, cada uno a su ritmo. */
export function luciernagas(N = 11) {
  const G = new T.Group(), c = new T.InstancedMesh(new T.SphereGeometry(0.055, 8, 6), brillo({ dia: '#4a4430', noche: '#f4ff9a', fuerza: 1.4 }), N), h = halos(Array.from({ length: N }, () => [0, 1, 0, 0.6]), '#d8f06a', 0.95), en = h.geometry.attributes.en, M = new T.Matrix4();
  c.frustumCulled = false;
  c.layers.set(1);
  G.add(c, h);
  G.userData.mueve = (t, x, y, z, k, ancho = 1) => {
    for (let i = 0; i < N; i++) {
      const a = i * 2.4 + t * (0.13 + (i % 4) * 0.03), r = (0.9 + (i % 5) * 0.55) * k * ancho, px = x + Math.cos(a) * r * 1.35, pz = z + Math.sin(a) * r * (ancho > 1 ? 0.34 : 0.8), py = y + (0.55 + (i % 3) * 0.6 + 0.3 * Math.sin(t * 0.7 + i * 1.9)) * k;
      const luz = paso(-0.1, 0.55, Math.sin(t * (0.9 + (i % 3) * 0.22) + i * 2.1));
      c.setMatrixAt(i, M.makeScale(k, k, k).setPosition(px, py, pz));
      en.setXYZW(i, px, py, pz, 0.62 * k * luz + 1e-3);
    }
    c.instanceMatrix.needsUpdate = en.needsUpdate = true;
  };
  return G;
}

const [TX, TZ] = TOCON, [FX, FZ] = FLOR;
/** Cada visita: su alto en metros, dónde se para (desde el centro del claro), hacia dónde mira y cuánto mide su sombra. */
const SITIO = {
  venado: { alto: 4.1, p: [0.2, 0, -2.3], ry: 0.98, s: 2.7 },
  buho: { alto: 1.75, p: [TX, ALTO_TOCON, TZ], ry: 0.1 },
  gallina: { alto: 2.0, p: [0.1, 0, 0.1], ry: 0.75, s: 1.5 },
  colibri: { alto: 1.5, p: [FX - 1.12, 0.66, FZ + 0.16], ry: 1.5 },
  ardilla: { alto: 1.75, p: [TX, ALTO_TOCON, TZ + 0.1], ry: 0.35 },
  torogoz: { alto: 2.6, p: [TX - 0.44, ALTO_TOCON - 0.2, TZ + 0.26], ry: 0.12 },
  abeja: { alto: 1.05, p: [FX - 0.5, 1.3, FZ + 0.85] },
  mariposa: { alto: 1.3, p: [FX - 0.02, 1.4, FZ + 0.24], ry: 0.1 },
  perro: { alto: 2.4, p: [0, 0, -0.1], ry: 0.16, s: 1.75 },
  gato: { alto: 1.95, p: [TX, ALTO_TOCON, TZ], ry: 0.2 },
  bandada: { alto: 2.3, p: [0.1, 2.0, -0.4] },
  conejo: { alto: 2.1, p: [0.1, 0, 0], ry: 0.3, s: 1.4 },
  rana: { alto: 1.75, p: [PIEDRA[0], 0.19, PIEDRA[1] - 0.05], ry: 0.12 },
  cusuco: { alto: 2.9, p: [0.2, 0, -0.1], ry: 0.95, s: 2.2 },
};
/** Los que marcan la hora en la plaza: junto a la banca de enfrente; el tecolote, en la rama baja de la ceiba. */
const LADO = [-33.9, 111.9], RAMA = [-36.55, 4.56, 93.2];
const PLAZA = {
  gallo: [['gallo', 2.15, [...LADO], 0.7]],
  garrobo: [['garrobo', 2.6, [LADO[0] + 0.2, LADO[1]], 0.95]],
  zanates: [['zanate', 1.45, [LADO[0] - 0.7, LADO[1] - 0.7], 0.8], ['zanate', 1.45, [LADO[0] + 1.1, LADO[1] + 0.2], 0.4], ['zanate', 1.45, [LADO[0] + 2.9, LADO[1] - 0.5], -0.7]],
};

/** @param {any} osos el pueblo (vida.js) @param {{ barca: any }} lleva lo que se mueve y puede llevar al gato encima */
export function visitas(osos, lleva) {
  const G = new T.Group(), sitio = claro(), S = sombras(10), M = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0), luces = luciernagas(), hechos = new Map();
  // `cual` está; `quiere` es quien toca: si no son el mismo, uno se va antes de que llegue el otro.
  let lugar = CLAROS.ancho, cual = '', quiere = '', toca = '', cede = false, entra = 1, plaza = '', solo = true, dePlaza = [];
  const dame = (k, alto, fase) => {
    const c = `${k},${alto},${fase}`;
    if (!hechos.has(c)) { const a = animal(k, { alto, fase }); a.obj.visible = false; G.add(a.obj); hechos.set(c, a); }
    return hechos.get(c);
  };
  // El gato de la plaza acompaña a la abuela desde la banca de la ceiba, y el perro cuida la entrada.
  const deCasa = mascotas(osos), oculto = escondite(lleva); // (600) o el gato amanece en otro sitio
  luces.visible = false;
  G.add(sitio, S, luces, deCasa.grupo, oculto.grupo);
  sitio.layers.set(1);
  const enClaroPon = (k) => {
    const d = SITIO[k];
    if (!d) return null;
    const [x, z, e] = lugar, a = dame(k === 'venado' ? 'venada' : k, d.alto * e, 0.7);
    cria = k === 'venado' ? dame('cria', 2.55 * e, 2.1) : null;
    a.obj.position.set(x + d.p[0] * e, altura(x, z) + d.p[1] * e, z + d.p[2] * e);
    a.obj.rotation.y = d.ry ?? 0;
    return a;
  };
  // La venada llega andando desde el bosque, con su cría detrás (mascotas.js: `familia`). `llevan`: los segundos desde que asomaron.
  const familias = new Map();
  let llevan = 0;
  const suFamilia = () => { const k = String(lugar); if (!familias.has(k)) familias.set(k, familia(lugar, lugar === CLAROS.alto)); return familias.get(k); };
  const enCuesta = (o, d, largo) => {
    const s = Math.sin(d.ry) * largo, c = Math.cos(d.ry) * largo, y = altura(d.x, d.z);
    o.position.set(d.x, y + d.y, d.z);
    o.rotation.set(-Math.atan2(altura(d.x + s, d.z + c) - altura(d.x - s, d.z - c), 2 * largo), d.ry, 0, 'YXZ');
  };
  let visita = null, cria = null;
  const esconde = () => { for (const q of [visita, cria]) if (q) q.obj.visible = false; };
  const cambia = () => { esconde(); cual = quiere; llevan = 0; visita = enClaroPon(cual); };
  return {
    grupo: G,
    /** En vertical, el claro queda junto a la plaza. */
    ponLugar(alto) {
      lugar = alto ? CLAROS.alto : CLAROS.ancho;
      const [x, z, e] = lugar;
      sitio.position.set(x, altura(x, z), z);
      sitio.scale.setScalar(e);
      if (visita) { esconde(); visita = enClaroPon(cual); }
    },
    /** Quién está de visita en el claro y quién marca la hora en la plaza; `solos` es falso cuando la plaza está de fiesta. */
    pon({ fauna = '', animal: a = '', solos = true, venada, gato }, yaEsta = false, quieta = false) {
      toca = fauna;
      quiere = cede ? '' : toca;
      oculto.pon(gato, yaEsta);
      if (yaEsta) { cambia(); entra = 1; }
      // En una foto o con todo quieto, la venada ya está en el claro (`venada`, en una foto: los segundos que lleva).
      if (quieta && cual === 'venado') llevan = venada ?? suFamilia().llegan;
      plaza = solos ? a : '';
      solo = solos;
      dePlaza.forEach((o) => { o.obj.visible = false; });
      dePlaza = (PLAZA[plaza] ?? []).map(([k, alto, [x, z], ry], i) => { const o = dame(k, alto, i * 1.3 + 0.2); o.obj.position.set(x, PISO, z); o.obj.rotation.y = ry; return o; });
      if (plaza === 'tecolote') { const o = dame('buho', 1.5, 2.2); o.obj.position.set(...RAMA); o.obj.rotation.y = 0.2; dePlaza = [o]; }
    },
    /** (532) El claro es de otros por un rato: la visita se va y después vuelve. */
    cede(si) { if (si !== cede) { cede = si; quiere = si ? '' : toca; } },
    get cedido() { return cede; },
    /** `falta`: los segundos que faltan para que asome el tren; `lluvia`, cuánto llueve. */
    mueve(t, dt, falta = 30, lluvia = 0) {
      // La visita se va y llega la otra: se encoge y crece, sin dar saltos.
      if (quiere !== cual) {
        entra = Math.max(0, entra - dt * 1.6);
        if (entra === 0) cambia();
      } else entra = Math.min(1, entra + dt * 1.2);
      const [x, z, e] = lugar, y = altura(x, z), k = paso(0, 1, entra);
      let n = 0;
      const sombra = (o, r) => S.setMatrixAt(n++, M.makeScale(r, 1, r * 0.8).setPosition(o.position.x, o.position.y + 0.04, o.position.z));
      if (visita) {
        visita.obj.visible = k > 0.01;
        visita.obj.scale.setScalar((visita.alto / 100) * Math.max(0.01, k));
        if (cria) {
          const f = suFamilia();
          llevan += dt;
          for (const [q, d, s] of [[visita, f.ella(llevan), 2.7], [cria, f.la(llevan), 1.7]]) {
            q.obj.visible = visita.obj.visible;
            q.obj.scale.setScalar((q.alto / 100) * Math.max(0.01, k));
            enCuesta(q.obj, d, 0.3 * q.alto);
            q.anima(t, { ...d });
            // Lo que falta para quedar a ras del suelo mientras brinca.
            S.setMatrixAt(n++, M.makeScale(s * e * k, 1, s * e * k * 0.8).setPosition(d.x, altura(d.x, d.z) + 0.05, d.z));
          }
        } else {
          visita.anima(t);
          if (SITIO[cual].s) sombra(visita.obj, SITIO[cual].s * e * k);
        }
      }
      luces.visible = cual === 'luciernagas';
      if (luces.visible) luces.userData.mueve(t, x, y, z, e * k);
      const enBanca = cual !== 'gato' && solo && oculto.cual === 'banca';
      oculto.mueve(t, dt, { claro: cual === 'gato', lluvia, banca: enBanca && deCasa.sitio(t).gato }, sombra);
      deCasa.mueve(t, { perro: cual !== 'perro' && solo, gato: enBanca, falta, salto: oculto.salto }, sombra);
      for (const o of dePlaza) { o.obj.visible = true; o.anima(t); if (plaza !== 'tecolote') sombra(o.obj, o.alto * 0.8); }
      while (n < 10) S.setMatrixAt(n++, NADA);
      S.instanceMatrix.needsUpdate = true;
    },
    /** Las esquinas de lo que ocupa la visita, para su botón. */
    get esquinas() {
      const [x, z, e] = lugar, y = altura(x, z);
      return [[x - 2.2 * e, y, z], [x + 2.2 * e, y, z], [x, y + 2.7 * e, z]];
    },
    get cual() { return cual; },
    /** (600) El gato, en su escondite de hoy o en la banca. */
    oculto,
    /** Dónde andan el perro y el gato de la plaza. */
    mascotas: (t) => deCasa.sitio(t),
    /** La venada y su cría a los `t` segundos de asomar. */
    familia: (t) => { const f = suFamilia(); return { ella: { ...f.ella(t) }, cria: { ...f.la(t) } }; },
  };
}
