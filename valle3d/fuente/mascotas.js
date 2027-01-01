// El perro y el gato de la plaza (campamento 468). El perro cuida la entrada hasta que pasa el cartero: lo alcanza, lo sigue, se sienta a su
// lado cuando se para a saludar y al rato vuelve a su sitio. El gato se baja de la banca, va a sentarse junto a la abuela y regresa.
// Su paseo se ensaya entero una sola vez, al armar el valle, y se guarda: así, en cada instante del reloj están siempre en el mismo sitio.
import * as T from 'three';
import { animal } from './animales.js';
import { metido } from './camina.js';
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, paso, tope } from './util.js';
import { irse, llegar, porLaPlaza, vaiven } from './vaiven.js';

const DT = 1 / 30, CAMPOS = ['x', 'y', 'z', 'ry', 'anda', 'zanco', 'sienta', 'pasta', 'brinca'], K = CAMPOS.length;
const cerca = (a, b) => { const d = (a - b) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };

/** Un animal que se mueve por el suelo: arranca, frena, gira antes de andar y se sienta cuando lleva un rato quieto. */
function andarin({ x, z, ry, sentado = 1 }, { giro = 5, acelera = 5, zancada }) {
  const a = { x, y: 0, z, ry, v: 0, zanco: 0, sienta: sentado, anda: 0, pasta: 0, brinca: 0 };
  /** Un paso hacia (x, z), como mucho a `v`; ya ahí, mira hacia `mira` y, con `sienta`, se sienta. Devuelve lo que falta. */
  a.va = (px, pz, v, { mira, sienta = false, llega = 0.12 } = {}) => {
    const dx = px - a.x, dz = pz - a.z, d = Math.hypot(dx, dz), quiere = d > llega && a.sienta < 0.12 ? Math.min(v, Math.sqrt(2 * acelera * 0.55 * Math.max(0, d - llega * 0.6))) : 0;
    const rumbo = d > llega ? Math.atan2(dx, dz) : (mira ?? a.ry), falta = cerca(rumbo, a.ry), va = quiere * Math.max(0, Math.cos(falta)) ** 1.5;
    a.v += tope(va - a.v, -acelera * 1.6 * DT, acelera * DT);
    const g = a.sienta < 0.3 ? tope(falta * 7, -giro, giro) * DT : 0;
    a.ry += g;
    a.x += Math.sin(a.ry) * a.v * DT;
    a.z += Math.cos(a.ry) * a.v * DT;
    // Girar en el sitio también se hace con las patas.
    a.zanco += (a.v * DT + Math.abs(g) * 0.35) / zancada;
    a.anda += (Math.min(1, a.v / 0.7 + Math.abs(g / DT) * 0.22) - a.anda) * Math.min(1, DT * 12);
    const abajo = sienta && d <= llega * 2.2 && a.v < 0.12 && Math.abs(falta) < 0.12;
    a.sienta = tope(a.sienta + (abajo ? 1.7 : -2.4) * DT, 0, 1);
    return d;
  };
  return a;
}
/** Ensaya un ciclo entero y lo guarda. `haz(t, a)` decide qué hace en cada instante; al acabar vuelve al segundo `desde` (lo de antes pasa una vez); con `null` no vuelve a empezar. */
function ensaya(dura, a, haz, desde = 0) {
  const N = Math.round(dura / DT), D = new Float32Array((N + 1) * K);
  for (let i = 0; i <= N; i++) {
    haz(i * DT, a);
    D.set(CAMPOS.map((c) => a[c]), i * K);
  }
  // El final se acomoda al principio, para que al volver a empezar no dé un saltito.
  const de = Math.round((desde ?? 0) / DT), M = Math.round(1.6 / DT);
  for (const c of desde === null ? [] : ['x', 'y', 'z', 'ry']) {
    const k = CAMPOS.indexOf(c), falta = c === 'ry' ? cerca(D[de * K + k], D[N * K + k]) : D[de * K + k] - D[N * K + k];
    for (let i = 0; i <= M; i++) D[(N - M + i) * K + k] += falta * paso(0, 1, i / M);
  }
  const o = { x: 0, y: 0, z: 0, ry: 0, anda: 0, zanco: 0, sienta: 1, pasta: 0, brinca: 0 }, ciclo = dura - (desde ?? 0);
  return (t) => {
    const s = desde === null ? tope(t, 0, dura) : t < desde ? Math.max(0, t) : desde + ((((t - desde) % ciclo) + ciclo) % ciclo), u = (s / dura) * N, i = Math.min(N - 1, Math.floor(u)), f = u - i;
    CAMPOS.forEach((c, k) => { o[c] = mezcla(D[i * K + k], D[(i + 1) * K + k], f); });
    o.sienta = paso(0, 1, o.sienta);
    return o;
  };
}

