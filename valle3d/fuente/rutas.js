// (610) Por dónde anda cada animal, a qué se para y por dónde se va. Son guiones para andanzas.js; la tabla de quién hace qué, y por qué, está en
// docs/campamentos/610-los-animales-sueltos.md. Lo que se escribe «desde el claro» va en sus medidas, así vale para los dos encuadres.
import { guion, recorrido } from './andanzas.js';
import { PICOTEAN } from './milpa-plano.js';
import { ALMENDRO as REDONDO, CLARO_DE_PIE, PRADO_DE_PIE } from './mundo.js';
import { ALTO_TOCON, baraja, cesped, enPlaza, esquiva, estorbos, FLOR, pasea, PIEDRA, TOCON } from './paseo.js';
import { CEIBA, CUMBRERA } from './posaderos.js';
import { FLORES, florDe, PALO, PRADO, RAMAS } from './prado.js';
import { altura } from './terreno.js';
import { semilla } from './util.js';

const { atan2, hypot, sin, cos } = Math;
/** Varias vueltas del mismo animal, cada una con su orden y sus paradas: hasta la cuarta no se repite ninguna. */
const vueltas = (n, semi, haz) => Array.from({ length: n }, (_, i) => () => haz(i, semilla(semi * 31 + i * 7)));
/** El claro en sus medidas, puesto en el valle. */
function sitio([cx, cz, e], cual) {
  const y = altura(cx, cz), en = (x, z) => [cx + x * e, cz + z * e], PIE = PALO[cual];
  return {
    e, y, en,
    /** Sobre el tocón, sobre la piedra y en cada rama del palo seco. */
    tocon: (dx = 0, dz = 0) => { const [x, z] = en(TOCON[0] + dx, TOCON[1] + dz); return [x, y + (ALTO_TOCON - 0.02) * e, z]; },
    piedra: (dx = 0, dz = 0) => { const [x, z] = en(PIEDRA[0] + dx, PIEDRA[1] + dz); return [x, y + 0.19 * e, z]; },
    rama: (i) => { const [a, b, c] = RAMAS[i], [x, z] = en(PIE[0] + a, PIE[1] + c); return [x, y + (b - 0.06) * e, z]; },
    piso: (x, z) => { const [a, b] = en(x, z); return [a, altura(a, b), b]; },
  };
}
/** Puntos del aire que no se ven desde la portada: por ellos se llega y se va volando. */
const CIELO = {
  ancho: { der: [76, 17, 134], izq: [-80, 21, 132], izqLejos: [-128, 36, 18], derLejos: [112, 38, 44] },
  alto: { der: [-2, 17, 128], izq: [-128, 24, 104], izqLejos: [-150, 40, 40], derLejos: [92, 50, 50] },
};
CIELO.circo = CIELO.ancho;
/** Copas, tejados y barandal: medidos con un rayo desde arriba. [x, y, z] */
const ALMENDRO = REDONDO.pericos;
const RIEL = [[46.6, 2.0, 102.52], [45.2, 1.74, 102.52], [48, 1.95, 102.52]];

/** Lo más cerca por donde se puede ir volando desde donde esté. */
const alCielo = (cual) => (o) => {
  const [x, y, z] = [...Object.values(CIELO[cual])].sort((a, b) => hypot(a[0] - o.x, a[2] - o.z) - hypot(b[0] - o.x, b[2] - o.z))[0];
  return guion([{ nace: [o.x, o.y, o.z], ry: o.ry, v: o.vuela > 0.5 ? 8 : 0 }, { vuela: [x, y, z], cielo: true, v: 12 }], { ciclo: 0, falta: 0 });
};

// ── Los pericos ──
/**
 * Los tres hacen lo mismo, cada uno en su sitio y un poco detrás del otro. `a`: en qué segundo levantan el vuelo; sale primero el que está más
 * cerca de hacia donde van, para que ninguno pase por encima de otro. `come`: los sitios del suelo por los que van picoteando, a brinquitos.
 */
function pericos(pasos, i) {
  const l = [[0, 0, 0], [-2.3, 1.1, -1.4], [2.2, -0.8, 1.7]][i], corre = ([x, y, z]) => [x + l[0], y + l[1], z + l[2]], PESO = [[1, 1.25, 0.85], [0.75, 0.9, 1.2], [1.25, 0.8, 1]];
  let en = null; // dónde está cada uno de los tres
  return guion(pasos.flatMap((p) => {
    if (p.nace) return [{ ...p, nace: corre(p.nace), v: 10 }, ...(i ? [{ fijo: 0.9 * i, oculto: true, sigue: 10 }] : [])];
    if (p.vuela) {
      const suyos = Array.isArray(p.vuela[0]), va = { v: 8.6, ...p, vuela: suyos ? p.vuela[i] : corre(p.vuela), por: p.por?.map(corre) }, r = [];
      if (en && p.a) {
        const [x, , z] = p.por?.[0] ?? (suyos ? p.vuela[0] : p.vuela), dx = x - en[0][0], dz = z - en[0][2], d = en.map((q) => q[0] * dx + q[2] * dz);
        r.push({ hasta: p.a + 0.55 * d.filter((k) => k > d[i]).length });
      }
      en = suyos ? p.vuela : null;
      return [...r, va];
    }
    if (p.come) {
      const r = [{ para: PESO[0][i], hace: 'come', muestra: true }];
      p.come.forEach((s, j) => r.push({ brinca: [[s[i][0], s[i][2]]], largo: 0.62, alto: 0.2, aire: 0.24, pausa: 0.1 }, { para: PESO[1 + (j % 2)][i], hace: 'come' }));
      en = p.come.at(-1);
      return r;
    }
    return [{ ...p, mira: Array.isArray(p.mira) ? p.mira[i] : p.mira }];
  }), { ciclo: 180, falta: 6, giro: 5, tope: 8.5 });
}
function bandada(cual, L) {
  const C = CIELO[cual], s = sitio(L, cual), palo = [1, 0, 2].map(s.rama), suelo1 = (l) => l.map(([x, z]) => [x, altura(x, z), z]);
  const claro = [s.tocon(), s.piso(-3.2, 0.9), s.piso(-0.6, 1.9)], enClaro = { come: [[s.piso(-2, 1.4), s.piso(-4.1, 1.7), s.piso(0.9, 2.1)], [s.piso(-0.7, 1.8), s.piso(-3.1, 2.4), s.piso(2.1, 1.7)], [s.piso(0.6, 2.4), s.piso(-1.9, 1.7), s.piso(3.2, 2.3)]] };
  const [milpa, ...come] = PICOTEAN.map(suelo1), enMilpa = { come };
  const ojea = { para: 1, mira: [0.35, -0.3, 0.8], brinca: true, rama: 1 };
  /** Una vuelta por el aire antes de posarse: alrededor de [x, z], a `r` metros, desde el ángulo `g` y dando `n` cuartos (al revés si es negativo). */
  const ronda = ([x, y, z], r, g, n = 4) => Array.from({ length: Math.abs(n) + 1 }, (_, i) => { const a = g + (i * Math.PI * Math.sign(n)) / 2; return [x + sin(a) * r, y + (i % 2 ? 0.9 : 0), z + cos(a) * r * 0.62]; });
  const R = {
    ancho: [
      // De la laguna al puente, una vuelta sobre el agua, a la milpa, al palo seco y al claro, y a la ceiba, de punta a punta del valle.
      [{ nace: C.der, ry: -1.2 }, { vuela: RIEL, por: [[60, 10, 116]] }, ojea, { a: 14, vuela: milpa, por: [...ronda([36, 9.5, 112], 11, 1.2, -4), [23, 6.5, 108.5]] }, enMilpa, { a: 49, vuela: palo, por: [[20, 6, 107], [24, 8.5, 113], [16, 7.5, 117.5]] }, ojea, { a: 62, vuela: claro, por: [[1, 7, 112], [-5, 7.5, 116.5], [1, 4.5, 118.4]] }, enClaro, { a: 96, vuela: CEIBA, por: [...ronda([4, 11.5, 112], 10, 1.4, 3), [-24, 14.5, 103]] }, ojea, { a: 117, vuela: C.izqLejos, por: [[-50, 22, 84]], cielo: true }],
      // De detrás de los tejados a la ceiba, al almendro, a comer al claro y al puente.
      [{ nace: C.izqLejos, ry: 2 }, { vuela: CEIBA, por: [[-66, 25, 66]] }, ojea, { a: 21, vuela: ALMENDRO, por: [[-24, 14.5, 104], [-6, 14, 112], [-2, 12.5, 104]] }, ojea, { a: 37, vuela: claro, por: [[-9, 11, 106], ...ronda([8, 9, 112], 9, -1.4, 4)] }, enClaro, { a: 73, vuela: palo, por: [[18, 6, 115], [22, 8.5, 109], [13, 7.5, 106.5]] }, ojea, { a: 87, vuela: RIEL, por: [[22, 7.5, 112], ...ronda([36, 9.5, 112], 10, -1.3, 4)] }, ojea, { a: 108, vuela: C.der, cielo: true, por: [[58, 9, 116]] }],
      // Una vuelta grande sobre el prado, a comer, a la copa del almendro y al bosque.
      [{ nace: C.der, ry: -1.2 }, { vuela: RIEL, por: [[60, 10, 116]] }, ojea, { a: 14, vuela: milpa, por: [[36, 9, 112], [14, 12, 119], [-8, 11.5, 113], [-3, 9.5, 105], [10, 8.5, 109], [20, 6.5, 108]] }, enMilpa, { a: 54, vuela: ALMENDRO, por: [[20, 7, 109], [14, 10.5, 117], [-2, 12.5, 112]] }, ojea, { a: 71, vuela: palo, por: [[-9, 11, 106], ...ronda([8, 9.5, 113], 9, -1.4, 4)] }, ojea, { a: 88, vuela: claro, por: [[1, 7, 112], [-5, 7.5, 116.5], [1, 4.5, 118.4]] }, enClaro, { a: 121, vuela: C.derLejos, por: [[16, 9, 109], [34, 24, 94]], cielo: true }],
    ],
    // Con el circo en el prado, ni a la milpa ni por encima de la carpa.
    circo: [
      [{ nace: C.der, ry: -1.2 }, { vuela: RIEL, por: [[60, 10, 116]] }, ojea, { a: 14, vuela: claro, por: [...ronda([40, 10, 114], 9, 1.2, -4), [14, 11, 118]] }, enClaro, { a: 53, vuela: palo, por: [[-12, 6.5, 114], [-14, 8, 109], [-8, 7, 106]] }, ojea, { a: 67, vuela: CEIBA, por: [...ronda([-10, 10.5, 111], 8, 0.8, 3), [-28, 14.5, 103]] }, ojea, { a: 88, vuela: C.izqLejos, por: [[-50, 22, 84]], cielo: true }],
      [{ nace: C.izqLejos, ry: 2 }, { vuela: CEIBA, por: [[-66, 25, 66]] }, ojea, { a: 21, vuela: ALMENDRO, por: [[-26, 14.5, 104], [-12, 14, 112], [-6, 12, 105]] }, ojea, { a: 37, vuela: claro, por: [...ronda([-9, 10, 110], 7.5, -0.6, 4), [-8, 6, 112]] }, enClaro, { a: 73, vuela: RIEL, por: [[12, 11, 118], ...ronda([40, 10.5, 114], 9, -1.2, 4)] }, ojea, { a: 96, vuela: C.der, cielo: true, por: [[58, 9, 116]] }],
    ],
    alto: [
      [{ nace: C.der, ry: -1.2 }, { vuela: claro, por: dePie(ronda([-29.5, 8.5, 116.5], 7, 1.2, -4)) }, enClaro, { a: 44, vuela: palo, por: dePie([[-23, 5.5, 116.4], [-18.8, 7.5, 114.5], [-20.4, 7, 110]]) }, ojea, { a: 58, vuela: CEIBA, por: [...ronda([-37, 10, 115], 8, 0.8, 3), [-49, 13, 102]] }, ojea, { a: 78, vuela: CUMBRERA, por: [[-44, 13, 101], [-38, 13.2, 106], [-29, 12, 101]] }, ojea, { a: 93, vuela: C.izqLejos, por: [[-38, 13, 101], [-54, 21, 82]], cielo: true }],
      [{ nace: C.izqLejos, ry: 2 }, { vuela: CEIBA, por: [[-66, 25, 66]] }, ojea, { a: 22, vuela: CUMBRERA, por: [[-44, 13, 101], [-38, 13.2, 106], [-29, 12, 101]] }, ojea, { a: 38, vuela: claro, por: [[-36, 11, 102], ...dePie([...ronda([-34, 9, 113], 8, -2.2, -4), [-36, 5, 117.5]])] }, enClaro, { a: 80, vuela: palo, por: dePie([[-23, 5.5, 116.4], [-18.8, 7.5, 114.5], [-20.4, 7, 110]]) }, ojea, { a: 94, vuela: C.der, cielo: true, por: [[-27, 6.5, 117.5]] }],
    ],
  }[cual];
  return [0, 1, 2].map((i) => recorrido(R.map((r) => () => pericos(r, i)), 180, alCielo(cual)));
}

