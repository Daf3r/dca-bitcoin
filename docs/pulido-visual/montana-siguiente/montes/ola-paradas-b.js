// ── Las otras tres paradas propias del puerto helado: animales, cruce y naturaleza. Va después de ola-paradas.js y usa sus piezas. ──
/** Un pescado a lo largo de `y`: la cola en el origen y la cabeza arriba. */
const pezO_ = (m, s = 1) => m.en({ s }, () => { m.tubo([[0, 0.06, 0], [0, 0.2, 0.01], [0, 0.42, 0.015], [0, 0.66, 0.01], [0, 0.78, 0]], (t) => 0.03 + 0.105 * sin(PI * min(1, t * 0.86 + 0.06)) ** 0.8, (_x, _y, z) => (z > 0.02 ? '#e9f3f5' : '#4f8fb0'), { n: 10, tramos: 14, sx: 0.7 }); const f = new T.Shape([[0, 0.12], [-0.15, -0.1], [0, -0.03], [0.15, -0.1]].map(([x, y]) => new T.Vector2(x, y))); m.placa(f, 0.025, '#3d7898', { ry: PI / 2, x: -0.012 }); for (const l of [-1, 1]) m.esfera(0.022, '#1c2430', { x: 0.052 * l, y: 0.68, z: 0.02, n: 7 }); });
/** Una losa de hielo que flota: canto turquesa y nieve encima. */
function losaO_(m, r, semi = 1, o = {}) { const n = 11, az = semilla(semi * 17 + 3), R = Array.from({ length: n }, () => r * (0.88 + az() * 0.22)), s = (k, d = 0) => { const f = new T.Shape(); R.forEach((q, i) => { const a = (i / n) * 2 * PI; f[i ? 'lineTo' : 'moveTo'](cos(a) * q * k + d, sin(a) * q * k * 0.86); }); f.closePath(); return f; }; m.en(o, () => { m.placa(s(0.86), 0.3, HI_[0], { y: -0.62, rx: -PI / 2 }).placa(s(0.98), 0.24, HI_[1], { y: -0.32, rx: -PI / 2, bisel: 0.03 }).placa(s(0.99), 0.12, HI_[2], { y: -0.09, rx: -PI / 2, bisel: 0.03 }).placa(s(0.84), 0.06, '#ffffff', { y: 0.03, rx: -PI / 2, bisel: 0.05 }); }); }
/** Lo que cede algo que recibe un peso en el segundo `t0` y lo suelta en `t1`: baja de golpe, rebota y se calma. */
const cede_ = (w, t0, t1, hondo = 0.2) => { const a = w - t0, b = w - t1; return -hondo * (a <= 0 ? 0 : (1 - Math.exp(-3 * a) * cos(a * 6.4)) * (1 - (b <= 0 ? 0 : 1 - Math.exp(-3 * b) * cos(b * 6.4)))); };
/** Un salto de `a` a `b` entre `t0` y `t1`: cuánto va y cuánto sube. */
const salto_ = (w, t0, t1) => { const u = tope((w - t0) / (t1 - t0)); return [u, 4 * u * (1 - u)]; };
/** Aros que se abren en el agua. [segundo, x, y, z, tamaño] */
function aros_(c, lista, vida = 1.6) { const g = new T.TorusGeometry(1, 0.035, 5, 30); g.rotateX(PI / 2); const q = new Modelo(); q.pon(g, '#f2fdff'); const o = c.extra(new T.InstancedMesh(q.geometria(), c.obra, lista.length)), M = new T.Matrix4(); o.frustumCulled = false; o.castShadow = false; c.vive((w) => { lista.forEach(([t0, x, y, z, s], i) => { const a = (w - t0) / vida; if (a <= 0 || a >= 1) M.makeScale(0, 0, 0); else { const e = s * (0.25 + 0.75 * (1 - (1 - a) ** 2)); M.makeScale(e, (1 - a) * 1.2, e).setPosition(x, y, z); } o.setMatrixAt(i, M); }); o.instanceMatrix.needsUpdate = true; }); return o; }
/** El agua que salta: gotas blancas y turquesas en corona. */
const salpica_ = (c, l) => l.forEach(([t0, x, y, z, n, f], k) => { const az = semilla(k * 9 + 5); granos_(c, grano_(k % 2 ? '#dff8fb' : '#f6feff', 0.1), Array.from({ length: n }, () => { const a = az() * 2 * PI, v = f * (0.35 + az() * 0.65); return [t0 + az() * 0.1, [x + cos(a) * 0.45, y, z + sin(a) * 0.4], [cos(a) * v * 0.55, v * 1.25, sin(a) * v * 0.45], y - 0.05, 0.6 + az() * 1.1]; }), 1.3); });

