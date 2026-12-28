// (661) Lo que se levanta en el mundo remendado: el camino cosido, los campamentos y lo que lleva cada retazo, en una sola malla; y el rey con lo suyo, aparte. Toma el lugar de ../ladera.js.
import * as T from 'three';
import { bancoDelBorde } from './borde.js';
import { banderas, brillo } from './camino.js';
import { campamentos, esferaArmilar, pliegue, TALLER } from './campamentos.js';
import { ARO } from './canteria.js';
import { capaDeMundos } from './capa.js';
import { carrete } from './carrete.js';
import { manos } from './forma.js';
import { llegadas } from './llegadas.js';
import { mate } from './materiales.js';
import { portales } from './portales.js';
import { ciudad, libreEn, mundos, puntadas } from './retazos.js';
import { brasas, brumaDelRey, hierros, ribete } from './rey.js';
import { DE_LUZ, enS, hieloDelCamino, hiloDelCamino, MECE, PISO, senda } from './sendero.js';
import { largos, rellanos } from './terreno.js';
import { enTramo, largoDe, LOSA } from './tramos.js';
import { mezcla, Modelo, semilla } from './util.js';

export { rio } from './cascada.js';
/** (657) Las caras de quienes viven en la montaña: aquí, solo los de la cumbre. @returns {number[][]} */
export const caras = () => [-3.6, 0, 3.6].flatMap((x) => [-2.9, 0, 2.9].map((y) => [27 + x, 46.4 + y, 8.6])); // (663) la máscara, con un poco de aire: ningún letrero se le pone encima, aunque la letra mida un píxel menos

