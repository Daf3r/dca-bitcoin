// (809) El recuerdo lo cuenta el valle: anochece de prisa, la cámara alza la mirada a las estrellas, que giran al revés, y al bajarla amanece aquel día. «Tú» llega por el camino con el cachorrito y el más chico
// detrás, los hermanos lo esperan, sube su bandera y lo celebran. Después una luz recorre el camino hasta hoy mientras pasan las estaciones, cae la noche y amanece hoy. El día se cambia mientras la cámara mira al
// cielo: nada tapa la pantalla y nada se pone encima. Lo que se lee lo lleva la página, en el sitio del saldo (tele-atras.js), o el letrero del prado (`enLetrero`).
import * as T from 'three';
import { sube } from './recuerdo-mundo.js';
import { RECUERDOS } from './recuerdo-plano.js';
import { ruta } from './recuerdo-ruta.js';
import { sondea } from './tapado.js';
import { enLargo } from './terreno.js';
import { arranca, mezcla, paso, tope } from './util.js';

const { abs, atan, atan2, cos, floor, max, min, PI, sin, tan } = Math;
/** Los segundos de cada cosa. `cambia`: el día, con la cámara en las estrellas; `ve`: ya se ve el camino; `para`: «Tú» está en su sitio; `corre`: sale la luz; `hoy`: llegó a hoy. */
const LUZ = { atras: 1, noche: 0.9, alza: 1.7, arriba: 4.7, cambia: 5.2, cruza: 6.8, ve: 9.3, anda: 8.5, para: 12, calma: 16.9, corre: 17.3, hoy: 23.2, arriba2: 24.5, cambia2: 24.9, casa: 28.1, fin: 28.8 };
/** Con el letrero del prado, además: se baja a él, se lee, y se pasa por encima. */
const LEE = { baja: 8.7, sigue: 11.6, mas: 4.6 };
/** La hora de la luz de aquel día, y la de la noche más honda. */
export const MANANA = 7.45;
const NOCHE = 1, ALBA = 4.7;
/** A cuántos metros de camino vienen detrás de «Tú». */
const DETRAS = { peluche: 6.4, peque: 10.4 }, MIDE = { peluche: 4, peque: 3.92 };
/** Los hermanos lo esperan un poco más allá que de costumbre: con la cámara de lado, así nadie queda detrás de nadie. */
const APARTE = 2.6;
/** De un recuerdo a otro con las flechas: lo que tarda la mirada en llegar a las estrellas. */
const ALZA = 1.3;
const CIELO = [0, sin(0.64), -cos(0.64)];

const mira = (p, d) => p.clone().addScaledVector(d, 100), hacia = (a, b) => b.clone().sub(a).normalize();
/** Hacia dónde se sube en el metro `s`. */
const cuesta = (s) => { const a = enLargo(max(0, s - 0.6)).p, b = enLargo(s + 0.6).p; return atan2(b.x - a.x, b.z - a.z); };
const corto = (a) => a - 2 * PI * Math.round(a / (2 * PI));

/**
 * Desde dónde se ve a todos: que quepan sin que los corte el borde ni los tape la cifra, que nada se les ponga delante y que nadie le tape la cara a otro. `todos`: [sus pies, lo que mide].
 * @param {[T.Vector3, number][]} todos @param {number} giro0 @param {number} as @param {any} tapa @param {number[] | null} [tela] la bandera que se iza @param {number[]} [placa] hasta dónde llega la cifra: su orilla derecha y la de abajo, de -1 a 1
 */
