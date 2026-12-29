// (600) ¿Dónde está el gato? Cada día amanece en otro sitio, y ahí se queda: en un tejado, en la barca, dormido en el toldo de la fruta. Qué
// escondite toca lo dice la app (`gato.js: dondeEstaElGato`); los días de banca lo mueve mascotas.js, como siempre. Si lo tocan, brinca o,
// si duerme, abre los ojos y levanta la cabeza. (610) Si le toca estar en otra parte, se va de un brinco y a pie, y vuelve por el mismo lado.
import * as T from 'three';
import { DE_PASO, ESCONDITES as SUYOS } from '../../app/static/gato.js';
import { animal } from './animales.js';
import { alCallejon, delCallejon, FONDO } from './mascotas.js';
import { GATO } from './mundo.js';
import { PISO, TECHOS } from './pueblo.js';
import { gatoDelQuiosco } from './quiosco.js';
import { altura } from './terreno.js';
import { paso } from './util.js';
import { irse, llegar, vaiven } from './vaiven.js';

// En el reino se entra al quiosco por una rampa baja. También el gato pisa la tarima de su mundo.
const kiosco = gatoDelQuiosco(PISO, SUYOS.kiosco.en);
const ESCONDITES = { ...SUYOS, ...DE_PASO, kiosco: { ...SUYOS.kiosco, en: kiosco.en } };
const ALTO = 1.75, DURA = 1.9, salta = (p, alto = 0.5, aire = 0.6) => ({ brinca: [p], largo: 99, alto, aire, pausa: 0.05 }), anda = (v, ...via) => ({ anda: via, v }), suelo = ([x, z]) => [x, altura(x, z), z];
/** (656) Los que son un tejado: de qué casa, y cuánto se pone por encima de su cumbrera y de su faldón. La altura sale del techo, que cambia de un mundo a otro. */
const ENCIMA = { tejado: ['panaderia', 0.12, 0.284], rosada: ['rosada', 0.089, 0.26] };
/** Su sitio: el de la app o, si en este mundo ese lugar queda en otra parte, el del mundo. */
const sitioDe = (id) => {
  const s = ESCONDITES[id];
  if (GATO[id]) return { ...s, en: GATO[id].en };
  if (!ENCIMA[id]) return s;
  const [casa, sube] = ENCIMA[id], [x, , z, ry] = s.en;
  return { ...s, en: [x, TECHOS[casa].cumbre + sube, z, ry] };
};
/** El primer brinco desde un tejado: al alero de atrás, a dos metros de la cumbrera. */
const alAlero = (id) => { const [casa, , sube] = ENCIMA[id], [x, , z] = ESCONDITES[id].en; return [x, TECHOS[casa].cumbre - 2 * TECHOS[casa].cuesta + sube, z - 2]; };
/** El monte de este lado de la laguna. */
const MONTE = [[22.4, 111.3], [25.6, 110.9]];
/**
 * Por dónde se va de cada escondite, y por dónde vuelve. `baja`: los brincos hasta donde ya se pisa ([x, y, z]); `via`: por dónde sigue a pie; sin
 * `via`, por la plaza al callejón. `saltos` fija la altura de cada brinco en los pasos estrechos.
 * `llano`: a qué altura se pisa, si no es la del terreno. En verano la barca espera en el remanso, y de ahí se baja a la arena.
 */
