// (675) Lo que pone el pueblo cuando los tres hermanos andan entre sus casas. `reparten`: de 11:30 a 12:15, el cartero está delante de la ceiba y ellos le ayudan; la última carta es para la maestra, que la espera delante de su librería y se las lee. `comen`: de 12:15 a 13:30, la mesa y la banca frente a
// la panadería, y la panadera, que les guardó pan. Ellos se mueven aparte (tres.js), a la misma hora; mientras comen, otros tres de la plaza se van a almorzar a su casa: no se suma gente. `siestaTres` (677): de 13:30 a 15:00, la abuela en su
// banca con el chiquitín dormido, el cartero con el guía, y los oseznos bailando trompos con el de la camisita; la maestra, el de los globos y el músico duermen la suya en casa.
import { suelo } from './camina.js';
import { arma, EN_MANO } from './enseres.js';
import { trompos } from './enseres-dia.js';
import { TOMA as V } from './gestos.js';
import { ACTOS, vecinosEn } from './plaza-lugares.js';
import { CARTERO, delPan, HOJEA, LEE, lectura, MESA, PAN, PASA, RATOS, SIESTA } from './tres-lugares.js';
import { Modelo, paso } from './util.js';

const { max, sin } = Math, entre = (a, b, c, d, u) => paso(a, b, u) * (1 - paso(c, d, u)), REPARTO = [-38.75, 106.45], capas = (...l) => ({ capas: l.filter(([, k]) => k > 0.01) });

/** La mesa de dos tablas con el almuerzo: pupusas, curtido y fruta. El plato de la cabecera es el del más chico. */
function mesa() {
  const m = new Modelo(), w = MESA.largo, Y = MESA.tabla - 0.4;
  for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) for (const z of [-0.45, 0.45]) m.cil(0.08, 0.1, Y, '#7a4a2b', { x, y: Y / 2, z, n: 8 });
  m.bloque(w, 0.12, 1.4, '#b97d43', { y: Y, r: 0.05 }).caja(w * 0.98, 0.03, 0.74, '#fff4de', { y: Y + 0.07 });
  for (let i = 0; i < 9; i++) m.caja((w * 0.98) / 18, 0.032, 0.74, '#d9573a', { x: ((i + 0.25) / 9 - 0.5) * w * 0.98, y: Y + 0.071 });
  const plato = (x, z, k) => m.en({ x, y: Y + 0.09, z }, () => { m.torno([[0, 0], [0.3, 0], [0.4, 0.06], [0.37, 0.07], [0.28, 0.03], [0, 0.03]], '#ffffff', { n: 22 }); for (let i = 0; i < k; i++) m.cil(0.25, 0.26, 0.055, i % 2 ? '#e8b45c' : '#dca24a', { x: 0.03 * (i % 2), y: 0.06 + i * 0.056, z: 0.02 * i, n: 18 }).esfera(0.05, '#a86a2a', { x: 0.1, y: 0.09 + i * 0.056, z: 0.08, sy: 0.2, n: 7 }); });
  plato(-2.3, -0.24, 2);
  plato(0, -0.24, 3);
  plato(2.45, -0.24, 1);
  plato(3.42, 0.08, 1);
  m.en({ x: -1.15, y: Y + 0.09, z: 0.22 }, () => m.torno([[0, 0], [0.2, 0], [0.26, 0.42], [0.21, 0.42], [0.18, 0.06], [0, 0.06]], '#cfe8ea', { n: 18 }).cil(0.2, 0.18, 0.3, '#c2352f', { y: 0.2, n: 18 }));
  m.en({ x: 1.2, y: Y + 0.09, z: 0.2 }, () => { m.torno([[0, 0], [0.22, 0], [0.42, 0.18], [0.38, 0.2], [0.2, 0.05], [0, 0.05]], '#a8673c', { n: 20 }); for (const [x, y, z, c, r] of [[-0.14, 0.2, 0, '#f0a23a', 0.15], [0.13, 0.2, 0.07, '#d9452f', 0.14], [0.02, 0.21, -0.14, '#8fbf4a', 0.14], [0.02, 0.35, 0.02, '#f3c94a', 0.13]]) m.esfera(r, c, { x, y, z, n: 12 }); });
  return arma(m);
}
/** La banca, sin respaldo. */
function banca(w = 6.9) {
  const m = new Modelo(), y = MESA.asiento - 0.465, n = 2;
  for (let i = 0; i < n; i++) m.bloque(w, 0.13, 0.42, i % 2 ? '#c48a4e' : '#b97d43', { y, z: (i - 0.5) * 0.45, r: 0.05 });
  for (const x of [-w / 2 + 0.4, 0, w / 2 - 0.4]) m.bloque(0.14, y, 0.78, '#8a5230', { x, y: y / 2, r: 0.04 });
  return arma(m);
}
/** (761) Un banquito redondo, para las cabeceras de la mesa. */
function banquito(c) {
  const m = new Modelo(), y = MESA.asiento - 0.4;
  m.torno([[0, y - 0.13], [0.36, y - 0.13], [0.42, y - 0.09], [0.42, y - 0.03], [0.37, y], [0, y]], '#c48a4e', { n: 24 }).torno([[0.3, y], [0.37, y + 0.01], [0.33, y + 0.035], [0, y + 0.045]], c, { n: 24 });
  for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571; m.tubo([[0.2 * Math.cos(a), y - 0.1, 0.2 * sin(a)], [0.36 * Math.cos(a), 0, 0.36 * sin(a)]], 0.05, '#8a5230', { n: 6, tramos: 1 }); }
  m.torno([[0.24, 0.24], [0.3, 0.24], [0.3, 0.3], [0.24, 0.3]], '#b97d43', { n: 20 });
  return arma(m);
}

