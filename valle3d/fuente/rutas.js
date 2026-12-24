// (610) Por dónde anda cada animal, a qué se para y por dónde se va. Son guiones para andanzas.js; la tabla de quién hace qué, y por qué, está en
// docs/campamentos/610-los-animales-sueltos.md. Lo que se escribe «desde el claro» va en sus medidas, así vale para los dos encuadres.
import { guion, recorrido } from './andanzas.js';
import { familia } from './mascotas.js';
import { FLORES, florDe, PALO, PRADO, RAMAS } from './prado.js';
import { altura } from './terreno.js';

const { atan2, hypot, sin, cos } = Math;
/** Lo que hay en el claro (visitas.js), desde su centro: [x, z]. */
export const TOCON = [-1.35, -0.3], FLOR = [1.55, -0.35], PIEDRA = [0.35, 0.75], ALTO_TOCON = 0.78;
/** El claro en sus medidas, puesto en el valle. */
function sitio([cx, cz, e]) {
  const y = altura(cx, cz), en = (x, z) => [cx + x * e, cz + z * e];
  return {
    e, y, en,
    /** Sobre el tocón, sobre la piedra y en cada rama del palo seco. */
    tocon: (dx = 0, dz = 0) => { const [x, z] = en(TOCON[0] + dx, TOCON[1] + dz); return [x, y + (ALTO_TOCON - 0.02) * e, z]; },
    piedra: (dx = 0, dz = 0) => { const [x, z] = en(PIEDRA[0] + dx, PIEDRA[1] + dz); return [x, y + 0.19 * e, z]; },
    rama: (i) => { const [a, b, c] = RAMAS[i], [x, z] = en(PALO[0] + a, PALO[1] + c); return [x, y + (b - 0.06) * e, z]; },
    piso: (x, z) => { const [a, b] = en(x, z); return [a, altura(a, b), b]; },
  };
}
/** Puntos del aire que no se ven desde la portada: por ellos se llega y se va volando. */
const CIELO = {
  ancho: { der: [76, 17, 134], izq: [-80, 21, 132], izqLejos: [-128, 36, 18], derLejos: [112, 38, 44] },
  alto: { der: [-2, 17, 128], izq: [-128, 24, 104], izqLejos: [-150, 40, 40], derLejos: [92, 50, 50] },
};
/** Copas, tejados y barandal: medidos con un rayo desde arriba. [x, y, z] */
const CEIBA = [[-38.6, 10.36, 92.9], [-40.3, 9.88, 92.7], [-37.1, 9.95, 92.6]], ALMENDRO = [[-15.2, 7.95, 96.9], [-16.7, 7.9, 96.6], [-13.8, 7.95, 96.6]];
const RIEL = [[46.6, 2.0, 102.52], [45.2, 1.74, 102.52], [48, 1.95, 102.52]], CUMBRERA = [[-30.4, 5.3, 91.95], [-32, 5.28, 91.95], [-28.9, 4.88, 91.95]];

/** Lo más cerca por donde se puede ir volando desde donde esté. */
const alCielo = (cual) => (o) => {
  const [x, y, z] = [...Object.values(CIELO[cual])].sort((a, b) => hypot(a[0] - o.x, a[2] - o.z) - hypot(b[0] - o.x, b[2] - o.z))[0];
  return guion([{ nace: [o.x, o.y, o.z], ry: o.ry, v: o.vuela > 0.5 ? 8 : 0 }, { vuela: [x, y, z], cielo: true, v: 12 }], { ciclo: 0, falta: 0 });
};

// ── Los pericos ──
/** Los tres hacen lo mismo, cada uno en su rama y un poco detrás del otro. */
function pericos(pasos, i) {
  const l = [[0, 0, 0], [-2.3, 1.1, -1.4], [2.2, -0.8, 1.7]][i], corre = ([x, y, z]) => [x + l[0], y + l[1], z + l[2]];
  return guion(pasos.flatMap((p) => {
    if (p.nace) return [{ ...p, nace: corre(p.nace), v: 10 }, ...(i ? [{ fijo: 0.9 * i, oculto: true, sigue: 10 }] : [])];
    if (p.vuela) return [{ ...p, vuela: Array.isArray(p.vuela[0]) ? p.vuela[i] : corre(p.vuela), por: p.por?.map(corre) }];
    return [{ ...p, mira: Array.isArray(p.mira) ? p.mira[i] : p.mira }];
  }), { ciclo: 180, falta: 6, giro: 5 });
}
function bandada(cual, L) {
  const C = CIELO[cual], s = sitio(L), palo = [1, 0, 2].map(s.rama), come = (peso, muestra) => ({ para: peso, hace: 'come', muestra });
  const claro = cual === 'ancho' ? [s.tocon(), s.piso(-2.9, 0.75), s.piso(-0.95, 1.4)] : [s.tocon(), s.piso(-2.2, 1.1), s.piso(-0.6, 1.8)], milpa = [[13.5, 0, 103.2], [12.1, 0, 102.7], [15.1, 0, 102.7]].map(([x, , z]) => [x, altura(x, z), z]);
  const deVista = { para: 1, mira: [0.35, -0.3, 0.8], brinca: true, rama: 1 };
  const R = cual === 'ancho' ? [
    // De la laguna a la milpa, un rato en el palo seco y a la ceiba, de punta a punta del valle.
    [{ nace: C.der, ry: -1.2 }, { vuela: milpa, por: [[46, 13, 118], [26, 8, 110]] }, come(3, true), { vuela: palo }, { ...deVista, para: 2.2 }, { vuela: CEIBA, por: [[-4, 11, 113], [-24, 14.5, 103]] }, { ...deVista, para: 1.5 }, { vuela: C.izqLejos, por: [[-50, 22, 84]], cielo: true }],
    // De detrás de los tejados a la ceiba, al tocón y al puente.
    [{ nace: C.izqLejos, ry: 2 }, { vuela: CEIBA, por: [[-66, 25, 66]] }, { ...deVista, para: 1.4 }, { vuela: claro, por: [[-22, 14, 104], [-2, 8, 112]] }, come(3, true), { vuela: RIEL, por: [[22, 7.5, 112], [36, 6.5, 109]] }, { ...deVista, para: 2.4 }, { vuela: C.der, cielo: true, por: [[58, 9, 116]] }],
    // Una vuelta grande sobre el prado, a comer, a la copa del almendro y al bosque.
    [{ nace: C.der, ry: -1.2 }, { vuela: RIEL, por: [[60, 10, 116]] }, { ...deVista, para: 2 }, { vuela: milpa, por: [[36, 9, 112], [14, 12, 119], [-8, 11.5, 113], [-3, 7, 105]] }, come(2.8, true), { vuela: ALMENDRO }, { ...deVista, para: 1.3 }, { vuela: C.derLejos, por: [[4, 17, 106], [40, 26, 92]], cielo: true }],
  ] : [
    [{ nace: C.der, ry: -1.2 }, { vuela: claro, por: [[-16, 9, 124]] }, come(3, true), { vuela: CEIBA, por: [[-42, 9, 113], [-49, 13, 102]] }, { ...deVista, para: 1.6 }, { vuela: C.izqLejos, por: [[-54, 21, 82]], cielo: true }],
    [{ nace: C.izqLejos, ry: 2 }, { vuela: CEIBA, por: [[-66, 25, 66]] }, { ...deVista, para: 2 }, { vuela: CUMBRERA, por: [[-34.4, 11.4, 95.2]] }, { ...deVista, para: 1.5 }, { vuela: claro, por: [[-40, 9, 104], [-46, 8, 114], [-40, 5, 121]] }, come(3, true), { vuela: C.der, cielo: true }],
  ];
  return [0, 1, 2].map((i) => recorrido(R.map((r) => () => pericos(r, i)), 180, alCielo(cual)));
}

