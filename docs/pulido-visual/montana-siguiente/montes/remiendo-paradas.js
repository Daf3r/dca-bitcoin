// ── Las seis paradas propias del mundo remendado. Este texto entra en lago.js, después de remiendo-orilla.js: usa sus piezas (hiloDe, puntadas_, carrete_, botonDe, rasgadura). ──
// Cada parada lleva `gesto(w, c)`: qué hace «Tú» a los `w` segundos de haber llegado. Devuelve dónde está, hacia dónde mira y su postura; en la app lo aplica quien mueve a «Tú» (orilla.js).
const VINO_ = ['#8f1f3a', '#e2566a'], ACERO_ = ['#8f9ca6', '#e8eef2'], TELAS_ = ['#c9743f', '#4f9a5f', '#d9eefa', '#5b7168', '#6d5abb', '#e9b95a', '#2a8a60', '#e58aa0'];
/** Un camino a pie: tramos [desde, hasta, [x, z], [x, z]] en segundos y metros. Entre uno y otro se está quieto. */
function anda_(w, tramos) {
  let p = tramos[0][2], ry = null, anda = 0, va = 0, antes = 0;
  for (const [a, b, de, al] of tramos) {
    if (w < a) break;
    const l = hypot(al[0] - de[0], al[1] - de[1]), u = tope((w - a) / (b - a)), e = arranca(u, 0.2, 0.22), q = min(0.4, 0.42 / (b - a));
    p = [mezcla(de[0], al[0], e), mezcla(de[1], al[1], e)]; anda = u < 1 ? paso(0, q, u) * (1 - paso(1 - q, 1, u)) : 0; ry = Math.atan2(al[0] - de[0], al[1] - de[1]); va = antes + e * l; antes += l;
  }
  return { x: p[0], z: p[1], ry, anda, zanco: va / 1.815 };
}
/** De un ángulo a otro por el lado corto. */
const gira_ = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };
/** A qué altura pisa «Tú»: en el sendero, sus losas; fuera, la hierba. */
const suela_ = (c, x, z) => { const d = abs(z - c.senda(x)); return mezcla(c.piso(x) + 0.08, c.y(x, z), paso(0.75, 1.6, d)); };
/** Pone a «Tú» y lo mueve con el gesto de la parada. */
function conTu(c, gesto, traje = 'caminante-suelta') {
  const s = osoDe(traje, { alto: 3.3, fase: 0.4 }), o = s.obj; o.rotation.order = 'YXZ'; c.G.add(o); o.userData.tu = true; // en la app hay un solo «Tú»; las fotos esconden el de los lugares vecinos
  c.vive((t) => { const g = gesto(t, c); o.position.set(g.x, g.y ?? suela_(c, g.x, g.z), g.z); o.rotation.set(g.rx ?? 0, g.ry ?? 0.55, g.rz ?? 0); s.anima(t, g.pose ?? {}); });
  return s;
}

// A. El alfiletero: una loma de terciopelo con alfileres altos como árboles. Las puntas van siempre hacia adentro; el que hace de banca tiene la suya clavada en un cojín.
const LOMA_ = { x: -0.7, z: -2.4, rx: 5.7, rz: 5.2, h: 2.9 }, ECHADO_ = { x: -0.7, z: 3.75, rx: -0.9 };
const alfiletero = {
  vista: [0, 6.6], faroles: [[-7.6, 5.7], [7.7, 5.6]], arbol: [-7.6, 2.4], estorba: [[-0.7, -2.4, 6.6], [-0.7, 3.6, 2.2], [5.6, 3.9, 3.0], [-6.2, 3.2, 1.6]],
  /** Se da la vuelta, se deja caer de espaldas y la loma se hunde; patalea, y con el rebote se vuelve a parar. */
  gesto(w) {
    const a = anda_(w, [[0.3, 2.0, [0, 8.7], [ECHADO_.x, ECHADO_.z]], [9.6, 11.2, [ECHADO_.x, ECHADO_.z], [0, 8.7]]]);
    const cae = paso(2.75, 3.3, w) ** 1.6, sale = paso(8.3, 9.1, w), k = cae * (1 - sale), reb = w > 3.3 && w < 8.3 ? Math.exp(-(w - 3.3) * 2.1) * sin((w - 3.3) * 8.5) : 0;
    const ry = w < 2 ? gira_(0.55, a.ry ?? 0.55, paso(0.2, 0.6, w)) : w < 9.6 ? gira_(PI + 0.08, 0, paso(1.95, 2.6, w)) : gira_(0, a.ry ?? 0, paso(9.5, 9.9, w));
    const pat = paso(3.6, 4.0, w) * (1 - paso(6.4, 7.0, w)), gozo = paso(3.0, 3.5, w) * (1 - paso(9.0, 9.6, w)); // las dos manos arriba: al pararse, son las que se acomodan el sombrero
    return { x: a.x, z: a.z, ry, rx: ECHADO_.rx * k + 0.11 * reb - 0.05 * paso(8.2, 8.5, w) * (1 - sale), hunde: k, atras: arranca(tope((w - 2.95) / 0.75), 0.15, 0.5) * (1 - paso(8.75, 9.35, w)) + 0.09 * reb, pose: { anda: max(a.anda, 0.9 * pat), zanco: a.anda ? a.zanco : (w - 3.6) * 1.25, saluda: gozo, brazo: 0, baja: 1.7 * k, mece: 0.3 * k * sin(w * 2) } };
  },
  haz(c) {
    const { m, v, h, az } = c, L = LOMA_, y0 = c.y(L.x, L.z + 4.6) - 0.35, NU = 72, NV = 20, P0 = [], col = [], ix = [], K = new T.Color(), K2 = new T.Color();
    // La loma: ocho gajos, como los alfileteros de costurera. Es una malla aparte porque se hunde.
    const punto = (u, v_) => { const f = mezcla(-0.32, PI / 2, v_), a = u * 2 * PI, g = 1 - 0.075 * (1 - abs(sin(a * 4 + 0.35))) ** 2.2 * paso(1.02, 0.72, v_), hoyo = 0.3 * Math.exp(-(((1 - v_) / 0.13) ** 2)); return [L.x + cos(a) * cos(f) * L.rx * g, y0 + 0.75 + sin(f) * L.h * g - hoyo, L.z + sin(a) * cos(f) * L.rz * g]; };
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, q = j / NV, s = (1 - abs(sin(u * 8 * PI + 0.35))) ** 2.2; P0.push(...punto(u, q)); K.set(VINO_[0]).lerp(K2.set(VINO_[1]), tope(0.35 + 0.55 * q - 0.7 * s + 0.12 * sin(u * 97) * sin(q * 41))); col.push(K.r, K.g, K.b); if (i < NU && j < NV) { const k = j * (NU + 1) + i; ix.push(k, k + NU + 1, k + 1, k + 1, k + NU + 1, k + NU + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...P0], 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
    const loma = c.extra(new T.Mesh(g, c.obra)); loma.castShadow = loma.receiveShadow = true;
    // Se hunde donde se acuesta: ningún punto queda más cerca de «Tú» que su propio lomo, y el terciopelo se levanta un poco alrededor.
    const S = new T.Vector3(), N = new T.Vector3(), Q = new T.Vector3(); let antes = -1;
    c.vive((t) => {
      const q = alfiletero.gesto(t), k = q.hunde; if (k < 0.002 && antes < 0.002) return; antes = k;
      const A = g.attributes.position, th = -q.rx, yf = c.y(q.x, q.z); S.set(0, cos(th), -sin(th)); N.set(0, -sin(th), -cos(th));
      for (let i = 0; i < A.count; i++) {
        Q.set(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); const dx = Q.x - q.x, dy = Q.y - yf, dz = Q.z - q.z, s = dy * S.y + dz * S.z, l = dy * N.y + dz * N.z, ala = paso(2.0, 2.7, s), lado = Math.exp(-((abs(dx) / mezcla(1.18, 1.62, ala)) ** (3 + ala))), alto = paso(-0.5, 0.5, s) * (1 - paso(4.2, 5.2, s)), hondo = (0.95 + 0.42 * paso(0.7, 1.3, s) * (1 - paso(1.9, 2.4, s))) * lado * alto, d = hondo - l;
        const e = lado * alto * (d > 0.35 ? d : d < -0.35 ? 0 : (d + 0.35) ** 2 / 1.4), b = 0.16 * k * alto * Math.exp(-(((abs(dx) - 1.75) / 0.5) ** 2)) * paso(2.2, 0.2, abs(l - 0.3));
        A.setXYZ(i, Q.x, Q.y + N.y * e - N.y * b, Q.z + N.z * e - N.z * b);
      }
      A.needsUpdate = true; g.computeVertexNormals();
    });
    // El botón de arriba y sus hojas de fieltro.
    const yt = y0 + 0.75 + L.h - 0.32; botonDe(m, L.x, yt + 0.16, L.z, 0.72, ['#c98f34', '#ffe09a'], {});
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + 0.1; lamina(m, 8, 5, (u, q) => { const r = 0.45 + u * 2.1, w = 0.52 * sin(PI * min(1, 0.16 + u * 0.92)) * (q - 0.5) * 2, f = Math.acos(min(1, r / 5.4)); return [L.x + cos(a) * r - sin(a) * w, y0 + 0.86 + sin(f) * L.h + 0.05 - (abs(q - 0.5) * 0.12) - 0.28 * Math.exp(-((r / 0.8) ** 2)), L.z + sin(a) * r * 0.94 + cos(a) * w]; }, i % 2 ? '#2f9468' : '#1f7a54', 0.05); }
    // Los alfileres: [ángulo, altura en la loma, largo, cabeza, tono, cuánto se inclina]. La punta queda adentro.
    const J = ['#ffce5a', '#ff8a6a', '#4fd6c4', '#a99be0', '#fff4de', '#7ed08a', '#ff9ec4'];
    const alfiler = (p, d, l, r, tono, mete = 1.0) => { const n = Math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2), e = d.map((q) => q / n), en = (s) => [p[0] + e[0] * s, p[1] + e[1] * s, p[2] + e[2] * s]; m.tubo([en(-mete), en(l)], (t) => 0.035 + 0.055 * t, ACERO_[1], { n: 7, tramos: 2 }); m.esfera(r * 0.36, '#cfd8de', { x: en(l - r * 0.8)[0], y: en(l - r * 0.8)[1], z: en(l - r * 0.8)[2], n: 8 }); const [x, y, z] = en(l); m.esfera(r, tono, { x, y, z, n: 20, m: 14 }); v.esfera(r * 0.34, '#fffbe8', { x: x - r * 0.42, y: y + r * 0.46, z: z + r * 0.62, n: 8, m: 6 }); return [x, y, z]; };
    for (const [u, q, l, r, t, ab] of [[0.53, 0.34, 4.1, 0.5, 0, 0.5], [0.44, 0.62, 5.2, 0.42, 1, 0.3], [0.6, 0.72, 6.0, 0.46, 2, 0.12], [0.72, 0.6, 5.6, 0.4, 3, 0.1], [0.86, 0.66, 5.9, 0.5, 4, 0.18], [0.95, 0.46, 4.7, 0.44, 5, 0.42], [0.035, 0.3, 3.7, 0.52, 6, 0.55], [0.4, 0.3, 3.0, 0.36, 5, 0.6]]) { const p = punto(u, q), a = u * 2 * PI; const [x, y, z] = alfiler(p, [cos(a) * ab, 1, sin(a) * ab * 0.8 + 0.05], l, r, J[t]); if (t % 2 === 0) { c.hal(x, y, z + 0.4, r * 3.2); } }
    c.lamp(-3.4, y0 + 4.6, 1.6, 6.5); c.lamp(3.4, y0 + 4.4, 1.4, 6.5);
    // La aguja: el ojo arriba y el hilo de luz, que baja a su carrete.
    { const p = punto(0.115, 0.5), x = p[0] + 0.5, z = p[2] + 0.35, y = p[1]; m.tubo([[p[0] - 0.22, y - 1.0, p[2] - 0.16], [x + 0.28, y + 3.6, z + 0.2]], (t) => 0.03 + 0.08 * t, '#ffd97a', { n: 7, tramos: 2 }).pon(new T.TorusGeometry(0.2, 0.075, 6, 18), '#ffd97a', { x: x + 0.34, y: y + 4.05, z: z + 0.23, sy: 2.2, rz: -0.12 });
      const e = [x + 0.34, y + 4.1, z + 0.23], f = [6.9, c.y(6.9, 2.5), 2.5]; hiloDe(v, [[e[0] - 0.9, e[1] - 1.9, e[2] - 0.25], [e[0] - 0.35, e[1] - 0.35, e[2] - 0.1], e, [e[0] + 0.9, e[1] - 1.2, e[2] + 0.4], [f[0] - 0.2, f[1] + 1.8, f[2] - 0.15], [f[0] + 0.1, f[1] + 0.9, f[2] + 0.42]], 0.045, 50); carrete_(m, v, f[0], f[1], f[2], 1.0); c.hal(f[0], f[1] + 0.8, f[2] + 0.5, 1.5); }
    // La banca: un alfiler acostado. La cabeza, en la hierba; la punta, clavada en su cojín.
    { const x0 = 3.55, x1 = 7.1, z = 4.45, ya = c.y(x0, z), R = 0.66, yb = c.y(x1, z) + R - 0.06; m.tubo([[x0 - 0.55, ya + 0.55, z], [x1, yb, z]], (t) => 0.06 + 0.1 * min(1, t * 2.4), ACERO_[1], { n: 10, tramos: 6 }); m.esfera(R, '#4fd6c4', { x: x1, y: yb, z, n: 24, m: 16 }).cil(0.24, 0.24, 0.2, '#cfd8de', { x: x1 - R - 0.02, y: yb - 0.01, z, rz: PI / 2, n: 12 }); v.esfera(0.17, '#fffbe8', { x: x1 - 0.2, y: yb + 0.36, z: z + 0.42, n: 9, m: 6 });
      m.torno([[0.86, 0], [1.0, 0.2], [0.98, 0.52], [0.72, 0.86], [0.3, 1.0], [0, 0.98]], VINO_, { x: x0 - 0.1, y: ya - 0.08, z, n: 40 }).cil(0.18, 0.18, 0.07, ORO_, { x: x0 - 0.1, y: ya + 0.93, z, n: 12 }); }
    c.oso('osezna', -5.6, 4.9, { alto: 1.95, ry: 0.75, guarda: true, t: 1.2, pose: { cielo: 0.5, manos: [null, TOMA.senala] } });
    // El sombrero va suelto: al caer se resbala hacia atrás y queda detrás de la cabeza, contra el terciopelo, con la cara libre.
    const s = conTu(c, alfiletero.gesto, 'caminante-echado'), M1 = new T.Matrix4(), M2 = new T.Matrix4(), UNO = new T.Vector3(), cab = s.huesos[2];
    c.vive((t) => { const k = alfiletero.gesto(t).atras; cab.updateMatrix(); M1.copy(cab.matrix).multiply(M2.makeTranslation(0, 78 - 49 - 9 * k, -20 - 3 * k)).multiply(M2.makeRotationX(-1.36 * k)).multiply(M2.makeTranslation(0, 12 - 78, 20)); M1.decompose(s.suelto.position, s.suelto.quaternion, UNO); });
  },
};