/** Con la patita de ese lado: palmaditas en la banca para que suba, y el abrazo al que se le duerme encima. */
const ARRULLA = { llama: { en: [47, 24, 8], dedos: [0.7, -0.35, 0.5], palma: [0, -1, 0.1], polo: [46, 34, -16] }, abraza: { en: [45, 40, 16], dedos: [0.75, 0.1, 0.6], palma: [-0.2, 0.2, -1], polo: [48, 40, -20] } };
/** @param {{ pieza: any, lleva: any, de: any, reloj: (t: number) => number, hoy: () => any, sombra: () => any, meta: (cual: string, cocina?: any) => any }} con `hoy().carta`, a qué hora pasa la última carta de una mano a otra (tres-plan.js); `sombra`, lo que hace el pueblo a esa hora cualquier otro día; `meta`, la fiesta de una meta */
export function conLosTres({ pieza, lleva, de, reloj, hoy, sombra, meta }, PISO) {
  const seg = (t) => ((reloj(t) % 86400) + 86400) % 86400;
  /** El cartero, junto al buzón: reparte lo que le queda y, de vez en cuando, los saluda. A la hora de la última carta se la da al de la camisita y saca otra de su bolsón. */
  const enElBuzon = [REPARTO[0], REPARTO[1], 0.35, (t, s) => {
    const h = seg(t), c = hoy().carta, w = c ? h - c.sale : -99, da = entre(-1.8, -0.7, 0.55, 1.5, w), busca = entre(1.3, 2.2, 2.9, 3.8, w), libre = 1 - entre(-3.4, -2.2, 4, 5.2, w), u = h % 19, k = entre(1, 1.7, 5, 5.8, u) * libre, lee = entre(8, 9, 15, 16, u) * libre;
    s.suelta(w > 0 && w < 2.5 ? 0 : 1);
    return { manos: [null, capas([CARTERO.da, da], [CARTERO.busca, busca])], saluda: k, brazo: -1, baja: 0.55 * lee + 0.3 * busca, gira: 0.55 * max(k, 1 - libre) * (1 - busca) + 0.2 * sin(t * 0.4) * (1 - lee) * libre, mece: 0.3 * sin(t * 0.9) };
  }, { suyo: true, y: suelo(...REPARTO) }];
  /** Ya acabó su ruta: mientras comen, les hace compañía. Hojea la correspondencia de mañana, les cuenta algo y se ríe con ellos. */
  const alMediodia = [-42.2, 100.5, 0.5, (t) => {
    const u = seg(t) % 31, cuenta = entre(1, 1.9, 6.4, 7.3, u), rie = entre(6.6, 7.3, 9.6, 10.5, u), hojea = entre(13, 14, 24, 25, u);
    return { manos: [capas([V.abre, cuenta * (0.7 + 0.3 * sin(t * 2.6))], [V.panza, rie]), capas([CARTERO.busca, hojea], [V.panza, rie])], saluda: 0, gira: 0.3 * (cuenta + rie) - 0.1 * hojea, baja: 0.42 * hojea, mece: 0.25 * sin(t * 0.8) * (1 - rie) + 0.5 * rie * sin(t * 6.6) };
  }];
  /** La maestra: lee su libro delante de la librería. Cuando le traen la carta la toma, se la lee a los tres y la guarda entre las páginas. */
  const enSuPuerta = [-21.2, 100.6, -0.2, (t, s) => {
    const c = hoy().carta, u = c ? seg(t) - c.c0 : -99;
    if (!c || u < -8 || u > c.dura + 3) return {};
    const l = lectura(u, c.dura), v = paso(-6, -4.6, u) * (1 - paso(c.dura, c.dura + 1.6, u)), q = c.llega - c.c0, toma = entre(q - 1.5, q - 0.4, q + 0.5, q + 1.5, u), mano = paso(q + 0.5, q + 1.5, u) * l.mano * (1 - l.saca), alza = entre(6.4, 7.2, 8.6, 9.4, l.w) + l.rien, lee = l.lee * (1 - alza);
    s.obj.rotation.y = -0.2 + 0.42 * v;
    // Lee, levanta la vista para verlos y sigue; al final se ríen los cuatro.
    return { manos: [null, capas([PASA.toma, toma], [HOJEA, l.saca], [LEE, mano * (1 - toma)])], saluda: 0, gira: v * (0.45 - 0.3 * lee), baja: 0.36 * lee + 0.24 * l.saca, cielo: 0.05 * v, mece: 0.25 * sin(t * 0.9) + 0.5 * l.rien * sin(t * 6), ladea: 0.05 * lee * sin(t * 1.9) + 0.08 * l.piden };
  }, { suyo: true }];
  /** La mesa con su banca y sus dos banquitos. */
  const servida = () => [pieza('mesa de los tres', mesa, MESA.x, PISO, MESA.z), pieza('banca de los tres', banca, MESA.x, PISO, MESA.z - 1.95), ...Object.entries(MESA.bancos).map(([q, [x, z]]) => pieza(`banquito ${q}`, () => banquito(q === 'peque' ? '#2fb3bb' : '#d9573a'), x, PISO, z))];
  /** Festeja sin moverse de su sitio, encima de lo que estuviera haciendo: los brazos arriba y brincos enteros. `f`, para que no brinquen todos a la vez; `trae`, si lleva algo en las manos. */
  const festeja = (f, hace, trae = false) => (t, s) => {
    const h = hace?.(t, s) ?? {}, k = paso(0.5 + f, 1.3 + f, t), p = (t - 1.2 - f) * 1.6;
    return { ...h, manos: trae ? h.manos : [0, 1].map((i) => capas(...(h.manos?.[i]?.capas ?? []).map(([q, w]) => [q, w * (1 - k)]), [V.sube, k * (0.75 + 0.25 * sin(t * 5 + i + f * 7))])), saluda: 0, baja: (h.baja ?? 0) * (1 - k), gira: (h.gira ?? 0) * (1 - k), cielo: 0.4 * k, mece: 0.5 * sin(t * 2.4 + f * 5), brinca: p > 0 && Math.floor(p) % 3 < 2 ? p % 1 : 0, propio: true };
  };
  // ── La siesta ──
  /** La abuela: espera de pie a que salga la banca, se sienta, y con una patita arrulla al chiquitín hasta que se duerme; después cabecea ella también. Se levanta cuando él ya se fue. */
  const enSuBanca = [...SIESTA.abuela, (t, s) => {
    const { c0, dura } = hoy().ratos?.siesta ?? { c0: seg(t), dura: 9e3 }, c = seg(t) - c0, k = paso(SIESTA.sienta, SIESTA.sienta + 1.6, c) * (1 - paso(dura + 8, dura + 9.6, c)), [x, z] = SIESTA.abuela, y1 = MESA.asiento - 0.115 * s.alto, con = entre(96, 97.4, dura - 9, dura - 7.6, c), ve = entre(97, 99, 170, 176, c), nana = con * (1 - paso(1500, 1520, c)), duerme = paso(1500, 1520, c) * (1 - paso(dura - 70, dura - 62, c)), llama = entre(SIESTA.sienta + 6, SIESTA.sienta + 7, 93, 95, c);
    s.obj.position.set(x, PISO + (y1 - PISO) * k + 1.7 * k * (1 - k), z + (SIESTA.banca[1] - z) * k);
    // Le da palmaditas a la banca para que suba; ya con él encima lo abraza y lo mece.
    return { sienta: k, patalea: 0.08, ladea: 0.1 * con, gira: 0.5 * ve + 0.35 * llama + 0.12 * sin(t * 0.23) * con * (1 - ve), baja: 0.24 * ve + duerme * (0.34 + 0.05 * sin(t * 0.9)), duerme, mece: (0.32 * nana + 0.12) * sin(t * 1.1) * (1 - duerme), saluda: 0,
      manos: [capas([V.reposa, 0.85 * k * (1 - con)], [V.panza, con]), capas([V.reposa, k * (1 - con) * (1 - llama) * 0.85], [ARRULLA.llama, llama * (0.8 + 0.2 * sin(t * 6))], [ARRULLA.abraza, con])] };
  }];
  /** El cartero: le pasa el paquete al guía para que le ayude; le dice que no lo sacuda, y se ríen. */
  const conSuPaquete = [-21.8, 104.6, -0.4, (t, s) => {
    const { c0, dura } = hoy().ratos?.siesta ?? { c0: 0, dura: 0 }, { toma, deja } = RATOS.siesta.paquete, z = seg(t) - c0, q = dura - z, trae = max(1 - paso(toma + 0.4, toma + 1.2, z), 1 - paso(deja - 1.2, deja - 0.4, q)), da = max(entre(toma - 1.6, toma - 0.6, toma + 0.8, toma + 1.7, z), entre(deja - 1.8, deja - 0.8, deja + 0.7, deja + 1.6, q)), c = z - toma - 3, u = ((c % 26) + 26) % 26, si = c > 0 && q > deja + 5, ve = si ? entre(1.4, 2.4, 14, 15, u) : 0, no = si ? entre(8.6, 9.4, 13, 13.8, u) : 0, rie = si ? entre(16.2, 16.8, 19.6, 20.4, u) : 0, hola = si ? entre(21, 21.7, 24.4, 25.2, u) : 0;
    s.obj.rotation.y -= 0.7 * da;
    return { manos: [capas([V.caja, trae], [V.abre, 0.75 * no], [V.panza, rie]), capas([V.caja, trae], [V.panza, rie])], saluda: hola, brazo: 1, gira: -0.3 * da - 0.6 * ve + 0.4 * no * sin(t * 5.2) - 0.3 * rie, mece: 0.25 * sin(t * 0.8) * (1 - rie) + 0.7 * rie * sin(t * 7.4), baja: 0.12 * ve };
  }, { suyo: true }];
  /** Los oseznos con los trompos: lanza uno y el otro mira. */
  const conTrompo = (f) => (t) => { const u = (((t + f) % 12) + 12) % 12, k = entre(0.4, 1.2, 1.5, 2.4, u), mira = entre(2.8, 3.6, 8.4, 9.2, u), b = u > 9.4 && u < 10.64; return { manos: [capas([V.junta, 1 - 0.4 * k]), capas([V.junta, 1 - k], [V.brindis, k])], baja: 0.25 * k + 0.6 * mira, prepara: 0.45 * mira, brinca: b ? ((u - 9.4) % 0.62) / 0.62 : 0, mece: 0.4 * sin(t * 1.5) * (1 - mira) }; };
  const laBanca = () => pieza('banca de la siesta', () => banca(SIESTA.largo), SIESTA.banca[0], PISO, SIESTA.banca[1]);
  let bailan = null, suPaquete = null;
  const enLaSiesta = () => ({
    fuera: ['maestra', 'globero', 'musico'],
    // Los tres llegan antes: quien viene los rodea.
    rodean: () => Object.entries(RATOS.siesta.estan).map(([q, [x, z]]) => [x, z, q === 'guia' ? 1.9 : 1.6]),
    // (684) En diciembre, donde se ponían está el portal: se corren al lado de los trompos. La panadera, que quedaría detrás de ellos, también se va a dormir la siesta.
    aparta: { cartero: [-27.3, 104.3], panadera: null }, // (726) un metro más a la izquierda: el techo del portal, medido como es, le tapaba más de media cara
    estan: { abuela: enSuBanca, cartero: conSuPaquete, osezno: [-33.1, 106, 0.05, conTrompo(0)], osezna: [-30.5, 107.6, -0.75, conTrompo(6)] },
    saca: () => [laBanca(), bailan = pieza('trompos de los tres', trompos, SIESTA.trompos[0], PISO, SIESTA.trompos[1])],
    lleva: () => [suPaquete = lleva('cartero', 'paquete de la siesta', 1, () => EN_MANO.caja('#c98d4b', '#fff1dc'), V.caja)],
    // Mientras lo tiene el guía, o va de uno a otro, lo dibuja tres-utiles.js.
    mueve(t) {
      bailan?.userData.gira(t);
      const c = seg(t) - (hoy().ratos?.siesta?.c0 ?? 0), q = (hoy().ratos?.siesta?.dura ?? 0) - c, { toma, deja } = RATOS.siesta.paquete;
      if (suPaquete) { suPaquete.visible = c < toma || q < deja - 0.8; de.cartero.paquete = suPaquete; }
    },
  });
  return {
    reparten: () => {
      // La abuela mira la llegada desde la otra sombra. Deja libre el paso entre el farol y la ceiba.
      const s = sombra(), abuela = [-41.8, 95.9, 0.36, ...s.estan.abuela.slice(3)];
      // (941) Si venían de lo suyo en la plaza, ellos llegan primero, y el cartero les da la vuelta.
      return { ...s, rodean: (de) => (ACTOS[de] ? Object.entries(RATOS.cartero.estan).map(([q, [x, z]]) => [x, z, q === 'guia' ? 1.9 : 1.6]) : s.rodean?.(de) ?? []), estan: { ...s.estan, abuela, cartero: enElBuzon, maestra: enSuPuerta } };
    },
    /** (680) En el reino las cartas se reparten en la calle del castillo: en la plaza, lo de siempre, sin el cartero. */
    arribaCartas: () => { const s = sombra(), { cartero: _, ...estan } = s.estan; return { ...s, estan, fuera: [...(s.fuera ?? []), 'cartero'] }; },
    comen: () => ({
      fuera: ['globero', 'osezno', 'osezna', 'abuela'],
      estan: {
        cartero: alMediodia,
        // Saca un pan de la canasta, se lo echa al guía y los mira comer. (763) Un paso a la derecha y atrás: junto a la mesa, el más chico le tapaba la boca y su canasta le rozaba la colita.
        panadera: [-26.55, 102.05, -0.8, (t) => {
          const { c0, dura } = hoy().ratos?.comen ?? { c0: 0, dura: 0 }, { w } = delPan(seg(t) - c0, dura), saca = w < 0 ? 0 : entre(0.2, 0.9, 1.5, 2.2, w), da = w < 0 ? 0 : entre(1.7, PAN.da - 0.9, PAN.da + 0.6, PAN.da + 1.5, w), rie = entre(9, 9.8, 13, 14, w);
          return { manos: [{ capas: [[V.junta, max(0.02, 1 - da) * (1 - saca)], [V.vaso, saca * (1 - da)], [PASA.echa, da]].filter(([, k]) => k > 0.01) }, null], baja: 0.45 * saca, cielo: 0.12 * da, gira: 0.1 * sin(t * 0.4) * (1 - da) - 0.5 * da - 0.15 * rie, ladea: 0.08 * rie, mece: 0.25 * sin(t * 1.1) + 0.3 * rie * sin(t * 5), saluda: 0 };
        }, { suyo: true }],
      },
      saca: servida,
    }),
    siestaTres: enLaSiesta,
    /**
     * La fiesta de una meta (de 6 a 24 segundos) cuando ellos andan entre las casas: nadie desaparece. Si reparten, el cartero y la maestra la celebran con ellos, cada uno donde está, y los demás hacen la rueda. Si comen, la
     * mesa se queda y el pueblo llega a los lados: así se les ve la cara a los tres.
     */
    meta(cual, cocina) {
      const g = meta(cual, cocina), con = hoy().turno;
      if (cocina) return g;
      if (con === 'reparten') return { ...g, estan: { ...g.estan, cartero: [...enElBuzon.slice(0, 3), festeja(0.4, null, true), enElBuzon[4]], maestra: [...enSuPuerta.slice(0, 3), festeja(0.2, enSuPuerta[3], true), enSuPuerta[4]] } };
      // En la siesta cada quien se queda donde estaba, con lo suyo, y lo celebra ahí; los que dormían en su casa y la panadera llegan a los lados y al fondo.
      if (con === 'siestaTres') {
        const en = ([x, z, ry, hace], f, suyo) => [x, z, ry, festeja(f, suyo ? hace : null, suyo)];
        return { ...g, rodean: enLaSiesta().rodean, aparta: { ...enLaSiesta().aparta, panadera: [-35.4, 99.8] }, estan: {
          abuela: en(enSuBanca, 0.1, true), cartero: en(conSuPaquete, 0.4, true), osezno: [-33.1, 106, 0.05, festeja(0.5)], osezna: [-30.5, 107.6, -0.4, festeja(0.3)],
          musico: [-50.4, 102.4, 0.35, (t) => ({ toca: 1, mece: sin(t * 3), propio: true })], panadera: [-29.2, 101.6, -0.05, festeja(0)], maestra: [-42.3, 107.3, 0.3, festeja(0.2)], globero: [-53.6, 105.6, 0.4, festeja(0.35)], // (el pescador sigue en su muelle: llegaba cuando ya se acababa, y le pasaba por delante al cartero)
        }, saca: () => [...g.saca(), laBanca()] };
      }
      // (941) En lo suyo de la plaza, igual: quien los estaba viendo lo celebra ahí, y los demás en su lugar de siempre, sin soltar lo que llevan.
      const suyos = vecinosEn(con, String(hoy().hoy));
      if (suyos) {
        const brinca = (f) => (t, s) => { const { cielo, mece, brinca: b } = festeja(f)(t, s); return { cielo, mece, brinca: b }; }, toca = (t) => ({ toca: 1, mece: sin(t * 3) });
        return { ...g, estan: { musico: [0, 0, 0, toca, { casa: true }], ...Object.fromEntries(['abuela', 'panadera', 'globero', 'maestra'].map((q, i) => [q, [0, 0, 0, brinca(0.13 * i), { casa: true }]])), ...Object.fromEntries(Object.entries(suyos).map(([q, [x, z, ry]], i) => [q, [x, z, ry, q === 'musico' ? toca : festeja(0.1 + 0.15 * i)]])) } };
      }
      if (con !== 'comen') return g; // (aquí tampoco viene el pescador, por lo mismo)
      return { ...g, estan: { cartero: [-42.2, 100.5, 0.3, festeja(0.4)], abuela: [-39, 99.4, 0.24, festeja(0.1)], osezna: [-41.4, 105.6, 0.2, festeja(0.3)], musico: [-50.4, 102.4, 0.35, (t) => ({ toca: 1, mece: sin(t * 3), propio: true })], panadera: [-26.55, 102.05, -0.3, festeja(0)], osezno: [-23.8, 105.4, -0.15, festeja(0.5)], maestra: [-23.4, 100.9, -0.2, festeja(0.2, null, true)], globero: [-20.6, 102, -0.35, festeja(0.35)] }, saca: () => [...g.saca(), ...servida()] };
    },
  };
}
