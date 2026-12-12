// (Campamento 25) Los osos polares de peluche de la familia, sentados en la nieve al sol bajo la cumbre. Funciones puras que devuelven
// SVG como texto o un sitio (sin DOM, sin el `rnd()` de la montaña). Los coloca `montana.js`; los colores van en styles.css (bloque
// «Campamento 25»), por variables que siguen a la hora.
// Son tres, como los de la foto de la familia: el grande (blanco, camiseta azul marino con su parche naranja y la cinta roja cruzándole
// el pecho), el chico (crema, sin ropa) y el tercero (blanco algo más apagado, con su mameluco celeste). Si no caben los tres, se quedan
// el grande y el chico; si tampoco, el grande solo; si ni él cabe, no sale ninguno (como el grabado y el papel picado).
// Son peluches: cabeza muy ancha (más de la mitad del alto), cuerpo de huevo casi sin cuello, orejitas chicas a los lados, bracitos
// cortos hacia fuera, las patas delante y un hocico claro y grande con la nariz negra. Planos sin contornos: la cara en sombra, la cara
// al astro, un canto en tono medio que recorre el contorno del lado de la luz (así el blanco no se pierde sobre la nieve blanca), el
// hocico y los rasgos. Cada oso es un grupo con un trazo por tono, y se pintan de atrás adelante: así pueden apoyarse uno en otro.

const f1 = (n) => n.toFixed(1);
const RAD = Math.PI / 180;

/** Con `true` salen los tres osos de la familia cuando caben; con `false`, como mucho la pareja (el grande y el chico). */
export const OSOS_TRIO = true;
/** Cuánto mide el dibujo (unidades del oso) frente a la escala de la escena (`ec × 1.1`): el grande queda en unos 21 px en el teléfono. */
export const K_OSO = 0.9;
/** El orden en que se quedan: con sitio para uno, el grande; para dos, el grande y el chico; para tres, los tres. */
export const OSOS = ['grande', 'chico', 'mameluco'];
const ESCALA = { grande: 1, chico: 0.7, mameluco: 0.84 };
/** El saltito al guardar sube 4 px; la regla de sitio lo cuenta (nada sale contra el cielo ni al saltar). */
export const SALTO = 4;

