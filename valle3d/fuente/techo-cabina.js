// (830) El techo de una cabina del teleférico, aparte para que cada mapa le ponga el suyo. `y2`, lo alto de sus paredes; `W` y `D`, su ancho y su fondo (teleferico.js: `CABINA`).
import * as T from 'three';

/** Azul, abombado, con su filo. */
export const techoDeCabina = (m, y2, W, D) => m.pon(new T.SphereGeometry(1, 28, 8, 0, 6.2832, 0, Math.PI / 2), '#2a6fb4', { y: y2 + 0.06, sx: W * 0.64, sy: 0.42, sz: D * 0.65 }).torno([[0, 0], [1, 0], [1.02, 0.05], [1, 0.1], [0, 0.1]], '#1f558e', { y: y2 + 0.01, sx: W * 0.645, sz: D * 0.655, n: 30 });