/** Lo que ya venía ensayado paso a paso (mascotas.js), como un recorrido más. */
function ensayado(donde, f) {
  const en = (t, o) => { const d = donde(t); return Object.assign(o, { x: d.x, z: d.z, y: altura(d.x, d.z) + d.y, ry: d.ry, rx: 0, rz: 0, vuela: 0, rama: 0, salto: d.brinca, anda: d.anda, zanco: d.zanco, sienta: d.sienta, pasta: d.pasta, brinca: d.brinca, fuera: t < 0 || t > f.ya }); };
  const g = { dura: f.dura, ciclo: f.dura, en, luce: (t, foto) => foto?.venada ?? f.llegan + (((t % 40) + 40) % 40) };
  // Si hay que irse ya, espera a que los dos estén en su sitio y se van como se irían luego.
  return recorrido([() => g], f.dura, (_o, u) => { const falta = u > f.seVan ? 0 : (((f.seVan - u) % f.baile) + f.baile) % f.baile; return { ...g, en: (t, o) => en(u > f.seVan || t < falta ? u + t : f.seVan + t - falta, o) }; });
}

// ── El camino de cada encuadre ──
// `A`: el monte junto a los magueyes. `B`: en el ancho, el de la laguna; en el alto, el otro, más abajo. `llega`: de `A` al claro, sin pisar a nadie.
// `sale`: del claro a `B`. `da`: la vuelta por detrás del tocón y la mata, de un lado a otro.
const CAMINOS = {
  ancho: { A: [-18.2, 117.6], B: [25.6, 110.9], llega: [[-15.9, 115.7], [-13.7, 115.75], [-9.5, 115.1], [-4, 114.4], [1.5, 113.8], [5.4, 113.4]], sale: [[14.3, 111.6], [18.2, 112], [22.4, 111.3], [25.6, 110.9]], da: [[14, 111.4], [11.6, 110.9], [8.6, 111]] },
  alto: { A: [-18.2, 117.8], B: [-20.4, 126.3], llega: [[-20.9, 119.4], [-23.6, 120.8], [-27, 121.7]], sale: [[-28.4, 122.8], [-25.4, 125.2], [-20.4, 126.3]], da: [[-26.4, 118.2], [-28.2, 116.4], [-31.4, 116.4], [-34, 117]] },
};
const alReves = (l) => [...l].reverse(), nace = ([x, z]) => ({ nace: [x, altura(x, z), z] }), mira = (a, b) => atan2(b[0] - a[0], b[1] - a[1]);
/** Se va andando (o a brincos) al monte que tenga más cerca. */
const alMonte = (cual, paso1, op) => (o) => {
  const C = CAMINOS[cual], [m] = [C.A, C.B].sort((a, b) => hypot(a[0] - o.x, a[1] - o.z) - hypot(b[0] - o.x, b[1] - o.z)), via = m === C.A ? alReves(C.llega).filter(([x]) => x < o.x - 0.6 || cual === 'alto' && x > o.x + 0.6) : C.sale.slice(0, -1).filter(([x]) => x > o.x + 0.6);
  return guion([{ nace: [o.x, o.y, o.z], ry: o.ry }, ...(o.y > altura(o.x, o.z) + 0.25 ? [{ brinca: [[o.x + sin(o.ry) * 1.3, o.z + cos(o.ry) * 1.3]], largo: 2, aire: 0.4 }] : []), paso1([...via, m])], { ...op, ciclo: 0, falta: 0 });
};

