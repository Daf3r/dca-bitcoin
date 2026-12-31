// (851) Por dónde andan los tres de la costa (animales.js). Los demás, por donde siempre. La garza y el pelícano llegan volando desde la laguna y se van igual; el punche sale del manglar y vuelve.
import { DE_RUTA, TROPA } from '../rutas.js';
import { recorrido, guion } from './andanzas.js';
import { baraja, pasea } from './paseo.js';
import { altura } from './terreno.js';
import { paso } from './util.js';

export * from '../rutas.js';

const { sitio, CIELO, CAMINOS, vueltas, alCielo, alMonte, alReves, nace } = DE_RUTA;
const { sin, hypot, max, atan2, PI } = Math;
/** Antes de subir abre las alas, y al posarse las recoge sin prisa; en el aire van siempre abiertas. */
const ABRE = 0.45, posa = { para: 0.7, hace: 'posa', tope: 0.7 };
/** Baja planeando hasta `p` desde un punto del cielo, y sube de vuelta: de una vez y sin pasar por encima de la plaza. Llega casi de frente a su rumbo, para no inclinarse a ras de arena; antes de subir da unos pasos hasta de donde sale. */
const baja = ([x, y, z], [a, b, c], v) => { const d = hypot(a - x, c - z), en = (m, h) => [x + ((a - x) / d) * m, y + h, z + ((c - z) / d) * m]; return { vuela: [x, y, z], ry: atan2(x - a, z - c) + 0.15, v, por: [en(d * 0.5, (b - y) * 0.42), en(8, 3.6), en(3.4, 1.7)] }; };
const sube = ([x, y, z], [a, b, c], v) => { const d = hypot(a - x, c - z), en = (m, h) => [x + ((a - x) / d) * m, y + h, z + ((c - z) / d) * m]; return [{ para: ABRE, hace: 'abre', tope: ABRE, mira: atan2(a - x, c - z) }, { vuela: [a, b, c], v, cielo: true, por: [en(3, 1.5), en(8.5, 4.2)] }]; };

/** Cómo van las alas. Cerca del suelo, de frente al aire y con las patas abajo, y el ala baja menos (`suelo`). */
const alas = (o) => {
  const h = o.y - altura(o.x, o.z), w = o.hace === 'posa' ? 1 - paso(0, 0.6, o.u) : o.hace === 'abre' ? paso(0, ABRE - 0.05, o.u) : 0;
  return o.vuela > 0 || o.bate > 0 || o.frena > 0 ? { vuela: 1, frena: max(o.frena, 1 - paso(0.1, 1.4, h)), bate: o.bate, suelo: 1 - paso(0.5, 2.2, h) } : { vuela: w, frena: 1, bate: w, suelo: 1 };
};
/** Si le toca irse antes de tiempo, también se vuelve hacia donde va y abre primero las alas. */
const seVa = (cual) => (o) => {
  if (o.vuela || o.salto) return alCielo(cual)(o);
  const [x, y, z] = Object.values(CIELO[cual]).sort((a, b) => hypot(a[0] - o.x, a[2] - o.z) - hypot(b[0] - o.x, b[2] - o.z))[0];
  return guion([{ nace: [o.x, o.y, o.z], ry: o.ry }, { fijo: ABRE, hace: 'abre', mira: atan2(x - o.x, z - o.z) }, { vuela: [x, y, z], cielo: true, v: 12 }], { ciclo: 0, falta: 0, giro: 6 });
};

