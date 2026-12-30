// (841) El día de la cría, segundo a segundo: dónde está, hacia dónde mira y qué hace. Sale solo del reloj, igual en todos los aparatos, y sin dibujar nada: así lo leen también las pruebas y los avisos de la tele.
// De día nada en la bahía, a la derecha de su mamá, y cada cinco minutos se para frente al pueblo: una vez saluda con las dos aletas y a la siguiente se hunde y se asoma en otro lado. Al caer la tarde da la vuelta a la costa y llega a la playa,
// donde los hermanos y Puppy ven salir a las tortuguitas. De noche duerme junto a su mamá.
const { PI, sin, cos, atan2, hypot, floor, max, min, abs, sign } = Math, TAU = PI * 2;
const tope = (v, a = 0, b = 1) => min(b, max(a, v)), mezcla = (a, b, t) => a + (b - a) * t, paso = (a, b, v) => { const t = tope((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const giro = (a, b, t) => a + (((b - a + PI) % TAU + TAU) % TAU - PI) * t, rato = (w, a, b, c, d) => paso(a, b, w) * paso(d, c, w);
/** Una curva por esos puntos, medida: `en(s)`, el punto a `s` metros, y hacia dónde va. */
export function ruta(P, cerrada = false) {
  const n = P.length, tr = cerrada ? n : n - 1, L = [[P[0][0], P[0][1], 0]], q = (i) => (cerrada ? P[((i % n) + n) % n] : P[tope(i, 0, n - 1)]); let s = 0;
  for (let i = 0; i < tr; i++) for (let k = 1; k <= 24; k++) {
    const t = k / 24, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t), x = f(0), z = f(1), u = L.at(-1);
    s += hypot(x - u[0], z - u[1]); L.push([x, z, s]);
  }
  const en = (m) => { const v = cerrada ? ((m % s) + s) % s : tope(m, 0, s); let a = 0, b = L.length - 1; while (b - a > 1) { const k = (a + b) >> 1; if (L[k][2] <= v) a = k; else b = k; } const k = (v - L[a][2]) / (L[b][2] - L[a][2] || 1); return [mezcla(L[a][0], L[b][0], k), mezcla(L[a][1], L[b][1], k)]; };
  return { largo: s, en, hacia: (m) => { const a = en(m - 1.6), b = en(m + 1.6); return atan2(b[0] - a[0], b[1] - a[1]); } };
}
/** Dónde se para frente al pueblo: de los pocos huecos en que la bahía se ve desde la portada, entre la aleta de su mamá y la estación del cable. */
export const MIRADOR = [84, -92], CAMA = [78.5, -89], PLAYA = [-39.5, 159.5];
export const VUELTA = ruta([MIRADOR, [96, -88], [109, -94], [114, -108], [104, -122], [88, -124], [74, -114], [73, -100]], true);
const COSTA = ruta([MIRADOR, [104, -86], [140, -84], [196, -66], [226, -20], [232, 50], [222, 118], [180, 160], [110, 178], [34, 184], [-10, 184], [-30, 178], [-38.8, 168], PLAYA]);
const DURA = 300, PARA = 78;
/** El rato que pasa en la playa: sale a esta hora, llega, se queda y vuelve. Sale y regresa cuando empieza una vuelta de cinco minutos, y así no da ningún salto. */
export const TARDE = { sale: 209 * DURA, llega: 209 * DURA + 720, vuelve: 220 * DURA + 120, esta: 223 * DURA }, NOCHE = { va: 245 * DURA, duerme: 246 * DURA, despierta: 60 * DURA, nada: 61 * DURA };
/** Hacia dónde mira en la playa, a los hermanos, que están en su petate; y hacia dónde se queda dormida. */
const ALLA = -3.03, REPOSA = 0.42;
/** Un trecho de `largo` metros en `T` segundos: arranca y frena suave. [metros, qué tan recio va, de 0 a 1] */
const trecho = (w, T, largo, a = 9) => { const u = tope(w, 0, T), v = largo / (T - a), m = u < a ? (v * u * u) / (2 * a) : u > T - a ? largo - (v * (T - u) ** 2) / (2 * a) : v * (u - a / 2); return [m, tope(min(u, T - u) / a)]; };
const quieta = (x, z, ry, o = {}) => ({ x, z, ry, va: 0, saluda: 0, hunde: 0, duerme: 0, mira: 0, asoma: 0, ...o });
/** En la bahía, a los `s` segundos del día. */
function bahia(s) {
  const n = floor(s / DURA), w = s - n * DURA, llega = VUELTA.hacia(0);
  if (w < PARA) {
    // Mira al pueblo: gira, saluda o se hunde, y se vuelve a ir.
    const cara = paso(1, 9, w) * paso(PARA - 1, PARA - 10, w), ry = giro(llega, 0.12, cara), o = n % 2 ? { hunde: rato(w, 26, 30, 38, 42), asoma: rato(w, 38, 43, 58, 63) } : { saluda: rato(w, 24, 28, 38, 42) };
    return quieta(...MIRADOR, ry, { mira: cara, ...o });
  }
  const [m, va] = trecho(w - PARA, DURA - PARA, VUELTA.largo), [x, z] = VUELTA.en(m);
  return quieta(x, z, VUELTA.hacia(m), { va });
}
/** @param {number} doce los segundos que van desde las doce de la noche */
export function haceLaCria(doce) {
  const s = ((doce % 86400) + 86400) % 86400, { sale, llega, vuelve, esta } = TARDE, { va, duerme, despierta, nada } = NOCHE;
  if (s >= duerme || s < despierta) return quieta(...CAMA, REPOSA, { duerme: s >= duerme ? paso(duerme, duerme + 40, s) : paso(despierta, despierta - 40, s) });
  if (s < nada || s >= va) { const dentro = s < nada, [m, k] = trecho(dentro ? s - despierta : s - va, dentro ? nada - despierta : duerme - va, hypot(MIRADOR[0] - CAMA[0], MIRADOR[1] - CAMA[1]), 20), l = m / hypot(MIRADOR[0] - CAMA[0], MIRADOR[1] - CAMA[1]), u = dentro ? l : 1 - l, r0 = VUELTA.hacia(0); return quieta(mezcla(CAMA[0], MIRADOR[0], u), mezcla(CAMA[1], MIRADOR[1], u), giro(REPOSA, r0, u), { va: k * 0.7 }); }
  if (s >= sale && s < esta) {
    const r0 = VUELTA.hacia(0);
    if (s < llega) { const [m, k] = trecho(s - sale, llega - sale, COSTA.largo, 14), [x, z] = COSTA.en(m); return quieta(x, z, giro(r0, COSTA.hacia(m), paso(0, 12, s - sale)), { va: k }); }
    // En la playa: mira a los hermanos, los saluda, y al rato se hunde y se asoma. Antes de irse da la media vuelta, despacio.
    if (s < vuelve) { const w = s - llega, c = w % 60, b = floor(w / 60) % 3, r = COSTA.hacia(COSTA.largo), libre = s < vuelve - 60 ? 1 : 0; return quieta(...PLAYA, giro(giro(r, ALLA, paso(0, 9, w)), r + PI, paso(vuelve - 26, vuelve - 2, s)), { mira: paso(0, 9, w) * paso(vuelve - 24, vuelve - 34, s), saluda: b === 0 ? libre * rato(c, 14, 18, 28, 32) : 0, hunde: b === 2 ? libre * rato(c, 16, 20, 28, 32) : 0, asoma: b === 2 ? libre * rato(c, 28, 33, 48, 53) : 0 }); }
    const [m, k] = trecho(s - vuelve, esta - vuelve, COSTA.largo, 14), q = COSTA.largo - m, [x, z] = COSTA.en(q); return quieta(x, z, giro(COSTA.hacia(q) + PI, r0, paso(esta - 20, esta - 1, s)), { va: k });
  }
  return bahia(s);
}
export { giro, mezcla, paso, rato, tope, abs, cos, sin, sign, TAU };
