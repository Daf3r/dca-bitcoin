// (581) Las fiestas patrias a pie: el 14 de septiembre, la antorcha pasa de mano en mano alrededor de la plaza; el 15, el desfile con sus trajes
// (ropa-patria.js): la bandera al frente, dos cachiporristas, la banda de paz y una pareja de campo. Todo sale del reloj: a la misma hora, el mismo
// relevo. La antorcha, los bastones, la bandera y las baquetas no se pegan a nadie: cada cuadro van adonde están las patitas que los sostienen.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { banderines, tambor, TIRAS } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { halos } from './camino.js';
import { mate } from './materiales.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { sin, cos, PI, floor, atan2, hypot } = Math, MEDIA = PI / 2, NADA = () => new T.Group();
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const AZUL = '#1f56b8', BLANCO = '#ffffff', ORO = '#ffce5a', ROJO = '#d6322f', PALO = '#b98147';

// ── La vuelta: dos calles rectas y dos medias lunas, entre la fuente y los faroles ──
const X0 = -36.4, X1 = -25.6, Z0 = 101.5, R = 3.3, RECTA = X1 - X0, CURVA = PI * R, VUELTA = 2 * (RECTA + CURVA);
/** Dónde va quien lleva `s` metros andados, `w` metros hacia afuera: [x, z, giro, metros que de verdad pisa]. */
function calle(s, w = 0) {
  const n = floor(s / VUELTA), d = s - n * VUELTA, a = MEDIA - 2 * PI * n; // el giro no vuelve a cero: así nadie da la vuelta entera
  const tramo = d < RECTA ? [X0 + d, Z0, a] : d < RECTA + CURVA ? [X1, Z0 + R, a - (d - RECTA) / R, R] : d < 2 * RECTA + CURVA ? [X1 - (d - RECTA - CURVA), Z0 + 2 * R, a - PI] : [X0, Z0 + R, a - PI - (d - 2 * RECTA - CURVA) / R, R];
  const [x, z, g, r = 0] = tramo;
  return [x + cos(g) * (r + w), z - sin(g) * (r + w), g, s - w * (g - MEDIA)];
}

// ── Las patitas ──
/** La patita en alto, para saludar; y la de la antorcha al correr: más arriba y más afuera, con la llama por encima de las orejas. */
const ALTA = { en: [38, 53, 24], dedos: [0.2, 0.2, 1], palma: [-0.95, 0.1, 0.1], polo: [44, 34, -2] }, CORRE = { en: [43, 60, 22], dedos: [0.25, 0.3, 0.95], palma: [-0.95, 0.15, 0.1], polo: [50, 38, -2] };
/** Al darla, el brazo estirado y por fuera de la cara, a `m` metros del suelo; el chiquito la alza y el grande la baja. Los dedos van siempre igual: así se sabe dónde queda el mango. */
const tiende = (alto, m) => { const y = m / alto - 1.5, k = tope((y - 45) / 23); return { en: [mezcla(37, 36, k), y, mezcla(38.5, 26, k)], dedos: [0.1, 0.3, 1], palma: [-0.95, 0.1, 0], polo: [50, mezcla(28, 44, k), 0] }; };
/** A qué altura la da uno y la toma el otro, un poco más abajo: lo más arriba que alcanza el más chico. */
const ALTURAS = (da, pide) => (da < 0.03 ? [1.8, 1.48] : pide < 0.03 ? [2, 1.68] : [2.2, 1.86]);
/** El asta, a plomo y por fuera del hombro: por delante, desde algún lado siempre le cruzaba los lentes. */
const ASTA = { en: [46, 46, 6], dedos: [0.15, 0.1, 1], palma: [-0.95, 0.05, 0.15], polo: [50, 26, -14] };
/** El bastón de la cachiporrista: a un lado, y arriba para lanzarlo; la otra patita, en la cintura. */
const MOLINETE = { en: [44, 50, 22], dedos: [0.35, 0.3, 0.9], palma: [-0.9, 0.2, 0.3], polo: [44, 30, -4] }, LANZA = { en: [42, 68, 20], dedos: [0.2, 0.85, 0.5], palma: [-0.7, 0.4, 0.5], polo: [48, 44, 0] }, FIRME = { en: [27, 42, 26], dedos: [-0.1, 0.15, 1], palma: [-1, 0.1, 0], polo: [42, 26, 0] };
const CINTURA = { en: [28, 31, 12], dedos: [-0.6, -0.2, 0.75], palma: [-0.75, 0, -0.65], polo: [48, 36, -12] };
/** El bombo: los mazos pegan en los dos cueros, uno y otro. */
const MAZO = { en: [36, 37, 33], dedos: [-0.3, 0, 1], palma: [-0.4, -0.9, 0], polo: [44, 24, 0] }, PEGA = { en: [28, 36, 36], dedos: [-0.55, 0, 0.85], palma: [-0.4, -0.9, 0], polo: [42, 24, 0] };
/** La patita en la correa de la matata. */
const MATATA = { en: [12, 41, 27], dedos: [-0.6, 0.5, 0.4], palma: [-0.4, 0, -0.9], polo: [38, 24, 2] };
/** El canasto, por los dos lados. */
const CANASTO = { en: [19, 31, 34], dedos: [-0.35, 0.1, 0.95], palma: [-0.95, 0.2, -0.1], polo: [38, 22, 4] };

