// (813) Las tomas de la tele: ideas cortas, de unos cuarenta segundos, que se cuentan solo con la cámara y con lo que el valle ya está haciendo. Cada una dice a quién o a qué se mira, qué tanto abarca y de qué
// lado, y aquí se busca por dónde pasar: que se vea lo que se quiere ver, que nada quede delante ni a medias en el borde, y que el camino de una mirada a la otra tampoco roce a nadie. Las corre actos.js, como
// un paseo más: el saldo se queda y una compra las corta igual. Cuáles hay y a qué hora, en tomas-guion.js y en la parrilla (app/static/tele-parrilla.js).
import * as T from 'three';
import { acompana } from './acompana.js';
import { encima } from './aparta.js';
import { ruta } from './recuerdo-ruta.js';
import { altura } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, exp, hypot, log, max, min, PI, sin, tan } = Math;
/** Cuánto se puede apartar de lo pedido: hacia los lados, hacia arriba y hacia atrás. */
const GIROS = [0, 0.2, -0.2, 0.42, -0.42, 0.68, -0.68, 1, -1], ALZAS = [0, 0.07, -0.05, 0.17, 0.3], ABRE = [1, 1.16, 1.36];
/** El vuelo de ida, en segundos, si no se dice cuánto tarda: mientras, la toma aún no empieza. Y lo más rápido que puede dar la vuelta, en radianes por segundo. */
const IDA = 4, GIRA = 0.13;
/** Mientras se filma, la gente anda: a dónde se puede apartar la cámara para que nadie le pase pegado ni tape a quien se mira, [giro, alza, cuánto se aleja]; cuánto adelante se mira, en segundos, y con qué soltura se aparta. */
const APARTA = [0, 0.2, -0.2, 0.42, -0.42, 0.7, -0.7].flatMap((g) => [0, 0.12, 0.28].flatMap((e) => [0, 0.2].map((d) => [g, e, d]))), ADELANTE = [0.7, 2.4], SOLTURA = 0.8;
/** Cuánto anda, en metros, antes de que la cámara se vaya con él. */
const SE_VA = 2.6;
/** Lo que cuesta saltarse una mirada de las que se pueden saltar: solo cuando se ve mal. (816) */
const SALTA = 2.6;

/**
 * Una mirada de la toma.
 * @typedef {object} Mirada
 * @property {number} t en qué segundo, contando desde que se llega
 * @property {() => T.Vector3} a a qué punto. Si se mueve, la cámara va con él
 * @property {T.Vector3} [sera] dónde va a estar en ese segundo, si se sabe: el camino se busca con eso
 * @property {number} alto los metros que caben a lo alto
 * @property {number} [giro] de qué lado se mira: 0, desde el sur, que es desde donde se mira el valle; positivo, hacia el este @property {number} [alza] cuánto se mira desde arriba, en radianes @property {number} [fov]
 * @property {number} [corre] cuánto se corre a un lado lo que se mira, de −1 a 1 @property {number} [sube] y hacia abajo de la pantalla, para dejarle cielo
 * @property {any[]} [ve] a quiénes se les debe ver entera la cara (gente de actos.js) @property {number} [pega] lo que tiene pegado no estorba, en metros @property {boolean} [fija] si no se aparta de lo pedido @property {boolean} [libre] si no hace falta que se vea ese punto @property {boolean} [firme] si apartarse de lo pedido cuesta el triple @property {number} [frente] cuánto se puede abrir a un lado, a lo más: de perfil no se le ve la cara @property {any[]} [detalle] de quiénes se enseña solo una parte (las patitas, lo que hacen): el borde los puede cortar @property {boolean} [pared] si lo que se mira es una pared: ella no estorba, solo lo que tenga delante @property {boolean} [holgada] (819) si la cámara pasa entre faroles y techos: se mira todo lo que la rodea, y el camino entero en vez de seis puntos @property {any[]} [claros] (819) los puntos que se tienen que ver sin nada delante, ni un farol @property {boolean} [salta] si, cuando no se ve bien, la cámara puede pasar de la anterior a la que sigue @property {boolean} [aire] si no se le busca nada y se hace tal cual: es en el cielo, o no se sabe dónde va a estar
 */

