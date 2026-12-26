// Lo que comparten las dos composiciones del volcán: la falda cóncava, las terrazas del cafetal y dónde hay cafetal. Se cose delante de cada FORMA.
const POR_TERRAZA = 2.1; // cuánto sube cada terraza
/** El borde de la boca según el rumbo, en grados: 0, a la derecha; 90, hacia quien mira; 180, a la izquierda; 270, al fondo. */
const bordeDe = (B) => (g) => { let i = 0; while (g > B[i + 1][0]) i++; const [a, u] = B[i], [b, v] = B[i + 1], t = (g - a) / (b - a); return mezcla(u, v, t * t * (3 - 2 * t)); };
/** Dónde está un punto respecto de la boca: rumbo, metros hacia afuera del borde y a cuántos bordes del centro. `atras` e `izq`: el fondo y el lado izquierdo de la elipse, si son distintos. */
const deLaBoca = ([cx, cz], [rx, rz, atras = rz, izq = rx]) => (x, z) => { const u = (x - cx) / (x < cx ? izq : rx), v = (z - cz) / (z < cz ? atras : rz), q = Math.hypot(u, v) || 0.001; return { g: ((Math.atan2(v, u) * 180) / Math.PI + 360) % 360, d: Math.hypot(x - cx, z - cz) * (1 - 1 / q), q, u: u / q, v: v / q }; };
/** Escalones de tierra: casi llanos y, al final de cada uno, su talud. `k`: cuánto manda. */
const aTerrazas = (h, k) => { if (k <= 0) return h; const u = h / POR_TERRAZA, f = u - Math.floor(u); return mezcla(h, POR_TERRAZA * (Math.floor(u) + f * 0.22 + 0.78 * paso(0.55, 1, f)), k); };
