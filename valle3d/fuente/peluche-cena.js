// (731) La cena, de 18:47 a 19:20. El puppy chef sale de detrás de las casas con la charola, entra en la bodega, sube por la trampilla y se para en la esquina de la manta, que ya le hicieron lugar. Los tazones pasan de mano en mano: de la
// charola al chiquitín, de él al guía y del guía al de la camisita. (764) Con los dos que quedan baja al tablado, se sienta junto al más chico, se quita el gorro para comer y le da el suyo: comen los cinco, tres arriba y los dos amigos abajo. Le devuelven los tazones por
// el mismo camino y se va. Todo sale del reloj; el final es el principio al revés, menos que camina siempre de frente. Si el archivo llega con la cena empezada, sube en ese momento.
import * as T from 'three';
import { entre as funde } from './camina.js';
import { charola, gorro, FONDO_TAZON, SITIOS } from './chef.js';
import { apoyoDe } from './apoyo-loza.js';
import { TOMA as V } from './gestos.js';
import { oso } from './osos.js';
import { CENA, MIDE, SALE } from './peluche-lugares.js';
import { ABRAZA, agarra, alComer, BASE, capas, conCuchara, cucharada, desdeEl, entre, hacia, hecho, nivel, seno, TROMPA, vajilla } from './peluche-manos.js';
import { enEscalera, enPaso, ESCALA, seSienta, SILLA, SUELO, TRAMOS } from './peluche-paso.js';
import { copa } from './peluche-ropa.js';
import { prestados } from './con-ellos.js';
import { EN_LA_CENA, TALLA as TALLA_PEQUE } from './peque-dia.js';
import { caminoDe, dentroDe, enPuerta, NIDO, porDetras, RATOS, rodea, TALLA } from './tres-lugares.js';
import { anda, enTramo } from './tres-plan.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, cos, hypot, max, sin } = Math, FUERA = 1e9;

// ── Los tiempos, en segundos desde que empieza ──
/** Se arriman, uno detrás de otro; sube; llega a donde sirve. */
const ARRIMA = { camisita: 1.6, guia: 1.95, chiquitin: 2.3 }, SUBE = [3.9, 3.9 + ESCALA], LLEGA = SUBE[1] + TRAMOS.sirve.dura;
/** Cuándo suelta el cachorrito cada tazón, y cuánto lo tiene cada uno antes de pasarlo. Con los dos últimos baja al tablado, se sienta, da el del más chico y toma el suyo. */
const DA = { camisita: LLEGA + 1.9, guia: LLEGA + 5.5, chiquitin: LLEGA + 9.1 }, PASO = 2.6, FILA = ['chiquitin', 'guia', 'camisita'], BAJA = DA.chiquitin + 1.6, ABAJO = BAJA + TRAMOS.baja.dura, SIENTA = [ABAJO + 0.1, ABAJO + 1.3], SUYO = [ABAJO + 6.2, ABAJO + 7.2], ABRE = [3.2, 3.9, LLEGA, LLEGA + 0.7];
DA.peque = ABAJO + 4.9;
/** Se quita el gorro: la patita llega al ala, lo levanta, lo deja a su lado en las tablas y vuelve. `PUESTO`: dónde le queda en la cabeza, desde su hueso, y dónde lo deja, desde él, en metros. */
const GORRO = [-0.3, 0.7, 2.1, 2.2, 2.9].map((x) => SIENTA[1] + x), PUESTO = { cabeza: [0, 39.5, -1.5], gira: new T.Quaternion().setFromEuler(new T.Euler(-0.09, 0, 0.05)), tablas: [1.62, -0.45] };
const AL_GORRO = agarra([26, 85, 9], [-0.3, 0.9, 0.2], [-1, 0, 0], [50, 44, -6]), APARTA = agarra([44, 80, 8], [0.1, 0.9, 0.3], [-0.9, -0.3, 0], [50, 42, -4]), LO_DEJA = agarra([38, 41, -4], [0.5, -0.35, 0.55], [0, -1, 0], [44, 26, -10]);
/** Desde cuándo comen, ya con él sentado; y lo menos que debe quedar de cena para que valga la pena subir. */
const COMEN = SUYO[1] + 2.4, POCO = 2 * COMEN + 20;
// Al bajar la mano derecha, el guía la deja de este lado de la cara del chiquitín.
const DESCANSA = { ...V.reposa, en: [14, 27, 27] };
// Las palmas siguen hacia arriba al pasarlo de una mano a otra delante de la barriga.
const OFRECE = { en: [11.3, 27.3, 35], dedos: [-0.35, 0.02, 0.95], palma: [-0.15, 1, 0], polo: [38, 11, -2] };
/** Lo que mide cada tazón, en metros de radio, ya en sus manos. En la charola van más chicos: crecen un poquito cada vez que cambian de patita. */
const TAZON = { guia: 0.5, camisita: 0.42, chiquitin: 0.37, peluche: 0.33, peque: 0.26 };
/** Un tramo central a velocidad constante y una quinta parte para acelerar y frenar.
 * Así la sopa no sale disparada al pasar de una patita a la otra. */
