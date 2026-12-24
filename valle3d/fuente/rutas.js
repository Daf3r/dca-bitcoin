// (610) Por dónde anda cada animal, a qué se para y por dónde se va. Son guiones para andanzas.js; la tabla de quién hace qué, y por qué, está en
// docs/campamentos/610-los-animales-sueltos.md. Lo que se escribe «desde el claro» va en sus medidas, así vale para los dos encuadres.
import { guion, recorrido, rodea } from './andanzas.js';
import { familia } from './mascotas.js';
import { PALO, PRADO, RAMAS } from './prado.js';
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
  alto: { der: [-2, 17, 128], izq: [-128, 24, 104], izqLejos: [-150, 40, 40], derLejos: [40, 40, 60] },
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
/**
 * Cada visita: sus modelos ([cuál, alto en metros, fase]), sus recorridos y lo que mide su sombra. `junta`: un solo modelo para varios (los
 * pericos). `pose`: lo que se le dice al modelo. `crece: false`: no se agranda con el claro en vertical.
 */
// Los que todavía no tienen su recorrido: en su sitio de siempre.
const quieto = (k, alto, donde, ry, sombra) => (cual, L) => { const s = sitio(L), p = donde(s); return [{ modelos: [[k, alto]], rec: recorrido([() => guion([{ nace: p, ry }, { para: 1, muestra: true, rama: p[1] > altura(p[0], p[2]) + 0.1 ? 1 : 0 }], { ciclo: 300, falta: 0 })], 300, () => guion([{ nace: p }], { ciclo: 0, falta: 0 })), sombra, pose: () => undefined }]; };
const alto = (x, y, z) => (s) => { const [a, b] = s.en(x, z); return [a, s.y + y * s.e, b]; };
export const TROPA = {
  venado: (cual, L) => {
    const f = familia(L, cual === 'alto');
    return [['venada', 4.1, 0.7, f.ella, 2.7], ['cria', 2.55, 2.1, f.la, 1.7]].map(([k, mide, fase, donde, sombra]) => ({ modelos: [[k, mide, fase]], rec: ensayado(donde, f), sombra }));
  },
  buho: quieto('buho', 1.75, alto(-1.35, 0.78, -0.3), 0.1),
  gallina: quieto('gallina', 2, alto(0.1, 0, 0.1), 0.75, 1.5),
  colibri: quieto('colibri', 1.5, alto(0.43, 0.66, -0.19), 1.5),
  ardilla: quieto('ardilla', 1.75, alto(-1.35, 0.78, -0.2), 0.35),
  torogoz: quieto('torogoz', 2.6, alto(-1.79, 0.58, -0.04), 0.12),
  abeja: quieto('abeja', 1.05, alto(1.05, 1.3, 0.5), 0),
  mariposa: quieto('mariposa', 1.3, alto(1.53, 1.4, -0.11), 0.1),
  perro: quieto('perro', 2.4, alto(0, 0, -0.1), 0.16, 1.75),
  gato: quieto('gato', 1.95, alto(-1.35, 0.78, -0.3), 0.2),
  conejo: quieto('conejo', 2.1, alto(0.1, 0, 0), 0.3, 1.4),
  rana: quieto('rana', 1.75, alto(0.35, 0.19, 0.7), 0.12),
  cusuco: quieto('cusuco', 2.9, alto(0.2, 0, -0.1), 0.95, 2.2),
  bandada: (cual, L) => [{ modelos: [['bandada', 2.3]], recs: bandada(cual, L), sombra: 0.95, junta: (S, talla) => ({ aves: S, talla }) }],
};
export { atan2, cos, PRADO, rodea, sin };
