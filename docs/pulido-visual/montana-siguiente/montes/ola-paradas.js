// ── Las paradas propias del puerto helado: descanso, oficio y viaje. Este texto entra en lago.js, después de los pasos de remiendo-paradas.js (ruta de pies, manos y granos) y con las piezas de barco de la montaña (BAR_, de camino.js). ──
// Cada parada lleva `gesto(w, c)`: qué hace «Tú» a los `w` segundos de haber llegado. Las otras tres están en ola-paradas-b.js, y los dos hitos, en ola-hitos.js.
const HI_ = ['#1d8b99', '#5cc0cb', '#b9e8ef', '#f6fcff'], NIE2_ = ['#d6e8ef', '#ffffff'], LAT_ = '#e0a63f', ROJO_ = '#b5402f', MOST_ = '#dba23a', PETRO_ = '#2c7f7a', BREA_ = '#34323a', CAL2_ = '#f4e6c8', MIEL2_ = ['#a9713f', '#c79a62', '#b5864f'], SOGA_ = '#e2cb9c', LUM_ = '#ffd287', KO_ = new T.Color();
/** Los halos de las piezas de barco, en los de la orilla. */
const halos_ = (c) => ({ push: ([x, y, z, r]) => c.hal(x, y, z, r) });
/** «Tú» sin su bichero en la mano: lo deja clavado en la nieve, a un lado. */
function conTuO_(c, gesto, clava) {
  const s = conTu(c, gesto), v = s.huesos[17]; if (v) c.vive(() => v.scale.setScalar(1e-4));
  if (clava) bichero_(c, clava[0], clava[1], clava[2] ?? 0.1);
  return s;
}
function palobi_(m) { m.cil(0.05, 0.05, 3.5, '#a9713f', { y: 1.75, n: 8 }); for (let i = 0; i < 4; i++) m.cil(0.056, 0.056, 0.17, i % 2 ? CAL2_ : ROJO_, { y: 2.5 + i * 0.17, n: 8 }); m.cil(0.07, 0.06, 0.22, LAT_, { y: 3.5, n: 8 }).cil(0.045, 0.006, 0.42, LAT_, { y: 3.8, n: 8 }).tubo([[0, 3.52, 0], [0.16, 3.6, 0], [0.25, 3.76, 0], [0.19, 3.92, 0]], (t) => 0.036 - 0.018 * t, LAT_, { n: 6, tramos: 10 }); m.pon(new T.TorusGeometry(0.075, 0.03, 6, 12), '#ef7d3c', { y: 3.36, rx: PI / 2 }); m.tubo([[0.05, 3.36, 0.05], [0.12, 3.2, 0.1], [0.09, 3.02, 0.1]], 0.026, '#ef7d3c', { n: 5, tramos: 5 }); }
const bichero_ = (c, x, z, rz = 0.1, m = c.m) => { const y = c.y(x, z); m.en({ x, y: y - 0.3, z, rz, rx: -0.06 }, () => palobi_(m)); m.pon(NUBE_, NIE2_, { x, y: y + 0.02, z, sx: 0.32, sy: 0.14, sz: 0.3 }); };
const NUBE_ = new T.SphereGeometry(1, 12, 7);
/** Nieve asentada: un cojín blanco, con el pie en sombra. */
const nieveO_ = (m, x, y, z, a, b, d, o = {}) => m.pon(NUBE_, NIE2_, { x, y, z, sx: a, sy: b, sz: d, ...o });
/** Un témpano: turquesa abajo, blanco arriba. */
const tempanoO_ = (m, x, y, z, s, i = 0, o = {}) => m.pon(roca(i), (_x, q) => (q > 0.38 ? HI_[3] : q > 0.06 ? HI_[2] : q > -0.18 ? HI_[1] : HI_[0]), { x, y, z, sx: s, sy: s * 0.9, sz: s * 0.86, ry: i * 1.7, ...o });
/** Un carámbano que cuelga de `[x, y, z]`: torcido, con anillos, blanco arriba y turquesa en la punta. */
function caramO_(m, x, y, z, L, r, o = {}) { const n = 9, p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push([max(0.004, r * (1 - t) ** 0.85 * (1 + 0.1 * sin(t * 17 + x * 3))), -L * t]); } p.reverse(); p.push([0, 0.02]); m.torno(p, (_x, q) => { const t = -q / L; return KO_.set(HI_[3]).lerp(CB.set(HI_[1]), paso(0.05, 0.75, t)).getStyle(); }, { x, y, z, n: 9, ...o }); }
/** El hielo del suelo: turquesa claro, con sus grietas blancas y la nieve en el borde. Es para el `tinte` de un lugar; `k`, cuánto hielo hay ahí. */
function hieloO_(c, x, z, k, g) {
  if (k <= 0) return; const a = abs(ruido(x * 0.42 + 3, z * 0.5 + 8) - 0.5), b = abs(ruido(x * 0.9 + 31, z * 1.0 + 4) - 0.5), gr = max(1 - paso(0.0, 0.022, a), 0.6 * (1 - paso(0, 0.02, b))), hondo = ruido(x * 0.3 + 60, z * 0.36);
  KO_.set('#4fb9c6').lerp(CB.set('#8fdbe2'), paso(0.3, 0.75, hondo)).lerp(CB.set('#f4fcff'), max(gr, 0.75 * paso(0.72, 0.9, g + 0.35 * ruido(x * 1.3, z * 1.4 + 9)) * 0.6));
  c.lerp(KO_, k).lerp(CB.set('#ffffff'), 0.85 * paso(0.12, 0.42, k) * (1 - paso(0.5, 0.86, k)));
}
/** Un barrilito con sus aros. */
const barrilO_ = (m, x, y, z, s, tono = MIEL2_[0], o = {}) => m.en({ x, y, z, s, ...o }, () => { m.torno([[0, 0], [0.4, 0], [0.5, 0.3], [0.53, 0.55], [0.5, 0.8], [0.4, 1.1], [0, 1.1]], tono, { n: 16 }); for (const [q, r] of [[0.16, 0.455], [0.36, 0.518], [0.76, 0.516], [0.95, 0.455]]) m.cil(r, r, 0.07, BREA_, { y: q, n: 16, abierto: true }); });
/** Un cabo adujado en el suelo. */
const adujaO_ = (m, x, y, z, r = 0.45, n = 4) => { for (let i = 0; i < n; i++) m.pon(new T.TorusGeometry(r - i * 0.03, 0.07, 6, 20), i % 2 ? '#cdb27c' : SOGA_, { x, y: y + 0.07 + i * 0.12, z, rx: PI / 2 }); };
/** Un objeto que pasa de donde está puesto a la patita, y al revés: `k`, cuánto está ya en la mano. Nunca salta. */
const pasaO_ = (s, me, o, P0, Q0, k) => { if (k <= 0) { o.position.copy(P0); o.quaternion.copy(Q0); return; } s.obj.updateMatrixWorld(true); me(o); if (k < 1) { o.position.lerp(P0, 1 - k); o.quaternion.slerp(Q0, 1 - k); } };
/** Las dos patitas a la vez, cada una con sus capas. */
const AMBAS_ = (P, k) => (k > 0.02 ? [0, 1].map((i) => ({ capas: P[i] })) : undefined);

