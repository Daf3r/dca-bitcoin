// (871) La puerta de la cueva. Lo que hay adentro (cueva.js) solo se ve al pasar la cascada, así que se baja al ir para allá, mientras la cámara llega. Hasta entonces, y si no
// llegara, se queda uno viendo el agua de frente.
import * as T from 'three';
import { hay, trae } from './aparte.js';
import { rellanos } from './terreno.js';

const { atan, min, PI } = Math;
/** Lo que se pasa por delante del agua: la cámara mira solo cascada. */
export function frente(as) {
  const b = rellanos.poza, d = 7;
  return { p: new T.Vector3(b.x + 0.25, b.y + 1.05, b.z - 1.5 + d), o: new T.Vector3(b.x + 0.12, b.y + 1.1, b.z - 1.5), fov: (atan(min(0.82 / as, 0.9) / d) * 360) / PI, aire: 0 };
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
