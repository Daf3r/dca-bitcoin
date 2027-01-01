// (809) El recuerdo lo cuenta el valle: anochece de prisa, la cámara alza la mirada a las estrellas, que giran al revés, y al bajarla amanece aquel día. «Tú» llega caminando con el cachorrito y el más chico, los
// tres hermanos lo esperan, sube su bandera y lo celebran. Después una luz recorre el camino hasta hoy mientras pasan las estaciones, y los seis la siguen con la mirada; cae la noche y amanece hoy. El día se cambia
// mientras la cámara mira al cielo: nada tapa la pantalla y nada se pone encima. Lo que se lee lo lleva la página, en el sitio del saldo (tele-atras.js). Dónde se para cada quien, en recuerdo-sitios.js.
import * as T from 'three';
import { presentes } from './actos.js';
import { sube } from './recuerdo-mundo.js';
import { ruta } from './recuerdo-ruta.js';
import { acomoda, hacia, MIDE, mira, orbita, punto, seAleja } from './recuerdo-sitios.js';
import { sondea } from './tapado.js';
import { enLargo } from './terreno.js';
import { arranca, mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, exp, floor, hypot, max, min, PI, sin } = Math;
/** Los segundos de cada cosa. `cambia`: el día, con la cámara en las estrellas; `ve`: ya se ve el camino; `para`: «Tú» está en su sitio; `corre`: sale la luz; `hoy`: llegó a hoy. */
const P = { atras: 1, noche: 0.9, alza: 1.7, arriba: 4.7, cambia: 5.2, cruza: 6.8, ve: 9.3, anda: 8.5, para: 12, calma: 16.9, corre: 17.3, hoy: 23.2, arriba2: 24.5, cambia2: 24.9, casa: 28.1, fin: 28.8 };
/** La hora de la luz de aquel día, y la de la noche más honda. */
export const MANANA = 7.45;
const NOCHE = 1, ALBA = 4.7;
/** De un recuerdo a otro con las flechas: lo que tarda la mirada en llegar a las estrellas. */
const ALZA = 1.3;
const CIELO = [0, sin(0.64), -cos(0.64)];
/** Hacia dónde se sube en el metro `s`. */
const cuesta = (s) => { const a = enLargo(max(0, s - 0.6)).p, b = enLargo(s + 0.6).p; return atan2(b.x - a.x, b.z - a.z); };
const corto = (a) => a - 2 * PI * Math.round(a / (2 * PI));

/**
 * Un recuerdo, y los que le sigan. De uno a otro no se vuelve a hoy: se pasa por las estrellas, y la luz va de donde se quedó a donde sigue.
 * @param {any} v lo que presta el valle (montar.js: `prestado`) @param {Parameters<typeof uno>[1]} op
 */
export function recuerdo(v, op) {
  const mano = { h0: v.hora, hoyS: v.hoy, luz: sube(v), tapa: sondea(v), pasa: (/** @type {any} */ otro) => { const giro = esta.giro; esta.suelta(); esta = uno(v, otro, { ...mano, giro }); } };
  v.e.add(mano.luz);
  v.compila([mano.luz]);
  v.guarda();
  mano.tapa.delCamino();
  let esta = uno(v, op, mano);
  return {
    lleva: true, get pose() { return esta.pose; }, get t() { return esta.t; }, get enAquel() { return esta.enAquel; }, get toma() { return esta.toma; }, get P() { return esta.P; },
    get fiesta() { return esta.fiesta; }, get conTu() { return esta.conTu; }, get seca() { return esta.seca; }, get giro() { return esta.giro; }, get via() { return esta.via; },
    corta: (/** @type {() => void} */ ya, deUna = false) => esta.corta(ya, deUna),
    /** A otro recuerdo, por las estrellas. Devuelve si pudo. */
    salta: (/** @type {() => any} */ otro) => esta.alza(otro),
    va: (/** @type {number} */ dt) => esta.va(dt),
  };
}
/**
 * @param {any} v
 * @param {{ alts: number[], secas: number[], semanas: number[], bandera: number, aAquel: () => any, aHoy: () => any, cuenta?: (que: string, u: number) => void, otro?: (() => any) | null, luegoSemanas?: number[] | null, noche?: number, cubre?: () => number[], alFin?: () => void }} op `alts`: por dónde iba el saldo desde aquel día
 *   hasta hoy, a pasos iguales; `secas`, lo mismo con el zacate; `cuenta`: lo que la página escribe en cada cuadro; `otro`: el recuerdo que sigue, y entonces
 *   `alts` llega hasta él y `luegoSemanas` son los faroles de ese día
 * @param {any} mano lo que se comparte de un recuerdo a otro; con `giro`, se viene de las estrellas
 */