// D. Los hoyos de la foca: dos hoyos en la bahía helada. «Tú» le lanza un pescado y la foca salta de un hoyo al otro y lo agarra en el aire. El segundo es para la cría, que se asoma a ver.
const HOYO_A = { x: 5.0, z: -1.5, r: 1.5 }, HOYO_B = { x: 0.95, z: -0.95, r: 1.55 }, PISO_F = 0.34, AGUA_F = 0.14, SALTA_ = [4.55, 5.75], TIRA1_ = [4.36, 5.12], TIRA2_ = [9.86, 10.72], TU_F = [-2.25, 1.5];
const BALDE_ = { en: [27, 15, 27], dedos: [-0.1, -0.85, 0.5], palma: [-0.9, 0, 0.1], polo: [44, 22, 2] }, ALTO_ = toma_([37, 86, 10], [-0.1, 1, 0.1], [-0.1, 0.1, 1], [50, 58, -6]), LANZA_ = toma_([31, 58, 34], [0.1, 0.6, 0.8], [0, -0.6, 0.7], [44, 44, 6]);
const foca = {
  vista: [0, 7.8], faroles: [[-7.9, 5.8], [7.9, 5.8]], arbol: [-8.1, 3.6], menos: { arbol: 0.3, pino: 0.3, junco: 0.2, mata: 0.5 }, estorba: [[0.8, -1.4, 7.6], [-6, 0.6, 3.6], [6, 1.6, 3], [-1.6, 3.4, 2.8]],
  ida: [[0, 8.7], [-2.4, 6.4], [-3.1, 3.7], TU_F], vuelta: [TU_F, [-3.1, 3.7], [-1.9, 6.6], [0, 8.7]],
  bahia: (x, z) => 1 - paso(0.86, 1.04, hypot((x - 0.4) / 8.5, (z + 1.7) / 4.5) + (ruido(x * 0.5 + 12, z * 0.6) - 0.5) * 0.12),
  hoyo: (x, z) => max(...[HOYO_A, HOYO_B].map((h) => 1 - paso(0.86, 1.1, hypot(x - h.x, (z - h.z) * 1.15) / h.r + (ruido(x * 1.1, z * 1.1) - 0.5) * 0.12))),
  suelo: (x, z, y) => mezcla(mezcla(y, PISO_F, foca.bahia(x, z)), -1.5, foca.hoyo(x, z)),
  agua: (x, z) => (foca.bahia(x, z) > 0.98 ? AGUA_F : -0.3),
  tinteAgua: (x, z) => (foca.hoyo(x, z) > 0.02 ? ['#0d7488', 0.75] : null),
  tinte(c, x, z, _y, { g }) { const b = foca.bahia(x, z), k = foca.hoyo(x, z); hieloO_(c, x, z, b, g); c.lerp(CB.set('#ffffff'), 0.9 * paso(0.0, 0.05, k) * (1 - paso(0.2, 0.5, k)) + 0.0); let d = 9; for (const h of [HOYO_A, HOYO_B]) d = min(d, hypot(x - h.x, (z - h.z) * 1.15) / h.r); c.lerp(CB.set('#ffffff'), 0.85 * (1 - paso(1.1, 1.42 + 0.2 * (g - 0.5), d))); c.lerp(CB.set('#0f6f80'), 0.8 * k); },
  gesto(w, c) {
    const a = rutaO_(w, [[0.2, 2.0, foca.ida], [14.6, 16.4, foca.vuelta]]), t1 = paso(2.2, 2.7, w) * (1 - paso(2.85, 3.3, w)), t2 = paso(8.5, 8.95, w) * (1 - paso(9.05, 9.45, w)), al = paso(2.9, 3.5, w) * (1 - paso(TIRA1_[0] - 0.06, TIRA1_[0] + 0.02, w)), l1 = paso(TIRA1_[0] - 0.12, TIRA1_[0] + 0.02, w) * (1 - paso(TIRA1_[0] + 0.3, TIRA1_[0] + 0.8, w)), al2 = paso(9.1, 9.5, w) * (1 - paso(TIRA2_[0] - 0.12, TIRA2_[0], w)), l2 = paso(TIRA2_[0] - 0.14, TIRA2_[0], w) * (1 - paso(TIRA2_[0] + 0.3, TIRA2_[0] + 0.8, w)), aplaude = paso(5.9, 6.3, w) * (1 - paso(7.9, 8.4, w)), adios = paso(12.6, 12.9, w) * (1 - paso(13.9, 14.3, w)), pal = 0.5 + 0.5 * sin(w * 13);
    const k = max(t1, t2, al, l1, al2, l2, aplaude), brin = paso(5.1, 5.25, w) * (1 - paso(6.2, 6.4, w));
    return { x: a.x, z: a.z, y: suela_(c, a.x, a.z) + 0.28 * abs(sin((w - 5.1) * PI * 1.75)) * brin, ry: w < 2 ? gira_(0.55, a.ry, paso(0, 0.6, w)) : w < 14.4 ? gira_(foca.fin, 0.98, paso(2.0, 2.45, w)) : gira_(0.98, a.ry, paso(14.4, 14.9, w)), pez: [paso(2.62, 2.72, w), paso(8.86, 8.96, w)], pose: { anda: a.anda, zanco: a.zanco, baja: 0.55 * max(t1, t2) - 0.16 * (al + 0.6 * brin), gira: -0.35 * max(t1, t2), cielo: 0.3 * brin, saluda: adios, brazo: 1, manos: k > 0.02 ? [{ capas: [[BALDE_, max(t1, t2)], [ALTO_, max(al, 0.55 * al2)], [LANZA_, max(l1, l2)], [[PALMA0_, PALMA1_, pal], aplaude]] }, { capas: [[[PALMA0_, PALMA1_, pal], aplaude]] }] : undefined } };
  },
  haz(c) {
    const { m, v } = c, ha = halos_(c), Y = PISO_F;
    // El borde de los hoyos: lascas y nieve amontonada; y las rodadas de panza que dejó.
    for (const [H, semi] of [[HOYO_A, 1], [HOYO_B, 5]]) for (let i = 0; i < 10; i++) { const a = i * 0.628 + semi, r1 = H.r * (1.16 + 0.1 * (i % 3)); if (sin(a) > 0.72) continue; if (i % 3 === 0) nieveO_(m, H.x + cos(a) * r1, Y, H.z + sin(a) * r1 * 0.86, 0.42, 0.14, 0.32); else tempanoO_(m, H.x + cos(a) * r1, Y - 0.02, H.z + sin(a) * r1 * 0.86, 0.2 + 0.09 * (i % 4), i); }
    // La caseta de pesca, sobre patines, con su luz y su techo nevado.
    { const x = -5.7, z = -1.9, d = { x, y: Y, z, ry: 0.42 }; m.en(d, () => v.en(d, () => { for (const l of [-1, 1]) m.tubo([[-1.7, 0.1, 1.0 * l], [1.5, 0.08, 1.0 * l], [2.1, 0.45, 1.0 * l]], 0.09, '#8a5a34', { n: 6, tramos: 12 }); BAR_.caseta(m, v, ha, { y: 0.24, w: 2.9, d: 2.2, h: 2.2, pared: ROJO_, filo: CAL2_, techo: ['#34323a', '#3e3b43'], halo: 2.8 }); nieveO_(m, 0.3, 2.62, 0.1, 1.5, 0.2, 1.05); for (const [q, L] of [[-1.2, 0.4], [-0.8, 0.65], [0.9, 0.5], [1.3, 0.8]]) caramO_(m, q, 2.26, 1.42, L, 0.08); m.pon(new T.TorusGeometry(0.42, 0.12, 8, 22), (a, b) => (abs(Math.sin(2 * Math.atan2(b, a))) > 0.72 ? ROJO_ : CAL2_), { x: 0, y: 1.0, z: 1.22 }); })); }
    // La bandera del hoyo, el trineo con la caja de hielo y pescado, y el balde de «Tú».
    m.tubo([[7.6, Y - 0.2, -1.4], [7.62, Y + 2.7, -1.4]], 0.045, '#8a5a34', { n: 6, tramos: 1 }); m.placa(new T.Shape([[0, 0], [0.95, -0.24], [0, -0.5]].map(([a, b]) => new T.Vector2(a, b))), 0.03, '#ef7d3c', { x: 7.64, y: Y + 2.66, z: -1.4 });
    const bx = TU_F[0] + 0.5, bz = TU_F[1] + 1.32, by = c.y(bx, bz); m.en({ x: bx, y: by, z: bz }, () => { m.cil(0.4, 0.31, 0.62, PETRO_, { y: 0.31, n: 18 }).cil(0.42, 0.42, 0.07, LAT_, { y: 0.6, n: 18, abierto: true }).cil(0.36, 0.36, 0.03, '#e9f6fa', { y: 0.57, n: 16 }).tubo([[-0.4, 0.56, 0], [-0.36, 0.2, 0.3], [0, 0.1, 0.42], [0.36, 0.2, 0.3], [0.4, 0.56, 0]], 0.025, LAT_, { n: 5, tramos: 14 }); for (const [x, z, rz, ry] of [[-0.12, 0, 0.35, 0.4], [0.1, 0.08, -0.4, 1.4], [0.0, -0.12, 0.1, 2.6]]) m.en({ x, y: 0.38, z, rz: rz + PI, ry }, () => m.en({ y: -0.55 }, () => pezO_(m, 0.85))); });
    m.en({ x: 6.5, y: c.y(6.5, 2.6), z: 2.6, ry: -0.35 }, () => { for (const l of [-1, 1]) m.tubo([[-1.3, 0.06, 0.45 * l], [1.0, 0.05, 0.45 * l], [1.5, 0.4, 0.42 * l]], 0.06, LAT_, { n: 6, tramos: 12 }); m.bloque(2.2, 0.1, 1.1, MIEL2_[1], { x: -0.1, y: 0.34, r: 0.02 }).bloque(1.7, 0.6, 0.95, MOST_, { x: -0.2, y: 0.68, r: 0.05 }).bloque(1.5, 0.08, 0.78, '#e9f6fa', { x: -0.2, y: 0.97, r: 0.03 }); for (let i = 0; i < 6; i++) m.en({ x: -0.85 + i * 0.24, y: 1.03, z: -0.32 + (i % 2) * 0.06, rx: PI / 2, rz: 0.12 * ((i % 3) - 1) }, () => pezO_(m, 0.85)); tempanoO_(m, 0.35, 1.05, 0.2, 0.2, 2); });
    const s = conTuO_(c, (w) => foca.gesto(w, c), [-7.0, 3.9, 0.1]), M0 = enMano_(c, s, 0), pez = [0, 1].map(() => pieza_(c, (q) => pezO_(q, 1.15))), F = c.animal('foca', 5, -1.5, { alto: 1.75 }), H = c.animal('foca', 5, -1.5, { alto: 1.02 }), P = new T.Vector3(), Q = new T.Quaternion(), X = new T.Vector3(), boca = (a, o) => { a.obj.updateMatrixWorld(true); o.position.copy(c.G.worldToLocal(a.obj.localToWorld(P.set(0, 63, 62)))); a.obj.getWorldQuaternion(o.quaternion); o.quaternion.multiply(Q.setFromEuler(new T.Euler(0, 0, PI / 2))); o.translateY(-0.45); };
    F.obj.rotation.order = H.obj.rotation.order = 'YXZ';
    const flota = (w, f) => AGUA_F + 0.05 * sin(w * 1.8 + f);
    /** La foca: se asoma en A, se hunde, salta a B con el pescado, y vuelve a salir en B, donde aplaude con medio cuerpo en el hielo. */
    const deFoca = (w) => {
      const [t0, t1] = SALTA_, u = (w - t0) / (t1 - t0);
      if (u > 0 && u < 1) { const y = 4.5 * u * (1 - u) * 3.3 / 4.5 * 4 / 4, vy = 3.3 * (1 - 2 * u) * 4 / 4, dx = HOYO_B.x - HOYO_A.x; return { x: mezcla(HOYO_A.x, HOYO_B.x, u), z: mezcla(HOYO_A.z, HOYO_B.z, u), y: AGUA_F - 1.35 + 4 * y * 1.12 / 1.0 * 1.0 - 0.0 * vy, ry: Math.atan2(dx, HOYO_B.z - HOYO_A.z), rx: -Math.atan2(4 * 3.7 * (1 - 2 * u), abs(dx)) * 0.92, ex: { anda: 0 } }; }
      if (u <= 0) { const s1 = paso(3.0, 3.5, w) * (1 - paso(4.2, 4.5, w)); return { x: HOYO_A.x, z: HOYO_A.z + 0.1, y: mezcla(-2.6, flota(w, 0) - 0.62, s1), ry: -1.05, rx: -0.12, ex: {} }; }
      const s2 = paso(6.3, 7.0, w), ap = paso(7.0, 7.3, w) * (1 - paso(8.6, 8.9, w)), ap2 = paso(11.5, 11.8, w) * (1 - paso(12.8, 13.1, w)); return { x: HOYO_B.x - 0.12 * s2, z: HOYO_B.z + 0.5 * s2, y: mezcla(-2.6, Y - 0.36 + 0.02 * sin(w * 1.8), s2) + 0.22 * sin(PI * s2), ry: -0.62, rx: -0.3 * s2, ex: { calla: 1 - max(ap, ap2) } };
    };
    const deCria = (w) => { const s1 = paso(7.9, 8.5, w), hu = paso(10.72, 11.0, w) * (1 - paso(11.4, 11.9, w)); return { x: HOYO_A.x - 0.1, z: HOYO_A.z + 0.35, y: mezcla(-2.2, flota(w, 2) - 0.2 + 0.16 * paso(10.3, 10.6, w) * (1 - paso(10.7, 10.9, w)), s1 * (1 - hu)), ry: -0.95, rx: -0.16 - 0.2 * paso(10.2, 10.6, w) * (1 - paso(10.7, 10.9, w)), ex: { calla: 1 - paso(12.0, 12.3, w) * (1 - paso(13.2, 13.6, w)) } }; };
    c.vive((w) => {
      for (const [a, d] of [[F, deFoca(w)], [H, deCria(w)]]) { a.anima(w, d.ex); a.obj.position.set(d.x, d.y, d.z); a.obj.rotation.set(d.rx, d.ry, 0); a.obj.visible = d.y > -2.5; }
      const g = foca.gesto(w, c); s.obj.updateMatrixWorld(true);
      [[TIRA1_, F, 6.2], [TIRA2_, H, 11.0]].forEach(([[a, b], quien, fin], i) => { const o = pez[i], t = tope((w - a) / (b - a)); o.visible = g.pez[i] > 0.01 && w < fin && !(i === 0 && w > SALTA_[1] - 0.04); if (!o.visible) return; o.scale.setScalar(1); if (w < a) { M0(o); return; } boca(quien, o); if (t < 1) { X.copy(o.position); s.obj.updateMatrixWorld(true); M0(o); P.copy(o.position); o.position.lerpVectors(P, X, t); o.position.y += 4 * t * (1 - t) * (i ? 1.5 : 1.1); o.rotation.set(0.3, 0.4, 1.2 + t * 7.2); } });
    });
    salpica_(c, [[SALTA_[0] + 0.1, HOYO_A.x, AGUA_F, HOYO_A.z, 26, 3.6], [SALTA_[1] - 0.12, HOYO_B.x, AGUA_F, HOYO_B.z, 40, 4.6], [6.45, HOYO_B.x, AGUA_F, HOYO_B.z, 14, 2.2], [10.78, HOYO_A.x, AGUA_F, HOYO_A.z, 14, 2.2]]);
    aros_(c, [[3.1, HOYO_A.x, AGUA_F + 0.02, HOYO_A.z, 1.0], [4.65, HOYO_A.x, AGUA_F + 0.02, HOYO_A.z, 1.15], [5.7, HOYO_B.x, AGUA_F + 0.02, HOYO_B.z, 1.2], [6.0, HOYO_B.x, AGUA_F + 0.02, HOYO_B.z, 1.2], [8.0, HOYO_A.x, AGUA_F + 0.02, HOYO_A.z, 1.0], [10.85, HOYO_A.x, AGUA_F + 0.02, HOYO_A.z, 1.1]]);
    c.oso('hoyero', -5.2, 2.5, { alto: 2.65, ry: 0.6, t: 1.5, pose: (t) => ({ ladea: 0.06 * sin(t * 0.8) }) });
    for (const [x, z, s1, i] of [[7.9, -2.9, 0.95, 1], [7.2, -4.4, 0.7, 4], [-3.2, -5.6, 0.8, 3], [2.8, -5.7, 0.85, 5], [-8.4, -3.4, 0.8, 0]]) tempanoO_(m, x, Y, z, s1, i);
    BAR_.farolDeBarco(m, v, ha, 3.3, c.y(3.3, 3.4) + 0.02, 3.4, 1.4, 1.8); c.lamp(-3.0, 3.0, 4.4, 7); c.lamp(3.0, 3.0, 3.6, 7.5); c.lamp(0, 2.6, 2.2, 6.5);
  },
};
foca.fin = Math.atan2(0.85, -2.2);
const PALMA0_ = { en: [15, 41, 31], dedos: [-0.1, 0.75, 0.6], palma: [-1, 0, 0], polo: [40, 28, 6] }, PALMA1_ = { en: [5, 41, 32], dedos: [-0.1, 0.75, 0.6], palma: [-1, 0, 0], polo: [38, 26, 6] };