/** (817) El 5 y el 6 de enero los Reyes ya van por donde se sienta el perro, y les tapaba la cara: esos días los sigue desde atrás. */
const PERRO = { x: -29.6, z: 111.4, ry: -0.3 }, CON_REYES = { x: -34.4, z: 111.9, ry: 0.75 }, YA_LLEGAN = 0.85, GATO = { x: -42.05, z: 98.42, ry: 0.12 }, BANCA = 0.67;
/**
 * El perro. `cartero(t)` da { x, z, dx, dz, parado } y se repite cada `vuelta` segundos: sale cuando lo ve pasar cerca, lo sigue algo más de
 * una vuelta y se queda en su sitio cuando vuelve a pasar.
 */
export function paseoDelPerro(cartero, vuelta, casa = PERRO) {
  // Cuándo pasa más cerca de su sitio.
  let junto = 0, d0 = 1e9;
  for (let t = 0; t < vuelta; t += 0.1) { const c = cartero(t), d = Math.hypot(c.x - casa.x, c.z - casa.z) + (c.parado > 0.1 ? 3 : 0); if (d < d0) [junto, d0] = [t, d]; }
  const sale = junto + 0.2, vuelve = junto + 2 * vuelta - 1.2, a = andarin(casa, { zancada: 1.3 });
  let lado = 1, quieto = false;
  return ensaya(vuelta * 4, a, (t) => {
    if (t < sale || t > vuelve) { a.va(casa.x, casa.z, 2.4, { mira: casa.ry, sienta: true }); return; }
    const c = cartero(t), para = c.parado > 0.25;
    // Cuando se para, el perro se pone a su lado, del que ya pasó (así no le estorba al seguir), y mira a quien mira.
    if (para && !quieto) lado = c.dx > 0 ? -1 : 1;
    quieto = para;
    const px = para ? c.x + lado * 2.05 : c.x - c.dx * 2.35, pz = para ? c.z + 0.35 : c.z - c.dz * 2.35;
    a.va(px, pz, para ? 2 : 3.1, { mira: para ? -0.1 - lado * 0.35 : Math.atan2(c.dx, c.dz), sienta: para, llega: para ? 0.16 : 0.3 });
    // Nunca encima del cartero.
    const ex = a.x - c.x, ez = a.z - c.z, e = Math.hypot(ex, ez);
    if (e < 1.7) { a.x = c.x + (ex / e) * mezcla(e, 1.7, 0.2); a.z = c.z + (ez / e) * mezcla(e, 1.7, 0.2); }
  });
}
/** El gato: salta de la banca, se sienta a un lado de la abuela, luego al otro, y vuelve a subir. */
export function paseoDelGato() {
  const DURA = 96, a = andarin(GATO, { zancada: 1.05, giro: 4.2, acelera: 3 }), PASOS = [[-41.7, 100.1], [-40.55, 100.05]], VUELTA = [[-38.4, 100.55], [-36.75, 99.9]], REGRESO = [[-38.6, 100.75], [-42.0, 100.15]];
  let en = 0, cual = null;
  const sigue = (lista, v, fin) => {
    if (cual !== lista) { cual = lista; en = 0; }
    const ultimo = en === lista.length - 1, d = a.va(...lista[en], v, ultimo ? { ...fin, llega: 0.12 } : { llega: 0.05 });
    if (!ultimo && d < 0.45) en++;
  };
  const SALTO = 0.62;
  a.y = BANCA;
  return ensaya(DURA, a, (t) => {
    const baja = tope((t - 31) / SALTO, 0, 1), sube = tope((t - 72) / SALTO, 0, 1);
    if (t < 30.2) { a.sienta = 1; a.anda = 0; return; }
    if (t < 31) { a.sienta = Math.max(0, a.sienta - DT * 1.9); return; }
    if (baja < 1) { a.x = mezcla(GATO.x, -41.95, baja); a.z = mezcla(GATO.z, 99.75, baja); a.y = mezcla(BANCA, 0, baja * baja) + 0.42 * Math.sin(baja * Math.PI); a.anda = 0.9 * Math.sin(baja * Math.PI); a.zanco = 0.25; return; }
    if (t < 45) { a.y = 0; sigue(PASOS, 1.05, { mira: 0.55, sienta: true }); return; }
    if (t < 64) { sigue(VUELTA, 1.05, { mira: -0.5, sienta: true }); return; }
    if (t < 71.2) { sigue(REGRESO, 1.2, { mira: Math.PI }); return; }
    if (t < 72) { a.anda *= 0.8; return; }
    if (sube < 1) { a.x = mezcla(-42, GATO.x, sube); a.z = mezcla(100.15, GATO.z, sube); a.y = mezcla(0, BANCA, 1 - (1 - sube) ** 2) + 0.5 * Math.sin(sube * Math.PI); a.anda = 0.9 * Math.sin(sube * Math.PI); a.zanco = 0.25; return; }
    // Arriba da la vuelta y se acomoda.
    a.y = BANCA;
    a.va(GATO.x, GATO.z, 0.4, { mira: GATO.ry, sienta: true, llega: 0.4 });
    if (t > 84) { const k = paso(84, 88, t); a.x = mezcla(a.x, GATO.x, k); a.z = mezcla(a.z, GATO.z, k); a.ry = a.ry + cerca(GATO.ry, a.ry) * k; }
  });
}