// ── La gallina ──
function gallina(cual, L) {
  const s = sitio(L), e = s.e, C = CAMINOS[cual], v = 1.05 * e, op = { zancada: 0.68 * e, giro: 2.8, ciclo: 150, falta: 6 }, anda = (...via) => ({ anda: via, v }), pica = (para, m) => ({ para, hace: 'pica', muestra: m }), rasca = (para) => ({ para, hace: 'escarba' });
  const P = (x, z) => s.en(x, z), frente = [P(-3.1, 1.1), P(-0.9, 1.75), P(1.9, 1.5)], borde = cual === 'ancho' ? [P(3.2, 0.2), C.sale[0]] : [C.sale[0]];
  const hazlo = (l) => guion(l, op);
  const ida = () => hazlo([nace(C.A), anda(...C.llega.slice(0, -2)), pica(1), anda(...C.llega.slice(-2)), pica(1.2), anda(frente[0]), rasca(0.6), pica(1.2), anda(frente[1]), { ...pica(2.4, true), mira: 0.5 }, anda(frente[2]), rasca(0.7), pica(1.4), anda(...borde), pica(1.4), anda(...C.sale.slice(1, -1)), pica(0.8), anda(C.sale.at(-1))]);
  const vuelta = () => hazlo([nace(C.B), anda(...alReves(C.sale).slice(1, 3)), pica(1), anda(...alReves(borde)), rasca(0.6), pica(1.4), anda(frente[2]), { ...pica(1.6), mira: -0.4 }, anda(frente[1], frente[0]), pica(1.6), rasca(0.5), anda(...alReves(C.llega).slice(0, 2)), pica(1.2), anda(...alReves(C.llega).slice(2), C.A)]);
  return [{ modelos: [['gallina', 2]], rec: recorrido([ida, vuelta], 150, alMonte(cual, (via) => ({ anda: via, v: 2.6 * e }), op)), sombra: 1.5, pose: (o) => ({ ...o, vuela: 0, zancada: 34, pica: o.hace === 'pica' ? o.k : 0, escarba: o.hace === 'escarba' ? o.k : 0 }) }];
}
// ── El conejo ──
function conejo(cual, L) {
  const s = sitio(L), e = s.e, C = CAMINOS[cual], P = s.en, brinca = (...via) => ({ brinca: via, largo: 1.15 * e, alto: 0.5 * e, aire: 0.34, pausa: 0.26 }), corre = (...via) => ({ brinca: via, largo: 1.9 * e, alto: 0.42 * e, aire: 0.3, pausa: 0.05 });
  const come = (para, m) => ({ para, hace: 'come', muestra: m }), oye = (para) => ({ para, hace: 'alerta' }), mio = { ciclo: 120, falta: 6, giro: 5 };
  const uno = () => guion([nace(C.B), brinca(...alReves(C.sale).slice(1, 3)), oye(1), brinca(C.sale[0]), come(1.4), brinca(P(2.3, 1.5)), { ...come(2.4, true), mira: -0.35 }, oye(0.8), brinca(P(1.2, 1.9), P(-1.4, 1.7)), come(1.6), oye(0.7), corre(P(-3.2, 1.2), P(-2.9, -1.1), ...alReves(C.da), ...C.sale)], mio);
  const dos = () => guion([nace(C.B), corre(...alReves(C.sale).slice(1)), oye(0.8), brinca(P(1.9, 1.6)), come(1.8), brinca(P(-0.7, 1.8), P(-2.9, 1.2)), oye(0.7), { ...come(2), mira: 0.5 }, brinca(...alReves(C.llega).slice(0, 2)), come(1.2), oye(0.6), corre(...alReves(C.llega).slice(2), C.A)], mio);
  return [{ modelos: [['conejo', 2.1]], rec: recorrido([uno, dos], 120, alMonte(cual, corre, {})), sombra: 1.4, pose: (o) => ({ salto: o.salto, come: o.hace === 'come' ? o.k : 0, alerta: o.hace === 'alerta' ? o.k : 0, agacha: o.v > 4 ? o.k : 0 }) }];
}
// ── La ardilla ──
function ardilla(cual, L) {
  const s = sitio(L), e = s.e, C = CAMINOS[cual], P = s.en, corre = (lleva, ...via) => ({ brinca: via, largo: 1.2 * e, alto: 0.24 * e, aire: 0.24, pausa: 0.05, da: { corre: 1, lleva } }), T = s.tocon(0, 0.1);
  const sube = (lleva) => ({ brinca: [T], largo: 3, alto: 0.55 * e, aire: 0.42, da: { corre: 1, lleva } }), baja = (x, z) => ({ brinca: [P(x, z)], largo: 3, alto: 0.4 * e, aire: 0.42, da: { corre: 1, lleva: 0 } });
  const roe = (para, m) => ({ para, hace: 'roe', muestra: m, mira: 0.35, da: { lleva: 1 } }), busca = (para) => ({ para, hace: 'busca' });
  const uno = () => guion([nace(C.B), corre(0, ...alReves(C.sale).slice(1, 3)), busca(0.7), corre(1, C.sale[0], ...(cual === 'ancho' ? [P(2.9, 1)] : []), P(1.6, 1.9), P(-0.4, 1.4)), sube(1), roe(3, true), baja(-0.7, 1.6), corre(0, P(0.9, 2)), busca(1), corre(1, P(-0.6, 1.5)), sube(1), roe(2.2), baja(-2.9, 0.7), busca(0.7), corre(1, P(-3, -1), ...alReves(C.da), ...C.sale)], { ciclo: 120, falta: 6, giro: 6 });
  return [{ modelos: [['ardilla', 1.75]], rec: recorrido([uno], 120, alMonte(cual, (via) => corre(1, ...via), {})), sombra: 1.15, pose: (o) => ({ corre: o.corre ? Math.max(o.k, o.salto ? 0.6 : 0) : 0, salto: o.salto, come: o.hace === 'roe' ? o.k : 0, busca: o.hace === 'busca' ? o.k : 0, lleva: o.hace === 'busca' ? 0 : o.lleva }) }];
}
// ── La rana ── En el ancho sale del agua; en el alto, del monte.
function rana(cual, L) {
  const s = sitio(L), e = s.e, C = CAMINOS[cual], P = s.en, salta = (...via) => ({ brinca: via, largo: 1.45 * e, alto: 0.62 * e, aire: 0.42, pausa: 0.5 }), canta = (para, m, mira1 = 0.12) => ({ para, hace: 'canta', muestra: m, mira: mira1 }), roca = s.piedra(0, -0.05);
  const AGUA = [[31.4, -1.75, 98.6], [31.5, 0.3, 102.4]], ORILLA = [[30.6, 104], [28.3, 105.7], [28, 107.4], [29.3, 109.6], [28.9, 111.5], [27, 112.9], [24.6, 112.8], [21.4, 111.9], [16.6, 112.3]];
  const viene = cual === 'ancho' ? [{ nace: AGUA[0], ry: 0 }, { brinca: [AGUA[1]], largo: 5, alto: 0.7, aire: 0.75 }, { para: 0.3 }, salta(...ORILLA.slice(0, 5)), { para: 0.4 }, salta(...ORILLA.slice(5))] : [nace(C.A), salta(...C.llega)];
  const va = cual === 'ancho' ? [salta(...alReves(ORILLA)), { para: 0.3 }, salta(AGUA[1].filter((_, i) => i !== 1)), { brinca: [AGUA[0]], largo: 5, alto: 0.9, aire: 0.85 }] : [salta(...C.sale)];
  const op = { ciclo: 150, falta: 6 }, borde = P(cual === 'ancho' ? 2.6 : -2.9, 1.2), cerca1 = P(1.5, 1.7);
  const uno = () => guion([...viene, salta(cerca1), { brinca: [roca], largo: 3, alto: 0.7 * e, aire: 0.45 }, canta(3, true), salta(borde), canta(1.6, false, -0.2), salta(cerca1), { brinca: [roca], largo: 3, alto: 0.7 * e, aire: 0.45 }, canta(2, false, 0.4), ...va], op);
  // Quien se la encuentra lejos del agua la ve irse al monte.
  return [{ modelos: [['rana', 1.75]], rec: recorrido([uno], 150, alMonte(cual, (via) => ({ ...salta(...via), pausa: 0.12, largo: 1.9 * e }), {})), sombra: 1.2, pose: (o) => ({ salto: o.salto, calla: o.hace === 'canta' ? 1 - o.k : 1 }) }];
}
// ── El cusuco ──
function cusuco(cual, L) {
  const s = sitio(L), e = s.e, C = CAMINOS[cual], P = s.en, op = { zancada: 0.87 * e, giro: 2.6, ciclo: 150, falta: 6 }, trota = (...via) => ({ anda: via, v: 1.55 * e }), huele = (...via) => ({ anda: via, v: 0.8 * e, da: { huele: 1 } }), escarba = (para, m) => ({ para, hace: 'escarba', muestra: m });
  const ida = () => guion([nace(C.A), trota(...C.llega.slice(0, -1)), huele(C.llega.at(-1)), escarba(1), huele(P(-3, 1.4)), trota(P(-0.6, 2.1)), { ...escarba(2.6, true), mira: 0.9 }, huele(P(2.6, 1.7), P(3.4, -0.2)), trota(...C.da, P(-3, -0.9)), escarba(1.6), huele(P(-2.9, 1.1)), trota(P(0.6, 2.2), P(3.2, 1)), escarba(1), trota(...C.sale)], op);
  const vuelta = () => guion([nace(C.B), trota(...alReves(C.sale).slice(1, 3)), huele(C.sale[0]), escarba(1.2), trota(P(3.2, 1)), huele(P(1.6, 2)), { ...escarba(2.2), mira: 0.4 }, huele(P(-1.2, 2)), trota(P(-3.1, 1.2)), escarba(1.8), trota(...alReves(C.llega).slice(0, 2)), huele(alReves(C.llega)[2]), escarba(1), trota(...alReves(C.llega).slice(3), C.A)], op);
  return [{ modelos: [['cusuco', 2.9]], rec: recorrido([ida, vuelta], 150, alMonte(cual, (via) => ({ anda: via, v: 2.4 * e }), op)), sombra: 2.1, pose: (o) => ({ anda: o.anda, zanco: o.zanco, zancada: 30, escarba: o.hace === 'escarba' ? o.k : 0, huele: o.huele ? o.k : 0 }) }];
}
// ── El perro y el gato, de visita ── Vienen de la plaza (mascotas.js los trae hasta el monte), y por eso tardan en asomar.
const sentado = (o) => (o.hace === 'sienta' ? o.k : 0);
const deVisita = (k, alto, paso1, fase) => ({ modelos: [[k, alto, fase], [`${k}Anda`, alto, fase]], elige: (o) => (sentado(o) > 0.985 ? 0 : 1), sombra: k === 'perro' ? 1.75 : 1.35, pose: (o) => ({ anda: o.salto ? 0.9 * sin(Math.PI * o.salto) : o.anda, zanco: o.salto ? 0.25 : o.zanco, sienta: sentado(o), huele: o.hace === 'huele' ? o.k : 0 }) });
const LEJOS = { fijo: 15, oculto: true };
function perro(cual, L) {
  const s = sitio(L), e = s.e, C = CAMINOS[cual], P = s.en, op = { zancada: 1.45 * e, giro: 3.4, ciclo: 150, falta: 6 }, trota = (...via) => ({ anda: via, v: 2.7 * e }), anda = (...via) => ({ anda: via, v: 1.4 * e }), huele = (para, m) => ({ para, hace: 'huele', mira: m }), sienta = (para, mira1, m) => ({ para, hace: 'sienta', mira: mira1, muestra: m });
  const uno = () => guion([nace(C.A), LEJOS, trota(...C.llega), anda(P(-2.9, 0.9)), huele(1, 1.75), anda(P(-0.7, 2)), sienta(3.4, 0.16, true), anda(P(2.8, 1.5)), huele(1, -2.4), trota(P(3.4, -0.4), ...C.da, P(-3, -0.6)), anda(P(-2.6, 1.6)), sienta(2.4, 0.4), trota(...alReves(C.llega), C.A)], op);
  return [{ ...deVisita('perro', 2.4), rec: recorrido([uno], 150, alMonte(cual, (via) => ({ anda: via, v: 3.2 * e }), op)) }];
}
function gato(cual, L) {
  const s = sitio(L), e = s.e, C = CAMINOS[cual], P = s.en, op = { zancada: 1.17 * e, giro: 3.2, ciclo: 180, falta: 6 }, anda = (...via) => ({ anda: via, v: 1.25 * e }), sienta = (para, mira1, m) => ({ para, hace: 'sienta', mira: mira1, muestra: m }), T = s.tocon();
  const salta = (a) => ({ brinca: [a], largo: 4, alto: 0.5 * e, aire: 0.5 });
  const uno = () => guion([nace(C.A), LEJOS, anda(...C.llega.slice(0, -1)), sienta(0.7), anda(C.llega.at(-1), ...(cual === 'ancho' ? [P(-2.6, 1.3)] : [P(0.9, 2)]), P(-1.2, 1.5)), { fijo: 0.6, mira: Math.PI }, salta(T), sienta(4, 0.2, true), salta(P(-0.6, 1.6)), anda(P(1.4, 2.1), P(2.9, 1.2)), sienta(1.8, -0.3), anda(P(1.2, 2.2), P(-1.2, 1.5)), { fijo: 0.6, mira: Math.PI }, salta(T), sienta(2.4, -0.2), salta(cual === 'ancho' ? P(-2.7, 0.9) : P(-0.4, 1.8)), anda(...alReves(C.llega), C.A)], op);
  return [{ ...deVisita('gato', 1.95), rec: recorrido([uno], 180, alMonte(cual, (via) => ({ anda: via, v: 2.4 * e }), op)) }];
}
// ── El torogoz y el tecolote, en el palo seco ──
function torogoz(cual, L) {
  const C = CIELO[cual], s = sitio(L), R = [0, 1, 2].map(s.rama), mece = (para, mira1, m) => ({ para, mira: mira1, brinca: true, rama: 1, muestra: m }), [fx, fz] = s.en(cual === 'ancho' ? 3.4 : -5.6, cual === 'ancho' ? 1.6 : 2.4);
  /** Sale tras un bichito, lo coge en el aire a un metro del suelo y vuelve a su rama por el otro lado: una lazada. */
  const caza = (i) => {
    const [x, y, z] = R[i], l = hypot(fx - x, fz - z), a = [(fx - x) / l, (fz - z) / l], n = [-a[1], a[0]], en = (u, w, h) => [x + a[0] * l * u + n[0] * w, h, z + a[1] * l * u + n[1] * w];
    return { vuela: R[i], ry: atan2(-a[0] + 0.5 * n[0], -a[1] + 0.5 * n[1]), por: [en(0.62, 1.1, mezcla2(y, s.y, 0.5)), en(1.05, 0, s.y + 1.2), en(0.6, -1.5, s.y + 2.4)], v: 6 };
  };
  const via = cual === 'ancho' ? [[-2, 13, 104]] : [[-40, 11, 108]], otro = cual === 'ancho' ? RIEL[0] : CEIBA[0];
  const uno = () => guion([{ nace: C.izqLejos, ry: 2, v: 10 }, { vuela: ALMENDRO[0], por: cual === 'ancho' ? [[-60, 22, 80], [-32, 15, 97]] : [[-60, 22, 80], [-34, 15, 98]] }, mece(1.2, 0.3), { vuela: R[1] }, mece(3, 0.2, true), caza(1), mece(2, 0.6), { vuela: R[2] }, mece(1.6, -0.2), caza(0), mece(1.6, 0.4), { vuela: C.derLejos, cielo: true, por: cual === 'ancho' ? [[16, 9, 108], [44, 22, 90]] : [[-12, 9, 108], [14, 22, 90]] }], { ciclo: 120, falta: 5, giro: 5 });
  const dos = () => guion([{ nace: C.der, ry: -1.4, v: 10 }, { vuela: R[2], por: cual === 'ancho' ? [[44, 9, 116]] : [[-16, 9, 121]] }, mece(2, 0.4), caza(2), mece(1.6, -0.3), { vuela: otro, por: cual === 'ancho' ? [[20, 7, 111], [34, 6, 108]] : undefined }, mece(2, 0.2), { vuela: R[1], por: cual === 'ancho' ? [[34, 7, 109], [18, 7, 110]] : undefined }, mece(2.4, 0.1), { vuela: C.izqLejos, cielo: true, por: [...via, [-50, 24, 84]] }], { ciclo: 120, falta: 5, giro: 5 });
  return [{ modelos: [['torogoz', 2.6]], rec: recorrido([uno, dos], 120, alCielo(cual)), sombra: 1, pose: (o) => ({ ...o, suelta: 1 }) }];
}
const mezcla2 = (a, b, k) => a + (b - a) * k;
function buho(cual, L) {
  const C = CIELO[cual], s = sitio(L), palo = s.rama(1), quieto = (para, mira1, m) => ({ para, mira: mira1, rama: 1, brinca: true, muestra: m }), T = s.tocon(), v = 6.5;
  const bosque = cual === 'ancho' ? [[18, 9.5, 104], [30, 17, 88]] : [[-12, 9, 108], [12, 20, 88]];
  const uno = () => guion([{ nace: C.derLejos, ry: -1.5, v }, { vuela: palo, v, por: alReves(bosque) }, quieto(3, 0.2), { vuela: T, v: 4.2, por: cual === 'ancho' ? [[4.4, 3.8, 114.4], [6.8, 2.6, 115.2]] : [[-39.4, 5, 120], [-36.6, 3.4, 122.4]] }, quieto(3.4, 0.1, true), { vuela: palo, v: 4.4 }, quieto(2.4, 0.3), { vuela: C.derLejos, v: 7.5, cielo: true, por: bosque }], { ciclo: 180, falta: 6, giro: 3 });
  return [{ modelos: [['buho', 1.75]], rec: recorrido([uno], 180, alCielo(cual)), sombra: 1.1, pose: (o) => o }];
}
// ── De flor en flor ──
/** Las flores del claro y las de las otras matas, en el valle: [x, y, z, hacia dónde se abre, su tamaño, por dónde se entra]. */
function flores(cual, L) {
  const s = sitio(L), claro = [[0, 0, 1.62], [0.62, 0.2, 1.24], [-0.42, 0.34, 1.02], [0.3, -0.42, 1.36]].map(([x, z, h]) => { const [a, b] = s.en(FLOR[0] + x, FLOR[1] + z); return [a, s.y + h * s.e, b]; });
  const con = (l, k, [cx, cz]) => l.map((f, i) => [...f, FLORES[i][4], k, i ? atan2(cx - f[0], cz - f[2]) : null]);
  return [con(claro, s.e, s.en(...FLOR)), ...PRADO[cual].matas.map(([x, z, k, g]) => con([0, 1, 2, 3].map((i) => florDe([x, z, k, g], i)), k, [x, z]))];
}
/** El punto del aire desde el que se llega a una flor: `lejos` metros antes y `baja` por debajo. */
const frente = ([x, y, z], ry, lejos, baja) => [x - sin(ry) * lejos, y - baja, z - cos(ry) * lejos];
/** Lo hondo de la flor, donde está la miel. */
const nectar = ([x, y, z, g, k]) => [x + sin(g) * 0.12 * k, y + 0.19 * k, z + cos(g) * 0.12 * k];
function colibri(cual, L) {
  const C = CIELO[cual], F = flores(cual, L), e = L[2], bebe = (f, lado, para, m) => { const n = nectar(f), ry = f[5] ?? lado, a = frente(n, ry, 1.5 * e, 0.72 * e), b = frente(n, ry, 0.71 * e, 0.81 * e); return [{ vuela: a, ry, v: 12, arranca: 16, frenada: 13 }, { para: 0.25, mira: ry }, { desliza: b, dura: 0.5 }, { para, hace: 'bebe', muestra: m }, { desliza: a, dura: 0.45 }]; };
  const op = { flota: true, giro: 7, ciclo: 90, falta: 5 }, [a, b, c, d] = F;
  const uno = () => guion([{ nace: C.derLejos, ry: -1.6, v: 13 }, ...bebe(d[1], -1.3, 1), ...bebe(d[3], -0.9, 0.8), ...bebe(a[0], 1.5, 1.8, true), ...bebe(a[3], 1.1, 1.2), ...bebe(b[0], -1.2, 1.4), ...bebe(b[3], 1.3, 1), ...bebe(a[1], -1.4, 1.2), ...bebe(c[2], 1.2, 0.8), ...bebe(c[0], 1.4, 1.4), { vuela: C.derLejos, v: 13, arranca: 12, cielo: true }], op);
  const dos = () => guion([{ nace: C.izq, ry: 1.6, v: 9 }, ...bebe(b[0], 1.4, 1.4), ...bebe(b[1], -1.3, 1), ...bebe(a[0], 1.4, 1.8), ...bebe(a[2], 0.9, 0.8), ...bebe(c[3], 1.2, 1.2), ...bebe(c[0], -1.4, 1.2), ...bebe(d[0], 1.5, 1.4), ...bebe(a[1], -1.2, 1.2), { vuela: C.derLejos, v: 13, arranca: 12, cielo: true }], op);
  return [{ modelos: [['colibri', 1.5]], rec: recorrido([uno, dos], 90, alCielo(cual)), sombra: 0.6, pose: (o) => ({ avanza: Math.min(1, o.v / 6), bebe: o.hace === 'bebe' ? o.k : 0 }) }];
}
/** De una flor a otra por el aire, con sus rodeos: `ancho`, cuánto se aparta de la línea recta. */
const rodeos = (a, b, ancho, sube, n) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / (n + 1), l = hypot(b[0] - a[0], b[2] - a[2]) || 1, w = ancho * (i % 2 ? -1 : 1) * Math.min(1, l / 5); return [mezcla2(a[0], b[0], u) - ((b[2] - a[2]) / l) * w, mezcla2(a[1], b[1], u) + sube * (i % 2 ? 0.45 : 1), mezcla2(a[2], b[2], u) + ((b[0] - a[0]) / l) * w]; });
function bichito(cual, L, { alto, ciclo, orden, llega, para, v, ancho, sube, hace, baja, lejos, n, casa }) {
  const F = flores(cual, L), C = CAMINOS[cual], e = L[2], monte = (m) => [m[0], altura(...m) + 1.1, m[1]];
  const pasos = (l) => {
    let de = monte(C[casa[0]]);
    const P = [{ nace: de }];
    l.forEach(([m, i, ry], j) => { const f = m === 'roca' ? sitio(L).piedra(0.1, 0) : F[m][i], a = frente(f, ry, lejos * e, m === 'roca' ? -0.02 : baja * e); P.push({ vuela: a, ry, v, por: rodeos(de, a, ancho, sube, hypot(a[0] - de[0], a[2] - de[2]) > 3 ? n : 2), arranca: 5, frenada: 4 }, { para: para * (j === 1 ? 1.5 : 1), hace: m === 'roca' ? 'posa' : hace, muestra: j === 1, mira: ry }); de = a; });
    const fin = monte(C[casa[1]]);
    P.push({ vuela: fin, v, por: rodeos(de, fin, ancho, sube, n + 1), frenada: 6 });
    return guion(P, { flota: true, giro: 5, ciclo, falta: 5 });
  };
  const huye = (o) => { const m = monte(hypot(C.A[0] - o.x, C.A[1] - o.z) < hypot(C.B[0] - o.x, C.B[1] - o.z) ? C.A : C.B), a = [o.x, o.y, o.z]; return guion([{ nace: a, ry: o.ry }, { vuela: m, v: 2.2 * v, por: rodeos(a, m, ancho, sube, n) }], { flota: true, giro: 6, ciclo: 0, falta: 0 }); };
  return { rec: recorrido(orden.map((l) => () => pasos(l)), ciclo, huye), alto, llega };
}
function abeja(cual, L) {
  const q = bichito(cual, L, { ciclo: 75, casa: ['B', 'B'], v: 3.4, ancho: 0.9, sube: 0.7, n: 4, hace: 'liba', baja: 0.42, lejos: 0.28, para: 1, orden: [[[3, 0, -1.2], [0, 0, 0.6], [0, 1, -0.5], [1, 3, 0.3], [1, 0, -0.6], [0, 3, 0.4], [2, 0, 0.5]], [[2, 3, -0.8], [2, 1, 0.4], [0, 2, 0.3], [0, 0, -0.5], [3, 3, 0.6], [3, 1, -0.4]]] });
  return [{ modelos: [['abeja', 1.05]], rec: q.rec, sombra: 0.5, pose: (o) => ({ suelta: 1, liba: o.hace === 'liba' ? o.k : 0 }) }];
}
function mariposa(cual, L) {
  const q = bichito(cual, L, { ciclo: 100, casa: ['A', 'B'], v: 1.9, ancho: 1.1, sube: 0.9, n: 5, hace: 'posa', baja: 0.1, lejos: 0.05, para: 1, orden: [[[1, 0, 0.5], [0, 0, 0.1], ['roca', 0, 0.3], [3, 0, -0.3], [2, 0, 0.4]], [[1, 3, -0.4], ['roca', 0, -0.2], [0, 3, 0.4], [2, 1, 0.2], [3, 1, 0.3]]] });
  return [{ modelos: [['mariposa', 1.3]], rec: q.rec, sombra: 0.55, pose: (o) => ({ suelta: 1, posada: o.hace === 'posa' ? o.k : 0 }) }];
}