// E. El paso de témpanos: el mar se metió en la orilla y no hay puente. «Tú» cruza de losa en losa; cada una se hunde un poco. La última anda lejos: la engancha con el bichero y la trae.
const LOSAS_ = [[-3.25, 1.5, 1.22], [-0.65, 0.75, 1.3], [2.35, 1.05, 1.25]], LEJOS_ = [3.1, 2.95], ORI_ = [-5.75, 1.7], DES_ = [5.65, 1.75], SAL_ = [[2.35, 3.0], [4.0, 4.66], [9.0, 9.66], [10.6, 11.28]], JALA_ = [6.35, 8.2], ALT_T = 0.12;
const LLEVA_ = toma_([31, 40, 21], [-0.04, 1, 0.02], [-0.1, 0, 1], [42, 26, -2]), ENG1_ = toma_([20, 45, 33], [0.1, 0.2, 1], [-0.9, 0.2, 0], [42, 30, 2]), ENG0_ = toma_([4, 37, 32], [0, 0.2, 1], [-0.9, 0.3, 0], [36, 22, 8]), TRIUNFO_ = toma_([36, 84, 8], [-0.05, 1, 0.05], [-0.1, 0.1, 1], [50, 56, -6]);
const tempano = {
  vista: [0, 7.8], faroles: [[-7.9, 5.8], [7.9, 5.8]], arbol: [-8.1, 2.6], menos: { arbol: 0.4, pino: 0.4, junco: 0.4 }, estorba: [[0, -1, 5.6], [-5.8, 1.7, 2.2], [5.8, 1.7, 2.6], [0, 3.6, 3.4], [6.6, -1, 2]],
  ida: [[0, 8.7], [-3.4, 6.9], [-5.6, 4.6], ORI_], vuelta: [DES_, [5.3, 4.6], [3.2, 7.0], [0, 8.7]],
  ria: (x, z) => 1 - paso(0.9, 1.08, ((abs(x) / 4.75) ** 3 + (max(0, z - 0.2) / 4.9) ** 3) ** (1 / 3) + (ruido(x * 0.6 + 7, z * 0.6 + 1) - 0.5) * 0.14),
  suelo: (x, z, y) => mezcla(mezcla(mezcla(y, max(y, 0.5), 1 - paso(4.6, 6.5, z)), min(y, 0.02), (1 - paso(3.6, 4.7, abs(x))) * paso(2, 4, z) * (1 - paso(6.6, 7.6, z))), -1.6, tempano.ria(x, z)),
  tinte(c, x, z, y, { g }) { const k = tempano.ria(x, z); c.lerp(CB.set('#ffffff'), 0.94 * paso(0.0, 0.04, k + 0.05 * (g - 0.5)) * (1 - paso(0.35, 0.8, k))); c.lerp(CB.set('#8fdbe2'), 0.7 * paso(0.3, 0.7, k) * paso(-0.9, 0.1, y)); },
  /** Dónde está la losa `i`: se mece, cede con el peso y, la última, viene de lejos. */
  losa(i, w) {
    const [x, z] = LOSAS_[i], t0 = SAL_[i][1], t1 = SAL_[i + 1][0] + 0.06, ce = cede_(w, t0, t1, 0.24), bob = 0.045 * sin(w * 1.5 + i * 2), a = w - t0, tr = i === 2 ? tope((w - JALA_[0]) / (JALA_[1] - JALA_[0])) : 1, e = i === 2 ? 0.5 * paso(0, 0.48, tr) + 0.5 * paso(0.5, 1, tr) : 1;
    return { x: mezcla(i === 2 ? LEJOS_[0] : x, x, e) + 0.05 * sin(w * 0.9 + i), z: mezcla(i === 2 ? LEJOS_[1] : z, z, e), y: -0.3 + ALT_T + 0.3 + bob + ce, rz: 0.03 * sin(w * 1.2 + i) - (a > 0 && w < t1 + 1 ? 0.11 * Math.exp(-2.2 * a) * cos(a * 6) : 0), rx: 0.025 * sin(w * 1.05 + i * 3), e };
  },
  gesto(w, c) {
    const a = rutaO_(w, [[0.2, 2.1, tempano.ida], [14.3, 16.3, tempano.vuelta]]), P = [ORI_, ...LOSAS_, DES_], alt = (i) => (i === 0 || i === 4 ? suela_(c, P[i][0], P[i][1]) : tempano.losa(i - 1, w).y + 0.08), lug = (i) => (i === 0 || i === 4 ? P[i] : [tempano.losa(i - 1, w).x, tempano.losa(i - 1, w).z]);
    let x = a.x, z = a.z, y = w < 2.2 || w >= 14.3 ? suela_(c, a.x, a.z) : 0, en = 0, sube = 0, prep = 0; const i = SAL_.filter(([t0]) => w >= t0).length;
    if (w >= 2.2 && w < 14.3) { const [u, s] = i ? salto_(w, ...SAL_[i - 1]) : [1, 0], de = lug(max(0, i - 1)), al = lug(i); x = i ? mezcla(de[0], al[0], u) : de[0]; z = i ? mezcla(de[1], al[1], u) : de[1]; y = i ? mezcla(alt(i - 1), alt(i), u) + 1.05 * s : alt(0); en = i; sube = i ? s : 0; }
    for (const [t0, t1] of SAL_) prep = max(prep, paso(t0 - 0.34, t0 - 0.08, w) * (1 - paso(t0 - 0.06, t0 + 0.06, w)), paso(t1 - 0.02, t1 + 0.08, w) * (1 - paso(t1 + 0.12, t1 + 0.42, w)));
    const eng = paso(5.1, 5.7, w) * (1 - paso(8.2, 8.62, w)), tira = eng * paso(JALA_[0], JALA_[0] + 0.2, w) * (0.5 + 0.5 * cos((w - JALA_[0]) * 6.8 + PI)) * (1 - paso(8.0, 8.25, w)), tri = paso(11.9, 12.3, w) * (1 - paso(13.5, 13.9, w)), L3 = tempano.losa(2, w), haciaL = Math.atan2(L3.x - x, L3.z - z), H = [1.62, 1.86, 1.48, 1.35][min(3, max(0, i - (w > 4.9 && i === 2 ? 0 : 0)))];
    const base = w < 2.1 ? gira_(0.55, a.ry, paso(0, 0.6, w)) : w < 8.99 ? gira_(gira_(gira_(tempano.fin, 1.5, paso(2.1, 2.5, w)), haciaL, eng), 1.35, paso(8.5, 8.98, w)) : w < 11.3 ? 1.35 : w < 14.2 ? gira_(1.35, 0.1, paso(11.4, 11.9, w)) : gira_(0.1, a.ry, paso(14.2, 14.7, w)); void H; void en;
    return { x, z, y: y - 0.06 * prep + 0.32 * abs(sin((w - 12.1) * PI * 1.8)) * paso(12.1, 12.2, w) * (1 - paso(13.2, 13.35, w)), ry: base, rx: 0.12 * sube - 0.16 * tira + 0.05 * eng, eng, tri, pose: { anda: a.anda * (w < 2.2 || w > 14 ? 1 : 0), zanco: a.zanco, monta: 0, baja: 0.16 * prep + 0.12 * eng, brinca: 0, manos: [{ capas: [[ENG0_, eng], [SALTO0_, max(sube, 0.0) * (1 - eng)]] }, { capas: [[ENG1_, eng], [TRIUNFO_, tri], [LLEVA_, max(0, 1 - eng - tri)]] }] } };
  },
  haz(c) {
    const { m, v } = c, ha = halos_(c), s = conTuO_(c, (w) => tempano.gesto(w, c)), M1 = enMano_(c, s, 1);
    // Las tres losas que se pisan y otras que andan por ahí, con un frailecillo de pasajero.
    LOSAS_.forEach(([, , r], i) => { const o = pieza_(c, (q) => { losaO_(q, r, i + 1); if (i === 1) q.pon(NUBE_, NIE2_, { x: -0.62, y: 0.1, z: -0.52, sx: 0.34, sy: 0.14, sz: 0.3 }); }); c.vive((w) => { const l = tempano.losa(i, w); o.position.set(l.x, l.y, l.z); o.rotation.set(l.rx, i * 1.3, l.rz); }); });
    const otras = [[-2.6, -2.6, 0.95, 5], [0.5, -4.8, 1.0, 7], [3.6, -4.2, 1.0, 8], [-5.0, -6.2, 0.9, 9]].map(([x, z, r, i]) => { const o = pieza_(c, (q) => losaO_(q, r, i)); c.vive((w) => { o.position.set(x + 0.12 * sin(w * 0.5 + i), 0.1 + 0.04 * sin(w * 1.3 + i), z); o.rotation.set(0.03 * sin(w + i), i, 0.03 * sin(w * 0.8 + i)); }); return o; });
    { const f = c.animal('frailecillo', 3.6, -4.2, { alto: 1.0, ry: -0.5 }), g = c.animal('frailecillo', -2.6, -2.6, { alto: 0.9, ry: 0.9 }); c.vive(() => { f.obj.position.set(otras[2].position.x, otras[2].position.y + 0.1, -4.2); g.obj.position.set(otras[0].position.x, otras[0].position.y + 0.1, -2.6); }); }
    // El bichero en las manos: de pie al andar; apuntado y con el gancho en la losa, al jalar.
    const bi = new T.Group(), q = new Modelo(); palobi_(q); { const o = new T.Mesh(q.geometria(), c.obra); o.castShadow = true; o.frustumCulled = false; bi.add(o); } c.G.add(bi); const A = new T.Vector3(), Y3 = new T.Vector3(0, 1, 0), D = new T.Vector3(), Q1 = new T.Quaternion(), O1 = new T.Object3D(), R1 = new T.Quaternion();
    c.vive((w) => { const g = tempano.gesto(w, c), L3 = tempano.losa(2, w); s.obj.updateMatrixWorld(true); M1(O1); A.set(L3.x, L3.y + 0.14, L3.z); D.set(g.x - L3.x, 0, g.z - L3.z).normalize(); A.addScaledVector(D, LOSAS_[2][2] * 0.86); D.copy(A).sub(O1.position); const d = D.length(); D.normalize(); Q1.setFromUnitVectors(Y3, D).multiply(R1.setFromAxisAngle(Y3, -1.2)); const e = g.eng, agarre = mezcla(1.36, max(0.5, 3.78 - d), e); bi.quaternion.copy(O1.quaternion).slerp(Q1, e); D.set(0, -agarre, 0).applyQuaternion(bi.quaternion); bi.position.copy(O1.position).add(D); });
    // Los aros del agua en cada salto y las gotas.
    aros_(c, LOSAS_.flatMap(([x, z, r], i) => [[SAL_[i][1], x, -0.27, z, r * 1.7], [SAL_[i][1] + 0.35, x, -0.27, z, r * 1.6]])); salpica_(c, LOSAS_.map(([x, z], i) => [SAL_[i][1], x, -0.25, z, 16, 2.2]));
    // Las dos orillas: postes con cabo donde antes hubo un puente, el salvavidas, y la casita de las boyas.
    for (const l of [-1, 1]) { for (const [q, z] of [[5.35, 0.1], [4.3, 3.7]]) { const x = q * l, y = c.y(x, z); m.cil(0.14, 0.13, 1.7, '#8a5a34', { x, y: y + 0.6, z, n: 9 }).esfera(0.17, CAL2_, { x, y: y + 1.48, z, n: 9 }).cil(0.15, 0.15, 0.16, ROJO_, { x, y: y + 1.12, z, n: 9 }); } }
    { const x = -5.35, y = c.y(x, 0.1); m.pon(new T.TorusGeometry(0.36, 0.11, 8, 22), (a, b) => (abs(Math.sin(2 * Math.atan2(b, a))) > 0.72 ? ROJO_ : CAL2_), { x: x + 0.02, y: y + 0.75, z: 0.3 }); m.tubo([[x, y + 1.05, 0.1], [x + 0.5, y + 0.3, 0.3], [-4.7, y - 0.25, 0.5]], 0.045, SOGA_, { n: 5, tramos: 10 }); const y2 = c.y(5.35, 0.1); m.tubo([[5.35, y2 + 1.05, 0.1], [4.95, y2 + 0.4, 0.3], [4.6, y2 - 0.3, 0.55]], 0.045, SOGA_, { n: 5, tramos: 10 }); }
    { const d = { x: 7.0, y: c.y(7.0, -1.6) + 0.55, z: -1.6, rz: -0.1, ry: 0.3 }; m.en(d, () => v.en(d, () => BAR_.boya(m, v, ha, 0.78))); for (const [x, z, s1, i] of [[6.1, -1.0, 0.36, 1], [7.9, -1.0, 0.42, 3], [6.9, -0.6, 0.3, 4]]) nieveO_(m, x, c.y(x, z) + 0.03, z, s1 * 1.6, s1 * 0.6, s1); }
    m.en({ x: -7.1, y: c.y(-7.1, 0.4) + 0.35, z: 0.4, rz: 0.24, ry: 0.5 }, () => { BAR_.casco(m, { L: 3.4, B: 0.75, H: 0.7, sube: 0.4, C: [[PETRO_], [LAT_], [PETRO_, '#379189'], [CAL2_]], n: 12, k: 5 }); }); nieveO_(m, -7.1, c.y(-7.1, 1.1), 1.1, 1.2, 0.2, 0.5); adujaO_(m, 6.6, c.y(6.6, 3.2), 3.2, 0.42, 4);
    c.oso('boyera', 7.35, 1.15, { alto: 2.65, ry: -0.6, t: 1.5, pose: (t) => ({ ladea: 0.06 * sin(t * 0.8) }) });
    c.lamp(-4.6, 3.0, 4.6, 7); c.lamp(4.8, 3.0, 4.6, 7); c.lamp(0, 2.6, 3.4, 6.5); BAR_.farolDeBarco(m, v, ha, -5.2, c.y(-5.2, 4.7) + 0.02, 4.7, 1.3, 1.6); BAR_.farolDeBarco(m, v, ha, 5.2, c.y(5.2, 4.7) + 0.02, 4.7, 1.3, 1.6);
  },
};
tempano.fin = Math.atan2(-0.15, -2.9);
const SALTO0_ = { en: [43, 62, 6], dedos: [0.8, 0.5, 0.2], palma: [0, -0.4, 0.9], polo: [48, 40, -8] };