// B. El telar de los puentes: se teje, tabla por tabla, el puente que hará falta después.
const TEJE_ = { x: 4.42, z: 1.62, y: 1.98, P: 3.4 };
/** La lanzadera: de -1 (con «Tú») a 1 (con quien está enfrente), y cuántas pasadas van. */
const pasada_ = (w) => { const r = max(0, w - 2.6), n = floor(r / (TEJE_.P / 2)), u = (r / (TEJE_.P / 2)) % 1, e = arranca(tope((u - 0.2) / 0.52), 0.16, 0.3); return { n, u, s: n % 2 ? 1 - 2 * e : -1 + 2 * e, va: u > 0.2 && u < 0.72 }; };
const telar = {
  vista: [0, 6.4], faroles: [[-7.6, 5.7], [7.6, 5.7]], arbol: [-7.4, 2.8], estorba: [[0, 1.4, 5.6], [0, 5, 3.4], [-6.2, 1.2, 1.6], [6.4, 1.2, 1.6]],
  /** Pasa la lanzadera, y el de enfrente se la devuelve. */
  gesto(w) {
    const a = anda_(w, [[0.2, 2.1, [0, 8.7], [-TEJE_.x, TEJE_.z]]]), q = pasada_(w), listo = paso(2.0, 2.5, w), tiene = tope(-q.s) ** 0.6, da = q.va && q.n % 2 === 0 ? 1 : 0;
    return { x: a.x, z: a.z, ry: w < 2 ? gira_(0.55, a.ry ?? 0.55, paso(0.1, 0.5, w)) : gira_(-2.6, 1.42, paso(1.9, 2.5, w)), pose: { anda: a.anda, zanco: a.zanco, manos: listo ? [{ capas: [[TOMA.bandeja, listo * (0.55 + 0.45 * tiene)], [TOMA.recibe, 0]] }, { capas: [[TOMA.reposa, listo]] }] : undefined, gira: -0.5 * listo, baja: 0.35 * listo, mece: 0.35 * listo * sin(w * 1.9), brinca: 0, _: da } };
  },
  haz(c) {
    const { m, v, az } = c, y0 = c.y(0, 1.5), Z = 1.3, W = 5.0, AL = 5.6, MD = ['#c98f56', '#b97c45', '#d5a068', '#a86b3a'];
    for (const s of [-1, 1]) {
      const g = c.y(s * 3.15, Z) - 0.15; m.bloque(0.46, AL + 0.35, 0.5, ['#7d4c2a', '#a9683a'], { x: s * 3.15, y: g + (AL + 0.35) / 2, z: Z - 0.1, r: 0.09 }).bloque(0.62, 0.3, 3.0, MADO, { x: s * 3.15, y: g + 0.26, z: Z + 0.1, r: 0.08 }).bloque(0.26, 2.0, 0.26, MADO, { x: s * 3.15, y: g + 1.05, z: Z - 0.95, rx: 0.62, r: 0.06 });
      m.cil(0.36, 0.36, 0.3, ORO_, { x: s * 3.15, y: y0 + AL - 0.35, z: Z + 0.22, rx: PI / 2, n: 18 }).esfera(0.14, '#c98f34', { x: s * 3.15, y: y0 + AL - 0.35, z: Z + 0.42, n: 10 }); botonDe(m, s * 3.15, y0 + 3.3, Z + 0.18, 0.3, ['#54439c', '#a99be0'], { rx: PI / 2 });
      m.esfera(0.3, ORO_, { x: s * 3.15, y: y0 + AL + 0.42, z: Z - 0.1, n: 14 });
    }
    // El plegador de arriba, con el hilo enrollado, y su rueda de trinquete.
    m.cil(0.3, 0.3, 6.9, ['#a9683a', '#d39a5b'], { y: y0 + AL - 0.35, z: Z, rz: PI / 2, n: 14 }); { const g = new T.CylinderGeometry(0.4, 0.4, W, 20, 1, true); v.pon(g, deUn(g, VERDE_), { y: y0 + AL - 0.35, z: Z, rz: PI / 2 }); } for (let i = 0; i <= 16; i++) m.pon(new T.TorusGeometry(0.405, 0.02, 4, 18), '#1c7a50', { x: -W / 2 + (i / 16) * W, y: y0 + AL - 0.35, z: Z, ry: PI / 2 });
    m.pon(new T.TorusGeometry(0.62, 0.1, 7, 26), ORO_, { x: -3.72, y: y0 + AL - 0.35, z: Z, ry: PI / 2 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI; m.bloque(0.09, 1.7, 0.09, MADC, { x: -3.72, y: y0 + AL - 0.35, z: Z, rx: a, r: 0.03 }); } m.cil(0.09, 0.09, 0.7, FIERRO, { x: -3.5, y: y0 + AL - 0.35, z: Z, rz: PI / 2, n: 8 });
    // La urdimbre: hilos de luz de arriba abajo; y el peine.
    for (let i = 0; i < 25; i++) { const x = -W / 2 + 0.12 + (i / 24) * (W - 0.24), g = new T.BoxGeometry(0.045, AL - 1.7, 0.03); v.pon(g, deUn(g, i % 2 ? VERDE_ : [2.35, 2.86, 2.6]), { x, y: y0 + 1.3 + (AL - 1.7) / 2, z: Z + (i % 2 ? 0.05 : -0.05) }); }
    m.bloque(W + 0.7, 0.2, 0.2, MADO, { y: y0 + 2.86, z: Z + 0.12, r: 0.05 }).bloque(W + 0.7, 0.2, 0.2, MADO, { y: y0 + 2.36, z: Z + 0.12, r: 0.05 }); for (let i = 0; i < 26; i++) m.caja(0.05, 0.36, 0.05, '#f4e6c4', { x: -W / 2 + (i / 25) * W, y: y0 + 2.61, z: Z + 0.12 });
    // El puente tejido: sale por debajo, pasa sobre el enjulio y se enrolla. `s`, los metros desde donde se teje.
    const curva = new T.CatmullRomCurve3([[1.5, 0], [1.2, 0.03], [0.98, 0.16], [0.86, 0.5], [0.66, 0.95], [0.38, 1.5], [0.16, 2.2], [0.1, 2.9], [0.13, 3.5], [0.5, 4.12], [1.06, 4.12], [1.44, 3.68], [1.36, 3.08], [0.92, 2.86], [0.5, 3.1], [0.5, 3.5], [0.78, 3.7]].map(([y, z]) => new T.Vector3(0, y, z)), false, 'centripetal'), Lc = curva.getLength(), NT = floor(Lc / 0.29), T0 = new T.Vector3();
    const tablas = new T.InstancedMesh(new Modelo().bloque(W, 0.09, 0.262, '#ffffff', { r: 0.03 }).geometria(), c.obra, NT), M4 = new T.Matrix4(), RX = new T.Matrix4(), CT = new T.Color(); tablas.castShadow = tablas.receiveShadow = true; tablas.frustumCulled = false; c.extra(tablas);
    const cuerdas = [-1, 1].map((s) => s * (W / 2 - 0.32)); for (const x of cuerdas) { const pts = curva.getPoints(60).map((p) => { const t = 0; void t; return [x, y0 + p.y, Z + p.z]; }), g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 90, 0.085, 6); v.pon(g, deUn(g, VERDE_)); }
    const pon = (corre) => { for (let i = 0; i < NT; i++) { const s = tope(((i + (corre % 2)) * 0.29 + 0.1) / Lc); curva.getPointAt(s, T0); const d = curva.getTangentAt(s); M4.makeTranslation((((i * 37) % 5) - 2) * 0.018, y0 + T0.y, Z + T0.z).multiply(RX.makeRotationX(Math.atan2(-d.y, d.z))); tablas.setMatrixAt(i, M4); } tablas.instanceMatrix.needsUpdate = true; };
    for (let i = 0; i < NT; i++) tablas.setColorAt(i, CT.set(MD[i % 2 ? 0 : 2])); m.cil(0.2, 0.2, 6.2, ['#8a5a34', '#c98a5a'], { y: y0 + 0.74, z: Z + 0.2, rz: PI / 2, n: 12 });
    // La tabla por donde corre la lanzadera, y la lanzadera: una barquita con su canilla de luz.
    m.bloque(6.2, 0.1, 0.42, MADC, { y: y0 + 1.38, z: Z + 0.52, r: 0.04 }); const lan = new Modelo(), luzL = new Modelo(); lan.pon(new T.SphereGeometry(1, 20, 12), ['#6e4026', '#d39a5b'], { sx: 0.72, sy: 0.15, sz: 0.17 }).bloque(0.62, 0.12, 0.2, '#4b2b1a', { y: 0.075, r: 0.04 }); { const g = new T.CapsuleGeometry(0.085, 0.36, 4, 10); luzL.pon(g, deUn(g, VERDE_), { y: 0.13, rz: PI / 2 }); }
    const LG = new T.Group(); LG.add(new T.Mesh(lan.geometria(), c.obra), new T.Mesh(luzL.geometria(), c.brilla)); LG.children[0].castShadow = true; c.extra(LG);
    // El hilo que la lanzadera va dejando: una sola barra que se alarga.
    const hb = new T.BoxGeometry(1, 0.05, 0.05), hm = new Modelo(); hm.pon(hb, deUn(hb, VERDE_)); const hiloL = new T.Mesh(hm.geometria(), c.brilla); c.extra(hiloL);
    const otro = c.oso('tallador', TEJE_.x, TEJE_.z, { alto: 3.0, ry: -1.42, guarda: true });
    c.vive((t) => { const q = pasada_(t), X = 3.1 * q.s; LG.position.set(X, y0 + 1.58, Z + 0.52); const de = q.n % 2 ? 2.6 : -2.6; hiloL.visible = q.va; hiloL.position.set((tope(X, -2.6, 2.6) + de) / 2, y0 + 1.56, Z + 0.2); hiloL.scale.x = max(0.01, abs(tope(X, -2.6, 2.6) - de)); pon(q.n + paso(0.74, 0.92, q.u));
      const tiene = tope(q.s) ** 0.6; otro.anima(t, { manos: [{ capas: [[TOMA.reposa, 1]] }, { capas: [[TOMA.bandeja, 0.55 + 0.45 * tiene]] }], gira: 0.5, baja: 0.3, mece: 0.3 * sin(t * 1.9 + 2) }); });
    for (const s of [-1, 1]) { c.hal(s * 1.7, y0 + 4.4, Z + 0.6, 2.4); c.lamp(s * 2.6, y0 + 3.4, Z + 2.4, 6.5); }
    // El farolito del taller: cuelga del plegador, delante de los hilos, y alumbra las manos de los dos.
    { const xf = 0, yf = y0 + AL - 1.55, zf = Z + 0.95; m.tubo([[xf, yf + 1.2, Z], [xf, yf + 1.3, zf - 0.3], [xf, yf + 1.05, zf]], 0.05, FIERRO, { n: 6, tramos: 10 }).tubo([[xf, yf + 1.05, zf], [xf, yf + 0.5, zf]], 0.03, FIERRO, { n: 5, tramos: 2 }).cil(0.4, 0.08, 0.3, FIERRO, { x: xf, y: yf + 0.4, z: zf, n: 6 }).cil(0.24, 0.32, 0.1, FIERRO, { x: xf, y: yf - 0.38, z: zf, n: 6 }); for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * 2 * PI; m.tubo([[xf + cos(a) * 0.33, yf + 0.28, zf + sin(a) * 0.33], [xf + cos(a) * 0.23, yf - 0.34, zf + sin(a) * 0.23]], 0.028, FIERRO, { n: 4, tramos: 1 }); }
      v.cil(0.21, 0.3, 0.58, '#ffe2a4', { x: xf, y: yf - 0.03, z: zf, n: 6 }); c.hal(xf, yf, zf + 0.35, 3.4); c.lamp(-2.7, y0 + 3.2, Z + 3.0, 7.5); c.lamp(2.7, y0 + 3.2, Z + 3.0, 7.5); }
    // Lo que espera su turno: tablas apiladas y dos carretes.
    for (let i = 0; i < 9; i++) m.bloque(2.3, 0.12, 0.3, MD[i % 4], { x: 6.7 + ((i * 7) % 3) * 0.06, y: c.y(6.7, -0.9) + 0.1 + floor(i / 3) * 0.14, z: -1.2 + (i % 3) * 0.33, ry: 0.06 * ((i % 3) - 1), r: 0.03 }); carrete_(m, v, -6.5, c.y(-6.5, -0.6), -0.6, 1.25); carrete_(m, v, -5.5, c.y(-5.5, -1.7), -1.7, 0.9);
    conTu(c, telar.gesto); void az;
  },
};