// ── El camino de cada encuadre ──
// `A`: el monte junto a los magueyes. `B`: en el ancho, el de la laguna; en el alto, el otro, más abajo. `llega`: de `A` al claro, sin pisar a nadie.
// `sale`: del claro a `B`. `da`: la vuelta por detrás del tocón y la mata, de un lado a otro.
/** (851) En vertical, con su claro: lo que se corrió en ese mapa. El monte se queda donde está, fuera de la pantalla. */
const DX = CLARO_DE_PIE[0] + 28.6, DZ = CLARO_DE_PIE[1] - 116, dePie = (l) => l.map(([x, y, z]) => (z === undefined ? [x + DX, y + DZ] : [x + DX, y, z + DZ]));
const CAMINOS = {
  ancho: { A: [-18.2, 117.6], B: [25.6, 110.9], llega: [[-15.9, 115.7], [-13.7, 115.75], [-9.5, 115.1], [-4, 114.4], [1.5, 113.8], [5.4, 113.4]], sale: [[14.3, 111.6], [18.2, 112], [22.4, 111.3], [25.6, 110.9]], da: [[14, 111.4], [11.6, 110.9], [8.6, 111]] },
  alto: { A: [-18.2, 117.8], B: [-20.4, 126.3], llega: dePie([[-20.6, 117.2], [-23.2, 117], [-25.4, 118]]), sale: [...dePie([[-24.2, 118.6], [-22.2, 121.6]]), [-20.4, 126.3]], da: dePie([[-26.2, 114.2], [-28.3, 114.1], [-31.2, 114], [-32.8, 115]]) },
};
/** (542) La semana del circo, la pista ocupa el claro: los animales se quedan de este lado del prado. */
CAMINOS.circo = { A: CAMINOS.ancho.A, B: [7.4, 117.9], llega: [...CAMINOS.ancho.llega.slice(0, 3), [-5.2, 113.9]], sale: [[3.7, 111.6], [5.6, 113.4], [6.9, 115.6], [7.4, 117.9]], da: [[3.4, 111.2], [1, 110.7], [-2, 110.8]] };
const alReves = (l) => [...l].reverse(), nace = ([x, z]) => ({ nace: [x, altura(x, z), z] }), mira = (a, b) => atan2(b[0] - a[0], b[1] - a[1]);
/** El camino para irse sin volver sobre sus pasos: fuera el punto que quede casi encima o que obligue a darse la vuelta. */
const derecho = (o, l) => {
  const P = [[o.x, o.z], ...l];
  for (let i = 1; i < P.length - 1;) {
    const [a, b, c] = [P[i - 1], P[i], P[i + 1]], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], n = hypot(...u) * hypot(...v);
    if (hypot(...u) < 1 || (u[0] * v[0] + u[1] * v[1]) / n < 0.2) { P.splice(i, 1); i = 1; } else i++;
  }
  return P.slice(1);
};
/** Se va andando (o a brincos) al monte que tenga más cerca. */
const alMonte = (cual, L, paso1, op) => (o) => {
  const C = CAMINOS[cual], [m] = [C.A, C.B].sort((a, b) => hypot(a[0] - o.x, a[1] - o.z) - hypot(b[0] - o.x, b[1] - o.z)), via = m === C.A ? alReves(C.llega).filter(([x]) => x < o.x - 0.6 || cual === 'alto' && x > o.x + 0.6) : C.sale.slice(0, -1).filter(([x]) => x > o.x + 0.6);
  return guion([{ nace: [o.x, o.y, o.z], ry: o.ry }, ...(o.y > altura(o.x, o.z) + 0.25 ? [{ brinca: [[o.x + sin(o.ry) * 1.3, o.z + cos(o.ry) * 1.3]], largo: 2, aire: 0.4 }] : []), paso1(derecho(o, [...via, m]))], { giro: 5, ...op, rodea: esquiva(cual, L), ciclo: 0, falta: 0 });
};

