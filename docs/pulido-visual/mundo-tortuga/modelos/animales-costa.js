// ── Los animales de la costa ── Cada uno entra en el lugar de uno de siempre: mismo nombre por dentro, mismo recorrido, misma talla y las mismas órdenes de movimiento (rutas.js).
// Se cose al final de animales.js, así que usa sus herramientas: bola, hoja, ojo, rubor, linea, enBola, alasAbiertas, aletea, recoge, pisada, rato, otea, parpadea.

/** Un ave de mar o de estero. `P` trae sus medidas y sus colores; las patas pisan de verdad y, si vuela, lleva alas recogidas y abiertas. */
function aveDeCosta({ obj, pieza }, P) {
  const { pata: L, cuerpo: B, ala: A, cuello: N, cabeza: K } = P, H = L.alto;
  const pies = [-1, 1].map((l) => pieza(obj, [L.x * l, H, L.z ?? 0], (m) => {
    const z = L.z ?? 0; m.tubo([[L.x * l, H + 3, z - 1], [L.x * l, H * 0.5, z + (H > 24 ? 1.6 : 0.6)], [L.x * l, 2.2, z]], (t) => L.r * (t > 0.42 && t < 0.58 && H > 24 ? 1.3 : 1), L.color, { n: 8, tramos: 8 });
    const D = L.dedo ?? 9; for (const [a, k] of [[-0.55, D], [0, D * 1.1], [0.55, D], [Math.PI, D * 0.5]]) m.tubo([[L.x * l, 2.1, z], [L.x * l + Math.sin(a) * k, 1.3, z + Math.cos(a) * k]], (t) => mezcla(L.r, L.r * 0.6, t), L.color, { n: 6, tramos: 3 });
    if (L.palma) bola(m, L.color, L.x * l, 1.2, z + D * 0.52, D * 0.58, 0.9, D * 0.52, { n: 12, k: 6 });
  }));
  const [gx, gy, gz] = B.gira ?? [0, H, 0];
  const cuerpo = pieza(obj, [gx, gy, gz], (m) => {
    m.tubo(B.eje, tabla(B.r), B.color, { n: 20, tramos: 18 });
    if (B.panza) m.sin(() => m.tubo(B.panza.eje, tabla(B.panza.r), B.panza.color, { n: 16, tramos: 12 }));
    P.cola(m); P.mas?.(m);
  });
  const [ax, ay, az] = A.en, plega = (m, l) => m.en({ x: (ax + 1.5) * l, y: ay, z: az, rx: A.cae ?? -1.72 }, () => { hoja(m, A.largo, [[0, A.ancho * 0.3], [0.14, A.ancho * 0.8], [0.45, A.ancho], [0.8, A.ancho * 0.58], [1, 0]], A.grueso ?? 4, A.pinta ?? A.color, { ry: 1.44 * l, n: 14 }); });
  const recogidas = [-1, 1].map((l) => pieza(cuerpo, [ax * l, ay + 2, az], (m) => plega(m, l))), abiertas = P.vuela === false ? [] : alasAbiertas(pieza, cuerpo, [ax - 3, ay + 3, az - 5], A.k ?? 1, A.abierta);
  const cuello = pieza(cuerpo, N.gira, (m) => { m.tubo(N.eje, tabla(N.r), N.color, { n: 16, tramos: 12 }); N.mas?.(m); });
  const cabeza = pieza(cuello, K.gira, (m) => K.haz(m));
  const ojos = pieza(cabeza, [0, K.ojo[1], K.ojo[2]], (m) => { for (const l of [-1, 1]) { const [x, y, z, r, giro] = K.ojo; if (K.aro) m.sin(() => bola(m, K.aro, x * l, y, z - 0.3, r * 1.42, r * 1.52, r * 0.6, { ry: giro * l, n: 14, k: 10 })); ojo(m, (x + (K.aro ? 0.3 : 0)) * l, y, z + (K.aro ? r * 0.22 : 0), r, giro * l); } });
  const Q = { baja: 1.5, frente: 0.35, alza: -0.62, lanza: 0, ...P.pose };
  return (t, f, { vuela = 0, frena = 0, bana = 0, bate, anda = 0, zanco = 0, zancada = 34, pica: come, escarba = 0, canta = 0, salto = 0, pasta = 0, brinca = 0, mira = 0 } = {}) => {
    const u = rato(t, f, come === undefined ? 7 : 3.4, 2.6), suelta = P.pose?.quieta ? 0 : 1, k = (u ? paso(0, 0.16, u) * (1 - paso(0.84, 1, u)) : 0) * (1 - vuela) * (1 - bana) * (come ?? suelta) * (1 - anda) * (1 - pasta), pica = k * (0.76 + 0.24 * Math.cos(t * 9));
    const w = zanco * 2 * Math.PI, busca = Math.max(pasta, escarba), aire = Math.sin(Math.PI * Math.max(salto, brinca)), barre = busca * Math.sin(t * 2.7), en = Math.max(pica, busca * (0.92 + 0.08 * Math.sin(t * 5.4)));
    // El cuello baja, la cabeza corrige: el pico llega al suelo por delante de las patas.
    cuello.rotation.set(Q.baja * en + 0.10 * anda * Math.sin(w * 2 + 0.6) + 0.5 * Q.lanza * vuela * (1 - frena) + Q.alza * canta + bana * (0.7 + 0.2 * Math.sin(t * 9)), (mira * 0.45 + 0.12 * otea(t, f, 4) * (1 - anda)) * (1 - en) + 0.34 * barre, 0);
    cabeza.rotation.set(Q.frente * en + Q.lanza * vuela * (1 - frena) + (Q.pico ?? -0.5) * canta - 0.08 * anda * Math.sin(w * 2 + 0.6), (mira * 0.5 + 0.62 * otea(t, f, 3.6)) * (1 - en) * (1 - vuela) * (1 - 0.8 * anda) * (1 - canta) + 0.16 * barre, 0.1 * otea(t, f + 2, 6) * (1 - en) * (1 - vuela));
    cuerpo.rotation.set((Q.echa ?? 0.22) * en + (Q.tiende ?? 0.36) * vuela - 0.95 * frena * vuela + 0.24 * bana - 0.2 * canta - 0.14 * aire, 0, 0.045 * anda * Math.sin(w));
    let baja = 0;
    pies.forEach((h, i) => { const [g, alza] = pisada(zanco + i * 0.5, H * 0.92, zancada); h.rotation.x = g * anda + 1.15 * vuela * (1 - frena); h.scale.y = Math.max(0.05, 1 - 0.26 * alza * anda - 0.55 * vuela * (1 - frena) - 0.35 * bana - 0.3 * aire); baja = Math.max(baja, (1 - Math.cos(g * anda)) * H * 0.92 * (1 - alza)); });
    const golpe = abiertas.length ? aletea(abiertas, t, f, { vuela: Math.max(vuela, 0.55 * aire), frena, bana, bate: aire ? 1 : bate, ritmo: Q.ritmo ?? 12 }) : 0;
    recoge(recogidas, Math.max(vuela, bana * 0.62, 0.55 * aire));
    cuerpo.position.y = gy - baja * 0.5 + 0.8 * anda * Math.abs(Math.sin(w)) - H * 0.35 * bana + 1.6 * vuela * golpe;
    cuerpo.scale.y = 1 + 0.01 * Math.sin(t * 1.9 + f);
    parpadea(ojos, t, f);
  };
}
/** Un abanico de plumas cortas por cola. */
const colaCorta = (m, x, y, z, largo, sube, [a, b]) => [[0, 1, 0], [-0.24, 0.94, 1], [0.24, 0.94, 1], [-0.46, 0.84, 0], [0.46, 0.84, 0]].forEach(([g, k, i]) => hoja(m, largo * k, [[0, 3], [0.45, 4.8], [0.85, 4], [1, 0.6]], 1.8, i ? b : a, { x: x + g * 5, y, z, rx: -(1.5708 - sube), rz: -g * 0.9, n: 9 }));
const BLANCO = '#fff8ec', NOCHE = '#2b3350';