/** Los peldaños del puente de luz. */
function peldanos(m) {
  const t = DE_LUZ, n = Math.round(largoDe(t) / 0.72);
  for (let i = 0; i <= n; i++) {
    m.hueso = LOSA(mezcla(largos[t[0]], largos[t[1]], i / n));
    m.tubo([enTramo(t, i / n, -1.3, 0.02), enTramo(t, i / n, 0, 0.05), enTramo(t, i / n, 1.3, 0.02)], 0.19, ['#f0dfb6', '#dcc492', '#e8d2a2'][i % 3], { n: 6, tramos: 2 });
    m.hueso = 0;
  }
}
/** Los tirantes de la vuelta del puño: de la calzada al guantelete. Se busca dónde está el hierro, y si no lo hay cerca, no hay tirante. */
function tirantes(m) {
  for (let s = 0, L = largos.at(-1); s < L; s += 3.4) {
    const e = enS(s);
    if (PISO[e.i] !== 'hierro' || e.x < 43 || e.y < 39 || e.y > 46.6) continue;
    const cx = 52.2, cz = 6.4, d = Math.hypot(cx - e.x, cz - e.z) || 1, u = [(cx - e.x) / d, -0.62, (cz - e.z) / d], q = (j) => [e.x + u[0] * j, e.y - 1 + u[1] * j, e.z + u[2] * j];
    let k = 1.2;
    while (k < 7.5 && manos(...q(k)) >= 0) k += 0.1;
    if (k >= 7.5) continue;
    const p = q(k);
    m.tubo([q(0.2), q(k + 0.5)], 0.28, '#5d6f69', { n: 6, tramos: 1 }).pon(new T.CylinderGeometry(0.62, 0.7, 0.3, 8), '#8fa39b', { x: p[0], y: p[1], z: p[2], rx: Math.PI / 2, ry: Math.atan2(-u[0], -u[2]) });
  }
}
/** Los campamentos con sus banderas, el camino y lo de cada retazo. */
export function refugios() {
  const ORO = '#f7931a', m = new Modelo(), v = new Modelo(), ha = [], t = rellanos.torre, o = rellanos.cumbre;
  senda(m); peldanos(m); tirantes(m);
  mundos(m, v, ha); campamentos(m, v, ha); pliegue(m); ribete(m); carrete(m, ha);
  asiento(m, rellanos.osos, { arriba: '#1d6b4a', tapa: ['#2a8a60', '#1d6b4a'], canto: ['#b98f52', '#e9c98a', '#a57c42'], pie: ['#124a33', '#1a5c40', '#0e3b29'], ancho: [5.2, 4.6] });
  ha.push([o.x, o.y + 2, o.z + 1, 6]);
  const b = [[TALLER.x, TALLER.y, TALLER.z - 0.5, 8, 1.2, ORO], [t.x - 2.7, t.y, t.z - 2.6, 12.3, 1.2, ORO], [o.x - 2.5, o.y + 0.2, o.z + 1.3, 11.3, 1.3, '#ffb43c']];
  const malla = new T.Mesh(m.geometria(), mate({}, MECE)), vidrio = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
  malla.castShadow = malla.receiveShadow = true;
  malla.layers.set(1); // lo pequeño no se repite en el espejo del agua; la capa y el rey, sí
  return { malla, vidrio, halos: ha, banderas: banderas(b, { hasta: [36, 60], baja: 3 }) };
}
/** Lo que se enciende con «Tú» y lo que alumbra solo: la capa, el rey, los aros, la ciudad, el hilo y el borde del mundo. */
export function caminoEncendido() {
  const tela = capaDeMundos(), hierro = hierros();
  tela.userData.pesa = hierro.userData.pesa = true; // del agua se quitan mientras se mira el valle (montar.js: pesado)
  return new T.Group().add(tela, hierro, brasas(), brumaDelRey(), puntadas(), ciudad(libreEn), portales(), hiloDelCamino(), hieloDelCamino(), esferaArmilar(), bancoDelBorde(), llegadas());
}
/** El asiento de los tres: una repisa de roca que sale de la peña, con su canto roto y su pie. Las patitas de los de los lados cuelgan del borde. */
function asiento(m, o, { arriba = '#c9d6de', canto = ['#8ea3b0', '#a9bbc5', '#7c919f'], pie = ['#6f8494', '#8398a6', '#5f7585'], tapa = null, hielo = false, semillaDe = 5, ancho = [5.5, 5.2] } = {}) {
  const az = semilla(semillaDe), N = 34, R = [[0, 0, 1, 0], [-0.1, 1, 1, 0], [-0.55, 1.035, 1, 0], [-1.15, 0.97, 0.94, -0.1], [-2.1, 0.8, 0.8, -0.5], [-3.4, 0.55, 0.6, -1.2], [-5, 0.24, 0.3, -2.1]];
  // La planta: ancha para los tres, con una nariz al centro, donde va el farolito.
  const borde = Array.from({ length: N }, (_, i) => { const a = (i / N) * ARO, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** 0.62 * ancho[c < 0 ? 0 : 1], nariz = 0.95 + 0.85 * Math.exp(-((x + 0.7) ** 2) / 2.2); return [x + (az() - 0.5) * 0.24, s > 0 ? Math.abs(s) ** 0.42 * nariz + (az() - 0.5) * 0.16 : -(Math.abs(s) ** 0.5) * 3.3]; });
  const pon = (de, a, tonos) => {
    const p = [], col = [], c = new T.Color(), V = (r, i) => { const [y, sx, sz, dz] = R[r], [x, z] = borde[i % N], q = r > 1 ? 0.32 : 0.05, k = semilla(r * 41 + (i % N) * 7 + 1); return [o.x + x * sx + (k() - 0.5) * q, o.y - 0.03 + y + (k() - 0.5) * q, o.z + z * sz + dz + (k() - 0.5) * q]; };
    for (let r = de; r < a; r++) for (let i = 0; i < N; i++) for (const t of r ? [[[r, i], [r, i + 1], [r + 1, i]], [[r, i + 1], [r + 1, i + 1], [r + 1, i]]] : [[[r, i], [r + 1, i + 1], [r + 1, i]]]) {
      c.set(typeof tonos === 'string' ? tonos : tonos[(Math.floor(i / 2) + r) % tonos.length]).multiplyScalar(0.95 + az() * 0.1);
      for (const [q, j] of t) { p.push(...(q === 0 ? [o.x, o.y - 0.03, o.z - 1] : V(q, j))); col.push(c.r, c.g, c.b); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  };
  pon(0, 1, arriba); pon(1, 2, tapa ?? canto); pon(2, 4, canto); pon(4, 6, pie);
  if (hielo) for (let i = 0; i < 17; i++) { const u = mezcla(0.7 - ancho[0], ancho[1] - 0.7, i / 16) + (az() - 0.5) * 0.3, L = 0.5 + az() * 1.3; m.cil(0.01, 0.13 + az() * 0.07, L, '#d3ecf8', { x: o.x + u, y: o.y - 0.7 - L / 2, z: o.z + 0.7 + 0.5 * Math.exp(-((u + 0.7) ** 2) / 2.2) - az() * 0.35, n: 6 }); }
}
