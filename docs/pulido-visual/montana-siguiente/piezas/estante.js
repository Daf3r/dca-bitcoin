// ── Cada valle terminado, dentro de una bola de vidrio, para el estante de la casa. Este texto entra en recuerdos.js y usa sus medidas. ──
function valleEnBola(m, { monte = MONTE_HOY, roca, roca2 = roca, nieve, prado, tejas, copa, palmas = false }) {
  const P = puntosDe(monte).slice(0, -2);
  // La peana de madera y su plaquita.
  m.torno([[0, 0], [15.4, 0], [16, 1.4], [15, 3], [13.4, 5.2], [12.8, 7.4], [13.4, 8.6], [0, 8.6]], (_x, y) => (y > 6.6 ? MAD : MAD2), { n: 60 });
  m.bloque(8.6, 2.8, 0.7, ORO, { y: 3.7, z: 14.2, rx: -0.22, r: 0.4 });
  m.torno([[0, 8.9], [11.2, 8.9], [11.6, 8.4], [0, 8.4]], prado, { n: 50 });
  // La montaña, en relieve: la silueta a cada lado y una ladera que baja hacia quien mira. Cabe entera dentro del vidrio.
  const s = P.reduce((a, b) => (b[1] < a[1] ? b : a)), H = 17.6, kY = H / (880 - s[1]), kX = 0.0148, SU = 9.1, Z0 = -3.4;
  const lado = (izq) => { const l = [[0, H], ...P.filter(([x]) => (izq ? x < s[0] : x > s[0])).map(([x, y]) => [Math.abs(x - s[0]) * kX, (880 - y) * kY]).sort((a, b) => a[0] - b[0])]; return (d) => { const i = l.findIndex(([x]) => x > d); if (i < 0) return 0; if (!i) return H; const [a, b] = [l[i - 1], l[i]]; return a[1] + ((b[1] - a[1]) * (d - a[0])) / (b[0] - a[0] || 1); }; };
  const iz = lado(true), de = lado(false), alza = (x, z) => {
    const r = Math.hypot(x, z), q = r ? Math.abs(z) / r : 0, fr = H * Math.max(0, 1 - r / 10.4) ** 1.45, h = (x < 0 ? iz(r) : de(r)) * (1 - q ** 1.6) + fr * q ** 1.6;
    return Math.max(0, h + Math.sin(x * 2.1 + z * 1.3) * 0.22 * Math.min(1, h / 3)) * Math.min(1, Math.max(0, (11.3 - Math.hypot(x, z + Z0)) / 1.6));
  };
  const g = new T.PlaneGeometry(23, 23, 46, 46).rotateX(-PI / 2), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z), e = r > 11 ? 11 / r : 1; a.setXYZ(i, x * e, alza(x * e, z * e - Z0) + SU, z * e); }
  const f = g.toNonIndexed(), q = f.attributes.position, tinte = [];
  f.computeVertexNormals();
  for (let i = 0; i < q.count; i += 3) { const h = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3 - SU, k = h / H, c = nieve && k > nieve ? NIEVE : k > 0.2 ? (i % 2 ? roca : roca2) : prado; tinte.push(c, c, c); }
  m.pon(f, (_x, _y, _z, i) => tinte[i]);
  m.tubo(puntosDe(RUTA_HOY, 6).filter(([, y]) => y < 800).map(([x, y]) => { const u = (x - s[0]) * kX, h = (880 - y) * kY; let z = 10; while (z > 0 && alza(u, z) < h) z -= 0.05; return [u, h + SU + 0.12, z + Z0 + 0.22]; }), 0.3, '#ffc24a', { n: 8, tramos: 200 });
  // Tres casitas, la iglesia y unos árboles.
  const casita = (x, z, c, s = 1) => m.en({ x, y: 8.9, z }, () => { m.bloque(2.5 * s, 2 * s, 2 * s, c, { y: 1 * s, r: 0.2 }); m.pon(new T.ConeGeometry(2 * s, 1.5 * s, 4, 1), tejas, { y: 2.7 * s, ry: PI / 4 }); m.bloque(0.6 * s, 0.7 * s, 0.2, '#ffe2a0', { y: 1 * s, z: 1.02 * s, r: 0.06 }); });
  casita(-4.6, 7.4, CREMA, 0.85); casita(-1.9, 8.7, '#f2bd4c', 0.78); casita(0.8, 9.1, '#7fcdb4', 0.74);
  for (const [x, z, s] of [[3.4, 8.4, 0.8], [5.4, 7.2, 0.95], [7.4, 5.2, 0.9], [-7, 5.6, 0.95], [-8.8, 2.8, 0.8]]) m.en({ x, y: 8.8, z, s }, () => {
    m.cil(0.18, 0.26, 1.8, '#7a5438', { y: 0.9, n: 8 });
    if (palmas) for (let i = 0; i < 7; i++) m.en({ y: 2.1, ry: i * 0.9 }, () => m.tubo([[0, 0, 0], [0.8, 0.34, 0], [1.6, -0.3, 0]], (t) => 0.26 * (1 - t) + 0.05, copa, { n: 6, tramos: 8 }));
    else for (const [y, r] of [[1.7, 1.25], [2.7, 0.98], [3.6, 0.66]]) m.pon(new T.ConeGeometry(r, 1.5, 9, 1), copa, { y });
  });
  m.vidrio = new T.SphereGeometry(15.2, 48, 32).translate(0, 20.6, 0);
  // El filo y el brillo del vidrio: el fondo de la foto es transparente y sin ellos no se vería.
  aro(m, 15.2, 0.2, '#e4f4fa', { y: 20.6 });
  m.tubo([[11.2, 13.2, 6.6], [12.6, 15.8, 5.6], [13.2, 18.6, 4.4]], (t) => 0.26 * sin(PI * t) + 0.05, '#ffffff', { n: 8, tramos: 16 });
  m.tubo([[-9.6, 29.6, 9.2], [-7.4, 32.4, 8.2], [-4.4, 34.2, 7]], (t) => 0.5 * sin(PI * t) + 0.08, '#ffffff', { n: 8, tramos: 16 });
}
Object.assign(RECUERDOS, {
  valleHoy: (m) => valleEnBola(m, { roca: '#7f93a8', roca2: '#6f839a', nieve: 0.8, prado: '#6db04c', tejas: '#d1583a', copa: '#3f7f58' }),
  vallePinar: (m) => valleEnBola(m, { monte: __PINAR__, roca: '#a08a8c', roca2: '#8d777c', nieve: 0.84, prado: '#7ea24a', tejas: '#2f7f78', copa: '#2f6b4c' }),
  vallePiedra: (m) => valleEnBola(m, { monte: __PIEDRA__, roca: '#5a5560', roca2: '#46424c', prado: '#58b042', tejas: '#7b4638', copa: '#c9402f' }),
  valleCosta: (m) => valleEnBola(m, { monte: __COSTA__, roca: '#c99a62', roca2: '#b5864f', prado: '#e8d49a', tejas: '#cfa866', copa: '#4fa24e', palmas: true }),
  valleNieve: (m) => valleEnBola(m, { monte: __NIEVE__, roca: '#7fa3c4', roca2: '#6b90b4', nieve: 0.56, prado: '#eef5f8', tejas: '#f4f8fb', copa: '#a9cbd2' }),
});