/** Hasta dónde se busca lo que tapa, en metros. */
const hasta = (/** @type {Mirada} */ q, /** @type {number} */ d) => (q.pared ? min(13, max(3, d - (q.pega ?? 1.2))) : 13);
/** De giro, alza y distancia a dónde va la cámara. */
const lugar = (/** @type {T.Vector3} */ o, /** @type {number} */ g, /** @type {number} */ e, /** @type {number} */ d) => { const p = new T.Vector3(o.x + sin(g) * cos(e) * d, o.y + sin(e) * d, o.z + cos(g) * cos(e) * d); p.y = max(p.y, altura(p.x, p.z) + 1.15); return p; };

/** Una mirada tal como se pide, sin buscarle nada. */
const talCual = (/** @type {Mirada} */ q, /** @type {number} */ as) => {
  const { giro: g = 0, alza: e = 0.12, fov = 32, corre = 0, sube = 0 } = q, a = (q.sera ?? q.a()).clone(), H = q.alto, d = H / 2 / tan((fov * PI) / 360);
  return { t: q.t, g, e, d, o: a.clone().add(new T.Vector3(-cos(g) * corre * H * as * 0.5, sube * H * 0.5, sin(g) * corre * H * as * 0.5)), fov, a, mal: 0, paso: q };
};
/** El camino de una toma que ya se sabe de memoria: en el cielo no hay nada que estorbe. @param {any} v @param {Mirada[]} pasos */
export const derecho = (v, pasos) => pasos.map((q) => talCual(q, max(1.2, v.as)));

/**
 * Busca por dónde pasar. Se detiene en cada `yield`, para que se haga por partes (tapado.js: aRatos).
 * @param {any} v @param {{ tapa: any, nota: any, tapan: any, porCara: any, camara: any, deFaroles: any, pasan: any[], gente: any[], viene?: (t: number) => any[] }} m `pasan`: por dónde han andado los que se mueven, que por ahí volverán a pasar; `viene`: dónde estarán en cada segundo los que vienen de camino @param {Mirada[]} pasos @returns {Generator<void, { claves: any[], mal: number } | null>}
 */
