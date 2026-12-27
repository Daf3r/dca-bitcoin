/** Donde se meten los animales, aquí: un bote viejo volteado, como las casas, con su boca redonda y paja. Mide lo que el matorral, para que tape lo mismo a quien entra por detrás. */
function esconditeDeBote(m, [x, z, k], semi) {
  const L = 5.6, M = 1.7, A = 2.1, N = 30, K = 16, roja = semi % 2, crema = '#fbeed3', laton = '#e6b04a';
  // Afilado en las dos puntas: el casco se cierra y la quilla baja hasta casi tocar el suelo.
  const p = (u, v) => { const e = Math.abs(2 * u - 1), w = Math.max(0.015, 1 - e ** 2.3), h = 0.2 + 0.8 * Math.max(0, 1 - e ** 3.4) ** 0.62, a = Math.PI * v; return [(u - 0.5) * L, 0.1 + A * h * Math.sin(a) ** 0.84, -M * w * Math.cos(a)]; };
  // Se asienta en lo más bajo de su huella: ninguna orilla queda en el aire.
  const y = Math.min(...[[-2.4, 0], [2.4, 0], [0, 1.6], [0, -1.6], [-1.4, 1.3], [1.4, 1.3]].map(([a, b]) => altura(x + a * k, z + b * k))) - 0.04;
  m.en({ x, y, z, ry: roja ? 0.16 : -0.14, s: k }, () => {
    const P = [], I = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) P.push(...p(i / N, j / K));
    for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); m.pon(g, roja ? '#b5402f' : '#2c7f7a');
    const raya = (v, r, c, fuera = 0, [n, tramos] = r < 0.05 ? [4, 24] : [6, 30]) => m.tubo(Array.from({ length: 23 }, (_, i) => { const [a, b, d] = p(0.004 + (i / 22) * 0.992, v); return [a, b + fuera, d * (1 + fuera)]; }), r, c, { n, tramos });
    raya(0.99, 0.1, crema); raya(0.01, 0.1, crema); raya(0.5, 0.1, crema, 0.03); for (const v of [0.14, 0.25, 0.37, 0.63, 0.75, 0.86]) raya(v, 0.024, roja ? '#7f281c' : '#1b5653', 0.012);
    // La boca, al frente: un cuello corto de latón que sale del casco, con su paja; y un ojo de buey encendido.
    const ojo = (u, v, r, hondo, cara, aro) => { const [a, b, d] = p(u, v); m.en({ x: a, y: b, z: d - 0.16 }, () => m.cil(r, r * 1.04, hondo, aro, { z: hondo / 2, rx: Math.PI / 2, n: 24 }).pon(new T.TorusGeometry(r, 0.07, 8, 26), laton, { z: hondo }).cil(r * 0.93, r * 0.93, 0.03, cara, { z: hondo + 0.02, rx: Math.PI / 2, n: 24 })); };
    ojo(0.36, 0.875, 0.56, 0.42, '#1d2a33', roja ? '#8f3022' : '#22625e'); ojo(0.69, 0.79, 0.27, 0.34, '#ffdf9a', laton);
    const s = (altura(x - 0.9 * k, z + 2.2 * k) - y) / k;
    for (let i = 0; i < 13; i++) m.tubo([[-1.4 + i * 0.1, s, M * 1.12], [-1.55 + i * 0.125, s + 0.05 + (i % 3) * 0.05, M * 1.42 + (i % 2) * 0.12]], 0.032, i % 2 ? '#e2c06a' : '#cfa650', { n: 4, tramos: 1 });
  });
}