export function tomaDeTodos(todos, giro0, as, tapa, tela = null, [px, py] = [-0.22, 0.42]) {
  const parado = as < 1.2, medio = todos.reduce((m, [p, a]) => m.add(p).add(new T.Vector3(0, a / 2, 0)), new T.Vector3()).multiplyScalar(1 / todos.length), cam = new T.PerspectiveCamera(33, as, 0.5, 900), v = new T.Vector3();
  let mejor = null;
  for (let i = -7; i <= 7; i++) for (const lejos of parado ? [62, 74, 88] : [38, 44, 50, 57]) for (const alto of [3, 7, 11, 15]) {
    const giro = giro0 * 0.5 + i * 0.15, p = new T.Vector3(medio.x + sin(giro) * lejos, medio.y + alto, medio.z + cos(giro) * lejos);
    if (tapa?.mapa && !tapa.libre(p, 2)) continue;
    const ve = tapa?.mapa ? todos.map(([q, a]) => tapa.ve(p, { x: q.x, y: q.y, z: q.z, alto: a })) : todos.map(() => 1), falta = ve.reduce((s, k) => s + (1 - k) ** 2, 0);
    if (mejor && falta * 5 > mejor.nota) continue;
    for (const lado of parado ? [0] : [0.1, 0.22, 0.34]) for (const baja of parado ? [0.3] : [0.05, 0.18, 0.3]) {
      cam.position.copy(p);
      const t = tan((cam.fov * PI) / 360), d = hacia(p, medio), g = atan2(d.x, d.z) + atan(lado * t * as), c = Math.asin(d.y) + atan(baja * t), o = new T.Vector3(sin(g) * cos(c), sin(c), cos(g) * cos(c));
      cam.lookAt(mira(p, o)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const cajas = todos.map(([q, a]) => { const l = q.distanceTo(p), y0 = v.copy(q).project(cam).y, x = v.x, y1 = v.copy(q).setY(q.y + a * 1.08).project(cam).y; return { x, w: ((a > 5 && a < 9 ? 0.46 : 0.4) * a) / (l * t * as), y0, y1, l }; });
      let nota = falta * 5 + abs(giro - giro0) * 0.5 + abs(lejos - 44) * 0.012 + abs(alto - 7) * 0.02;
      for (const [n, b] of cajas.entries()) {
        nota += 9 * (max(0, b.x + b.w - 0.93) + max(0, -0.93 - b.x + b.w) + max(0, b.y1 - 0.86) + max(0, -0.86 - b.y0));
        if (b.x - b.w < px && b.y1 > py) nota += 1 + 3 * min(1, (px - b.x + b.w) / b.w); // debajo de la cifra
        for (const e of cajas.slice(n + 1)) {
          const [ante, tras] = b.l < e.l ? [b, e] : [e, b], cara = tras.y1 - (tras.y1 - tras.y0) * 0.45, x = min(b.x + b.w, e.x + e.w) - max(b.x - b.w, e.x - e.w), y = min(ante.y1, tras.y1) - max(ante.y0, cara);
          if (x > 0 && y > 0) nota += (4 * x) / (2 * tras.w); else if (x > 0 && min(b.y1, e.y1) > max(b.y0, e.y0)) nota += (0.8 * x) / (2 * tras.w);
        }
      }
      // La bandera que se iza se ve entera: ni detrás de alguien ni debajo de la cifra.
      if (tela) {
        const l = v.set(...tela).distanceTo(p), { x, y } = v.project(cam), w = 1.7 / (l * t * as), al = 1.2 / (l * t);
        for (const b of cajas) if (min(b.x + b.w, x + w) > max(b.x - b.w, x - w) && min(b.y1, y + al) > max(b.y0, y - al)) nota += 3 * min(1, (min(b.x + b.w, x + w) - max(b.x - b.w, x - w)) / (2 * w));
        if (abs(x) + w > 0.93 || y + al > 0.9 || (x - w < px && y + al > py)) nota += 3;
      }
      if (!mejor || nota < mejor.nota) mejor = { nota, p, o, giro, lejos, alto, medio, fov: cam.fov, lado, baja };
    }
  }
  return mejor;
}
/**
 * Un recuerdo, y los que le sigan. De uno a otro no se vuelve a hoy: se pasa por las estrellas, y la luz va de donde se quedó a donde sigue.
 * @param {any} v lo que presta el valle (montar.js: `prestado`) @param {Parameters<typeof uno>[1]} op
 */
export function recuerdo(v, op) {
  const mano = { h0: v.hora, hoyS: v.hoy, luz: sube(v), tapa: sondea(v), pasa: (/** @type {any} */ otro) => { const giro = esta.giro; esta.suelta(); esta = uno(v, otro, { ...mano, giro }); } };
  v.e.add(mano.luz);
  v.compila([mano.luz]);
  v.guarda();
  mano.tapa.lista('recuerdo');
  let esta = uno(v, op, mano);
  return {
    lleva: true, get pose() { return esta.pose; }, get t() { return esta.t; }, get enAquel() { return esta.enAquel; }, get toma() { return esta.toma; }, get P() { return esta.P; },
    get fiesta() { return esta.fiesta; }, get espera() { return esta.espera; }, get conTu() { return esta.conTu; }, get seca() { return esta.seca; }, get giro() { return esta.giro; }, get via() { return esta.via; },
    corta: (/** @type {() => void} */ ya, deUna = false) => esta.corta(ya, deUna),
    /** A otro recuerdo, por las estrellas. Devuelve si pudo. */
    salta: (/** @type {() => any} */ otro) => esta.alza(otro),
    va: (/** @type {number} */ dt) => esta.va(dt),
  };
}
/**
 * @param {any} v
 * @param {{ alts: number[], secas: number[], semanas: number[], bandera: number, enLetrero?: [string, string, string] | null, aAquel: () => any, aHoy: () => any, cuenta?: (que: string, u: number) => void, otro?: (() => any) | null, luegoSemanas?: number[] | null, placa?: () => number[], alFin?: () => void }} op `alts`: por dónde iba el saldo desde aquel día
 *   hasta hoy, a pasos iguales; `secas`, lo mismo con el zacate; `cuenta`: lo que la página escribe en cada cuadro; `otro`: el recuerdo que sigue, y entonces
 *   `alts` llega hasta él y `luegoSemanas` son los faroles de ese día
 * @param {any} mano lo que se comparte de un recuerdo a otro; con `giro`, se viene de las estrellas
 */
function uno(v, { alts, secas, semanas, bandera = -1, enLetrero = null, aAquel, aHoy, cuenta, otro = null, luegoSemanas = null, placa, alFin }, mano) {
  const de = (l, u) => { const q = tope(u) * (l.length - 1), i = min(l.length - 2, floor(q)); return l.length > 1 ? mezcla(l[i], l[i + 1], q - i) : l[0]; }, metro = (u) => max(3, v.metro(de(alts, u)));
  const P = { ...LUZ }, s = metro(0), as = v.as, casa = v.casa(), { h0, hoyS, luz, tapa } = mano, delCielo = mano.giro !== undefined, fila = RECUERDOS.reduce((a, b) => (abs(b[0] - s) < abs(a[0] - s) ? b : a)), de0 = max(0.4, s - 9);
  if (enLetrero) for (const k of ['ve', 'anda', 'para', 'calma', 'corre', 'hoy', 'arriba2', 'cambia2', 'casa', 'fin']) P[k] += LEE.mas;
  // A la noche se llega por el lado corto: de mañana, el sol vuelve por donde salió; de tarde, se pone.
  const aNoche = h0 < 12.5 ? NOCHE : NOCHE + 24, deNoche = h0 > 19.3 || h0 < 5, arriba = new T.Vector3(...CIELO), sitio = enLetrero && v.letrero.sitio;
  // Con el letrero, mientras se miran las estrellas la cámara ya va hacia él: al cambiar el día no se mueve.
  const alto = sitio ? new T.Vector3(sitio[0] - 5, sitio[1] + 9.5, sitio[2] + 31) : v.casa().p.clone().add(new T.Vector3(0, 3, -6));
  let t = delCielo ? P.cambia : 0, fue = false, volvio = false, saluda = false, sono = false, repartio = false, corto1 = null, toma = null, F = null, dist = 0, sAntes = de0;
  const antes = ruta([[0, casa.p.toArray(), casa.o.toArray(), casa.fov, casa.aire], [P.alza - 0.5, casa.p.toArray(), mira(casa.p, hacia(casa.p, casa.o)).toArray(), casa.fov, casa.aire], [P.arriba, alto.toArray(), mira(alto, arriba).toArray(), 36, 0.2], [P.cambia + 0.6, alto.toArray(), mira(alto, arriba).toArray(), 36, 0.2]], P.cambia + 0.6);
  let luego = null;

  const subeLuz = (q) => arranca(tope((q - P.corre) / (P.hoy - P.corre)), 0.2, 0.25);
  /** La cámara, de las estrellas de aquel día a la portada de hoy. */
  function traza() {
    const junto = v.her.junto ?? [], yo = enLargo(s).p, todos = [[yo, 7.6], ...junto.map(([p, m]) => [p, m]), ...['peluche', 'peque'].map((q) => [enLargo(max(0.2, s - DETRAS[q])).p, MIDE[q]])];
    toma = tomaDeTodos(todos, fila[1], as, tapa, bandera >= 0 ? v.tela(bandera) : null, placa?.());
    const { p, o, fov, medio } = toma, gira = (a, k) => { const q = p.clone().sub(medio).applyAxisAngle(new T.Vector3(0, 1, 0), a).multiplyScalar(k).add(medio), d = o.clone().applyAxisAngle(new T.Vector3(0, 1, 0), a); return [q, d]; };
    const s1 = Math.sign(p.x - medio.x) || 1, [p0, d0] = gira(-0.11 * s1, 1.1), [p1, d1] = gira(0.1 * s1, 0.97), alza1 = d0.clone().setY(0).normalize().multiplyScalar(cos(0.66)).setY(sin(0.66)), k = (q, a, d, f = fov, aire = 0.2) => [q, a.toArray(), mira(a, d).toArray(), f, aire], l = [k(P.cambia, alto, arriba, 36)];
    const frente = p0.clone().add(new T.Vector3(0, 5, 6));
    if (enLetrero) {
      // El letrero, de cerca y de frente, con la montaña detrás; y por encima de él, a donde va «Tú».
      const [x, y, z] = sitio, a = new T.Vector3(x - 5, y + 6.5, z + 31), b = new T.Vector3(x - 3.4, y + 6.2, z + 28), en = new T.Vector3(x - 2.6, y + 6.4, z), alza2 = hacia(a, en).setY(0).normalize().multiplyScalar(cos(0.66)).setY(sin(0.66));
      l.push(k(P.cruza, alto, alza2, 35), k(LEE.baja, a, hacia(a, en), 35), k(LEE.sigue, b, hacia(b, en), 35), k((LEE.sigue + P.ve) / 2 + 0.2, b.clone().lerp(p0, 0.5).setY(max(b.y + 9, mezcla(b.y, p0.y, 0.5) + 5)), hacia(b, medio), fov));
    } else l.push(k(P.cambia + 0.9, alto, arriba, 36), k(P.cruza + 0.35, alto.clone().lerp(frente, 0.55), alza1, 36)); // quieta un momento, y de las estrellas se baja hacia ellos
    l.push(k(P.ve, p0, d0), k(P.corre - 0.1, p1, d1));
    // Con la luz: siempre en la recta que va de ella a la portada, que desde ahí todo el camino se ve.
    const cerca = tope(p1.distanceTo(yo) / casa.p.distanceTo(yo), 0.2, 0.6);
    for (const u of [0.3, 0.55, 0.8]) { const q = mezcla(P.corre, P.hoy, u), x = enLargo(metro(subeLuz(q))).p, a = x.clone().lerp(casa.p, mezcla(cerca, 0.72, u)); l.push(k(q, a, hacia(a, x.clone().add(new T.Vector3(-3 * u, 5 + 3 * u, 0))), mezcla(fov, 33, u))); }
    const fin = enLargo(metro(1)).p, a = fin.clone().lerp(casa.p, 0.86);
    l.push(k(P.hoy + 0.25, a, hacia(a, fin.clone().add(new T.Vector3(-2, 7, 0))), 32), k(P.arriba2 + 0.2, casa.p.clone().add(new T.Vector3(0, 2, -4)), arriba, 36), k(P.cambia2 + 0.35, casa.p, arriba, 36), k(P.casa, casa.p, hacia(casa.p, casa.o), casa.fov, casa.aire), k(P.fin, casa.p, hacia(casa.p, casa.o), casa.fov, casa.aire));
    luego = ruta(l, P.fin, 0.45);
  }
  const aquel = () => { fue = true; v.dia(aAquel(), s, false, Boolean(enLetrero)); v.semanas(semanas, s); if (bandera >= 0) v.bandera(bandera, 0); if (enLetrero) v.letrero.recuerda(enLetrero); traza(); };
  const hoy = () => { volvio = true; if (saluda) v.saluda(false); if (enLetrero) v.letrero.recuerda(null); v.dia(aHoy(), null, true); v.semanas(null); v.tu(hoyS, 0, hoyS); luz.pon(0, 0, 0); };
  const suelta = () => { if (saluda) v.saluda(false); saluda = false; }, limpia = () => { suelta(); luz.destruye(); };
  /** Cuánto han girado las estrellas: siempre hacia el mismo lado y sin brincos. Lo que sobra se les quita de día, que no se ven. */
  const gira = () => (t < P.para ? 0.9 * paso(P.alza, P.cambia + 1.2, t) + g0 : 0.9 * paso(P.hoy - 1, P.cambia2 + 1.2, t) - 0.9);
  let g0 = 0;
  if (delCielo) g0 = mano.giro - gira();
  /** Hacia dónde queda la cámara: la miran también cuando se aleja con la luz. */
  const haciaCamara = (p) => { const c = luego ? luego(t).p : toma?.p; return c ? atan2(c.x - p.x, c.z - p.z) : 0; };
  /** A qué metro va «Tú» y cuánto camina. */
  const anda = () => { const u = tope((t - P.anda) / (P.para - P.anda)); return [mezcla(de0, s, arranca(u, 0.16, 0.22)), paso(0, 0.16, u) * (1 - paso(0.84, 1, u))]; };
  /** El cachorrito y el más chico, detrás de él. */
  function acompanan() {
    const [q, a] = anda();
    return Object.fromEntries(Object.entries(DETRAS).map(([n, d], i) => {
      const m = max(0.2, q - d), { p } = enLargo(m), L = MIDE[n], de1 = cuesta(m), frente = haciaCamara(p), k = m > 0.21 ? a : 0, brinca = fiesta() ? ((t * 1.7 + i * 0.4) % 1) : 0;
      return [n, { p: [p.x, p.y + 0.22, p.z, de1 + corto(frente - de1) * (1 - k)], L, H: { anda: k, zanco: dist / (0.577 * L), manos: [null, null], cielo: 0.1, cola: 1 - 0.4 * k, mece: 0.2 * sin(t * 1.3 + i), ...(brinca && brinca < 0.6 && floor(t * 1.7 + i * 0.4) % 3 ? { brinca: brinca / 0.6 } : {}) } }];
    }));
  }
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
    get pose() { if (corto1) return corto1.pose; return fue && luego ? luego(t) : antes(t); }, lleva: true, get t() { return t; }, get enAquel() { return fue && !volvio; }, get toma() { return toma; }, P,
    // Lo que mira montar.js en cada cuadro.
    get fiesta() { return fiesta(); }, get espera() { return fue && !volvio ? s + APARTE : undefined; }, get conTu() { return fue && !volvio ? acompanan() : undefined; }, get seca() { return fue && !volvio ? de(secas, t < P.corre ? 0 : subeLuz(t)) : undefined; },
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
      v.sol(((alumbra() % 24) + 24) % 24);
      if (!fue) {
        const u = 1 - arranca(tope((t - P.atras) / (P.arriba - P.atras)), 0.2, 0.3), va = metro(u);
        if (t > P.atras) { v.tu(hoyS, 0, va); luz.pon(va, paso(P.atras, P.atras + 0.5, t) * (1 - paso(P.arriba - 0.7, P.arriba, t)), t, 1); di('atras', u); }
        if (t >= P.cambia) aquel(); else return true;
      }
      if (!volvio) {
        const [q, a] = anda(), n = subeLuz(t), va = t < P.corre ? min(q, paso(P.anda - 1.6, P.para - 0.6, t) * s) : metro(n);
        dist += abs(q - sAntes); sAntes = q;
        v.tu(q, a, va, haciaCamara(enLargo(q).p));
        luz.pon(max(0, va - (t < P.corre ? 0.6 : 0)), t < P.corre ? paso(P.anda - 1.6, P.anda - 1, t) * (1 - paso(P.para - 0.4, P.para + 0.4, t)) : paso(P.corre - 0.3, P.corre + 0.4, t), t, 1);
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
