// ── Una montaña propia (bocetos). Se cose dentro de terreno.js, delante de `monteEn`. Todo en metros: [x, z] en planta, y hacia arriba. ──
// `FORMA` la da cada valle (montes/<valle>.js): suelo(x, z, hoy), losas, ruta, rellanos, rioAlto, rioBajo.
/** Una losa: un pedazo de roca de paredes casi a plomo. `p`, su planta; `y`, lo alto (o una función); `w`, cuánto cae por cada metro que se aleja. */
function losa(cx, cz, rx, rz, y, o = {}) {
  const { n = 7, s = 1, giro = 0, w = 9, tuerce = 0.24, cae = [0, 0], b = 0.9 } = o, az = semilla(s * 97 + 13), p = [];
  for (let i = 0; i < n; i++) { const a = giro + ((i + (az() - 0.5) * 0.7) / n) * Math.PI * 2, q = 1 - az() * tuerce; p.push([cx + Math.cos(a) * rx * q, cz + Math.sin(a) * rz * q]); }
  return cierra({ p, w, b, s, c: [cx, cz], arriba: typeof y === 'function' ? y : (x, z) => y + (x - cx) * cae[0] + (z - cz) * cae[1] });
}
/** Una losa con su planta dada punto a punto. */
const cierra = (l) => { const X = l.p.map((q) => q[0]), Z = l.p.map((q) => q[1]); return { ...l, caja: [Math.min(...X) - 9, Math.max(...X) + 9, Math.min(...Z) - 9, Math.max(...Z) + 9] }; };
const planta = (p, y, w = 9) => cierra({ p, w, arriba: typeof y === 'function' ? y : () => y });
function dentroDe(p, x, z) {
  let m = 1e9, dentro = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, az] = p[j], [bx, bz] = p[i], ex = bx - ax, ez = bz - az, t = tope(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1));
    m = Math.min(m, (ax + ex * t - x) ** 2 + (az + ez * t - z) ** 2);
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) dentro = !dentro;
  }
  return Math.sqrt(m) * (dentro ? -1 : 1);
}
/** Lo alto de una losa en ese punto: plana arriba; por fuera, una pared que cae `w` metros por metro. */
const altoDe = (l, x, z) => {
  if (x < l.caja[0] || x > l.caja[1] || z < l.caja[2] || z > l.caja[3]) return -99;
  const d = dentroDe(l.p, x, z), b = l.b ?? 0;
  // `mella`: cuánto se desmorona la cima, a bloques; los del borde, más bajos: ninguna acaba cortada con regla.
  if (l.mella && d < 0.6) { const k = l.c[0] * 0.7, q = Math.floor(ruido(x * 0.36 + k, z * 0.36 - k) * 4.2) / 4 + (ruido(x * 0.9 + k, z * 0.9) - 0.5) * 0.22, f = paso(-3.4, -0.4, d); return l.arriba(x, z) + l.mella * (q - 0.55 - f * (0.35 + 0.65 * ruido(x * 0.5 - k, z * 0.5))) - Math.max(0, d + b) * 0.85; }
  // El filo de arriba va chaflanado (`b`, cuánto): ahí asoma el musgo.
  return d <= -b ? l.arriba(x, z) : d <= 0 ? l.arriba(x, z) - (d + b) * 0.85 : l.arriba(x, z) - b * 0.85 - d * l.w;
};
/*FORMA*/
/** Donde no crece nada: [x, z, radio, cuánto más ancho que hondo]. */
export const sinMatas = (x, z) => (FORMA.claros ?? []).some(([a, b, r, L = 1]) => Math.hypot((x - a) / L, z - b) < r);
/** Las plantas de las losas, para poner piezas en sus filos. */
export const junta = FORMA.junta, SUYO = FORMA.suyo ?? {};
export const filos = FORMA.losas.map((l) => ({ p: l.p, c: l.c ?? l.p[0], y: l.arriba(...(l.c ?? l.p[0])) }));
function monteEn(x, z) {
  let h = FORMA.suelo(x, z, monteDeHoy(x, z));
  for (const l of FORMA.losas) h = Math.max(h, altoDe(l, x, z));
  return h;
}
/** Una cinta trazada en planta: [x, z, y]. Sin `y`, posada en el suelo. Un cuarto dato: 'puente' o 'tunel', de ahí al punto que sigue. */
function cintaPlanta(k, cada, h, { ancho = () => 1, suave1 = 0, ladea = () => 0 } = {}) {
  const P = k.map(([x, z, y]) => new T.Vector3(x, y ?? h(x, z) + (z < 40 ? FORMA.alza ?? 0 : 0), z)), curva = new T.CatmullRomCurve3(P, false, 'centripetal');
  const L = curva.getLength(), N = Math.round(L / cada), q = curva.getSpacedPoints(N);
  for (let v = 0; v < suave1; v++) for (let i = 1; i < N; i++) q[i].y = (q[i - 1].y + q[i].y * 2 + q[i + 1].y) / 4;
  const cual = (v) => { let m = 1e9, j = 0; P.forEach((p, i) => { const d = p.distanceTo(v); if (d < m) [m, j] = [d, i]; }); return j; };
  const tramo = q.map((v) => { const j = cual(v), a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)]; return j === P.length - 1 || (j > 0 && v.distanceTo(a) / (P[j].distanceTo(a) || 1) < v.distanceTo(b) / (P[j].distanceTo(b) || 1)) ? k[Math.max(0, j - 1)][3] : k[j][3]; });
  const r = q.map((v, i) => {
    const t = new T.Vector3().subVectors(q[Math.min(N, i + 2)], q[Math.max(0, i - 2)]);
    t.y = 0;
    t.normalize();
    // En lo alto, la calzada se ladea un poco hacia quien mira desde abajo: si no, solo se le vería el canto.
    return { p: v, t, w: new T.Vector3(-t.z, 0, t.x), k: -t.x * ladea(v.y), a: ancho(v.y), que: tramo[i] };
  });
  r.largo = L;
  return r;
}