// ── Los que marcan la hora en la plaza ── Sus medidas son las del valle: el claro no los agranda.
const PLAZA_A = CAMINOS.ancho.A, AL_BORDE = [[-20.6, 116.6], [-24.4, 114.8], [-28.4, 114.3]];
function gallo() {
  const op = { zancada: 0.73, giro: 2.8, ciclo: 180, falta: 6 }, anda = (...via) => ({ anda: via, v: 1.1 }), pica = (para) => ({ para, hace: 'pica' }), canta = (para, mira1, m) => ({ para, hace: 'canta', mira: mira1, muestra: m });
  const uno = () => guion([nace(PLAZA_A), anda(...AL_BORDE), pica(1), anda([-31.8, 113.9]), canta(1, 0.3), anda([-34.2, 113.2]), { ...pica(1.4), mira: 0.7 }, canta(1.2, 0.3, true), anda([-36.6, 114.3]), pica(1.4), anda([-33.8, 114.6], [-31.2, 113.6]), canta(1, -0.2), pica(1), anda(...alReves(AL_BORDE), PLAZA_A)], op);
  return [{ crece: false, modelos: [['gallo', 2.15]], rec: recorrido([uno], 180, () => guion([{ nace: PLAZA_A }], { ciclo: 0 })), sombra: 1.6, pose: (o) => ({ ...o, vuela: 0, zancada: 34, pica: o.hace === 'pica' ? o.k : 0, canta: o.hace === 'canta' ? o.k * quiquiriqui(o.u) : 0 }) }];
}
/** Saca el pecho, canta y descansa: dos veces cada seis segundos. */
const quiquiriqui = (u) => { const v = u % 5.5; return v < 0.5 ? v * 2 : v < 2.6 ? 1 : v < 3.1 ? (3.1 - v) * 2 : 0; };
const huyeAlMonte = (v, op) => (o) => guion([{ nace: [o.x, o.y, o.z], ry: o.ry }, { anda: [...alReves(AL_BORDE).filter(([x]) => x > o.x + 0.8), PLAZA_A], v }], { ...op, ciclo: 0, falta: 0 });
function garrobo() {
  const op = { zancada: 0.88, giro: 5, acelera: 12, ciclo: 200, falta: 6 }, corre = (...via) => ({ anda: via, v: 3.6 }), sol = (para, mira1, m) => ({ para, mira: mira1, muestra: m });
  const uno = () => guion([nace(PLAZA_A), { fijo: 22, oculto: true }, corre(...AL_BORDE.slice(0, 2)), sol(0.35), corre(AL_BORDE[2], [-31.6, 113.7]), sol(1.6, 0.8), corre([-33.7, 112.6]), sol(3, 0.95, true), corre([-35.2, 114]), sol(2.2, 1.3), corre([-32.4, 114.4]), sol(1.4, 0.5), corre(...alReves(AL_BORDE), PLAZA_A)], op);
  return [{ crece: false, modelos: [['garrobo', 2.6]], rec: recorrido([uno], 200, huyeAlMonte(4.2, op)), sombra: 2.1, pose: (o) => ({ anda: o.anda, zanco: o.zanco, zancada: 34 }) }];
}
function zanates() {
  // Cada uno en su pedazo de plaza, para no estorbarse: donde baja y los dos sitios a los que pasea.
  const S = [[[-35.2, 112.4], [-35.9, 114.2], [-34.9, 114.6]], [[-33, 113.4], [-33.4, 115.2], [-32.4, 114.9]], [[-30.6, 114.5], [-29.5, 115.7], [-31.1, 115.6]]];
  const techo = [[-32.2, 5.28, 91.95], [-30.2, 5.3, 91.95], [-28.8, 4.9, 91.95]], atras = [[-30.4, 1.6, 85.6], [-27, 1.6, 86.4], [-24.6, 1.6, 86.8]], quieto = { brinca: true, rama: 1 };
  const uno = (i) => () => {
    const [s, a, b] = S[i], pasea = (p) => ({ anda: [p], v: 0.95 }), pica = (para, mira1, m) => ({ para, hace: 'pica', mira: mira1, muestra: m });
    // Por encima de los vecinos, y se posan viniendo del prado.
    const baja = { vuela: [s[0], altura(...s), s[1]], ry: -2.4, v: 7.5, por: [[s[0] + 3.4, 8, 100], [s[0] + 6.4, 7.2, 109], [s[0] + 6.6, 5, 115.4], [s[0] + 3.6, 2.6, 118]] }, sube = (p) => ({ vuela: techo[i], v: 8, por: [[p[0] + 2.4, 2.2, p[1] + 2.4], [p[0] + 5, 6, p[1] - 0.4], [techo[i][0] + 2, 8.6, 101]] });
    // De uno en uno: cuando uno sube, los otros dos se quedan comiendo.
    return guion([
      { nace: atras[i], ry: 0 }, { fijo: 0.2 + i * 2.6, oculto: true }, { vuela: techo[i] }, { fijo: 1.6, mira: 0.2, ...quieto },
      baja, pica(1.4, 0.8 - i * 0.4, true), pasea(a), pica(1), pasea(b), pica(1), { fijo: i * 14, hace: 'pica' },
      sube(b), { para: 0.9, mira: 0.2 + i * 0.3, ...quieto }, baja, pica(1), pasea(b), pica(0.6), { fijo: (2 - i) * 14 + i * 1.6, hace: 'pica' },
      sube(b), { fijo: 1.4, rama: 1 }, { vuela: atras[i] },
    ], { zancada: 0.48, giro: 3, ciclo: 200, falta: 5 });
  };
  const huye = (i) => (o) => guion([{ nace: [o.x, o.y, o.z], ry: o.ry }, { vuela: techo[i], por: o.y > 4 ? undefined : [[o.x, 5, o.z - 6]] }, { fijo: 0.5, rama: 1 }, { vuela: atras[i] }], { ciclo: 0 });
  return [0, 1, 2].map((i) => ({ crece: false, modelos: [['zanate', 1.45, i * 1.3 + 0.2]], rec: recorrido([uno(i)], 200, huye(i)), sombra: 1.05, pose: (o) => ({ ...o, zancada: 33, pica: o.hace === 'pica' ? o.k : 0 }) }));
}
/** El de la ceiba: toda la noche en su rama; cada cinco minutos va al tejado de la panadería y vuelve. */
const RAMA = [-36.55, 4.56, 93.2];
function tecolote() {
  const v = 6, techo = [-31, 5.3, 91.95], atras = [-27, 1.6, 85.8], quieto = (para, mira1, m) => ({ para, mira: mira1, rama: 1, brinca: true, muestra: m }), ida = { vuela: techo, v, por: [[-35.4, 4.9, 95.6], [-32.6, 6.6, 95]] }, vuelta = { vuela: RAMA, v, por: [[-32.2, 6.4, 95.4], [-35.2, 5.2, 96]] };
  const uno = () => guion([{ nace: atras }, { vuela: techo, v }, quieto(0.25, 0.2), vuelta, quieto(3, 0.2, true), ida, quieto(0.4, 0.1), vuelta, quieto(3, 0.3), ida, quieto(0.4, 0.4), vuelta, quieto(3, 0.1), ida, quieto(0.25, 0.2), { vuela: atras, v }], { ciclo: 900, falta: 5, giro: 3 });
  return [{ crece: false, modelos: [['buho', 1.5, 2.2]], rec: recorrido([uno], 900, () => guion([{ nace: atras }], { ciclo: 0 })), sombra: 0, pose: (o) => o }];
}

/**
 * Cada visita: sus modelos ([cuál, alto en metros, fase]), sus recorridos y lo que mide su sombra. `junta`: un solo modelo para varios (los
 * pericos). `pose`: lo que se le dice al modelo. `crece: false`: no se agranda con el claro en vertical.
 */
export const TROPA = {
  venado: (cual, L) => {
    const f = familia(L, cual === 'alto');
    return [['venada', 4.1, 0.7, f.ella, 2.7], ['cria', 2.55, 2.1, f.la, 1.7]].map(([k, mide, fase, donde, sombra]) => ({ modelos: [[k, mide, fase]], rec: ensayado(donde, f), sombra }));
  },
  bandada: (cual, L) => [{ modelos: [['bandada', 2.3]], recs: bandada(cual, L), sombra: 0.95, junta: (S, talla) => ({ aves: S, talla }) }],
  gallina, conejo, ardilla, rana, cusuco, perro, gato, torogoz, buho, colibri, abeja, mariposa,
  gallo, garrobo, zanates, tecolote,
};