export function* compone(v, { tapa, nota, tapan, porCara, camara, deFaroles, pasan, gente, viene }, pasos) {
  const as = max(1.2, v.as), l = [];
  /** Lo que estorba quedarse ahí a esa hora: por donde vienen pasarían pegados a la cámara. */
  const deCamino = (/** @type {T.Vector3} */ p, /** @type {number} */ t) => (viene ? max(...[-0.8, 0, 0.8].map((mas) => encima(p, viene(t + mas), 2.4))) * 2.2 : 0);
  /** Dónde está cada quien a esa hora: los que vienen, todavía de camino. */
  const aEsa = (/** @type {number} */ t) => { const van = viene?.(t) ?? []; return van.length ? gente.map((w) => van.find((k) => k.s === w.s) ?? w) : gente; };
  /** De quién se habla en las dos miradas: de camino de una a la otra tampoco le tapa nadie la cara. */
  const comunes = (/** @type {Mirada} */ a, /** @type {Mirada} */ b) => { const de = (/** @type {Mirada} */ q) => [...(q.ve ?? []), ...(q.detalle ?? [])], l = de(b); return de(a).filter((w) => l.some((k) => k.s === w.s)); };
  /** Cuántos de los que pasan le quedan delante a quien se mira. */
  const sobre = (/** @type {any} */ F, /** @type {any[]} */ ve, /** @type {any[]} */ van) => ve.reduce((n, w) => n + van.filter((x) => { const a = w.x - F.p.x, c = w.z - F.p.z, b = x.x - F.p.x, d = x.z - F.p.z, l1 = hypot(a, c), l2 = hypot(b, d); return x.s !== w.s && l2 < l1 - 0.5 && (a * b + c * d) / l1 / l2 > cos(atan2(1.6, l2)); }).length, 0);
  for (const q of pasos) {
    if (q.aire) { l.push([talCual(q, as)]); continue; }
    const { giro = 0, alza = 0.12, fov = 32, corre = 0, sube = 0, ve = [], pega = 1.2, fija = false, firme = false, detalle = [] } = q, a = (q.sera ?? q.a()).clone(), suyas = [], otros = gente.filter((w) => !detalle.includes(w)), esperan = viene ? ve.filter((w) => !viene(q.t).some((k) => k.s === w.s)) : [], van = pasan.filter((w) => !detalle.some((/** @type {any} */ x) => x.s === w.s));
    for (const dg of fija ? [0] : GIROS) {
      if (q.frente && abs(giro + dg) > max(q.frente, abs(giro))) continue;
      let mejor = null;
      for (const de of fija ? [0] : ALZAS) for (const abre of fija ? [1] : ABRE) {
        yield;
        const H = q.alto * abre, d = H / 2 / tan((fov * PI) / 360), g = giro + dg, e = alza + de, p = lugar(a, g, e, d), o = a.clone().add(new T.Vector3(-cos(g) * corre * H * as * 0.5, sube * H * 0.5, sin(g) * corre * H * as * 0.5)), F = camara(p, o, fov);
        let mal = (abs(dg) * 0.8 + abs(de) * 1.6 + (abre - 1) * 1.3) * (firme ? 3 : 1);
        if (q.holgada && !tapa.entre(p, 1.3)) continue; // pegada a un farol no va, y no hay más que hablar: lo que se castiga se reparte entre todas las miradas, y una sola mala pasaba
        if (!q.holgada && !tapa.libre(p, 1.3)) mal += 7;
        for (const x of q.claros ?? []) if (!tapa.limpia(p, x)) mal += 2.2;
        mal += encima(p, gente) * 8 + deCamino(p, q.t); // también de quien se enseña un detalle: cerca, sí; dentro, no
        if (mal > 9 || (mejor && mal > mejor.mal)) continue;
        if (!q.libre && !tapa.llega(p, a.x, a.y, a.z, pega)) mal += 3.5;
        for (const w of ve) mal += (1 - tapa.ve(p, w)) * 4;
        if (mejor && mal > mejor.mal) continue;
        mal += tapa.cerca(F, as, hasta(q, d)) * 6 + nota(F, as, ve, otros) * (detalle.length ? 0.6 : 1.5) + deFaroles(F, as, d) + (ve.length ? 2.4 * tapan(F, as, ve, aEsa(q.t)) : 0) + 2.4 * porCara(F, as, [...ve, ...detalle]);
        // Ni quien viene de camino le pasa por delante a quien espera, un momento antes.
        if (esperan.length) for (const u of [-2.4, -1.6, -0.8]) mal += 1.6 * tapan(F, as, esperan, aEsa(q.t + u));
        if (mejor && mal > mejor.mal) continue;
        if (van.length) mal += min(2, 0.5 * nota(F, as, [], [...ve, ...van]) + 0.4 * sobre(F, ve, van));
        if (!mejor || mal < mejor.mal) mejor = { t: q.t, g, e, d, o, fov, a, mal, paso: q };
      }
      if (mejor) suyas.push(mejor);
    }
    if (!suyas.length) return null;
    l.push(suyas);
  }
  // De una mirada a la otra: el camino entero que menos estorbos tenga.
  for (const c of l[0]) Object.assign(c, { total: c.mal, viene: null });
  for (let i = 1; i < l.length; i++) for (const c of l[i]) {
    c.total = Infinity;
    for (const b of i > 1 && pasos[i - 1].salta ? [...l[i - 1], ...l[i - 2]] : l[i - 1]) {
      const dt = max(1, c.t - b.t), gira = abs(c.g - b.g) / dt;
      let n = b.total + c.mal + max(0, gira - GIRA) * 40 + gira * 3 + (b.paso === pasos[i - 1] ? 0 : SALTA);
      if (n >= c.total) continue;
      if (b.paso.aire && c.paso.aire) { c.total = b.total; c.viene = b; c.viaje = 0; continue; }
      yield;
      const parte = b.paso.detalle ?? c.paso.detalle, mismos = comunes(b.paso, c.paso), deEllos = mismos.length ? [] : [...(b.paso.ve ?? []), ...(c.paso.ve ?? [])].map((w) => w.s);
      const justo = b.paso.holgada || c.paso.holgada;
      if (justo) {
        // Por el camino entero, cada metro: entre dos de los seis puntos de abajo cabe un farol.
        const en = (/** @type {number} */ u) => lugar(b.a.clone().lerp(c.a, u), mezcla(b.g, c.g, u), mezcla(b.e, c.e, u), exp(mezcla(log(b.d), log(c.d), u))), pasos1 = min(48, Math.ceil(en(0).distanceTo(en(1)) / 0.9));
        for (let i1 = 1; i1 < pasos1 && n < c.total; i1++) { const p = en(i1 / pasos1); if (!tapa.entre(p, 1.2)) n = Infinity; else for (const x of c.paso.claros ?? b.paso.claros ?? []) if (!tapa.limpia(p, x)) n += 0.5; }
        if (n >= c.total) continue;
      }
      for (const u of [0.14, 0.28, 0.42, 0.57, 0.71, 0.85]) {
        const o = b.o.clone().lerp(c.o, u), p = lugar(b.a.clone().lerp(c.a, u), mezcla(b.g, c.g, u), mezcla(b.e, c.e, u), exp(mezcla(log(b.d), log(c.d), u)));
        if (!justo && !tapa.libre(p, 1)) n += 9; // por en medio de una casa no se pasa
        n += encima(p, gente, 1.1) * 8 + deCamino(p, mezcla(b.t, c.t, u)); // ni por en medio de alguien
        n += (parte ? 0.2 : 0.55) * nota(camara(p, o, mezcla(b.fov, c.fov, u)), as, [], parte ? gente.filter((w) => !parte.includes(w)) : gente) + (u === 0.42 || u === 0.57 ? tapa.cerca(camara(p, o, mezcla(b.fov, c.fov, u)), as, min(hasta(b.paso, b.d), hasta(c.paso, c.d))) * 3 : 0);
        if (n < c.total && mismos.length) { const F = camara(p, o, mezcla(b.fov, c.fov, u)); n += 1.2 * (tapan(F, as, mismos, aEsa(mezcla(b.t, c.t, u))) + porCara(F, as, mismos)); }
        // (819) Y a quien va de una mirada a la otra, que tampoco se le pierda detrás de nadie.
        if (n < c.total && deEllos.length) { const t = mezcla(b.t, c.t, u), van = (viene?.(t) ?? []).filter((w) => deEllos.includes(w.s)); if (van.length) n += 1.2 * tapan(camara(p, o, mezcla(b.fov, c.fov, u)), as, van, aEsa(t)); }
        if (n >= c.total) break;
      }
      if (n < c.total) { c.total = n; c.viene = b; c.viaje = n - b.total - c.mal; }
    }
  }
  let c = l[l.length - 1].reduce((a, b) => (b.total < a.total ? b : a));
  if (c.total === Infinity) return null;
  const claves = [], mal = c.total / l.length;
  while (c) { claves.unshift(c); c = c.viene; }
  return { claves, mal };
}

