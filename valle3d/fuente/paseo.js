// (612) Por dónde se puede pasear cada animal: qué parte del prado es suya, qué hay plantado en ella y cómo se reparte el rato en muchas paradas
// cortas, para que nadie se quede clavado en un sitio. Lo usan los guiones de rutas.js; quien parte las paradas es andanzas.js.
import { CLARO_DE_PIE, PRADO_DE_PIE } from './mundo.js';
import { PALO, PRADO } from './prado.js';

const { abs, hypot, max, min } = Math;
/** (851) Cuánto se corrió, en ese mapa, el claro del encuadre vertical: con él va todo lo suyo. */
const DX = CLARO_DE_PIE[0] + 28.6, DZ = CLARO_DE_PIE[1] - 116, corrido = (l) => l.map(([x, z, r]) => [x + DX, z + DZ, r]);
/** Lo que hay en el claro (visitas.js), desde su centro: [x, z]. */
export const TOCON = [-1.35, -0.3], FLOR = [1.55, -0.35], PIEDRA = [0.35, 0.75], ALTO_TOCON = 0.78;
/** (697) En vertical, el césped que se ve por encima del letrero: entre el borde de la plaza, las tablas y la orilla de la pantalla. `mas`: cuánto se puede pasar de ahí quien es grande. */
export function cesped(X, Z, mas = 0) {
  const x = X - DX, z = Z - DZ;
  return x > -37 - mas && z > 114.3 - max(0, x + 32) * 0.36 && z < 119.4 + min(0, x + 31.5) * 0.55 + mas && x < -21.6 - max(0, z - 113) * 0.9 + mas * 0.6;
}
/**
 * El prado de cada encuadre: hasta dónde se anda sin salirse de la pantalla ni acercarse a los vecinos, y desde dónde mira la cámara. Medido con
 * la cámara de la app y la gente de cada momento pasando. La semana del circo, los osos rodean la carpa por la derecha: de ese lado no se va.
 */
const ZONA = {
  ancho: { dentro: (x, z) => x > -10.6 && x < 21 && z > 108.8 && z < 117.4, mira: [0, 1] },
  circo: { dentro: (x, z) => x > -11 && x < 6 && z > 109.6 + max(0, x) * 0.42 && z < 117.4, mira: [0, 1] },
  alto: { dentro: cesped, mira: [-0.53, 0.85] },
};
/** Lo plantado que no se puede pisar (el pasto sí): [x, z, radio]. Medido con el valle ya sembrado. */
const PLANTADO = {
  ancho: [[12.3, 109.4, 0.8], [21.2, 115.3, 1], [22.5, 116, 1], [23.8, 114.1, 1.25], [13.4, 115.4, 0.5], [8.5, 118.7, 0.85], [1, 119.6, 0.95], [-1.5, 118.6, 1], [13.9, 118.5, 0.95], [16.5, 118.5, 0.5], [-13.3, 113.7, 1.7], [-14.5, 117.4, 1.3]],
  alto: PRADO_DE_PIE?.estorba ?? [[-20.1, 118.7, 0.75], [-43.8, 118.9, 0.6], [-40.1, 119.3, 0.4], [-33.7, 117.9, 0.35], [-36.4, 122.5, 0.3]],
};
PLANTADO.circo = PLANTADO.ancho;
/** Lo que queda libre entre el camino recto de `a` a `b` y el estorbo que más se le acerca. */
const hueco = (a, b, E) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1;
  let m = Infinity;
  for (const [x, z, k] of E) { const u = min(1, max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l)); m = min(m, hypot(a[0] + dx * u - x, a[1] + dz * u - z) - k); }
  return m;
};
/** Si de `a` se puede ir a `b` y de ahí seguir a `sig` sin rozar nada; o, si ya se iba cerca de algo, sin acercarse más. `lejos`: tampoco vale quedarse al lado de `sig`. */
const pasa = (E, r, lejos) => (a, b, sig) => (!sig || hypot(b[0] - sig[0], b[1] - sig[1]) > lejos) && hueco(a, b, E) > min(r, hueco(a, a, E) - 0.02) && (!sig || hueco(b, sig, E) > min(r, hueco(a, sig, E) - 0.02));
/** De `a` a `b` sin rozar nada: los puntos por los que hay que pasar para rodear lo que quede en medio, y `b`. */
const rodeo = (E, r) => (a, b) => {
  const P = [a, b];
  for (let n = 0; n < 4; n++) {
    let peor = 0.06, donde = null;
    for (let i = 1; i < P.length; i++) {
      const [p, q] = [P[i - 1], P[i]], dx = q[0] - p[0], dz = q[1] - p[1], l = dx * dx + dz * dz || 1;
      for (const [x, z, k] of E) {
        const u = ((x - p[0]) * dx + (z - p[1]) * dz) / l;
        if (u < 0.02 || u > 0.98) continue;
        const nx = p[0] + dx * u - x, nz = p[1] + dz * u - z, d = hypot(nx, nz), cabe = min(r, hypot(p[0] - x, p[1] - z) - k, hypot(q[0] - x, q[1] - z) - k), falta = cabe - (d - k);
        if (falta <= peor) continue;
        const [vx, vz] = d > 0.05 ? [nx / d, nz / d] : [-dz / Math.sqrt(l), dx / Math.sqrt(l)];
        peor = falta; donde = [i, [x + vx * (k + cabe + 0.12), z + vz * (k + cabe + 0.12)]];
      }
    }
    if (!donde) break;
    P.splice(donde[0], 0, donde[1]);
  }
  return P.slice(1);
};
/** Todo lo que estorba en el prado de un encuadre, con su claro [x, z, tamaño]. */
export function estorbos(cual, [cx, cz, e]) {
  return [[TOCON, 0.85], [FLOR, 0.5], [PIEDRA, 0.7], [PALO[cual], 0.5]].map(([[x, z], r]) => [cx + x * e, cz + z * e, r * e]).concat(PRADO[cual].matas.map(([x, z, k]) => [x, z, 0.6 * k]), PLANTADO[cual]);
}
/** Si alguien parado en `p` queda detrás de algo visto desde la cámara. */
const tapado = ([x, z], E, [mx, mz]) => E.some(([a, b, r]) => { const dx = a - x, dz = b - z, u = dx * mx + dz * mz; return u > 0 && u < 2.6 && abs(dx * mz - dz * mx) < r + 0.3; });
/**
 * Lo que andanzas.js necesita para repartir el rato de quien anda por el prado. `va(punto)`: cómo llega hasta allí. `radio`: de cuánto son sus
 * paseos. `cada`: lo más que se queda en un sitio. `quieto`: qué parte del rato puede estar parado. `cuerpo`: lo que ocupa.
 * `grande`: se le ve aunque tenga algo delante.
 */