// ── Lo que llevan ──
/** La antorcha: un mango largo, para dos patitas y para que el fuego quede arriba de quien la lleva. El cero es por donde se toma. */
function antorcha() {
  const m = new Modelo(), v = new Modelo();
  m.torno([[0, -19], [1.8, -19], [2.4, 27], [5.6, 32], [6.6, 36.6], [5.6, 37.6], [0, 36.8]], (_x, y) => (y > 28 ? '#e9ae3c' : PALO), { n: 18 }).torno([[2, -13], [2.9, -12.6], [2.9, -10], [2, -9.6]], AZUL, { n: 14 }).torno([[2, -9.6], [2.95, -9.2], [2.95, -6.8], [2.1, -6.4]], BLANCO, { n: 14 });
  v.torno([[0, 0], [4.8, 2], [5.8, 8], [3.5, 17], [1.2, 25], [0, 29]], '#ff9a34', { n: 14 }).torno([[0, 1], [2.7, 3], [3.1, 8], [1.4, 16], [0, 20]], '#ffe58a', { z: 3.4, n: 12 });
  const G = arma(m), f = arma(null, v);
  f.position.y = 36;
  f.add(halos([[0, 12, 4, 1.7]], '#ff9a3a', 0.7));
  G.add(f);
  G.userData.fuego = f;
  return enCapa(G);
}
/** El bastón: una bola blanca en una punta, la contera en la otra y cintas azules junto a la bola. El cero, a la mitad. */
function baston() {
  const m = new Modelo();
  m.cil(0.95, 0.95, 40, '#e9eef8', { n: 9 }).esfera(3.7, BLANCO, { y: 21.4, n: 16 }).torno([[1, 16], [2.3, 16.6], [2.3, 18.2], [1, 18.8]], ORO, { n: 12 }).esfera(1.9, ORO, { y: -20.6, n: 12 });
  for (let i = 0; i < 4; i++) { const a = i * MEDIA; m.tubo([[sin(a), 17.4, cos(a)], [sin(a) * 3.6, 13.6, cos(a) * 3.6], [sin(a + 0.5) * 3.2, 9, cos(a + 0.5) * 3.2]], (t) => 1 - 0.4 * t, i % 2 ? '#5b93ea' : AZUL, { n: 5, tramos: 8 }); }
  return enCapa(arma(m));
}
const baqueta = () => enCapa(arma(new Modelo().tubo([[0, -1, -5], [0, 1, 8], [0, 1.5, 20]], 0.8, '#e3bd84', { n: 6, tramos: 4 }).esfera(1.4, '#f2dcb0', { y: 1.5, z: 20.4, n: 10 })));
const mazo = (l) => enCapa(arma(new Modelo().tubo([[0, 0, -4], [-1.5 * l, 0, 6], [-4.4 * l, 0, 14]], 0.95, PALO, { n: 6, tramos: 6 }).esfera(3.5, '#fff3dc', { x: -5.4 * l, z: 16.4, n: 14 })));
/** El bombo, de lado: los dos cueros miran a los lados. Va en el cuerpo, como el tambor. */
function bombo() {
  const m = new Modelo();
  m.en({ y: 29.5, z: 42 }, () => {
    m.en({ rz: MEDIA }, () => {
      m.cil(18, 18, 20, AZUL, { n: 34 });
      for (const s of [-1, 1]) m.torno([[17.6, 7.4 * s], [19.2, 7.8 * s], [19.2, 10.4 * s], [17.2, 11 * s]].sort((a, b) => a[1] - b[1]), BLANCO, { n: 34 }).cil(17.2, 17.2, 0.9, '#fff6e2', { y: 10.3 * s, n: 34 });
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; for (const k of [-1, 1]) m.tubo([[cos(a) * 18.5, 7.6, sin(a) * 18.5], [cos(a + 0.314 * k) * 18.5, -7.6, sin(a + 0.314 * k) * 18.5]], 0.55, ORO, { n: 5, tramos: 2 }); }
    });
  });
  for (const k of [-1, 1]) m.tubo([[8 * k, 46, 34], [16 * k, 48.6, 22], [15.6 * k, 51.4, 8]], 1.4, BLANCO, { n: 6, tramos: 12 });
  return enCapa(arma(m));
}
/** El canasto de mimbre, con flores de izote y veranera. */
function canasto() {
  const m = new Modelo(), F = ['#fff6e2', '#e23c86', '#fff6e2', '#ff8f2e', '#e23c86'];
  m.torno([[0, -7], [9.6, -7], [12.6, 1.6], [13.4, 2.4], [12.6, 3.6], [11.4, 2.6], [0, 1.6]], (x, y, z) => ((floor((atan2(z, x) + PI) * 4.6) + floor((y + 9) * 0.62)) % 2 ? '#d9a964' : '#b67f40'), { n: 44 });
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 2.6 * Math.sqrt(i); m.esfera(3.1 + 0.5 * sin(i * 5), F[i % 5], { x: cos(a) * r, y: 4.6 - r * 0.1 + 0.8 * sin(i * 3), z: sin(a) * r, sy: 0.8, n: 10 }); if (i % 3 === 0) m.esfera(3.4, '#2f8f4a', { x: cos(a + 1) * (r + 1.6), y: 3.4, z: sin(a + 1) * (r + 1.6), sy: 0.4, n: 8 }); }
  return enCapa(arma(m));
}
/** La bandera: azul, blanco y azul, sin letras ni escudo. Ondea desde el asta, hacia atrás. */
const LARGO_ASTA = 126, BAJO = 28, ANCHO = 58, ALTO = 35;
function bandera() {
  const m = new Modelo(), t = new T.PlaneGeometry(ANCHO, ALTO, 26, 9).translate(-ANCHO / 2, 0, 0), c = new Modelo();
  m.cil(1.25, 1.25, LARGO_ASTA, '#c99a5a', { y: LARGO_ASTA / 2 - BAJO, n: 9 }).esfera(2.7, ORO, { y: LARGO_ASTA - BAJO + 1.6, n: 14 }).torno([[0, 0], [1.6, 0.4], [0.9, 4], [0, 7]], ORO, { y: LARGO_ASTA - BAJO + 3.4, n: 12 });
  c.pon(t.rotateY(-MEDIA), (_x, y) => (Math.abs(y) < ALTO / 6 + 0.01 ? '#ffffff' : '#1d52b4'));
  const g = c.geometria(), z = g.attributes.position, h = g.attributes.hueso;
  for (let i = 0; i < z.count; i++) h.setX(i, -z.getZ(i));
  const p = new T.Mesh(g, mate({ side: T.DoubleSide }, {
    cabezaV: 'attribute float hueso;',
    vertice: 'float on = sin(hueso*.125 - uTiempo*3.4 + position.y*.03), le = smoothstep(0., 26., hueso); transformed.x += on*3.6*le; transformed.y += sin(hueso*.07 - uTiempo*2.3)*1.3*le - hueso*hueso*.0022;',
    brillo: 'outgoingLight += diffuseColor.rgb*.16;', // el sol pasa por la tela
  }));
  p.position.y = LARGO_ASTA - BAJO - ALTO / 2 - 3;
  p.castShadow = true;
  p.userData.entera = true;
  const G = arma(m).add(p);
  return enCapa(G);
}