/**
 * La cámara de una toma ya compuesta: por las miradas, sin pararse, y con lo que se mueva.
 * @param {any} v @param {any} m lo de actos.js: `{ tapa, nota, camara, deFaroles, gente, mira }` @param {any[]} claves @param {{ dura: number, cada?: (t: number, dt: number) => void, con?: any }} op `cada`: lo que pasa mientras, por segundo de la toma. `con`: de quién es la toma; si se va de ahí, la cámara se va con él
 */
export function rueda(v, m, claves, { dura, cada, con }) {
  let ida = IDA;
  const { tapa, nota, camara, deFaroles, gente, mira } = m;
  const T0 = claves[0].t, via = ruta([[-1, ...clave(claves[0])], ...claves.map((c) => [c.t - T0, ...clave(c)]), ...(claves[claves.length - 1].t < dura ? [[dura, ...clave(claves[claves.length - 1])]] : [])].map(([t, ...x]) => [t + 1, ...x]), dura + 1, 0.8);
  /** Lo que se ha movido cada cosa desde que se buscó el camino. */
  const va = claves.map(() => new T.Vector3()), medias = claves.map(() => new T.Vector3()), D = new T.Vector3(), w = new T.Vector3(), as = max(1.2, v.as);
  /** Cuánto se aparta del camino que se buscó, a qué velocidad y a cuánto va. */
  const aparte = [0, 0, 0], prisa = [0, 0, 0];
  /** @type {number[]} */
  let aDonde = APARTA[0], prueba = 0, suyo = 0, cambio = -9;
  /** @type {{ q: number[], mal: number } | null} */
  let mejor = null;
  /** Lo que tendría de malo apartarse así, en los segundos que siguen. */
  function malo(/** @type {number} */ t, /** @type {number[]} */ q) {
    let n = abs(q[0]) * 0.7 + q[1] * 1.2 + q[2] * 0.8;
    for (const s of ADELANTE) {
      const t1 = min(dura, t + s), i = min(claves.length - 1, max(0, claves.findIndex((c) => c.t - T0 > t1 - 4)));
      if (claves[i].paso.libre) continue; // de lejos nadie estorba
      // De camino a la siguiente cuentan los que se ven en las dos: pidiéndolos a todos antes de abrirse, la cámara se iba de lado y acababa mirando nucas. (816)
      const antes = i && t1 < claves[i].t - T0 - 1.5 ? claves[i - 1].paso.ve : null, son = new Set((claves[i].paso.ve ?? []).filter((/** @type {any} */ x) => !antes || antes.some((/** @type {any} */ y) => y.s === x.s)).map((/** @type {any} */ x) => x.s)), no = new Set((claves[i].paso.detalle ?? []).map((/** @type {any} */ x) => x.s)), van = gente().filter((/** @type {any} */ x) => !no.has(x.s)).map((/** @type {any} */ x) => ({ ...x, x: x.x + x.rumbo.x * s, z: x.z + x.rumbo.z * s })), mios = van.filter((/** @type {any} */ x) => son.has(x.s)), { p, o, fov } = enPose(t1, q), F = camara(p, o, fov);
      n += ((claves[i].paso.holgada ? tapa.entre(p, 1.3) : tapa.libre(p, 1.2)) ? 0 : 6) + encima(p, gente().map((/** @type {any} */ x) => ({ ...x, x: x.x + x.rumbo.x * s, z: x.z + x.rumbo.z * s }))) * 5 + tapa.cerca(F, as, hasta(claves[i].paso, claves[i].d)) * 4 + nota(F, as, mios, van) + deFaroles(F, as, exp(claves[i].d ? log(claves[i].d) : 3)) * 0.6;
      for (const x of mios) n += (1 - tapa.ve(p, x)) * 3;
    }
    return n;
  }
  let de = v.reloj, ya = 0;
  /** Si se va: quién lo acompaña, desde cuándo, y buscando de qué lado. @type {any} */
  let va2 = null, desde = Infinity, busca = null;
  const donde = () => w.setFromMatrixPosition(con.obj.matrixWorld).clone(), ahi = con && donde();
  const enPose = (/** @type {number} */ t, [dg, de, dd] = aparte) => {
    const q = via(t + 1), n = claves.length;
    let i = 1;
    while (i < n - 1 && claves[i].t - T0 < t) i++;
    if (n > 1) { const u = tope((t + T0 - claves[i - 1].t) / (claves[i].t - claves[i - 1].t || 1)); D.lerpVectors(va[i - 1], va[i], u * u * (3 - 2 * u)); } else D.copy(va[0]);
    const o = q.o.clone().add(D), a = new T.Vector3(q.p.x, q.p.y, q.p.z), c = centro(t).add(D);
    return { p: lugar(c, a.x + dg, a.y + de, exp(a.z + dd)), o, fov: q.fov, aire: 0.2 };
  };
  /** El punto alrededor del que se mira, alisado igual que lo demás. */
  const medio = ruta([[-1, claves[0].a.toArray(), [0, 0, 0], 0, 0], ...claves.map((c) => [c.t - T0, c.a.toArray(), [0, 0, 0], 0, 0]), ...(claves[claves.length - 1].t - T0 < dura ? [[dura, claves[claves.length - 1].a.toArray(), [0, 0, 0], 0, 0]] : [])].map(([t, ...x]) => [t + 1, ...x]), dura + 1, 0.8), centro = (/** @type {number} */ t) => medio(t + 1).p;
  return {
    get toma() { return enPose(ya); }, get quien() { return null; },
    get sale() { return enPose(dura); },
    arranca() { de = v.reloj; ya = 0; ida = IDA; },
    /** (815) Lo que tarda el vuelo: la toma empieza cuando la cámara ya casi está. Si empieza antes, baja en diagonal y atraviesa el techo de la casa de enfrente. */
    llega(/** @type {number} */ seg) { ida = max(IDA, seg * 0.92); },
    pose(/** @type {number} */ t, /** @type {number} */ dt) {
      const k = 1 - exp(-dt * 2);
      claves.forEach((c, i) => { medias[i].lerp(w.copy(c.paso.a()).sub(c.a), k); va[i].lerp(medias[i], k); }); // en dos pasos: arranca y frena suave
      ya = tope(t - de - ida, 0, dura);
      cada?.(ya, dt, max(0, de + ida - t)); // y cuánto falta para llegar
      if (dt) {
        mira();
        // Un lado en cada cuadro; al acabar la vuelta se va al que gana, si de verdad gana.
        const i = prueba++ % APARTA.length;
        if (!i) { if (mejor && mejor.mal < suyo - 0.5 && t - cambio > 2.2) { aDonde = mejor.q; cambio = t; } mejor = null; suyo = malo(ya, aDonde); }
        const mal = malo(ya, APARTA[i]) + abs(APARTA[i][0] - aDonde[0]) * 0.4;
        if (!mejor || mal < mejor.mal) mejor = { q: APARTA[i], mal };
        for (const j of [0, 1, 2]) { const n = Math.ceil(dt / 0.02), h = dt / n; for (let z = 0; z < n; z++) { prisa[j] += (SOLTURA * SOLTURA * (aDonde[j] - aparte[j]) - 2 * SOLTURA * prisa[j]) * h; aparte[j] += prisa[j] * h; } }
      }
      const q = enPose(ya);
      if (!con || !dt) return q;
      if (!va2 && ya < dura - 12 && donde().distanceTo(ahi) > SE_VA) { va2 = acompana(v, m, con); busca = va2.elige(); }
      if (!va2) return q;
      if (busca) { for (let i = 0; i < 4 && busca; i++) if (busca.next().done) { busca = null; desde = t; } return q; }
      const b = va2.pose(t, dt, ya / dura), j = paso(0, 4.5, t - desde), n = q.o.lerp(b.o, j), g0 = q.p.clone().sub(q.o), g1 = b.p.clone().sub(b.o);
      // Le da la vuelta en vez de cruzar en línea recta, que pasaría por encima de él.
      let gira = atan2(g1.x, g1.z) - atan2(g0.x, g0.z);
      gira = atan2(sin(gira), cos(gira));
      const g = atan2(g0.x, g0.z) + gira * j, r = mezcla(hypot(g0.x, g0.z), hypot(g1.x, g1.z), j);
      return { p: new T.Vector3(n.x + sin(g) * r, n.y + mezcla(g0.y, g1.y, j), n.z + cos(g) * r), o: n, fov: mezcla(q.fov, b.fov, j), aire: 0.2 };
    },
  };
}
const clave = (/** @type {any} */ c) => [[c.g, c.e, log(c.d)], c.o.toArray(), c.fov, 0.2];