// ---------------------------------------------------------------------------------------------------------------- el dibujo
// Un oso sentado, de frente, en sus unidades: el pie en (0, 0), unos 14 de ancho y 17.5 de alto (la luz llega por +x).
const arco = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * RAD; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const elipse = (cx, cy, rx, ry, n = 10) => arco(cx, cy, rx, ry, 0, 360 - 360 / n, n - 1);
/** Un plano en media luna: el arco de fuera (de `a0` a `a1`) y, de vuelta, el mismo arco `hondo` unidades hacia dentro. */
const canto = (cx, cy, rx, ry, a0, a1, hondo, n = 8) => [...arco(cx, cy, rx, ry, a0, a1, n), ...arco(cx, cy, rx - hondo, ry - hondo, a1, a0, n)];
const CAB = { x: 0, y: -12.2, rx: 7.1, ry: 5.6 }; // la cabeza, más ancha que alta
// El cuerpo, un huevo: más ancho abajo (sentado) que arriba, donde se pierde bajo la cabeza.
const HUEVO = { x: 0, y: -4.3, rx: 5, rxAbajo: 6.3, ry: 4.6 };
const huevo = (a0, a1, n, hondo = 0) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + ((a1 - a0) * i) / n) * RAD, sy = Math.sin(a), rx = HUEVO.rx + ((HUEVO.rxAbajo - HUEVO.rx) * (sy + 1)) / 2 - hondo; // (`hondo` < 0: un poco por fuera)
  return [HUEVO.x + rx * Math.cos(a), HUEVO.y + (HUEVO.ry - hondo) * sy];
});
// La mejilla izquierda queda en sombra. El contorno de la otra sigue
// la luz y se ensancha bajo los ojos antes de llegar a la barbilla.
const frente = [[-4.9, -15.9], [-3.7, -16.8], [-2.6, -17.3], [-1.4, -17.5], [-2, -17.95], [-0.8, -17.7], [0.1, -18.12], [0.9, -17.65], [1.95, -17.78], [1.7, -17.44], [3.4, -17.1], [4.6, -16.3]];
const mejilla = [[5.6, -15.1], [6.3, -13.7], [6.6, -12.45], [7.08, -11.9], [6.78, -11.85], [7.06, -11.35], [6.67, -11.37], [6.52, -10.35], [5.81, -9.1], [4.5, -8.05], [3.1, -7.4], [1.5, -7.05], [0, -6.93]];
const CAB_SOMBRA = [...frente, ...mejilla, ...mejilla.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
const CAB_LUZ = [...frente, ...mejilla.slice(0, 10), [2.2, -7.48], [-0.6, -7.45], [-2.6, -7.98], [-4.2, -8.92], [-5.2, -10.3], [-5.68, -12.06], [-5.5, -13.84]];
// A escala de la cumbre la nieve tiene la misma luz que la frente. Doblar
// el pelaje hacia dentro deja un canto visible sin ampliar la silueta.
const CANTO_NIEVE = [...frente, ...mejilla.slice(0, 11), [3.28, -8.57], [4.63, -9.84], [5.55, -11.5], [5.22, -13.43], [4.34, -14.94], [3.04, -15.94], [1.3, -16.35], [-0.7, -16.47], [-2.8, -16.06], [-4.47, -15.19]];
const OREJA_NIEVE = canto(5.24, -16.03, 1.89, 1.93, -135, 67, 0.98, 14);
const CUE_SOMBRA = [...huevo(100, 255, 8), [-2.2, -8.6], [-1.5, -4.7], [-2.2, -0.9]];
const CUE_LUZ = [...huevo(-105, 100, 12), [-2.2, -0.9], [-1.5, -4.7], [-2.2, -8.6]];
// El borde de abajo de la cabeza (la ropa empieza ahí: nunca le pasa por encima a la barbilla).
const BARBILLA = arco(CAB.x, CAB.y, CAB.rx + 0.05, CAB.ry + 0.05, 145, 35, 10);
/** Una prenda que cubre el cuerpo desde la barbilla hasta `hasta` (y, más o menos), entre los dos lados del huevo. */
const prenda = (hasta) => {
  return [...BARBILLA.slice(1, -1), [5.2, -7.2], [5.92, -5.9], [6.17, -4.7], [5.6, -4.35],
    [5.5, hasta - 0.23], [4.2, hasta + 0.06], [1.2, hasta + 0.35], [-2, hasta + 0.3], [-5.4, hasta - 0.25],
    [-5.53, -4.26], [-6.08, -4.5], [-5.9, -5.85], [-5.14, -7.25]];
};

// Cada pieza indica si debe acompañar el giro de la cabeza en los retratos.
// El borde iluminado se limita a la parte baja, para dejar la frente blanca.
const PIEZAS = [
  ['sombra', elipse(0, -8, 4.6, 1.5, 10)],
  ['sombra', CUE_SOMBRA],
  ['sombra', elipse(-5.27, -16.07, 1.9, 1.89, 18), true],
  ['sombra', CAB_SOMBRA, true],
  ['luz', CUE_LUZ],
  ['luz', elipse(5.24, -16.03, 1.89, 1.93, 18), true],
  ['luz', CAB_LUZ, true],
  ['medio', [[6.66, -12.2], ...mejilla.slice(3), [-2, -7.16], [-4.4, -8.05], [-2.1, -7.72], [0.7, -7.63], [2.9, -7.95], [4.56, -8.6], [5.8, -9.63], [6.33, -10.88]], true],
  ['medio', [...huevo(-88, 96, 14, -0.15), ...huevo(96, -88, 14, 1.35)]],
  ...[-1, 1].flatMap((lado) => [
    ['medio', canto(lado * 5.27, -16.07, 1.88, 1.87, lado < 0 ? 84 : -104, lado < 0 ? 255 : 69, 0.48, 12), true],
    ['medio', elipse(lado * 3.48, -0.6, 2.45, 2.02, 18)],
  ]),
];
const interior = [-1, 1].map((lado) => elipse(lado * 5.47, -16.24, 1.05, 1, 12));
const detalles = [-1, 1].flatMap((lado) => [
  elipse(lado * 3.48, -0.18, 1.14, 0.85, 12),
  ...[-1, 0, 1].map((i) => elipse(lado * 3.48 + i * 0.98, -1.49 + Math.abs(i) * 0.29, 0.37, 0.43, 8)),
]);
const manos = [-1, 1].map((lado) => elipse(2.93 * lado, -4.5, 1.57, 1.54, 14));

// El reflejo se cala en el ojo y la nariz. Las piezas se ordenan igual al
// mirar al cielo y al frente. Así la misma expresión sirve en el teleférico.
function rostro(arriba) {
  const dy = arriba ? -1.66 : 0;
  const subir = (figura) => figura.map(([x, y]) => [x, y + dy]);
  const nariz = subir([[0.46, -12.49], [1.44, -12.36], [1.95, -12.06], [2.07, -11.61], [1.9, -11.14], [1.26, -10.6], [0.73, -10.34], [0.28, -10.34], [-0.31, -10.62], [-0.97, -11.23], [-1.1, -11.78], [-0.76, -12.21], [-0.23, -12.41]]);
  const sonrisa = [-1, 1].map((lado) => subir(canto(0.5 + lado * 0.77, -10.35, 0.95, 0.94, 6, 174, 0.37)));
  const centros = [[-2.88, -12.96 + dy], [3.81, -13.05 + dy]];
  const ojos = centros.map(([x, y]) => elipse(x, y, 0.96, 1.09, 16));
  const brillo = centros.map(([x, y]) => elipse(x - 0.21, y - 0.38, 0.33, 0.33, 8).reverse());
  const mejillas = centros.map(([x, y], i) => elipse(x + (i ? 0.86 : -1.07), y + 1.6, 0.97, 0.52, 10));
  return {
    hocico: [elipse(0.46, -10.67 + dy, 3.01, 2.22, 20), ...manos, ...interior, ...mejillas, ...detalles],
    rasgos: [nariz, ...ojos, ...brillo, ...sonrisa, subir(elipse(0.05, -11.95, 0.53, 0.22, 9)).reverse()],
  };
}
const CARA = rostro(false);
const CARA_ARRIBA = rostro(true);
const ROPA = {
  grande: [
    ['marino', prenda(-2.3)],
    ['parche', [[1.51, -4.2], [2.12, -5.75], [2.55, -5.14], [3.17, -6.12], [4.18, -4.32]]],
    ['parche', [[-5.44, -2.89], [-1, -2.5], [2, -2.5], [5.43, -2.88], [5.43, -2.51], [1, -2.1], [-2.3, -2.16], [-5.42, -2.53]]],
    ['cinta', [[-4.7, -7.76], [-3.69, -8.45], [4.55, -3.04], [4.1, -2.21]]],
    ['cinta', elipse(-0.14, -4.99, 0.4, 0.4).reverse()],
  ],
  mameluco: [['celeste', prenda(-1.35)], ...[-1, 1].map((l) => ['celeste', elipse(l * 1.48, -5.74, 0.41, 0.41).reverse()]),
    ['celeste', [[-1.4, -3.95], [-1.12, -2.74], [0, -2.24], [1.12, -2.74], [1.4, -3.95], [0, -3.72]]]],
  chico: [],
};
const BUFANDA = [[...BARBILLA.filter(([x]) => Math.abs(x) < 5.6), ...arco(CAB.x, CAB.y, CAB.rx + 1.1, CAB.ry + 1.1, 40, 140, 8)], [[-3.2, -7.6], [-2, -7.6], [-1.7, -4.6], [-2.9, -4.4]]];
const GORRO = [[-2.1, -16.7], [2.7, -16.9], [0.4, -22.3]]; // el gorrito de cumpleaños, en la cabeza del grande
// La sombra de contacto en la nieve, hacia el lado contrario al astro (empieza bajo el cuerpo: el borde de abajo da a la sombra).
// La sombra elíptica cubre las dos patas y se alarga hacia el sendero.
const PIE = elipse(-1.4, 0.75, 8.85, 1.57, 16);

// (Campamento 47, idea 24) Dormidos (de 22:00 a 5:00; el CSS los enseña): la nariz de siempre y los ojos cerrados, dos medias lunas hacia
// abajo. Un trazo por oso, en lugar de sus rasgos (que se esconden). Y (189) el sombrero de palma del grande en marzo y abril, al sol de
// mediodía: el ala no pasa del ancho de la cabeza; la copa sube algo más (montana.js mira sus puntas contra el cielo, `PUNTAS_SOMBRERO`).
const DORMIDO = [CARA.rasgos[0], ...CARA.rasgos.slice(5), canto(-2.88, -13.2, 1.05, 0.72, 15, 165, 0.42, 6), canto(3.81, -13.3, 1.05, 0.72, 15, 165, 0.42, 6)];
const SOMBRERO = [elipse(0.5, -16.4, 6.3, 1.25, 14), arco(0.5, -16.7, 3.3, 2.6, 180, 360, 10)];
export const PUNTAS_SOMBRERO = [[0.5, -19.3], [-5.8, -16.4], [6.8, -16.4], [-2.8, -18.4], [3.8, -18.4]];
/** (47, idea 24) Las zetas del sueño, en (x, y) de la escena (abajo a la izquierda de la primera), con `e` px por unidad: dos Z llenas. */
const zeta = (x, y, h) => { const w = h * 0.9, t = h * 0.24; return [[x, y - h], [x + w, y - h], [x + w, y - h + t], [x + t * 1.4, y - t], [x + w, y - t], [x + w, y], [x, y], [x, y - t], [x + w - t * 1.4, y - h + t], [x, y - h + t]]; };
const ZETAS = [zeta(0, 0, 2.6), zeta(3.4, -3.6, 3.2)];
/** La caja de las zetas en sus unidades (desde el punto donde empiezan): para mirarlas contra el cielo. */
export const CAJA_ZETAS = { x0: 0, y0: -6.8, x1: 6.3, y1: 0 };
export function zetas(x, y, e) { return `<path class="oso-zz" d="${ZETAS.map((z) => d(z.map(([u, v]) => [x + u * e, y + v * e]))).join('')}"/>`; }

const TONOS = ['sombra', 'luz', 'medio', 'marino', 'celeste', 'parche', 'cinta', 'bufanda', 'hocico', 'rasgos', 'hocico-arriba', 'rasgos-arriba', 'dormido', 'gorro', 'sombrero', 'hola'];
const d = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`;
/** (Campamento 26) Las piezas de siempre, para dibujar a los mismos osos en otras poses en la interfaz (`arte-osos-poses.js`). */
export const PARTES = { arco, elipse, canto, CAB, PIEZAS, CARA, interior, ROPA, BUFANDA, GORRO, PIE };

/**
 * Los osos en la escena. `lista`: [{ x, y, s, quien }] (el pie de cada uno, su escala y cuál es); `k`: escala de la escena (`ec × 1.1`).
 * Un grupo por oso (`oso oso-grande|chico|mameluco`), de atrás adelante, con un trazo por tono; la sombra de contacto de todos va aparte,
 * debajo. Con `aurora`, cada cara va también mirando arriba (el CSS enseña una u otra); con `cumple`, el grande lleva su gorrito.
 * (Campamento 47) Cada uno lleva además sus ojos cerrados (`oso-dormido`, escondidos); con `sombrero`, el grande su sombrero de palma
 * (sin gorrito); con `hola`, su brazo levantado (188); `asoma`: cuál mira hacia el pueblo cuando pasa algo abajo (229: `oso-asoma`), y
 * los que no son el grande saben hacia qué lado queda él (`oso-hacia-i` o `-d`: hacia ahí se acomodan).
 * Devuelve el contenido del grupo de los osos (decorativo: la descripción de la montaña lo dice).
 */
export function osos(lista, { k = 1, aurora = false, cumple = false, sombrero = false, hola = false, asoma = null } = {}) {
  let pie = '', cuerpos = '';
  const gx = lista.find((o) => o.quien === 'grande')?.x ?? 0;
  for (const { x, y, s = 1, quien = 'grande' } of [...lista].sort((a, b) => a.y - b.y)) {
    const e = k * s * K_OSO, T = (pts) => d(pts.map(([px, py]) => [x + px * e, y + py * e]));
    pie += T(PIE);
    const pl = {};
    const add = (tono, pts) => { pl[tono] = (pl[tono] || '') + T(pts); };
    for (const [tono, pts] of PIEZAS) add(tono, pts);
    add('medio', CANTO_NIEVE);
    add('medio', OREJA_NIEVE);
    for (const [tono, pts] of ROPA[quien] || []) add(tono, pts);
    if (quien !== 'grande') for (const pts of BUFANDA) add('bufanda', pts);
    for (const [tono, lista2] of Object.entries(CARA)) for (const pts of lista2) add(tono, pts);
    if (aurora) for (const [tono, lista2] of Object.entries(CARA_ARRIBA)) for (const pts of lista2) add(`${tono}-arriba`, pts);
    if (cumple && quien === 'grande') add('gorro', GORRO);
    for (const pts of DORMIDO) add('dormido', pts);
    if (sombrero && !cumple && quien === 'grande') for (const pts of SOMBRERO) add('sombrero', pts);
    if (hola && quien === 'grande') { add('hola', ESTIRA[0]); add('hola', ESTIRA_MANOS[0]); }
    // (Campamento 33) Los brazos alzados de estirarse, en un solo trazo y escondidos: dentro del contorno de siempre (nada sale contra el cielo).
    const brazos = [...ESTIRA, ...ESTIRA_MANOS].map(T).join('');
    const extra = `${asoma === quien ? ' oso-asoma' : ''}${quien !== 'grande' ? ` oso-hacia-${gx < x ? 'i' : 'd'}` : ''}`;
    cuerpos += `<g class="oso oso-${quien}${extra}">${TONOS.filter((t) => pl[t]).map((t) => `<path class="oso-${t}${t === 'bufanda' ? ' v-navidad' : ''}" d="${pl[t]}"/>`).join('')}<path class="oso-brazos" d="${brazos}"/></g>`;
  }
  return `<path class="oso-pie" d="${pie}"/>${cuerpos}`;
}

// ---------------------------------------------------------------------------------------------------------------- «Tú»
// (Campamento 31) «Tú» como oso que sube: un cuarto osito, blanco y sin la ropa de los tres (así no se confunde con el grande de la
// cumbre), con su mochila y sus correas naranjas (el naranja es lo tuyo) y su palito. Sentado como ellos: un peluche que alguien hace
// subir. Los pies en (0, 0): montana.js lo pone sobre el punto exacto del sendero, y esa altitud es el dato.
const MOCHILA = [...arco(-7.4, -10.6, 2.6, 2.2, 180, 300, 5), [-4.2, -12.2], [-3.8, -4.4], ...arco(-6.6, -4.6, 2.8, 2, 0, 160, 5)];
const CORREAS = [[[-4.2, -10.4], [-2.6, -10.6], [-1.4, -3.2], [-2.8, -3]], [[2.6, -10.6], [4.2, -10.4], [2.8, -3], [1.4, -3.2]]];
const PALO = [[7.6, -15.6], [8.4, -15.6], [7.6, 0.4], [6.8, 0.4]];
/** Un bracito (una cápsula de `a` a `b`, radio `r`), para los brazos alzados de la celebración. */
const capsula = ([ax, ay], [bx, by], r, n = 6) => { const ang = Math.atan2(by - ay, bx - ax) / RAD; return [...arco(bx, by, r, r, ang - 90, ang + 90, n), ...arco(ax, ay, r, r, ang + 90, ang + 270, n)]; };
const BRAZOS_ARRIBA = { luz: capsula([4.4, -7.4], [8, -15.6], 1.7), medio: capsula([-4.4, -7.4], [-8, -15.6], 1.7), hocico: [elipse(8, -15.6, 1.84, 1.7, 8), elipse(-8, -15.6, 1.84, 1.7, 8)] }; // (pulido) bracitos de peluche
/**
 * (Campamento 33) Los brazos de estirarse: en V, de los hombros a los lados de la cabeza (por fuera de ella, para que se vean sobre la
 * nieve blanca). Salen un poco del contorno del oso: montana.js comprueba sus puntas (`PUNTAS_ESTIRA`) contra la montaña y, si alguna
 * quedara contra el cielo, esos osos no se estiran. Escondidos con `display: none` (no cuentan en su caja: los rótulos ni se enteran).
 */
const ESTIRA = [capsula([4.4, -7.4], [7.8, -14.6], 1.6), capsula([-4.4, -7.4], [-7.8, -14.6], 1.6)];
const ESTIRA_MANOS = [elipse(7.8, -14.6, 1.75, 1.6, 8), elipse(-7.8, -14.6, 1.75, 1.6, 8)];
export const PUNTAS_ESTIRA = [[9.6, -14.6], [-9.6, -14.6], [7.8, -16.25], [-7.8, -16.25]];
/** La caja de «Tú» en sus unidades (de la mochila al palito y de las orejas a la sombra de los pies): para los rótulos y los choques. */
export const CAJA_TU = { x0: -11.2, x1: 9.9, y0: -18.2, y1: 2.5 };

// (Campamento 48) «Tú» con más gestos: piezas dibujadas y escondidas (el CSS las enseña según la hora, `html[data-tu]`) y lo que lleva
// por lo ya alcanzado (solo se dibuja si toca). Todo dentro de CAJA_TU: los rótulos, los osos y la tele no se enteran.
// (191) La carpita naranja de la noche, con su puerta abierta y la luz dentro; el palito de siempre queda clavado al lado.
const CARPA = [[-10.4, 0.2], [-2.2, -14.6], [6.2, 0.2]];
const CARPA_PUERTA = [[-2.2, -12.4], [-5.6, 0.2], [1.2, 0.2]];
const CARPA_LUZ = [[-2.2, -8.6], [-4.3, 0.2], [-0.1, 0.2]];
// (193) De espaldas: la mochila al frente, en medio de la espalda (la cara, las manitas y las correas se esconden).
const MOCHILA_ESPALDA = [...arco(0, -9.2, 3.9, 1.7, 180, 360, 6), ...arco(0, -4.4, 4.4, 2.4, 0, 180, 6)];
// (192) El capote amarillo de la lluviosa: la capucha alrededor de la cara y la capa del cuello abajo (la mochila sigue asomando).
const CAPOTE = [canto(CAB.x, CAB.y, CAB.rx + 0.9, CAB.ry + 0.3, 150, 390, 1.5, 14), prenda(-0.7)];
// (40) El equipo según el campamento ya alcanzado: un rollo de cuerda sobre la mochila desde 1M y un piolet atado a ella desde 10M.
const CUERDA = [elipse(-7.8, -12.9, 2.5, 1.35, 12), arco(-7.8, -12.9, 1.25, 0.6, 360, 0, 10)];
const PIOLET = [[[-10.1, -1.4], [-9.4, -1.6], [-8.0, -16.2], [-8.7, -16.1]], [[-10.6, -16.9], [-6.8, -16.0], [-6.9, -15.4], [-10.5, -16.1]]];
// (195) Los parches de la mochila: uno por medalla de constancia ya ganada, hasta ocho (dos columnas en lo que asoma de la mochila).
const PARCHES = [[-9.1, -10.3], [-7.6, -9.4], [-9.1, -8.4], [-7.6, -7.5], [-9.1, -6.5], [-7.6, -5.6], [-9.1, -4.6], [-7.6, -3.7]];
export const MAX_PARCHES = PARCHES.length;
// (197) El aniversario del primer día: una flor de maquilishuat (cinco pétalos rosados) en lo alto de la mochila.
const FLOR = Array.from({ length: 5 }, (_, i) => { const a = (i * 72 - 90) * RAD; return elipse(-9.4 + 1.05 * Math.cos(a), -12 + 1.05 * Math.sin(a), 0.78, 0.78, 6); });
// (196) El día que se anota una compra, descansa con su tecomate en la mano (el cuerpo y el tapón).
const TECOMATE = [elipse(4.4, -3.4, 1.95, 1.85, 12), elipse(4.4, -6, 1.2, 1.05, 10)];
const TECOMATE_TAPON = elipse(4.4, -7.3, 0.55, 0.45, 6);
/** (48) Todos los puntos de las piezas nuevas (para comprobar que caben en CAJA_TU). */
export const PIEZAS_TU48 = [CARPA, CARPA_PUERTA, CARPA_LUZ, MOCHILA_ESPALDA, ...CAPOTE, ...CUERDA, ...PIOLET, ...FLOR, ...TECOMATE, TECOMATE_TAPON, ...PARCHES.map(([x, y]) => elipse(x, y, 0.62, 0.62, 6))];

/**
 * El oso de «Tú» (decorativo; la descripción de la montaña dice dónde vas). `k`: unidades → px. Un trazo por tono; los brazos alzados
 * de la celebración van dibujados y escondidos (`tu-festeja`: los enseña la clase `festeja` de #m-yo); la bufanda de Navidad
 * (`v-navidad`) y, con `cumple`, el gorrito, como los de la cumbre. `bajo`: lo que va entre su sombra y el osito (la pisada de «Tú»).
 * (Campamento 48) Con `poses`, también la carpa (`tu-carpa`, fuera del osito), la mochila de espaldas y el capote (`tu-lluvia`),
 * escondidos; `equipo` (0, 1: la cuerda, 2: y el piolet), `parches` (cuántos), `flor` y `tecomate`, solo si tocan. El eco no los lleva.
 * (Campamento 56, 269) `banderines`: cuántos lleva el cordel de la carpa (0 a 12). **Sin dibujo todavía** (fila del 65): solo queda dicho
 * en la carpa (`data-banderines`), sin ningún trazo; cuando Fable lo dibuje, irá ahí (un trazo para todos).
 */
export function osoTu({ k = 1, cumple = false, bajo = '', poses = false, equipo = 0, parches = 0, flor = false, tecomate = false, banderines = 0 } = {}) {
  const T = (pts) => d(pts.map(([x, y]) => [x * k, y * k]));
  const pl = {};
  const add = (tono, pts) => { pl[tono] = (pl[tono] || '') + T(pts); };
  if (equipo >= 2) for (const pts of PIOLET) add('piolet', pts);
  add('mochila', MOCHILA);
  if (equipo >= 1) for (const pts of CUERDA) add('cuerda', pts); // el aro de fuera y, al revés, el hueco
  for (const [x, y] of PARCHES.slice(0, Math.max(0, Math.min(MAX_PARCHES, parches)))) add('parches', elipse(x, y, 0.62, 0.62, 6));
  if (flor) for (const pts of FLOR) add('flor', pts);
  for (const [tono, pts] of PIEZAS) add(tono, pts);
  if (poses) add('mochila-espalda', MOCHILA_ESPALDA);
  for (const pts of CORREAS) add('correa', pts);
  if (poses) for (const pts of CAPOTE) add('capote', pts);
  for (const pts of BUFANDA) add('bufanda', pts);
  for (const [tono, lista2] of Object.entries(CARA)) for (const pts of lista2) add(tono, pts);
  if (tecomate) { for (const pts of TECOMATE) add('tecomate', pts); add('tecomate-tapon', TECOMATE_TAPON); }
  if (cumple) add('gorro', GORRO);
  add('palo', PALO);
  const orden = ['piolet', 'mochila', 'cuerda', 'parches', 'flor', 'sombra', 'luz', 'medio', 'mochila-espalda', 'correa', 'capote', 'bufanda', 'hocico', 'rasgos', 'tecomate', 'tecomate-tapon', 'gorro', 'palo'];
  const clase = (t) => `oso-${t}${t === 'bufanda' ? ' v-navidad' : t === 'capote' ? ' tu-lluvia' : ''}`;
  const festeja = `<g class="tu-festeja">${['luz', 'medio'].map((t) => `<path class="oso-${t}" d="${T(BRAZOS_ARRIBA[t])}"/>`).join('')}<path class="oso-hocico" d="${BRAZOS_ARRIBA.hocico.map(T).join('')}"/></g>`;
  const ban = Math.max(0, Math.min(12, Math.floor(Number(banderines) || 0)));
  const carpa = poses ? `<g class="tu-carpa"${ban ? ` data-banderines="${ban}"` : ''}><path class="tu-carpa-tela" d="${T(CARPA)}"/><path class="tu-carpa-puerta" d="${T(CARPA_PUERTA)}"/><path class="tu-carpa-luz" d="${T(CARPA_LUZ)}"/></g>` : '';
  return `<path class="oso-pie" d="${T(PIE)}"/>${bajo}${carpa}<g class="oso oso-tu">${orden.filter((t) => pl[t]).map((t) => `<path class="${clase(t)}" d="${pl[t]}"/>`).join('')}${festeja}</g>`;
}

// ---------------------------------------------------------------------------------------------------------------- el sitio
/** Todos los vértices de un oso (para que nada salga contra el cielo), con el gorrito si toca (el saltito lo suma la regla). */
function vertices(quien, { cumple }) {
  const pts = [...PIEZAS.flatMap(([, p]) => p), ...PIE];
  if (cumple && quien === 'grande') pts.push(...GORRO);
  return pts;
}
/**
 * Las disposiciones que se prueban, en orden (en unidades del oso grande). El grande en el centro, un poco atrás; los otros dos delante y
 * a los lados, apoyados en él (se pintan de atrás adelante, así que pueden tocarse).
 */
const DISPOSICION = {
  1: [[{ quien: 'grande', dx: 0, dy: 0 }]],
  2: [
    [{ quien: 'grande', dx: 0, dy: 0 }, { quien: 'chico', dx: 9.4, dy: 3.4 }],
    [{ quien: 'grande', dx: 0, dy: 0 }, { quien: 'chico', dx: -9.4, dy: 3.4 }],
    [{ quien: 'grande', dx: 0, dy: 0 }, { quien: 'chico', dx: 6.4, dy: 6.8 }],
    [{ quien: 'grande', dx: 0, dy: 0 }, { quien: 'chico', dx: -6.4, dy: 6.8 }],
  ],
  3: [
    [{ quien: 'grande', dx: 0, dy: 0 }, { quien: 'mameluco', dx: -10.2, dy: 2.4 }, { quien: 'chico', dx: 9.4, dy: 3.4 }],
    [{ quien: 'grande', dx: 0, dy: 0 }, { quien: 'chico', dx: -9.4, dy: 3.4 }, { quien: 'mameluco', dx: 10.2, dy: 2.4 }],
    [{ quien: 'grande', dx: 0, dy: 0 }, { quien: 'mameluco', dx: -10.2, dy: 2.4 }, { quien: 'chico', dx: 6.4, dy: 6.8 }],
    [{ quien: 'grande', dx: 0, dy: 0 }, { quien: 'mameluco', dx: 10.2, dy: 2.4 }, { quien: 'chico', dx: 18.6, dy: 5 }],
  ],
};
/** La caja de los osos ya puestos (con la sombra, el saltito, el gorrito y la cabeza que mira arriba), en la escena. */
export function cajaOsos(lista, k, opc = {}) {
  const cs = lista.map(({ x, y, s, quien }) => { const e = k * s * K_OSO, v = [...vertices(quien, opc), ...PIE]; return [Math.min(...v.map((p) => x + p[0] * e)), Math.min(...v.map((p) => y + p[1] * e)) - SALTO, Math.max(...v.map((p) => x + p[0] * e)), Math.max(...v.map((p) => y + p[1] * e))]; });
  return [Math.min(...cs.map((c) => c[0])), Math.min(...cs.map((c) => c[1])), Math.max(...cs.map((c) => c[2])), Math.max(...cs.map((c) => c[3]))];
}

/** Donde se apoya un oso (en sus unidades): los dos lados del asiento y el centro, algo más abajo. Son los que deben quedar en su zona. */
const APOYO = [[-4.8, 0.4], [4.8, 0.4], [0, 0.8]];
/** Los puntos de apoyo de unos osos ya puestos, en la escena. */
export function piesOsos(lista, k) {
  return lista.flatMap(({ x, y, s }) => { const e = k * s * K_OSO; return APOYO.map(([u, v]) => [x + u * e, y + v * e]); });
}

/** ¿El punto (x, y) está dentro del polígono `pts`? (Par e impar, como `sitioOsos`.) */
export function dentroDe(pts, x, y) {
  let d = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
}

/**
 * Dónde se sientan (todo en coordenadas de la escena). Busca cerca de un punto de la nieve al sol bajo la cumbre y prueba, por este
 * orden, la nieve que hay siempre (la de la altitud cero), la nieve de hoy y la roca de la cara al sol justo bajo la cumbre; y los tres
 * osos, la pareja y uno solo. Cada oso: los pies en esa zona; todos sus vértices (con el saltito, el gorrito y la cabeza que mira
 * arriba) dentro de la montaña con 2 px de aire; a 12 px o más del sendero; fuera de la meta (mojón y bandera, con su aire) y de las
 * cajas de texto (`textos`: el saldo, la cabecera, la tarjeta de la entrada). Devuelve { lista, zona, caja, cajas } o null (`caja`:
 * la de todos; `cajas`: la de cada uno, con su sombra, su saltito y su gorrito: con ellas se decide si un rótulo los pisa).
 * geo: { W, H, sx, sy, ec, silueta, cara, nieveMin, nieveHoy, sendero, meta, textos, trio, aurora, cumple }
 */
export function sitioOsos(geo) {
  const { W, H, sx, sy, ec, silueta, cara, nieveMin, nieveHoy, sendero = [], meta = null, textos = [], trio = OSOS_TRIO, aurora = false, cumple = false } = geo;
  const k = ec * 1.1, opc = { aurora, cumple };
  const nv = H * 0.075;
  // La ventana de búsqueda. Para que sea barata (se llama en cada dibujo de la montaña): cada polígono se indexa por filas (solo las
  // aristas que cruzan cada fila) y cada punto se resuelve una sola vez, cuando hace falta (una rejilla de 1 px que se llena sola).
  const x0 = Math.floor(sx - 24 * ec), x1 = Math.ceil(Math.min(W - 2, sx + 110 * ec)), y0 = Math.floor(sy - 45 * ec), y1 = Math.ceil(Math.min(H - 2, sy + 1.8 * nv + 24));
  const ancho = x1 - x0 + 1, alto = y1 - y0 + 1;
  if (ancho <= 0 || alto <= 0) return null;
  const zona = (pts) => {
    const filas = Array.from({ length: alto }, () => []);
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      const a = Math.max(0, Math.ceil(Math.min(yi, yj) - y0)), b = Math.min(alto - 1, Math.floor(Math.max(yi, yj) - y0));
      for (let r = a; r <= b; r++) filas[r].push([xi, yi, xj, yj]);
    }
    const g = new Int8Array(ancho * alto).fill(-1);
    return (x, y) => {
      const i = Math.round(x) - x0, j = Math.round(y) - y0;
      if (i < 0 || j < 0 || i >= ancho || j >= alto) return false;
      const n = j * ancho + i;
      if (g[n] < 0) {
        const px = x0 + i, py = y0 + j;
        let dentro = false;
        for (const [xa, ya, xb, yb] of filas[j]) if ((ya > py) !== (yb > py) && px < ((xb - xa) * (py - ya)) / (yb - ya) + xa) dentro = !dentro;
        g[n] = dentro ? 1 : 0;
      }
      return g[n] === 1;
    };
  };
  const enMonte = zona(silueta), enCara = zona(cara), enMin = zona(nieveMin), enHoy = zona(nieveHoy);
  const senda = sendero.filter(([x, y]) => x > x0 - 20 && x < x1 + 20 && y > y0 - 20 && y < y1 + 20);
  const cajas = [...(meta ? [meta] : []), ...textos];
  const pies = {
    nieve: (x, y) => enMin(x, y) && enCara(x, y),
    nieveHoy: (x, y) => enHoy(x, y) && enCara(x, y),
    cumbre: (x, y) => enCara(x, y) && enMonte(x, y) && y < sy + (H - sy) * 0.3,
  };
  const borde = Object.fromEntries(OSOS.map((q) => [q, contorno(vertices(q, opc))]));
  // Lo que ocupa cada oso (en sus unidades, con su sombra): la misma caja con que después se decide si un rótulo lo pisa.
  const ext = Object.fromEntries(OSOS.map((q) => { const v = vertices(q, opc); return [q, [Math.min(...v.map((p) => p[0])), Math.min(...v.map((p) => p[1])), Math.max(...v.map((p) => p[0])), Math.max(...v.map((p) => p[1]))]]; }));
  /** ¿Cabe un oso (su pie en x, y) en la zona `z`? Primero lo barato (bordes, cajas, pies), después el sendero y el cielo. */
  const cabe = (x, y, s, quien, z) => {
    const e = k * s * K_OSO, [u0, v0, u1, v1] = ext[quien];
    const b0 = x + u0 * e, b1 = y + v0 * e - SALTO, b2 = x + u1 * e, b3 = y + v1 * e;
    if (b0 < 4 || b2 > W - 4 || b1 < 2 || b3 > H - 4) return false;
    for (const c of cajas) if (b0 < c[2] && b2 > c[0] && b1 < c[3] && b3 > c[1]) return false;
    for (const [u, v] of APOYO) if (!pies[z](x + u * e, y + v * e)) return false;
    for (const [px, py] of senda) { const dx = Math.max(b0 - px, 0, px - b2), dy = Math.max(b1 + SALTO - py, 0, py - b3); if (dx * dx + dy * dy < 144) return false; }
    for (const [vx, vy] of borde[quien]) if (!enMonte(x + vx * e, y + vy * e - SALTO - 2)) return false;
    return true;
  };
  // Candidatos cada 2 px, del más cercano al más lejano de un punto de la nieve al sol, abajo a la derecha de la meta. El grande está en
  // el candidato en todas las disposiciones: se prueba una vez por candidato y zona (y se recuerda), y solo después los demás.
  const cx = sx + 34 * ec, cy = sy + 22 * ec, cand = [];
  for (let y = y0 + 20; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) cand.push([x, y, (x - cx) ** 2 + (y - cy) ** 2]);
  cand.sort((a, b) => a[2] - b[2]);
  const ZONAS = ['nieve', 'nieveHoy', 'cumbre'];
  const grande = Object.fromEntries(ZONAS.map((z) => [z, new Int8Array(cand.length).fill(-1)]));
  for (const n of trio ? [3, 2, 1] : [2, 1]) {
    for (const z of ZONAS) {
      for (let ci = 0; ci < cand.length; ci++) {
        const [x, y] = cand[ci];
        if (grande[z][ci] < 0) grande[z][ci] = cabe(x, y, 1, 'grande', z) ? 1 : 0;
        if (!grande[z][ci]) continue;
        for (const disp of DISPOSICION[n]) {
          if (!disp.every(({ quien, dx, dy }) => quien === 'grande' || cabe(x + dx * k * K_OSO, y + dy * k * K_OSO, ESCALA[quien], quien, z))) continue;
          const lista = disp.map(({ quien, dx, dy }) => ({ x: x + dx * k * K_OSO, y: y + dy * k * K_OSO, s: ESCALA[quien], quien }));
          return { lista, zona: z, caja: cajaOsos(lista, k, opc), cajas: lista.map((o) => cajaOsos([o], k, opc)) };
        }
      }
    }
  }
  return null;
}

/** La envolvente convexa de unos puntos, con el punto medio de cada lado (para mirar el cielo con pocos puntos y sin huecos). */
function contorno(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lado = (lista) => { const h = []; for (const q of lista) { while (h.length >= 2 && giro(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  const hull = [...lado(p), ...lado([...p].reverse())];
  return hull.flatMap((q, i) => { const r = hull[(i + 1) % hull.length]; return [q, [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]]; });
}

// ---------------------------------------------------------------------------------------------------------------- lo que se clava al lado
// (Campamento 47, ideas 185, 26 y 190) Lo que se planta en la nieve junto a los osos, fuera de su grupo (no gasta su tope): el oso de
// nieve de diciembre, que crece con los días; el paraguas celeste de las tardes de la lluviosa y la banderita azul y blanca del 13 al 15
// de septiembre (las mismas formas y colores que las de la interfaz, campamento 28). En sus unidades, el pie en (0, 0); `e`: px por unidad.
/** La etapa del oso de nieve ese día (AAAA-MM-DD): 1 una bola (1–7 dic), 2 dos, ya con su cara (8–15), 3 con orejas (16–23), 4 con su bufanda (del 24 al 6 de enero); 0 si no toca. */
export function etapaOsoNieve(dia) {
  const m = dia.slice(5, 7), n = Number(dia.slice(8, 10));
  if (m === '01') return n <= 6 ? 4 : 0;
  if (m !== '12') return 0;
  return n < 8 ? 1 : n < 16 ? 2 : n < 24 ? 3 : 4;
}
/**
 * Una pieza plantada (`tipo`: 'nieve' | 'paraguas' | 'bandera') con el pie en (x, y): { svg, pts } (`pts`: sus vértices en la escena,
 * para mirarlos contra el cielo, el sendero y los rótulos). `etapa`: la del oso de nieve. Trazos con clase `c-plantado` y la suya.
 */
export function plantado(tipo, x, y, e, etapa = 4) {
  const T = (pts) => pts.map(([u, v]) => [x + u * e, y + v * e]);
  const pts = [];
  const trazo = (clase, lista) => { for (const p of lista) pts.push(...T(p)); return `<path class="c-plantado ${clase}" aria-hidden="true" d="${lista.map((p) => d(T(p))).join('')}"/>`; };
  if (tipo === 'nieve') {
    // (67b, Fable) Del 1 al 7, la bola del cuerpo y, a su lado en la nieve, la de la cabeza a medio rodar (una bola sola se leía como un
    // montículo): el 8 ya está arriba. En los mismos trazos (0 nodos).
    const bolas = [elipse(0, -3.3, 4.3, 3.4, 14), ...(etapa === 1 ? [elipse(6.6, -2.3, 2.7, 2.4, 12)] : []), ...(etapa >= 2 ? [elipse(0.2, -8.9, 3, 2.7, 12)] : []), ...(etapa >= 3 ? [elipse(-2.1, -11.2, 0.95, 0.9, 8), elipse(2.5, -11.2, 0.95, 0.9, 8)] : [])];
    const sombra = [canto(0, -3.3, 4.3, 3.4, 115, 245, 1.5, 8), ...(etapa === 1 ? [canto(6.6, -2.3, 2.7, 2.4, 115, 245, 1.0, 8), [[4.6, -0.3], [8.8, -0.3], [8, 0.7], [1.5, 0.8]]] : []), ...(etapa >= 2 ? [canto(0.2, -8.9, 3, 2.7, 115, 245, 1.1, 8)] : []), [[-3.4, -0.6], [3.6, -0.6], [2.4, 0.9], [-9, 1.1]]];
    const bufanda = [[[-2.7, -6.5], [3.1, -6.5], [3.2, -5.4], [-2.8, -5.4]], [[1.6, -5.6], [2.7, -5.6], [3.1, -3.2], [2.1, -3]]];
    // (67a, Fable) Desde que tiene cabeza, su cara: dos ojitos y la nariz de carbón (sin ella era un bulto blanco sobre la nieve blanca). +1 nodo.
    const cara = [elipse(-0.85, -9.5, 0.42, 0.42, 6), elipse(1.5, -9.5, 0.42, 0.42, 6), elipse(0.4, -8.35, 0.72, 0.5, 8)];
    return { svg: trazo('c-nieve-oso', bolas) + trazo('c-nieve-oso c-nieve-sombra', sombra) + (etapa >= 2 ? trazo('c-nieve-oso c-nieve-cara', cara) : '') + (etapa >= 4 ? trazo('c-nieve-oso c-nieve-bufanda', bufanda) : ''), pts };
  }
  if (tipo === 'paraguas') {
    const tela = [...arco(0, -12, 6.2, 5.2, 180, 360, 10), [5.2, -11.2], [3.6, -12], [2, -11.2], [0, -12], [-2, -11.2], [-3.6, -12], [-5.2, -11.2]];
    return { svg: trazo('c-lluvia c-paraguas-palo', [[[-0.3, -17.4], [0.3, -17.4], [0.3, 0.4], [-0.3, 0.4]]]) + trazo('c-lluvia c-paraguas', [tela]), pts };
  }
  const azul = [[[-0.25, -13], [0.25, -13], [0.25, 0.4], [-0.25, 0.4]], [[0.25, -13], [6, -13.2], [6, -12], [0.25, -11.8]], [[0.25, -10.2], [6, -10.4], [6, -9.2], [0.25, -9]]];
  return { svg: trazo('c-patria c-bandera', azul) + trazo('c-patria c-bandera-b', [[[0.25, -11.8], [6, -12], [6, -10.4], [0.25, -10.2]]]), pts };
}