const COSTA = {
  // La gallina: ibis blanco. Pica en la arena con el pico curvo.
  gallina: (a) => aveDeCosta(a, { vuela: false,
    pata: { x: 6.4, alto: 33, r: 1.6, color: '#f0826c', dedo: 9 }, cuerpo: { eje: [[0, 47, -27], [0, 43, -13], [0, 41, 1], [0, 45, 13]], r: [[0, 5], [0.28, 14.6], [0.58, 17], [0.85, 13.4], [1, 9]], color: BLANCO },
    cola: (m) => colaCorta(m, 0, 46, -24, 15, 0.12, [BLANCO, '#f1e6d6']), ala: { en: [13.4, 44, 9], largo: 38, ancho: 9.6, color: BLANCO, pinta: (_x, y) => (y > 29 ? NOCHE : '#fff2e0'), abierta: [BLANCO, NOCHE, '#f3e6d6'], k: 0.94 },
    cuello: { gira: [0, 45, 10], eje: [[0, 44, 9], [0, 53, 18], [0, 63, 18.4], [0, 70, 16.6]], r: [[0, 9.4], [0.35, 7], [0.7, 6], [1, 6.4]], color: BLANCO },
    cabeza: { gira: [0, 70, 16], ojo: [6.9, 75.4, 23.4, 2.7, 0.66], aro: '#bfe3f2', haz: (m) => {
      bola(m, BLANCO, 0, 74.6, 17.6, 10.6, 10, 11, { n: 24, k: 16 }); m.sin(() => bola(m, '#f58c78', 0, 72.6, 23.4, 7.2, 6, 6.4, { n: 18, k: 12 }));
      m.tubo([[0, 73, 27], [0, 71.4, 37], [0, 65.6, 46], [0, 57.4, 51]], (t) => mezcla(3.4, 1.1, t ** 0.8), (_x, y) => (y < 60 ? '#a8483e' : '#ef6a52'), { n: 12, tramos: 18 }); for (const l of [-1, 1]) rubor(m, 7.6 * l, 70.2, 22.4, 1.0 * l, 2.2);
    } }, pose: { baja: 1.12, frente: 0.3, echa: 0.42, lanza: 0.5 } }),
  // El gallo: pelícano pardo. Por la mañana estira el cuello y apunta el pico al cielo.
  gallo: (a) => aveDeCosta(a, { vuela: false,
    pata: { x: 9.6, alto: 12, r: 2.4, color: '#5c6670', dedo: 13, palma: true }, cuerpo: { gira: [0, 12, 0], eje: [[0, 33, -36], [0, 30, -18], [0, 30, 0], [0, 37, 15]], r: [[0, 6], [0.28, 18.6], [0.58, 22.4], [0.85, 17.6], [1, 11.4]], color: '#9c8878', panza: { eje: [[0, 24, -16], [0, 23, 2], [0, 32, 16]], r: [[0, 8], [0.5, 18.6], [1, 11]], color: '#7a675e' } },
    cola: (m) => colaCorta(m, 0, 34, -32, 16, 0.1, ['#8a7768', '#74635a']), ala: { en: [17.4, 38, 9], largo: 46, ancho: 14, grueso: 5, color: '#b19c86', pinta: (_x, y) => (y > 34 ? '#4d4650' : y > 17 ? '#b9a58e' : '#cdbba2'), abierta: ['#b19c86', '#4d4650', '#8d7a6c'], k: 1.2 },
    cuello: { gira: [0, 36, 14], eje: [[0, 35, 12], [0, 47, 25], [0, 61, 22], [0, 71, 16]], r: [[0, 13], [0.35, 9.6], [0.7, 8.2], [1, 8.6]], color: (_x, y) => (y < 42 ? '#9c8878' : '#fff3dc') },
    cabeza: { gira: [0, 71, 15], ojo: [8.4, 77.6, 24.2, 2.9, 0.68], aro: '#ffd9b0', haz: (m) => {
      bola(m, (_x, y) => (y > 0.42 ? '#ffd977' : '#fff3dc'), 0, 76, 17, 12.2, 11, 12.6, { n: 24, k: 16 }); hoja(m, 12, [[0, 3], [0.4, 4], [1, 0]], 2, '#8c4a33', { y: 81, z: 6.4, rx: -1.2, n: 8 });
      // El pico largo, con la bolsa colgando.
      m.tubo([[0, 75, 27], [0, 69, 42], [0, 61.4, 57], [0, 57.6, 60]], (t) => mezcla(4.6, 2.3, t), (_x, _y, z) => (z > 55 ? '#e8603c' : '#f2b26a'), { n: 14, tramos: 14, sx: 1.12 });
      m.tubo([[0, 70, 26], [0, 61.6, 38], [0, 57, 53]], (t) => mezcla(6.2, 1.8, t) + 3.6 * Math.sin(Math.PI * t ** 0.8), ['#7d5a50', '#d9886a'], { n: 16, tramos: 14 }); for (const l of [-1, 1]) rubor(m, 9.8 * l, 72.6, 23.4, 0.95 * l, 2.6);
    } }, pose: { baja: 1.0, frente: 0.1, echa: 0.2, alza: -0.42, pico: -1.35, lanza: -0.5, ritmo: 7, tiende: 0.3, quieta: true } }),
  // Los zanates: gaviotas reidoras.
  zanate: (a) => aveDeCosta(a, {
    pata: { x: 6.2, alto: 19, r: 1.7, color: '#d9483f', dedo: 8.6, palma: true }, cuerpo: { eje: [[0, 35, -30], [0, 31, -14], [0, 30, 0], [0, 35, 12]], r: [[0, 4.6], [0.28, 13.6], [0.58, 17], [0.85, 13.6], [1, 10]], color: BLANCO },
    cola: (m) => colaCorta(m, 0, 35.4, -27, 17, 0.1, [BLANCO, '#efe7da']), ala: { en: [13, 34, 9], largo: 44, ancho: 9.6, color: '#8fa3b8', pinta: (_x, y) => (y > 33 ? NOCHE : y > 29 ? BLANCO : '#8fa3b8'), abierta: ['#8fa3b8', NOCHE, '#74879d'], k: 1.04 },
    cuello: { gira: [0, 36, 9], eje: [[0, 34, 8], [0, 43, 14], [0, 51, 15]], r: [[0, 12], [0.5, 9.8], [1, 9.6]], color: BLANCO },
    cabeza: { gira: [0, 50, 14], ojo: [9.2, 60.2, 24.2, 3.3, 0.72], aro: BLANCO, haz: (m) => {
      bola(m, (_x, y, z) => (y < -0.5 || z < -0.62 + 0.5 * Math.max(0, -y) ? BLANCO : '#3d4258'), 0, 58.4, 16, 13.4, 12.2, 13, { n: 28, k: 20 });
      m.tubo([[0, 57, 28], [0, 56.4, 37], [0, 52.6, 41.4]], (t) => mezcla(3.7, 1.3, t), '#e2503f', { n: 12, tramos: 10, sx: 0.86 });
    } }, pose: { baja: 1.3, frente: 0.25, echa: 0.5, alza: -0.3, pico: -0.7, lanza: 0.15 } }),
  // El búho y el tecolote: garza nocturna. Duerme de día y sale de noche, a pasos cortos.
  buho: (a) => aveDeCosta(a, {
    pata: { x: 6.6, alto: 17, r: 1.8, color: '#f0b052', dedo: 9 }, cuerpo: { eje: [[0, 24, -21], [0, 30, -12], [0, 40, -1], [0, 53, 6]], r: [[0, 5], [0.25, 14], [0.55, 18.4], [0.85, 16], [1, 12]], color: '#7d94ae', panza: { eje: [[0, 24, -4], [0, 36, 8], [0, 51, 13]], r: [[0, 8], [0.5, 14.6], [1, 10]], color: '#c6d2da' } },
    cola: (m) => colaCorta(m, 0, 25, -18, 15, -0.62, ['#5f7893', '#7d94ae']), ala: { en: [14.4, 47, 5], largo: 42, ancho: 11.4, cae: -2.32, color: '#5f7893', pinta: (x, y) => (Math.sin(y * 0.62 + Math.abs(x) * 0.3) > 0.72 ? '#dfe6ea' : y > 32 ? '#43586f' : '#64809c'), abierta: ['#7d94ae', '#43586f', '#64809c'], k: 1.12 },
    cuello: { gira: [0, 54, 6], eje: [[0, 50, 5], [0, 58, 9], [0, 64, 9]], r: [[0, 13.6], [0.5, 12], [1, 11]], color: '#93a8bd' },
    cabeza: { gira: [0, 63, 8], ojo: [10.6, 75, 21.6, 4.5, 0.62], aro: '#ff8a3c', haz: (m) => {
      const cara = enBola(0, 73, 10, 16.6, 14.6, 16); bola(m, '#2f3750', 0, 73, 10, 16.6, 14.6, 16, { n: 26, k: 17 });
      // La corona crema y las dos chapas de la mejilla.
      m.sin(() => { bola(m, '#ffe9b4', 0, 83.6, 8, 9.4, 5.6, 12.4, { rx: -0.14, n: 20, k: 12 }); for (const l of [-1, 1]) bola(m, '#fff3dc', 11.4 * l, 67, cara(11.4, 67) - 2.2, 4, 3.6, 5.4, { ry: 0.95 * l, n: 14, k: 10 }); });
      m.tubo([[0, 71.6, 24], [0, 70.4, 34], [0, 68, 42]], (t) => mezcla(4.8, 1, t), '#232a40', { n: 12, tramos: 10 });
      for (const l of [-1, 1]) m.tubo([[2 * l, 85, 1], [4 * l, 80, -11], [5.4 * l, 69, -20], [5 * l, 58, -24]], (t) => 1.5 - 1.1 * t, '#fff3dc', { n: 6, tramos: 14 });
    } }, pose: { baja: 0.9, frente: 0.3, lanza: -0.2, ritmo: 7, tiende: 0.7, quieta: true } }),
  venado: (a) => espatula(a), venada: (a) => espatula(a), cria: (a) => espatula(a, true),
  // Los pericos: tres charrancitos, los más chicos de las golondrinas de mar.
  bandada({ obj, pieza }) {
    const uno = (g, x, y, z, k) => {
      const cuerpo = pieza(g, [0, 0, 0], (m) => {
        m.tubo([[0, 0, -20], [0, 1, -9], [0, 2, 3], [0, 5, 11]], tabla([[0, 2.6], [0.35, 7.6], [0.7, 8.8], [1, 6.6]]), BLANCO, { n: 16, tramos: 13 });
        for (const a of [-0.2, 0.2]) hoja(m, 24, [[0, 2.4], [0.4, 2.6], [1, 0]], 1.1, (_x, q) => (q > 9 ? '#9fb2c4' : BLANCO), { y: 0.6, z: -16, rx: -1.6, rz: a, n: 14 });
      });
      const cabeza = pieza(cuerpo, [0, 7, 10], (m) => {
        const cara = enBola(0, 11, 14, 8.8, 8.2, 9); bola(m, (_x, q, r) => (q > 0.3 && r < 0.74 ? NOCHE : BLANCO), 0, 11, 14, 8.8, 8.2, 9, { n: 24, k: 18 }); // el gorro negro, con la frente blanca
        m.tubo([[0, 10.4, 21.6], [0, 9.8, 28], [0, 8.4, 33]], (t) => mezcla(2.1, 0.5, t), (_x, _y, r) => (r > 31 ? NOCHE : '#ffb531'), { n: 9, tramos: 8 });
        for (const l of [-1, 1]) { m.sin(() => bola(m, BLANCO, 6 * l, 12, cara(6, 12) - 0.1, 2.4, 2.6, 1.1, { ry: 0.7 * l, n: 12, k: 8 })); ojo(m, 6.2 * l, 12, cara(6, 12) + 0.5, 1.7, 0.7 * l); rubor(m, 7 * l, 8.6, cara(7, 8.6) + 0.2, 0.9 * l, 1.5); }
      });
      const alas = [-1, 1].map((l) => pieza(cuerpo, [6 * l, 5, 2], (m) => m.en({ x: 5 * l, y: 5, z: 1, rz: -1.5 * l }, () => { hoja(m, 37, [[0, 4.4], [0.25, 6.6], [0.6, 4.8], [0.88, 2.2], [1, 0]], 1.5, (_x, q) => (q > 29 ? NOCHE : q < 6 ? BLANCO : '#a9bccd'), { ry: Math.PI / 2 * l, n: 18 }); })));
      alas.forEach((o) => { o.rotation.order = 'ZYX'; });
      const pies = pieza(cuerpo, [0, -5, 1], (m) => { for (const l of [-1, 1]) for (const a of [-0.45, 0.45]) m.tubo([[3.4 * l, -4, 1], [3.4 * l, -8.6, 2], [3.4 * l + Math.sin(a) * 4, -9.6, 2 + Math.cos(a) * 4]], 0.9, '#ffb531', { n: 6, tramos: 5 }); });
      return { cuerpo, cabeza, alas, pies, x, y, z, k };
    };
    const tres = [[0, 78, 0, 1.25], [-52, 62, -34, 1.05], [40, 52, -44, 1.05]].map(([x, y, z, k]) => uno(obj, x, y, z, k));
    const suelto = ({ cuerpo, cabeza, alas, pies, k }, q, t, i, talla) => {
      cuerpo.scale.setScalar(q.fuera ? 0.001 : k); if (q.fuera) return;
      const v = q.vuela, quieto = 1 - v, plana = 1 - q.bate, golpe = Math.sin(t * 11 + i * 1.7), come = q.hace === 'come' ? q.k * quieto : 0, u = rato(t, i * 1.3, 3.1, 1.9), pica = come * (u ? paso(0, 0.2, u) * (1 - paso(0.8, 1, u)) * (0.7 + 0.3 * Math.cos(t * 12)) : 0), aire = q.salto ? Math.sin(Math.PI * q.salto) : 0, para = mezcla(-0.34, -0.1, come) * quieto + 0.6 * pica - 0.7 * q.frena * v;
      cuerpo.position.set(q.x / talla, (q.y + 0.3 * k * (quieto + 1.4 * q.frena * v) + 0.05 * v * -golpe * q.bate) / talla, q.z / talla); cuerpo.rotation.set(q.rx + para, q.ry, q.rz, 'YXZ');
      cabeza.rotation.set(-para * 0.8 + 0.9 * pica - 0.2 * q.rx, 0.75 * otea(t, i * 2.1, 2.6) * quieto * (1 - come), 0.2 * otea(t, i * 3.3 + 1, 3.7) * quieto); pies.scale.setScalar(Math.max(0.001, quieto));
      alas.forEach((o, j) => { const l = j ? 1 : -1, abre = Math.max(v, 0.3 * aire); o.quaternion.setFromEuler(GIRO.set(-1.2 * (1 - abre), 1.42 * l * (1 - abre), l * abre * (mezcla(0.95 * golpe, 0.2, plana) + 0.1), 'ZYX')).premultiply(BAJA.setFromAxisAngle(EJE_X, -0.1 * (1 - abre))); });
    };
    return (t, f, { aves, talla = 1 } = {}) => {
      if (aves) { tres.forEach((q, i) => suelto(q, aves[i], t, i, talla)); return; }
      const a = -t * 0.42 - f;
      tres.forEach(({ cuerpo, alas, pies, x, y, z, k }, i) => {
        pies.scale.setScalar(0.001); const b = a + i * 0.42, R = 96 + (i - 1) * 16; cuerpo.position.set(Math.cos(b) * R + x * 0.1, y + 7 * Math.sin(t * 1.1 + i * 2), Math.sin(b) * R * 0.62 + z * 0.1); cuerpo.scale.setScalar(k); cuerpo.rotation.set(0, Math.atan2(Math.sin(b) * R, -Math.cos(b) * R * 0.62), 0.24, 'YXZ');
        const plana = paso(0.2, 0.6, Math.sin(t * 0.7 + i * 1.9)), w = mezcla(0.75 * Math.sin(t * 10 + i * 1.7), 0.16, plana); alas.forEach((o, j) => { o.rotation.z = (j ? 1 : -1) * w; });
      });
    };
  },
  // El garrobo: iguana verde del mangle. Toma el sol y sube y baja la cabeza.
  garrobo({ obj, pieza }) {
    const V = '#46b07f', O = '#1f6f68', L = '#d9ecb4', C = '#ff9d5c';
    const cuerpo = pieza(obj, [0, 20, 0], (m) => {
      m.tubo([[0, 14, -34], [0, 18, -17], [0, 24, 4], [0, 32, 16], [0, 41, 22]], tabla([[0, 9], [0.3, 17.4], [0.6, 17], [0.85, 12], [1, 11]]), (_x, _y, z) => (Math.sin(z * 0.36 + 1) > 0.74 && z < 12 ? O : V), { n: 20, tramos: 36 });
      m.sin(() => m.tubo([[0, 13, -12], [0, 20, 8], [0, 31, 20]], tabla([[0, 9], [0.5, 14.4], [1, 10]]), L, { n: 16, tramos: 12 }));
      // La cresta: puntas altas en la nuca, cada vez más bajas hacia la cola.
      for (let i = 0; i < 11; i++) { const q = i / 10, z = mezcla(15, -36, q), y = mezcla(52, 21, q ** 0.66), h = 13 * (1 - q * 0.68); hoja(m, h, [[0, 2.6], [0.4, 2.2], [1, 0]], 1.1, [C, '#ffd08a'], { y: y - 3 + 3.4 * (1 - q), z: z - 6 * (1 - q), rx: -0.5, ry: Math.PI / 2, n: 5, lleno: 1 }); }
    });
    const PATAS = [[-1, 1, 0], [1, 1, 0.5], [-1, 0, 0.5], [1, 0, 0]].map(([l, del, w]) => ({ l, w, g: pieza(cuerpo, del ? [11 * l, 21, 9] : [12 * l, 15, -25], (m) => {
      if (del) m.tubo([[11 * l, 22, 8], [24 * l, 19, 10], [25 * l, 4, 15]], (t) => mezcla(6, 3.8, t), V, { n: 12, tramos: 10 }); else m.tubo([[12 * l, 15, -26], [27 * l, 17, -22], [28 * l, 4, -28]], (t) => mezcla(7.6, 4, t), V, { n: 12, tramos: 10 });
      const [cx, cz] = del ? [25, 15] : [28, -28]; for (const k of [-1, 0, 1]) { const a = (0.35 + k * 0.5) * l; m.tubo([[cx * l, 2.6, cz], [cx * l + Math.sin(a) * 9, 1.4, cz + Math.cos(a) * 9]], (t) => mezcla(2.7, 1.1, t), O, { n: 7, tramos: 3 }); }
    }) }));
    const cola = pieza(cuerpo, [0, 14, -34], (m) => m.tubo([[0, 14, -30], [2, 9, -52], [14, 6, -72], [34, 4, -82], [54, 3.6, -78]], (t) => mezcla(9.8, 1.5, t ** 0.8), (_x, _y, _z, i) => (Math.floor(i / 65) % 2 ? O : V), { n: 12, tramos: 40 }));
    const cabeza = pieza(cuerpo, [0, 40, 20], (m) => {
      const cara = enBola(0, 49, 29, 14.6, 12.6, 17.4); bola(m, V, 0, 49, 29, 14.6, 12.6, 17.4, { n: 28, k: 18 }); bola(m, '#6cc79a', 0, 46, 42, 8.6, 6.4, 6.4, { n: 18, k: 12 });
      // La papada, que abre como abanico, y la escama redonda de la mejilla.
      m.en({ y: 40, z: 28, rx: 2.72 }, () => hoja(m, 22, [[0, 11], [0.35, 10], [0.75, 6], [1, 0]], 2.2, [L, C], { ry: Math.PI / 2, n: 12 }));
      for (const l of [-1, 1]) { bola(m, '#eaf6cf', 12.6 * l, 44, 22.6, 3, 4.4, 4.4, { n: 14, k: 10 }); linea(m, [[0, 43.6, 48.2], [5 * l, 43.4, 46.2], [10 * l, 44, 39.6], [12.6 * l, 46.6, 33]], 0.55, O); m.sin(() => bola(m, O, 2.6 * l, 49, 47.4, 0.8, 0.6, 0.5, { n: 8, k: 6 })); rubor(m, 11.6 * l, 47.4, cara(11.6, 47.4) + 0.3, 1.0 * l, 2.3); }
    });
    const ojos = pieza(cabeza, [0, 54, 36], (m) => { for (const l of [-1, 1]) { m.sin(() => bola(m, '#ffd45e', 9.4 * l, 54.4, 37.2, 4.4, 4.8, 2.2, { ry: 0.74 * l, n: 14, k: 10 })); ojo(m, 10 * l, 54.4, 38.4, 3.2, 0.74 * l); } });
    return (t, f, { anda = 0, zanco = 0, zancada = 34 } = {}) => {
      const u = rato(t, f, 9, 2.4) * (anda > 0.02 ? 0 : 1), w = zanco * 2 * Math.PI; cabeza.rotation.set(u ? 0.26 * Math.sin(u * 6.2832 * 3) : 0, 0.35 * otea(t, f, 7) * (u ? 0.2 : 1) * (1 - anda) - 0.16 * anda * Math.sin(w), 0);
      cuerpo.rotation.y = 0.13 * anda * Math.sin(w); cola.rotation.y = 0.12 * Math.sin(t * 0.8 + f) * (1 - anda) - 0.4 * anda * Math.sin(w - 0.8);
      for (const { l, w: d, g } of PATAS) { const p = zanco + d - Math.floor(zanco + d), s = p < 0.5 ? 1 - 4 * p : -Math.cos((p - 0.5) * 2 * Math.PI); g.rotation.set(0, -l * anda * Math.asin(Math.min(0.9, zancada / 4 / 13.5) * s), l * 0.42 * anda * (p < 0.5 ? 0 : Math.sin((p - 0.5) * 2 * Math.PI))); }
      cuerpo.scale.y = 1 + 0.01 * Math.sin(t * 1.6 + f); parpadea(ojos, t, f);
    };
  },
  // El cusuco: cangrejo ermitaño, con su casa a cuestas.
  cusuco({ obj, pieza }) {
    const R = '#f07a4a', O = '#c4502f', L = '#ffd9b4', LILA = '#8f7bd6';
    const cuerpo = pieza(obj, [0, 24, 0], (m) => {
      // El caracol: una vuelta tras otra, cada vez más chica, hacia arriba y atrás.
      const n = 46, E = Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = -1.2 + t * 6.2832 * 2.5, r = 17.5 * (1 - t) ** 0.95, q = t ** 0.86; return [Math.cos(a) * r + 6 * q, 33 + 45 * q + Math.sin(a) * r * 0.62, -12 - 38 * q + Math.sin(a) * r * 0.76]; });
      m.tubo(E, (t) => 21 * (1 - t) ** 0.78 + 1.2, (_x, _y, _z, i) => { const s = i % 17, v = Math.floor(i / 17); return s < 2 || s > 15 ? '#f0a48e' : (v + s) % 9 < 3 ? '#e58a78' : '#fff0da'; }, { n: 16, tramos: 88 });
      m.pon(new T.TorusGeometry(19, 4.6, 9, 26), ['#ffd2bf', '#fff6e6'], { y: 29, z: 9, rx: -0.2, sy: 0.92 }); // el labio de la boca
      bola(m, O, 0, 27, 8, 16.4, 15, 10);
    });
    const cabeza = pieza(cuerpo, [0, 26, 14], (m) => {
      const cara = enBola(0, 27, 21, 17, 13.6, 14); bola(m, R, 0, 27, 21, 17, 13.6, 14, { n: 26, k: 18 }); m.sin(() => bola(m, L, 0, 21, 24.6, 11, 7, 10, { n: 18, k: 12 }));
      for (const l of [-1, 1]) { m.tubo([[7 * l, 37, 24], [8.6 * l, 45, 28], [9 * l, 50, 30]], (t) => mezcla(3.4, 2.7, t), R, { n: 9, tramos: 6 }); bola(m, R, 9 * l, 52.6, 30, 6, 6, 5.4, { n: 14, k: 10 }); m.tubo([[4 * l, 37, 30], [11 * l, 51, 42], [23 * l, 57, 50], [34 * l, 53, 54]], (t) => 1.15 - 0.7 * t, O, { n: 6, tramos: 14 }); rubor(m, 11.6 * l, 24.4, cara(11.6, 24.4) + 0.2, 0.8 * l, 3); }
      linea(m, [-5, -2.6, 0, 2.6, 5].map((x) => [x, 23 + 0.08 * x * x, 34 - 0.09 * x * x + 0.8]), 0.6);
    });
    const ojos = pieza(cabeza, [0, 52.6, 33], (m) => { for (const l of [-1, 1]) ojo(m, 9.6 * l, 53, 34.6, 3.9, 0.2 * l); });
    // La tenaza grande, lila; la otra, chica y roja.
    const manos = [[-1, 1.0, R, O], [1, 1.42, LILA, '#6b58b4']].map(([l, k, c, c2]) => pieza(cuerpo, [14 * l, 20, 20], (m) => { m.tubo([[13 * l, 20, 18], [25 * l, 16, 28], [23 * l, 15, 38]], (t) => 4.4 * k ** 0.5, c, { n: 10, tramos: 8 }); m.en({ x: 22 * l, y: 15, z: 40, ry: -0.42 * l, s: k }, () => { bola(m, c, 0, 0, 5, 7, 8, 9.4, { n: 18, k: 12 }); for (const [y, g, q] of [[3.4, -0.34, 1], [-3.2, 0.3, 0.86]]) hoja(m, 15 * q, [[0, 4.6], [0.4, 4.2], [0.8, 2], [1, 0]], 3, [c, '#fff3e0'], { y, z: 10, rx: Math.PI / 2 + g, n: 9 }); m.sin(() => bola(m, c2, 0, 5.4, 4, 4, 2.2, 5, { n: 10, k: 6 })); }); }));
    const PATAS = [[-1, 12, 0], [1, 12, 0.5], [-1, 0, 0.5], [1, 0, 0]].map(([l, z, w]) => ({ l, w, g: pieza(obj, [15 * l, 22, z], (m) => { m.tubo([[13 * l, 22, z], [28 * l, 27, z + 3], [38 * l, 13, z + 5], [41 * l, 1.4, z + 7]], (t) => mezcla(4.4, 1.3, t), (_x, y) => (y < 7 ? L : Math.abs(y - 18) < 2.4 ? O : R), { n: 9, tramos: 16 }); }) }));
    return (t, f, { anda = 0, zanco = 0, zancada = 30, escarba, huele = 0 } = {}) => {
      const u = rato(t, f, 8, 4), k = escarba ?? paso(0, 0.2, u) * (1 - paso(0.8, 1, u)), w = zanco * 2 * Math.PI;
      cabeza.rotation.set(0.12 * k + 0.12 * huele, 0.3 * otea(t, f) * (1 - k) * (1 - anda), 0.05 * Math.sin(t * 1.4)); cuerpo.position.y = 24 + 1.4 * anda * Math.abs(Math.sin(w)); cuerpo.rotation.set(0.06 * k + 0.03 * huele, 0, 0.07 * anda * Math.sin(w));
      manos.forEach((h, i) => { h.rotation.set(0.3 * k * Math.sin(t * 9 + i * 3.1) + 0.1 * Math.sin(t * 1.3 + i), (i ? 1 : -1) * 0.12 * Math.sin(t * 0.9 + i), 0); });
      for (const { l, w: d, g } of PATAS) { const [a, alza] = pisada(zanco + d, 22, zancada); g.rotation.set(0, -l * a * anda, l * 0.5 * alza * anda); }
      parpadea(ojos, t, f);
    };
  },
  // La rana: cangrejo rojo de las piedras. Brinca de roca en roca y hace burbujas.
  rana({ obj, pieza }) {
    const R = '#e6483a', O = '#a82a36', L = '#ffe2bd', A = '#5fb4d8';
    const cuerpo = pieza(obj, [0, 22, 0], (m) => {
      const g = new T.SphereGeometry(1, m.redondo(30), m.redondo(18)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.10 * z; p.setXYZ(i, x * 31 * k, (y > 0 ? y * 15 : y * 11) + 25, z * 23); } g.computeVertexNormals();
      m.pon(g, (x, y, z) => (y < 21.6 ? L : Math.sin(x * 0.42 + z * 0.2) * Math.sin(z * 0.5) > 0.5 ? '#ff8a6a' : R)); m.sin(() => { for (const [x, z, r] of [[-12, -4, 3.4], [13, -7, 2.8], [2, -13, 2.6], [-4, 5, 2]]) bola(m, '#ffc4a0', x, 39.4 - 0.012 * (x * x + z * z), z, r, 1, r, { n: 10, k: 6 }); });
      linea(m, Array.from({ length: 9 }, (_, i) => { const x = -10 + i * 2.5; return [x, 25 + 0.05 * x * x, 23.4 - 0.018 * x * x + 1.2]; }), 0.7, O); for (const l of [-1, 1]) { m.tubo([[9 * l, 34, 17], [10.4 * l, 43, 20]], 3, R, { n: 9, tramos: 4 }); bola(m, R, 10.6 * l, 46.4, 20.4, 6.4, 6.4, 5.8, { n: 16, k: 10 }); rubor(m, 17 * l, 28.4, 20.6, 0.75 * l, 3.2); }
    });
    const ojos = pieza(cuerpo, [0, 46.6, 24], (m) => { for (const l of [-1, 1]) { m.sin(() => bola(m, '#fffbe8', 11 * l, 46.8, 24, 4.8, 5, 3, { ry: 0.2 * l, n: 14, k: 10 })); ojo(m, 11.2 * l, 46.8, 26, 3.5, 0.2 * l); } });
    const manos = [-1, 1].map((l) => pieza(cuerpo, [22 * l, 24, 14], (m) => { m.tubo([[20 * l, 24, 14], [34 * l, 25, 22], [33 * l, 29, 32]], 4.6, R, { n: 10, tramos: 8 }); m.en({ x: 31 * l, y: 33, z: 35, ry: -0.5 * l, rx: -0.35 }, () => { bola(m, R, 0, 0, 4, 7.4, 8.6, 9, { n: 18, k: 12 }); for (const [y, q, k] of [[3.6, -0.36, 1], [-3.4, 0.32, 0.86]]) hoja(m, 15 * k, [[0, 4.8], [0.4, 4.4], [0.8, 2.1], [1, 0]], 3.2, [R, '#fff3e0'], { y, z: 9, rx: Math.PI / 2 + q, n: 9 }); m.sin(() => bola(m, A, 0, 5.8, 3, 4, 2.2, 4.6, { n: 10, k: 6 })); }); }));
    const patas = [-1, 1].flatMap((l) => [[0, [6, -8]], [1, [-1, -15]]].map(([w, Z]) => ({ l, w, g: pieza(cuerpo, [24 * l, 23, -4], (m) => { for (const z of Z) m.tubo([[24 * l, 23, z * 0.8], [37 * l, 33, z * 1.35], [46 * l, 17, z * 1.75], [49 * l, 1.2, z * 2]], (t) => mezcla(4, 1.1, t), (_x, y) => (y < 8 ? A : Math.abs(y - 26) < 2 ? O : R), { n: 8, tramos: 14 }); }) })));
    const burbujas = pieza(cuerpo, [0, 24, 25], (m) => m.sin(() => { for (const [x, y, z, r] of [[-3, 22, 27, 3.4], [3.4, 21, 27, 2.7], [0, 25.6, 28.4, 2.5], [-6.4, 25, 26, 1.9], [6.8, 24.6, 26, 2.1], [1.6, 18.4, 27, 2]]) bola(m, '#eefcff', x, y, z, r, r, r, { n: 10, k: 8 }); }));
    return (t, f, { salto = 0, calla = 0 } = {}) => {
      const u = rato(t, f, 6, 3) * (1 - calla), k = u ? Math.sin(Math.PI * u) : 0, s = salto ? Math.sin(Math.PI * salto) : 0, i = salto ? Math.sin(2 * Math.PI * salto) : 0;
      burbujas.scale.setScalar(Math.max(0.001, k * (0.86 + 0.14 * Math.sin(t * 7)))); cuerpo.rotation.set(-0.24 * i, 0.12 * otea(t, f, 5) * (1 - s), 0.03 * Math.sin(t * 1.7)); cuerpo.position.y = 22 + 0.8 * Math.sin(t * 2.2 + f) - 5 * paso(0, 0.12, salto) * (1 - paso(0.12, 0.3, salto));
      manos.forEach((h, j) => { h.rotation.set(-0.5 * k * Math.abs(Math.sin(t * 2.6 + j * 1.6)) - 0.3 * s, (j ? 1 : -1) * 0.1 * Math.sin(t * 1.1 + j), 0); }); patas.forEach(({ l, w, g }) => { g.rotation.set(0, 0.1 * s * (w ? 1 : -1), l * (-0.38 * s + 0.04 * Math.sin(t * 1.8 + w * 2))); }); parpadea(ojos, t, f);
    };
  },
  // El conejo: nutria. Se para derecha a mirar y come una almeja con las manos.
  conejo({ obj, pieza }) {
    const C = '#9a6a4c', O = '#6f4836', L = '#ffe7c8';
    const cola = pieza(obj, [0, 9, -20], (m) => m.tubo([[0, 10, -16], [0, 7, -34], [5, 5, -52], [14, 4.4, -68]], (t) => mezcla(10, 2.4, t ** 0.9), C, { n: 12, tramos: 11 }));
    const cuerpo = pieza(obj, [0, 4, -4], (m) => { m.torno(suave([[0, 0], [18, 2], [22.6, 12], [21.4, 27], [17, 43], [13.4, 54], [0, 58]], 13), C, { z: -6, sz: 0.92, n: 22 }); m.sin(() => bola(m, L, 0, 32, 3.6, 13, 21, 12.6)); for (const l of [-1, 1]) { bola(m, C, 15.4 * l, 11, -1, 9.4, 11.4, 13, { n: 16, k: 10 }); bola(m, O, 14.6 * l, 3, 14.6, 8, 3, 10, { ry: 0.25 * l, n: 14, k: 8 }); } });
    const manos = pieza(cuerpo, [0, 40, 5], (m) => { for (const l of [-1, 1]) { m.tubo([[13 * l, 43, 3], [16.6 * l, 34, 11], [8.6 * l, 33, 19.6]], (t) => mezcla(5.4, 4.2, t), C, { n: 9, tramos: 7 }); bola(m, O, 6.6 * l, 33.6, 21, 4.4, 4, 4.2, { n: 10, k: 7 }); } });
    const almeja = pieza(manos, [0, 36, 23], (m) => { for (const s of [-1, 1]) m.en({ y: 36, z: 22.6, rx: 0.42 * s }, () => m.torno([[0.1, 2.6 * s], [5, 2 * s], [7.6, 0.2 * s], [6.6, 0]], (x, _y, z) => (Math.sin(Math.atan2(z, x) * 9) > 0.2 ? '#f9b7a6' : '#fff3e0'), { n: 16 })); });
    const cabeza = pieza(cuerpo, [0, 53, 0], (m) => {
      const cara = enBola(0, 68, 5, 19.4, 16, 17.6); bola(m, C, 0, 68, 5, 19.4, 16, 17.6, { n: 24, k: 15 });
      for (const l of [-1, 1]) { bola(m, C, 16.6 * l, 77.6, 2, 5, 5.4, 3.6, { n: 11, k: 7 }); m.sin(() => bola(m, '#e8a084', 16.6 * l, 77.4, 4.2, 2.8, 3.2, 1.8, { n: 10, k: 8 })); bola(m, L, 5.4 * l, 61.6, 20.2, 7.6, 6.2, 5.8, { n: 14, k: 9 }); rubor(m, 14 * l, 62.6, cara(14, 62.6) + 0.2, 0.75 * l, 3.2); for (const k of [0, 1]) linea(m, [[8.6 * l, 62.4 - k * 2, 24.6], [16 * l, 63.4 - k * 3.4, 24.6], [23 * l, 65 - k * 5, 22.4]], 0.34, '#fff8ea'); }
      m.sin(() => bola(m, L, 0, 57.6, 15.6, 9, 5, 8.4, { n: 16, k: 10 })); m.sin(() => { bola(m, TINTA, 0, 66, 25.4, 4, 2.9, 2.4, { n: 14, k: 10 }); bola(m, '#ffffff', -1.2, 67.2, 27.2, 1.1, 0.6, 0.5, { n: 8, k: 6 }); }); linea(m, [[0, 63.6, 26.6], [0, 61.4, 26.2]], 0.45); for (const l of [-1, 1]) linea(m, [[0, 61.4, 26.2], [2.4 * l, 60, 25.8], [5 * l, 60.6, 25]], 0.45);
    });
    const ojos = pieza(cabeza, [0, 71.4, 17], (m) => { for (const l of [-1, 1]) ojo(m, 9.4 * l, 71.4, enBola(0, 68, 5, 19.4, 16, 17.6)(9.4, 71.4) - 0.3, 3.8, 0.5 * l); });
    return (t, f, { salto, come, alerta = 0, agacha = 0 } = {}) => {
      const r = rato(t, f, 7, 3.6), roe = come ?? (salto === undefined ? paso(0, 0.12, r) * (1 - paso(0.88, 1, r)) : 0), s = salto ? Math.sin(Math.PI * salto) : 0, i = salto ? Math.sin(2 * Math.PI * salto) : 0, c = salto ? 1 : 0.0, g = Math.max(c, agacha);
      // Corre arqueando el lomo, tendida; parada se estira como si se asomara.
      cuerpo.rotation.x = 1.2 * g - 0.4 * i - 0.1 * alerta; cuerpo.position.y = 4 + 11 * g; cuerpo.scale.set(1 - 0.03 * alerta, 1 + 0.07 * alerta + 0.012 * Math.sin(t * 2.6 + f) + 0.08 * s, 1); cabeza.rotation.set(-1.0 * g + 0.2 * roe + 0.03 * roe * Math.sin(t * 13), 0.5 * otea(t, f, 3) * (1 - roe) * (1 - g) + 0.35 * alerta * Math.sin(t * 0.9), 0);
      manos.rotation.x = -0.34 * roe - 0.05 * roe * Math.sin(t * 13) + 0.5 * g - 0.7 * s; almeja.scale.setScalar(Math.max(0.001, 1 - g)); cola.rotation.set(-0.12 * g - 0.26 * i, 0.22 * Math.sin(t * 1.4 + f) * (1 - g), 0); cola.position.set(0, 9 + 6 * g, -20 - 6 * g); parpadea(ojos, t, f);
    };
  },
  // La ardilla: mapache del mangle, con su almendra de playa.
  ardilla({ obj, pieza }) {
    const G = '#a39aa4', O = '#4b4257', L = '#fff0dc';
    const cola = pieza(obj, [0, 8, -14], (m) => m.tubo([[0, 7, -12], [0, 11, -28], [2, 26, -40], [6, 45, -42], [9, 58, -36]], tabla([[0, 6], [0.2, 10], [0.6, 12], [0.9, 9], [1, 3]]), (_x, _y, _z, i) => (Math.floor(i / 60) % 2 ? O : G), { n: 14, tramos: 32 }));
    const cuerpo = pieza(obj, [0, 2, 0], (m) => { m.torno(suave([[0, 0], [18, 2], [22, 11], [20, 25], [15, 39], [10.4, 47], [0, 51]], 13), G, { z: -2, sz: 0.94, n: 24 }); m.sin(() => bola(m, L, 0, 24, 6.4, 13, 17.6, 12.6)); for (const l of [-1, 1]) { bola(m, G, 15.4 * l, 11, 2, 9.4, 11.4, 13.4); bola(m, O, 12.8 * l, 3.2, 15, 6.2, 3.4, 9.6); } });
    const manos = pieza(cuerpo, [0, 34, 6], (m) => { for (const l of [-1, 1]) { m.tubo([[12.6 * l, 38, 5], [15.4 * l, 30, 13], [8.4 * l, 31, 20.5]], (t) => mezcla(5.4, 4, t), G, { n: 10, tramos: 10 }); bola(m, O, 6.6 * l, 31.6, 21.6, 4.2, 3.8, 3.9, { n: 14, k: 10 }); } });
    const almendra = (m, y, z, k) => { bola(m, '#8db84e', 0, y, z, 5.6 * k, 7.6 * k, 5 * k, { n: 16, k: 12 }); m.sin(() => bola(m, '#e2674a', 2 * k, y + 1.4 * k, z + 1.6 * k, 3.9 * k, 5.2 * k, 3.6 * k, { n: 12, k: 8 })); }, bellota = pieza(manos, [0, 34, 23], (m) => almendra(m, 33, 23.6, 1));
    const cabeza = pieza(cuerpo, [0, 46, 0], (m) => {
      const cara = enBola(0, 62, 4, 21, 17, 17.6); bola(m, G, 0, 62, 4, 21, 17, 17.6, { n: 28, k: 18 });
      for (const l of [-1, 1]) { bola(m, G, 14.4 * l, 77, 1, 6.6, 7, 4.2, { n: 16, k: 10 }); m.sin(() => { bola(m, L, 14.6 * l, 77, 3.2, 4.4, 4.8, 2.6, { n: 12, k: 8 }); bola(m, O, 14.6 * l, 76.6, 4.4, 2.8, 3.2, 2, { n: 10, k: 8 }); }); m.sin(() => bola(m, L, 9.6 * l, 70.8, 15.4, 8.4, 4.6, 5, { ry: 0.5 * l, rz: 0.25 * l, n: 16, k: 10 })); m.sin(() => bola(m, O, 9.8 * l, 63.8, 14.8, 9.6, 5.8, 6.6, { ry: 0.55 * l, rz: 0.3 * l, n: 18, k: 12 })); m.sin(() => bola(m, L, 11.4 * l, 55.6, 12.6, 8, 5.4, 6.6, { ry: 0.4 * l, n: 14, k: 10 })); rubor(m, 15.6 * l, 56.4, cara(15.6, 56.4) + 1.0, 0.75 * l, 2.8); }
      bola(m, L, 0, 56, 19.4, 7.2, 5.6, 6.4); m.sin(() => bola(m, TINTA, 0, 59.6, 25, 3.1, 2.3, 2, { n: 12, k: 8 })); for (const l of [-1, 1]) linea(m, [[0, 57.4, 26], [0, 54.4, 25.8], [2.2 * l, 53.1, 25.5], [4.6 * l, 53.6, 24.6]], 0.45);
    });
    const ojos = pieza(cabeza, [0, 64.4, 18], (m) => { for (const l of [-1, 1]) ojo(m, 9.8 * l, 64.4, 20.4, 3.6, 0.5 * l); }), enBoca = pieza(cabeza, [0, 53, 26], (m) => almendra(m, 52, 29.4, 0.8));
    return (t, f, { corre: c = 0, salto = 0, come, busca = 0, lleva = 1 } = {}) => {
      const r = rato(t, f, 6, 3.4), roe = come ?? paso(0, 0.12, r) * (1 - paso(0.88, 1, r)), i = salto ? Math.sin(2 * Math.PI * salto) : 0, s = salto ? Math.sin(Math.PI * salto) : 0, g = Math.max(c, busca), echa = 0.92 * g - 0.3 * i * c;
      manos.rotation.x = -0.36 * roe - 0.05 * roe * Math.sin(t * 17) + 0.5 * g - 0.6 * s * c + 0.22 * busca * Math.sin(t * 15); bellota.scale.setScalar(Math.max(0.001, lleva * (1 - c))); enBoca.scale.setScalar(Math.max(0.001, lleva * c)); cabeza.rotation.set(0.16 * roe + 0.03 * roe * Math.sin(t * 17) - 0.7 * c + 0.1 * busca, (1 - roe) * (1 - g) * 0.5 * otea(t, f), 0);
      cola.rotation.set(0.06 * Math.sin(t * 1.6 + f) - 0.7 * c - 0.3 * busca - 0.3 * i * c, 0, 0.12 * Math.sin(t * 1.1 + f) + 0.12 * busca * Math.sin(t * 6)); cuerpo.position.y = 2 + 13 * g; cuerpo.rotation.x = echa; if (g) cola.position.set(0, cuerpo.position.y + 6 * Math.cos(echa) + 14 * Math.sin(echa), 6 * Math.sin(echa) - 14 * Math.cos(echa)); else cola.position.set(0, 8, -14); cuerpo.scale.set(1, 1 + 0.012 * Math.sin(t * 3 + f) + 0.1 * s * c, 1); parpadea(ojos, t, f);
    };
  },
};
/** La venada y su cría: espátula rosada y su pichón, más claro. Barren el agua baja con el pico, de lado a lado. */
function espatula(a, cria = false) {
  const R = cria ? '#ffe3e2' : '#ffa3b5', F = cria ? '#ffc2c8' : '#ff7d95', X = cria ? '#ffb3bc' : '#ee5069', N = cria ? '#fff3ea' : '#fff6ee', d = cria ? 10 : 0;
  return aveDeCosta(a, {
    pata: { x: 7, alto: 34 - d * 0.4, r: 1.8, color: cria ? '#c98a8a' : '#e25f6c', dedo: 10 }, cuerpo: { eje: [[0, 51 - d * 0.4, -29], [0, 46 - d * 0.4, -14], [0, 44 - d * 0.4, 1], [0, 48 - d * 0.4, 14]], r: [[0, 5], [0.28, 15.6], [0.58, 18.4], [0.85, 14.6], [1, 9.4]], color: R },
    cola: (m) => colaCorta(m, 0, 50 - d * 0.4, -26, 14, 0.1, cria ? [R, F] : ['#ffb057', '#ff9a4a']), ala: { en: [14.4, 48 - d * 0.4, 10], largo: 41, ancho: 11, color: F, pinta: (_x, y) => (y > 6 && y < 15 ? X : F), abierta: [R, X, F], k: 1 },
    cuello: { gira: [0, 48 - d * 0.4, 11], eje: [[0, 47 - d * 0.4, 10], [0, 56 - d * 0.5, 21], [0, 66 - d * 0.7, 21], [0, 74 - d, 16]], r: [[0, 9.8], [0.35, 6.8], [0.7, 5.8], [1, 6.2]], color: (_x, y) => (y < 53 - d * 0.5 ? R : N) },
    cabeza: { gira: [0, 74 - d, 15], ojo: [cria ? 8 : 7.2, 79.6 - d, 22.2, cria ? 3.4 : 2.8, 0.66], aro: cria ? '#fff8ec' : '#ff8a6a', haz: (m) => {
      const r = cria ? 11.4 : 10.4; bola(m, cria ? N : '#f3efd6', 0, 78.6 - d, 16.6, r, r * 0.94, r * 1.04, { n: 24, k: 16 });
      // El pico: una cuchara plana.
      m.en({ y: 77 - d, z: 24, rx: 2.02 }, () => hoja(m, cria ? 27 : 37, [[0, 3.6], [0.3, 3], [0.56, 3], [0.74, 6], [0.88, 8], [0.96, 5.6], [1, 0]], 1.7, (_x, y) => (y < 6 ? '#4a4a58' : Math.sin(y * 0.9) > 0.8 ? '#a89c86' : '#d2c7ae'), { n: 22 })); for (const l of [-1, 1]) rubor(m, 7.6 * l, 74.8 - d, 22, 0.9 * l, 2.4);
    } }, pose: { baja: 1.42, frente: -0.42, echa: 0.28, lanza: 0.5, quieta: true } });
}
Object.assign(HACER, COSTA);