// ── La gallina ──
function gallina(cual, L) {
  const s = sitio(L, cual), e = s.e, C = CAMINOS[cual], v = 1.05 * e, op = { zancada: 0.68 * e, giro: 2.8, ciclo: 150, falta: 6 }, anda = (...via) => ({ anda: via, v }), pica = (para, m) => ({ para, hace: 'pica', muestra: m }), rasca = (para) => ({ para, hace: 'escarba' });
  const P = s.en, frente = [P(-3.1, 1.6), P(-0.6, 1.85), P(2.3, 1.8)], borde = cual !== 'alto' ? [P(3.2, 0.2), C.sale[0]] : [C.sale[0]];
  const uno = (i, az) => {
    const [a, b, c] = i ? baraja(az, frente) : frente, medio = [anda(a), rasca(0.8), pica(1), anda(b), { ...pica(2, true), mira: 0.5 }, anda(c), rasca(0.8), pica(1)];
    const pasos = i % 2 ? [nace(C.B), anda(...alReves(C.sale).slice(1, 3)), pica(1), anda(...alReves(borde)), ...medio, anda(...alReves(C.llega).slice(0, 2)), pica(1), anda(...alReves(C.llega).slice(2), C.A)]
      : [nace(C.A), anda(...C.llega.slice(0, -2)), pica(1), anda(...C.llega.slice(-2)), ...medio, anda(...borde), pica(1), anda(...C.sale.slice(1))];
    return guion(pasos, { ...op, vaga: pasea(cual, L, (p) => ({ anda: [p], v: 0.95 * e }), { semi: 11 + i, luego: { escarba: 'pica' } }) });
  };
  return [{ modelos: [['gallina', 2]], rec: recorrido(vueltas(4, 1, uno), 150, alMonte(cual, L, (via) => ({ anda: via, v: 2.6 * e }), op)), sombra: 1.5, pose: (o) => ({ ...o, vuela: 0, zancada: 34, pica: o.hace === 'pica' ? o.k : 0, escarba: o.hace === 'escarba' ? o.k : 0 }) }];
}
// ── El conejo ── Come avanzando a brinquitos, y de vez en cuando echa una carrera.
function conejo(cual, L) {
  const s = sitio(L, cual), e = s.e, C = CAMINOS[cual], P = s.en, brinca = (...via) => ({ brinca: via, largo: 0.95 * e, alto: 0.4 * e, aire: 0.34, pausa: 0.4 }), corre = (...via) => ({ brinca: via, largo: 1.9 * e, alto: 0.42 * e, aire: 0.3, pausa: 0.05 });
  const come = (para, m) => ({ para, hace: 'come', muestra: m }), oye = (para) => ({ para, hace: 'alerta' }), frente = [P(2.3, 1.6), P(-1.2, 1.8), P(-3.2, 1.3)];
  const uno = (i, az) => {
    const [a, b, c] = i ? baraja(az, frente) : frente;
    return guion([nace(C.B), (i % 2 ? corre : brinca)(...alReves(C.sale).slice(1)), oye(1), brinca(a), { ...come(2, true), mira: -0.35 }, oye(0.8), brinca(b), come(1.5), brinca(c), come(1.4), oye(0.8), ...(i % 2 ? [corre(...alReves(C.llega), C.A)] : [corre(P(-3.2, 1.2), P(-2.9, -1.1), ...alReves(C.da), ...C.sale)])],
      { ciclo: 120, falta: 6, giro: 5, vaga: pasea(cual, L, (p) => brinca(p), { semi: 21 + i, luego: { alerta: 'come' }, radio: [2.6, 8] }) });
  };
  return [{ modelos: [['conejo', 2.1]], rec: recorrido(vueltas(4, 2, uno), 120, alMonte(cual, L, (via) => corre(...via), {})), sombra: 1.4, pose: (o) => ({ salto: o.salto, come: o.hace === 'come' ? o.k : 0, alerta: o.hace === 'alerta' ? o.k : 0, agacha: o.v > 4 ? o.k : 0 }) }];
}
// ── La ardilla ── Busca por el prado, y cuando da con una bellota se la lleva al tocón.
function ardilla(cual, L) {
  const s = sitio(L, cual), e = s.e, C = CAMINOS[cual], P = s.en, corre = (lleva, ...via) => ({ brinca: via, largo: 0.85 * e, alto: 0.2 * e, aire: 0.24, pausa: 0.16, da: { corre: 1, lleva } }), T = s.tocon(0, 0.1);
  const sube = { brinca: [T], largo: 3, alto: 0.55 * e, aire: 0.42, da: { corre: 1, lleva: 1 } }, baja = ([x, z]) => ({ brinca: [P(x, z)], largo: 3, alto: 0.4 * e, aire: 0.42, da: { corre: 1, lleva: 0 } });
  const roe = (para, m) => ({ para, hace: 'roe', muestra: m, mira: 0.35, da: { lleva: 1 } }), busca = (para) => ({ para, hace: 'busca' });
  const uno = (i, az) => {
    const [a, b, c] = i ? baraja(az, [[-0.7, 1.7], [-2.9, 0.9], [-1.6, 1.8]]) : [[-0.7, 1.7], [-2.9, 0.9]], alTocon = (m) => [corre(1, P(-0.6, 1.6)), sube, roe(2, m)];
    return guion([nace(C.B), corre(0, ...alReves(C.sale).slice(1, 3)), busca(0.7), corre(0, C.sale[0], ...(cual !== 'alto' ? [P(3.4, 1.2)] : []), P(2, 1.9)), busca(1), ...alTocon(true), baja(a), busca(1), ...(i === 1 ? [corre(0, P(1.2, 2.2)), busca(1)] : []), ...alTocon(), baja(b), busca(1), ...(i === 2 ? [corre(0, P(...c)), busca(1)] : []),
      ...(i % 2 ? [corre(1, ...alReves(C.llega), C.A)] : [corre(1, P(-3, -1), ...alReves(C.da), ...C.sale)])], { ciclo: 120, falta: 6, giro: 6, tope: 6, vaga: pasea(cual, L, (p) => corre(0, p), { cada: 6, semi: (cual === 'alto' ? 86 : 61) + i, radio: cual === 'alto' ? [2.2, 7] : [2.8, 8], quieto: cual === 'alto' ? 0.33 : 0.37, corto: cual === 'alto' ? 1.9 : 2.4 }) });
  };
  return [{ modelos: [['ardilla', 1.75]], rec: recorrido(vueltas(3, 3, uno), 120, alMonte(cual, L, (via) => corre(1, ...via), {})), sombra: 1.15, pose: (o) => ({ corre: o.corre ? Math.max(o.k, o.salto ? 0.6 : 0) : 0, salto: o.salto, come: o.hace === 'roe' ? o.k : 0, busca: o.hace === 'busca' ? o.k : 0, lleva: o.hace === 'busca' ? 0 : o.lleva }) }];
}
// ── La rana ── En el ancho sale del agua; en el alto, del monte.
function rana(cual, L) {
  const s = sitio(L, cual), e = s.e, C = CAMINOS[cual], P = s.en, salta = (...via) => ({ brinca: via, largo: 1.45 * e, alto: 0.62 * e, aire: 0.42, pausa: 0.5 }), canta = (para, m, mira1 = 0.12) => ({ para, hace: 'canta', muestra: m, mira: mira1 }), roca = s.piedra(0, -0.05);
  const AGUA = [[31.4, -1.75, 98.6], [31.5, 0.3, 102.4]], ORILLA = [[30.6, 104], [28.3, 105.7], [28, 107.4], [29.3, 109.6], [28.9, 111.5], [27, 112.9], [24.6, 112.8], [21.4, 111.9], [16.6, 112.3]];
  const viene = cual === 'ancho' ? [{ nace: AGUA[0], ry: 0 }, { brinca: [AGUA[1]], largo: 5, alto: 0.7, aire: 0.75 }, { para: 0.3 }, salta(...ORILLA.slice(0, 5)), { para: 0.4 }, salta(...ORILLA.slice(5))] : [nace(C.A), salta(...C.llega)];
  const va = cual === 'ancho' ? [salta(...alReves(ORILLA)), { para: 0.3 }, salta(AGUA[1].filter((_, i) => i !== 1)), { brinca: [AGUA[0]], largo: 5, alto: 0.9, aire: 0.85 }] : [salta(...C.sale)];
  const frente = [P(cual !== 'alto' ? 2.9 : -2.9, 1.4), P(1.5, 1.9), P(-1.6, 1.9)], alaRoca = (para, m, mira1) => [salta(P(1.5, 1.9)), { brinca: [roca], largo: 3, alto: 0.7 * e, aire: 0.45 }, canta(para, m, mira1)];
  const uno = (i, az) => {
    const [a, b] = i ? baraja(az, frente) : frente, medio = [salta(a), canta(1.4, false, -0.2), ...(i === 1 ? [salta(b), canta(1.2)] : [])], roca1 = alaRoca(2.4, true), roca2 = alaRoca(2, false, 0.4);
    return guion([...viene, ...(i === 2 ? [...medio, ...roca1, salta(b), canta(1)] : [...roca1, ...medio, ...(i ? [] : roca2)]), ...va], { ciclo: 150, falta: 6, tope: 8, vaga: pasea(cual, L, (p) => salta(p), { cuerpo: 0.35, radio: [3.4, 8], quieto: 0.35, corto: 2.1, semi: 51 + i }) });
  };
  // Quien se la encuentra lejos del agua la ve irse al monte.
  return [{ modelos: [['rana', 1.75]], rec: recorrido(vueltas(3, 4, uno), 150, alMonte(cual, L, (via) => ({ ...salta(...via), pausa: 0.12, largo: 1.9 * e }), {})), sombra: 1.2, pose: (o) => ({ salto: o.salto, calla: o.hace === 'canta' ? 1 - o.k : 1 }) }];
}
// ── El cusuco ──
function cusuco(cual, L) {
  const s = sitio(L, cual), e = s.e, C = CAMINOS[cual], P = s.en, op = { zancada: 0.87 * e, giro: 2.6, ciclo: 150, falta: 6 }, trota = (...via) => ({ anda: via, v: 1.55 * e }), huele = (...via) => ({ anda: via, v: 0.8 * e, da: { huele: 1 } }), escarba = (para, m) => ({ para, hace: 'escarba', muestra: m }), frente = [P(-3, 1.5), P(-0.6, 2.1), P(2.8, 1.8)];
  const uno = (i, az) => {
    const [a, b, c] = i ? baraja(az, frente) : frente, medio = [huele(a), escarba(1), trota(b), { ...escarba(2.2, true), mira: 0.9 }, huele(c), escarba(1)];
    const pasos = i % 2 ? [nace(C.B), trota(...alReves(C.sale).slice(1)), escarba(1), ...medio, trota(...alReves(C.llega).slice(0, 2)), huele(alReves(C.llega)[2]), escarba(1), trota(...alReves(C.llega).slice(3), C.A)]
      : [nace(C.A), trota(...C.llega), escarba(1), ...medio, ...(i ? [] : [huele(P(3.4, -0.2)), trota(...C.da, P(-3, -0.9)), escarba(1.2), huele(P(-2.9, 1.3)), trota(P(-0.6, 2.2), P(3.2, 1.4))]), trota(...C.sale)];
    return guion(pasos, { ...op, vaga: pasea(cual, L, (p) => huele(p), { cuerpo: 0.7, radio: cual === 'alto' ? [1.4, 5] : [1.8, 6], semi: 51 + i }) });
  };
  return [{ modelos: [['cusuco', 2.9]], rec: recorrido(vueltas(4, 5, uno), 150, alMonte(cual, L, (via) => ({ anda: via, v: 2.4 * e }), op)), sombra: 2.1, pose: (o) => ({ anda: o.anda, zanco: o.zanco, zancada: 30, escarba: o.hace === 'escarba' ? o.k : 0, huele: o.huele ? o.k : 0 }) }];
}
// ── El perro y el gato, de visita ── Vienen de la plaza (mascotas.js los trae hasta el monte), y por eso tardan en asomar.
const sentado = (o) => (o.hace === 'sienta' ? o.k : 0);
const deVisita = (k, alto, paso1, fase) => ({ modelos: [[k, alto, fase], [`${k}Anda`, alto, fase]], elige: (o) => (sentado(o) > 0.985 ? 0 : 1), sombra: k === 'perro' ? 1.75 : 1.35, pose: (o) => ({ anda: o.salto ? 0.9 * sin(Math.PI * o.salto) : o.anda, zanco: o.salto ? 0.25 : o.zanco, sienta: sentado(o), huele: o.hace === 'huele' ? o.k : 0 }) });
const LEJOS = { fijo: 15, oculto: true };
function perro(cual, L) {
  const s = sitio(L, cual), e = s.e, C = CAMINOS[cual], P = s.en, op = { zancada: 1.45 * e, giro: 3.4, ciclo: 150, falta: 6 }, trota = (...via) => ({ anda: via, v: 2.7 * e }), anda = (...via) => ({ anda: via, v: 1.4 * e }), huele = (para, m) => ({ para, hace: 'huele', mira: m }), sienta = (para, mira1, m) => ({ para, hace: 'sienta', mira: mira1, muestra: m });
  const uno = (i, az) => {
    const [a, b, c] = i ? baraja(az, [P(-2.9, 1.4), P(-0.7, 2), P(2.8, 1.7)]) : [P(-2.9, 1.4), P(-0.7, 2), P(2.8, 1.7)];
    return guion([nace(C.A), LEJOS, trota(...C.llega), anda(a), huele(1), anda(b), sienta(2, 0.16, true), anda(c), huele(1), ...(i === 1 ? [] : [trota(cual === 'alto' ? P(2.9, 1.7) : P(3.4, -0.4), ...C.da, P(-3, -0.6)), anda(P(-2.6, 1.6)), sienta(1.4, 0.4)]), trota(...alReves(C.llega), C.A)],
      { ...op, vaga: pasea(cual, L, (p) => (hypot(p[0] - L[0], p[1] - L[1]) > 4.5 ? trota(p) : anda(p)), { cuerpo: 0.6, radio: cual === 'alto' ? [1.4, 5.5] : [2, 8], semi: 61 + i, luego: { sienta: 'huele' } }) });
  };
  return [{ ...deVisita('perro', 2.4), rec: recorrido(vueltas(3, 6, uno), 150, alMonte(cual, L, (via) => ({ anda: via, v: 3.2 * e }), op)) }];
}
function gato(cual, L) {
  const s = sitio(L, cual), e = s.e, C = CAMINOS[cual], P = s.en, op = { zancada: 1.17 * e, giro: 3.2, ciclo: 180, falta: 6, tope: 9 }, anda = (...via) => ({ anda: via, v: 1.25 * e }), sienta = (para, mira1, m) => ({ para, hace: 'sienta', mira: mira1, muestra: m }), T = s.tocon();
  const salta = (a) => ({ brinca: [a], largo: 4, alto: 0.5 * e, aire: 0.5 }), alTocon = (para, mira1, m) => [anda(P(-1.2, 1.6)), { fijo: 0.6, mira: Math.PI }, salta(T), sienta(para, mira1, m)];
  const uno = (i, az) => {
    const [a, b] = i ? baraja(az, [P(1.4, 2.1), P(2.9, 1.4), P(-3, 1.5)]) : [P(1.4, 2.1), P(2.9, 1.4)];
    return guion([nace(C.A), LEJOS, anda(...C.llega.slice(0, -1)), sienta(0.7), anda(C.llega.at(-1), ...(cual !== 'alto' ? [P(-2.6, 1.6)] : [P(0.9, 2)])), ...(i === 1 ? [sienta(1, 0.3), anda(a), sienta(1, -0.2)] : []), ...alTocon(3, 0.2, true), salta(P(-0.6, 1.7)), anda(a, b), sienta(1.4, -0.3), ...(i ? [] : [...alTocon(2.4, -0.2), salta(P(-0.4, 1.8))]), anda(...alReves(C.llega), C.A)],
      { ...op, vaga: pasea(cual, L, (p) => anda(p), { radio: [2, 7], semi: 71 + i }) });
  };
  return [{ ...deVisita('gato', 1.95), rec: recorrido(vueltas(3, 7, uno), 180, alMonte(cual, L, (via) => ({ anda: via, v: 2.4 * e }), op)) }];
}
// ── La venada y su cría ──
/** Por dónde bajan hasta delante del claro, desde su centro y en sus medidas: en el ancho salen de detrás de la escuela, entre ella y el mural, a unas horas en que no hay nadie; en el alto, por el prado. Se vuelven por lo mismo. */
const BAJADA = {
  ancho: [[3.2, -42], [5.6, -41.4], [8.1, -40.8], [9.6, -39.2], [9.9, -36.6], [9.7, -33.4], [9.6, -30.2], [7.9, -27.6], [4.6, -24.8], [1.6, -21.6], [-1.6, -17.6], [-2.3, -14.3], [-5, -11.6], [-3.7, -7.1], [-2.9, -4.6], [-2.75, -2.6], [-2.95, -0.9], [-3.3, 1], [-2.6, 2.6]],
  // Junto al palo nuevo, el último paso debe dejarle también a la cría
  // medio cuerpo libre al volver por el lado de la piedra.
  alto: PRADO_DE_PIE?.bajada ?? [[24.2, -5.8], [16.6, -4.8], [11.2, -3.9], [5.6, -1.2], [4, 0.2], [2.6, 1.6], [0.7, 2.17]],
};
// Con el claro corrido por el circo, la misma ladera y otro final.
BAJADA.circo = [...BAJADA.ancho.slice(0, 13).map(([x, z]) => [x + 10.6, z + 0.2]), [4.2, -7.4], [3.4, -5.2], [3.6, -2.4], [3.5, 0], [2.8, 2.2]];
/** Lo más cerca que quedan los dos si echan a andar a la vez, ella de `a` a `b` y la cría de `c` a `d`: tarde quien tarde en volverse, y vaya la cría andando o a brincos. */
const juntos = ([a, b], [c, d], lento) => {
  const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = hypot(d[0] - c[0], d[1] - c[1]) || 1, en = (t, tarda, v, largo) => Math.min(1, Math.max(0, ((t - tarda) * v) / largo));
  let m = Infinity;
  for (const [t0, t1, v] of [[0, 0, 2.5], [0, 1, lento ? 1.1 : 1.7], [1.8, 0, 2.5], [1.6, 0.6, lento ? 1.1 : 1.7]]) for (let t = 0; t <= l + 1.8; t += 0.25) { const u = en(t, t0, lento ? 0.8 : 1.1, l), w = en(t, t1, v, n); m = Math.min(m, hypot(a[0] + (b[0] - a[0]) * u - c[0] - (d[0] - c[0]) * w, a[1] + (b[1] - a[1]) * u - c[1] - (d[1] - c[1]) * w)); }
  return m;
};
/** De cada encuadre, tres semillas probadas: con ellas el paseo sale sin apenas volver atrás (armarlo tarda unos milisegundos) y los dos se mueven bastante. */
const SEMILLAS = { ancho: [233, 677, 193], circo: [255, 3, 128], alto: PRADO_DE_PIE?.semillas ?? [319, 15, 73] };
/**
 * Bajan del bosque, van de bocado en bocado por el prado y vuelven a subir. A cada bocado (`hasta`) echan a andar los dos a la vez, y sus caminos
 * se eligen para que nunca se crucen: la cría va brincando a otro punto de por ahí cerca, donde su madre no la tape.
 */