// A. El camarote de popa: a un barco viejo se le abrió la popa sobre la orilla y la dejaron de cuarto de estar. Estufa encendida, litera y ventanas de colores. «Tú» se sienta en el borde con los pies colgando y se toma algo caliente.
const CAMA_ = { piso: 1.34, z: 1.42, x: -0.35, mesa: [0.98, 1.0] };
/** El corte del casco: de la quilla a la borda, a un lado. */
const COSTADO_ = [[0, -0.62], [1.5, -0.42], [2.9, 0.12], [3.9, 1.05], [4.5, 2.25], [4.68, 3.5], [4.52, 4.7], [4.22, 5.62]];
const TAZA_A = toma_([43, 34, 7], [0, 1, 0], [0.5, 0.05, 0.86], [46, 20, -12]), TAZA_B = toma_([7, 38, 33], [0, 1, 0], [-0.75, 0.05, 0.66], [36, 24, 4]), TAZA_C = toma_([9, 53, 36], [0, 0.86, -0.5], [-0.7, 0.25, 0.66], [42, 36, 6]), TAZA_L = { en: [8, 37, 33], dedos: [-0.6, 0.1, 0.78], palma: [-0.7, 0.55, -0.3], polo: [36, 24, 4] }, TAZA_LC = { en: [9, 51, 36], dedos: [-0.6, 0.2, 0.78], palma: [-0.7, 0.55, -0.3], polo: [40, 34, 6] }, APOYA_ = { en: [31, 13, 6], dedos: [0.5, -0.2, 0.8], palma: [0, -1, 0.1], polo: [40, 24, -14] };
const camarote = {
  vista: [0, 7.4], faroles: [[-7.9, 5.8], [7.9, 5.8]], arbol: [-8.0, 2.4], menos: { arbol: 0.4, pino: 0.5 }, estorba: [[0, -0.4, 5.6], [-6.4, 1.4, 1.8], [6.2, 1.6, 2], [0, 3.6, 3.2]],
  ida: [[0, 8.7], [-0.5, 6.4], [-0.35, 3.9]], vuelta: [[-0.35, 3.9], [-0.1, 6.4], [0, 8.7]],
  tinte(c, x, z, _y, { g }) { const d = hypot(x / 6.6, (z + 0.9) / 4.6) + (ruido(x * 0.6, z * 0.6 + 2) - 0.5) * 0.3; hieloO_(c, x, z, 1 - paso(0.62, 1.0, d), g); },
  gesto(w, c) {
    const a = rutaO_(w, [[0.2, 1.7, camarote.ida], [15.2, 16.7, camarote.vuelta]]), K = CAMA_, y0 = suela_(c, K.x, 3.9), cae = tope((w - 2.5) / 0.75), sale = tope((w - 14.2) / 0.75), k = cae * cae * (3 - 2 * cae) * (1 - sale * sale * (3 - 2 * sale)), ys = c.y(0, 0) + K.piso - 0.36;
    const toma = paso(4.2, 4.9, w) * (1 - paso(5.5, 6.0, w)), pecho = paso(5.2, 5.9, w) * (1 - paso(12.3, 12.9, w)), deja = paso(12.2, 12.8, w) * (1 - paso(13.1, 13.7, w)), sorbe = paso(7.9, 8.6, w) * (1 - paso(9.7, 10.3, w)) + paso(10.9, 11.4, w) * (1 - paso(11.9, 12.4, w)), sopla = paso(6.2, 6.7, w) * (1 - paso(7.5, 7.9, w)), lleva = max(toma, deja), D = max(lleva, pecho), gusto = paso(10.0, 10.4, w) * (1 - paso(10.7, 11.1, w));
    return { x: mezcla(a.x, K.x, k), z: mezcla(a.z, K.z, k), y: mezcla(y0, ys, k) + 0.5 * sin(PI * (w < 8 ? cae : sale)), ry: w < 1.7 ? gira_(0.55, a.ry, paso(0, 0.6, w)) : w < 14.9 ? gira_(PI + 0.06, 0, paso(1.7, 2.4, w)) : gira_(0, a.ry, paso(14.9, 15.4, w)), rx: -0.06 * k, k, taza: paso(4.75, 5.05, w) * (1 - paso(12.95, 13.2, w)), pose: { anda: a.anda, zanco: a.zanco, sienta: k, patalea: 0.35 + 0.5 * gusto, gira: 0.5 * lleva, baja: 0.35 * lleva + 0.3 * sopla - 0.32 * sorbe, ladea: 0.12 * gusto * sin(w * 5), manos: AMBAS_([[[APOYA_, max(0, k - pecho) * (1 - lleva * 0.2)], [[TAZA_L, TAZA_LC, sorbe], pecho]], [[TAZA_A, lleva * (1 - pecho)], [[TAZA_B, TAZA_C, sorbe], pecho], [APOYA_, max(0, k - D)]]], k), brazo: 1 } };
  },
  haz(c) {
    const { m, v, h } = c, y0 = c.y(0, 0), cr = new T.CatmullRomCurve3(COSTADO_.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal'), N = 13, Z0 = -3.1, Z1 = 1.5, K = CAMA_, p = new T.Vector3(), t1 = new T.Vector3(), ha = halos_(c);
    m.en({ y: y0 + 0.12 }, () => v.en({ y: y0 + 0.12 }, () => {
      // El casco por fuera y el forro por dentro, tabla por tabla, cada una montada sobre la de abajo.
      for (const l of [-1, 1]) for (let i = 0; i < N; i++) {
        const ta = i / N, tb = (i + 1) / N, A = cr.getPointAt(ta).clone(), B = cr.getPointAt(tb).clone(), L = A.distanceTo(B), an = Math.atan2(B.y - A.y, B.x - A.x), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, fuera = ['#2a2830', '#322f38'][i % 2], tono = i < 5 ? fuera : i < 11 ? [ROJO_, '#c04a37'][i % 2] : [MOST_, '#e6b54e'][i % 2];
        m.caja(L * 1.09, 0.13, Z1 - Z0, tono, { x: l * (mx + 0.1 * sin(an)), y: my - 0.1 * cos(an), z: (Z0 + Z1) / 2, rz: l * (an - 0.03) });
        if (i > 3) m.caja(L * 1.04, 0.07, Z1 - Z0 - 0.1, ['#c98f56', '#ba7f48', '#d39d63'][(i * 2 + (l > 0 ? 1 : 0)) % 3], { x: l * (mx - 0.05 * sin(an)), y: my + 0.05 * cos(an), z: (Z0 + Z1) / 2, rz: l * (an - 0.02) });
      }
      // Las cuadernas: la de adelante enmarca el cuarto; las otras se ven por dentro.
      const cuad = (z, r, tono, e = 0) => { const pts = []; for (let i = -14; i <= 14; i++) { cr.getPointAt(abs(i) / 14, p); pts.push([(i < 0 ? -1 : 1) * max(0, p.x - e), p.y + (abs(i) < 9 ? e * 0.8 : 0), z]); } m.tubo(pts, r, tono, { n: 7, tramos: 60 }); };
      cuad(Z1 + 0.02, 0.2, CAL2_, 0.02); for (const z of [-0.3, -1.7]) cuad(z, 0.13, '#8a5a34', 0.2);
      for (let i = 2; i <= 14; i += 2) { cr.getPointAt(i / 14, p); for (const l of [-1, 1]) m.pon(new T.SphereGeometry(0.075, 8, 5), LAT_, { x: l * p.x, y: p.y, z: Z1 + 0.19, sz: 0.5 }); }
      // El piso, sus vigas y la sentina con hielo y botellas.
      const P = K.piso, W = 7.95; for (let i = 0; i < 9; i++) m.caja(W - (i > 6 ? 0 : 0.1), 0.14, (Z1 - Z0) / 9 - 0.03, ['#c79a62', '#b98850', '#d3a871'][(i * 2) % 3], { y: P - 0.07, z: Z0 + ((i + 0.5) * (Z1 - Z0)) / 9 }); m.caja(W - 0.1, 0.26, 0.16, '#8a5a34', { y: P - 0.26, z: Z1 - 0.12 }); for (const x of [-2.4, 0, 2.4]) m.caja(0.18, 1.5, 0.18, '#7a4a2c', { x, y: P - 0.95 + abs(x) * 0.12, z: Z1 - 0.2 });
      for (const [x, y, z, s, i] of [[-1.3, 0.2, 0.7, 0.62, 1], [0.95, 0.15, 0.6, 0.7, 3], [-2.6, 0.55, 0.5, 0.42, 2], [2.75, 0.6, 0.5, 0.42, 4]]) tempanoO_(m, x, y, z, s, i);
      // La popa: la pared del fondo con sus tres ventanas de arco, encendidas.
      const f = new T.Shape(); for (let i = -14; i <= 14; i++) { cr.getPointAt(abs(i) / 14, p); f[i === -14 ? 'moveTo' : 'lineTo']((i < 0 ? -1 : 1) * p.x, p.y); } m.placa(f, 0.16, '#8d5733', { z: Z0 - 0.06 });
      for (let i = 0; i < 15; i++) { const x = -3.9 + i * 0.557; m.caja(0.5, i % 2 ? 1.16 : 1.12, 0.06, i % 2 ? PETRO_ : '#256c69', { x, y: P + 0.58, z: Z0 + 0.13 }); } m.caja(8.7, 0.13, 0.14, CAL2_, { y: P + 1.2, z: Z0 + 0.16 }).caja(9.0, 0.16, 0.18, CAL2_, { y: 5.02, z: Z0 + 0.16 });
      for (const x of [-2.3, 0, 2.3]) {
        const w1 = x ? 0.78 : 0.98, b = P + 1.42, al = x ? 1.35 : 1.6, arco = (r, q) => { const s = new T.Shape(); s.moveTo(-r, q); s.lineTo(r, q); s.lineTo(r, al); s.absarc(0, al, r, 0, PI, false); s.lineTo(-r, q); return s; };
        m.placa(arco(w1 + 0.15, -0.14), 0.08, LAT_, { x, y: b, z: Z0 + 0.12 }); v.placa(arco(w1, 0), 0.05, '#ffdf9e', { x, y: b, z: Z0 + 0.19 });
        for (const q of [-w1 / 3, w1 / 3]) m.caja(0.06, al + w1 * 0.9, 0.06, '#8a5a34', { x: x + q, y: b + (al + w1 * 0.9) / 2, z: Z0 + 0.26 }); for (const q of [0.45, 0.95, 1.42]) if (q < al + 0.05) m.caja(w1 * 2, 0.06, 0.06, '#8a5a34', { x, y: b + q, z: Z0 + 0.26 });
        for (const l of [-1, 1]) m.tubo([[x + l * (w1 + 0.12), b + al + 0.5, Z0 + 0.34], [x + l * (w1 - 0.06), b + al * 0.55, Z0 + 0.36], [x + l * (w1 + 0.14), b - 0.05, Z0 + 0.34]], (t) => 0.2 - 0.1 * sin(PI * t), ROJO_, { n: 7, tramos: 10 }); c.hal(x, y0 + b + 0.8, Z0 + 0.6, x ? 1.9 : 2.3);
      }
      // La cubierta de encima, con su baranda de balaustres, la nieve que se le quedó y los tres fanales de popa.
      for (let i = 0; i < 5; i++) { const x = -3.7 + i * 1.85; m.caja(1.88, 0.2, Z1 - Z0 + 0.5, i % 2 ? '#b98850' : '#c79a62', { x, y: 5.66 + 0.26 * cos((x / 4.2) * 1.4), z: (Z0 + Z1) / 2 + 0.1, rz: -0.085 * sin((x / 4.2) * 1.5) }); }
      m.tubo(Array.from({ length: 9 }, (_, i) => { const x = -4.5 + i * 1.125; return [x, 5.72 + 0.26 * cos((x / 4.2) * 1.4), Z1 + 0.34]; }), 0.15, ROJO_, { n: 7, tramos: 24 }); m.tubo(Array.from({ length: 9 }, (_, i) => { const x = -4.4 + i * 1.1; return [x, 6.6 + 0.26 * cos((x / 4.2) * 1.4), Z1 + 0.3]; }), 0.09, CAL2_, { n: 7, tramos: 24 });
      for (let i = 0; i < 13; i++) { const x = -4.2 + i * 0.7, y = 5.8 + 0.26 * cos((x / 4.2) * 1.4); m.torno([[0.05, 0], [0.09, 0.14], [0.05, 0.3], [0.1, 0.46], [0.05, 0.66], [0.05, 0.78]], i % 6 === 0 ? ROJO_ : CAL2_, { x, y, z: Z1 + 0.3, n: 7 }); }
      for (const [x, a, d, z] of [[-3.3, 0.95, 0.7, 0.6], [-1.7, 0.8, 0.6, 0.9], [2.0, 1.15, 0.8, 0.5], [3.6, 0.75, 0.7, 0.8], [0.4, 0.6, 0.5, 1.0]]) nieveO_(m, x, 5.76 + 0.26 * cos((x / 4.2) * 1.4), z, a, 0.2, d);
      for (const [x, L] of [[-3.95, 0.5], [-3.6, 0.8], [-3.2, 0.42], [-1.1, 0.36], [2.5, 0.46], [2.95, 0.75], [3.4, 0.52], [3.8, 0.95]]) caramO_(m, x, 5.58 + 0.2 * cos((x / 4.2) * 1.4), Z1 + 0.36, L, 0.09);
      // El coronamiento tallado, detrás: una ola con su cresta de latón.
      { const s = new T.Shape(); s.moveTo(-3.9, 5.7); s.bezierCurveTo(-3.6, 7.0, -2.2, 6.7, -1.5, 7.3); s.bezierCurveTo(-0.9, 7.9, 0.9, 7.9, 1.5, 7.3); s.bezierCurveTo(2.2, 6.7, 3.6, 7.0, 3.9, 5.7); m.placa(s, 0.22, PETRO_, { z: Z0 + 0.1, bisel: 0.05 }); for (const l of [-1, 1]) m.tubo(Array.from({ length: 14 }, (_, i) => { const a = i * 0.42, r = 0.62 * (1 - i / 17); return [l * (1.5 + r * cos(a) - 0.2), 6.75 + r * sin(a) * 0.8, Z0 + 0.36]; }), (t) => 0.085 - 0.03 * t, LAT_, { n: 6, tramos: 34 }); m.pon(new T.TorusGeometry(0.36, 0.08, 6, 18), LAT_, { y: 6.95, z: Z0 + 0.36 }); v.cil(0.3, 0.3, 0.08, '#ffdf9e', { y: 6.95, z: Z0 + 0.36, rx: PI / 2, n: 16 }); }
      for (const [x, s] of [[-2.7, 1.45], [0, 1.85], [2.7, 1.45]]) { const y = x ? 6.75 : 7.72; m.cil(0.08, 0.1, 0.5, LAT_, { x, y: y + 0.12, z: Z0 + 0.2, n: 8 }); BAR_.farolDeBarco(m, v, ha, x, y + 0.36, Z0 + 0.2, s, 2.2); }
      // La estufa de hierro: su boca encendida, la baranda de latón, la tetera y el tubo que sale por la cubierta.
      m.en({ x: -3.2, y: P, z: -1.45, ry: 0.4 }, () => v.en({ x: -3.2, y: P, z: -1.45, ry: 0.4 }, () => {
        m.caja(1.5, 0.07, 1.4, '#9b5c3e', { y: 0.035 }); for (const [a, b] of [[-0.35, -0.3], [0.35, -0.3], [-0.35, 0.3], [0.35, 0.3]]) m.cil(0.05, 0.07, 0.26, '#26242b', { x: a, y: 0.18, z: b, n: 7 });
        m.torno([[0, 0.28], [0.44, 0.28], [0.56, 0.5], [0.58, 0.86], [0.5, 1.16], [0.6, 1.22], [0.6, 1.3], [0, 1.32]], '#3a3740', { n: 20 }); m.pon(new T.TorusGeometry(0.7, 0.035, 6, 24), LAT_, { y: 1.12, rx: PI / 2 }); m.bloque(0.56, 0.5, 0.12, '#26242b', { y: 0.72, z: 0.54, r: 0.05 }); v.bloque(0.4, 0.32, 0.12, '#ffb04a', { y: 0.72, z: 0.57, r: 0.04 }); for (const x of [-0.1, 0.03, 0.15]) m.caja(0.035, 0.34, 0.04, '#26242b', { x, y: 0.72, z: 0.645 });
        m.cil(0.13, 0.13, 4.5, '#4a4752', { y: 3.5, z: -0.15, n: 10 }); for (const q of [1.42, 2.9]) m.cil(0.17, 0.17, 0.09, LAT_, { y: q, z: -0.15, n: 10 }); m.cil(0.3, 0.08, 0.22, '#383842', { y: 6.0, z: -0.15, n: 10 });
        m.torno([[0, 0], [0.24, 0], [0.27, 0.13], [0.2, 0.28], [0.08, 0.34], [0, 0.35]], '#c9713c', { x: 0.2, y: 1.32, z: 0.22, n: 14 }).esfera(0.045, LAT_, { x: 0.2, y: 1.7, z: 0.22, n: 7 }).tubo([[0.42, 1.44, 0.22], [0.56, 1.5, 0.22], [0.6, 1.62, 0.22]], 0.035, '#c9713c', { n: 6, tramos: 5 }).tubo([[0.03, 1.56, 0.22], [0.08, 1.8, 0.22], [0.32, 1.8, 0.22], [0.37, 1.56, 0.22]], 0.026, BREA_, { n: 5, tramos: 10 });
      })); c.hal(-2.95, y0 + P + 0.85, -0.7, 2.6);
      // La litera con su colcha de banderas y sus cajones.
      m.en({ x: 2.72, y: P, z: -1.75 }, () => { m.bloque(2.5, 0.72, 1.7, '#8a5a34', { y: 0.36, r: 0.05 }); for (const x of [-0.6, 0.6]) m.bloque(1.02, 0.42, 0.06, '#c98f56', { x, y: 0.36, z: 0.86, r: 0.03 }).pon(new T.TorusGeometry(0.09, 0.022, 5, 12), LAT_, { x, y: 0.36, z: 0.91 }); m.bloque(2.4, 0.26, 1.6, CAL2_, { y: 0.84, r: 0.1 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) m.bloque(0.44, 0.09, 0.52, [ROJO_, CAL2_, PETRO_, MOST_][(i + j * 2) % 4], { x: -0.86 + i * 0.45, y: 1.0, z: -0.5 + j * 0.53, r: 0.03 }); m.pon(NUBE_, ['#e2d5bb', '#fff8ea'], { x: 0.92, y: 1.08, z: -0.1, sx: 0.36, sy: 0.2, sz: 0.58 }); });
      // Un estante con libros, una botella con barquito y el salvavidas; y el farol que se mece.
      m.caja(0.86, 0.08, 0.36, '#8a5a34', { x: 1.15, y: 4.62, z: Z0 + 0.36 }); [0.32, 0.4, 0.28, 0.36, 0.33].forEach((q, i) => m.caja(0.12, q, 0.26, [ROJO_, PETRO_, MOST_, CAL2_][i % 4], { x: 0.86 + i * 0.145, y: 4.66 + q / 2, z: Z0 + 0.38 }));
      m.pon(new T.TorusGeometry(0.46, 0.13, 8, 24), (x, y) => (abs(Math.sin(2 * Math.atan2(y, x))) > 0.72 ? ROJO_ : CAL2_), { x: 4.05, y: 3.75, z: -0.9, ry: PI / 2 - 0.35 });
    }));
    { const G = new T.Group(); G.position.set(-1.75, y0 + 5.72, 0.2); c.G.add(G); const q = new Modelo(), u = new Modelo(); q.cil(0.02, 0.02, 0.8, '#4a4a55', { y: -0.4, n: 5 }); BAR_.farolDeBarco(q, u, null, 0, -1.42, 0, 1.35, 0); for (const [g, mt] of [[q, c.obra], [u, c.brilla]]) { const o = new T.Mesh(g.geometria(), mt); o.castShadow = mt === c.obra; o.frustumCulled = false; G.add(o); } c.vive((w) => { G.rotation.z = 0.075 * sin(w * 1.25); G.rotation.x = 0.03 * sin(w * 0.9 + 1); }); c.hal(-1.75, y0 + 4.6, 0.5, 2.3); }
    // La mesita de «Tú»: un cajón con la taza; y quien cuida la caldera, en la litera, con su libro.
    const mx = K.x + 1.62, my = y0 + 0.12 + K.piso; m.bloque(0.62, 0.42, 0.56, '#a9713f', { x: mx, y: my + 0.21, z: 1.08, r: 0.04 }); for (const l of [-1, 1]) m.bloque(0.66, 0.09, 0.6, '#c98f56', { x: mx, y: my + 0.21 + l * 0.15, z: 1.08, r: 0.02 });
    const s = conTuO_(c, (w) => camarote.gesto(w, c), [-3.55, 3.7, 0.12]), ME = enMano_(c, s, 1), tz = pieza_(c, (q) => q.en({ s: 1.75 }, () => { q.torno([[0, 0], [0.13, 0], [0.165, 0.05], [0.17, 0.3], [0.15, 0.3], [0.14, 0.26], [0, 0.25]], CAL2_, { y: -0.14, n: 16 }).cil(0.173, 0.173, 0.06, ROJO_, { y: 0.06, n: 16, abierto: true }).cil(0.145, 0.145, 0.02, '#7a4326', { y: 0.115, n: 16 }).pon(new T.TorusGeometry(0.09, 0.025, 6, 14), CAL2_, { x: 0.2 }); })), B0 = new T.Vector3(mx, my + 0.665, 1.12), Q0 = new T.Quaternion().setFromEuler(new T.Euler(0, -0.5, 0));
    c.vive((w) => { const g = camarote.gesto(w, c); pasaO_(s, ME, tz, B0, Q0, g.taza); });
    c.oso('caldera', 2.45, -0.55, { alto: 2.5, ry: -0.25, y: y0 + K.piso + 0.12 - 0.0, t: 1.4, pose: (t) => ({ baja: 0.16, ladea: 0.06 * sin(t * 0.7) }) });
    // El hielo que la agarró, el puente de tabla y lo que quedó afuera.
    for (const [x, z, s1, i] of [[-4.9, 1.5, 0.8, 0], [-5.5, 0.4, 0.62, 2], [-4.1, 2.1, 0.5, 4], [4.8, 1.6, 0.85, 1], [5.5, 0.6, 0.6, 3], [4.0, 2.15, 0.46, 5], [-2.4, 2.2, 0.36, 3], [2.5, 2.3, 0.34, 0]]) tempanoO_(m, x, c.y(x, z) + 0.05, z, s1, i);
    m.en({ x: -6.3, y: c.y(-6.3, 2.2), z: 2.2, ry: 0.35, rz: 0.12 }, () => BAR_.ancla(m, 0.8)); adujaO_(m, 5.9, c.y(5.9, 2.9), 2.9, 0.5, 4); barrilO_(m, 6.7, c.y(6.7, 1.7), 1.7, 0.95, ROJO_); barrilO_(m, 7.4, c.y(7.4, 2.4), 2.4, 0.75, MIEL2_[1]);
    void h; c.lamp(-2.2, 3.4, 4.4, 7.5); c.lamp(2.6, 3.4, 4.2, 7.5); c.lamp(-0.2, 2.4, 5.4, 6);
  },
};

/** Un casco que se pinta: las mismas tablas montadas de los de la montaña, con más cortes a lo largo, y el color al día. `tono(u, q)`: el de la tabla `q` en el punto `u` (0 en la popa, 1 en la proa). */
function cascoO_(c, G, { L, B, H, sube, k = 9, n = 72, llena = 2.4, popa = 0.74 }, tono) {
  const alto = (u) => sube * (3.2 * max(0, u - 0.52) ** 1.75 + 1.6 * max(0, 0.34 - u) ** 1.5), media = (u) => B * (1 - max(0, (u - 0.42) / 0.58) ** llena) * (popa + (1 - popa) * paso(0, 0.36, u)), hondo = (u) => H * (1 - 0.72 * max(0, (u - 0.6) / 0.4) ** 2.2);
  const en = (u, q, l, mas = 1) => { const a = (q / k) * PI * 0.5, h = alto(u) - hondo(u) * cos(a) ** 0.8; return [(u - 0.5) * L, h, media(u) * l * sin(a) ** 0.72 * mas]; }, P0 = [], I = [], U0 = [];
  for (const l of [1, -1]) for (let q = 0; q < k; q++) { const o = P0.length / 3; for (let i = 0; i <= n; i++) for (const r of [0, 1]) { P0.push(...en(i / n, q + r, l, r ? 1 : 1.05)); U0.push([i / n, q]); } for (let i = 0; i < n; i++) { const a = o + i * 2; I.push(...(l > 0 ? [a, a + 2, a + 1, a + 2, a + 3, a + 1] : [a, a + 1, a + 2, a + 2, a + 1, a + 3])); } }
  const g = new T.BufferGeometry(), C0 = new Float32Array(P0.length); g.setAttribute('position', new T.Float32BufferAttribute(P0, 3)); g.setAttribute('color', new T.BufferAttribute(C0, 3)); g.setAttribute('hueso', new T.BufferAttribute(new Float32Array(U0.length), 1)); g.setIndex(I); g.computeVertexNormals();
  const o = new T.Mesh(g, c.obra), pinta = (f) => { U0.forEach(([u, q], i) => KO_.set(f(u, q)).toArray(C0, i * 3)); g.attributes.color.needsUpdate = true; }; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); pinta(tono);
  return { alto, media, hondo, en, pinta, L };
}

// B. La mano de pintura: un barco en su cuna, con la franja raspada y a medio pintar. «Tú» toma el bote y la brocha y va dejando la tabla roja, brochazo a brochazo, de la popa a la proa.
const BARCO_ = { x: 0.2, z: -0.9, y: 3.35, L: 10.6, B: 1.75, H: 2.35, sube: 1.25 }, PASO_ = [-4.5, -3.1, -1.7, -0.3, 1.1], BRO0_ = 3.3, BRO1_ = 1.95;
const BROA_ = toma_([45, 46, 9], [0.86, 0.5, 0], [0.15, 0.05, 1], [46, 30, -8]), BROB_ = toma_([43, 69, 9], [0.8, 0.6, 0], [0.15, 0.1, 1], [46, 48, -6]), BOTE_ = { en: [33, 24, 12], dedos: [0.1, -0.75, 0.65], palma: [-1, 0, 0], polo: [44, 28, -12] }, COGE_ = { en: [24, 13, 27], dedos: [0, -0.7, 0.7], palma: [-1, 0, 0], polo: [44, 22, 0] };
const brocha = {
  vista: [0, 7.8], faroles: [[-7.9, 5.8], [7.9, 5.8]], arbol: [-8.1, 2.2], menos: { arbol: 0.35, pino: 0.4 }, estorba: [[0.2, -0.6, 6.4], [-5.4, 2.2, 2.6], [5.6, 2.2, 2.4], [0, 3, 4.4]],
  ida: [[0, 8.7], [-2.6, 7.0], [-5.1, 4.6], [-5.2, 3.1]], vuelta: [[1.1, 2.55], [1.7, 4.6], [0.9, 7.0], [0, 8.7]],
  tinte(c, x, z, y, { g }) { void y; const v = (ruido(x * 1.6 + 5, z * 1.8) - 0.5) * 0.5, d = hypot((x - 0.2) / 6.8, (z + 0.2) / 2.9) + v * 0.5; c.lerp(CB.set(g > 0.5 ? '#cda676' : '#b98f5f'), 0.75 * (1 - paso(0.75, 1.0, d))); c.lerp(CB.set(ROJO_), 0.8 * paso(0.8, 0.86, ruido(x * 2.6 + 9, z * 2.6 + 3)) * (1 - paso(0.5, 0.8, d)) * paso(-6, 2, x - 6 + z)); },
  /** Hasta dónde llega lo pintado y en qué tramo va. */
  va(w) { const a = tope((w - BRO0_) / BRO1_, 0, 4.999), i = floor(a), f = a - i, da = paso(0.0, 0.72, f), pasa = i < 4 ? paso(0.74, 1, f) : 0; return { i, f, da, x: PASO_[i] + (i < 4 ? (PASO_[i + 1] - PASO_[i]) * pasa : 0), pasa, frente: w < BRO0_ ? PASO_[0] + 0.55 : PASO_[i] + 0.55 + 1.45 * da + (i === 4 ? 0.5 * da : 0), sube: 0.5 - 0.5 * cos(da * PI * 6), activo: w >= BRO0_ && w < BRO0_ + BRO1_ * 4.74 }; },
  gesto(w, c) {
    const FIN = BRO0_ + BRO1_ * 4.74, a = rutaO_(w, [[0.2, 2.1, brocha.ida], [14.7, 16.4, brocha.vuelta]]), v = brocha.va(w), coge = paso(2.15, 2.5, w) * (1 - paso(2.75, 3.1, w)), sigue = paso(2.75, 3.3, w), deja = paso(12.75, 13.1, w) * (1 - paso(13.3, 13.65, w)), tiene = paso(2.5, 2.62, w) * (1 - paso(13.1, 13.22, w)), pinta = paso(2.95, 3.35, w) * (1 - paso(FIN - 0.05, FIN + 0.4, w)), bote = paso(2.7, 3.1, w) * (1 - paso(12.75, 13.1, w)), mira = paso(FIN + 0.2, FIN + 0.6, w) * (1 - paso(14.4, 14.7, w));
    const vaP = w > BRO0_ && v.i < 4 ? v.pasa : 0, x = w < 2.6 ? a.x : w < BRO0_ ? mezcla(-5.2, PASO_[0], sigue) : w < 14.7 ? v.x : a.x, z = w < 2.6 ? a.z : w < BRO0_ ? mezcla(3.1, 2.55, sigue) : w < 14.7 ? 2.55 : a.z, anda = w < 2.6 || w > 14.6 ? a.anda : w < BRO0_ ? sin(PI * sigue) * 0.8 : sin(PI * vaP) * 0.8, zanco = w < 2.6 || w > 14.6 ? a.zanco : (x + 20) / 1.815;
    return { x, z, ry: w < 2.1 ? gira_(0.55, a.ry, paso(0, 0.6, w)) : w < 14.5 ? gira_(gira_(brocha.fin, 0.8, paso(2.1, 2.5, w)), 0.35, mira) : gira_(0.35, a.ry, paso(14.5, 15.0, w)), tiene, pinta, pose: { anda, zanco, baja: 0.5 * max(coge, deja) - 0.1 * pinta, gira: 0.32 * pinta, ladea: 0.1 * mira * sin(w * 4), brinca: 0, saluda: paso(13.7, 13.95, w) * (1 - paso(14.35, 14.6, w)), brazo: 1, manos: max(coge, deja, bote, pinta) > 0.02 ? [{ capas: [[COGE_, max(coge, deja) * (1 - bote)], [BOTE_, bote]] }, { capas: [[COGE_, 0.55 * max(coge, deja) * (1 - pinta)], [[BROA_, BROB_, v.sube], pinta]] }] : undefined } };
  },
  haz(c) {
    const { m, v, h, az } = c, K = BARCO_, y0 = c.y(K.x, 1.2), G = new T.Group(), ha = halos_(c); G.position.set(K.x, y0 + K.y, K.z); c.G.add(G);
    // El barco: obra viva de brea, la raya de cal, la franja que se pinta y la borda mostaza. Lo raspado se ve en parches.
    const pelada = (u, q) => { const n = ruido(u * 34 + q * 7, q * 3.1); return n > 0.72 ? '#c9563f' : n > 0.45 ? '#d9c4a0' : n > 0.25 ? '#c8ad84' : '#b99a70'; }, tono = (f) => (u, q) => { if (q < 3) return ['#2b2930', '#33313a', '#2f2d35'][q]; if (q === 3) return '#f4e6c8'; if (q === 8) return ['#dba23a', '#e2ae4a'][(u * 30) & 1]; const x = (u - 0.5) * K.L + K.x; return x < f + 0.22 * sin(q * 5.3) + 0.16 * (ruido(q * 9.1, x * 2) - 0.5) ? ['#b83f2d', '#c2462f', '#b03a2a', '#bd432e'][q - 4] : pelada(u, q); };
    const N = cascoO_(c, G, K, tono(-99)); let antes = 1; c.vive((w) => { const key = Math.round(brocha.va(w).frente * 25); if (key !== antes) { antes = key; N.pinta(tono(w >= BRO0_ + BRO1_ * 4.7 ? 9 * paso(BRO0_ + BRO1_ * 4.7, BRO0_ + BRO1_ * 4.7 + 1, w) + 3 : key / 25)); } });
    m.en({ x: K.x, y: y0 + K.y, z: K.z }, () => v.en({ x: K.x, y: y0 + K.y, z: K.z }, () => {
      const col = (u) => (u - 0.5) * K.L; for (const l of [-1, 1]) m.tubo(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [col(u), N.alto(u) + 0.04, N.media(u) * l]; }), 0.1, CAL2_, { n: 6, tramos: 34 }); m.tubo([[K.L * 0.34, -N.hondo(0.86) + N.alto(0.86) - 0.05, 0], [K.L * 0.46, N.alto(0.97) - N.hondo(1) * 0.5, 0], [K.L * 0.505, N.alto(1) + 0.5, 0]], 0.13, CAL2_, { n: 7, tramos: 10 });
      m.tubo([[-K.L * 0.5, -N.hondo(0) + N.alto(0) + 0.1, 0], [-K.L * 0.505, N.alto(0) + 0.1, 0]], 0.12, CAL2_, { n: 7, tramos: 3 }); m.caja(K.L * 0.86, 0.24, 0.22, BREA_, { x: -0.5, y: -K.H - 0.04 });
      for (let i = 0; i < 14; i++) { const u = 0.03 + i * 0.068; m.caja(0.7, 0.08, 2 * N.media(u) * 0.95, MIEL2_[i % 3], { x: col(u), y: N.alto(u) - 0.28 }); }
      { const s = new T.Shape(); for (let i = 0; i <= 12; i++) { const a = -PI / 2 + (i / 12) * PI, z = N.media(0) * Math.sign(sin(a)) * abs(sin(a)) ** 0.72; s[i ? 'lineTo' : 'moveTo'](z, N.alto(0) - N.hondo(0) * cos(a) ** 0.8); } m.placa(s, 0.1, '#a33728', { x: -K.L / 2 - 0.08, ry: PI / 2 }); }
      BAR_.caseta(m, v, ha, { x: -2.3, y: N.alto(0.28) - 0.26, w: 2.5, d: 1.9, h: 1.75, pared: CAL2_, filo: PETRO_, halo: 2.6 }); BAR_.palo(m, { x: 0.9, y: -0.3, h: 5.3, r: 0.13, bota: -2.4, lado: 1.2, cae: 2.2 }); for (const [a, d] of [[1.6, 1], [3.6, 1]]) nieveO_(m, a, N.alto(a / K.L + 0.5) - 0.2, 0, 0.7, 0.2, 0.6 * d);
      m.tubo([[0.9, 4.9, 0], [3.3, 3.2, 0], [K.L * 0.5, N.alto(1) + 0.4, 0]], 0.03, SOGA_, { n: 4, tramos: 8 });
    }));
    // El ojo de la proa, a cada lado, y tres ojos de buey encendidos arriba de la raya.
    for (const u of [0.24, 0.36, 0.48]) { const p = N.en(u, 8.1, 1); void p; }
    // La cuna: vigas, puntales con su cuña y los rieles que van al agua.
    for (const x of [-3.3, -0.2, 2.7]) { const u = (x - K.x) / K.L + 0.5, me = N.media(u), y1 = c.y(x, K.z); m.bloque(0.42, 0.5, 4.3, '#8a5a34', { x, y: y1 + 0.3, z: K.z, r: 0.05 }).bloque(0.5, 0.42, 0.8, '#a9713f', { x, y: y1 + 0.76, z: K.z, r: 0.05 }); for (const l of [-1, 1]) m.tubo([[x, y1 + 0.35, K.z + l * 1.95], [x, y0 + K.y - 1.15 + N.alto(u), K.z + l * (me * 0.86 + 0.13)]], 0.13, '#a9713f', { n: 7, tramos: 1 }).bloque(0.36, 0.5, 0.16, ROJO_, { x, y: y0 + K.y - 1.12 + N.alto(u), z: K.z + l * (me * 0.86 + 0.1), r: 0.04 }); }
    // Lo del oficio: el caballete con tablas, los botes de color, la escalera y las muestras colgadas.
    m.en({ x: 7.2, y: c.y(7.2, 1.0), z: 1.0, ry: -0.35 }, () => { for (const x of [-0.8, 0.8]) for (const l of [-1, 1]) m.tubo([[x, 0, 0.42 * l], [x, 0.98, 0.06 * l]], 0.055, '#a9713f', { n: 6, tramos: 1 }); for (let i = 0; i < 3; i++) m.bloque(2.7, 0.1, 0.28, MIEL2_[i], { x: 0.05 * i, y: 1.03 + i * 0.105, z: 0.02 * i, ry: 0.05 * i, r: 0.02 }); });
    const lata = (x, y, z, col, s1 = 1) => m.en({ x, y, z, s: s1 }, () => { m.cil(0.27, 0.27, 0.46, '#c9ced4', { y: 0.23, n: 16 }).cil(0.275, 0.275, 0.2, col, { y: 0.22, n: 16, abierto: true }).cil(0.24, 0.24, 0.02, col, { y: 0.465, n: 16 }); });
    for (const [x, z, q, s1] of [[-6.2, 3.3, PETRO_, 1.1], [-6.75, 3.0, MOST_, 1.1], [-6.4, 2.55, CAL2_, 1.1], [3.9, 2.9, ROJO_, 1.1]]) lata(x, c.y(x, z), z, q, s1);
    m.bloque(1.3, 0.72, 0.9, '#a9713f', { x: -6.7, y: c.y(-6.7, 1.5) + 0.34, z: 1.5, r: 0.05 }); lata(-6.9, c.y(-6.7, 1.5) + 0.7, 1.5, '#1f8f8c', 0.9); adujaO_(m, -6.35, c.y(-6.7, 1.5) + 0.7, 1.55, 0.26, 3);
    for (const l of [-0.3, 0.3]) m.tubo([[4.4 + l, c.y(4.4, 1.7), 1.75], [4.2 + l, y0 + K.y + 1.0, K.z + 1.25]], 0.06, '#c98f56', { n: 6, tramos: 1 }); for (let i = 1; i < 9; i++) { const t = i / 9; m.cil(0.045, 0.045, 0.62, '#c98f56', { x: mezcla(4.4, 4.2, t), y: mezcla(c.y(4.4, 1.7), y0 + K.y + 1.0, t), z: mezcla(1.75, K.z + 1.25, t), rz: PI / 2, n: 6 }); }
    for (let i = 0; i < 26; i++) { const x = -5 + az() * 10, z = 1.4 + az() * 2.2; m.caja(0.16 + az() * 0.12, 0.03, 0.07, i % 4 ? '#e4c796' : ROJO_, { x, y: c.y(x, z) + 0.03, z, ry: az() * 6 }); }
    // El bote y la brocha de «Tú».
    const s = conTuO_(c, (w) => brocha.gesto(w, c), [-7.3, 4.2, 0.1]), M0 = enMano_(c, s, 0), M1 = enMano_(c, s, 1), pos = new T.Object3D(), bt = pieza_(c, (q) => { q.cil(0.3, 0.27, 0.5, '#c9ced4', { y: -0.52, n: 16 }).cil(0.305, 0.29, 0.22, ROJO_, { y: -0.5, n: 16, abierto: true }).cil(0.27, 0.27, 0.02, ROJO_, { y: -0.275, n: 16 }).tubo([[-0.29, -0.3, 0], [-0.24, -0.06, 0], [0, 0.03, 0], [0.24, -0.06, 0], [0.29, -0.3, 0]], 0.022, '#6d7178', { n: 5, tramos: 14 }); }), br = pieza_(c, (q) => { q.en({ s: 1.3 }, () => q.cil(0.05, 0.065, 0.5, '#c98f56', { y: 0.06, n: 8 }).bloque(0.42, 0.14, 0.17, LAT_, { y: 0.37, r: 0.03 }).bloque(0.4, 0.3, 0.13, '#f0dfba', { y: 0.55, r: 0.04 }).bloque(0.42, 0.13, 0.15, ROJO_, { y: 0.69, r: 0.05 })); });
    const PA = [-5.2 + 0.62, 0, 3.1 + 0.95], PB = [1.1 + 0.95, 0, 2.55 + 0.75], Q0 = new T.Quaternion().setFromEuler(new T.Euler(0, 0.3, 0)), QB = new T.Quaternion().setFromEuler(new T.Euler(0, 0.3, 2.95)), S0 = new T.Vector3();
    c.vive((w) => {
      const g = brocha.gesto(w, c), [px, , pz] = w < 8 ? PA : PB, y = c.y(px, pz); s.obj.updateMatrixWorld(true); M0(pos); S0.set(px, y + 0.79, pz); bt.position.copy(S0).lerp(pos.position, g.tiene); bt.quaternion.copy(Q0); bt.rotation.z = 0.1 * g.pose.anda * sin(w * 7) * g.tiene;
      S0.set(bt.position.x + 0.03, bt.position.y + 0.3, bt.position.z); M1(br); if (g.pinta < 1) { br.position.lerp(S0, 1 - g.pinta); br.quaternion.slerp(QB, 1 - g.pinta); }
    });
    granos_(c, grano_(ROJO_, 0.055), Array.from({ length: 18 }, (_, i) => { const w = BRO0_ + (i % 5) * BRO1_ + 0.3 + (i % 3) * 0.42, f = brocha.va(w).frente; return [w, [f - 0.1, y0 + 2.2 + az() * 0.5, 1.0], [(az() - 0.5) * 0.5, 0.2, 0.3 + az() * 0.4], y0 + 0.05, 0.8 + az() * 0.6]; }), 0.9);
    c.oso('calafate', 5.35, 2.2, { alto: 2.65, ry: -0.55, t: 1.5, pose: (t) => ({ baja: 0.12, ladea: 0.08 * sin(t * 0.8) }) });
    { const x0 = -7.4, z = 0.2; hileraO_(c, [x0, c.y(x0, z) + 3.5, z], [-4.9, y0 + K.y + 0.9, K.z + 0.7], 5, 0.4); m.tubo([[x0, c.y(x0, z) - 0.2, z], [x0, c.y(x0, z) + 3.6, z]], 0.09, '#8a5a34', { n: 7, tramos: 1 }).esfera(0.13, CAL2_, { x: x0, y: c.y(x0, z) + 3.66, z, n: 8 }); }
    for (const [x, z, s1, i] of [[-5.6, -2.6, 0.7, 1], [5.9, -2.2, 0.8, 3], [6.8, -1.4, 0.5, 0]]) tempanoO_(m, x, c.y(x, z) + 0.05, z, s1, i); void h;
    c.lamp(-3.2, 3.2, 4.8, 7.5); c.lamp(2.6, 3.2, 4.8, 7.5); c.lamp(-0.2, 2.2, 6, 5);
  },
};
brocha.fin = Math.atan2(-0.1, -1.5);
/** Una hilera de faroles de barco entre dos puntos. */
const hileraO_ = (c, a, b, n, cae) => BAR_.hileraDeFaroles(c.m, c.v, halos_(c), a, b, { n, cae, r: 0.17, cada: 1, brillo: 1.1 });