const REMANSO = { baja: [[24.4, 0.15, 99.4]], via: [[22.6, 102.6], [21.2, 106], [19.6, 109.4], ...MONTE], v: 3.2 };
const SALE = {
  puesto: {}, ceiba: {}, maceta: {},
  fuente: { baja: [[-44.7, PISO, 108.1]] },
  kiosco,
  toldo: { baja: [[-27.1, PISO, 97.3]] },
  tejado: { baja: [null, [-30.35, 0.42, 87.6]], via: [] }, // el primero, al alero (alAlero)
  rosada: { baja: [null, [-22.2, 1.18, 64.6]], via: [] },
  estacion: { baja: [[39.4, 21.84, 30], [42, 19.72, 26.9]], via: [] },
  cabana: { via: [[-4.6, 48], [-3.3, 46.6], [-3.3, 44], [-4.9, 42.6], [-7.2, 42.6]], llano: 10.12 },
  muelle: { via: [[46.6, 95.3], [48.4, 95.6], [51.6, 97.4], [55, 99.6], [59, 101]] },
  milpa: { via: [[17, 105.4], [19.6, 109.4], ...MONTE] },
  mural: { baja: [[24.5, altura(24.5, 67.9), 67.9]], via: [[21.4, 67.6], [17.4, 68.4], [14.4, 69.2]] },
  barca: { baja: [[30, 0.27, 98], [27.2, 0.37, 101]], via: [[26.3, 103], [21.6, 106], [19.6, 109.4], ...MONTE], v: 3.2 },
};
/** Los brincos con que baja de un escondite hasta donde ya se pisa. */
export const brincosDe = (id) => ((GATO[id] ?? SALE[id]).baja ?? []).map((p) => p ?? alAlero(id));
/** @param {{ barca: import('three').Object3D, gente?: () => number[][] }} donde lo que se mueve y lo lleva encima, y quién anda por la plaza */
export function escondite({ barca, gente = () => [] }) {
  const G = new T.Group(); G.name = 'escondido';
  const hechos = new Map(), cabeza = new T.Vector3(), V = new T.Vector3(), casa = { x: 0, y: 0, z: 0, ry: 0, sienta: 1, vuela: 0 }, op = { zancada: 1.05, giro: 4.2 };
  let id = 'banca', quiere = 'banca', toque = -99, se = false, salto = 0, golpe = true, va = null;
  const dame = (cual, alto = ALTO) => {
    if (!hechos.has(cual)) { const a = animal(cual, { alto, fase: 0.4 }); a.obj.visible = false; G.add(a.obj); hechos.set(cual, a); }
    return hechos.get(cual);
  };
  /** Dónde está su sitio ahora mismo: la barca se mece. */
  const mira = () => {
    const s = sitioDe(id);
    if (!s.sobre) return Object.assign(casa, { x: s.en[0], y: s.en[1], z: s.en[2], ry: s.en[3] });
    barca.updateMatrixWorld();
    barca.localToWorld(V.set(s.en[0], s.en[1], s.en[2]));
    return Object.assign(casa, { x: V.x, y: V.y, z: V.z, ry: s.en[3] + barca.rotation.y });
  };
  const muda = () => {
    for (const a of hechos.values()) a.obj.visible = false;
    id = quiere;
    const s = sitioDe(id);
    if (!s?.en) { va = null; return; }
    const plan = () => {
      const enArena = s.sobre && casa.x < 29.4, { via, llano, v = 2.3, saltos } = enArena ? REMANSO : (GATO[id] ?? SALE[id]), baja = enArena ? REMANSO.baja : brincosDe(id), c = [casa.x, casa.y, casa.z], pie = baja.at(-1) ?? c;
      const lejos = (p, i) => { const q = baja[i - 1] ?? c; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
      return { baja, via, llano, v, c, saltos, a: [pie[0], pie[2]], brincos: baja.map((p, i) => salta(p, saltos?.[i] ?? (i ? 0.35 : 0.5), 0.4 + 0.07 * lejos(p, i))) };
    };
    va = vaiven({
      casa,
      ida: (d) => { const { brincos, via, llano, v, a } = plan(); return irse(d, [...brincos, ...(via ? (via.length ? [{ ...anda(v, ...via), llano }] : []) : [alCallejon(a, gente())])], op); },
      vuelta: () => {
        // Al volver se salvan los mismos obstáculos en orden inverso.
        const { baja, via, llano, v, c, saltos, a } = plan(), sube = [...baja.slice(0, -1).reverse(), c].map((p, i, l) => salta(p, saltos?.[l.length - 1 - i] ?? (i < l.length - 1 ? 0.4 : 0.55), 0.62)), atras = via && [...via].reverse();
        const nace = !via ? FONDO : via.length ? (llano ? [atras[0][0], llano, atras[0][1]] : suelo(atras[0])) : baja.at(-1);
        const camina = !via ? [delCallejon(a, gente())] : via.length ? [{ ...anda(v, ...atras.slice(1), a), llano }] : [];
        return llegar(nace, [...camina, ...(baja.length ? sube : [])], casa.ry, op);
      },
    });
  };
  return {
    grupo: G,
    /** @param {string} [cual] el escondite de hoy; sin él, la banca. `deUna`: sin verlo irse ni llegar. */
    pon(cual = 'banca', deUna = false) {
      quiere = ESCONDITES[cual] ? cual : 'banca';
      if (deUna) { muda(); golpe = true; }
    },
    /** `claro`: está de visita allá. `lluvia`: si llueve, no se queda donde se moja. `banca`: por dónde anda, los días que no se esconde. */
    mueve(t, { claro, lluvia, banca, yaEsta = false }, sombra) {
      const u = (t - toque) / DURA, vivo = u >= 0 && u < 1;
      let s = ESCONDITES[id];
      salto = 0;
      if (va) for (const a of hechos.values()) a.obj.visible = false;
      if (!va) {
        // En la banca lo lleva mascotas.js; cuando se fue, ya puede ir al escondite nuevo.
        if (quiere !== id && !banca) { muda(); s = ESCONDITES[id]; if (va && !golpe && !yaEsta) va.mueve(t, false, casa, true); }
        if (!va) {
          salto = vivo && banca ? 0.42 * Math.sin(Math.PI * Math.min(1, u / 0.3)) : 0;
          se = Boolean(banca); golpe = false;
          if (se) cabeza.set(banca.x, banca.y + salto + 1.25, banca.z);
          return;
        }
      }
      mira();
      const d = va.mueve(t, quiere === id && !claro && !(lluvia > 0.05 && !s.techo), casa, golpe || yaEsta);
      golpe = false;
      se = Boolean(d);
      if (!d) { if (quiere !== id) { muda(); if (va) va.mueve(t, false, casa, true); } return; }
      // Dormido, primero levanta la cabeza; y al volver se acomoda y la baja.
      const enCasa = va.modo === 'esta' || va.modo === 'espera', duerme = s.pose && (enCasa || d.hace === 'levanta' || d.hace === 'sienta'), a = dame(duerme ? 'gatoDuerme' : d.sienta > 0.985 ? 'gato' : 'gatoAnda', duerme ? ALTO * 0.94 : ALTO);
      salto = vivo && enCasa && !s.pose ? 0.42 * Math.sin(Math.PI * Math.min(1, u / 0.3)) : 0;
      a.obj.visible = true;
      a.obj.position.set(d.x, d.y + salto, d.z);
      a.obj.rotation.set(duerme ? s.inclina ?? 0 : enCasa && s.sobre ? barca.rotation.x : 0, d.ry, enCasa && s.sobre ? barca.rotation.z : 0, 'YXZ');
      const brinca = d.salto > 0 ? Math.sin(d.salto * Math.PI) * 0.9 : 0;
      a.anima(t, { despierta: enCasa ? (vivo ? paso(0, 0.18, u) * (1 - paso(0.8, 1, u)) : 0) : 1 - d.sienta, anda: Math.max(d.anda ?? 0, brinca), zanco: brinca ? 0.25 : d.zanco, sienta: d.sienta });
      a.obj.updateWorldMatrix(true, false);
      a.obj.localToWorld(cabeza.set(...(duerme ? [17, 34, 18] : [0, 72, 6])));
      if (!duerme && !(s.sobre && enCasa)) sombra({ position: { x: d.x, y: d.y, z: d.z } }, 1.2 * (1 - 0.8 * salto) * (1 - 0.7 * brinca));
    },
    toca(t) { toque = t; },
    get salto() { return salto; },
    /** Dónde tiene la cabeza, o nulo si ahora no se ve. */
    get cabeza() { return se ? cabeza : null; },
    /** Dónde se sienta. */
    get pies() { return [casa.x, casa.y, casa.z]; },
    get cual() { return id; },
    get quiere() { return quiere; },
    get modo() { return va?.modo ?? 'banca'; },
  };
}
