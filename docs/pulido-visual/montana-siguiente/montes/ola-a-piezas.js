// «La flota detenida» (boceto 56, composición A): barcos parados a distintas alturas, como si todavía subieran la ola. Cada campamento es uno, y el camino va de uno a otro.
const A_ = { ice: ['#e9f7f8', '#bfe3e6'] };
/** Un barco puesto sobre el lomo: `y` cuenta desde el hielo. */
const varado = (m, v, [x, z], o, f) => { const y = altura(x, z) + (o.y ?? 0); ambos(m, v, { x, y, z, ry: o.ry ?? 0, rz: o.rz ?? 0, rx: o.rx ?? 0, s: o.s ?? 1 }, f); };
/** 100 mil: la barca de pesca, sacada al muelle y apuntalada. Se vive en ella: chimenea, ropa tendida y la red secándose. */
function pesquero(m, v, ha, c) {
  muelle(m, c.x - 0.2, c.y + 0.16, c.z - 0.2, 14.4, 6.2, { ry: 0.06 });
  ambos(m, v, { x: c.x - 0.3, y: c.y + 2.35, z: c.z - 0.9, ry: 0.1, rz: 0.03, s: 1.08 }, () => {
    const q = casco(m, { L: 12.4, B: 2.25, H: 2.15, sube: 1.05, C: [ALQ, MOST, MOST, CAL], n: 20 });
    caseta(m, v, ha, { x: -2.9, y: -0.28, w: 3.4, d: 2.7, h: 2.1, pared: ROJA[0], filo: CAL[0], techo: ALQ, halo: 3.4 });
    palo(m, { x: 0.9, y: -0.2, h: 7.4, r: 0.15, bota: 3.6, vela: MOST[2], lado: 1.8 });
    ropa(m, [0.8, 4.7, 0.1], [-2.2, 3.1, 0.8], { n: 4, cae: 0.2, s: 0.82 });
    hileraDeFaroles(m, v, ha, [0.9, 7.1, 0], [5.9, 1.9, 0], { n: 6, cae: 0.4, cada: 3, r: 0.15, brillo: 1.3 });
    for (const x of [1.8, 3.2]) ojoDeBuey(m, v, x, -0.42, q.media(x / 12.4 + 0.5) * 0.93, 0.26);
    // Los puntales que lo tienen derecho.
    for (const x of [-4, -0.6, 2.8]) for (const l of [-1, 1]) m.tubo([[x, -2.2, l * 2.9], [x, -0.5, l * 1.95]], 0.13, PALO[1], { n: 5, tramos: 1 });
    m.caja(9, 0.3, 0.5, PALO[0], { x: -0.6, y: -2.18 });
  });
  // La red en su tendal, dos barriles y las cajas del pescado.
  m.en({ x: c.x + 5.3, y: c.y + 0.24, z: c.z + 1.5, ry: -0.2 }, () => { for (const x of [-1.1, 1.1]) m.cil(0.07, 0.07, 2, PALO[1], { x, y: 1, n: 5 }); m.tubo([[-1.1, 1.9, 0], [1.1, 1.9, 0]], 0.05, PALO[1], { n: 5, tramos: 1 }); for (let i = 0; i < 6; i++) m.tubo([[-1 + i * 0.4, 1.9, 0], [-0.9 + i * 0.36, 0.9, 0.12], [-0.8 + i * 0.32, 0.12, 0.3]], 0.03, VERDE[2], { n: 3, tramos: 3, tapas: false }); for (let i = 0; i < 5; i++) m.esfera(0.13, i % 2 ? ROJA[2] : MOST[0], { x: -0.9 + i * 0.45, y: 1.9, n: 6 }); });
  for (const [x, z, k] of [[-5.6, 1.9, 0], [-4.7, 2.3, 1]]) m.cil(0.4, 0.4, 0.95, [PALO[0], PALO[1]], { x: c.x + x, y: c.y + 0.72, z: c.z + z, n: 10 }).cil(0.43, 0.43, 0.1, k ? LATON : '#4a4a55', { x: c.x + x, y: c.y + 0.72, z: c.z + z, n: 10 });
}
/** El millón: el barco faro. Se ladeó con la ola y su luz sigue prendida, arriba de la torre de hierro. */
function barcoFaro(m, v, ha, t) {
  ambos(m, v, { x: t.x + 0.4, y: t.y + 1.25, z: t.z - 0.9, ry: 0.24, rz: 0.13, rx: 0.03, s: 1.04 }, () => {
    const q = casco(m, { L: 11.6, B: 2.05, H: 2.2, sube: 0.95, C: [ALQ, ROJA, ROJA, CAL], n: 18 });
    caseta(m, v, ha, { x: -3.1, y: -0.28, w: 2.7, d: 2.3, h: 1.75, pared: CAL[0], filo: ROJA[0], techo: ROJA, halo: 2.6 });
    for (const x of [0.4, 2, 3.5]) ojoDeBuey(m, v, x, -0.5, q.media(x / 11.6 + 0.5) * 0.95, 0.26);
    // La torre: cuatro patas de hierro, su balcón, la linterna y el techo de latón.
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.tubo([[0.7 + a * 1.05, -0.3, b * 1.05], [0.7 + a * 0.5, 5.4, b * 0.5]], 0.1, ROJA[1], { n: 5, tramos: 1 });
    for (const [y0, y1, w0, w1] of [[0, 1.8, 1.03, 0.85], [1.8, 3.6, 0.85, 0.68], [3.6, 5.3, 0.68, 0.51]]) for (let i = 0; i < 4; i++) m.en({ x: 0.7, ry: i * 1.571 }, () => m.tubo([[-w0, y0, w0], [w1, y1, w1]], 0.05, ROJA[0], { n: 4, tramos: 1 }).tubo([[-w1, y1, w1], [w1, y1, w1]], 0.05, ROJA[0], { n: 4, tramos: 1 }));
    m.cil(1.15, 1.0, 0.2, ALQ[0], { x: 0.7, y: 5.45, n: 12 }).cil(1.05, 1.05, 0.55, LATON, { x: 0.7, y: 5.85, n: 12, abierto: true });
    m.cil(0.78, 0.78, 0.16, CAL[0], { x: 0.7, y: 5.62, n: 12 }).cil(1.02, 0.12, 0.85, ROJA[0], { x: 0.7, y: 7.55, n: 12 }).esfera(0.2, LATON, { x: 0.7, y: 8.05, n: 8 });
    v.cil(0.62, 0.62, 1.3, '#ffe2a0', { x: 0.7, y: 6.45, n: 12 }); for (let i = 0; i < 6; i++) m.caja(0.06, 1.35, 0.06, ALQ[0], { x: 0.7 + 0.66 * Math.cos(i * 1.047), y: 6.45, z: 0.66 * Math.sin(i * 1.047) });
    ha.push([...enMundo(m, 0.7, 6.5, 0.4), 6.5]);
    ropa(m, [0.1, 2.9, 0.7], [-2, 2.1, 0.9], { n: 3, cae: 0.16, s: 0.75, de: 2 });
  });
  agarra(m, t.x + 0.4, t.z - 0.9, { L: 11, B: 2.1, ry: 0.24, n: 15, s: 0.85, de: 4 });
}
/** El remolcador: se quedó con media cubierta metida en el hielo, la proa al cielo. */
const remolcador = (m, v, ha, p, o) => { varado(m, v, p, o, () => {
  casco(m, { L: 10, B: 2.2, H: 2, sube: 0.95, C: [ALQ, VERDE, VERDE, MOST], n: 16 });
  caseta(m, v, ha, { x: -0.8, y: -0.28, w: 2.7, d: 2.4, h: 2, pared: CAL[0], filo: VERDE[0], techo: VERDE, chimenea: false, halo: 2.8 });
  m.cil(0.5, 0.46, 2.6, MOST[0], { x: -2.9, y: 1.2, n: 12 }).cil(0.52, 0.52, 0.5, ALQ[0], { x: -2.9, y: 2.3, n: 12 }).cil(0.49, 0.49, 0.22, CAL[0], { x: -2.9, y: 1.75, n: 12 });
  for (const x of [-2.4, -0.4, 1.6, 3.2]) m.pon(new T.TorusGeometry(0.42, 0.17, 5, 12), '#3a3640', { x, y: -0.35, z: 2.14 });
  palo(m, { x: 2.4, y: -0.2, h: 3.6, r: 0.09, lado: 1, cae: 1.2 }); farolDeBarco(m, v, ha, 2.4, 3.5, 0, 0.9, 1.6);
}); agarra(m, p[0], p[1], { L: 9.4, B: 2.5, ry: o.ry, n: 14, s: 1, de: 9 }); };
/** Un velero chico, con la vela puesta y tiesa. */
const velero = (m, v, ha, p, o, C, tela) => { varado(m, v, p, o, () => {
  casco(m, { L: 6.4, B: 1.25, H: 1.2, sube: 0.7, C, n: 14, k: 5 });
  m.cil(0.1, 0.07, 7, PALO, { x: 0.5, y: 3.3, n: 6 }).esfera(0.15, LATON, { x: 0.5, y: 6.85, n: 7 }).tubo([[0.5, 0.75, 0], [-2.8, 0.95, 0]], 0.07, PALO[1], { n: 5, tramos: 1 });
  for (const l of [1, -1]) m.pon(...manta(7, 7, (i, j) => { const u = l > 0 ? i / 7 : 1 - i / 7, t = j / 6, w = 3.2 * (1 - t) ** 0.85; return [0.42 - u * w, 0.95 + t * 5.4, l * 0.02 + 0.55 * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, t + 0.15)), tela[Math.floor(j / 2) % tela.length]]; }));
  for (const l of [1, -1]) m.pon(...manta(5, 5, (i, j) => { const u = l > 0 ? i / 5 : 1 - i / 5, t = j / 4; return [0.6 + u * 2.4 * (1 - t), 0.8 + t * 5 + u * (1 - t) * 0.1, l * 0.02 + 0.35 * Math.sin(Math.PI * u) * (1 - t), CAL[j % 2]]; }));
  farolDeBarco(m, v, ha, -2.9, 0.62, 0, 0.8, 1.5);
}); agarra(m, p[0], p[1], { L: 6.2, B: 1.5, ry: o.ry, n: 9, s: 0.6, de: 3 + p[0] }); };
const bote = (m, v, p, o, C) => { varado(m, v, p, o, () => { casco(m, { L: 4.2, B: 0.95, H: 0.8, sube: 0.45, C, n: 10, k: 4 }); for (const x of [-0.9, 0.5]) m.caja(0.32, 0.08, 1.6, PALO[1], { x, y: -0.12 }); m.tubo([[-1.4, 0.1, -0.6], [1.7, 0.25, 0.8]], 0.05, PALO[1], { n: 4, tramos: 1 }); }); agarra(m, p[0], p[1], { L: 4, B: 1.1, ry: o.ry, n: 7, s: 0.42, de: 5 + p[1] }); };
/** La baranda de cabo a los dos lados y, donde el camino va en el aire, los pilotes que lo cargan hasta el hielo. */
function pasarela(m) {
  const N = camino.length, cada = 3, tope_ = 0.86;
  for (const l of [-1, 1]) { let antes = null;
    for (let i = 4; i < N - 3; i += cada) { const c = camino[i], d = orilla(i, l) + 0.06, x = c.p.x + c.w.x * d * l, z = c.p.z + c.w.z * d * l, y = c.p.y + c.k * d * l, s = Math.min(altura(x, z), y) - 0.45;
      m.tubo([[x, s, z], [x, y + tope_, z]], 0.095, PALO[c.p.y > 15 ? 0 : 1], { n: 5, tramos: 1 }).esfera(0.13, CAL[0], { x, y: y + tope_, z, n: 6 });
      if (antes) { const q = [x, y + tope_ - 0.1, z], me = [mezcla(antes[0], q[0], 0.5), mezcla(antes[1], q[1], 0.5) - 0.2, mezcla(antes[2], q[2], 0.5)]; m.tubo([antes, me, q], 0.045, SOGA, { n: 4, tramos: 4, tapas: false }); }
      antes = [x, y + tope_ - 0.1, z]; } }
}
function llegada(m, v, ha, b, o) {
  llegadaDeOla(m, v, ha, b, o);
  pesquero(m, v, ha, rellanos.cabana); barcoFaro(m, v, ha, rellanos.torre);
  // La flota: cada barco a su altura, todos mirando hacia arriba, y más chicos cuanto más suben.
  remolcador(m, v, ha, [7.6, 25.4], { y: 0.5, ry: 0.42, rz: 0.42, rx: 0.1, s: 1.1 });
  velero(m, v, ha, [17.6, 9.6], { y: 0.35, ry: 0.34, rz: 0.3, rx: 0.04, s: 1 }, [ALQ, ROJA, ROJA, CAL], [ROJA[0], ROJA[2]]);
  velero(m, v, ha, [-0.6, 17.4], { y: 0.3, ry: 0.5, rz: 0.36, s: 0.95 }, [ALQ, VERDE, VERDE, CAL], [MOST[0], MOST[2]]);
  bote(m, v, [21.2, -1.4], { y: 0.3, ry: 0.4, rz: 0.36, s: 1.05 }, [MOST, CAL, MOST, CAL]); bote(m, v, [13.4, 27.6], { y: 0.25, ry: -0.3, rz: 0.2, rx: 0.3 }, [ROJA, CAL, ROJA, CAL]); bote(m, v, [-12.6, 22.4], { y: 0.25, ry: 0.5, rz: 0.2, s: 1.1 }, [VERDE, CAL, VERDE, CAL]);
  for (const [x, z, s, rz] of [[11.6, 21.4, 0.92, -0.35], [-13.4, 14.6, 1.05, 0.24], [24.4, 1.6, 0.6, -0.3]]) varado(m, v, [x, z], { y: 0.5 * s, rz, rx: 0.14 }, () => boya(m, v, ha, s));
  varado(m, v, [2.2, 31.2], { y: -0.3, rz: 0.5, ry: 0.4 }, () => ancla(m, 1.5)); varado(m, v, [18.6, 22], { y: -0.2, rz: -0.4, ry: 0.2 }, () => ancla(m, 1.15, '#5b4a44'));
}
const ESPALDA = [];
function propio(m, v, ha) {
  propioDeOla(m);
  pasarela(m);
  void v; void ha; void A_;
}
function agüita(G) {
  G.add(laOla(), aurora());
  const d = new Modelo(); ballena(d);
  cardumen(d, [[0.40, 14, 1, '#e8604a'], [0.34, 11, 1.05, '#f0b544'], [0.45, 16.4, 0.85, '#f0b544'], [0.29, 8, 1, '#e8604a'], [0.50, 14.4, 0.9, '#e98a6b'], [0.24, 10.4, 0.9, '#fff1d8'], [0.37, 17.6, 0.8, '#e8604a'], [0.46, 11.6, 0.95, '#fff1d8'], [0.55, 17, 0.75, '#e8604a']]);
  const o = new T.Mesh(d.geometria(), mate({ side: T.DoubleSide }, POR_DENTRO)); o.castShadow = false; o.receiveShadow = true; G.add(o);
}
