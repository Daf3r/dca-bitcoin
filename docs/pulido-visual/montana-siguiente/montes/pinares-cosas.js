// ── Las cosas de la gente de los pinares (boceto 56). Este texto entra en utileria.js: todo en medidas de oso (100 = su altura), apoyado en y = 0. ──
const PP = { tabla: '#a9743f', tabla2: '#6f4526', clara: '#d9a765', crema: '#fff3dc', laca: '#cf4d30', laca2: '#97341f', jade: '#2f8f7e', indigo: '#33507a', papel: '#ffe3a0', papel2: '#ffc65c', bambu: '#d9b56a', bambu2: '#a8823f', hierro: '#4a4f58', hierro2: '#6b727d', te: '#5f8f4a', brote: '#7fc04a', brote2: '#4f8f38', soga: '#d8b377', soga2: '#b98f52', oro: '#e6b04a', tierra: '#6b4a30', agua: '#8fc7d6', pina: '#8c5a36', pinon: '#f3dcae' };
/** Lo que alumbra de una cosa: su papel o su brasa, y el halo. El tamaño del halo va en metros, no en medidas de oso: no se achica con la cosa. */
const luzDeP = (g, haz, lista, c = '#ffb04a', k = 0.45, noche = '#ffc765') => { const v = new Modelo(); haz(v); g.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true, noche })), halos(lista, c, k)); return g; };
const GAJOS = [[0, -0.95], [0.42, -0.94], [0.72, -0.74], [0.95, -0.34], [1, 0], [0.95, 0.34], [0.72, 0.74], [0.42, 0.94], [0, 0.95]];
/** El papel de un farol y, aparte, sus tapas y sus aros. */
const papelDe = (v, x, y, z, r, c, alto = 1) => v.torno(GAJOS.map(([a, b]) => [a * r, b * r * alto]), c, { x, y, z, n: 18 });
const tapasDe = (m, x, y, z, r, c, alto = 1) => { for (const s of [-1, 1]) m.cil(r * 0.46, r * 0.46, r * 0.2, c, { x, y: y + s * r * 0.98 * alto, z, n: 12 }); m.sin(() => { for (const h of [-0.5, 0, 0.5]) { const q = r * Math.sqrt(1 - h * h) * 1.012; m.torno([[q - 0.2, h * r * alto - 0.4], [q + 0.4, h * r * alto], [q - 0.2, h * r * alto + 0.4]], PP.bambu2, { x, y, z, n: 18 }); } }); };
/** Un brasero de barro, con su boca. La brasa va aparte, en lo que alumbra. */
const brasero = (m, x, z, r = 15) => m.torno([[0, 0], [r * 0.7, 0], [r * 0.8, 4], [r, 13], [r * 1.06, 17], [r * 0.9, 17.4], [r * 0.8, 12], [0, 11]], PP.tierra, { x, z, n: 24 }).torno([[r * 0.98, 8], [r * 1.04, 9], [r * 1.0, 10]], PP.crema, { x, z, n: 24 });
const brasaDe = (v, x, z, r = 15) => { for (let i = 0; i < 8; i++) { const a = i * 2.4, q = (0.2 + (i % 3) * 0.24) * r; v.esfera(3.6, i % 2 ? '#ff8a3a' : '#ffb24a', { x: x + cos(a) * q, y: 13.4, z: z + sin(a) * q, sy: 0.6, n: 7 }); } };
const DE_LOS_PINARES = {
  /** La mesita del té: baja, de laca, con la tetera en su brasero, cuatro tazas y dos cojines. */
  teDePinar() {
    const m = new Modelo();
    m.bloque(64, 4.4, 38, PP.laca, { y: 21, r: 1.6 }).bloque(58, 3, 32, PP.laca2, { y: 17.6, r: 1 }); for (const x of [-27, 27]) for (const z of [-14, 14]) m.tubo([[x, 18, z], [x * 1.05, 8, z * 1.08], [x * 1.0, 0, z]], 2.4, PP.laca2, { n: 7, tramos: 6 });
    for (const [x, z, c] of [[-23, 8, PP.crema], [-10, 11, PP.indigo], [6, 11, PP.crema], [20, 8, PP.jade]]) m.torno([[0, 23.4], [3.2, 23.4], [5, 26.8], [5.2, 30.4], [4.4, 30.4], [4, 28], [0, 27.8]], c, { x, z, n: 16 }).cil(4.4, 4.4, 0.6, '#a9c95a', { x, y: 29.2, z, n: 14 });
    m.torno([[0, 23.4], [9.6, 23.4], [11, 25.6], [10, 26], [9, 24.6], [0, 24.6]], PP.bambu, { x: -4, z: -8, n: 22 }); for (const [x, z] of [[-8, -9], [-1, -10], [-4, -5]]) m.esfera(4, '#fffaf0', { x, y: 27.4, z, sy: 0.75, n: 12 });
    brasero(m, 52, 4); m.torno([[0, 17], [7.4, 17], [12.6, 20.6], [13.8, 26], [11.4, 31.4], [7, 34], [0, 34.2]], PP.hierro, { x: 52, z: 4, n: 28 }).torno([[0, 33.6], [6.6, 33.6], [6.8, 35.2], [3, 36.8], [0, 37]], PP.hierro2, { x: 52, z: 4, n: 20 }).esfera(2, PP.oro, { x: 52, y: 38.4, z: 4, n: 10 }).tubo([[42, 28, 4], [41, 40, 4], [47, 46, 4], [57, 46, 4], [63, 40, 4], [62, 28, 4]], 1.5, PP.tabla2, { n: 7, tramos: 24 }).tubo([[52, 24, 15], [52, 27, 22], [52, 33, 25]], (t) => 2.8 - 1.2 * t, PP.hierro, { n: 8, tramos: 10 });
    for (const [x, c] of [[-20, PP.indigo], [18, PP.jade]]) m.torno([[0, 0], [13, 0], [15.4, 2.6], [14, 5.6], [6, 6.6], [0, 6]], c, { x, z: 36, n: 26 }).esfera(1.6, PP.papel2, { x, y: 6.4, z: 36, sy: 0.6, n: 8 });
    return luzDeP(malla(m), (v) => brasaDe(v, 52, 4), [[52, 15, 8, 1.2]], '#ff8a3a', 0.4);
  },
  /** La farolería: un caballete con tres faroles puestos a secar, y en el suelo los aros de bambú y el tarro del engrudo. */
  farolesDePinar() {
    const m = new Modelo(), F_ = [[-34, 58, 12.6, PP.papel], [0, 55, 14.4, '#ff9f6a'], [34, 58, 12.6, PP.papel2]];
    for (const l of [-1, 1]) for (const s of [-1, 1]) m.tubo([[54 * l, 84, 0], [57 * l, 0, 17 * s]], 2.3, PP.bambu, { n: 8, tramos: 3 }); m.cil(2.5, 2.5, 122, PP.bambu, { y: 83, rz: PI / 2, n: 10 }); for (const x of [-46, -16, 14, 44]) m.torno([[2.3, -0.9], [3.3, 0], [2.3, 0.9]], PP.bambu2, { x, y: 83, rz: PI / 2, n: 10 });
    for (const [x, y, r] of F_) { tapasDe(m, x, y, 0, r, PP.laca, 1.05); m.sin(() => m.cil(0.5, 0.5, 82 - y - r, PP.tabla2, { x, y: (82 + y + r) / 2, n: 5 })).cil(0.8, 2.2, r * 0.8, PP.laca, { x, y: y - r * 1.5, n: 8 }); }
    // Los aros, a medio armar, y el tarro con su brocha.
    m.en({ x: -26, z: 24 }, () => { for (let k = 0; k < 6; k++) { const r = [5, 10, 13, 13, 10, 5][k]; m.torno([[r - 0.8, -0.8], [r + 0.8, 0], [r - 0.8, 0.8]], PP.bambu, { y: 2 + k * 4.4, n: 22 }); } for (let i = 0; i < 6; i++) { const a = i * 1.047; m.tubo([5, 10, 13, 13, 10, 5].map((r, k) => [cos(a) * r, 2 + k * 4.4, sin(a) * r]), 0.6, PP.bambu2, { n: 5, tramos: 12 }); } });
    m.torno([[0, 0], [8, 0], [9.6, 6], [8.6, 13], [7.4, 13], [8, 6], [0, 4]], PP.indigo, { x: 12, z: 26, n: 20 }).cil(7.2, 7.2, 0.8, PP.crema, { x: 12, y: 11, z: 26, n: 18 }).tubo([[14, 9, 26], [20, 26, 24]], 1.1, PP.tabla, { n: 6, tramos: 1 });
    return luzDeP(malla(m), (v) => F_.forEach(([x, y, r, c]) => papelDe(v, x, y, 0, r, c, 1.05)), F_.map(([x, y, r]) => [x, y, r * 0.6, r * 0.11]), '#ffb04a', 0.36);
  },
  /** El almácigo: tres bandejas de brotes tiernos y dos baldes de agua con su palo de cargar. */
  almacigoDePinar() {
    const m = new Modelo(), az = semilla(5);
    for (const [x, z, ry] of [[-32, 4, 0.1], [2, -2, -0.06], [36, 5, 0.08]]) m.en({ x, z, ry }, () => {
      m.bloque(31, 6, 23, PP.tabla, { y: 3.4, r: 0.9 }).bloque(28, 1.4, 20, PP.tierra, { y: 6.6, r: 0.5 });
      for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const X = -11.6 + i * 3.9 + (az() - 0.5), Z = -7.6 + j * 3.8 + (az() - 0.5), h = 8 + az() * 3; for (const a of [-0.5, 0.6]) m.tubo([[X, 6.6, Z], [X + a, 7 + h * 0.6, Z + a * 0.6], [X + a * 3.6, 7 + h, Z + a * 2]], (t) => 0.95 - 0.8 * t, (i + j) % 3 ? PP.brote : PP.brote2, { n: 4, tramos: 4 }); }
    });
    for (const x of [-22, 24]) { m.torno([[0, 0], [9.6, 0], [11.6, 18], [10.4, 18], [8.8, 3], [0, 3]], (a, _y, b) => (Math.floor(Math.atan2(b, a) * 3) % 2 ? PP.tabla : PP.clara), { x, z: 30, n: 26 }).cil(10.2, 10.2, 0.8, PP.agua, { x, y: 14.6, z: 30, n: 20 }).torno([[10.6, -1], [11.6, 0], [10.6, 1]], PP.hierro, { x, y: 5, z: 30, n: 24 }).tubo([[x - 11, 17, 30], [x - 7, 29, 30], [x + 7, 29, 30], [x + 11, 17, 30]], 0.8, PP.soga, { n: 6, tramos: 14 }); }
    m.tubo([[-46, 2.4, 45], [0, 2.4, 47], [48, 2.4, 45]], 2.2, PP.bambu, { n: 8, tramos: 8 });
    return malla(m);
  },
  /** El tostador de piñones: el comal sobre su brasero, la esterilla con las piñas y los costalitos. */
  pinonesDePinar() {
    const m = new Modelo(), az = semilla(9), pina = (x, y, z, r, rz) => m.en({ x, y, z, rz }, () => { m.esfera(1, PP.pina, { sx: r * 0.8, sy: r * 1.15, sz: r * 0.8, n: 9 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = -0.8 + i * 0.21, q = r * 0.86 * Math.sqrt(1 - Math.min(0.94, (h * 0.82) ** 2)); m.esfera(1, '#c58c52', { x: cos(a) * q, y: h * r, z: sin(a) * q, sx: r * 0.32, sy: r * 0.2, sz: r * 0.32, n: 5 }); } });
    brasero(m, 0, 0, 20); m.torno([[0, 18], [20, 19], [25, 22.4], [24, 23.4], [18, 20.6], [0, 20]], PP.hierro, { n: 32 }).tubo([[23, 21.6, 6], [38, 25, 11], [50, 27, 15]], 1.7, PP.tabla2, { n: 7, tramos: 6 });
    m.sin(() => { for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 17.4 * Math.sqrt((i + 0.5) / 40); m.esfera(1, i % 3 ? PP.pinon : '#dba866', { x: cos(a) * r, y: 21 + (i % 3) * 0.5, z: sin(a) * r, sx: 2.1, sy: 1.4, sz: 1.4, ry: a, n: 5 }); } });
    m.bloque(52, 1.2, 34, PP.bambu, { x: -52, y: 0.8, z: 6, r: 0.4 }); m.sin(() => { for (let i = 0; i < 9; i++) m.bloque(52, 0.5, 0.8, PP.bambu2, { x: -52, y: 1.5, z: -9 + i * 3.8, r: 0.1 }); }); for (let i = 0; i < 12; i++) pina(-70 + (i % 4) * 12 + az() * 4, 4.6, -4 + Math.floor(i / 4) * 9 + az() * 3, 4.6 + az(), 1.2 + az());
    for (const [x, z, c] of [[46, -8, PP.crema], [58, 5, PP.soga]]) m.torno([[0, 0], [9, 0], [11, 5], [10.4, 14], [6, 18.6], [4, 20], [7.6, 24.4], [6, 24.8], [0, 21]], c, { x, z, n: 20 }).torno([[4, -1], [5.2, 0], [4, 1]], PP.laca, { x, y: 20, z, n: 14 });
    return luzDeP(malla(m), (v) => brasaDe(v, 0, 0, 19), [[0, 14, 12, 1.4]], '#ff8a3a', 0.4);
  },
  /** El papel: la tina de la pulpa y dos tablones donde se secan las hojas, pegadas al sol. */
  papelDePinar() {
    const m = new Modelo();
    m.bloque(48, 20, 30, PP.tabla, { x: -28, y: 13, z: 10, r: 1.4 }).bloque(43, 1.6, 25, '#eef0e6', { x: -28, y: 22.6, z: 10, r: 0.5 }); for (const x of [-48, -8]) m.bloque(4, 24, 32, PP.tabla2, { x, y: 12.4, z: 10, r: 0.8 }); m.tubo([[-42, 24, 8], [-14, 33, 14]], 1.4, PP.bambu, { n: 7, tramos: 1 });
    for (const [x, ry, C] of [[14, 0.16, ['#fffaf0', '#ffe9c4', '#fffaf0']], [54, -0.1, ['#ffd9c0', '#fffaf0', '#dcebd6']]]) m.en({ x, z: -8, ry, rx: -0.2 }, () => { m.bloque(34, 86, 3, PP.clara, { y: 43, r: 0.8 }); for (const y of [6, 80]) m.bloque(36, 3.6, 4, PP.tabla2, { y, r: 0.6 }); C.forEach((c, i) => m.bloque(27, 20.4, 0.8, c, { y: 19 + i * 23.4, z: 1.8, r: 0.2 })); m.tubo([[0, 74, -2], [0, 38, -20], [0, 9, -34]], 1.8, PP.tabla2, { n: 6, tramos: 2 }); });
    return malla(m);
  },
  /** El banco de carpintería: dos caballetes con una viga a medio labrar, su ensamble, las virutas y dos ménsulas terminadas. */
  vigaDePinar() {
    const m = new Modelo();
    for (const x of [-30, 30]) { m.bloque(7, 6, 32, PP.tabla2, { x, y: 27, r: 0.9 }); for (const s of [-1, 1]) for (const l of [-1, 1]) m.tubo([[x + 2 * l, 26, 11 * s], [x + 8 * l, 0, 17 * s]], 2.1, PP.tabla2, { n: 7, tramos: 1 }); }
    m.bloque(104, 12, 13, PP.clara, { y: 36, r: 1.2 }).bloque(12, 6, 13.2, PP.clara, { x: 57, y: 33, r: 0.8 }).bloque(12, 6, 6, PP.clara, { x: -57, y: 36, r: 0.8 }); m.sin(() => { for (const x of [-22, 8, 26]) m.bloque(0.9, 12.2, 13.3, PP.tabla, { x, y: 36, r: 0.1 }); });
    for (const [x, z, ry] of [[-14, 26, 0.4], [14, 29, -0.3]]) m.en({ x, z, ry, y: 6 }, () => { const s = new T.Shape(); s.moveTo(-13, 6); s.lineTo(13, 6); s.lineTo(13, 1); s.quadraticCurveTo(7, 0.6, 5.6, -5.6); s.lineTo(-5.6, -5.6); s.quadraticCurveTo(-7, 0.6, -13, 1); s.closePath(); m.placa(s, 8, x < 0 ? PP.tabla : PP.clara, { bisel: 0.6, curva: 6 }); });
    // Las virutas: rizos delgados, sobre la viga y al pie.
    for (let i = 0; i < 16; i++) { const x = -44 + i * 5.8, en = i % 4 === 0, y0 = en ? 42.6 : 1.4, z = en ? 0 : 8 + (i % 5) * 4; m.tubo(Array.from({ length: 12 }, (_, k) => { const a = k * 0.72 + i; return [x + cos(a) * 3 + k * 0.3, y0 + 1.4 + sin(a) * 1.5, z + sin(a) * 2.4 + k * 0.2]; }), 0.75, i % 2 ? '#f0cf95' : PP.clara, { n: 4, tramos: 16 }); }
    return malla(m);
  },
  /** La carga que espera: fardos, un cajón y dos canastos sobre un tarimón, con el farolito de quien sube de noche. */
  cargaDePinar() {
    const m = new Modelo();
    m.bloque(78, 4, 40, PP.tabla2, { y: 3, r: 0.9 }); for (const x of [-30, 0, 30]) m.bloque(6, 3, 42, PP.tabla, { x, y: 1.4, r: 0.6 });
    m.bloque(30, 24, 28, PP.laca, { x: -20, y: 17, r: 1.8 }).bloque(31.4, 3.4, 29.4, PP.laca2, { x: -20, y: 17, r: 0.8 }).bloque(6, 6, 2, PP.oro, { x: -20, y: 17, z: 14.6, r: 0.8 }); m.esfera(1, PP.crema, { x: -19, y: 37, sx: 17, sy: 9.4, sz: 13, n: 20 }); for (const x of [-26, -12]) m.torno([[9.4, -1.1], [10.4, 0], [9.4, 1.1]], PP.soga2, { x, y: 37, rz: PI / 2, sz: 1.34, n: 22 });
    m.torno([[0, 5], [11, 5], [14, 17], [15.4, 27], [13.8, 28], [12, 24], [0, 23]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 4.5) + Math.floor(y / 3.4)) % 2 ? PP.bambu : '#e5c684'), { x: 18, z: 1, n: 32 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 7.4 : 0; m.esfera(5, i % 2 ? '#8fae4a' : '#6f9440', { x: 18 + cos(a) * r, y: 27 + (i ? 0 : 3), z: 1 + sin(a) * r, sy: 0.8, n: 9 }); }
    m.tubo([[40, 0, -14], [40, 58, -14], [44, 66, -12], [52, 65, -10]], 2, PP.bambu, { n: 8, tramos: 14 }); tapasDe(m, 52, 50, -10, 9.4, PP.laca, 1.1); m.sin(() => m.cil(0.5, 0.5, 6, PP.tabla2, { x: 52, y: 62, z: -10, n: 5 }));
    return luzDeP(malla(m), (v) => papelDe(v, 52, 50, -10, 9.4, PP.papel, 1.1), [[52, 50, -5, 1.1]], '#ffb04a', 0.4);
  },
  /** El tramo de prueba: dos postes, sus sogas y cinco tablones. Aquí se aprende a amarrar un puente antes de amarrarlo arriba. */
  puenteDePinar() {
    const m = new Modelo(), y = (x) => 24 - 7 * (1 - (x / 44) ** 2);
    for (const x of [-50, 50]) for (const z of [-15, 15]) m.cil(3.6, 4.4, 62, PP.tabla2, { x, y: 31, z, n: 12 }).cil(4.6, 4.6, 3, PP.laca, { x, y: 60, z, n: 12 }).torno([[4, -3], [5.4, -1.6], [5.4, 1.6], [4, 3]], PP.soga, { x, y: 26, z, n: 14 });
    for (let i = 0; i < 9; i++) { const x = -38 + i * 9.5; m.bloque(7.4, 2.4, 31, i % 2 ? PP.tabla : PP.clara, { x, y: y(x), rz: x * 0.0072, r: 0.6 }); }
    for (const z of [-15, 15]) { m.tubo(Array.from({ length: 11 }, (_, i) => { const x = -50 + i * 10; return [x, y(x * 0.88) + 0.6, z]; }), 1.5, PP.soga2, { n: 6, tramos: 24 }).tubo(Array.from({ length: 11 }, (_, i) => { const x = -50 + i * 10; return [x, y(x * 0.88) + 27, z]; }), 1.7, PP.soga, { n: 6, tramos: 24 }); m.sin(() => { for (let i = 1; i < 10; i++) { const x = -50 + i * 10; m.cil(0.7, 0.7, 26, PP.soga, { x, y: y(x * 0.88) + 14, z, n: 5 }); } }); }
    for (let k = 0; k < 4; k++) m.torno([[9.6 - (k % 2), -1.7], [11.6 - (k % 2), 0], [9.6 - (k % 2), 1.7]], k % 2 ? PP.soga2 : PP.soga, { x: 4, y: 2 + k * 3.2, z: 31, n: 24 });
    return malla(m);
  },
  /** Los papalotes: una mesita con papel y varillas, y tres papalotes ya hechos en su perchero. */
  papalotesDePinar() {
    const m = new Modelo(), ave = (x, y, z, k, c, d, rz) => m.en({ x, y, z, s: k, rz }, () => { for (const l of [-1, 1]) { const ala = (q, col, zz) => { const s = new T.Shape(); s.moveTo(0, 9 * q); s.quadraticCurveTo(14 * l * q, 17 * q, 33 * l * q, 9 * q); s.quadraticCurveTo(29 * l * q, q, 23 * l * q, -q); s.quadraticCurveTo(17 * l * q, -5 * q, 11 * l * q, -5 * q); s.quadraticCurveTo(5 * l * q, -8 * q, 0, -8 * q); s.closePath(); m.placa(s, 0.8, col, { x: l * (1 - q) * 9, z: zz, bisel: 0.15, curva: 6 }); }; ala(1, c, 0); ala(0.62, PP.crema, 0.9); } m.esfera(1, d, { y: 3, z: 1.4, sx: 4.6, sy: 11, sz: 2, n: 12 }).esfera(4.6, d, { y: 15, z: 1.4, sz: 0.6, n: 12 }); for (const X of [-3, 3]) m.tubo([[X, -7, 0], [X * 1.6, -17, 1], [X, -26, -1]], 1.1, d, { n: 5, tramos: 8 }); });
    for (const l of [-1, 1]) for (const s of [-1, 1]) m.tubo([[46 * l, 92, -8], [49 * l, 0, -8 + 15 * s]], 2.2, PP.bambu, { n: 7, tramos: 2 }); m.cil(2.2, 2.2, 104, PP.bambu, { y: 91, z: -8, rz: PI / 2, n: 9 });
    ave(-27, 66, -4, 0.82, PP.laca, PP.papel2, 0.08); ave(27, 68, -4, 0.82, PP.jade, PP.laca, -0.06); m.sin(() => { for (const x of [-27, 27]) m.cil(0.5, 0.5, 12, PP.tabla2, { x, y: 85, z: -5, n: 5 }); });
    m.bloque(54, 3, 24, PP.clara, { y: 24, z: 20, r: 0.8 }); for (const x of [-22, 22]) for (const z of [12, 28]) m.cil(1.9, 2.3, 23, PP.tabla2, { x, y: 11.5, z, n: 8 }); m.bloque(18, 0.8, 14, PP.crema, { x: -12, y: 26, z: 20, ry: 0.2, r: 0.2 }).bloque(14, 0.8, 11, PP.papel2, { x: 6, y: 26.2, z: 20, ry: -0.3, r: 0.2 }); for (const [z, a] of [[16, 0.1], [20, -0.1], [24, 0.2]]) m.cil(0.7, 0.7, 20, PP.bambu, { x: 18, y: 26.4, z, rz: PI / 2, ry: a, n: 5 });
    return malla(m);
  },
  /** El tambor grande del pueblo, en su cuna de laca, con las dos mazas colgadas. Da el paso a las fiestas. */
  tamborDePinar() {
    const m = new Modelo();
    for (const l of [-1, 1]) { m.tubo([[34 * l, 0, 18], [27 * l, 22, 14], [31 * l, 44, 12]], 3.4, PP.laca2, { n: 8, tramos: 12 }).tubo([[34 * l, 0, -18], [27 * l, 22, -14], [31 * l, 44, -12]], 3.4, PP.laca2, { n: 8, tramos: 12 }).bloque(5, 5, 32, PP.laca2, { x: 27 * l, y: 22, r: 1.2 }); } m.bloque(56, 5, 5, PP.laca2, { y: 12, z: 14, r: 1.2 }).bloque(56, 5, 5, PP.laca2, { y: 12, z: -14, r: 1.2 });
    m.en({ y: 54, rx: PI / 2 }, () => { m.torno([[0, -20], [25, -20], [31, -9], [32.6, 0], [31, 9], [25, 20], [0, 20]], (x, _y, z) => (Math.floor(Math.atan2(z, x) * 4) % 2 ? '#a5432c' : '#8f3622'), { n: 44 }); for (const s of [-1, 1]) m.torno([[0, 20.4], [24.6, 20.4], [26.6, 19], [27.4, 16], [26.6, 15.6]].map(([a, b]) => [a, b * s])[s > 0 ? 'reverse' : 'slice'](), '#fff0cf', { n: 40 }); m.sin(() => { for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const a = i * 0.31416; m.esfera(1.6, PP.oro, { x: cos(a) * 27.6, y: 16.4 * s, z: sin(a) * 27.6, n: 7 }); } for (let k = 0; k < 3; k++) { const a = k * 2.0944 + 0.52; m.esfera(1, PP.laca, { x: cos(a) * 7, y: 20.8, z: sin(a) * 7, sx: 6.2, sy: 0.5, sz: 6.2, n: 14 }); } }); });
    for (const l of [-1, 1]) m.cil(1.6, 1.6, 26, PP.clara, { x: 38 * l, y: 32, z: 15, rz: 0.12 * l, n: 8 }).esfera(4, PP.papel, { x: 36.4 * l, y: 46, z: 15, n: 12 });
    return malla(m);
  },
};