// C. El trineo de vela: en la bahía helada el viento lleva solo. «Tú» se sienta, la vela se hincha y da la vuelta entera a la boya atrapada en el hielo.
const PISTA_ = { x: 0, z: -1.5, rx: 5.3, rz: 2.75, y: 0.3, de: -0.42 }, SUELTA_ = 3.5, LLEGA_ = 12.0;
const RIENDA_ = { en: [24, 40, 27], dedos: [-0.3, 0.25, 0.9], palma: [-0.9, 0, -0.3], polo: [42, 26, 0] };
const veleroO_ = {
  vista: [0, 7.8], faroles: [[-7.9, 5.8], [7.9, 5.8]], arbol: [-8.1, 3.4], menos: { arbol: 0.3, pino: 0.3, junco: 0, mata: 0.5 }, estorba: [[0, -1.4, 7.4], [-6, 1.2, 3.4], [6, 1.2, 3.4], [-1.6, 3.4, 2.6]],
  ida: [[0, 8.7], [-1.7, 6.6], [-2.1, 3.35]], vuelta: [[-2.1, 3.35], [-1.5, 6.6], [0, 8.7]],
  bahia: (x, z) => 1 - paso(0.86, 1.04, hypot(x / 8.4, (z + 1.7) / 4.7) + (ruido(x * 0.5 + 2, z * 0.6) - 0.5) * 0.12),
  suelo: (x, z, y) => mezcla(y, PISTA_.y, veleroO_.bahia(x, z)),
  tinte(c, x, z, _y, { g }) { hieloO_(c, x, z, veleroO_.bahia(x, z), g); const d = hypot(x / PISTA_.rx, (z - PISTA_.z) / PISTA_.rz), k = PISTA_.rz * abs(d - 1); c.lerp(CB.set('#ffffff'), 0.6 * (1 - paso(0.02, 0.12, abs(k - 0.42)))); },
  va(w) { const u = tope((w - SUELTA_) / (LLEGA_ - SUELTA_)), e = arranca(u, 0.26, 0.3), f = PISTA_.de + 2 * PI * e, v = tope(u / 0.26) * tope((1 - u) / 0.3), K = PISTA_, x = K.x + K.rx * sin(f), z = K.z + K.rz * cos(f), dx = K.rx * cos(f), dz = -K.rz * sin(f), cu = (K.rx * K.rz) / hypot(dx, dz) ** 3; return { x, z, ry: Math.atan2(dx, dz), v: u > 0 && u < 1 ? v : 0, rz: 0.1 * v * tope(cu * 1.7), u }; },
  gesto(w, c) {
    const a = rutaO_(w, [[0.2, 1.9, veleroO_.ida], [14.9, 16.4, veleroO_.vuelta]]), s = veleroO_.va(w), sube = tope((w - 2.3) / 0.7), baja = tope((w - 13.3) / 0.7), k = sube * sube * (3 - 2 * sube) * (1 - baja * baja * (3 - 2 * baja)), y0 = suela_(c, -2.1, 3.35), ce = cos(s.ry), se = sin(s.ry), lz = -0.72, ry0 = w < 1.9 ? gira_(0.55, a.ry, paso(0, 0.6, w)) : w < 14.6 ? veleroO_.fin : gira_(veleroO_.fin2, a.ry, paso(14.6, 15.0, w)), sal = paso(5.9, 6.3, w) * (1 - paso(8.0, 8.5, w));
    return { x: mezcla(a.x, s.x + lz * se, k), z: mezcla(a.z, s.z + lz * ce, k), y: mezcla(y0, PISTA_.y + 0.36, k) + 0.75 * sin(PI * (w < 8 ? sube : baja)), ry: gira_(w < 14.6 ? (w < 13 ? veleroO_.fin : veleroO_.fin2) : ry0, s.ry, k) * (w < 1.9 ? 0 : 1) + (w < 1.9 ? ry0 : 0), rx: -0.1 * k, rz: s.rz * k, k, pose: { anda: a.anda, zanco: a.zanco, sienta: k, patalea: 0.15 * s.v, baja: -0.06 * s.v, gira: -0.5 * sal * cos(s.ry), saluda: sal, brazo: 0, manos: k > 0.02 ? [{ capas: [[RIENDA_, k * (1 - sal)]] }, { capas: [[RIENDA_, k]] }] : undefined, cielo: 0.1 * s.v } };
  },
  haz(c) {
    const { m, v, az } = c, G = new T.Group(), q = new Modelo(), K = PISTA_, ha = halos_(c); c.G.add(G); G.rotation.order = 'YXZ';
    // El trineo: dos patines de latón que se curvan adelante, la plataforma, el respaldo y el palo. El frente es +z.
    for (const l of [-1, 1]) q.tubo([[0.78 * l, 0.07, -1.75], [0.78 * l, 0.05, 0], [0.78 * l, 0.06, 1.35], [0.76 * l, 0.26, 1.95], [0.7 * l, 0.62, 2.1]], 0.065, LAT_, { n: 7, tramos: 24 }).tubo([[0.78 * l, 0.07, 1.1], [0.74 * l, 0.5, 0.95]], 0.055, '#8a5a34', { n: 6, tramos: 1 }).tubo([[0.78 * l, 0.07, -1.2], [0.74 * l, 0.5, -1.1]], 0.055, '#8a5a34', { n: 6, tramos: 1 }).bloque(0.13, 0.13, 3.5, ROJO_, { x: 0.74 * l, y: 0.5, z: -0.05, r: 0.04 });
    for (let i = 0; i < 7; i++) q.bloque(1.5, 0.09, 0.42, MIEL2_[i % 3], { y: 0.6, z: -1.5 + i * 0.47, r: 0.02 }); q.tubo([[0.7, 0.62, 2.1], [0.36, 0.7, 2.28], [0, 0.72, 2.34], [-0.36, 0.7, 2.28], [-0.7, 0.62, 2.1]], 0.07, ROJO_, { n: 7, tramos: 14 });
    q.bloque(1.5, 0.72, 0.13, PETRO_, { y: 0.98, z: -1.62, rx: -0.16, r: 0.06 }).bloque(1.6, 0.12, 0.2, CAL2_, { y: 1.36, z: -1.68, rx: -0.16, r: 0.05 }).bloque(1.24, 0.16, 0.9, MOST_, { y: 0.71, z: -1.0, r: 0.07 });
    q.cil(0.1, 0.07, 6.3, MIEL2_[0], { y: 3.75, z: 0.62, n: 9 }).esfera(0.13, LAT_, { y: 6.95, z: 0.62, n: 9 }).cil(0.16, 0.14, 0.26, LAT_, { y: 0.74, z: 0.62, n: 10 }); for (const l of [-1, 1]) q.tubo([[0.72 * l, 0.56, 1.5], [0, 5.9, 0.64]], 0.022, SOGA_, { n: 4, tramos: 1 }).tubo([[0.72 * l, 0.56, -0.6], [0, 5.9, 0.62]], 0.022, SOGA_, { n: 4, tramos: 1 });
    { const o = new T.Mesh(q.geometria(), c.obra); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); }
    // La vela: a rayas, con su botavara por encima de las cabezas. Floja se arruga; con viento, se infla hacia un lado.
    const GV = new T.Group(); GV.position.set(0, 0, 0.62); G.add(GV); { const b = new Modelo(); b.cil(0.06, 0.05, 2.75, MIEL2_[0], { y: 3.62, z: -1.35, rx: PI / 2, n: 7 }).esfera(0.08, LAT_, { y: 3.62, z: -2.74, n: 8 }).tubo([[0, 3.6, -2.4], [0, 2.7, -1.9], [0, 1.6, -1.1]], 0.02, SOGA_, { n: 4, tramos: 6 }); const o = new T.Mesh(b.geometria(), c.obra); o.castShadow = true; o.frustumCulled = false; GV.add(o); }
    const tl = telaC_(c, 16, 18, (u, v2) => [0, u, v2], (_u, v2) => [ROJO_, CAL2_][floor(v2 * 6.99) % 2]); GV.add(...tl.mallas); const banda = telaC_(c, 10, 3, (u, v2) => [0, u, v2], () => MOST_); GV.add(...banda.mallas);
    const forma = (inf, t) => (u, v2) => { const al = 6.55 - v2 * 2.85, an = 0.1 + 2.5 * v2 * (1 - 0.12 * (1 - v2)), x = inf * 0.62 * sin(PI * u) * sin(PI * min(1, 0.2 + v2 * 0.75)) + (1 - abs(inf)) * 0.09 * sin(u * 9 + v2 * 5 + t * 2.2) * u; return [x, al - 0.16 * u * (1 - v2), -0.07 - u * an]; };
    c.vive((w) => { const a = veleroO_.va(w), inf = paso(2.9, 3.9, w) * (1 - paso(11.6, 12.8, w)) * (0.82 + 0.18 * a.v) + 0.03 * sin(w * 5) * a.v; G.position.set(a.x, K.y, a.z); G.rotation.set(0, a.ry, a.rz); GV.rotation.y = -0.34 * inf - 0.05 * sin(w * 1.3) * (1 - inf); tl.mueve(forma(inf, w)); banda.mueve((u, v2) => [0.1 * sin(u * 6 - w * 7) * u * (0.5 + 0.5 * inf), 6.86 - v2 * 0.4 * (1 - u * 0.75) - u * 0.12 * (1 - inf) * 2, -0.08 - u * 1.15]); });
    // El hielo que levantan los patines en las dos curvas.
    granos_(c, grano_('#f4fdff', 0.085), Array.from({ length: 70 }, (_, i) => { const w = SUELTA_ + 1.3 + (i / 70) * 5.9, a = veleroO_.va(w), l = i % 2 ? 0.8 : -0.8, ce = cos(a.ry), se = sin(a.ry); return [w, [a.x + l * ce - 1.5 * se, K.y + 0.08, a.z - l * se - 1.5 * ce], [-se * 1.2 + l * ce * (0.8 + az()), 0.8 + az() * 1.3, -ce * 1.2 - l * se * (0.8 + az())], K.y, 0.7 + az() * 0.9]; }), 0.8);
    // La boya que agarró el hielo, en el centro de la vuelta.
    m.en({ x: K.x, y: K.y + 0.42, z: K.z - 0.1, rz: 0.13, rx: 0.05 }, () => v.en({ x: K.x, y: K.y + 0.42, z: K.z - 0.1, rz: 0.13, rx: 0.05 }, () => BAR_.boya(m, v, ha, 0.86))); for (let i = 0; i < 9; i++) { const a = i * 0.7, r1 = 1.12 + 0.2 * (i % 2); tempanoO_(m, K.x + cos(a) * r1, K.y - 0.03, K.z + sin(a) * r1 * 0.9, 0.3 + 0.14 * (i % 3), i); }
    // El borde de la bahía: lascas de hielo levantadas; y otro trineo, con la vela recogida.
    for (const [x, z, s1, i] of [[-7.9, -2.6, 0.9, 0], [-7.6, -4.0, 0.7, 2], [7.8, -2.9, 0.95, 1], [7.4, -4.3, 0.7, 4], [-4.4, -5.9, 0.8, 3], [3.2, -6.0, 0.9, 5], [0.4, -6.2, 0.6, 1], [8.1, -0.8, 0.5, 2]]) tempanoO_(m, x, K.y, z, s1, i);
    m.en({ x: -7.3, y: c.y(-7.3, 2.0), z: 2.0, ry: 1.8, s: 0.7 }, () => { for (const l of [-1, 1]) m.tubo([[0.78 * l, 0.07, -1.75], [0.78 * l, 0.05, 0.6], [0.76 * l, 0.26, 1.6], [0.7 * l, 0.62, 1.8]], 0.075, LAT_, { n: 6, tramos: 14 }).bloque(0.13, 0.42, 0.16, '#8a5a34', { x: 0.76 * l, y: 0.3, z: -0.9 }).bloque(0.13, 0.42, 0.16, '#8a5a34', { x: 0.76 * l, y: 0.3, z: 0.7 }); for (let i = 0; i < 6; i++) m.bloque(1.7, 0.1, 0.44, i % 2 ? PETRO_ : '#379189', { y: 0.55, z: -1.35 + i * 0.5, r: 0.02 }); m.cil(0.1, 0.08, 4.4, MIEL2_[0], { y: 2.7, z: 0.4, n: 8 }).tubo([[0, 1.0, 0.28], [0.03, 2.4, 0.2], [0, 4.3, 0.3]], (t) => 0.24 - 0.13 * t, CAL2_, { n: 9, tramos: 10 }); for (const q2 of [1.5, 2.4, 3.3]) m.pon(new T.TorusGeometry(0.22 - (q2 - 1.5) * 0.03, 0.03, 5, 12), SOGA_, { y: q2, z: 0.24, rx: PI / 2 }); });
    conTuO_(c, (w) => veleroO_.gesto(w, c), [3.6, 3.9, -0.1]);
    c.oso('velera', -6.35, 3.75, { alto: 2.65, ry: 0.5, t: 1.5, pose: (t) => ({ ladea: 0.07 * sin(t * 0.8) }) });
    BAR_.farolDeBarco(m, v, ha, 5.3, c.y(5.3, 3.5) + 0.02, 3.5, 1.4, 1.7); c.lamp(-3.0, 3.0, 4.2, 7); c.lamp(3.4, 3.0, 4.2, 7); c.lamp(0, 3.6, 2.6, 7);
  },
};
veleroO_.fin = Math.atan2(-0.35, -3.2); veleroO_.fin2 = 0.4;