// (610) Por dónde se van y vuelven: el perro, por el monte de los magueyes; el gato, por el callejón de la ceiba.
const MONTE = [[-21.4, 112.2], [-18.2, 117.6]], CALLEJON = { x: -36.7, z: 94.6, sigue: [[-36.65, 91.4], [-36, 88.4]] }, AL_PIE = [-41.95, 99.75];
/** Del suelo, o de lo alto de la banca, al callejón. Lo usan también los escondites de la plaza. */
export const alCallejon = (de, gente) => ({ anda: porLaPlaza(de, null, gente, CALLEJON), v: 2.1 });
export const delCallejon = (a, gente) => ({ anda: [CALLEJON.sigue[0], ...porLaPlaza(a, null, gente, CALLEJON).slice(0, -2).reverse(), a], v: 1.7 });
export const FONDO = [CALLEJON.sigue[1][0], PISO, CALLEJON.sigue[1][1]];
const vaDelPerro = (gente, casa = PERRO) => {
  const op = { zancada: 1.3, giro: 5 };
  return vaiven({
    casa: { ...casa, y: PISO },
    ida: (d) => irse(d, [{ anda: [...porLaPlaza([d.x, d.z], MONTE[0], gente()), MONTE[1]], v: 3.3 }], op),
    vuelta: () => llegar([MONTE[1][0], altura(...MONTE[1]), MONTE[1][1]], [{ anda: [...porLaPlaza([casa.x, casa.z], MONTE[0], gente()).slice(0, -1).reverse(), [casa.x, casa.z]], v: 2.7 }], casa.ry, op),
  });
};
const vaDelGato = (gente) => {
  const op = { zancada: 1.05, giro: 4.2 }, salta = (p, alto) => ({ brinca: [p], largo: 9, alto, aire: 0.6, pausa: 0.05 });
  return vaiven({
    casa: { ...GATO, y: PISO + BANCA },
    ida: (d) => irse(d, d.y > PISO + 0.3 ? [salta([AL_PIE[0], PISO, AL_PIE[1]], 0.42), alCallejon(AL_PIE, gente())] : [alCallejon([d.x, d.z], gente())], op),
    vuelta: () => llegar(FONDO, [delCallejon([-42, 100.15], gente()), salta([GATO.x, PISO + BANCA, GATO.z], 0.5)], GATO.ry, op),
  });
};
/** Los dos en la plaza. @param {any} osos el pueblo (vida.js) */
export function mascotas(osos) {
  const G = new T.Group();
  /** Quién está ahora en la plaza y no hay que atropellar. */
  const gente = () => osos.todos.filter((s) => s.obj.visible && s.obj.position.z > 84).map((s) => [s.obj.position.x, s.obj.position.z]);
  const aqui = (donde) => (t) => { const d = donde(t); return { ...d, y: PISO + d.y, vuela: d.y > 0.02 && Math.abs(d.y - BANCA) > 0.02 }; };
  const hazlo = (sentado, anda, alto, fase, donde, suelo, va) => {
    const q = animal(sentado, { alto, fase }), p = animal(anda, { alto, fase });
    G.add(q.obj, p.obj);
    return { q, p, suelo, va: va(gente), ahora: null, cuando: NaN, donde: aqui(donde) };
  };
  const { cartero, vuelta } = osos.cartero, perro = hazlo('perro', 'perroAnda', 2.15, 1.9, paseoDelPerro(cartero, vuelta), 1.6, vaDelPerro), gato = hazlo('gato', 'gatoAnda', 1.75, 0.4, paseoDelGato(), 1.2, vaDelGato);
  /** Dónde se sienta hoy el perro, y dónde está sentado: de un lugar a otro no brinca; se va al monte y vuelve por el otro lado. */
  const suyos = [{ donde: perro.donde, va: perro.va }];
  let toca1 = 0, puesto = 0;
  const seCambia = (yaEsta) => {
    if (toca1 === puesto || !(yaEsta || Number.isNaN(perro.cuando) || perro.va.modo === 'fuera')) return;
    suyos[1] ??= { donde: aqui(paseoDelPerro(cartero, vuelta, CON_REYES)), va: vaDelPerro(gente, CON_REYES) };
    Object.assign(perro, suyos[puesto = toca1]);
    perro.va.mueve(0, false, PERRO, true); // allá todavía no hay nadie: si no es de golpe, llega andando
  };
  /** (819) Si al cartero lo mandan a otro lado (en la tele: de-visita.js), el perro que lo venía siguiendo se va con él: por donde él pasó, y sentado a verlo cuando se para. Después alcanza su paseo de siempre. */
  let sigue = null;
  /** Dónde espera mientras el cartero da una carta: [ángulo desde donde mira, a cuánto]. Del lado de la patita libre, que del otro está quien la recibe; atrás si cabe y, si no, adelante. */
  const LADOS = [[-1.95, 2.1], [-2.4, 2.1], [-1.5, 2.3], [-0.95, 2.3], [-1.2, 3]];
  const elCartero = osos.todos.find((s) => s.quien === 'cartero');
  const detras = (t) => {
    const d = perro.donde(t), { x, z } = elCartero.obj.position;
    if (!sigue) {
      if (!elCartero.visita || !perro.ahora || perro.va.modo === 'fuera' || Math.hypot(d.x - x, d.z - z) > 4.5) return d;
      sigue = { a: Object.assign(andarin(d, { zancada: 1.3 }), { anda: d.anda, zanco: d.zanco, sienta: d.sienta }), t, x, z, dx: Math.sin(d.ry), dz: Math.cos(d.ry), quieto: 0, k: 0 };
    }
    const q = sigue, { a } = q;
    if (t < q.t - 0.1 || t > q.t + 2) { sigue = null; return d; }
    const l = Math.hypot(x - q.x, z - q.z);
    if (l > 0.06) Object.assign(q, { dx: (x - q.x) / l, dz: (z - q.z) / l, x, z, quieto: 0 }); else q.quieto += Math.max(0, t - q.t);
    // Poco antes de llegar se adelanta y lo espera sentado: si llegara detrás de él, se quedaría delante de la carta.
    const m = elCartero.visita?.meta?.(t) ?? null;
    if (q.lado && (!m || (m.i !== q.de && Math.hypot(x - q.px, z - q.pz) > 1.6))) q.lado = null;
    if (m && !q.lado && Math.hypot(m.x - x, m.z - z) < 7) {
      const sitios = LADOS.map(([g, r]) => [m.x + r * Math.sin(m.mira + g), m.z + r * Math.cos(m.mira + g)]).filter(([a1, b1]) => { const ux = m.x - x, uz = m.z - z, k = tope(((a1 - x) * ux + (b1 - z) * uz) / (ux * ux + uz * uz || 1), 0, 1); return !metido(a1, b1) && Math.hypot(x + ux * k - a1, z + uz * k - b1) > 1.3; }), holgado = ([a1, b1]) => !osos.todos.some((s) => s !== elCartero && s.obj.visible && Math.hypot(s.obj.position.x - a1, s.obj.position.z - b1) < 1.7);
      Object.assign(q, { lado: sitios.find(holgado) ?? sitios[0] ?? [m.x + 3 * Math.sin(m.mira - 1.2), m.z + 3 * Math.cos(m.mira - 1.2)], de: m.i, px: m.x, pz: m.z });
    }
    for (; q.t < t; q.t += DT) {
      if (!elCartero.visita) { if (a.va(d.x, d.z, 3.4, { mira: d.ry, sienta: d.sienta > 0.5 }) < 0.4) q.k += DT / 0.7; continue; }
      const para = q.quieto > 0.25;
      const [px, pz] = q.lado ?? [x - q.dx * 2.2, z - q.dz * 2.2];
      a.va(px, pz, q.lado ? 4.2 : para ? 2 : 3.1, { mira: Math.atan2(x - a.x, z - a.z), sienta: Boolean(q.lado), llega: q.lado ? 0.16 : 0.3 });
      const ex = a.x - x, ez = a.z - z, e = Math.hypot(ex, ez) || 1;
      if (e < 1.7) { a.x = x + (ex / e) * mezcla(e, 1.7, 0.2); a.z = z + (ez / e) * mezcla(e, 1.7, 0.2); }
    }
    if (q.k >= 1) { sigue = null; return d; }
    const k = paso(0, 1, q.k);
    return { ...d, x: mezcla(a.x, d.x, k), z: mezcla(a.z, d.z, k), ry: a.ry + cerca(d.ry, a.ry) * k, anda: mezcla(a.anda, d.anda, k), zanco: a.zanco, sienta: mezcla(paso(0, 1, a.sienta), d.sienta, k) };
  };
  const mueve = (m, t, toca, yaEsta, extra, salto = 0) => {
    const d = m.va.mueve(t, toca, m === perro ? detras(t) : m.donde(t), yaEsta);
    m.ahora = d && { ...d }; m.cuando = t;
    if (!d) { m.q.obj.visible = m.p.obj.visible = false; return null; }
    const sentado = d.sienta > 0.985, o = (sentado ? m.q : m.p), brinca = d.salto > 0 ? Math.sin(d.salto * Math.PI) * 0.9 : 0;
    m.q.obj.visible = sentado;
    m.p.obj.visible = !sentado;
    o.obj.position.set(d.x, d.y + salto, d.z);
    o.obj.rotation.y = d.ry;
    o.anima(t, { ...extra?.(d), anda: Math.max(d.anda, brinca), zanco: brinca ? 0.25 : d.zanco, sienta: d.sienta });
    return o.obj;
  };
  const sitio = (m, t) => (m.cuando === t && m.ahora ? m.ahora : m.donde(t));
  return {
    grupo: G,
    gente,
    /**
     * `perro` y `gato`: si les toca estar en la plaza; si no, se van a pie. `yaEsta`: de golpe. `salto`: lo que brinca el gato si lo tocan (600).
     * `falta`: los segundos que faltan para que asome el tren; el perro lo oye antes que nadie y el gato, ni se inmuta.
     */
    mueve(t, { perro: hayPerro, gato: hayGato, falta, salto = 0, yaEsta = false, gatoYa = false }, sombra) {
      // Seis segundos antes de que asome y hasta que ya se ve.
      const oye = falta < 32 ? paso(6.5, 5.7, falta) : paso(61.2, 62.4, falta);
      seCambia(yaEsta);
      const p = mueve(perro, t, hayPerro && toca1 === puesto, yaEsta, (d) => ({ oye: oye * (1 - d.anda), hacia: tope(cerca(-1.75, d.ry), -1, 1) })), g = mueve(gato, t, hayGato, yaEsta || gatoYa, undefined, salto);
      if (p) sombra(p, perro.suelo);
      if (g) sombra(g, gato.suelo);
    },
    /** (817) Por dónde van los Reyes, de 0 a 1, si es que vienen. */
    conReyes(cerca) { toca1 = Number(cerca > YA_LLEGAN); },
    /** Dónde anda el gato ahora mismo, o nulo si se fue. */
    get gato() { return gato.ahora; },
    /** Si el perro está a la vista. */
    get perro() { return Boolean(perro.ahora); },
    get modos() { return [perro.va.modo, gato.va.modo]; },
    /** Dónde anda cada uno, para las pruebas y para no tropezar con ellos. */
    sitio: (t) => ({ perro: { ...sitio(perro, t) }, gato: { ...sitio(gato, t) } }),
  };
}