function traslada(a, b, u) {
  const k = tope((u - a) / (b - a));
  return k < 0.2 ? k * k / 0.32 : k > 0.8 ? 1 - (1 - k) ** 2 / 0.32 : (k - 0.1) / 0.8;
}
/** En qué momentos recibe y pasa cada quien, y de quién es ese tazón. */
const TURNOS = Object.fromEntries(FILA.map((q, i) => [q, FILA.slice(i).map((d) => ({ de: d, toma: DA[d] + PASO * i, pasa: d === q ? FUERA : DA[d] + PASO * (i + 1) })).sort((a, b) => a.toma - b.toma)]));
TURNOS.peque = [{ de: 'peque', toma: DA.peque, pasa: FUERA }];
/** Por qué patitas pasa cada tazón al salir de la charola. */
const PASAN = { ...Object.fromEntries(FILA.map((q, i) => [q, FILA.slice(0, i + 1)])), peque: ['peque'] };

// ── Las posturas ──
/** La charola, por las dos orillas: de pie, delante de la barriga; sentado, en el regazo. */
const CHAROLA = { p: [0, 31, 38], s: 1.18, regazo: [0, 21.5, 38.5] };
const BORDE = { en: [28.8, 28.6, 33.5], dedos: [-0.15, 0.05, 1], palma: [-0.5, 0.86, 0], polo: [42, 16, 0] }, EN_REGAZO = { ...BORDE, en: BORDE.en.map((v, k) => v + CHAROLA.regazo[k] - CHAROLA.p[k]), polo: [44, 12, -4] };
/** Dónde está sentado cada quien durante la cena. */
const PARADO = Object.fromEntries(FILA.map((q) => { const [x, z, r] = CENA.sitio[q], L = TALLA.arriba[q]; return [q, { p: [x, RATOS.cenan.asiento[q][1] - 0.115 * L, z, r], L }]; }));
PARADO.peluche = { p: [CENA.sirve[0], NIDO, CENA.sirve[1], CENA.sirve[2]], L: MIDE.arriba };
// Un paso atrás al servir le deja sacar la cuchara por delante del hocico.
// La patita que vuelve a la charola pasa por debajo de la que recoge el tazón.
const VUELVE_A_LA_CHAROLA = 1.39;
const VUELTA_AL_DAR = 0.18, RETIRO = [0.84, -0.79], AL_DAR = { p: [CENA.sirve[0] + RETIRO[0], NIDO, CENA.sirve[1] + RETIRO[1], CENA.sirve[2] + VUELTA_AL_DAR], L: MIDE.arriba };
// Al repartir los últimos tazones Puppy se sienta hacia la derecha de su cojín.
const AL_LADO = 0.32;
const enSuCojin = (k) => {
  const p = seSienta('peluche', k);
  p[0] += AL_LADO * k;
  return p;
};
const SENTADO = { p: enSuCojin(1), L: MIDE.arriba };
/** Por dónde andan los dos de abajo, a lo ancho. */
const PARADO_EN = { peque: SILLA.peque.orilla[0], peluche: SENTADO.p[0], medio: (SILLA.peque.orilla[0] + SENTADO.p[0]) / 2 };
PARADO.peque = { p: seSienta('peque', 1, TALLA_PEQUE.arriba), L: TALLA_PEQUE.arriba };
/** Las posturas con que se pasan los tazones: la patita de adentro de quien lo da y la de quien lo recibe, con las palmas hacia arriba. */
const POSES = {}, [A1, B1] = [SILLA.peque.orilla, SILLA.peluche.orilla];
/** De la patita de `a` a la de `b`, por el punto `M`. */
function sePasan(a, b, M) {
  // Distancia entre las dos palmas en función de la talla y del ancho de los guantes.
  // El cocinero entrega de pie a los tres hermanos y sentado al más pequeño.
  const dx = b.p[0] - a.p[0], dz = 0.35 * (b.p[2] - a.p[2]), n = hypot(dx, dz), d = [dx / n, dz / n];
  const frente = (a === AL_DAR ? 0.122 : a === SENTADO ? 0.123 : 0.093) * (a.L + b.L);
  const pone = (o, lado, sig) => {
    const altura = M[1] + 0.012 * o.L + (o === PARADO.guia ? -0.39 : o === SENTADO ? 0.12 : 0);
    const palma = [M[0] + sig * d[0] * frente, altura, M[2] + sig * d[1] * frente];
    return agarra(desdeEl(o.p, o.L, palma, lado), hacia(o.p[3], [-sig * d[0], -sig * d[1]], lado), [0, 1, 0.12], [42, 4, -2]);
  };
  return { da: pone(a, -1, -0.5), toma: { ...pone(b, 1, 0.5), porAbajo: 4.2 } };
}
FILA.forEach((q, i) => {
  const de = i ? FILA[i - 1] : 'peluche', { da, toma } = sePasan(i ? PARADO[de] : AL_DAR, PARADO[q], CENA.pasan[q]);
  if (!i) da.porDentro = 7;
  Object.assign(POSES[de] ??= {}, { da, suelta: { ...da, porAbajo: i ? 5 : 9 } });
  (POSES[q] ??= {}).toma = toma;
});
/** Al más chico, ya sentados los dos. */
const AL_PEQUE = sePasan(SENTADO, PARADO.peque, [mezcla(A1[0], SENTADO.p[0], 0.52), B1[1] + 0.98, B1[2] + 0.72]);
POSES.peque = { toma: AL_PEQUE.toma };
/** De la charola: la patita izquierda lo toma de lado y lo levanta por encima de los demás. */
const COGE = Object.fromEntries([...FILA, 'peque'].map((q) => {
  const [x, y, z, r] = SITIOS[q], k = CHAROLA.s, [, ty, tz] = q === 'peque' ? CHAROLA.regazo : CHAROLA.p, R = r * k, g = [-x * k + 0.85 * R, ty + y * k + 0.42 * R, tz + z * k];
  return [q, { coge: agarra(g, [-0.5, 0, 0.85], [-1, 0.1, -0.5], [40, 26, 0]), alza: agarra([g[0] + 8, g[1] + (q === 'peque' ? 8 : 3), g[2] + (q === 'peque' ? 6 : 14)], [-0.35, 0.05, 0.9], [-0.9, 0.45, -0.2], [42, 24, 0]) }];
}));
for (const q in PARADO) Object.assign(POSES[q] ??= {}, conCuchara(TAZON[q], PARADO[q].L, TROMPA[q]));

