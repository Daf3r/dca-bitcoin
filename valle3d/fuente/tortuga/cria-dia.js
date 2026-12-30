// (841) El día de la cría, segundo a segundo: dónde está, hacia dónde mira y qué hace. Sale solo del reloj, igual en todos los aparatos, y sin dibujar nada: así lo leen también las pruebas y los avisos de la tele.
// De día nada en la bahía, a la derecha de su mamá, y cada dos horas se cruza por detrás a pasar una hora junto a la isla del faro (843). Cada cinco minutos se para frente al pueblo: una vez saluda con las dos aletas y a la
// siguiente se hunde, nada por debajo y sale en otro lado. Al caer la tarde da la vuelta a la costa y llega a la playa,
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
  return { largo: s, en, a: (i) => L[i * 24][2], hacia: (m) => { const a = en(m - 1.6), b = en(m + 1.6); return atan2(b[0] - a[0], b[1] - a[1]); } };
}
/** Dónde se para frente al pueblo: los huecos en que el mar se ve desde la portada. A la derecha, entre la aleta de su mamá y la estación del cable; a la izquierda, entre las palmeras y la otra aleta, pasada la isla del faro. */
export const MIRADOR = [84, -92], CAMA = [78.5, -89], PLAYA = [-39.5, 159.5], FARO = [-89.5, -154];
/** Un lugar: dónde se para, hacia dónde da la cara, la vuelta que nada y en qué punto de ella sale cuando se hunde (`k`), por debajo y pasando por `por`. */
const sitio = (p, cara, resto, k, por) => { const v = ruta([p, ...resto], true), s = v.a(k); return { p, cara, v, s, bajo: ruta([p, por, resto[k - 1]]) }; };
export const DERECHA = sitio(MIRADOR, 0.12, [[96, -88], [110, -96], [119, -114], [110, -138], [92, -138], [76, -122], [73, -103]], 4, [100, -112]);
export const IZQUIERDA = sitio(FARO, 0.3, [[-105, -152], [-118, -164], [-122, -180], [-112, -194], [-94, -198], [-77, -187], [-73, -168]], 3, [-105, -165]);
export const VUELTA = DERECHA.v;
/** De un lugar al otro, por detrás de su mamá. */
const VA = ruta([MIRADOR, [98, -90], [108, -104], [98, -122], [66, -132], [30, -138], [-10, -146], [-44, -156], [-68, -158], FARO]), VIENE = ruta([FARO, [-103, -153], [-108, -168], [-92, -178], [-56, -172], [-14, -158], [28, -146], [56, -130], [70, -112], MIRADOR]);
const COSTA = ruta([MIRADOR, [104, -86], [140, -84], [196, -66], [226, -20], [232, 50], [222, 118], [180, 160], [110, 178], [34, 184], [-10, 184], [-30, 178], [-38.8, 168], PLAYA]);
const DURA = 300, PARA = [78, 102];
/** El rato que pasa en la playa: sale a esta hora, llega, se queda y vuelve. Sale y regresa cuando empieza una vuelta de cinco minutos, y así no da ningún salto. */
export const TARDE = { sale: 209 * DURA, llega: 209 * DURA + 720, vuelve: 220 * DURA + 120, esta: 223 * DURA }, NOCHE = { va: 245 * DURA, duerme: 246 * DURA, despierta: 60 * DURA, nada: 61 * DURA };
/** Hacia dónde mira en la playa, a los hermanos, que están en su petate; y hacia dónde se queda dormida. */
const ALLA = -3.03, REPOSA = 0.42;
/** Un trecho de `largo` metros en `T` segundos: arranca y frena suave. [metros, qué tan recio va, de 0 a 1] */
const trecho = (w, T, largo, a = 9) => { const u = tope(w, 0, T), v = largo / (T - a), m = u < a ? (v * u * u) / (2 * a) : u > T - a ? largo - (v * (T - u) ** 2) / (2 * a) : v * (u - a / 2); return [m, tope(min(u, T - u) / a)]; };
const quieta = (x, z, ry, o = {}) => ({ x, z, ry, va: 0, saluda: 0, hunde: 0, duerme: 0, mira: 0, asoma: 0, pica: 0, burbuja: 0, aro: 0, ladea: 0, busca: 0, sacude: 0, playa: 0, ...o });
/** Las vueltas de cinco minutos van de dos en dos horas: doce a la derecha, una para cruzarse, diez a la izquierda y otra para volver. Antes de irse a la playa y después, a la derecha. */
const PRIMERA = 61, turno = (n) => (n >= 209 ? 0 : (n - PRIMERA) % 24);
/** En el mar, a los `s` segundos del día. */
function bahia(s) {
  const n = floor(s / DURA), w = s - n * DURA, k = turno(n);
  if (k === 12 || k === 23) {
    const [R, de, a] = k === 12 ? [VA, DERECHA, IZQUIERDA] : [VIENE, IZQUIERDA, DERECHA], [m, va] = trecho(w, DURA, R.largo, 14), [x, z] = R.en(m);
    return quieta(x, z, giro(giro(de.v.hacia(0), R.hacia(m), paso(0, 12, w)), a.v.hacia(0), paso(DURA - 16, DURA - 1, w)), { va });
  }
  const { p, cara, v, s: sale, bajo } = k > 12 ? IZQUIERDA : DERECHA, bucea = n % 2, para = PARA[bucea], llega = v.hacia(0);
  if (w >= para) { const de = bucea ? sale : 0, [m, va] = trecho(w - para, DURA - para, v.largo - de), [x, z] = v.en(de + m); return quieta(x, z, v.hacia(de + m), { va }); }
  // Mira al pueblo: gira, saluda, y se vuelve a ir.
  if (!bucea) { const c = paso(1, 9, w) * paso(para - 1, para - 10, w); return quieta(...p, giro(llega, cara, c), { mira: c, saluda: rato(w, 24, 28, 38, 42), ladea: rato(w, 10, 12.5, 16, 19) - rato(w, 45, 47.5, 51, 54), busca: rato(w, 55, 58, 63, 66) }); }
  // O se hunde de cabeza, nada por debajo hasta otro punto y sale ahí, con su anillo de espuma.
  const [m, va] = trecho(w - 23, 26, bajo.largo, 7), [x, z] = bajo.en(m), abajo = rato(w, 18, 28, 42, 54);
  return quieta(x, z, giro(giro(giro(llega, cara, paso(1, 9, w)), bajo.hacia(m), abajo), v.hacia(sale), paso(para - 11, para - 1, w)), {
    va, mira: paso(1, 9, w) * paso(26, 20, w) + paso(47, 54, w) * paso(para - 1, para - 10, w), hunde: rato(w, 20, 26, 46, 51), asoma: rato(w, 46, 52, 70, 76), pica: rato(w, 18.5, 21.5, 23.5, 28) - 0.7 * rato(w, 42, 46, 48, 53), burbuja: max(rato(w, 19, 22, 28, 33), rato(w, 41, 45, 50, 55)), ladea: rato(w, 10, 12, 14.5, 17), sacude: rato(w, 53, 54.2, 55.6, 58.5), busca: rato(w, 59, 61, 65, 68), aro: w < 36 ? tope((w - 21.5) / 7) : tope((w - 48) / 9),
  });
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
    if (s < vuelve) { const w = s - llega, c = w % 60, b = floor(w / 60) % 3, r = COSTA.hacia(COSTA.largo), libre = s < vuelve - 60 ? 1 : 0; return quieta(...PLAYA, giro(giro(r, ALLA, paso(0, 9, w)), r + PI, paso(vuelve - 26, vuelve - 2, s)), { mira: paso(0, 9, w) * paso(vuelve - 24, vuelve - 34, s), playa: paso(0, 9, w) * paso(vuelve - 24, vuelve - 34, s), saluda: b === 0 ? libre * rato(c, 14, 18, 28, 32) : 0, hunde: b === 2 ? libre * rato(c, 16, 20, 28, 32) : 0, asoma: b === 2 ? libre * rato(c, 28, 33, 48, 53) : 0 }); }
    const [m, k] = trecho(s - vuelve, esta - vuelve, COSTA.largo, 14), q = COSTA.largo - m, [x, z] = COSTA.en(q); return quieta(x, z, giro(COSTA.hacia(q) + PI, r0, paso(esta - 20, esta - 1, s)), { va: k });
  }
  return bahia(s);
}
export { giro, mezcla, paso, rato, tope, abs, cos, sin, sign, TAU };