export function pasea(cual, L, va, { radio = [2, 7.5], cuerpo = 0.45, cada = 8, quieto = 0.42, corto, semi = 5, luego, dentro = ZONA[cual].dentro, grande = false } = {}) {
  const e = L[2], E = estorbos(cual, L), { mira } = ZONA[cual], libre = pasa(E, cuerpo * e, radio[0] * e);
  return { va, cada, quieto, corto, semi, luego, radio, rodea: rodeo(E, cuerpo * e), libre: (a, b, sig) => dentro(...b) && (grande || !tapado(b, E, mira)) && libre(a, b, sig) };
}
/** Para quien se va deprisa: por dónde pasa sin pisar nada de lo que hay en el prado. */
export const esquiva = (cual, L, cuerpo = 0.45) => rodeo(estorbos(cual, L), cuerpo * L[2]);
/** Lo que hay en la orilla de la plaza: la banca del frente, el sitio del perro, que se guarda a más de un metro, y el claro del encuadre vertical, que en el otro no está. */
const EN_LA_ORILLA = [[-37.5, 111.7, 1.4], [-29.6, 111.4, 2.2], ...corrido([[-30.2, 115.6, 0.9], [-26.7, 115.6, 0.6], [-25.4, 113.2, 0.6], [-22.6, 113.4, 0.7], [-34.6, 116.4, 0.7]])];
/** En la plaza, cada quien en su pedazo: [x de, x a, z de, z a]. */
export const enPlaza = ([a, b, c, d], va, { radio = [1.2, 4], cada = 8, quieto = 0.38, semi = 5, luego } = {}) => ({ va, radio, cada, quieto, semi: semi + (PRADO_DE_PIE?.azar ?? 0), luego, libre: (de, p, sig) => p[0] > a && p[0] < b && p[1] > c && p[1] < d && pasa(EN_LA_ORILLA, 0.5, radio[0])(de, p, sig) });
/** Las cartas de una baraja en otro orden, según `az`. */
export const baraja = (az, l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