/** Los trajes del desfile, y quién va dentro de cada uno. */
export const TRAJES = [['volcanena', { alto: 3.41 }], ['cachiporrista', { alto: 2.55 }], ['companera', { alto: 2.6 }], ['redoblante', { alto: 2.65 }], ['bombo', { alto: 3.55 }], ['nahuizalca', { alto: 3.55 }], ['campesino', { alto: 3.55 }], ['pancha', { alto: 3.2 }]];
const NOMBRES = { volcanena: 'La maestra, de volcaneña', cachiporrista: 'La osezna, de cachiporrista', companera: 'Su compañera de la escuela', redoblante: 'El osezno, en la banda de paz', bombo: 'El cartero, en la banda de paz', nahuizalca: 'La panadera, de Nahuizalco', campesino: 'El globero, de campesino', pancha: 'La abuela, de Panchimalco' };

/** @param {{ pieza: any, lleva: any, de: any, cosas: Map<string, any>, reloj: (t: number) => number }} con lo que presta momentos.js */
export function patria({ pieza, lleva, de, cosas, reloj }) {
  const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), X = new T.Vector3(), Z = new T.Vector3(), Y = new T.Vector3(0, 1, 0), EJES = new T.Matrix4(), GIRO = new T.Quaternion();
  const adorna = () => pieza('banderines patria', () => banderines(['#2f6fc0', BLANCO], TIRAS), 0, 0, 0);
  /** Dónde está la patita de alguien, por donde agarra. Lo que lleva ahí es un hueco: la cosa va aparte. */
  const agarre = (q, lado) => lleva(q, 'agarre', lado, NADA, V.vara), palma = (q, lado, v) => { de[q].obj.updateMatrixWorld(true); return agarre(q, lado).children[0].getWorldPosition(v); };
  /** Alguien, a sus metros andados. */
  const anda = (s, d, w, zancada) => { const [x, z, g, pisa] = calle(d, w); s.obj.position.set(x, PISO, z); s.obj.rotation.y = g; return { anda: 1, zanco: pisa / zancada }; };

  // ── El relevo del 14 ──
  /** Los cuatro puestos, en metros de la vuelta, los dos en lo recto (en la curva no se dan la cara), y quiénes corren. Son cinco: así a cada vuelta le toca a otro cada tramo. */
  const PUESTOS = [3.3, 9.3, RECTA + CURVA + 3.3, RECTA + CURVA + 9.3], CORREN = ['cartero', 'osezna', 'maestra', 'osezno', 'panadera'], PASA = 2.1, VEL = 2.7;
  const alto = (q) => de[q].alto / 100, POSES = new Map(), poses = (a, b) => { const k = `${a} ${b} ${alto(a)} ${alto(b)}`; if (!POSES.has(k)) POSES.set(k, ALTURAS(alto(a), alto(b)).map((m, i) => tiende(alto(i ? b : a), m))); return POSES.get(k); };
  /** Lo que mide el encuentro de dos: cuánto queda cada quien del otro, a lo largo y a lo ancho, para que las dos patitas caigan en el mismo mango. */
  const LADO = -6, FRENTE = 4, junto = (a, b) => { const [d, p] = poses(a, b); return [alto(a) * (d.en[2] + FRENTE) + alto(b) * (p.en[2] + FRENTE), alto(a) * (d.en[0] + LADO) + alto(b) * (p.en[0] + LADO)]; };
  const n = PUESTOS.length, dist = (j) => (j + 1 < n ? PUESTOS[j + 1] - PUESTOS[j] : VUELTA - PUESTOS[n - 1] + PUESTOS[0]);
  /** Un tramo: sale parado, corre y llega parado. Cuánto tarda y, a los `u` segundos, qué parte lleva. */
  const ARRANCA = 0.55, corre = (m) => m / VEL + 1, avanza = (u, dura) => { const k = 0.9, x = tope(u, 0, dura), f = (v) => (v < k ? (v * v) / (2 * k) : v - k / 2); return (f(x) - (x > dura - k ? (x - dura + k) ** 2 / (2 * k) : 0)) / (dura - k); };
  const DURAN = PUESTOS.map((_, j) => ARRANCA + corre(dist(j) - 2.4) + PASA), RONDA = DURAN.reduce((a, b) => a + b, 0), INICIO = DURAN.map((_, j) => DURAN.slice(0, j).reduce((a, b) => a + b, 0));
  /** En qué tramo va la antorcha y cuánto lleva de él. */
  const tramo = (t) => { const v = floor(t / RONDA), u = t - v * RONDA; let j = n - 1; while (u < INICIO[j]) j--; return [v * n + j, u - INICIO[j]]; };
  const mod = (a, b) => ((a % b) + b) % b, quien = (L) => CORREN[mod(L, CORREN.length)], empieza = (L) => floor(L / n) * RONDA + INICIO[mod(L, n)];
  /** El puesto donde termina el tramo L: metros andados desde el principio, y hasta dónde llega quien la da. */
  const meta = (L) => floor((L + 1) / n) * VUELTA + PUESTOS[mod(L + 1, n)];
  /** El que corre el tramo L, `u` segundos después de recibirla. */
  function lleva1(L, u, s, q) {
    const da = quien(L - 1), pide = quien(L + 1), [, w0] = junto(da, q), [l1] = junto(q, pide), de0 = meta(L - 1), a = meta(L) - l1, dura = DURAN[mod(L, n)] - PASA - ARRANCA, f = avanza(u - ARRANCA, dura), d = mezcla(de0, a, f), w = w0 * (1 - paso(0.2, 3.4, d - de0));
    const h = anda(s, d, w, s.alto * 0.62), v = (avanza(u - ARRANCA + 0.02, dura) - avanza(u - ARRANCA - 0.02, dura)) * (a - de0) / 0.04 / VEL, fin = u - ARRANCA - dura;
    // Se voltea hacia adelante por el lado de la antorcha, que así se aparta de quien se la dio.
    s.obj.rotation.y += -PI * (1 - paso(0, 1.15, u));
    const recibio = 1 - paso(0.1, 1.1, u), entrega = paso(-0.75, 0.25, fin), suelta = paso(1.2, 2.1, fin);
    return { ...h, zanco: d / (s.alto * 0.62), anda: tope(v), propio: true, manos: [null, { capas: [[CORRE, 1], [poses(da, q)[1], recibio], [poses(q, pide)[0], entrega], [V.reposa, suelta]] }], baja: 0.22 * entre(fin, 0.75, 1, 1.25, 1.6), cielo: 0.12 * tope(v), mece: 0.3 * sin(u * 2) * (1 - tope(v)) };
  }
  /** El que espera en su puesto: se acomoda, saluda, ve venir la antorcha y estira la patita. */
  function espera(L, t, s, q) {
    const u = t - empieza(L + 1), sig = quien(L + 1), viene = L + CORREN.length - 1, trae = quien(viene), [l0, w0] = [junto(q, sig)[0], junto(trae, q)[1]], p = meta(L), ida = paso(0.95, 3.1, u), llega = t - (empieza(viene) + DURAN[mod(viene, n)] - PASA);
    const [x0, z0, g] = calle(p - l0), [x1, z1] = calle(p, w0), rumbo = atan2(x1 - x0, z1 - z0), vuelve = paso(2.95, 4.1, u), largo = hypot(x1 - x0, z1 - z0);
    s.obj.position.set(mezcla(x0, x1, ida), PISO, mezcla(z0, z1, ida));
    // De mirar al que se va, camina a su puesto y se voltea hacia donde vendrá la próxima.
    const gira1 = g + (((rumbo - g + 3 * PI) % (2 * PI)) - PI) * paso(0.5, 1.2, u);
    s.obj.rotation.y = mezcla(gira1, g + PI, vuelve);
    const camina = entre(u, 0.9, 1.3, 2.8, 3.2), adios = entre(u, 0.1, 0.5, 0.8, 1.2), pide = paso(-0.15, 0.75, llega), alegre = entre(ciclo(t + p, 7), 4.6, 5.2, 6.2, 6.8) * paso(4.4, 5, u) * (1 - paso(-1.6, -0.9, llega)), ansia = paso(-2.2, -1.2, llega) * (1 - pide);
    return { anda: camina, zanco: (p + ida * largo) / (s.alto * 0.56), propio: true, manos: [{ capas: [[V.reposa, 0.8 * (1 - camina)], [V.junta, ansia * 0.7]] }, { capas: [[V.reposa, 0.8 * (1 - camina)], [ALTA, Math.max(alegre * (0.75 + 0.25 * sin(t * 6)), 0.5 * adios)], [V.junta, ansia * 0.7], [poses(trae, q)[1], pide]] }], baja: 0.3 * entre(llega, 0.95, 1.2, 1.4, 1.8), mece: 0.35 * sin(t * 1.7 + p) * (1 - camina), cielo: 0.1 };
  }
  const relevo = (q) => (t, s) => { const [L, u] = tramo(t), mio = L - mod(L - CORREN.indexOf(q), CORREN.length); return mio === L ? lleva1(L, u, s, q) : espera(mio, t, s, q); };
  /** La antorcha: en la patita de quien corre; en la entrega, entre las dos; y ya en la otra, sube hasta tomarla por el medio. */
  function lleveLaAntorcha(t) {
    const F = pieza('pasa antorcha', antorcha), [L, u] = tramo(t), q = quien(L), r = quien(L + 1), fin = u - (DURAN[mod(L, n)] - PASA), k = paso(1.0, 1.3, fin);
    const baja = (da, pide) => { const [x, y] = ALTURAS(alto(da), alto(pide)); return x - y; }; // lo que va de una patita a la otra, a lo alto
    palma(q, 1, A);
    if (u < 1.2) A.y += baja(quien(L - 1), q) * (1 - paso(0.15, 1.1, u));
    if (k > 0) { palma(r, 1, B); B.y += baja(q, r); A.lerp(B, k); }
    F.position.copy(A);
    F.scale.setScalar(3.3 / 100);
    const f = F.userData.fuego;
    f.scale.set(1 + 0.05 * sin(t * 13), 1 + 0.09 * sin(t * 9.7) + 0.05 * sin(t * 17.3), 1);
    f.rotation.set(0.06 * sin(t * 7.1), 0, 0.07 * sin(t * 8.3 + 1));
  }

  // ── El desfile del 15 ──
  /** `FORMAN`, lo que esperan formados mientras llegan todos; `sale`, dónde: ahí nadie se estorba al llegar ni al irse (570: desde 2032 los chicos ya ocupan como los grandes, y es en otra punta). `ACABA`, a las 11:50 y pico, ya otra vez en su sitio. */
  const PASO = 1.15, COMPAS = 9, FORMAN = 15, ACABA = 42620, sale = () => { const a = de.redoblante.alto; return a > 3.12 ? 21.6 : a > 3.06 ? 1.8 : 29; };
  /** Primero se forman, parados; y arrancan todos a la vez. Al abrir la app ya van andando (`corre`). */
  let vueltas = 1e6, yaNo = false;
  const cuenta = (t, T) => { vueltas = yaNo ? 0 : Math.max(0, floor(((ACABA - reloj(T) + t - FORMAN - 1.4) * PASO) / VUELTA)); }; // las que caben enteras antes de acabar
  const metros = (t) => { const u = Math.max(0, t - FORMAN), M = vueltas * VUELTA, r = M / PASO + 1.4 - u, k = 1.4; return M <= 0 || !u ? 0 : r <= 0 ? M : r < k ? M - (PASO * r * r) / (2 * k) : PASO * (u < k ? (u * u) / (2 * k) : u - k / 2); };
  const marcha = (t) => tope((metros(t + 0.05) - metros(t - 0.05)) / 0.1 / PASO);
  const en = (i) => (t) => sale() + metros(t) - i;
  // La zancada de los chicos va con su talla de ese día (570).
  const fila = (i, w, zancada, hace) => (t, s, T0) => { cuenta(t, T0); return { ...anda(s, en(i)(t), w, zancada < 1 ? zancada * s.alto : zancada), anda: marcha(t), propio: true, ...hace(t, s) }; };
  const mira = (t, f) => 0.24 * sin(t * 0.37 + f);
  /** El número del bastón: molinete, lo lanza, lo atrapa y sigue a paso firme. */
  const VUELO = [4.3, 5.55], num = (t) => { const u = ciclo(t, COMPAS), gira = entre(u, 0.2, 0.9, 3.4, 3.9), tira = entre(u, 3.4, VUELO[0], VUELO[0] + 0.2, 4.95), coge = entre(u, 4.9, VUELO[1], VUELO[1] + 0.1, 6.2); return { u, gira, tira, coge }; };
  const cachiporrista = (lado, f) => (t) => {
    const { u, gira, tira, coge } = num(t), m = { capas: [[FIRME, 1], [MOLINETE, Math.max(gira, tira, coge, entre(u, 3.4, 3.8, 5.8, 6.4))], [LANZA, Math.max(tira, coge)]] }, otra = { capas: [[CINTURA, 1]] };
    return { manos: lado ? [otra, m] : [m, otra], cielo: 0.42 * entre(u, 4.1, 4.5, 5.3, 5.8), gira: mira(t, f) * (1 - entre(u, 3.8, 4.2, 5.6, 6)) + (lado ? 0.18 : -0.18) * entre(u, 3.8, 4.2, 5.6, 6), mece: 0.4 * sin(t * 2.4) };
  };
  const redobla = (t) => { const w = t * 5.4; return [[V.palillo, V.redoble, 0.35 + 0.35 * sin(w)], [V.palillo, V.redoble, 0.35 - 0.35 * sin(w)]]; };
  const bombea = (t) => { const g = (h) => { const w = ciclo(t * (PASO / 2.0) * 2 + h, 2) / 2; return paso(0, 0.42, w) * (1 - paso(0.5, 0.94, w)); }; return [0, 1].map((h) => [PEGA, MAZO, g(h)]); };
  const FILA = {
    volcanena: fila(0, 0, 1.95, (t) => ({ manos: [{ capas: [[CINTURA, 1]] }, ASTA], mece: 0.15 * sin(t * 1.8), cielo: 0.06 })),
    cachiporrista: fila(3, 1.08, 0.55, cachiporrista(1, 0)), companera: fila(3, -1.08, 0.55, cachiporrista(0, 1.3)),
    redoblante: fila(5.4, 0, 0.55, (t) => ({ manos: redobla(t), gira: mira(t, 2), mece: 0.3 * sin(t * 2.7) })),
    bombo: fila(8.4, 0, 2.0, (t) => ({ manos: bombea(t), gira: mira(t, 4), mece: 0.3 * sin(t * 1.8) })),
    nahuizalca: fila(11.4, 1.3, 1.95, (t) => ({ manos: [CANASTO, CANASTO], gira: mira(t, 5), mece: 0.45 * sin(t * 1.8) })),
    campesino: fila(11.4, -1.3, 1.95, (t) => { const k = entre(ciclo(t, 11), 2, 2.8, 7, 7.8); return { manos: [MATATA, { capas: [[V.reposa, 0.5 * (1 - k)], [ALTA, k * (0.8 + 0.2 * sin(t * 5))]] }], gira: mira(t, 6), mece: 0.3 * sin(t * 1.8) }; }),
  };
  /** Pone un bastón en la patita de su cachiporrista o, lanzado, arriba de ella, dando vueltas. */
  function baraja(t, q, lado, i) {
    const o = pieza(`pasa bastón ${i}`, baston), s = de[q], { u } = num(t), e = s.alto / 100, k = tope((u - VUELO[0]) / (VUELO[1] - VUELO[0])), g = s.obj.rotation.y;
    palma(q, lado, A);
    A.y += 1.75 * 4 * k * (1 - k);
    // Cinco vueltas en el molinete y dos en el aire; al final queda como empezó, a plomo.
    const v = 5 * (paso(0.15, 3.95, u) * 0.35 + 0.65 * tope((u - 0.5) / 3.1)) + 2 * k + 0.09 * (1 - entre(u, 0, 0.7, 6, 7));
    o.position.copy(A);
    o.scale.setScalar(e);
    o.quaternion.setFromAxisAngle(X.set(cos(g), 0, -sin(g)), v * 2 * PI);
    o.quaternion.multiply(GIRO.setFromAxisAngle(Y, g));
  }
  /** El asta, en la patita de la abanderada, con un vaivén chiquito al paso. */
  function iza(t) {
    const o = pieza('pasa bandera', bandera), s = de.volcanena, g = s.obj.rotation.y;
    palma('volcanena', 1, A);
    D.set(cos(g), 0, -sin(g)).multiplyScalar(0.05 + 0.012 * sin(t * 1.8)).add(Y).normalize();
    Z.set(sin(g), 0, cos(g));
    X.crossVectors(D, Z).normalize();
    Z.crossVectors(X, D);
    o.position.copy(A);
    o.quaternion.setFromRotationMatrix(EJES.makeBasis(X, D, Z));
    o.scale.setScalar(s.alto / 100);
  }
  /** El canasto, entre las dos patitas de quien lo lleva. */
  function llevaElCanasto() {
    const c = pieza('pasa canasto', canasto);
    c.position.copy(palma('nahuizalca', 0, A)).add(palma('nahuizalca', 1, B)).multiplyScalar(0.5);
    c.rotation.y = de.nahuizalca.obj.rotation.y;
    c.scale.setScalar(de.nahuizalca.alto / 100);
  }
  const nombra = () => { for (const [q, n1] of Object.entries(NOMBRES)) if (de[q]) de[q].nombre = n1; };
  /** Los que esperan, al acabar, a que los de adelante despejen el paso; las baquetas, quietas. */
  // (645) Uno al lado del otro y de cara a la plaza: en fila india se tapaban, y quedaban todos junto a la maceta.
  const PARADOS = { redoblante: [-34.2, 104.4, 0.3], bombo: [-30.4, 103.6, 0.1], nahuizalca: [-26.6, 103.4, -0.1], campesino: [-22.8, 103.8, -0.3] };
  const QUEDAN = ['redoblante', 'bombo', 'nahuizalca', 'campesino'], REPOSO = { redoblante: { manos: [V.palillo, V.palillo] }, bombo: { manos: [MAZO, MAZO] } };
  const DE_CASA = ['osezna', 'cartero', 'panadera', 'osezno', 'maestra', 'globero', 'abuela'];
  const AFINA = [-38.8, 97.9, 0.3, (t) => { const k = entre(ciclo(t, 20), 9, 9.8, 15, 15.8); return { toca: k > 0.02 ? 0 : 1, afina: k, mece: 0.5 * sin(t * 1.6) * (1 - k) }; }];
  const cuelga = (q, k, hace) => { const o = de[q][k] ??= hace(); if (!o.parent) de[q].obj.add(o); if (!cosas.has(`${k} ${q}`)) cosas.set(`${k} ${q}`, o); return o; };
  const aplaude = (f) => (t) => { const u = ciclo(t + f, 13), a = 1 - entre(u, 8.6, 9.2, 11.8, 12.4), p = 0.24 + 0.24 * sin(t * 7 + f), m = { capas: [[V.reposa, 0.7 * (1 - a)], [V.junta, a], [V.abre, a * p]] }; return { manos: [m, { capas: [...m.capas, [ALTA, (1 - a) * (0.8 + 0.2 * sin(t * 5))]] }], mece: 0.4 * sin(t * 1.8 + f), gira: 0.4 * sin(t * 0.3 + f), propio: true }; };

  return {
    antorcha: () => ({
      estan: {
        ...Object.fromEntries(CORREN.map((q) => [q, [0, 0, 0, relevo(q)]])),
        abuela: [-36.2, 97.6, 0.1, aplaude(0)], musico: [-39.4, 98.4, 0.35, (t) => ({ toca: 1, mece: sin(t * 2.6) })],
        globero: [-21.8, 99.5, -0.4, (t) => ({ saluda: entre(ciclo(t, 7), 1, 1.6, 4, 4.6), brazo: -1 }), { suyo: true }],
      },
      saca: () => [adorna(), pieza('pasa antorcha', antorcha)],
      lleva: () => CORREN.map((q) => agarre(q, 1)),
      remata: lleveLaAntorcha,
    }),
    // Antes y después del desfile se van a casa a cambiarse, primero unos y luego otros: por las dos salidas de la plaza no caben todos a la vez.
    visten: () => ({ fuera: DE_CASA.slice(0, 3), estan: {}, saca: () => [adorna()] }),
    vistiendose: () => ({ fuera: DE_CASA, estan: { musico: AFINA }, saca: () => [adorna()] }),
    // Acabado el desfile, se va primero la mitad; la otra se queda en su lugar, con lo suyo quieto, hasta que hay paso.
    guardan() {
      yaNo = true;
      nombra();
      return {
        fuera: DE_CASA,
        estan: { ...Object.fromEntries(QUEDAN.map((q) => [q, [0, 0, 0, (t, s, T0) => { const h = { ...FILA[q](t, s, T0), ...REPOSO[q] }, [x, z, g] = PARADOS[q]; s.obj.position.set(x, s.obj.position.y, z); s.obj.rotation.y = g; return h; }]])), musico: AFINA },
        saca: () => [adorna(), pieza('pasa canasto', canasto), cuelga('redoblante', 'tambor', tambor), cuelga('bombo', 'bombo', bombo)],
        lleva: () => [...[0, 1].flatMap((l) => [lleva('redoblante', 'baqueta', l, baqueta, V.palillo), lleva('bombo', 'mazo', l, mazo, MAZO)]), agarre('nahuizalca', 0), agarre('nahuizalca', 1)],
        remata: llevaElCanasto,
      };
    },
    desfile() {
      yaNo = false;
      nombra();
      return {
        corre: FORMAN + 2,
        fuera: DE_CASA,
        estan: {
          ...Object.fromEntries(Object.entries(FILA).map(([q, f]) => [q, [0, 0, 0, f]])),
          pancha: [-33.4, 97.7, 0.02, aplaude(0)], musico: [-38.8, 97.9, 0.3, (t) => ({ toca: 1, mece: sin(t * 2.6) })],
        },
        saca: () => [adorna(), pieza('pasa bandera', bandera), pieza('pasa bastón 0', baston), pieza('pasa bastón 1', baston), pieza('pasa canasto', canasto), cuelga('redoblante', 'tambor', tambor), cuelga('bombo', 'bombo', bombo)],
        lleva: () => [agarre('volcanena', 1), agarre('cachiporrista', 1), agarre('companera', 0), ...[0, 1].flatMap((l) => [lleva('redoblante', 'baqueta', l, baqueta, V.palillo), lleva('bombo', 'mazo', l, mazo, MAZO)]), agarre('nahuizalca', 0), agarre('nahuizalca', 1)],
        remata(t) {
          iza(t);
          baraja(t, 'cachiporrista', 1, 0);
          baraja(t, 'companera', 0, 1);
          llevaElCanasto();
        },
      };
    },
  };
}
