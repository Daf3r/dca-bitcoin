// (806) La Historia dentro del mapa: se escoge una fecha y el valle va a ese día. La nube tapa un segundo, al abrirse es aquella tarde, «Tú» llega a donde iba y la cámara se queda ahí, meciéndose, hasta que
// se escoja otra o se vuelva a hoy. Es el mismo recuerdo de la tele (tele-viva.js), pero lo lleva la mano: por eso va más rápido y no se acaba solo.
import * as T from 'three';
import { RECUERDOS } from './recuerdo-plano.js';
import { filaSinCortar, tomaDe } from './recuerdo-ruta.js';
import { sondea } from './tapado.js';
import { enLargo } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

const { abs, cos, max, min, sin } = Math, TARDE = 16.9;
/** Los segundos desde que se toca una fecha. */
const P = { tapa: 0.95, abre: 1.35, claro: 2.85, luz: 1.7, anda: 2.3, llega: 4.7, sienta: 6.2 };
const suave = (u) => u * u * (3 - 2 * u);

/** @param {any} v @param {{ nube: any, luz: any }} de @param {{ alLlegar?: (r: any) => void, alFin?: () => void }} op */
export function visita(v, { nube, luz }, { alLlegar, alFin }) {
  /** Lo que se ve y lo que sigue: `alt`, `semanas`, `bandera`, `dia()`. @type {any} */
  let r = null, sigue = null, hoy = false, tapado = false, t = 0, reloj = 0, s = 0, desde = 0, de = 0, k0 = 0, pose = v.casa(), sale = pose, F = null, saluda = false, sono = false, corta = null, dicho = false, fila = RECUERDOS[0], miro = true, tapa = null;
  const lado = new T.Vector3(), atras = new T.Vector3(), copia = (q) => ({ p: q.p.clone(), o: q.o.clone(), fov: q.fov, aire: q.aire });
  v.compila([nube, luz]);
  const deja = () => { if (saluda) v.saluda(false); saluda = sono = false; if (r?.bandera >= 0) v.bandera(r.bandera, 1); luz.pon(0, 0, 0); };
  function toma(/** @type {any} */ f) {
    F = { ...tomaDe(s, f, v.as), giro: f[1], lado: f[4] };
    atras.subVectors(F.p, F.o).setY(0).normalize();
    lado.set(atras.z, 0, -atras.x).multiplyScalar(F.lado);
  }
  /** Tapado por la nube, se cambia el día. */
  function cambia() {
    tapado = true;
    deja();
    if (hoy) {
      v.sol(null); v.dia(sigue.dia(), null, true); v.semanas(null);
      desde = min(s, v.hoy);
      return;
    }
    const antes = r ? s : 0;
    r = sigue;
    s = max(3, v.metro(r.alt));
    // Si la fecha es más nueva, la luz sigue desde donde iba; si es más vieja, el camino ya está encendido hasta ahí.
    desde = antes < s ? antes : max(0, s - 12);
    de = max(0.3, s - 9);
    fila = RECUERDOS.reduce((a, b) => (abs(b[0] - s) < abs(a[0] - s) ? b : a));
    toma(fila);
    miro = false;
    v.dia(r.dia(), de, false); v.semanas(r.semanas, s); v.sol(TARDE);
    if (r.bandera >= 0) v.bandera(r.bandera, 0);
  }
  /** Llega por un lado y desde atrás, y después no se queda nunca quieta del todo: va y viene un par de metros. */
  function camara() {
    if (!tapado) { const u = suave(tope(t / (P.tapa + 0.5))); return { p: sale.p.clone().lerp(sale.o, 0.10 * u).add(new T.Vector3(0, 1.4 * u, 0)), o: sale.o.clone(), fov: sale.fov, aire: 0.2 }; }
    const w = t - P.tapa, e = 1 - Math.exp(-w * 0.62) * (1 + w * 0.62);
    if (hoy) { const c = v.casa(); return { p: c.p.clone().add(new T.Vector3(-5 * (1 - e), 3 * (1 - e), -16 * (1 - e))), o: c.o.clone().add(new T.Vector3(0, 2 * (1 - e), 0)), fov: c.fov, aire: mezcla(0.2, c.aire, e) }; }
    const va = -5.5 * (1 - e) + 1.7 * sin((w - 4.2) * 0.16) * paso(3, 7, w);
    return { p: F.p.clone().addScaledVector(lado, va).addScaledVector(atras, 13 * (1 - e) + 0.8 * cos(w * 0.11) * paso(3, 7, w)).add(new T.Vector3(0, 4.5 * (1 - e), 0)), o: F.o.clone(), fov: F.fov, aire: 0.2 };
  }
  return {
    get pose() { return pose; }, lleva: true, get t() { return t; }, get enAquel() { return Boolean(r) && !hoy; },
    /** Va a otra fecha; se puede pedir a mitad de camino, y gana la última. */
    ve(que) { nube.va(que.alt > (r && !hoy ? r.alt : 9) ? 1 : -1); sigue = que; hoy = false; t = 0; tapado = dicho = false; k0 = nube.k ?? 0; sale = copia(pose); },
    aHoy(dia) { nube.va(1); sigue = { dia }; hoy = true; t = 0; tapado = false; k0 = nube.k ?? 0; sale = copia(pose); },
    /** Se cierra el mapa: se vuelve a hoy de una vez, con lo que devuelva `dia`. */
    corta(ya, dia) { corta ??= { ya, dia }; },
    va(dt) {
      reloj += dt;
      if (corta) {
        if (r && !(hoy && tapado)) { hoy = true; sigue = corta; cambia(); }
        v.tu(v.hoy, 0, v.hoy);
        luz.pon(0, 0, 0);
        nube.pon(0, 0, v.as);
        v.sigue(null, true);
        corta.ya?.();
        return true;
      }
      if (!sigue) return true;
      t += dt;
      const k = t < P.tapa ? max(k0, suave(tope(t / P.tapa))) : 1 - paso(P.abre, P.claro, t);
      if (!tapado && t >= P.tapa) cambia();
      nube.pon(k, reloj, v.as);
      // Con la nube aún cerrada: si el borde parte a alguien de los que andan ahí ese día, la toma se abre (808).
      if (!miro && !hoy && t > P.tapa + 0.12 && ((tapa ??= sondea(v)).lista(`historia ${r.alt}`) || t > P.abre - 0.05)) { miro = true; const f = filaSinCortar(v, s, fila, v.as, tapa); if (f !== fila) toma(f); }
      pose = camara();
      if (!tapado) return true;
      const w = t;
      if (hoy) {
        const u = suave(tope((w - P.luz) / 2.6)), va = mezcla(desde, v.hoy, u);
        v.tu(v.hoy, 0, va);
        luz.pon(va, 0.9 * paso(P.luz, P.luz + 0.4, w) * (1 - paso(P.luz + 2.2, P.luz + 2.8, w)), reloj, 1 - paso(P.luz + 2.6, P.luz + 3.3, w));
        if (w > P.luz + 3.4) { nube.pon(0, 0, v.as); v.sigue(null, false); alFin?.(); return false; }
        return true;
      }
      const u = tope((w - P.anda) / (P.llega - P.anda)), donde = mezcla(de, s, suave(u)), va = mezcla(desde, s, suave(tope((w - P.luz) / (P.llega - P.luz)))), anda = paso(0, 0.16, u) * (1 - paso(0.82, 1, u));
      v.tu(donde, anda, min(va, donde), 0.26 + (F.giro - 0.08) * 0.85);
      luz.pon(min(va, donde - 0.6), paso(P.luz, P.luz + 0.4, w) * (1 - paso(P.llega - 0.5, P.llega + 0.3, w)), reloj, 1);
      if (r.bandera >= 0) v.bandera(r.bandera, paso(P.llega - 0.1, P.llega + 1.5, w));
      if (w > P.llega && !sono) { sono = true; v.salta(enLargo(s).p.clone().setY(enLargo(s).p.y + 0.4), r.bandera >= 0 ? 1.9 : 1.2); }
      if (w > P.llega && !dicho) { dicho = true; alLlegar?.(r); }
      // Saluda al llegar, y de vez en cuando otra vez.
      const h = w - P.sienta, ahora = h > 0 && h % 16 < 4.4;
      if (ahora !== saluda) { saluda = ahora; v.saluda(ahora); }
      return true;
    },
  };
}