function venado(cual, L) {
  const s = sitio(L, cual), e = s.e, P = s.en, via = BAJADA[cual].map((q) => P(...q)), sube = alReves(via), [LLEGAN, BOCADO, N] = cual === 'alto' ? [14, 5.6, 36] : [28, 7.6, 22];
  // Los pasos de ella y lo lejos que va la cría: en vertical hay menos césped y son más cortos (697).
  const [r0, r1, vuelta, aire, c0, c1] = cual === 'alto' ? [1.5, 3.2, 1, 0.9, 2.45, 4.3] : [1.9, 5, 4, 1.4, 2.7, 5];
  const camina = (...v) => ({ anda: v, v: 2.15 * e }), pasta = (para, m) => ({ para, hace: 'pasta', ramo: 1.1, muestra: m }), otea = (para) => ({ para, hace: 'otea' }), op = { ciclo: 240, falta: 6 };
  const suyo = cual === 'alto' && ((x, z) => cesped(x, z, 2)), E = estorbos(cual, L), [mx, mz] = cual === 'alto' ? [-0.53, 0.85] : [0, 1];
  const ella = pasea(cual, L, null, { cuerpo: 0.6, grande: true, ...(suyo && { dentro: suyo }) }), ellaCria = pasea(cual, L, null, { cuerpo: 0.5, grande: cual === 'alto', ...(suyo && { dentro: suyo }) }), planes = [];
  const cae = (p) => E.some(([x, z, r]) => hypot(p[0] - x, p[1] - z) < r + 0.3 * e);
  /** Los sitios de los dos, bocado a bocado. Si de uno no se puede seguir, se vuelve atrás y se prueba otro. */
  const plan = (i) => (planes[i] ??= (() => {
    const az = semilla(SEMILLAS[cual][i]), M = [via.at(-1)], K = [[via.at(-3), via.at(-3)]], de = (p, a, b) => { const g = az() * 2 * Math.PI, r = (a + (b - a) * az()) * e; return [p[0] + sin(g) * r, p[1] + cos(g) * r]; };
    for (let vez = 0; M.length <= N && vez < 2000; vez++) {
      const m0 = M.at(-1), k0 = K.at(-1)[1], queda = N - M.length;
      let k = null;
      for (let j = 0; j < 120 && !k; j++) {
        // Ella, con sitio para bajar la cabeza por donde va; la penúltima vez, desde donde pueda volver.
        const m = queda ? de(m0, r0, r1) : via.at(-1), l = hypot(m[0] - m0[0], m[1] - m0[1]) || 1, hocico = [m[0] + ((m[0] - m0[0]) / l) * 1.9 * e, m[1] + ((m[1] - m0[1]) / l) * 1.9 * e];
        if (queda && (hypot(m[0] - via.at(-1)[0], m[1] - via.at(-1)[1]) > (queda * 3.4 + 1.6) * e || cae(hocico) || !ella.libre(m0, m) || (queda === 1 && !ella.libre(via.at(-1), m)) || M.slice(-vuelta).some((q) => hypot(q[0] - m[0], q[1] - m[1]) < aire * e))) continue;
        for (let q = 0; q < 12 && !k; q++) {
          const p = de(m, c0, c1), mal = (p) => { const dx = m[0] - p[0], dz = m[1] - p[1]; return hypot(hocico[0] - p[0], hocico[1] - p[1]) < 1.6 * e || hypot(dx, dz) < 2.4 * e || (dx * mx + dz * mz > 0 && Math.abs(dx * mz - dz * mx) < 1.4 * e) || (!queda && (!ellaCria.libre(p, sube[0]) || [sube[1], sube[2]].some((q) => hypot(q[0] - p[0], q[1] - p[1]) < 2.2 * e))); };
          if (mal(p) || hypot(p[0] - k0[0], p[1] - k0[1]) < 1.4 * e || !ellaCria.libre(k0, p) || juntos([m0, m], [k0, p], cual === 'alto') < 2.3 * e) continue;
          // Y unos pasitos más mientras su madre come.
          k = [p, Array.from({ length: 14 }, () => de(p, 1, 2)).find((q2) => !mal(q2) && ellaCria.libre(p, q2)) ?? p]; M.push(m); K.push(k);
        }
      }
      if (!k) { const n = Math.min(M.length - 1, 1 + Math.floor(az() * 3)); M.length -= n; K.length -= n; }
    }
    return { M, K };
  })());
  const T1 = (n) => LLEGAN + 4 + BOCADO * n;
  const madre = (i) => { const { M } = plan(i); return guion([nace(via[0]), camina(...via.slice(1)), ...M.flatMap((p, n) => [...(n ? [{ anda: [p], v: (cual === 'alto' ? 0.68 : 1.2) * e }] : []), otea(0.7), pasta(3, n === 2), { hasta: T1(n) }]), camina(...sube.slice(1)), { para: 1 }], { ...op, zancada: 2.7 * e, giro: 2.2, acelera: 2.2 }); };
  const cria = (i) => {
    const { K } = plan(i), brinca = (p) => ({ brinca: [p], largo: 1.45 * e, alto: 0.6 * e, aire: 0.56, pausa: 0.05 });
    return guion([nace(via[0]), { fijo: 2.7, oculto: true }, camina(...via.slice(1, -2)), ...K.flatMap(([p, q], n) => [...(n ? [n % 3 > (cual === 'alto' ? 1 : 0) ? brinca(p) : { anda: [p], v: (cual === 'alto' ? 0.9 : 1.9) * e }] : []), n % 2 ? pasta(2) : otea(1), ...(q !== p ? [{ anda: [q], v: 0.9 * e }] : []), pasta(2, n === 2), { hasta: T1(n) }]), { fijo: 3.4 }, camina(...sube.slice(0, -1)), { para: 1 }], { ...op, zancada: 1.75 * e, giro: 4.4, acelera: 4.5 });
  };
  /** Si hay que irse ya, los dos por el camino de vuelta. Uno sale primero y el otro espera lo justo para no alcanzarlo ni cruzársele: se prueba quién y cuánto. */
  const vuelve = (o, zancada, espera) => {
    const d = (q) => hypot(q[0] - o.x, q[1] - o.z), n = sube.reduce((m, q, i) => (d(q) < d(sube[m]) ? i : m), 0);
    return guion([{ nace: [o.x, o.y, o.z], ry: o.ry }, ...(o.salto ? [{ brinca: [[o.x + sin(o.ry) * 0.3 * e, o.z + cos(o.ry) * 0.3 * e]], largo: 2, alto: 0.1, aire: 0.3 }] : []), ...(espera ? [{ fijo: espera }] : []), { anda: derecho(o, sube.slice(n)), v: 3 * e }], { ciclo: 0, falta: 0, zancada, giro: 5, rodea: esquiva(cual, L, 0.8) });
  };
  let huida = {};
  const huye = (j) => (o, u, i) => {
    const los = dos.map((q) => q.rec.guion(i).en(u, {}));
    if (los.some((q) => q.fuera)) return vuelve(o, dos[j].zancada, 0);
    if (huida.u !== u || huida.i !== i) {
      let mejor = -1;
      for (const [a, b] of [[0, 0], [0, 1.2], [1.2, 0], [0, 2], [2, 0], [0, 3], [3, 0], [0, 4.5], [4.5, 0], [0, 7], [7, 0]]) {
        const G = los.map((q, n) => vuelve(q, dos[n].zancada, [a, b][n])), p = {}, q = {};
        let cerca = 3 * e;
        for (let t = 0; t < 30; t += 0.15) { G[0].en(t, p); G[1].en(t, q); if (p.fuera || q.fuera) break; cerca = Math.min(cerca, hypot(p.x - q.x, p.z - q.z)); }
        const vale = Math.min(cerca / e, 2.4) - 0.04 * (a + b);
        if (vale > mejor) { mejor = vale; huida = { u, i, G }; }
      }
    }
    return huida.G[j];
  };
  const pose = (o) => ({ ...o, brinca: o.salto, pasta: o.hace === 'pasta' ? o.k : 0, otea: 0 });
  const dos = [['venada', 4.1, 0.7, madre, 2.7, 2.7], ['cria', 2.55, 2.1, cria, 1.7, 1.75]].map(([k, mide, fase, haz, sombra, z], j) => {
    const rec = recorrido([0, 1, 2].map((i) => () => haz(i)), 240, huye(j));
    // Para una foto, los dos en el mismo segundo.
    return { zancada: z * e, modelos: [[k, mide, fase]], sombra, pose, rec: { ...rec, luce: (t, o, foto) => rec.guion(0).en(foto?.venada ?? T1(2) - 3.4 + (((t % 6) + 6) % 6) * 0.3, o) } };
  });
  return dos;
}
// ── El torogoz y el tecolote, en el palo seco ──
function torogoz(cual, L) {
  const C = CIELO[cual], s = sitio(L, cual), R = [0, 1, 2].map(s.rama), mece = (para, mira1, m) => ({ para, mira: mira1, brinca: true, rama: 1, muestra: m }), [fx, fz] = s.en(...{ ancho: [-1.7, 2.6], circo: [3.4, 1.6], alto: [-0.4, 2.4] }[cual]);
  /** Sale tras un bichito, del otro lado del claro, lo coge en el aire a un metro del suelo y vuelve a su rama por el otro lado: una lazada. */
  const caza = (i) => {
    const [x, y, z] = R[i], l = hypot(fx - x, fz - z), a = [(fx - x) / l, (fz - z) / l], n = [-a[1], a[0]], en = (u, w, h) => [x + a[0] * l * u + n[0] * w, h, z + a[1] * l * u + n[1] * w];
    return { vuela: R[i], ry: atan2(-a[0] + 0.5 * n[0], -a[1] + 0.5 * n[1]), por: [en(0.62, 1.1, mezcla2(y, s.y, 0.5)), en(1.05, 0, s.y + 1.2), en(0.6, -1.5, s.y + 2.4)], v: 6 };
  };
  const via = cual !== 'alto' ? [[-2, 13, 104]] : [[-40, 11, 108]], otro = cual !== 'alto' ? RIEL[0] : CEIBA[0], op = { ciclo: 120, falta: 5, giro: 5, tope: 9 };
  const sale = { ancho: [[16, 9, 108], [44, 22, 90]], circo: [[6, 9, 109], [22, 19, 97]], alto: [[-12, 9, 108], [14, 22, 90]] }[cual], va = { ancho: [[20, 7, 111], [34, 6, 108]], circo: [[10, 9.5, 115], [33, 8.5, 111]] }[cual], viene = { ancho: [[34, 7, 109], [18, 7, 110]], circo: [[33, 9.5, 112], [12, 9.5, 116]] }[cual];
  /** De rama en rama por fuera, para que se le vea la cola: sale hacia el prado, da la vuelta y se posa en la otra. */
  const ronda1 = (i, lado) => { const [x, y, z] = R[i]; return { vuela: R[i], por: [[x + 5 * lado, y + 1.6, z + 3], [x + 8.5 * lado, y + 2.4, z + 0.5], [x + 5.5 * lado, y + 1.6, z - 2.6]], v: 6.5 }; };
  const uno = () => guion([{ nace: C.izqLejos, ry: 2, v: 10 }, { vuela: ALMENDRO[0], por: cual !== 'alto' ? [[-60, 22, 80], [-32, 15, 97]] : [[-60, 22, 80], [-34, 15, 98]] }, mece(1, 0.3), { vuela: R[1] }, mece(1, 0.2, true), caza(1), mece(0.8, 0.6), ronda1(2, cual === 'alto' ? -0.6 : 1), mece(1, -0.2), caza(2), mece(0.9, 0.1), ronda1(0, cual === 'alto' ? -0.6 : -1), mece(1, 0.5), caza(0), mece(0.9, 0.4), { vuela: C.derLejos, cielo: true, por: sale }], op);
  const dos = () => guion([{ nace: C.der, ry: -1.4, v: 10 }, { vuela: R[2], por: cual !== 'alto' ? [[44, 11, 117], [13, 9, 116]] : [[-14, 9, 117]] }, mece(1, 0.4), caza(2), mece(0.8, -0.3), { vuela: otro, por: va }, mece(1, 0.2), { vuela: R[1], por: viene }, mece(0.9, 0.1), caza(1), mece(1, 0.3), ...(cual === 'alto' ? [ronda1(2, cual === 'alto' ? -0.6 : 1), mece(0.9, 0.2), caza(2), mece(0.8, -0.1), caza(2), mece(0.8, 0.3)] : []), ronda1(0, cual === 'alto' ? -0.6 : -1), mece(0.9, 0.5), caza(0), mece(0.8, -0.2), { vuela: C.izqLejos, cielo: true, por: [...via, [-50, 24, 84]] }], op);
  return [{ modelos: [['torogoz', 2.6]], rec: recorrido([uno, dos], 120, alCielo(cual)), sombra: 1, pose: (o) => ({ ...o, suelta: 1 }) }];
}
const mezcla2 = (a, b, k) => a + (b - a) * k;
function buho(cual, L) {
  const C = CIELO[cual], s = sitio(L, cual), palo = s.rama(1), quieto = (para, mira1, m) => ({ para, mira: mira1, rama: 1, brinca: true, muestra: m }), T = s.tocon(), v = 6.5;
  const bosque = { ancho: [[18, 9.5, 104], [30, 17, 88]], circo: [[5, 11, 106], [16, 20, 94]], alto: [[-12, 9, 108], [12, 20, 88]] }[cual];
  const uno = () => guion([{ nace: C.derLejos, ry: -1.5, v }, { vuela: palo, v, por: alReves(bosque) }, quieto(3, 0.2), { vuela: T, v: 4.2, por: { ancho: [[4.4, 3.8, 114.4], [6.8, 2.6, 115.2]], circo: [[-6.2, 3.8, 114.2], [-3.8, 2.6, 115]], alto: dePie([[-23.6, 5, 116.2], [-26.4, 3.4, 118.6]]) }[cual] }, quieto(3.4, 0.1, true), { vuela: palo, v: 4.4 }, quieto(2.4, 0.3), { vuela: C.derLejos, v: 7.5, cielo: true, por: bosque }], { ciclo: 180, falta: 6, giro: 3 });
  return [{ modelos: [['buho', 1.75]], rec: recorrido([uno], 180, alCielo(cual)), sombra: 1.1, pose: (o) => o }];
}
// ── De flor en flor ──
/** Las flores del claro y las de las otras matas, en el valle: [x, y, z, hacia dónde se abre, su tamaño, por dónde se entra]. */
function flores(cual, L) {
  const s = sitio(L, cual), claro = [[0, 0, 1.62], [0.62, 0.2, 1.24], [-0.42, 0.34, 1.02], [0.3, -0.42, 1.36]].map(([x, z, h]) => { const [a, b] = s.en(FLOR[0] + x, FLOR[1] + z); return [a, s.y + h * s.e, b]; });
  const con = (l, k, [cx, cz]) => l.map((f, i) => [...f, FLORES[i][4], k, i ? atan2(cx - f[0], cz - f[2]) : null]);
  return [con(claro, s.e, s.en(...FLOR)), ...PRADO[cual].matas.map(([x, z, k, g]) => con([0, 1, 2, 3].map((i) => florDe([x, z, k, g], i)), k, [x, z]))];
}
/** El punto del aire desde el que se llega a una flor: `lejos` metros antes y `baja` por debajo. */
const frente = ([x, y, z], ry, lejos, baja) => [x - sin(ry) * lejos, y - baja, z - cos(ry) * lejos];
/** Lo hondo de la flor, donde está la miel. */
const nectar = ([x, y, z, g, k]) => [x + sin(g) * 0.12 * k, y + 0.19 * k, z + cos(g) * 0.12 * k];
function colibri(cual, L) {
  const C = CIELO[cual], F = flores(cual, L), e = L[2], bebe = (f, lado, para, m) => { const n = nectar(f), ry = f[5] ?? lado, a = frente(n, ry, 1.5 * e, 0.72 * e), b = frente(n, ry, 0.71 * e, 0.81 * e); return [{ vuela: a, ry, v: 12, arranca: 16, frenada: 13 }, { para: 0.25, mira: ry }, { desliza: b, dura: 0.5 }, { para, hace: 'bebe', muestra: m }, { desliza: a, dura: 0.45 }]; };
  const op = { flota: true, giro: 7, ciclo: 90, falta: 5 }, [a, b, c, d] = F, bosque = cual === 'circo' ? C.der : C.derLejos;
  const uno = () => guion([{ nace: bosque, ry: -1.6, v: 13 }, ...bebe(d[1], -1.3, 1), ...bebe(d[3], -0.9, 0.8), ...bebe(a[0], 1.5, 1.8, true), ...bebe(a[3], 1.1, 1.2), ...bebe(b[0], -1.2, 1.4), ...bebe(b[3], 1.3, 1), ...bebe(a[1], -1.4, 1.2), ...bebe(c[2], 1.2, 0.8), ...bebe(c[0], 1.4, 1.4), { vuela: bosque, v: 13, arranca: 12, cielo: true }], op);
  const dos = () => guion([{ nace: C.izq, ry: 1.6, v: 9 }, ...bebe(b[0], 1.4, 1.4), ...bebe(b[1], -1.3, 1), ...bebe(a[0], 1.4, 1.8), ...bebe(a[2], 0.9, 0.8), ...bebe(c[3], 1.2, 1.2), ...bebe(c[0], -1.4, 1.2), ...bebe(d[0], 1.5, 1.2), ...bebe(b[3], 1.2, 0.8), ...bebe(a[1], -1.2, 1), { vuela: bosque, v: 13, arranca: 12, cielo: true }], op);
  return [{ modelos: [['colibri', 1.5]], rec: recorrido([uno, dos], 90, alCielo(cual)), sombra: 0.6, pose: (o) => ({ avanza: Math.min(1, o.v / 6), bebe: o.hace === 'bebe' ? o.k : 0 }) }];
}
/** De una flor a otra por el aire, con sus rodeos: `ancho`, cuánto se aparta de la línea recta. */
const rodeos = (a, b, ancho, sube, n) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / (n + 1), l = hypot(b[0] - a[0], b[2] - a[2]) || 1, w = ancho * (i % 2 ? -1 : 1) * Math.min(1, l / 5); return [mezcla2(a[0], b[0], u) - ((b[2] - a[2]) / l) * w, mezcla2(a[1], b[1], u) + sube * (i % 2 ? 0.45 : 1), mezcla2(a[2], b[2], u) + ((b[0] - a[0]) / l) * w]; });
function bichito(cual, L, { alto, ciclo, orden, llega, para, v, ancho, sube, hace, baja, lejos, n, casa }) {
  const F = flores(cual, L), C = CAMINOS[cual], e = L[2], monte = (m) => [m[0], altura(...m) + 1.1, m[1]];
  const pasos = (l) => {
    let de = monte(C[casa[0]]);
    const P = [{ nace: de }];
    l.forEach(([m, i, ry], j) => { const f = m === 'roca' ? sitio(L, cual).piedra(0.1, 0) : F[m][i], a = frente(f, ry, lejos * e, m === 'roca' ? -0.02 : baja * e); P.push({ vuela: a, ry, v, por: rodeos(de, a, ancho, sube, hypot(a[0] - de[0], a[2] - de[2]) > 3 ? n : 2), arranca: 5, frenada: 4 }, { para: para * (j === 1 ? 1.5 : 1), hace: m === 'roca' ? 'posa' : hace, muestra: j === 1, mira: ry }); de = a; });
    const fin = monte(C[casa[1]]);
    P.push({ vuela: fin, v, por: rodeos(de, fin, ancho, sube, n + 1), frenada: 6 });
    return guion(P, { flota: true, giro: 5, ciclo, falta: 5 });
  };
  const huye = (o) => { const m = monte(hypot(C.A[0] - o.x, C.A[1] - o.z) < hypot(C.B[0] - o.x, C.B[1] - o.z) ? C.A : C.B), a = [o.x, o.y, o.z]; return guion([{ nace: a, ry: o.ry }, { vuela: m, v: 2.2 * v, por: rodeos(a, m, ancho, sube, n) }], { flota: true, giro: 6, ciclo: 0, falta: 0 }); };
  return { rec: recorrido(orden.map((l) => () => pasos(l)), ciclo, huye), alto, llega };
}
function abeja(cual, L) {
  const q = bichito(cual, L, { ciclo: 75, casa: cual === 'alto' ? ['A', 'A'] : ['B', 'B'], v: 2.7, ancho: 1.3, sube: 0.9, n: 4, hace: 'liba', baja: 0.42, lejos: 0.28, para: 1, orden: [[[3, 0, -1.2], [0, 0, 0.6], [1, 3, 0.3], [0, 1, -0.5], [1, 0, -0.6], [2, 2, 0.2], [0, 3, 0.4], [2, 0, 0.5]], [[2, 3, -0.8], [0, 2, 0.3], [1, 1, 0.4], [0, 0, -0.5], [2, 1, 0.4], [3, 3, 0.6], [0, 3, -0.3], [3, 1, -0.4]]] });
  return [{ modelos: [['abeja', 1.05]], rec: q.rec, sombra: 0.5, pose: (o) => ({ suelta: 1, liba: o.hace === 'liba' ? o.k : 0 }) }];
}
function mariposa(cual, L) {
  const q = bichito(cual, L, { ciclo: 100, casa: cual === 'alto' ? ['A', 'A'] : ['A', 'B'], v: 1.9, ancho: 1.1, sube: 0.9, n: 5, hace: 'posa', baja: 0.1, lejos: 0.05, para: 1, orden: [[[1, 0, 0.5], [0, 0, 0.1], ['roca', 0, 0.3], [3, 0, -0.3], [2, 0, 0.4]], [[1, 3, -0.4], ['roca', 0, -0.2], [0, 3, 0.4], [2, 1, 0.2], [3, 1, 0.3]]] });
  return [{ modelos: [['mariposa', 1.3]], rec: q.rec, sombra: 0.55, pose: (o) => ({ suelta: 1, posada: o.hace === 'posa' ? o.k : 0 }) }];
}