// C. La parada de los dos relojes: el de aquí y el del mundo que viene, y un bastidor de bordar del tamaño de una puerta por donde se ve la nieve.
const BASTIDOR_ = { x: 3.0, z: 0.9, ry: -0.62, R: 1.95 };
const relojes = {
  vista: [0, 6.2], faroles: [[-7.7, 5.7], [7.7, 5.7]], arbol: [7.4, 2.6], ramal: [0.9, 3.4, -0.4], estorba: [[-3.2, 1.2, 3.0], [3.0, 0.9, 3.0], [0.9, 3, 1.8]],
  /** Mete la mano por el aro y la saca con nieve. */
  gesto(w) {
    const a = anda_(w, [[0.2, 2.2, [0, 8.7], [1.84, 1.02]]]), mete = paso(2.7, 3.5, w) * (1 - paso(4.7, 5.5, w)), mira = paso(5.3, 5.9, w), r = paso(2.2, 2.7, w);
    return { x: a.x - 0.42 * mira, z: a.z + 0.46 * mira, ry: w < 2.1 ? gira_(0.55, a.ry ?? 0.55, paso(0.1, 0.5, w)) : gira_(a.ry ?? 2.8, mezcla(1.96, 0.62, mira), paso(2.05, 2.7, w)), mano: paso(4.4, 4.5, w), pose: { anda: a.anda, zanco: a.zanco, manos: r ? [{ capas: [[METE_, mete], [TOMA.bandeja, mira]] }, null] : undefined, gira: -0.95 * mete * r + 0.2 * mira, baja: 0.75 * mira, saluda: 0 } };
  },
  haz(c) {
    const { m, v, h, az } = c, B = BASTIDOR_, yb = c.y(B.x, B.z), cy = yb + 0.42 + B.R;
    // El poste, con su techito y los dos relojes.
    c.en({ x: -3.0, y: c.y(-3.0, 1.0) - 0.1, z: 1.0, ry: 0.12 }, () => {
      m.torno([[0, 0], [0.62, 0], [0.62, 0.2], [0.3, 0.36], [0.22, 0.6], [0.15, 0.9], [0.13, 5.4], [0, 5.4]], HIERRO_, { n: 14 }).cil(0.22, 0.22, 0.12, ORO_, { y: 2.3, n: 14 }).bloque(3.5, 0.2, 0.22, HIERRO_[0], { y: 5.0, r: 0.05 }).esfera(0.17, ORO_, { y: 6.32, n: 12 });
      for (const s of [-1, 1]) { m.bloque(2.35, 0.13, 1.1, s > 0 ? '#5b4aa8' : '#2f9468', { x: s * 1.02, y: 5.72, rz: -s * 0.42, r: 0.04 }).bloque(2.4, 0.09, 1.16, ORO_, { x: s * 1.04, y: 5.63, rz: -s * 0.42, r: 0.03 }).tubo([[s * 0.15, 3.0, 0], [s * 0.75, 3.15, 0], [s * 1.0, 3.5, 0]], 0.06, HIERRO_[0], { n: 6, tramos: 8 }); }
      for (const s of [-1, 1]) m.en({ x: s * 1.06, y: 4.05, z: 0.06 }, () => {
        const alla = s > 0; m.cil(0.94, 0.94, 0.36, HIERRO_, { rx: PI / 2, n: 34 }).pon(new T.TorusGeometry(0.9, 0.11, 8, 36), alla ? '#8f7be0' : ORO_, { z: 0.18 });
        c.v.en({ x: s * 1.06, y: 4.05, z: 0.06 }, () => { const g = new T.CircleGeometry(0.82, 36), n = g.attributes.position.count, q = new Float32Array(n * 3), K = new T.Color(); for (let i = 0; i < n; i++) { K.set(alla ? (i ? '#22306e' : '#3f5fb0') : i ? '#f3e2b4' : '#fff8e4'); q.set([K.r + 2, K.g + 2, K.b + 2], i * 3); } v.pon(g, q, { z: 0.2 }); });
        for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; m.bloque(i % 3 ? 0.04 : 0.07, i % 3 ? 0.1 : 0.17, 0.03, alla ? '#dff2ff' : '#33463f', { x: sin(a) * 0.68, y: cos(a) * 0.68, z: 0.22, rz: -a, r: 0.01 }); }
        // Las agujas: aquí, las diez y diez; allá, otra hora. En la app siguen al reloj.
        const [ho, mi] = alla ? [4.4, 24] : [10.17, 10], T2 = alla ? '#ffffff' : '#1f2f2a'; for (const [a, l, w] of [[(ho / 12) * 2 * PI, 0.4, 0.085], [(mi / 60) * 2 * PI, 0.6, 0.055]]) m.bloque(w, l, 0.03, T2, { x: sin(a) * l * 0.42, y: cos(a) * l * 0.42, z: 0.25, rz: -a, r: 0.015 }); m.esfera(0.07, alla ? '#cfe6ff' : ORO_, { z: 0.26, n: 9 });
        // Arriba, un sol de botón y una estrella de nieve.
        if (alla) for (let k = 0; k < 3; k++) m.bloque(0.5, 0.08, 0.06, '#e8f6ff', { y: 1.16, z: 0.1, rz: (k / 3) * PI, r: 0.02 }); else m.cil(0.2, 0.2, 0.08, '#ffce5a', { y: 1.16, z: 0.1, rx: PI / 2, n: 16 });
      });
      c.hal(-1.06, 4.05, 0.6, 1.9); c.hal(1.06, 4.05, 0.6, 1.9); c.lamp(0, 4.0, 2.0, 7);
    });
    // La banca y las maletas de quien espera.
    c.en({ x: -4.9, y: c.y(-4.9, 2.6), z: 2.7, ry: 0.35 }, () => { for (let i = 0; i < 3; i++) m.bloque(2.3, 0.1, 0.24, MADC, { y: 0.72, z: -0.28 + i * 0.28, r: 0.03 }); for (let i = 0; i < 2; i++) m.bloque(2.3, 0.22, 0.09, MADC, { y: 1.15 + i * 0.32, z: -0.5, rx: -0.12, r: 0.03 }); for (const x of [-0.95, 0.95]) m.bloque(0.12, 0.72, 0.7, FIERRO, { x, y: 0.36, r: 0.03 }).bloque(0.1, 0.9, 0.1, FIERRO, { x, y: 1.1, z: -0.44, rx: -0.12, r: 0.02 }); });
    const maleta = (x, z, w, a, f, tono, ry) => m.en({ x, y: c.y(x, z), z, ry }, () => { m.bloque(w, a, f, tono, { y: a / 2 + 0.03, r: 0.1 }).tubo([[-0.16, a, 0], [-0.13, a + 0.16, 0], [0.13, a + 0.16, 0], [0.16, a, 0]], 0.035, MADO, { n: 6, tramos: 8 }); for (const s of [-1, 1]) m.bloque(0.1, a + 0.02, f + 0.03, MADO, { x: s * w * 0.28, y: a / 2 + 0.03, r: 0.02 }); });
    maleta(-6.7, 3.4, 1.0, 0.76, 0.42, '#c9743f', 0.25); maleta(-6.35, 4.2, 0.74, 0.56, 0.36, '#2f9468', -0.3);
    // El bastidor: dos aros de madera, su tornillo de latón y, por dentro, un aro de luz. La tela es otro mundo.
    m.bloque(2.7, 0.5, 1.3, ['#5b6f82', '#93a3b2'], { x: B.x, y: yb + 0.12, z: B.z, ry: B.ry, r: 0.12 });
    c.en({ x: B.x, y: cy, z: B.z, ry: B.ry }, () => {
      const R = B.R; m.pon(new T.TorusGeometry(R + 0.12, 0.17, 10, 52), ['#a9683a', '#dba468'], { sz: 1.7 }).pon(new T.TorusGeometry(R - 0.1, 0.09, 8, 50), '#e8c08a', { sz: 2.2 }); m.bloque(0.24, 0.42, 0.5, ORO_, { x: -0.16, y: R + 0.38, r: 0.05 }).bloque(0.24, 0.42, 0.5, ORO_, { x: 0.16, y: R + 0.38, r: 0.05 }).cil(0.07, 0.07, 1.1, '#c98f34', { x: 0.1, y: R + 0.42, rz: PI / 2, n: 10 }).cil(0.2, 0.2, 0.12, ORO_, { x: 0.68, y: R + 0.42, rz: PI / 2, n: 12 });
      { const g = new T.TorusGeometry(R - 0.24, 0.06, 6, 60); v.pon(g, deUn(g, VERDE_), { z: 0.12 }); }
      nieve_(m, v, R - 0.2);
    });
    { const n = [sin(B.ry), cos(B.ry)]; c.hal(B.x + n[0] * 0.5, cy, B.z + n[1] * 0.5, 2.6); c.lamp(B.x + n[0] * 1.6, cy - 0.2, B.z + n[1] * 1.6, 5.5); }
    // La nieve que se escapa: un poco al pie del aro.
    for (const [a, b, r] of [[-0.6, 1.0, 0.62], [0.25, 1.15, 0.7], [0.95, 0.95, 0.5], [-0.05, 1.6, 0.4]]) { const x = B.x + cos(B.ry) * a + sin(B.ry) * b, z = B.z - sin(B.ry) * a + cos(B.ry) * b; m.pon(new T.SphereGeometry(1, 16, 8), ['#cfe3f2', '#ffffff'], { x, y: c.y(x, z) - 0.02, z, sx: r, sy: 0.16, sz: r * 0.7, ry: a }); }
    c.oso('cartero', -4.75, 4.9, { alto: 2.6, ry: 0.35, t: 1.5 });
    const s = conTu(c, relojes.gesto), bola = new T.Group(), bm = new Modelo(); bm.esfera(7.2, '#ffffff', { y: 6.0, n: 18, m: 12 }).esfera(4.2, '#e6f2fb', { x: 6.0, y: 3.0, z: 1.8, n: 10 }).esfera(3.8, '#f6fbff', { x: -5.6, y: 2.8, z: 2.8, n: 10 }); const bo = new T.Mesh(bm.geometria(), c.obra); bo.castShadow = true; bola.add(bo); s.da(0, bola, TOMA.bandeja);
    c.vive((t) => { bola.visible = relojes.gesto(t).mano > 0.5; });
    P.junco(h, 6.6, -0.4, -6.4, 1.0, az); P.junco(h, -6.4, -0.4, -6.3, 1.1, az);
  },
};
/** El brazo que cruza el aro: estirado, a la altura del pecho. */
const METE_ = { en: [10, 45, 46], dedos: [-0.05, 0.05, 1], palma: [-0.3, -0.95, 0], polo: [36, 30, 14] };
/** El mundo de la nieve, bordado en un círculo de radio `R`: cielo, dos montes, tres pinos y el suelo. */
function nieve_(m, v, R) {
  const claro = (g, f, o) => { const p = g.attributes.position, n = p.count, q = new Float32Array(n * 3), K = new T.Color(); for (let i = 0; i < n; i++) { f(K, p.getX(i), p.getY(i)); q.set([K.r + 2, K.g + 2, K.b + 2], i * 3); } v.pon(g, q, o); }, K2 = new T.Color();
  { const N = 48, F = 10, pos = [], P_ = (i, j) => { const a = (i / N) * 2 * PI; pos.push(cos(a) * R * (j / F), sin(a) * R * (j / F), 0); }; for (let i = 0; i < N; i++) for (let j = 0; j < F; j++) { P_(i, j); P_(i, j + 1); P_(i + 1, j + 1); if (j) { P_(i, j); P_(i + 1, j + 1); P_(i + 1, j); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); claro(g, (K, _x, y) => K.set('#cfeaf7').lerp(K2.set('#4f8fc8'), tope(y / R * 0.75 + 0.3))); }
  // Lo de adelante, cortado por el mismo círculo.
  const corta = (alto, x0, x1) => { const f = new T.Shape(), n = 40, X = (t) => mezcla(x0, x1, t); let i0 = true; for (let i = 0; i <= n; i++) { const x = X(i / n), lim = Math.sqrt(max(0, R * R * 0.998 - x * x)), y = max(-lim, min(lim, alto(x))); f[i0 ? 'moveTo' : 'lineTo'](x, y); i0 = false; } for (let i = n; i >= 0; i--) { const x = X(i / n); f.lineTo(x, -Math.sqrt(max(0, R * R * 0.998 - x * x)) - 0.001); } return new T.ShapeGeometry(f); };
  const pico = (cx, h, a) => (x) => h - abs(x - cx) * a + 0.05 * sin(x * 13), q = R * 0.97;
  claro(corta((x) => max(pico(-0.55, 0.95, 1.15)(x), pico(0.75, 0.62, 1.05)(x), -0.3), -q, q), (K, x, y) => K.set('#6f9fc8').lerp(K2.set('#ffffff'), paso(-0.1, 0.55, y + 0.12 * sin(x * 9))), { z: 0.02 });
  claro(corta((x) => -0.42 + 0.14 * sin(x * 2.1 + 0.6), -q, q), (K, _x, y) => K.set('#ffffff').lerp(K2.set('#b9d9ee'), tope(-(y + 0.3) / 1.3)), { z: 0.05 });
  for (const [x, y, s] of [[-1.05, -0.62, 0.62], [-0.55, -0.72, 0.8], [1.05, -0.6, 0.72]]) for (let k = 0; k < 3; k++) { const f = new T.Shape([[-0.34 + k * 0.08, 0], [0.34 - k * 0.08, 0], [0, 0.5]].map(([a, b]) => new T.Vector2(a * s, b * s))); claro(new T.ShapeGeometry(f), (K, _x, yy) => K.set(yy > 0.2 * s ? '#ffffff' : '#2f6f6a'), { x, y: y + k * 0.3 * s, z: 0.07 + k * 0.012 }); }
  const a = semilla(12); for (let i = 0; i < 30; i++) { const t = a() * 2 * PI, k = Math.sqrt(a()) * 0.9 * R; v.esfera(0.022 + a() * 0.03, '#ffffff', { x: cos(t) * k, y: sin(t) * k, z: 0.12, n: 5, m: 4 }); } void m;
}

// D. La gata y su ovillo: una gata enorme de retazos, dormida alrededor de un ovillo de luz. Tres gatitos se le enredan.
/** Corta una forma en retazos: cada cara toma la tela de la semilla más cercana, y en cada unión va una puntada de hilo. */
function retazos_(m, g, donde, semillas, telas, { puntada = 1, listas = 0 } = {}) {
  const M4 = new T.Matrix4().compose(new T.Vector3(donde.x ?? 0, donde.y ?? 0, donde.z ?? 0), new T.Quaternion().setFromEuler(new T.Euler(donde.rx ?? 0, donde.ry ?? 0, donde.rz ?? 0)), new T.Vector3(donde.sx ?? 1, donde.sy ?? 1, donde.sz ?? 1));
  const q = g.clone().applyMatrix4(M4), ix = q.index.array, P0 = q.attributes.position, N0 = q.attributes.normal, nT = ix.length / 3, cual = new Int16Array(nT), pos = new Float32Array(nT * 9), nor = new Float32Array(nT * 9), col = new Float32Array(nT * 9), K = new T.Color(), C0 = new T.Vector3(), aristas = new Map();
  for (let i = 0; i < nT; i++) {
    C0.set(0, 0, 0); for (let k = 0; k < 3; k++) { const a = ix[i * 3 + k]; C0.x += P0.getX(a) / 3; C0.y += P0.getY(a) / 3; C0.z += P0.getZ(a) / 3; }
    let b = 0, d = 1e9; semillas.forEach(([x, y, z], j) => { const e = (C0.x - x) ** 2 + (C0.y - y) ** 2 + (C0.z - z) ** 2; if (e < d) { d = e; b = j; } }); cual[i] = b;
    K.set(telas[b % telas.length]); const li = listas && b % 3 === 1 && sin((C0.x + C0.y * 0.8) * listas) > 0.35 ? 0.8 : b % 3 === 2 && sin(C0.x * listas * 1.3) * sin((C0.y + C0.z) * listas * 1.3) > 0.62 ? 1.22 : 1;
    for (let k = 0; k < 3; k++) { const a = ix[i * 3 + k], c = ix[i * 3 + ((k + 1) % 3)], o = i * 9 + k * 3; pos.set([P0.getX(a), P0.getY(a), P0.getZ(a)], o); nor.set([N0.getX(a), N0.getY(a), N0.getZ(a)], o); col.set([K.r * li, K.g * li, K.b * li], o); const cl = a < c ? `${a},${c}` : `${c},${a}`; (aristas.get(cl) ?? aristas.set(cl, []).get(cl)).push(i); }
  }
  const s = new T.BufferGeometry(); for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) s.setAttribute(n, new T.BufferAttribute(a, 3)); m.pon(s, col);
  // Las puntadas: a cada paso, una basta que cruza de una tela a la otra.
  const puestas = [], A = new T.Vector3(), B = new T.Vector3(), N = new T.Vector3(), D = new T.Vector3();
  for (const [cl, l] of aristas) if (l.length === 2 && cual[l[0]] !== cual[l[1]]) {
    const [a, b] = cl.split(',').map(Number); A.fromBufferAttribute(P0, a); B.fromBufferAttribute(P0, b); const x = (A.x + B.x) / 2, y = (A.y + B.y) / 2, z = (A.z + B.z) / 2; if (puestas.some((e) => (e[0] - x) ** 2 + (e[1] - y) ** 2 + (e[2] - z) ** 2 < (0.42 * puntada) ** 2)) continue; puestas.push([x, y, z]);
    N.fromBufferAttribute(N0, a).normalize(); const [sa, sb] = [semillas[cual[l[0]]], semillas[cual[l[1]]]]; D.set(sb[0] - sa[0], sb[1] - sa[1], sb[2] - sa[2]); D.addScaledVector(N, -D.dot(N)).normalize(); const h = 0.2 * puntada, e = 0.035 * puntada;
    m.tubo([[x - D.x * h, y - D.y * h, z - D.z * h], [x + N.x * e, y + N.y * e, z + N.z * e], [x + D.x * h, y + D.y * h, z + D.z * h]], 0.034 * puntada, '#fbf1d8', { n: 4, tramos: 2 });
  }
}
const GATA_ = { x: -1.1, z: -1.5, S: 0.092 }, SILLA_ = { x: 5.05, z: 4.7, alto: 0.98 }, TELAG_ = ['#e2874a', '#fbe8c6', '#8d4a70', '#e6b041', '#fff3dc', '#cb672f', '#a8658f', '#f3c966'] /* crema, naranja, ciruela y mostaza: lo único verde es el ovillo */;
const gata = {
  vista: [-0.4, 6.6], faroles: [[-7.7, 5.7], [7.8, 5.5]], arbol: [-7.7, 2.2], estorba: [[-0.9, -1.5, 6.0], [-1.5, 2.6, 4.0], [4.3, 4.5, 1.8], [5.2, 1.6, 1.6], [7.3, 3.0, 1.5]],
  /** Se sienta, y uno se le sube al hombro. */
  gesto(w) {
    const a = anda_(w, [[0.2, 2.2, [0, 8.7], [SILLA_.x, SILLA_.z + 0.95]]]), se = paso(2.7, 3.4, w), sube = tope((w - 4.0) / 2.2), arriba = paso(6.1, 6.6, w), ry = -0.42;
    return { x: a.x + se * sin(ry) * -0.62, z: a.z - se * 0.72, ry: w < 2.1 ? gira_(0.55, a.ry ?? 0.55, paso(0.1, 0.5, w)) : gira_(a.ry ?? 0, ry, paso(2.05, 2.7, w)), sienta: se, sube, y: undefined, pose: { anda: a.anda, zanco: a.zanco, monta: 0.96 * se, manos: se ? [{ capas: [[TOMA.reposa, se]] }, { capas: [[TOMA.reposa, se * (1 - arriba)], [CARICIA_, arriba]] }] : undefined, gira: (0.5 * sube * (1 - arriba) + 0.36 * arriba) * (0.9 + 0.1 * sin(w * 1.4)), ladea: 0.22 * arriba, baja: 0.5 * paso(3.8, 4.2, w) * (1 - paso(4.6, 5.6, w)), duerme: 0.9 * arriba * (0.5 + 0.5 * sin(w * 1.1 - 1)) ** 6 } };
  },
  haz(c) {
    const { m, v, az } = c, { S } = GATA_, x0 = GATA_.x, z0 = GATA_.z, y0 = c.y(x0, z0 + 2.4) - 0.12, CR = '#fbeed6';
    // El cuerpo, en ovillo; respira despacio. Las medidas son las del gato que duerme en el pueblo, en grande y con más cortes.
    const cu = new Modelo(), b = (g, d, o) => retazos_(cu, g, d, SEM, TELAG_, { puntada: 1.25, listas: 7, ...o }), a7 = semilla(41), SEM = Array.from({ length: 34 }, () => [(a7() * 96 - 50) * S, (a7() * 44) * S, (a7() * 64 - 34) * S]);
    b(new T.SphereGeometry(1, 46, 28), { x: 0, y: 17 * S, z: -7 * S, sx: 32 * S, sy: 25 * S, sz: 25 * S }); b(new T.SphereGeometry(1, 36, 24), { x: -21 * S, y: 18 * S, z: -7 * S, sx: 21 * S, sy: 25 * S, sz: 23 * S });
    const tubo = (pts, r) => { const k = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p.map((q) => q * S)))), 44, 1, 14), p = k.attributes.position, n = k.attributes.normal, u = k.attributes.uv; for (let i = 0; i < p.count; i++) { const R = r(u.getX(i)) * S - 1; p.setXYZ(i, p.getX(i) + n.getX(i) * R, p.getY(i) + n.getY(i) * R, p.getZ(i) + n.getZ(i) * R); } return k; };
    b(tubo([[-31, 10, -14], [-43, 8, 2], [-39, 7, 20], [-24, 6.4, 31], [-8, 6, 33]], (t) => mezcla(6.6, 5.4, t)), {}); cu.pon(new T.SphereGeometry(1, 20, 14), CR, { x: -7 * S, y: 6 * S, z: 33 * S, sx: 7.4 * S, sy: 5.8 * S, sz: 5.8 * S });
    for (const [x, z] of [[8, 21], [26, 19]]) { b(tubo([[x + 4, 9, z - 15], [x + 1, 7, z - 7], [x, 5.6, z - 1]], () => 6.2), {}); cu.pon(new T.SphereGeometry(1, 20, 14), CR, { x: x * S, y: 4.8 * S, z: (z + 1.5) * S, sx: 7.4 * S, sy: 5 * S, sz: 8.6 * S }); for (const k of [-1, 1]) cu.tubo([[(x + k * 2.3) * S, 6.6 * S, (z + 9.4) * S], [(x + k * 2.3) * S, 3.0 * S, (z + 10) * S]], 0.5 * S, '#b98a66', { n: 5, tramos: 3 }); }
    const cuerpo = c.extra(new T.Mesh(cu.geometria(), c.obra)); cuerpo.position.set(x0, y0, z0); cuerpo.castShadow = cuerpo.receiveShadow = true;
    // La cabeza, sobre las patitas: la misma cara del gato, con los ojos cerrados.
    const ca = new Modelo(), CX = 0, CY = 18, SC = Array.from({ length: 16 }, () => { const p = a7() * 6.28, q = a7() * 2 - 1, r = Math.sqrt(1 - q * q); return [cos(p) * r * 24 * S, (CY + q * 20) * S, sin(p) * r * 22 * S]; }), cara = (x, y) => 4 + 22 * Math.sqrt(max(0.02, 1 - (x / 26) ** 2 - ((y - CY) / 21.5) ** 2));
    retazos_(ca, new T.SphereGeometry(1, 46, 30), { y: CY * S, z: 4 * S, sx: 26 * S, sy: 21.5 * S, sz: 22 * S }, SC, TELAG_, { puntada: 1.05, listas: 8 });
    for (const l of [-1, 1]) {
      const og = new T.ConeGeometry(10.5 * S, 21 * S, 20, 6); retazos_(ca, og, { x: 16 * l * S, y: (CY + 21) * S, z: 1 * S, rz: -0.36 * l, rx: -0.05, sz: 0.5 }, [[14 * l * S, 60 * S, 0], [22 * l * S, 30 * S, 0], [9 * l * S, 40 * S, 0]], l > 0 ? ['#8d4a70', '#f3c966', '#fbe8c6'] : ['#e2874a', '#fff3dc', '#a8658f'], { puntada: 0.8 }); ca.pon(new T.ConeGeometry(6.4 * S, 14 * S, 14), '#f4a68c', { x: 15.4 * l * S, y: (CY + 20) * S, z: 4.4 * S, rz: -0.36 * l, rx: -0.05, sz: 0.36 });
      ca.pon(new T.SphereGeometry(1, 20, 14), CR, { x: 5.2 * l * S, y: (CY - 7.6) * S, z: 23.4 * S, sx: 7.6 * S, sy: 5.8 * S, sz: 5.4 * S }).pon(new T.SphereGeometry(1, 16, 10), '#f4a68c', { x: 18 * l * S, y: (CY - 6.6) * S, z: (cara(18, CY - 6.6) - 0.6) * S, sx: 4 * S, sy: 2.6 * S, sz: 1.2 * S, ry: 0.8 * l });
      ca.tubo([-1, -0.5, 0, 0.5, 1].map((u) => { const x = (10.8 + 5.4 * u) * l, y = CY + 1.4 - 3.6 * (1 - u * u); return [x * S, y * S, (cara(x, y) + 0.5) * S]; }), 0.95 * S, '#2a2433', { n: 7, tramos: 14 });
      for (const k of [0, 1]) ca.tubo([[10.4 * l * S, (CY - 7.4 - k * 2.6) * S, 26.6 * S], [20 * l * S, (CY - 6.4 - k * 4.4) * S, 27.6 * S], [31 * l * S, (CY - 3.6 - k * 7.6) * S, 24 * S]], 0.4 * S, '#fffaf0', { n: 5, tramos: 8 });
      ca.tubo([[0, (CY - 6.4) * S, 29.4 * S], [2.4 * l * S, (CY - 9.3) * S, 29.4 * S], [5.6 * l * S, (CY - 9.3) * S, 28.8 * S]], 0.6 * S, '#5a3d3a', { n: 5, tramos: 6 });
    }
    ca.pon(new T.SphereGeometry(1, 14, 10), '#e8776e', { y: (CY - 4.2) * S, z: 29 * S, sx: 3 * S, sy: 2.1 * S, sz: 1.8 * S });
    const cabeza = c.extra(new T.Mesh(ca.geometria(), c.obra)); cabeza.castShadow = cabeza.receiveShadow = true; cabeza.rotation.order = 'YXZ';
    c.vive((t) => { const a = sin(t * 1.15); cuerpo.scale.set(1 + 0.004 * a, 1 + 0.022 * a, 1 + 0.004 * a); cabeza.position.set(x0 + 18 * S, y0 + (3.6 + 0.35 * a) * S, z0 + 17 * S); cabeza.scale.setScalar(0.9); cabeza.rotation.set(0.1, 0.12, -0.17 + 0.012 * a); });
    // El ovillo de luz, en medio de la rosca: vueltas de hilo en tres direcciones y una punta suelta.
    const ox = x0 - 14.5 * S, oz = z0 + 21 * S, or = 1.12, oy = y0 + or + 0.1; { const g = new T.SphereGeometry(or, 26, 18); v.pon(g, deUn(g, [2.07, 2.8, 2.34]), { x: ox, y: oy, z: oz }); }
    for (const [rx, ry, n] of [[0.3, 0.2, 6], [1.35, 0.9, 6], [0.9, -0.8, 6]]) for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 0.27, r = Math.sqrt(max(0.01, or * or - d * d)) + 0.02, e = new T.Euler(rx, ry, 0), p = new T.Vector3(0, 0, d).applyEuler(e), g = new T.TorusGeometry(r, 0.05, 4, 32); v.pon(g, deUn(g, i % 2 ? VERDE_ : [2.3, 2.98, 2.62]), { x: ox + p.x, y: oy + p.y, z: oz + p.z, rx, ry }); }
    c.hal(ox, oy, oz + 0.8, 3.4); c.lamp(ox, oy + 0.6, oz + 1.7, 8); c.lamp(x0 + 2.4, y0 + 3.2, z0 + 4.6, 6.5);
    // Los tres gatitos: uno tira del hilo, otro se enreda patas arriba, y el tercero trepa a «Tú».
    const yG = (x, z) => c.y(x, z), G1 = [-4.1, 4.9], G2 = [0.2, 4.6]; hiloDe(v, [[ox - 0.6, oy - 0.5, oz + 0.9], [ox - 0.9, yG(ox - 0.9, 3.0) + 0.1, 3.0], [-3.2, yG(-3.2, 4.0) + 0.09, 3.9], [G1[0] + 0.34, yG(...G1) + 0.34, G1[1] + 0.42], [G1[0] + 0.1, yG(...G1) + 0.62, G1[1] + 0.52]], 0.045, 40);
    hiloDe(v, [[ox + 0.7, oy - 0.7, oz + 0.8], [-1.0, yG(-1, 3.4) + 0.1, 3.5], [-0.5, yG(-0.5, 5.2) + 0.09, 5.2], [0.5, yG(0.5, 5.4) + 0.12, 5.35], [0.75, yG(0.7, 4.6) + 0.5, 4.75], [0.2, yG(...G2) + 0.74, 4.5], [-0.3, yG(...G2) + 0.42, 4.7], [0.1, yG(0.1, 5.3) + 0.1, 5.25], [1.5, yG(1.5, 5.3) + 0.09, 5.3], [2.4, yG(2.4, 4.6) + 0.09, 4.7]], 0.045, 90);
    const gris = { '#ec8f3f': '#8b96a5', '#bf5f28': '#5f6b7c' }, blanco = { '#ec8f3f': '#f3ece0', '#bf5f28': '#d9a45a' }, k1 = animalDe('gato', { alto: 1.55, fase: 1, pelo: gris }), k2 = animalDe('gato', { alto: 1.45, fase: 4, pelo: blanco }), k3 = animalDe('gatoAnda', { alto: 1.12, fase: 2 }), k4 = animalDe('gato', { alto: 0.98, fase: 2 });
    for (const k of [k1, k2, k3, k4]) { c.G.add(k.obj); k.obj.rotation.order = 'YXZ'; } for (const k of [k3, k4]) k.obj.traverse((o) => { o.castShadow = false; }); k1.obj.position.set(G1[0], yG(...G1), G1[1]); k1.obj.rotation.y = 0.7;
    const s = conTu(c, gata.gesto), H = new T.Vector3();
    c.vive((t) => {
      k1.anima(t); k2.anima(t); k2.obj.position.set(G2[0], yG(...G2) + 0.44, G2[1] - 0.35); k2.obj.rotation.set(-1.32 + 0.06 * sin(t * 2.3), 0.35, 0.16 * sin(t * 1.7));
      // El que trepa: espera junto a la silla, sube por el costado y se acomoda en el hombro.
      const q = gata.gesto(t), u = q.sube, o = s.obj; if (q.sienta > 0) { const yS = c.y(SILLA_.x, SILLA_.z) + SILLA_.alto - 0.44, y1 = suela_(c, o.position.x, o.position.z); o.position.y = mezcla(y1, yS, q.sienta) + 0.22 * sin(PI * q.sienta); } o.updateMatrixWorld();
      const en = (x, y, z) => H.set(x / 100 * 100, y, z).applyMatrix4(o.matrix), ry = o.rotation.y; en(35, 46.5, 3); const [hx, hy, hz] = H.toArray(); en(30, 0, 22); const px = H.x + 0.55, pz = H.z + 0.5, gy = c.y(px, pz); en(29, 30, 16); const [mx, my, mz] = H.toArray();
      const llega_ = u >= 0.999; k3.obj.visible = !llega_; k4.obj.visible = llega_;
      if (!llega_) { const e = paso(0, 1, u), a1 = tope(e / 0.45), a2 = tope((e - 0.45) / 0.55), ini = tope((t - 1) / 2.4), sx = mezcla(px + 1.9, px, paso(0, 1, ini)), sz = mezcla(pz + 1.1, pz, paso(0, 1, ini)); k3.obj.position.set(a2 ? mezcla(mx, hx, a2) : mezcla(sx, mx, a1), a2 ? mezcla(my, hy, a2) : mezcla(c.y(sx, sz), my, a1), a2 ? mezcla(mz, hz, a2) : mezcla(sz, mz, a1)); k3.obj.rotation.set(-1.15 * paso(0, 0.25, u) * (1 - paso(0.72, 1, u)), mezcla(-2.2, ry - PI * 0.75, u) , 0); k3.anima(t, { anda: u > 0 || ini < 1 ? 1 : 0, zanco: t * 1.5 }); }
      else { k4.obj.position.set(hx, hy, hz); k4.obj.rotation.set(0, ry - 0.12, 0); k4.anima(t); }
    });
    // La silla: un carrete de hilo; y un dedal con flores.
    carrete_(m, v, SILLA_.x, c.y(SILLA_.x, SILLA_.z) - 0.4, SILLA_.z, 0.92); m.torno([[0, 0], [0.62, 0], [0.62, 0.1], [0.55, 0.16], [0.5, 1.0], [0.42, 1.0], [0.44, 0.8], [0, 0.78]], ['#aab6bf', '#f2f6f8'], { x: 7.3, y: c.y(7.3, 3.0) - 0.04, z: 3.0, n: 24 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.08 + 0.035 * i; m.esfera(0.13, ['#ff9ec4', '#ffce5a', '#fff4de'][i % 3], { x: 7.3 + cos(a) * r, y: c.y(7.3, 3.0) + 1.05 + (i % 3) * 0.12, z: 3.0 + sin(a) * r, n: 9 }).cil(0.02, 0.02, 0.4, '#4f9a5f', { x: 7.3 + cos(a) * r, y: c.y(7.3, 3.0) + 0.85, z: 3.0 + sin(a) * r, n: 4 }); } void az;
  },
};
/** El brazo donde se acomoda el gatito, junto al hombro. */
const CARICIA_ = { en: [39, 41, 17], dedos: [0.45, 0.2, 0.85], palma: [0, 1, 0], polo: [42, 20, 0] };