function uno(v, { alts, secas, semanas, bandera = -1, aAquel, aHoy, cuenta, otro = null, luegoSemanas = null, noche = 0.2, cubre, alFin }, mano) {
  const de = (l, u) => { const q = tope(u) * (l.length - 1), i = min(l.length - 2, floor(q)); return l.length > 1 ? mezcla(l[i], l[i + 1], q - i) : l[0]; }, metro = (u) => max(3, v.metro(de(alts, u)));
  const s = metro(0), as = v.as, casa = v.casa(), { h0, hoyS, luz, tapa } = mano, delCielo = mano.giro !== undefined;
  /** Cuántos metros caminan hasta llegar, y desde dónde viene «Tú». */
  let anda1 = 9, de0 = max(0.4, s - anda1);
  // A la noche se llega por el lado corto: de mañana, el sol vuelve por donde salió; de tarde, se pone.
  const aNoche = h0 < 12.5 ? NOCHE : NOCHE + 24, deNoche = h0 > 19.3 || h0 < 5, arriba = new T.Vector3(...CIELO), alto = v.casa().p.clone().add(new T.Vector3(0, 3, -6));
  let t = delCielo ? P.cambia : 0, fue = false, volvio = false, saluda = false, sono = false, repartio = false, corto1 = null, toma = null, dist = 0, sAntes = de0, sitios = null;
  const antes = ruta([[0, casa.p.toArray(), casa.o.toArray(), casa.fov, casa.aire], [P.alza - 0.5, casa.p.toArray(), mira(casa.p, hacia(casa.p, casa.o)).toArray(), casa.fov, casa.aire], [P.arriba, alto.toArray(), mira(alto, arriba).toArray(), 36, 0.2], [P.cambia + 0.6, alto.toArray(), mira(alto, arriba).toArray(), 36, 0.2]], P.cambia + 0.6);
  let luego = null;

  const subeLuz = (q) => arranca(tope((q - P.corre) / (P.hoy - P.corre)), 0.2, 0.25);
  /** Dónde se para cada quien y desde dónde se les ve: se busca de a poco, unos milésimos por cuadro, mientras se miran las estrellas. `todo`: lo que falte, ya. */
  const yo0 = enLargo(s).p;
  /** Los vecinos que hay por ahí ahora, con dónde están y cuánto miden. */
  const otros = () => presentes(v.e).filter((/** @type {any} */ q) => !/^(tu|caminante|guia|camisita|chiquitin|peluche|peque)/.test(q.quien)).map((/** @type {any} */ q) => ({ q, p: q.obj.getWorldPosition(new T.Vector3()), a: q.obj.matrixWorld.getMaxScaleOnAxis() * 100 })).filter(({ p }) => p.distanceTo(yo0) < 34);
  const vecinos = otros().map(({ p, a }) => /** @type {[T.Vector3, number]} */ ([p, a]));
  /** Los que aquel día no salen, porque estarían encima de ellos o se les pondrían delante al pasar. Se decide mientras se miran las estrellas, que nadie los ve irse. @type {Set<any>} */
  const fuera = new Set(), estaba = new Map();
  let aparto = false;
  function aparta() {
    if (sitios && t < P.cruza) {
      const pisan = [...Object.entries(sitios).flatMap(([w, e]) => e.via.map((r) => [r, MIDE[w]])), ...[0, 3, 6, 9].map((m) => [enLargo(max(0.4, s - m)).p, 7.6])];
      for (const { q, p, a } of otros()) {
        if (!estaba.has(q)) estaba.set(q, p);
        const anda = p.distanceTo(estaba.get(q)) > 0.05;
        if (pisan.some(([r, b]) => p.distanceTo(r) < 0.5 * (a + b) + (anda ? 4 : 0.3))) fuera.add(q);
      }
      if (!aparto) { aparto = true; v.e.traverse((/** @type {any} */ o) => o.userData.aparta?.(pisan)); }
    }
    for (const q of fuera) q.obj.visible = false;
  }
  const vuelven = () => { for (const q of fuera) q.obj.visible = true; fuera.clear(); if (aparto) v.e.traverse((/** @type {any} */ o) => o.userData.aparta?.([])); aparto = false; };
  /** @type {any} */
  let busca = acomoda(s, as, tapa, bandera >= 0 ? v.tela(bandera) : null, cubre?.(), vecinos, casa.p), lista = false;
  function piensa(todo = false, dt = 0) {
    for (const de = performance.now(); !lista;) {
      const q = busca.next();
      if (q.done) {
        if (luego) { luego = q.value; lista = true; break; }
        [sitios, toma, anda1] = [q.value.en, q.value.toma, q.value.anda]; sAntes = de0 = max(0.4, s - anda1); luego = traza();
        // Lo que falta, por dónde se va con la luz, se busca mientras baja de las estrellas.
        busca = seAleja(traza, [0.06, 0.13, 0.2, 0.28, 0.37, 0.46, 0.55, 0.64, 0.75, 0.88].map((u) => mezcla(P.corre, P.hoy, u)), (q1) => enLargo(metro(subeLuz(q1))).p, q.value.todos, as, tapa, cubre?.());
        break;
      }
      if (!todo && performance.now() - de > tope(200 * dt, 3, 8)) break; // la quinta parte del cuadro
    }
  }
  /** La cámara, de las estrellas de aquel día a la portada de hoy. Al irse con la luz: cuánto por un lado y cuánto más arriba, al salir y después, cuánto los mira a ellos y cuánto más lejos se va (seAleja). @param {number[]} [como] */
  function traza([l1, l2, a1, a2, junto, lejos] = [0, 0, 0, 0, 0, 0]) {
    const yo = enLargo(s).p, van = Object.values(sitios).reduce((m, q) => m.add(q.p), yo.clone()).divideScalar(1 + Object.keys(sitios).length).add(new T.Vector3(0, 3, 0));
    const { fov } = toma, [[p0, d0], [p1, d1]] = orbita(toma), alza1 = d0.clone().setY(0).normalize().multiplyScalar(cos(0.66)).setY(sin(0.66)), k = (q, a, d, f = fov, aire = 0.2) => [q, a.toArray(), mira(a, d).toArray(), f, aire], l = [k(P.cambia, alto, arriba, 36)];
    const frente = p0.clone().add(new T.Vector3(0, 5, 6));
    l.push(k(P.cambia + 0.9, alto, arriba, 36), k(P.cruza + 0.35, alto.clone().lerp(frente, 0.55), alza1, 36)); // quieta un momento, y de las estrellas se baja hacia ellos
    l.push(k(P.ve, p0, d0), k(P.corre - 0.1, p1, d1));
    // Con la luz: siempre en la recta que va de ella a la portada, que desde ahí todo el camino se ve.
    const cerca = tope(p1.distanceTo(yo) / casa.p.distanceTo(yo), 0.2, 0.6);
    const sale = [[0.3, l1, a1, 1], [0.55, l2, a2, 0.85], [0.8, 0.4 * l2, 0.4 * a2, 0.6]].map(([u, lado, sube1, n]) => {
      const q = mezcla(P.corre, P.hoy, u), x = enLargo(metro(subeLuz(q))).p, a = x.clone().lerp(casa.p, min(0.93, mezcla(cerca, 0.72, u) + lejos * n)), al = new T.Vector3(casa.p.z - x.z, 0, x.x - casa.p.x).normalize();
      a.addScaledVector(al, lado).add(new T.Vector3(0, sube1, 0));
      return k(q, a, hacia(a, x.clone().add(new T.Vector3(-3 * u, 5 + 3 * u, 0)).lerp(van, junto * n)), mezcla(fov, 33, u));
    });
    // Al arrancar los lleva en el mismo sitio del cuadro: si no, de camino a lo lejos se le salían por una orilla.
    const a0 = p1.clone().lerp(new T.Vector3(...sale[0][1]), 0.42), d0a = d1.clone().add(hacia(a0, van)).sub(hacia(p1, van)).normalize();
    l.push(k(mezcla(P.corre, P.hoy, 0.12), a0, d0a), ...sale);
    const fin = enLargo(metro(1)).p, a = fin.clone().lerp(casa.p, min(0.97, 0.86 + 0.4 * lejos));
    l.push(k(P.hoy + 0.25, a, hacia(a, fin.clone().add(new T.Vector3(-2, 7, 0)).lerp(van, 0.5 * junto)), 32), k(P.arriba2 + 0.2, casa.p.clone().add(new T.Vector3(0, 2, -4)), arriba, 36), k(P.cambia2 + 0.35, casa.p, arriba, 36), k(P.casa, casa.p, hacia(casa.p, casa.o), casa.fov, casa.aire), k(P.fin, casa.p, hacia(casa.p, casa.o), casa.fov, casa.aire));
    return ruta(l, P.fin, 0.45);
  }
  const aquel = () => { fue = true; v.dia(aAquel(), s, false); v.apie(true); v.semanas(semanas, s); if (bandera >= 0) v.bandera(bandera, 0); };
  const hoy = () => { volvio = true; vuelven(); if (saluda) v.saluda(false); v.apie(false); v.dia(aHoy(), null, true); v.semanas(null); v.tu(hoyS, 0, hoyS); luz.pon(0, 0, 0); };
  const suelta = () => { if (saluda) v.saluda(false); saluda = false; }, limpia = () => { suelta(); vuelven(); luz.destruye(); };
  /** Cuánto han girado las estrellas: siempre hacia el mismo lado y sin brincos. Lo que sobra se les quita de día, que no se ven. */
  // Cada fecha tiene su cielo: las estrellas dan la vuelta entera en un año, así que dos recuerdos nunca se ven con las mismas encima.
  const vuelta = 0.55 + 1.7 * noche, gira = () => (t < P.para ? vuelta * paso(P.alza, P.cambia + 1.2, t) + g0 : vuelta * (paso(P.hoy - 1, P.cambia2 + 1.2, t) - 1));
  let g0 = 0;
  if (delCielo) g0 = mano.giro - gira();
  /** Hacia dónde queda la cámara: la miran también cuando se aleja con la luz. */
  const haciaCamara = (p) => { const c = luego ? luego(t).p : toma?.p; return c ? atan2(c.x - p.x, c.z - p.z) : 0; };
  /** Por dónde va de su camino uno que viene, y cuánto camina: de 0 a 1. */
  const vieneEn = () => { const u = tope((t - P.anda) / (P.para - P.anda)); return [arranca(u, 0.16, 0.22), paso(0, 0.16, u) * (1 - paso(0.84, 1, u))]; };
  /** Hacia dónde mira cada uno: `ry`, el cuerpo; `gira` y `cielo`, la cara; `pasos`, lo que se ha volteado en su sitio, que se hace dando pasitos. @type {Record<string, { ry: number, gira: number, cielo: number, pasos: number, va: number }>} */
  const vista = {};
  /** Los ojos de cada uno van a lo que pasa: a «Tú», que viene; a la cámara, mientras celebran; y a la luz, cuando sale. Voltea primero la cara y, si no alcanza, el cuerpo. */
  function atiende(q, /** @type {T.Vector3} */ p, alto1, dt, deFrente) {
    const luzEn = t > P.corre - 0.15, viene = t < P.para - 0.5, o = luzEn ? enLargo(metro(subeLuz(t))).p : viene && deFrente === undefined ? enLargo(mezcla(de0, s, vieneEn()[0])).p : null;
    const base = deFrente ?? haciaCamara(p), de = luzEn ? 1.7 : 1.05, a = o ? tope(corto(atan2(o.x - p.x, o.z - p.z) - base), -de, de) : 0, lejos = o ? hypot(o.x - p.x, o.z - p.z) : 9, sube1 = o ? atan2(o.y + (luzEn ? 0.7 + sobre(metro(subeLuz(t))) : 3) - p.y - alto1 * 0.8, lejos) : 0;
    // De espaldas del todo no se pone nadie: se le ve de lado y la cara va con lo que mira.
    const cuerpo = base + a * (luzEn ? 0.55 : 0.45), w = vista[q] ??= { ry: cuerpo, gira: 0, cielo: 0.1, pasos: 0, va: 0 }, antes = w.ry, k = 1 - exp(-dt * 3.2), n = 1 - exp(-dt * 5);
    w.ry += corto(cuerpo - w.ry) * k;
    w.gira += (tope(o ? corto(base + a - w.ry) : 0, -1, 1) - w.gira) * n;
    w.cielo += ((o ? tope(sube1 * 1.1, 0.02, 0.6) : 0.1) - w.cielo) * n;
    const giro = abs(w.ry - antes);
    w.pasos += giro * 0.55;
    w.va = dt > 0 ? w.va + (0.42 * tope(giro / dt / 1.1) - w.va) * n : w.va;
    return w;
  }
  /** Los cinco: los hermanos esperan; el cachorrito y el más chico vienen detrás de «Tú» y, al llegar, se ponen en su sitio. */
  function losCinco(dt) {
    const [u, a] = vieneEn();
    return Object.fromEntries(Object.entries(sitios).map(([q, { m, l }], i) => {
      const alto1 = MIDE[q], conEl = m < s && (q === 'peluche' || q === 'peque' || abs(l) < 2), m0 = max(0.4, m - anda1), va = conEl ? mezcla(m0, m, u) : m, p = conEl ? punto(va, l * paso(0.55, 0.95, u)) : punto(m, l), anda = conEl && m - m0 > 2 ? a : 0, w = atiende(q, p, alto1, dt, conEl ? haciaCamara(p) : undefined);
      const ry = w.ry + corto(cuesta(va) - w.ry) * anda, brinca = q === 'peluche' || q === 'peque' ? fiesta() && ((t * 1.7 + i * 0.4) % 1) : 0, c = t + i * 2.3, hola = !conEl && t > P.ve - 0.6 && t < P.para + 0.4 && q !== 'chiquitin' ? 1 : 0;
      const H = { anda: max(anda, w.va * (1 - anda)), zanco: ((conEl ? (m - m0) * u : 0) + w.pasos) / (0.577 * alto1), manos: [null, null], gira: w.gira * (1 - anda), cielo: w.cielo, cola: 1 - 0.4 * anda, mece: 0.22 * sin(c * 1.1) * (1 - anda), ladea: 0.05 * sin(c * 0.6), saluda: hola * paso(P.ve - 0.6, P.ve, t) * (1 - paso(P.para - 0.2, P.para + 0.4, t)), brazo: l < 0 ? -1 : 1 };
      if (brinca && brinca < 0.6 && floor(t * 1.7 + i * 0.4) % 3) H.brinca = brinca / 0.6;
      return [q, { p: [p.x, p.y, p.z, ry], L: alto1, H }];
    }));
  }
  let cinco;
  /** A qué altura va la luz en el metro `m`: se desprende de «Tú» y pasa por encima de quien esté en el camino. */
  const campana = (x) => (abs(x) < 1 ? cos((x * PI) / 2) ** 2 : 0);
  const sobre = (m) => Object.entries(sitios ?? {}).reduce((h, [q, e]) => (abs(e.l) < 2 ? max(h, (MIDE[q] + 0.8) * campana((m - e.m) / (2.6 + 0.5 * MIDE[q]))) : h), 8.6 * campana(max(0, m - s - 2) / 6) * paso(s - 5, s, m));
  const fiesta = () => fue && !volvio && t > P.para && t < P.calma;
  /** La hora de la luz. */
  function alumbra() {
    if (!fue) return mezcla(h0, aNoche, paso(P.noche, P.arriba - 0.7, t));
    if (!volvio) return t < P.corre ? mezcla(ALBA, MANANA, paso(P.cambia, P.ve + 0.4, t)) : mezcla(MANANA, 24, ((x) => x * x * (3 - 2 * x) * 0.4 + x * 0.6)(tope((t - P.corre) / (P.arriba2 - P.corre))));
    return deNoche ? h0 : mezcla(ALBA, h0, paso(P.cambia2, P.casa + 0.3, t));
  }
  const di = (que, u) => cuenta?.(que, u);
  /** La mirada sube a las estrellas, desde donde esté. Lo que se pida de último, si es una compra, manda. */
  function alza1(q) {
    if (corto1 && (corto1.ya || q.otro)) return false;
    const { p, o, fov } = yo.pose, d = hacia(p, o), si = Boolean(q.otro) || (fue && !volvio);
    corto1 = { ...q, t: 0, via: yo.via, giro: yo.giro, sol: ((alumbra() % 24) + 24) % 24, get pose() { const k = si ? arranca(tope(this.t / ALZA), 0.3, 0.3) : 0; return { p, o: mira(p, d.clone().lerp(arriba, k).normalize()), fov: mezcla(fov, 36, k), aire: 0.2 }; } };
    return true;
  }
  const yo = {
    get pose() { if (corto1) return corto1.pose; return luego && t > P.cambia ? luego(t) : antes(t); }, lleva: true, get t() { return t; }, get enAquel() { return fue && !volvio; }, get toma() { return toma; }, P,
    // Lo que mira montar.js en cada cuadro.
    get fiesta() { return fiesta(); }, get conTu() { return fue && !volvio ? cinco : undefined; }, get seca() { return fue && !volvio ? de(secas, t < P.corre ? 0 : subeLuz(t)) : undefined; },
    get giro() { return corto1?.ya ? corto1.giro * (1 - paso(0, ALZA, corto1.t)) : gira(); },
    get via() { return corto1 ? (corto1.otro ? max(corto1.via, paso(0.3, ALZA, corto1.t)) : corto1.via * (1 - paso(0, ALZA, corto1.t))) : fue ? (volvio ? 1 - paso(P.cambia2, P.cambia2 + 1.2, t) : max(1 - paso(P.cambia, P.cambia + 1.2, t), paso(P.hoy - 0.6, P.arriba2, t))) : paso(P.alza + 0.6, P.arriba - 0.4, t); },
    /** Algo más importante: la mirada sube a las estrellas y, cuando baja, ya es hoy. Si no se ha salido de hoy, no hace falta. */
    corta(ya, deUna = false) { alza1({ ya, deUna }); },
    /** Lo mismo, y al llegar arriba, el otro recuerdo. */
    alza: (q) => alza1({ otro: q }),
    suelta,
    va(dt) {
      if (corto1) {
        corto1.t += dt;
        const { t: q, ya, otro: sigue, deUna, sol: h } = corto1, lejos = fue && !volvio;
        if (!deUna && (sigue || lejos)) {
          // Anochece por el lado corto: de mañana, el sol vuelve por donde salió.
          v.sol(mezcla(h, h < 12.5 ? NOCHE : NOCHE + 24, paso(0, 0.85 * ALZA, q)) % 24);
          if (q < ALZA) return true;
        }
        if (sigue) { mano.pasa(sigue()); return true; }
        if (lejos) hoy();
        limpia();
        v.sol(null);
        v.sigue(null, deUna, 2.4);
        di('fin', 1);
        ya?.();
        return false;
      }
      t += dt;
      if (!luego ? tapa.miraCamino || t > P.cambia + 0.4 : !lista && t > P.cambia + 0.9) piensa(t > (luego ? P.ve - 0.8 : P.cambia + 0.8), dt);
      v.sol(((alumbra() % 24) + 24) % 24);
      if (!fue) {
        const u = 1 - arranca(tope((t - P.atras) / (P.arriba - P.atras)), 0.2, 0.3), va = metro(u);
        if (t > P.atras) { v.tu(hoyS, 0, va); luz.pon(va, paso(P.atras, P.atras + 0.5, t) * (1 - paso(P.arriba - 0.7, P.arriba, t)), t, 1); di('atras', u); }
        if (t >= P.cambia) aquel(); else return true;
      }
      if (!volvio) {
        const [u, a] = vieneEn(), q = mezcla(de0, s, u), n = subeLuz(t), va = t < P.corre ? min(q, paso(P.anda - 2.6, P.anda - 0.1, t) * s) : metro(n); // el camino se enciende de prisa hasta «Tú», y después con sus pasos
        dist += abs(q - sAntes); sAntes = q;
        cinco = sitios ? losCinco(dt) : undefined;
        aparta();
        const w = atiende('tu', enLargo(q).p, 7.6, dt, haciaCamara(enLargo(q).p));
        v.tu(q, a, va, w.ry, { gira: w.gira * (1 - a), cielo: w.cielo });
        if (cinco) cinco.tu = { p: [...enLargo(q).p.toArray(), w.ry], L: 7.6 };
        luz.pon(va, t < P.corre ? paso(P.anda - 2.6, P.anda - 2, t) * (1 - paso(P.anda - 0.6, P.anda - 0.1, t)) : paso(P.corre, P.corre + 0.5, t), t, 1, t < P.corre ? undefined : sobre);
        if (bandera >= 0) v.bandera(bandera, paso(P.para, P.para + 1.7, t));
        if (t > P.para && !sono) { sono = true; const p = enLargo(s).p; v.salta(p.clone().setY(p.y + 0.4), bandera >= 0 ? 1.9 : 1.3); }
        const si = t > P.para + 0.7 && t < P.corre + 1.4;
        if (si !== saluda) { saluda = si; v.saluda(si); }
        if (t >= P.corre) {
          if (!repartio) { repartio = true; v.semanas(luegoSemanas, metro(1)); }
          v.paradas.forEach((m, i) => { if (i !== bandera && m > s && m + 7 < metro(1)) v.bandera(i, paso(m - 1, m + 7, va)); });
          di('sube', n);
        } else di('alli', paso(P.cambia, P.cambia + 0.6, t));
        if (t >= P.cambia2) { const q = otro?.(); if (q) mano.pasa(q); else hoy(); }
        return true;
      }
      v.tu(hoyS, 0, hoyS);
      di(t < P.casa - 1.1 ? 'llego' : 'fin', 1);
      if (t < P.fin) return true;
      limpia();
      v.sol(null);
      v.sigue(null, false);
      alFin?.();
      return false;
    },
  };
  return yo;
}