/** La garza: pesca en la arena mojada, se queda sobre una pata y sigue. */
function garza(cual, L) {
  const s = sitio(L, cual), { e, piso } = s, C = CIELO[cual], P = s.en, op = { zancada: 0.81 * e, giro: 2.2, ciclo: 150, falta: 6 }, anda = (...via) => ({ anda: via, v: 0.8 * e }), pica = (para, m) => ({ para, hace: 'pica', muestra: m, ramo: 1.1 }), ve = (para, m) => ({ para, hace: 'atisba', mira: m }), una = (para, m) => ({ para, hace: 'reposa', mira: m, ramo: 1.3 });
  const frente = [[2.9, 1.7], [-0.7, 1.95], [-3.4, 1.2]];
  const uno = (i, az) => {
    const [a, b, c] = i ? baraja(az, frente) : frente, llega = piso(...a), alla = i % 2 ? C.izq : C.der, sale = [c[0] + (i % 2 ? -0.7 : 0.7), c[1] + 0.25];
    return guion([{ nace: C.der, ry: -1.4, v: 7 }, baja(llega, C.der, 7.5), posa, ve(1, 0.4), pica(1.2), anda(P(...b)), { ...pica(2, true), mira: 0.7 }, una(1.6, -0.5), anda(P(...c)), pica(1.2), ve(1, i % 2 ? -0.7 : 0.9), anda(P(...sale)), ...sube(piso(...sale), alla, 8)], { ...op, vaga: pasea(cual, L, (p) => anda(p), { semi: 111 + i, cuerpo: 0.7, radio: [2, 6], luego: { reposa: 'pica', atisba: 'pica' } }) });
  };
  return [{ modelos: [['garza', 2.7, 1.1]], rec: recorrido(vueltas(3, 11, uno), 150, seVa(cual)), sombra: 1.4, pose: (o) => ({ anda: o.anda, zanco: o.zanco, zancada: 30, ...alas(o), pica: o.hace === 'pica' ? o.k : 0, reposa: o.hace === 'reposa' ? o.k : 0, atisba: o.hace === 'atisba' ? o.k : 0 }) }];
}
/** El pelícano: del agua a la piedra, a secarse las alas; enseña la bolsa y se sacude. */
function pelicano(cual, L) {
  const s = sitio(L, cual), { e, piso } = s, C = CIELO[cual], P = s.en, T = s.tocon(0, 0.05), anda = (...via) => ({ anda: via, v: 0.68 * e }), hace = (que, para, mas) => ({ para, hace: que, ramo: 0.9, ...mas });
  const alTocon = [anda(P(-0.7, 1.35)), { brinca: [T], largo: 3, alto: 0.6 * e, aire: 0.55 }, hace('seca', 2.6, { mira: 0.15, muestra: true, tope: 7.6, ramo: 1.4 }), hace('bolsa', 1.6, { tope: 5 }), { brinca: [P(-2.6, 0.9)], largo: 3, alto: 0.35 * e, aire: 0.5 }];
  const uno = (i) => {
    const a = [[2.7, 1.8], [1.6, 2.1], [3.2, 1.4]][i], b = [[-3.4, 1.4], [-2.7, 1.9], [-3.6, 0.9]][i], sale = [b[0] + (i % 2 ? 3.2 : 1.6), 2.3];
    return guion([{ nace: C.der, ry: -1.4, v: 7 }, baja(piso(...a), C.der, 7.5), posa, hace('sacude', 0.7), hace('bolsa', 1), ...alTocon, hace('sacude', 0.6), anda(P(...b)), hace('bolsa', 1.2, { mira: 0.8 }), anda(P(b[0] + 2.4, 2.1)), hace('sacude', 0.7), anda(P(...sale)), ...sube(piso(...sale), i % 2 ? C.der : C.izq, 7.5)],
      { zancada: 0.48 * e, giro: 2.4, ciclo: 150, falta: 6, tope: 14, vaga: pasea(cual, L, (p) => anda(p), { semi: 161 + i, cuerpo: 0.8, radio: [2, 5.5], luego: { sacude: 'bolsa' } }) });
  };
  return [{ modelos: [['pelicano', 2.2, 0.6]], rec: recorrido(vueltas(3, 12, uno), 150, seVa(cual)), sombra: 1.6, pose: (o) => ({ anda: o.anda, zanco: o.zanco, zancada: 22, salto: o.salto, ...alas(o), ...(o.salto && { vuela: 0.8 * sin(PI * o.salto), frena: 0, bate: 1 }), seca: o.hace === 'seca' ? o.k : 0, bolsa: o.hace === 'bolsa' ? o.k : 0, sacude: o.hace === 'sacude' ? o.k : 0 }) }];
}
/** El punche: corre de lado, se para, saluda con la pinza grande y come con la chica. Da siempre la cara a la cámara. */
const CARA = { ancho: 0, circo: 0, alto: -0.56 };
function punche(cual, L) {
  const s = sitio(L, cual), { e } = s, C = CAMINOS[cual], P = s.en, corre = (...via) => ({ anda: via, v: 1.7 * e }), saluda = (para, m) => ({ para, hace: 'saluda', muestra: m }), come = (para) => ({ para, hace: 'come' }), op = { zancada: 0.58 * e, giro: 14, acelera: 7, ciclo: 120, falta: 6 };
  const frente = [[2.8, 1.7], [-0.6, 1.95], [-3.3, 1.5]];
  const uno = (i, az) => {
    const [a, b, c] = (i ? baraja(az, frente) : frente).map((p) => P(...p));
    return guion([nace(C.B), corre(...alReves(C.sale).slice(1, 3)), { para: 0.4, hace: 'esconde' }, corre(...alReves(C.sale).slice(3), a), come(1), corre(b), saluda(2, true), corre(c), come(1.2), { para: 0.4, hace: 'esconde' }, saluda(1), ...(i % 2 ? [corre(...alReves(C.llega), C.A)] : [corre(P(-0.4, 2.3), P(3.4, 1.3), ...C.sale)])],
      { ...op, vaga: pasea(cual, L, (p) => corre(p), { semi: 131 + i, cuerpo: 0.7, radio: [1.6, 6], luego: { saluda: 'come' } }) });
  };
  return [{ modelos: [['punche', 1.7, 0.4]], rec: recorrido(vueltas(4, 13, uno), 120, alMonte(cual, L, (via) => ({ anda: via, v: 2.6 * e }), op)), sombra: 1.7, pose: (o) => { const cara = CARA[cual] + 0.3 * sin(o.ry); return { anda: o.anda, zanco: o.zanco, zancada: 34, gira: cara - o.ry, rumbo: o.ry - cara, saluda: o.hace === 'saluda' ? o.k : 0, come: o.hace === 'come' ? o.k : 0, esconde: o.hace === 'esconde' ? o.k : 0 }; } }];
}
Object.assign(TROPA, { garza, pelicano, punche });