// E. El puente de cierre: los dientes son los peldaños y el tirador va de barandal. Se cierra al paso de «Tú».
const CIERRE_ = { a: -4.9, b: 4.9, z: 8.6, ancho: 1.28, antes: 1.62 };
const alto_ = (x) => 0.3 + 0.62 * cos((tope(x / CIERRE_.b, -1, 1) * PI) / 2);
const cierre = {
  cruza: true, faroles: [[-7.7, 5.4], [7.7, 5.4]], arbol: [-7.6, 2.6], vista: [0, 6], estorba: [[0, -2, 6.2], [0, 4, 6.2], [0, 9, 6.4], [0, 14, 5.6]],
  senda: () => CIERRE_.z, suelo: (x, z, y) => mezcla(y, -1.45, paso(1.1, 0.66, hypot(x / (6.0 - 0.5 * paso(4, 14, z)), max(0, z - 6) / 11) + (ruido(x * 0.6 + 4, z * 0.5) - 0.5) * 0.12)),
  sinCama: (x) => abs(x) < 5.1, sinBrasa: (x) => abs(x) < 5.1, piso: (x, y) => (abs(x) < 5.2 ? max(alto_(x), abs(x) > 4.7 ? y : -9) : y),
  /** Camina con el tirador en las manos, y el puente se cierra a su paso. En la app no lleva reloj: depende solo de por dónde va «Tú». */
  gesto(w) {
    const X0_ = -7.4, x = w < 5.2 ? mezcla(X0_, 0, arranca(tope((w - 0.2) / 5.0), 0.12, 0.16)) : mezcla(0, 7.4, arranca(tope((w - 8.4) / 5.0), 0.12, 0.16)), va = (w > 0.2 && w < 5.2) || (w > 8.4 && w < 13.4), e = va ? min(1, min(w < 8 ? w - 0.2 : w - 8.4, w < 8 ? 5.2 - w : 13.4 - w) / 0.4) : 0, coge = paso(CIERRE_.a - 1.9, CIERRE_.a - 1.0, x) * (1 - paso(CIERRE_.b - 1.75, CIERRE_.b - 1.1, x)), mira = paso(5.2, 5.9, w) * (1 - paso(7.7, 8.4, w));
    return { x, z: CIERRE_.z, y: undefined, ry: mezcla(PI / 2, 1.18, mira * 0.4), coge, pose: { anda: e, zanco: (x - X0_) / 1.815, manos: coge ? [{ capas: [[TOMA.agarra, coge]] }, { capas: [[TOMA.agarra, coge]] }] : undefined, gira: -0.95 * mira - 0.12, baja: 0.1 } };
  },
  haz(c) {
    const { m, v, h, az } = c, B = CIERRE_, PI_ = 0.29, n = Math.round((B.b - B.a + 0.4) / PI_), M4 = new T.Matrix4(), R4 = new T.Matrix4();
    // Los dientes de cada lado, y las dos cintas de tela verde.
    const diente = new Modelo(); diente.bloque(0.27, 0.17, 1.5, '#ffffff', { z: 0.06, r: 0.05 }).bloque(0.46, 0.17, 0.4, '#ffffff', { z: -0.42, r: 0.08 }).bloque(0.4, 0.27, 0.34, '#e9e2d0', { z: 0.72, r: 0.07 }); const gd = diente.geometria(), LADO = [-1, 1].map(() => { const o = new T.InstancedMesh(gd, c.obra, n / 2 + 1 | 0); o.receiveShadow = true; o.frustumCulled = false; const k = new T.Color(); for (let i = 0; i < o.count; i++) o.setColorAt(i, k.set(i % 2 ? '#e9b95a' : '#f6d384')); c.extra(o); return o; });
    const NC = 60, cinta = [-1, 1].map(() => { const g = new T.BufferGeometry(), p = new Float32Array((NC + 1) * 4 * 3), q = new Float32Array((NC + 1) * 4 * 3), ix = [], K = new T.Color(); for (let i = 0; i <= NC; i++) for (let j = 0; j < 4; j++) { K.set(j === 3 ? '#e9b95a' : j === 2 ? '#1d6b4a' : '#2f9468'); q.set([K.r, K.g, K.b], (i * 4 + j) * 3); if (i < NC && j < 3) { const a = i * 4 + j; ix.push(a, a + 1, a + 4, a + 4, a + 1, a + 5, a, a + 4, a + 1, a + 4, a + 5, a + 1); } } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(q, 3)); g.setIndex(ix); const o = new T.Mesh(g, c.obra); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; c.extra(o); return o; });
    const abre = (x, xs) => { const d = x - xs - 0.35; return d <= 0 ? 0 : 1.5 * (1 - Math.exp(-d * 0.62)) * (0.82 + 0.18 * cos(d * 0.8)); }, cae = (x, xs) => 0.16 * paso(0.2, 2.4, x - xs) * (1 - paso(B.b - 1.4, B.b, x));
    // El carro: dos planchas doradas y su lengüeta, que sube hasta las manos.
    const car = new Modelo(), CL = '#c98f34'; { const f = new T.Shape(); f.moveTo(-0.62, -0.66).quadraticCurveTo(-0.92, -0.62, -0.92, -0.3).lineTo(-0.92, 0.3).quadraticCurveTo(-0.92, 0.62, -0.62, 0.66).bezierCurveTo(0.0, 0.7, 0.3, 1.22, 0.78, 1.26).quadraticCurveTo(1.12, 1.24, 1.08, 0.86).bezierCurveTo(1.04, 0.5, 0.78, 0.36, 0.76, 0).bezierCurveTo(0.78, -0.36, 1.04, -0.5, 1.08, -0.86).quadraticCurveTo(1.12, -1.24, 0.78, -1.26).bezierCurveTo(0.3, -1.22, 0.0, -0.7, -0.62, -0.66); for (const y of [-0.22, 0.15]) car.placa(f, 0.1, y > 0 ? ['#b87a22', '#f0c25e'] : '#a56a1c', { y, rx: -PI / 2, bisel: 0.045 }); const g2 = new T.Shape(); g2.moveTo(-0.5, -0.4).lineTo(-0.5, 0.4).bezierCurveTo(0.0, 0.42, 0.3, 0.74, 0.7, 0.86).quadraticCurveTo(0.5, 0, 0.7, -0.86).bezierCurveTo(0.3, -0.74, 0.0, -0.42, -0.5, -0.4); car.placa(g2, 0.05, '#2f9468', { y: 0.27, rx: -PI / 2, bisel: 0.02 }); car.bloque(0.5, 0.4, 0.34, CL, { x: 0.72, y: 0, r: 0.05 }).tubo([[-0.12, 0.2, 0], [0.0, 0.52, 0], [0.42, 0.56, 0], [0.56, 0.2, 0]], 0.09, '#ffdc8a', { n: 8, tramos: 12 }); }
    const y1 = 0.62, mano = [-0.6, 1.06], pie = [0.2, 0.42]; { const dx = mano[0] - pie[0], dy = mano[1] + 0.14 - pie[1], l = hypot(dx, dy), rz = Math.atan2(-dx, dy); car.en({ x: pie[0], y: pie[1], rz }, () => { for (const s of [-1, 1]) car.tubo([[0, 0, s * 0.09], [0, l * 0.35, s * 0.2], [0, l * 0.72, s * 0.44], [0, l - 0.1, s * 0.52], [0, l, s * 0.42]], 0.075, ORO_, { n: 8, tramos: 14 }); car.cil(0.075, 0.075, 0.92, '#ffdc8a', { y: l, rx: PI / 2, n: 10 }).cil(0.1, 0.1, 0.5, MADC, { y: l, rx: PI / 2, n: 10 }).pon(new T.TorusGeometry(0.13, 0.06, 6, 16), ORO_, { ry: PI / 2 }); }); } void y1;
    const carro = c.extra(new T.Mesh(car.geometria(), c.obra)); carro.castShadow = true; carro.frustumCulled = false;
    const luzC = new Modelo(); hiloDe(luzC, Array.from({ length: 15 }, (_, i) => { const x = mezcla(B.a, B.b, i / 14); return [x, alto_(x) - 0.2, B.z + 1.62]; }), 0.05, 50); hiloDe(luzC, Array.from({ length: 15 }, (_, i) => { const x = mezcla(B.a, B.b, i / 14); return [x, alto_(x) - 0.2, B.z - 1.62]; }), 0.05, 50); void luzC;
    c.vive((t) => {
      const q = cierre.gesto(t), xs = tope(q.x + B.antes, B.a + 0.2, B.b - 0.1);
      LADO.forEach((o, k) => { const s = k ? 1 : -1; for (let i = 0; i < o.count; i++) { const x = B.a - 0.1 + (i * 2 + k) * PI_, d = abre(x, xs), dz = s * (d + 0.5), g = (abre(x + 0.1, xs) - abre(x - 0.1, xs)) / 0.2; M4.makeTranslation(x, alto_(x) - 0.085 - cae(x, xs), B.z + dz).multiply(R4.makeRotationFromEuler(new T.Euler(0, -Math.atan(s * g) + (s < 0 ? PI : 0), -Math.atan((alto_(x + 0.1) - alto_(x - 0.1)) / 0.2) * (s < 0 ? -1 : 1), 'YXZ'))); o.setMatrixAt(i, M4); } o.instanceMatrix.needsUpdate = true; });
      cinta.forEach((o, k) => { const s = k ? 1 : -1, p = o.geometry.attributes.position; for (let i = 0; i <= NC; i++) { const x = mezcla(B.a - 0.55, B.b + 0.55, i / NC), d = abre(x, xs), y = alto_(x) - 0.13 - cae(x, xs); [[0.2, -0.02], [1.36, 0.0], [1.66, -0.02], [1.8, -0.06]].forEach(([a, b], j) => p.setXYZ(i * 4 + j, x, y + b, B.z + s * (d + a))); } p.needsUpdate = true; o.geometry.computeVertexNormals(); });
      const yb = alto_(xs), pend = Math.atan((alto_(xs + 0.4) - alto_(xs - 0.8)) / 1.2); carro.position.set(xs, yb + 0.02, B.z); carro.rotation.z = pend * 0.9;
    });
    // Los topes de cada orilla: un botón grande donde empieza y otro donde acaba, y el hilo que los amarra.
    for (const [x, t] of [[-5.65, ['#54439c', '#a99be0']], [5.65, ['#c98f34', '#ffe09a']]]) for (const s of [-1, 1]) { const y = c.y(x, B.z + s * 1.75); m.cil(0.2, 0.16, 1.5, HIERRO_, { x, y: y + 0.6, z: B.z + s * 1.75, n: 10 }).esfera(0.2, ORO_, { x, y: y + 1.42, z: B.z + s * 1.75, n: 12 }); botonDe(m, x, y + 0.95, B.z + s * 1.75 + (s > 0 ? 0.2 : 0.2), 0.34, t, { rx: PI / 2 }); }
    for (const x of [-5.65, 5.65]) { v.esfera(0.12, '#fff3d0', { x, y: c.y(x, B.z + 1.75) + 1.7, z: B.z + 1.75, n: 10 }); c.hal(x, c.y(x, B.z + 1.75) + 1.7, B.z + 1.85, 1.3); c.lamp(x * 0.8, 2.0, B.z + 2.6, 5.5); } c.lamp(0, 2.6, B.z + 2.4, 6);
    for (const [x, z, s] of [[-6.2, 2.2, 1.1], [6.3, 1.4, 1.0], [-4.6, -5.2, 1.1], [4.4, -5.6, 1.0], [-5.4, 13.6, 0.8]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, s, az);
    for (const [x, z, r] of [[-2.7, 3.4, 0.62], [-1.5, 4.6, 0.48], [2.9, 2.6, 0.66], [1.8, 0.6, 0.5]]) { m.cil(r, r * 0.96, 0.05, ['#2f7a4a', '#7cc98a'], { x, y: -0.27, z, n: 18 }); loto_(m, x + 0.1, -0.2, z, r * 0.62); }
    { const q = animalDe('rana', { alto: 0.85, fase: 1 }); q.obj.position.set(-2.6, -0.24, 3.5); q.obj.rotation.y = 0.5; q.obj.traverse((o) => { o.castShadow = false; }); c.G.add(q.obj); c.vive((t) => q.anima(t)); } c.oso('osezna', 8.3, 12.6, { alto: 1.95, ry: -1.0, guarda: true, t: 1.4, pose: { saluda: 1, brazo: 0 } });
    conTu(c, cierre.gesto);
  },
};
const loto_ = (m, x, y, z, s) => { for (const [n, a, l] of [[8, 1.05, 0.6], [6, 0.6, 0.55]]) for (let i = 0; i < n; i++) m.en({ x, y, z, ry: (i / n) * 2 * PI + n, s }, () => m.en({ rx: a }, () => m.pon(new T.SphereGeometry(1, 6, 4), ['#ffe4f0', '#ff8fbe'], { y: l * 0.56, sx: 0.2, sy: l * 0.56, sz: 0.07 }))); };

