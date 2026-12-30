// (871) La puerta de la cueva. Lo que hay adentro (cueva.js) solo se ve al pasar la cascada, así que se baja al ir para allá, mientras la cámara llega. Hasta entonces, y si no
// llegara, se queda uno viendo el agua de frente.
import * as T from 'three';
import { hay, trae } from './aparte.js';
import { rellanos, rioAlto } from './terreno.js';

const { atan, max, min, PI } = Math;
/** Lo que se pasa por delante del agua: la cámara mira solo cascada. Donde cae de más bajo la mira más abajo y más de cerca: si no, asomaba el río por encima del labio. */
export function frente(as) {
  const b = rellanos.poza, d = 7, labio = rioAlto.at(-1).p.y + 0.14 - b.y, w = min(1, as * 0.6), me = min(0.82 / as, 0.9, labio * (0.38 - 0.1 * w)), y = min(1.1, labio - 0.1 - 0.26 * w - me);
  return { p: new T.Vector3(b.x + 0.25, b.y + max(y, 0.9) - 0.05, b.z - 1.5 + d), o: new T.Vector3(b.x + 0.12, b.y + y, b.z - 1.5), fov: (atan(me / d) * 360) / PI, aire: 0 };
}

/** La cueva para montar.js, esté o no. @param {{ r: T.WebGLRenderer, cam: T.PerspectiveCamera, alListo: () => void }} con */
export function gruta(con) {
  let g = null, q, quiere = null;
  const arma = (m) => { if (!g) { g = m.gruta(con); g.pon(q); } return g; };
  /** Si falla, lo intenta otras veces: uno sigue frente al agua. */
  const pide = (veces) => trae('cueva').then((x) => { if (quiere !== null) arma(x).prepara(quiere); }).catch(() => { if (veces && quiere !== null) setTimeout(pide, 4000, veces - 1); });
  return {
    get dentro() { return Boolean(g?.dentro); }, get saliendo() { return Boolean(g?.saliendo); }, get lista() { return Boolean(g?.lista); }, get cuantos() { return g?.cuantos ?? 0; }, get tocado() { return g?.tocado ?? null; },
    pon(v) { q = v; g?.pon(v); },
    prepara(as) {
      const m = hay('cueva');
      quiere = as;
      if (m) arma(m).prepara(as); else pide(4);
    },
    entra() { g?.entra(); }, sale() { g?.sale(); }, corta() { quiere = null; g?.corta(); }, dibuja() { g?.dibuja(); },
    pinta: (...a) => g?.pinta(...a) ?? false,
    toca: (...a) => g?.toca(...a) ?? null,
    destruye() { quiere = null; g?.destruye(); },
  };
}