// ── Los que marcan la hora en la plaza ── Sus medidas son las del valle: el claro no los agranda.
const PLAZA_A = CAMINOS.ancho.A, AL_BORDE = [[-20.8, 114.4], [-23.2, 111.3], [-26.8, 111.4], [-28.2, 113.75]]; // entre el perro y el claro del encuadre vertical
function gallo() {
  const op = { zancada: 0.73, giro: 2.8, ciclo: 180, falta: 6 }, anda = (...via) => ({ anda: via, v: 1.1 }), pica = (para) => ({ para, hace: 'pica' }), canta = (para, mira1, m) => ({ para, hace: 'canta', mira: mira1, muestra: m });
  const uno = (i, az) => {
    const S = [[-31.8, 113.9], [-34.2, 113.4], [-36.6, 114.6]], [a, b, c] = i ? baraja(az, S) : S;
    return guion([nace(PLAZA_A), anda(...AL_BORDE), pica(1), anda(a), canta(1, 0.3), anda(b), { ...pica(1), mira: 0.7 }, canta(1.2, 0.3, true), anda(c), pica(1), canta(1, -0.2), anda(...alReves(AL_BORDE), PLAZA_A)], { ...op, vaga: enPlaza([-43.5, -22, 112.6, 115.6], (p) => ({ anda: [p], v: 1 }), { radio: [1.5, 6], semi: 81 + i, luego: { canta: 'pica' } }) });
  };
  return [{ crece: false, modelos: [['gallo', 2.15]], rec: recorrido(vueltas(3, 8, uno), 180, huyeAlMonte(3, op)), sombra: 1.6, pose: (o) => ({ ...o, vuela: 0, zancada: 34, pica: o.hace === 'pica' ? o.k : 0, canta: o.hace === 'canta' ? o.k * quiquiriqui(o.u) : 0 }) }];
}
/** Saca el pecho, canta y descansa: dos veces cada seis segundos. */
const quiquiriqui = (u) => { const v = u % 5.5; return v < 0.5 ? v * 2 : v < 2.6 ? 1 : v < 3.1 ? (3.1 - v) * 2 : 0; };
const huyeAlMonte = (v, op) => (o) => guion([{ nace: [o.x, o.y, o.z], ry: o.ry }, { anda: [...alReves(AL_BORDE).filter(([x]) => x > o.x + 0.8), PLAZA_A], v }], { ...op, ciclo: 0, falta: 0 });
function garrobo() {
  const op = { zancada: 0.88, giro: 5, acelera: 12, ciclo: 200, falta: 6 }, corre = (...via) => ({ anda: via, v: 3.2 }), sol = (para, mira1, m) => ({ para, mira: mira1, muestra: m });
  const uno = (i, az) => {
    const S = [[-31.6, 113.7], [-33.7, 112.8], [-35.2, 114], [-32.4, 114.6]], [a, b, c, d] = i ? baraja(az, S) : S;
    return guion([nace(PLAZA_A), { fijo: 22, oculto: true }, corre(...AL_BORDE.slice(0, 2)), sol(0.4), corre(...AL_BORDE.slice(2), a), sol(1.2, 0.8), corre(b), sol(2, 0.95, true), corre(c), sol(1.4, 1.3), corre(d), sol(1.2, 0.5), corre(...alReves(AL_BORDE), PLAZA_A)], { ...op, vaga: enPlaza([-43.5, -22, 112.6, 115.4], (p) => corre(p), { cada: 11, quieto: 0.7, radio: [2, 9], semi: 91 + i }) });
  };
  return [{ crece: false, modelos: [['garrobo', 2.6]], rec: recorrido(vueltas(3, 9, uno), 200, huyeAlMonte(4.2, op)), sombra: 2.1, pose: (o) => ({ anda: o.anda, zanco: o.zanco, zancada: 34 }) }];
}
function zanates() {
  // Cada uno en su pedazo de plaza, para no estorbarse: donde baja y los dos sitios a los que pasea.
  const S = [[[-35.2, 112.4], [-35.9, 114.2], [-34.9, 114.6]], [[-33, 113.4], [-33.4, 115.2], [-32.4, 114.9]], [[-28.3, 113.9], [-28.5, 115.4], [-24.4, 115.2]]];
  const techo = [[-32.2, 5.28, 91.95], [-30.2, 5.3, 91.95], [-28.8, 4.9, 91.95]], atras = [[-30.4, 1.6, 85.6], [-27, 1.6, 86.4], [-24.6, 1.6, 86.8]], quieto = { brinca: true, rama: 1 };
  const uno = (i, g) => {
    const [s, a, b] = g % 2 ? [S[i][0], S[i][2], S[i][1]] : S[i], pasea = (p) => ({ anda: [p], v: 0.95 }), pica = (para, mira1, m) => ({ para, hace: 'pica', mira: mira1, muestra: m });
    // Por encima de los vecinos, y se posan viniendo del prado.
    // El primero sube dando la vuelta por la izquierda: a su derecha está el letrero (520).
    const baja = { vuela: [s[0], altura(...s), s[1]], ry: -2.4, v: 7.5, por: [[s[0] + 3.4, 8, 100], [s[0] + 6.4, 7.2, 109], [s[0] + 6.6, 5, 115.4], [s[0] + 3.6, 2.6, 118]] }, sube = (p) => ({ vuela: techo[i], v: 8, por: [...(i ? [[p[0] + 2.4, 2.2, p[1] + 2.4], [p[0] + 5, 6, p[1] - 0.4]] : [[p[0] - 2.6, 2.2, p[1] + 1.2], [p[0] - 3.6, 6, p[1] - 2]]), [techo[i][0] + 2, 8.6, 101]] });
    // De uno en uno (`hasta`): cuando uno sube, los otros dos se quedan comiendo.
    return guion([
      { nace: atras[i], ry: 0 }, { fijo: 0.2 + i * 2.6, oculto: true }, { vuela: techo[i] }, { fijo: 1.6, mira: 0.2, ...quieto },
      baja, pica(1.4, 0.8 - i * 0.4, true), pasea(a), pica(1), pasea(b), pica(1), { hasta: 66 + i * 13 },
      sube(b), { fijo: 6, mira: 0.2 + i * 0.3, ...quieto }, baja, pica(1), pasea(b), pica(0.6), { hasta: 152 + (2 - i) * 13 },
      sube(b), { fijo: 1.4, rama: 1 }, { vuela: atras[i] },
    ], { zancada: 0.48, giro: 3, ciclo: 200, falta: 5, vaga: enPlaza([[-42.5, -34.9, 112.4, 115.6], [-34.4, -29.9, 112.4, 116.3], [-29.1, -23, 113.2, 116.2]][i], (p) => ({ anda: [p], v: 0.95 }), { radio: [1.6, 5], quieto: i === 1 ? 0.24 : 0.35, semi: (i === 1 ? 29 : 23 + i) + 5 * g }) });
  };
  const huye = (i) => (o) => guion([{ nace: [o.x, o.y, o.z], ry: o.ry }, { vuela: techo[i], por: o.y > 4 ? undefined : Math.abs(o.x + 29.6) < 2.8 && o.z > 111 ? [[o.x > -29.6 ? -26.8 : -32.6, 2.8, 111.4], [o.x > -29.6 ? -27.4 : -31.8, 5, o.z - 7]] : [[o.x, 5, o.z - 6]] }, { fijo: 0.5, rama: 1 }, { vuela: atras[i] }], { ciclo: 0 });
  return [0, 1, 2].map((i) => ({ crece: false, modelos: [['zanate', 1.45, i * 1.3 + 0.2]], rec: recorrido([0, 1, 2].map((g) => () => uno(i, g)), 200, huye(i)), sombra: 1.05, pose: (o) => ({ ...o, zancada: 33, pica: o.hace === 'pica' ? o.k : 0 }) }));
}
/** El de la ceiba: toda la noche en su rama; cada cinco minutos va al tejado de la panadería y vuelve. */
const RAMA = [-36.55, 4.56, 93.2];
function tecolote() {
  const v = 6, techo = [-31, 5.3, 91.95], atras = [-27, 1.6, 85.8], quieto = (para, mira1, m) => ({ para, mira: mira1, rama: 1, brinca: true, muestra: m }), ida = { vuela: techo, v, por: [[-35.4, 4.9, 95.6], [-32.6, 6.6, 95]] }, vuelta = { vuela: RAMA, v, por: [[-32.2, 6.4, 95.4], [-35.2, 5.2, 96]] };
  const uno = () => guion([{ nace: atras }, { vuela: techo, v }, quieto(0.25, 0.2), vuelta, quieto(3, 0.2, true), ida, quieto(0.4, 0.1), vuelta, quieto(3, 0.3), ida, quieto(0.4, 0.4), vuelta, quieto(3, 0.1), ida, quieto(0.25, 0.2), { vuela: atras, v }], { ciclo: 900, falta: 5, giro: 3 });
  return [{ crece: false, modelos: [['buho', 1.5, 2.2]], rec: recorrido([uno], 900, (o) => guion([{ nace: [o.x, o.y, o.z], ry: o.ry, v: o.vuela > 0.5 ? 4 : 0 }, { vuela: atras, v, por: o.z > 92.6 ? [[-32.6, 7, 94]] : undefined }], { ciclo: 0, giro: 3 })), sombra: 0, pose: (o) => o }];
}

/**
 * Cada visita: sus modelos ([cuál, alto en metros, fase]), sus recorridos y lo que mide su sombra. `junta`: un solo modelo para varios (los
 * pericos). `pose`: lo que se le dice al modelo. `crece: false`: no se agranda con el claro en vertical.
 */
export const TROPA = {
  bandada: (cual, L) => [{ modelos: [['bandada', 2.3]], recs: bandada(cual, L), sombra: 0.95, junta: (S, talla) => ({ aves: S, talla }) }],
  venado, gallina, conejo, ardilla, rana, cusuco, perro, gato, torogoz, buho, colibri, abeja, mariposa,
  gallo, garrobo, zanates, tecolote,
};
/** (851) Con qué escribe otro mapa los guiones de los suyos, en `fuente/<mapa>/rutas.js`. */
export const DE_RUTA = { sitio, CIELO, CAMINOS, vueltas, alCielo, alMonte, alReves, nace };