// F. El órgano de hielo: una ola chica que se heló al romper y se quedó con el labio lleno de carámbanos. «Tú» los toca con un macito de latón: suena uno, se enciende, y otro, hasta que el labio entero brilla con los colores de la aurora.
const TUBOS_ = Array.from({ length: 7 }, (_, i) => ({ x: -4.05 + i * 1.35, r: 0.235 - i * 0.013, tono: ['#ffcf7a', '#ffa96e', '#ff93bd', '#c49bff', '#86bdff', '#6fe6dc', '#a9f29a'][i], t: 3.15 + i * 1.22 }));
/** Cuánto levanta la ola en `x`: el pecho a la izquierda y la cola larga a la derecha. */
const lomoO_ = (x) => (1 - min(1, abs(x + 3) / (x < -3 ? 4.3 : 10.6)) ** 2.4) ** 0.5;
const TOCA0_ = toma_([37, 64, 20], [-0.1, 0.8, 0.6], [-0.2, -0.5, 0.8], [48, 46, -4]), TOCA1_ = toma_([39, 79, 7], [0.12, 0.96, -0.12], [0.1, 0.1, 1], [50, 54, -8]), MACO_ = toma_([31, 26, 20], [0.05, 0.4, 0.92], [-0.1, -0.92, 0.4], [44, 22, -8]);
const carambano = {
  vista: [0, 7.8], faroles: [[-7.9, 5.8], [7.9, 5.8]], arbol: [-8.2, 3.2], menos: { arbol: 0.3, pino: 0.3 }, estorba: [[0, -0.8, 7.4], [6.2, 2.2, 2.4], [0, 3.2, 5]],
  ida: [[0, 8.7], [-2.6, 6.9], [-4.7, 4.6], [-5.0, 2.35]], vuelta: [[3.11, 2.35], [2.6, 5.4], [1.0, 7.4], [0, 8.7]],
  tinte(c, x, z, _y, { g }) { const d = hypot(x / 7.4, (z + 0.6) / 3.7) + (ruido(x * 0.6 + 4, z * 0.6 + 2) - 0.5) * 0.3; hieloO_(c, x, z, 1 - paso(0.66, 1.0, d), g); },
  /** En qué carámbano va y qué hace la mano. */
  va(w) { const i = tope(floor((w - TUBOS_[0].t + 1.02) / 1.22), 0, 6), T0 = TUBOS_[i], dx = -0.94, a = w - T0.t, anda = i ? tope((w - (TUBOS_[i - 1].t + 0.2)) / 0.78) : 1, x = i ? mezcla(TUBOS_[i - 1].x + dx, T0.x + dx, anda * anda * (3 - 2 * anda)) : T0.x + dx, da = paso(-0.2, -0.02, a) * (1 - paso(0.04, 0.34, a)); return { i, x, da, anda: i && anda < 1 ? sin(PI * anda) : 0 }; },
  gesto(w, c) {
    const a = rutaO_(w, [[0.2, 2.1, carambano.ida], [14.8, 16.5, carambano.vuelta]]), v = carambano.va(w), FIN = TUBOS_[6].t + 0.45, k = paso(2.35, 2.85, w) * (1 - paso(FIN, FIN + 0.45, w)), dentro = w >= 2.1 && w <= 14.8, venia = paso(11.6, 12.1, w) * (1 - paso(12.7, 13.2, w)), oh = paso(13.3, 13.6, w) * (1 - paso(14.2, 14.5, w)), x = dentro ? mezcla(a.x, v.x, paso(2.1, 2.7, w)) : a.x, z = dentro ? 2.35 : a.z;
    return { x: w > 11 && dentro ? 3.11 : x, z, ry: w < 2.1 ? gira_(0.55, a.ry, paso(0, 0.6, w)) : w < 11.3 ? gira_(carambano.fin, 0.95, paso(2.1, 2.5, w)) : w < 14.6 ? gira_(0.95, 0.12, paso(11.2, 11.7, w)) : gira_(0.12, a.ry, paso(14.6, 15.1, w)), pose: { anda: dentro ? 0.75 * v.anda : a.anda, zanco: dentro ? (v.x + 20) / 1.815 : a.zanco, cielo: 0.28 * k, baja: 0.55 * venia - 0.12 * k, saluda: oh, brazo: 0, manos: [undefined, 1].map((q) => (q ? { capas: [[[TOCA0_, TOCA1_, v.da], k], [MACO_, 1 - k]] } : { capas: [[ABRE_, 0.5 * k + 0.8 * venia]] })) } };
  },
  haz(c) {
    const { m, v, az } = c, y0 = c.y(0, 0), ha = halos_(c);
    // La ola: por dentro, turquesa con vetas; por fuera, más honda; en el labio, espuma nevada. Se va cerrando hacia los lados.
    const W = 7.25, perf = (x, t, g = 0) => { const k = lomoO_(x), h = (6.5 + 0.1 * sin(x * 1.7 + 1)) * k, zz = -2.9 + 3.85 * t ** 2.6 - 1.15 * sin(PI * t) * k, yy = h * sin((min(1, t * 1.06) * PI) / 2) ** 0.82 + 0.24 * sin(PI * t) * k - 0.34 * paso(0.88, 1, t) * k; return [x, y0 - 0.25 + yy + g * 0.55 * (0.4 + 0.6 * t) * k, zz * (0.55 + 0.45 * k) - g * 0.5 * (1 - 0.5 * t) * k - 0.9 * (1 - k)]; };
    const veta = (u, t) => { const n = ruido(u * 9 + 3, t * 3), r1 = abs(ruido(u * 15 + t * 3.2, t * 1.7 + 7) - 0.5), r2 = abs(ruido(u * 26 - t * 4, t * 2.4 + 31) - 0.5); return KO_.set('#1f8c9f').lerp(CB.set('#3fb2c0'), paso(0.3, 0.6, n)).lerp(CB.set('#8adde4'), 0.8 * paso(0.52, 0.8, n) + 0.35 * paso(0.5, 0.95, t)).lerp(CB.set('#f4fdff'), max(0.8 * (1 - paso(0.0, 0.06, r1)), 0.45 * (1 - paso(0, 0.05, r2))) * paso(0.02, 0.2, t)).getStyle(); };
    lamina(m, 120, 46, (u, t) => perf((u - 0.5) * 2 * W * 0.995, t), (u, t) => (t > 0.94 ? '#ffffff' : t > 0.86 ? '#d5f3f7' : veta(u, t)), 0.02); lamina(m, 40, 14, (u, t) => perf((0.5 - u) * 2 * W * 0.995, t, 1), (_u, t) => (t > 0.72 ? '#ffffff' : t > 0.5 ? '#bfeaf0' : '#3fa9b8'), 0.02);
    // La cresta: un rollo de espuma que engorda y adelgaza, con lóbulos por detrás y unos dedos que cuelgan.
    m.tubo(Array.from({ length: 25 }, (_, i) => { const x = -7.1 + i * 0.592, p = perf(x, 1); return [x, p[1] + 0.2, p[2] - 0.1]; }), (t) => (0.22 + 0.3 * lomoO_(-7.1 + t * 14.2)) * (0.86 + 0.3 * ruido(t * 13, 4)), NIE2_, { n: 14, tramos: 90 });
    for (let i = 0; i < 13; i++) { const x = -6.3 + i * 1.06 + 0.25 * sin(i * 2.3), p = perf(x, 1), k = (0.5 + 0.34 * ((i * 5) % 4) / 3) * (0.45 + 0.6 * lomoO_(x)); nieveO_(m, x, p[1] + 0.5, p[2] - 0.62 - 0.2 * (i % 2), k * 1.5, k * 0.72, k * 1.1); }
    for (let i = 0; i < 17; i++) { const x = -6.75 + i * 0.83 + 0.26 * sin(i * 3.1), p = perf(x, 1), k = (0.36 + 0.3 * (((i * 7) % 5) / 4)) * (0.4 + 0.65 * lomoO_(x)); m.pon(NUBE_, NIE2_, { x, y: p[1] + 0.12 - k * 0.25, z: p[2] + 0.16, sx: k * 1.15, sy: k, sz: k * 0.95 }); }
    // Los siete que suenan, cada uno en lo suyo para que se mueva; entre ellos, otros chicos que no.
    TUBOS_.forEach((q) => { q.L = perf(q.x, 1)[1] + 0.12 - y0 - 2.5; });
    const GEO = TUBOS_.map((q) => { const a = new Modelo(), b = new Modelo(); caramO_(a, 0, 0, 0, q.L, q.r); b.en({ y: -q.L * 0.02 }, () => { const n = 9, p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push([max(0.004, q.r * 1.05 * (1 - t) ** 0.85 * (1 + 0.1 * sin(t * 17))), -q.L * 1.01 * t]); } p.reverse(); b.torno(p, (x, y, z) => { const a = Math.atan2(z, x), t = -y / q.L; return KO_.set(q.tono).lerp(CB.set('#ffffff'), max(0.72 * paso(0.55, 0.05, abs(a - 1.95)), 0.6 * paso(0.22, 0.0, t))).lerp(CB.set('#8a4f7c'), 0.3 * paso(1.25, 0.2, a) * paso(-1.2, 0.2, a)).getStyle(); }, { n: 14 }); }); return [a, b]; });
    TUBOS_.forEach((q, i) => {
      const p = perf(q.x, 1), g = new T.Group(); g.position.set(q.x, p[1] + 0.12, p[2] + 0.12); c.G.add(g); const A = new T.Mesh(GEO[i][0].geometria(), c.obra), B = new T.Mesh(GEO[i][1].geometria(), c.brilla); A.castShadow = true; A.frustumCulled = B.frustumCulled = false; g.add(A, B); q.boca = [q.x, p[1] + 0.12 - q.L * 0.55, p[2] + 0.12]; c.hal(q.x, p[1] - q.L * 0.5, p[2] + 0.4, 0.95);
      c.vive((w) => { const a = w - q.t, e = a > 0 ? Math.exp(-1.5 * a) : 0, fin = w - (11.5 + i * 0.09), f = fin > 0 ? Math.exp(-1.8 * fin) : 0; g.rotation.x = a > 0 ? -0.09 * e * sin(a * 11) : 0; g.rotation.z = a > 0 ? 0.05 * e * sin(a * 9) : 0; const s = a <= 0 ? 0 : (1 - Math.exp(-14 * a)) * (1.03 + 0.28 * e * abs(cos(a * 9)) + 0.24 * f * abs(cos(fin * 8))); B.visible = s > 0.02; B.scale.set(max(0.001, s), 1, max(0.001, s)); });
    });
    for (let i = 0; i < 20; i++) { const x = -5.9 + i * 0.62, p = perf(x, 1); if (TUBOS_.some((q) => abs(q.x - x) < 0.33)) continue; caramO_(m, x, p[1] + 0.1, p[2] + 0.02, 0.35 + 0.35 * ((i * 5) % 3) * 0.5, 0.085); }
    // Lo que suelta cada toque: chispas de hielo del color del carámbano.
    TUBOS_.forEach((q) => granos_(c, grano_(q.tono, 0.065), Array.from({ length: 7 }, () => [q.t + az() * 0.05, [q.boca[0], q.boca[1], q.boca[2] + 0.15], [(az() - 0.5) * 2.4, 0.8 + az() * 1.6, 0.4 + az() * 1.2], y0 + 0.1, 0.7 + az() * 0.8]), 1.3, c.brilla));
    const s = conTuO_(c, (w) => carambano.gesto(w, c), [7.6, 3.4, -0.1]), M1 = enMano_(c, s, 1), ma = pieza_(c, (q) => { q.cil(0.045, 0.045, 0.95, '#8a5a34', { y: 0.3, n: 7 }).cil(0.14, 0.14, 0.42, LAT_, { y: 0.78, rx: PI / 2, n: 14 }).cil(0.155, 0.155, 0.06, '#b57c26', { y: 0.78, z: 0.16, rx: PI / 2, n: 14 }).cil(0.155, 0.155, 0.06, '#b57c26', { y: 0.78, z: -0.16, rx: PI / 2, n: 14 }); }); c.vive(() => { s.obj.updateMatrixWorld(true); M1(ma); });
    // Quien corta el hielo oye sentada en su bloque; dos frailecillos, en otro.
    const bloqueO = (x, z, w, h, d, ry = 0) => m.bloque(w, h, d, [HI_[1], '#e9fafc'], { x, y: c.y(x, z) + h / 2 - 0.05, z, ry, r: 0.07 });
    c.oso('hielera', 6.0, 2.5, { alto: 2.65, ry: -0.65, t: 1.5, pose: (t) => ({ ladea: 0.12 * sin(t * 1.6) }) }); bloqueO(7.2, 1.2, 1.2, 0.8, 0.9, 0.3); bloqueO(7.35, 1.1, 0.9, 1.45, 0.7, -0.2); bloqueO(-6.55, 1.9, 1.1, 0.75, 0.85, 0.35); for (const [dx, ry, al] of [[-0.24, 0.7, 0.95], [0.3, 0.45, 0.8]]) c.animal('frailecillo', -6.55 + dx, 1.9, { alto: al, ry, y: c.y(-6.55, 1.9) + 0.69 });
    for (const [x, z, s1, i] of [[-7.6, -1.0, 0.8, 0], [7.5, -1.2, 0.85, 2], [-6.9, 0.4, 0.45, 4], [6.6, -0.2, 0.42, 5]]) tempanoO_(m, x, c.y(x, z) + 0.02, z, s1, i);
    BAR_.farolDeBarco(m, v, ha, -5.6, c.y(-5.6, 3.1) + 0.02, 3.1, 1.3, 1.7); c.lamp(-3.4, 3.4, 4.0, 7.5); c.lamp(2.8, 3.4, 4.0, 7.5); c.lamp(0, 3.0, 2.2, 6.5);
  },
};
carambano.fin = Math.atan2(-0.3, -2.25);
const ABRE_ = { en: [40, 46, 14], dedos: [0.8, 0.3, 0.4], palma: [0, 0.6, 0.7], polo: [46, 28, -6] };