// ── Comer ──
/** Cada quien a su paso: cada cuánto se lleva una cucharada, y desde cuándo. */
const RITMO = { guia: [7.4, 0.6], camisita: [5.6, 1.9], chiquitin: [4.7, 0], peluche: [6.3, 2.8], peque: [5.6, 3.3] }; // (el más chico, lo mismo que el de la camisita, un compás después)
/** @param {{ tarde?: boolean }} [op] `tarde`: el archivo llegó con el valle ya a la vista */
export function cena({ tarde = false } = {}) {
  const G = new T.Group(), R = RATOS.cenan, antes = RATOS.descansan.hace, ORDEN = ['peluche', 'peque', ...FILA];
  G.name = 'cena';
  const presta = prestados();
  const apoyo = apoyoDe(FONDO_TAZON, 22);
  const s = oso('peluche', { alto: MIDE.arriba, fase: 2.2 });
  Object.assign(s, { quien: 'peluche', nombre: 'Puppy', toque: -9, mirado: -9 });
  const ropa = [s.viste('chef-mandil'), s.viste('chef-gorro')];
  const bandeja = hecho(charola), suelto = hecho((m) => gorro(m, copa)), A = new T.Vector3(), B = new T.Vector3(), Q = new T.Quaternion(), loza = vajilla(G, ORDEN), { va: lleva, enLaPatita, enElCuerpo } = loza;
  G.add(s.obj, bandeja, suelto);
  G.visible = false;
  let desde = tarde ? null : 0, viaje = null;

  /** En qué va la cena: `u`, los segundos desde que empezó o, al final, los que faltan; `fin`, si ya va de vuelta. Nada si no hay. */
  const va = (c, dura) => { const d = desde ?? FUERA; return c < d || dura - d < POCO ? null : c - d < dura - c ? { u: c - d, fin: false, come: c - d - COMEN, queda: dura - c - COMEN } : { u: dura - c, fin: true, come: c - d - COMEN, queda: dura - c - COMEN }; };

  // ── Los tres ──
  /** Las dos patitas de uno de los tres. */
  function patitas(q, u, e, gracias) {
    const P = POSES[q], I = [[V.reposa, 0.85]], D = [[q === 'guia' ? DESCANSA : V.reposa, 0.85]];
    for (const { toma, pasa } of TURNOS[q]) {
      const abraza = traslada(toma - 0.05, toma + 1.45, u), suelta = traslada(pasa - 1.32, pasa - 0.04, u);
      D.push([P.toma, u < toma + 1.45 ? paso(toma - 0.95, toma - 0.1, u) : 0], [OFRECE, abraza * (1 - suelta)]);
      I.push([OFRECE, u < pasa ? abraza : 0], [u > pasa ? P.suelta : P.da, suelta * (1 - paso(pasa + 0.18, pasa + 1.28, u))]);
    }
    alComer(I, D, P, e);
    I.push([V.panza, gracias]); // el guía da las gracias con la patita en la panza: si saluda, le da al chiquitín
    return [capas(...I), capas(...D)];
  }
  const come = (q, v) => cucharada(RITMO[q], v.come, v.queda);
  /** A quién miran mientras les van pasando los tazones: hacia la derecha (1) o hacia la izquierda (−1). */
  function atento(q, u) {
    let k = 0;
    for (const { toma, pasa } of TURNOS[q]) k += entre(toma - 1.3, toma - 0.5, toma + 0.5, toma + 1.2, u) - entre(pasa - 1.1, pasa - 0.4, pasa + 0.5, pasa + 1.3, u);
    return k;
  }
  const hace = (q) => (c, dura) => {
    const v = va(c, dura), d = antes[q](c, dura);
    if (!v) return d;
    const { u } = v, e = come(q, v), a = paso(ARRIMA[q], ARRIMA[q] + 0.55, u), cede = q === 'chiquitin' ? entre(BAJA - 1, BAJA - 0.2, ABAJO - 1.3, ABAJO - 0.5, u) : 0, b = paso(ABAJO + 1.5 - ARRIMA[q] / 2, ABAJO + 2.1 - ARRIMA[q] / 2, u), sube = entre(3.4, 4.2, LLEGA + 1.4, LLEGA + 2.6, u), baja = entre(BAJA + 0.4, BAJA + 1.6, COMEN - 1.6, COMEN - 0.4, u), i = FILA.indexOf(q), ojos = atento(q, u), R0 = RATOS.cenan, [x, z, r] = CENA.sitio[q], A = R0.asiento[q], LADO = [0.72, 0.62, 0.7][i];
    const platica = v.come > 0 && v.queda > 0 ? platican(q, v.come) : { gira: 0, rie: 0, ve: 0 }, adios = v.fin ? entre(2.4, 3.6, 8.2, 9.4, u) : 0, comiendo = e.w1, ve = max(baja * (1 - abs(ojos)), platica.ve * (1 - e.e));
    const mira = sube * (v.fin ? 0.75 : 0.62) * (1 - abs(ojos)) + (ojos < 0 ? 0.7 * LADO : q === 'chiquitin' ? 0.42 : 0.6) * ojos;
    const h = {
      sienta: 1, patalea: [0.75, 0.1, 0.55][i] * (1 - 0.4 * comiendo) + 0.3 * platica.rie,
      gira: mira * (1 - comiendo) * (1 - baja) + baja * [0.34, 0.12, -0.22][i] * (1 - abs(ojos)) + platica.gira * (1 - e.e), baja: 0.3 * ve + 0.2 * abs(ojos) + (i === 1 ? 0.5 * adios * seno(3, 8.6, u) : 0) + comiendo * (0.34 * (1 - e.e) * (1 - abs(platica.gira)) * (1 - platica.ve) + 0.12 * e.e), cielo: sube * 0.12 * (1 - abs(ojos)) + 0.1 * e.mastica,
      ladea: 0.05 * sin(c * 0.5 + i) + 0.05 * e.mastica * sin(c * 5.2), mece: 0.22 * sin(c * 0.8 + i * 2) * (1 - 0.5 * comiendo) + 0.45 * platica.rie * sin(c * 7.4),
      saluda: i === 1 ? 0 : adios, brazo: -1, manos: patitas(q, u, e, i === 1 ? adios : 0), carga: u > TURNOS[q][0].toma - 1,
      corre: [(x - A[0]) * a + CENA.aparta[i] * b + CENA.cede[0] * cede, 0.34 * seno(0, 1, a) + 0.24 * seno(0, 1, b) * CENA.aparta[i] + 0.24 * seno(0, 1, cede), (z - A[2]) * a + CENA.cede[1] * cede, (r - R0.estan[q][2]) * a],
    };
    const k = paso(0, 1.6, u);
    return k < 1 ? { ...funde(d, h, k), sienta: 1, corre: h.corre } : h;
  };
  /** Entre cucharada y cucharada platican: cada rato uno voltea a ver al de al lado y se ríen. (764) Y una vez sí y otra no, uno de los de arriba se asoma a ver a los dos de abajo, `ve`, y ellos voltean hacia arriba, `alza`. */
  function platican(q, c) {
    const N = 26, n = Math.floor(c / N), w = c - n * N, par = (n >> 1) % 3, asoma = n % 2 === 0, rie = entre(15.6, 16.4, 19, 20, w), b = { chiquitin: 0, guia: 0.5, camisita: 0.9, peluche: 0.3, peque: 1.2 }[q], k = entre(13.4 + b, 14.4 + b, 20 + b, 21.2 + b, w), abajo = q === 'peluche' || q === 'peque';
    const P = { chiquitin: [0.3, -0.6, 0.2], guia: [0.5, 0.62, -0.62], camisita: [0.6, 0.55, 0.62], peluche: [-0.7, -0.62, -0.7], peque: [0.62, 0.7, 0.62] }[q][par], quien = FILA[par];
    if (asoma) return { gira: abajo ? (PARADO[quien].p[0] > PARADO_EN[q] - 0.4 ? 0.8 : -0.8) * k : q === quien ? tope(0.14 * (PARADO_EN.medio - PARADO[q].p[0]), -0.45, 0.45) * k : 0, rie: abajo || q === quien ? rie : 0, ve: q === quien ? k : 0, alza: abajo ? k : 0 };
    return { gira: P * k, rie: rie * (q === 'guia' ? 0.8 : 1), ve: 0, alza: 0 };
  }
  presta.pone(R, 'hace', () => Object.fromEntries(FILA.map((q) => [q, hace(q)])));
  /** (764) El más chico: lo ve llegar por encima del hombro, brinca en su cojín cuando baja, recibe su tazón y come con todos. */
  presta.pone(EN_LA_CENA, 'hace', () => (c, dura) => {
    const v = va(c, dura);
    if (!v) return null;
    const { u, fin } = v, e = come('peque', v), viene = entre(4.2, 5.4, BAJA + 1.2, BAJA + 2.6, u), junto = entre(BAJA + 1.4, BAJA + 2.8, DA.peque + 0.6, DA.peque + 1.8, u), toma = entre(DA.peque - 1.3, DA.peque - 0.5, DA.peque + 0.5, DA.peque + 1.2, u), brinca = entre(BAJA + 0.6, BAJA + 1.6, ABAJO + 1, ABAJO + 2, u) * (fin ? 0.3 : 1), platica = v.come > 0 && v.queda > 0 ? platican('peque', v.come) : { gira: 0, rie: 0, alza: 0 }, adios = fin ? entre(2.4, 3.6, 8.2, 9.4, u) : 0, q = 1 - e.w1;
    return { sienta: 1, patalea: 0.8 - 0.3 * e.w1 + 0.2 * brinca, gira: q * max(0.85 * viene, 0.8 * junto) + 0.6 * platica.gira * (1 - paso(0, 0.4, e.e)), baja: 0.12 * toma, cielo: q * (0.24 * viene + 0.12 * junto) + 0.3 * platica.alza * (1 - e.e) + 0.1 * e.mastica + 0.06 * e.w1, ladea: 0.05 * sin(c * 0.7) * q + 0.02 * e.mastica * sin(c * 5.2), mece: 0.22 * sin(c * 0.8 + 5) * (1 - 0.7 * e.w1) + 0.7 * brinca * sin(c * 7.2) + 0.5 * platica.rie * sin(c * 7.4), saluda: adios, manos: patitas('peque', u, e, 0), carga: u > DA.peque - 1 };
  });

  // ── Él ──
  function arriba(v, t) {
    const { u, fin } = v, H = { manos: [null, null] }, L = MIDE.arriba, w = paso(SIENTA[0], SIENTA[1], u), va1 = u < SUBE[1] ? enEscalera(max(0, u - SUBE[0]) / ESCALA, fin) : u < LLEGA ? enPaso('sirve', u - SUBE[1], fin) : u >= BAJA && u < ABAJO ? enPaso('baja', u - BAJA, fin) : null, p = va1 ? [...va1.p] : u < BAJA ? [...PARADO.peluche.p] : enSuCojin(w);
    if (u < SUBE[0]) return null;
    if (va1) Object.assign(H, { anda: va1.anda, zanco: va1.dist / (0.577 * L) });
    const e = come('peluche', v), suyo = paso(SUYO[0], SUYO[1], u), platica = v.come > 0 && v.queda > 0 ? platican('peluche', v.come) : { gira: 0, rie: 0, alza: 0 };
    Object.assign(H, { sienta: w, patalea: 0.8 * w });
    // Las patitas: la derecha detiene la charola; la izquierda va sacando los tazones.
    const I = [[BORDE, 1], [EN_REGAZO, w]], D = [[BORDE, 1], [EN_REGAZO, w]];
    let lado = 0, abajo = 0;
    for (const q of ['camisita', 'guia', 'chiquitin', 'peque']) {
      const d = DA[q], C = COGE[q];
      // Una vez que el pequeño lo tiene, el cocinero baja la mano antes de ir por el siguiente.
      const da = q === 'peque' ? AL_PEQUE.da : u > d ? POSES.peluche.suelta : POSES.peluche.da;
      const deja = q === 'peque' ? paso(d + 0.6, d + 1.4, u) : paso(d + 0.09, d + VUELVE_A_LA_CHAROLA, u);
      I.push([C.coge, u < d + 0.08 ? paso(d - 2.2, d - 1.3, u) : 0], [C.alza, u < d + 0.08 ? paso(d - 1.3, d - 0.6, u) : 0], [da, traslada(d - 1.33, d - 0.1, u) * (1 - deja)]);
      lado += entre(d - 0.6, d + 0.1, d + 0.6, d + 1.3, u); abajo += entre(d - 2, d - 1.4, d - 0.9, d - 0.3, u);
    }
    const quita = paso(GORRO[0], GORRO[1], u), deja = paso(GORRO[1], GORRO[2], u), serio = quita * (1 - paso(GORRO[1] + 0.3, GORRO[1] + 1, u));
    D.push([APARTA, 0.6 * entre(GORRO[0], GORRO[0] + 0.5, GORRO[1] - 0.5, GORRO[1], u)], [AL_GORRO, u < GORRO[2] ? quita : 0], [APARTA, u < GORRO[2] ? paso(0, 0.45, deja) : 0], [LO_DEJA, paso(0.4, 1, deja) * (1 - paso(GORRO[3], GORRO[4], u))]);
    I.push([ABRAZA, suyo]); D.push([ABRAZA, suyo]);
    alComer(I, D, POSES.peluche, e);
    H.manos = [capas(...I), capas(...D)];
    Object.assign(H, {
      cola: max(va1 ? 0.8 : 0.3, entre(LLEGA, LLEGA + 0.6, BAJA, BAJA + 1, u), platica.rie, platica.alza, entre(ABAJO, ABAJO + 1, COMEN + 2, COMEN + 6, u)), gira: -0.5 * lado - 0.18 * abajo + (platica.gira - 0.22) * (1 - paso(0, 0.6, e.e)) * e.w1, baja: 0.32 * abajo + 0.12 * lado + 0.5 * serio + e.w1 * 0.08 * (1 - e.e), // (con el hocico que tiene, si agacha más la cara topa con su patita)
      ladea: 0.06 * sin(t * 0.7) + 0.05 * e.mastica * sin(t * 5.4), mece: 0.15 * sin(t * 0.9) + 0.45 * platica.rie * sin(t * 7.6), cielo: 0.1 * e.mastica + 0.3 * platica.alza * (1 - e.e),
    });
    const sirve = entre(LLEGA, LLEGA + 1.36, BAJA - 1.19, BAJA, u);
    // Al llegar y salir rodea al chiquitín. En el relevo ya está de lado.
    const orilla = entre(LLEGA - 1.22, LLEGA, BAJA, BAJA + 1.18, u);
    p[0] += RETIRO[0] * sirve + 0.55 * (1 - sirve) * orilla;
    p[2] += RETIRO[1] * sirve;
    p[3] += VUELTA_AL_DAR * sirve;
    if (sirve > 0 && sirve < 1) {
      H.anda = 0.55 * sin(PI * sirve);
      H.zanco = (fin ? -sirve : sirve) * hypot(...RETIRO) / (0.577 * L);
    }
    H.cielo += 0.2 * sirve;
    return { p, H, L, regazo: w, deja };
  }
  /** Abajo, a pie con su charola: de detrás de las casas a la bodega, y de regreso. Se calcula una vez, y no cambia mientras va de camino. */
  function camino(c0, dura, tu, seg) {
    if (viaje && (viaje.tu === tu || (viaje.c0 === c0 && viaje.dura === dura && ((seg > viaje.ida.t0 - 1 && seg < viaje.ida.t1 + 1) || (seg > viaje.vuelta.t0 - 1 && seg < viaje.vuelta.t1 + 1)))) && viaje.c0 === c0 && viaje.dura === dura) return viaje;
    const P = [SALE.de, ...caminoDe(...SALE.cruce).slice(1), ...SALE.entra.flatMap((x) => (Array.isArray(x[0]) ? x : [x]))], l = rodea(P, tu), tramo = (Q, t0) => anda(t0, 'abajo', [...Q[0], 0], Q.slice(1, -1), [...Q.at(-1), 0], { vel: 1.5, sin1: true, sin2: true });
    const largo = tramo(l, 0).t1, ida = tramo(l, c0 + 1.2 - largo), vuelta = tramo([...l].reverse(), c0 + dura + 2);
    for (const g of [ida, vuelta]) { g.puerta = null; for (let t = 0; t < largo; t += 0.1) if (enPuerta(...g.P.donde(t)) === SALE.puerta) { g.puerta ??= [g.t0 + t - 1, 0]; g.puerta[1] = g.t0 + t + 0.1; } }
    return (viaje = { c0, dura, tu, ida, vuelta, oculto: porDetras(tu) });
  }
  function abajo(c0, dura, tu, seg) {
    const v = camino(c0, dura, tu, seg), g = v.oculto || desde !== 0 ? null : seg > v.ida.t0 && seg < v.ida.t1 ? v.ida : seg > v.vuelta.t0 && seg < v.vuelta.t1 ? v.vuelta : null, d = g && enTramo(g, seg);
    if (!d || dentroDe(d.x, d.z)) return null;
    // Tiene las patitas cortas: una grada o un bordillo lo sube en un paso, y no de golpe.
    const alto = [-0.15, -0.075, 0.075, 0.15].reduce((y, e) => y + (enTramo(g, tope(seg + e, g.t0 + 0.01, g.t1 - 0.01))?.y ?? d.y), d.y) / 5;
    return { p: [d.x, alto, d.z, d.ry], L: MIDE.abajo, regazo: 0, H: { anda: d.anda, zanco: d.dist / (0.577 * MIDE.abajo), cola: 1, manos: [capas([BORDE, 1]), capas([BORDE, 1])] } };
  }

  // ── Las cosas ──
  /** El gorro que se quitó: de la cabeza a la patita y a las tablas; `k`, por dónde va. En la cabeza se ve el otro, que va cosido. */
  function ponGorro(k, [px, , pz, r], e) {
    suelto.visible = k > 0; ropa[1].visible = !suelto.visible;
    if (!k) return;
    const [x, z] = PUESTO.tablas, baja = paso(0.4, 0.9, k), lado = mezcla(-17, 0, baja) * e;
    s.huesos[2].localToWorld(A.set(...PUESTO.cabeza));
    s.huesos[2].getWorldQuaternion(suelto.quaternion).multiply(PUESTO.gira).slerp(Q.setFromAxisAngle(B.set(0, 1, 0), r), paso(0, 0.8, k));
    // De quedarle a un lado de la patita pasa a quedarle debajo.
    enLaPatita(s, 1, 0, B); B.x += lado * cos(r); B.z -= lado * sin(r); B.y -= mezcla(1, 34, baja) * e;
    suelto.position.copy(A.lerp(B, paso(0, 0.25, k)).lerp(B.set(px + x * cos(r) + z * sin(r), SUELO, pz + z * cos(r) - x * sin(r)), paso(0.76, 1, k)));
    suelto.scale.setScalar(e);
  }
  const enCharola = (q, v) => { const [x, y, z] = SITIOS[q], k = bandeja.scale.x, r = bandeja.rotation.y; return v.set(bandeja.position.x + (x * cos(r) + z * sin(r)) * k, bandeja.position.y + y * k, bandeja.position.z + (z * cos(r) - x * sin(r)) * k); };
  /** Pone el tazón de `q`: de la charola a las patitas por las que va pasando. */
  function ponTazon(q, v, de) {
    const o = loza.C[q], r0 = SITIOS[q][3] * bandeja.scale.x, u = v?.u ?? -1, yo = de.peluche, va = (...x) => lleva(o, ...x);
    enCharola(q, o.p); o.ry = yo.obj.rotation.y; o.r = r0;
    if (q === 'peque' && !de.peque) return;
    if (q === 'peluche') { va(paso(SUYO[0], SUYO[1], u), (a) => enElCuerpo(yo, BASE, a), TAZON[q], yo.obj.rotation.y, 0.12); return; }
    const d = DA[q], fila = PASAN[q], n = fila.length, crece = (i) => mezcla(r0, TAZON[q], i / n);
    va(paso(d - 1.5, d - 1.2, u), (a) => enLaPatita(yo, 0, o.r, a), r0, yo.obj.rotation.y);
    fila.forEach((w, i) => {
      const s1 = de[w], t = d + PASO * i, r = crece(i + 1), ry = s1.obj.rotation.y;
      // El tazón pequeño y los relevos entre hermanos necesitan más tiempo
      // para pasar de una palma a la otra, justo al cruzarse las muñecas.
      const recoge = q === 'peque' ? traslada(t - 0.43, t + 0.95, u) : i ? traslada(t - 0.42, t + 1.06, u) : traslada(t - 0.25, t + 0.53, u);
      va(recoge, (a) => enLaPatita(s1, 1, o.r, a), mezcla(crece(i), r, 0.5), ry, 0.08);
      if (w === q) va(traslada(t + 0.78, t + 1.68, u), (a) => enElCuerpo(s1, BASE, a), r, ry, 0.05);
      else va(traslada(t + 0.95, t + 1.54, u), (a) => enLaPatita(s1, 0, o.r, a), r, ry, 0.05);
    });
    // Los tres primeros tazones se adelantan al levantarlos de la charola para librar el hocico.
    if (q !== 'peque') o.p.z += 0.17 * entre(d - 1.6, d - 1.12, d - 0.82, d - 0.35, u);
    // En mitad del relevo adelanta el centro del plato, en lugar de llevarlo del todo
    // hacia una muñeca para cambiar de lado. Conserva parte del vaivén de ambas patitas.
    if (q !== 'peque' && u > d - 0.6 && u < d + n * PASO) {
      const i = Math.max(0, Math.floor((u - d) / PASO)), w = fila[i], t = u - d - i * PASO;
      const p = CENA.pasan[w], fin = w === q, z = fin ? p : CENA.pasan[fila[i + 1]];
      // El último hermano lleva el plato hasta el regazo, un poco más lejos.
      const h = traslada(0.02, w === 'camisita' ? 1.73 : 1.33, t), j = fin ? 0 : traslada(w === 'chiquitin' ? 1.22 : 1.29, PASO, t);
      enElCuerpo(de[w], BASE, A);
      const peso = 0.68 * traslada(-0.6, 0, u - d) * (fin ? 1 - paso(1.15, 1.68, t) : 1);
      o.p.x = mezcla(o.p.x, mezcla(mezcla(p[0], A.x, h), z[0], j), peso);
      o.p.z = mezcla(o.p.z, mezcla(mezcla(p[2], A.z, h), z[2], j), peso);
      // Describe dos arcos al pasar las muñecas. El guía está más atrás en la manta.
      if (w === 'camisita') o.p.z += 0.32 * entre(0, 0.78, 0.86, 1.36, t);
      else if (w === 'guia') o.p.x -= 0.14 * entre(0, 0.43, 0.74, 1.4, t);
      else o.p.z += 0.14 * entre(0, 0.46, 0.8, 1.28, t);
      if (!fin) o.p.z += w === 'chiquitin' ? 0.34 * entre(1.2, 1.74, 1.91, PASO, t) : 0.215 * entre(1.2, 1.68, 2.14, 2.58, t);
    }
    // (772) La palma que se incorpora al relevo puede quedar más alta que la que entrega.
    // Se apoya la misma pieza, con su sopa y su cuchara, hasta que empieza a comer.
    // El mango queda hacia fuera de la ronda y vuelve a la boca cuando lo recibe.
    o.ry -= 1.65 * entre(d - 1.8, d - 0.81, d + (n - 1) * PASO + 1.08, d + (n - 1) * PASO + 2.14, u);
    const k = (q === 'peque' ? paso(d - 1.54, d - 1.1, u) : paso(d - 1.42, d - 0.99, u)) * paso(COMEN - 0.8, COMEN - 1.65, u);
    if (k) {
      const hasta = q === 'peque' ? 1.4 : VUELVE_A_LA_CHAROLA + 0.32;
      let y = u < d + hasta ? apoyo(yo, 0, o.p, o.ry, o.r) : -Infinity;
      fila.forEach((w, i) => {
        const t = d + PASO * i;
        if (u >= t - 0.7 && (w === q || u < t + PASO + 1.4)) y = max(y, apoyo(de[w], 0, o.p, o.ry, o.r), apoyo(de[w], 1, o.p, o.ry, o.r));
      });
      if (Number.isFinite(y)) o.p.y = mezcla(o.p.y, y, k);
    }
  }
  return {
    grupo: G, todos: [s], ropa,
    /** El valle se apaga: se lleva lo suyo. (812) */
    retira() { presta.retira(); },
    /** Cuánto abre cada puerta, de 0 a 1. */
    abre(plan, seg, cual) {
      const r = plan?.ratos.cenan, v = r && va(seg - r.c0, r.dura);
      if (!r) return 0;
      if (cual === 'trampilla') return v ? entre(ABRE[0], ABRE[1], ABRE[2], ABRE[3], v.u) : 0;
      if (cual !== SALE.puerta || !viaje || viaje.oculto || desde !== 0) return 0;
      return [viaje.ida, viaje.vuelta].reduce((k, g) => max(k, g.puerta ? entre(g.puerta[0], g.puerta[0] + 0.7, g.puerta[1], g.puerta[1] + 0.7, seg) : 0), 0);
    },
    mueve(t, { plan, seg, tu, tres }) {
      const r = plan?.ratos.cenan, c = r ? seg - r.c0 : 0;
      if (r && desde === null && seg > 0) desde = max(0, c + 8); // (antes sale el más chico por la trampilla)
      const v = r ? va(c, r.dura) : null, x = !r ? null : v ? arriba(v, t) ?? abajo(r.c0, r.dura, tu, seg) : abajo(r.c0, r.dura, tu, seg);
      G.visible = s.obj.visible = Boolean(x);
      if (!x) return;
      const { p, H, L } = x, e = L / 100;
      s.alto = L;
      s.obj.scale.setScalar(e); s.obj.position.set(p[0], p[1], p[2]); s.obj.rotation.y = p[3];
      // Si alguien lo toca o le deja el ratón encima, levanta la vista y mueve la cola: tiene las patitas ocupadas.
      const w1 = t - max(s.toque, s.mirado), hola = paso(0, 0.35, w1) * (1 - paso(2.2, 2.8, w1));
      s.anima(t, { ...H, cola: max(H.cola ?? 0, hola), cielo: (H.cielo ?? 0) + 0.32 * hola, ladea: (H.ladea ?? 0) + 0.12 * hola * sin(t * 5), mira: [0, 0] });
      const de = { peluche: s, ...Object.fromEntries(tres.map((o) => [o.quien, o])), ...(EN_LA_CENA.oso?.obj.visible && { peque: EN_LA_CENA.oso }) };
      for (const o of Object.values(de)) o.obj.updateMatrixWorld(true);
      const w = paso(SIENTA[0], SIENTA[1], v?.u ?? 0);
      ponGorro(x.deja ?? 0, p, e);
      bandeja.scale.setScalar(CHAROLA.s * e); bandeja.rotation.y = p[3];
      enElCuerpo(s, [0, 1, 2].map((k) => mezcla(CHAROLA.p[k], CHAROLA.regazo[k], w)), bandeja.position);
      for (const q of ORDEN) { ponTazon(q, x.L === MIDE.arriba ? v : null, de); loza.sirve(q, !v || x.L !== MIDE.arriba ? 1 : v.fin ? 0 : nivel(RITMO[q], v.come, v.queda), v && x.L === MIDE.arriba && de[q] ? come(q, v) : null, de[q]); }
    },
    /** Para las pruebas y la cámara: dónde está. */
    get sitio() { return G.visible ? { p: s.obj.position.toArray(), alto: s.alto } : null; },
    /** Para movimiento.mjs: dónde va cada cosa. */
    revisa: () => [{ que: 'la charola', p: bandeja.position }, ...(suelto.visible ? [{ que: 'el gorro', p: suelto.position }] : []), ...loza.revisa()],
  };
}
