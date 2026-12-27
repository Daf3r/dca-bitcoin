  /** Los pinares: la casa de la campana, de maderos y papel, y a su lado la torre del reloj con sus dos techos. */
  pinares(m, v, X, Z, camp) {
    const y = PISO, P = LAJA[1];
    m.en({ x: X, y, z: Z }, () => v.en({ x: X, y, z: Z }, () => {
      const w = 6.2, d = 8.2, h = 3.3, A = 4.4;
      m.bloque(w + 0.7, 0.7, d + 0.7, P, { y: 0.3, z: -d / 2 + 0.1, r: 0.1 }).caja(w, h, d, PANO, { y: h / 2, z: -d / 2 }).caja(w + 0.1, 1.3, d + 0.1, MADERO[1], { y: 0.95, z: -d / 2 }).caja(w + 0.16, 0.16, d + 0.16, LACA, { y: 1.62, z: -d / 2 }).caja(w + 0.16, 0.2, d + 0.16, MADERO[2], { y: h - 0.1, z: -d / 2 });
      for (const x of [-1, -0.36, 0.36, 1]) m.caja(0.24, h, 0.24, MADERO[2], { x: (x * w) / 2, y: h / 2, z: 0 }).caja(0.24, h, 0.24, MADERO[2], { x: (x * w) / 2, y: h / 2, z: -d }); for (const s of [-1, 1]) for (let i = 1; i < 4; i++) m.caja(0.24, h, 0.24, MADERO[2], { x: (s * w) / 2, y: h / 2, z: (-i * d) / 4 });
      // El hastial: tablas, y una luna de papel con su celosía.
      m.placa(triangulo(w + 0.2, A), 0.2, MADERO[1], { y: h - 0.05, z: -0.05 }).placa(triangulo(w + 0.2, A), 0.2, MADERO[1], { y: h - 0.05, z: -d - 0.1 }); for (const k of [-0.5, 0.5]) m.caja(0.16, 2.6, 0.08, MADERO[2], { x: k * 2.9, y: h + 1.0, z: 0.2, rz: -k * 0.02 });
      m.cil(1.12, 1.12, 0.16, LACA, { y: h + 1.42, z: 0.2, rx: _PI / 2, n: 26 }); v.cil(0.98, 0.98, 0.1, PAPEL, { y: h + 1.42, z: 0.28, rx: _PI / 2, n: 26 }); for (const k of [-0.45, 0, 0.45]) { const L = 2 * Math.sqrt(0.96 - k * k); m.caja(0.07, L, 0.05, MADERO[2], { x: k, y: h + 1.42, z: 0.36 }).caja(L, 0.07, 0.05, MADERO[2], { y: h + 1.42 + k, z: 0.36 }); }
      m.en({ y: h - 0.05, z: -d / 2 + 0.1, ry: _PI / 2 }, () => tejado(m, d + 0.5, w, A, { a: 0.72 }));
      // El portal: dos postes de laca y su techito, con un farol a cada lado.
      for (const s of [-1, 1]) { m.cil(0.2, 0.18, 2.9, LACA, { x: s * 1.75, y: 1.6, z: 1.5, n: 10 }).cil(0.32, 0.34, 0.34, P, { x: s * 1.75, y: 0.17, z: 1.5, n: 8 }); farolito(m, v, s * 2.15, 2.35, 1.62, 0.28, 0.3); }
      m.caja(4.7, 0.22, 0.22, MADERO[0], { y: 3.02, z: 1.5 }); m.en({ y: 3.1, z: 0.9 }, () => tejado(m, 3.7, 1.2, 1.05, { a: 0.45 }));
      // La puerta corrediza, de papel.
      m.caja(2.5, 2.75, 0.14, MADERO[2], { y: 1.65, z: 0.1 }); for (const s of [-1, 1]) { v.caja(1.02, 1.7, 0.06, PAPEL, { x: s * 0.58, y: 1.98, z: 0.2 }); m.caja(1.02, 0.6, 0.08, TABLON[1], { x: s * 0.58, y: 0.8, z: 0.2 }); for (const k of [-0.26, 0.26]) m.caja(0.05, 1.7, 0.05, MADERO[1], { x: s * 0.58 + k, y: 1.98, z: 0.25 }); for (const k of [1.55, 2.0, 2.45]) m.caja(1.02, 0.05, 0.05, MADERO[1], { x: s * 0.58, y: k, z: 0.25 }); }
      for (const k of [-1, 1]) ventana(m, v, k * 2.12, 2.3, 0.1, 0.9, 1.1);
      m.bloque(3.9, 0.22, 1.2, LAJA[3], { y: 0.1, z: 1.35, r: 0.05 }).bloque(4.5, 0.16, 0.6, LAJA[0], { y: 0.03, z: 2.1, r: 0.05 }); const az = semilla(3); for (const k of [-1, 1]) maceta(m, k * 2.9, 0, 1.0, 0.95, az);
    }));
    m.en({ x: X - 5.1, y, z: Z - 1.2 }, () => v.en({ x: X - 5.1, y, z: Z - 1.2 }, () => {
      const tw = 3.0; m.bloque(tw + 0.4, 2.4, tw + 0.4, P, { y: 1.2, r: 0.14 }); for (let i = 0; i < 12; i++) m.bloque(0.72, 0.5, 0.14, LAJA[(i * 7) % 4], { x: -1.1 + (i % 4) * 0.74, y: 0.4 + Math.floor(i / 4) * 0.72, z: tw / 2 + 0.2, r: 0.06 }); m.esfera(0.6, MUSGOS, { x: -1.2, y: 0.1, z: tw / 2 + 0.3, sy: 0.5, n: 8 });
      m.caja(tw - 0.1, 4.8, tw - 0.1, PANO, { y: 4.7 }).caja(tw, 1.0, tw, MADERO[1], { y: 2.9 }).caja(tw + 0.1, 0.16, tw + 0.1, LACA, { y: 3.44 }).caja(tw + 0.14, 0.26, tw + 0.14, MADERO[2], { y: 6.98 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.26, 4.8, 0.26, MADERO[2], { x: a * (tw / 2 - 0.04), y: 4.7, z: b * (tw / 2 - 0.04) });
      m.cil(1.2, 1.2, 0.26, LACA, { y: 5.62, z: tw / 2 - 0.06, rx: _PI / 2, n: 32 }).cil(1.05, 1.05, 0.3, CREMA, { y: 5.62, z: tw / 2 - 0.06, rx: _PI / 2, n: 32 }); ventana(m, v, 0, 3.98, tw / 2 + 0.02, 1.1, 0.72);
      m.en({ y: 7.12 }, () => techoCuatro(m, 3.05, 0.85, { r0: 0.5, punta: 0.42, remate: false })); for (const a of [-1, 1]) for (const b of [-1, 1]) m.cil(0.15, 0.15, 2.5, LACA, { x: a * 1.12, y: 8.8, z: b * 1.12, n: 8 }); m.caja(2.7, 0.2, 2.7, MADERO[0], { y: 7.68 }); for (let i = 0; i < 4; i++) m.en({ y: 7.8, ry: (i * _PI) / 2 }, () => { m.caja(2.24, 0.09, 0.09, LACA, { y: 0.6, z: 1.12 }).caja(2.24, 0.06, 0.06, LACA, { y: 0.26, z: 1.12 }).caja(2.5, 0.2, 0.16, MADERO[0], { y: 2.16, z: 1.12 }); });
      m.en({ y: 10.05 }, () => techoCuatro(m, 3.0, 2.5, { punta: 0.55 })); for (const s of [-1, 1]) farolito(m, v, s * 1.66, 6.4, 1.66, 0.26, 0.34);
    }));
    campanaDe(camp);
  },