// F. El jardín de dos estaciones: una costura parte el prado; de un lado nieva y del otro hay flores. El árbol de la raya es mitad de cada uno.
const raya_ = (z) => 0.42 * sin(z * 0.42 + 0.4) * paso(1.0, 5.0, abs(z - 5.6));
const jardin = {
  vista: [0, 5.6], faroles: [[-7.7, 5.7], [7.7, 5.7]], arbol: [-7.4, 2.4], menos: { arbol: 0, pino: 0, junco: 0.5 },
  estorba: [[-5.2, -4, 4.8], [-5.0, 3.2, 4.6], [-5.0, 12, 4.7], [-5.0, 20, 5], [-5.0, 28, 5], [0, -1.6, 3.4], [0, 5.4, 1.5], [5.6, -1.4, 1.8], [5.0, 3.6, 1.2]],
  suelo: (x, z, y) => y + 0.12 * paso(0.1, 0.9, raya_(z) - x) * paso(-5.6, -4.4, z) * paso(1.5, 2.6, abs(z - 8.7)),
  tinte: (c, x, z, y, { g, n }) => { const d = raya_(z) - x, borde = paso(6.6, 9, -x) * 0; if (d > 0 && y > 0.02) c.lerp(CB.set(g > 0.52 ? '#ffffff' : n > 0.5 ? '#e4f0fa' : '#f1f8fe'), (0.97 - borde) * paso(0, 0.12, d) * paso(9.0, 6.6, -x + (n - 0.5) * 5 + (g - 0.5) * 1.4) * (abs(z - 8.7) < 1.5 ? 0.62 : 1)); else if (d <= 0 && y > 0.1 && abs(z - 8.7) > 1.3) c.lerp(CB.set(n > 0.5 ? '#8fce5f' : '#a7da70'), 0.6 * paso(0, 0.2, -d) * paso(8.9, 7.4, x)); },
  /** Un pie en cada lado: atrapa un copo con una mano y un pétalo con la otra. */
  gesto(w) {
    const a = anda_(w, [[0.2, 1.7, [0, 8.7], [0.02, 5.5]]]), ab = paso(1.9, 2.5, w), co = paso(3.0, 3.4, w) * (1 - paso(4.4, 4.8, w)), pe = paso(4.5, 4.9, w) * (1 - paso(6.2, 6.7, w)), go = paso(6.6, 7.0, w) * (1 - paso(9.2, 9.6, w)), cae = (t0) => 0.09 * Math.exp(-max(0, w - t0) * 3) * sin(max(0, w - t0) * 14);
    return { x: a.x, z: a.z, ry: w < 1.7 ? gira_(0.55, a.ry ?? 0.55, paso(0.1, 0.5, w)) : gira_(PI, 0, paso(1.65, 2.3, w)), pose: { anda: a.anda, zanco: a.zanco, manos: ab ? [{ capas: [[PALMA_, ab * (1 + cae(3.9))]] }, { capas: [[PALMA_, ab * (1 + cae(5.4))]] }] : undefined, gira: -0.62 * co + 0.62 * pe, baja: 0.3 * (co + pe), cielo: 0.35 * paso(2.3, 2.8, w) * (1 - paso(3.0, 3.4, w)), brinca: 0, mece: 0.6 * go * sin(w * 5) } };
  },
  haz(c) {
    const { m, v, h, az } = c;
    // La costura: el hilo y sus puntadas, por el suelo, del agua hasta delante.
    { const p = Array.from({ length: 27 }, (_, i) => { const z = mezcla(-5.4, 15.5, i / 26); return [raya_(z), c.y(raya_(z) + 0.02, z) + 0.07 + (abs(z - 8.7) < 1.1 ? 0.16 * paso(1.2, 0.8, abs(z - 8.7)) : 0), z]; }), q = new T.CatmullRomCurve3(p.map((e) => new T.Vector3(...e))); hiloDe(v, p, 0.065, 110); for (let i = 0; i < 26; i++) { const e = q.getPointAt((i + 0.5) / 26); if (abs(e.z - 8.7) > 1.3) m.cil(0.05, 0.05, 0.62, '#fbf1d8', { x: e.x, y: e.y + 0.03, z: e.z, rz: PI / 2, ry: 0.4, n: 5 }); } }
    // El árbol de la raya: el tronco se parte por la costura; a la izquierda, ramas con nieve; a la derecha, en flor.
    const X = raya_(-1.6), Z = -1.6, y0 = c.y(X, Z) - 0.1; m.tubo([[X, y0, Z], [X - 0.06, y0 + 1.4, Z], [X + 0.04, y0 + 2.9, Z]], (t) => 0.58 - 0.24 * t, ['#6a4a36', '#a5795a'], { n: 14, tramos: 12 }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.2; m.tubo([[X, y0 + 0.5, Z], [X + cos(a) * 0.6, y0 + 0.16, Z + sin(a) * 0.55], [X + cos(a) * 1.05, y0 - 0.12, Z + sin(a) * 0.95]], (t) => 0.22 - 0.13 * t, '#7a573f', { n: 7, tramos: 6 }); }
    const rama = (p, r) => m.tubo(p.map(([a, b, d]) => [X + a, y0 + b, Z + d]), (t) => r * (1 - 0.68 * t), ['#6a4a36', '#96705a'], { n: 8, tramos: 10 });
    const IZ = [[[0, 2.5, 0], [-0.9, 3.3, 0.2], [-1.9, 3.7, 0.4], [-2.9, 4.3, 0.5]], [[0, 2.8, 0], [-0.6, 3.9, 0], [-1.2, 4.9, 0.1], [-1.5, 6.0, 0]], [[-1.0, 3.35, 0.2], [-1.6, 3.2, 0.8], [-2.4, 3.3, 1.2]], [[-0.8, 4.3, 0], [-1.7, 4.9, -0.2], [-2.4, 5.4, -0.3]], [[0, 3.0, 0], [-0.15, 4.4, 0.1], [-0.3, 5.6, 0.1], [-0.4, 6.7, 0]], [[-1.9, 3.7, 0.4], [-2.3, 4.5, 0.6], [-2.5, 5.0, 0.8]], [[-0.3, 4.8, 0.1], [-0.8, 5.6, 0.5], [-1.0, 6.1, 0.7]]]; IZ.forEach((p, i) => rama(p, i < 2 || i === 4 ? 0.26 : 0.14));
    for (const [a, b, d, r, k] of [[-2.7, 4.3, 0.5, 0.86, 1], [-1.6, 3.9, 0.5, 0.74, 2], [-2.4, 3.5, 1.2, 0.6, 4], [-1.4, 5.1, 0.2, 0.98, 3], [-2.35, 5.4, -0.3, 0.78, 4], [-0.86, 6.1, 0, 0.88, 0], [-1.65, 6.15, -0.1, 0.74, 1], [-0.84, 4.7, 0.8, 0.8, 2], [-1.0, 6.75, 0, 0.6, 3]]) { follaje(m, X + min(a, -r * 0.98), y0 + b, Z + d, r, ['#a9c3dc', '#ffffff'], k); }
    for (let i = 0; i < 12; i++) { const [a, b, d] = [[-2.6, 4.0, 0.5], [-1.6, 3.5, 0.5], [-2.1, 3.2, 1.1], [-2.1, 5.0, -0.2], [-0.9, 4.6, 0.1], [-1.3, 5.2, 0.1]][i % 6]; m.cil(0.05, 0.004, 0.34 + (i % 3) * 0.13, '#eaf7ff', { x: X + a + (i > 5 ? 0.24 : 0), y: y0 + b - 0.16, z: Z + d + 0.05, n: 5 }); m.cil(0.004, 0.05, 0.001, '#eaf7ff', { x: X + a, y: y0 + b, z: Z + d, n: 5 }); }
    rama([[0, 2.6, 0], [0.9, 3.4, 0.2], [2.0, 4.0, 0.3]], 0.26); rama([[0, 2.9, 0], [0.7, 4.1, 0], [1.2, 5.2, 0]], 0.24); for (const [a, b, d, r, k] of [[2.3, 4.1, 0.4, 1.05, 1], [1.2, 4.0, 0.9, 0.95, 2], [1.2, 5.2, 0.1, 1.15, 3], [2.3, 5.0, -0.4, 0.95, 4], [0.86, 6.0, 0, 0.92, 0], [1.7, 6.0, -0.2, 0.8, 1], [0.9, 4.9, 0.9, 0.86, 2], [3.0, 4.6, 0, 0.7, 3]]) follaje(h, X + max(a, r * 0.98), y0 + b, Z + d, r, k % 2 ? ['#d85f94', '#ffd3e4'] : ['#e87fa8', '#fff0f6'], k); for (let i = 0; i < 26; i++) { const a = i * 2.4, b = (i / 26) * 2 - 1, r = Math.sqrt(1 - b * b), q = [1.75 + cos(a) * r * 1.55, 5.0 + b * 1.6, sin(abs(a % PI)) * r * 1.35 + 0.35]; if (q[0] > 0.25) m.esfera(0.12, i % 3 ? '#fff6fa' : '#ffd05e', { x: X + q[0], y: y0 + q[1], z: Z + q[2], n: 7 }); }
    // La costura sube por el tronco y divide la copa.
    { const p = [[0, 0.2, 0.62], [0.02, 1.2, 0.56], [0, 2.4, 0.5], [0.06, 3.4, 0.62], [0.0, 4.5, 0.9], [0.02, 5.6, 0.86], [0.0, 6.6, 0.55], [0, 7.1, 0.1]].map(([a, b, d]) => [X + a, y0 + b, Z + d]); hiloDe(v, p, 0.06, 50); const q = new T.CatmullRomCurve3(p.map((e) => new T.Vector3(...e))); for (let i = 0; i < 11; i++) { const e = q.getPointAt((i + 0.4) / 11); m.cil(0.045, 0.045, 0.56, '#fbf1d8', { x: e.x, y: e.y, z: e.z + 0.05, rz: PI / 2 - 0.3, n: 5 }); } }
    c.hal(X, y0 + 4.6, Z + 1.2, 2.6); c.lamp(X - 1.7, y0 + 3.6, Z + 3.4, 6.5); c.lamp(X + 1.9, y0 + 3.8, Z + 3.4, 6.5);
    // De un lado: pinos nevados y un oso de nieve. Del otro: flores altas, un manzano chico y mariposas.
    for (const [x, z, s] of [[-6.4, -2.6, 1.25], [-7.9, 0.2, 0.95], [-4.6, -4.2, 0.85]]) { const y = c.y(x, z); P.pino(h, x, y, z, s, () => 0.5, ['#2f6f6a', '#8fc3c0']); for (const [b, r] of [[1.1, 0.98], [1.95, 0.76], [2.8, 0.52], [3.6, 0.3]]) m.cil(r * s, r * 0.24 * s, 0.34 * s, ['#dcebf7', '#ffffff'], { x, y: y + b * s, z, n: 12 }); }
    { const x = -4.7, z = 2.5, y = c.y(x, z) - 0.06, N = ['#cfe0f0', '#ffffff']; m.pon(new T.SphereGeometry(1, 24, 16), N, { x, y: y + 0.78, z, sx: 0.98, sy: 0.88, sz: 0.9 }).pon(new T.SphereGeometry(1, 24, 16), N, { x, y: y + 2.02, z: z + 0.05, sx: 0.7, sy: 0.62, sz: 0.62 }); for (const l of [-1, 1]) m.pon(new T.SphereGeometry(1, 14, 10), N, { x: x + l * 0.48, y: y + 2.55, z, sx: 0.23, sy: 0.23, sz: 0.14 }).esfera(0.06, '#2a2433', { x: x + l * 0.24, y: y + 2.12, z: z + 0.63, n: 8 }).tubo([[x + l * 0.8, y + 1.25, z + 0.15], [x + l * 1.35, y + 1.6, z + 0.25], [x + l * 1.6, y + 1.55, z + 0.3]], 0.05, MADO, { n: 5, tramos: 6 }); m.pon(new T.SphereGeometry(1, 12, 8), '#ffffff', { x, y: y + 1.92, z: z + 0.6, sx: 0.22, sy: 0.16, sz: 0.16 }).esfera(0.07, '#2a2433', { x, y: y + 1.98, z: z + 0.77, n: 8 }).pon(new T.TorusGeometry(0.55, 0.14, 8, 26), '#2a8a60', { x, y: y + 1.5, z: z + 0.02, rx: PI / 2 }).bloque(0.26, 0.72, 0.1, '#2a8a60', { x: x + 0.3, y: y + 1.12, z: z + 0.84, rz: 0.12, r: 0.04 }); for (const k of [0, 1]) m.esfera(0.07, '#e9b95a', { x, y: y + 1.0 - k * 0.34, z: z + 0.89, n: 8 }); }
    for (let i = 0; i < 26; i++) { const x = 2.2 + az() * 6.2, z = mezcla(-3.6, 6.6, az()); if (abs(x - 5.0) < 1.1 && abs(z - 3.6) < 1.1) continue; const y = c.y(x, z), a = 0.62 + az() * 0.5, t = ['#ff7f6a', '#ffd05e', '#c79bea', '#ff9ec4', '#fff4de'][i % 5]; h.tubo([[x, y, z], [x + 0.04, y + a * 0.6, z], [x, y + a, z + 0.05]], 0.03, '#4f9a4a', { n: 4, tramos: 3 }); for (let k = 0; k < 6; k++) { const b = (k / 6) * 2 * PI; m.pon(new T.SphereGeometry(1, 6, 5), t, { x: x + cos(b) * 0.14, y: y + a + 0.03, z: z + 0.05 + sin(b) * 0.12, sx: 0.1, sy: 0.05, sz: 0.1 }); } m.esfera(0.075, t === '#ffd05e' ? '#b9622f' : '#ffce5a', { x, y: y + a + 0.06, z: z + 0.05, n: 7 }); }
    P.arbol(h, 6.9, c.y(6.9, -2.4), -2.4, 1.15, az); P.arbol(h, 8.0, c.y(8.0, 0.4), 0.4, 0.8, az); { const q = animalDe('conejo', { alto: 1.35, fase: 2 }); q.obj.position.set(5.0, c.y(5.0, 3.6), 3.6); q.obj.rotation.y = -0.5; q.obj.traverse((o) => { o.castShadow = false; }); c.G.add(q.obj); c.vive((t) => q.anima(t)); }
    // Lo que cae: pocos copos y pocos pétalos, cada uno en su lado. Los dos que atrapa «Tú» bajan derecho a sus patitas.
    const cop = new Modelo(), pet = new Modelo(); for (let k = 0; k < 3; k++) { const g = new T.BoxGeometry(0.34, 0.045, 0.045); cop.pon(g, deUn(g, [2.95, 2.99, 3.0]), { rz: (k / 3) * PI }); } { const f = new T.Shape(); f.moveTo(0, -0.17).bezierCurveTo(0.16, -0.06, 0.13, 0.12, 0.05, 0.16).quadraticCurveTo(0, 0.11, -0.05, 0.16).bezierCurveTo(-0.13, 0.12, -0.16, -0.06, 0, -0.17); pet.placa(f, 0.02, '#ff9cc4', { bisel: 0.01 }); }
    const NN = 9, copos = new T.InstancedMesh(cop.geometria(), c.brilla, NN), pets = new T.InstancedMesh(pet.geometria(), c.obra, NN), M4 = new T.Matrix4(), E4 = new T.Matrix4(), EU = new T.Euler(), s = conTu(c, jardin.gesto), HM = new T.Vector3(), HP = new T.Vector3(); for (const o of [copos, pets]) { o.frustumCulled = false; c.extra(o); }
    c.vive((t) => {
      const w = t; s.obj.updateMatrixWorld(true); const mano = (i, a) => { s.huesos[i ? 12 : 11].getWorldPosition(a); c.G.worldToLocal(a); return a; }; mano(0, HM); mano(1, HP);
      const uno = (o, i, lado, t0, h_) => { let x, y, z, e = 1; if (i === 0) { const k = tope((w - (t0 - 2.2)) / 2.2), q = w > t0 + 4.2 ? 0 : 1; x = mezcla(lado * 1.75, h_.x + lado * 0.14, k) + 0.3 * sin(w * 2.2) * (1 - k); y = mezcla(5.4, h_.y + 0.24, k); z = mezcla(5.0, h_.z + 0.16, k); e = q * paso(0, 0.1, k) * (lado < 0 ? 1.9 : 1.35); } else { const p = 6.5 + (i % 3), k = ((w + i * 2.37) % p) / p; x = lado * (1.1 + ((i * 1.7) % 5.2)) + 0.4 * sin(w * 0.9 + i * 2); z = -2.2 + ((i * 2.9) % 7.4); y = mezcla(6.6, c.y(x, z) + 0.06, k); e = paso(0, 0.08, k) * (1 - paso(0.94, 1, k)); if (abs(x) < 1.5 && z > 3.6) x += lado * 1.4; } EU.set(lado > 0 ? w * 1.4 + i : 0.2, w * 0.7 + i, lado > 0 ? w + i * 2 : w * 0.6 + i); M4.makeTranslation(x, y, z).multiply(E4.makeRotationFromEuler(EU)).multiply(E4.makeScale(e, e, e)); o.setMatrixAt(i, M4); };
      for (let i = 0; i < NN; i++) { uno(copos, i, -1, 3.9, HM); uno(pets, i, 1, 5.4, HP); } copos.instanceMatrix.needsUpdate = pets.instanceMatrix.needsUpdate = true;
    });
  },
};
/** Las dos palmas abiertas a los lados, a la altura del pecho. */
const PALMA_ = { en: [43, 46, 20], dedos: [0.7, 0.12, 0.7], palma: [0, 1, 0.12], polo: [40, 24, -2] };
