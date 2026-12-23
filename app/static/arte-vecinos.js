// Campamento 35 · El Pueblo de los Osos: los vecinos del valle son osos polares (los de la cumbre son los peluches de la familia; estos,
// los vecinos: mismo pelo blanco, otra talla, otra ropa, otra vida). Funciones puras que devuelven SVG como texto (sin DOM ni el
// `rnd()` de la montaña). «Talla pueblo»: de pie, cabezota redonda, dos orejitas, hocico de palma y nariz oscura, con su sombra propia
// del lado contrario al astro; sin contornos. Todo el pueblo sale en UN trazo por tono (un solo rubor para todas las caras) y sin estilos en línea.
// Orden de pintado de los tonos: pelo → sombra propia → ropa (tres colores) → palma (sombrero, canasto, escoba, delantal) → pelo de
// encima (orejas que asoman, manitas sobre lo que cargan) → rasgos (nariz, ojos, lo negro) → brasa (la plancha de la pupusera).
// Quién está dónde depende del turno (cielo.js: `turno`, por la hora y el día de El Salvador) y nunca de las cuentas ni de las compras.
const f1 = (n) => n.toFixed(1);
const RAD = Math.PI / 180;
export const TONOS = ['perro', 'pelo', 'som', 'capa', 'r0', 'r1', 'r2', 'azul', 'palma', 'metal', 'pelo2', 'rasgo', 'brasa']; // ('azul', solo el 15 de septiembre; 'perro', el perro escondido de la Navidad: campamento 41; 'metal', la máscara del disfraz de diciembre: campamento 57; 'capa', el verde oscuro de su capa por detrás, antes que la ropa: 67a)
/** Cuánto mide una unidad del dibujo frente a la unidad del pueblo (`u`): el adulto queda en unas 6.7 u (una persona de antes, 7). */
export const E = 0.82;
/** La talla de un osezno frente a un adulto. */
export const OSEZNO = 0.62;
/** Cuántos vecinos caben como mucho en la escena (la pelota no cuenta): lo decide el tamaño de la pantalla, nunca las cuentas (107). */
export const MAX_VECINOS = 8;

const arco = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * RAD; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
// Una pieza: ['e', cx, cy, rx, ry] (elipse) o ['p', [[x, y]…]] (polígono) o ['a', cx, cy, r, grosor] (aro: una rueda).
const e = (cx, cy, rx, ry = rx) => ['e', cx, cy, rx, ry];
// La pupila se cala en su propio trazo. A talla de pueblo omitimos el
// destello si va a ocupar menos de medio píxel.
const ojo = (x, y, rx, ry = rx) => ['o', x, y, rx, ry];
const p = (...pts) => ['p', pts];
const aro = (cx, cy, r, g) => ['a', cx, cy, r, g];
/** La media luna de sombra de una elipse, del lado contrario al astro (−x). */
const luna = (cx, cy, rx, ry, hondo = 0.42) => ['p', [...arco(cx, cy, rx, ry, 105, 255, 6), ...arco(cx - rx * hondo, cy, rx * 0.62, ry * 0.9, 250, 110, 4)]];

// ------------------------------------------------------------------------------------------------ el oso de pie, de frente
// 311 · El mismo pelaje crema y las mejillas de los paseantes. Los
// perfiles se mantienen dentro de las orejas para no cambiar el reparto.
const CAB = { y: -6.15, rx: 2.54, ry: 2.12 };
// La expresión se resuelve al trazar. No añade capas de ojos a la multitud.
const gesto = (x, y, sonrisa) => sonrisa
  ? p([x-.45,y+.17],[x-.35,y-.16],[x-.09,y-.33],[x+.14,y-.31],[x+.37,y-.12],[x+.43,y+.17],[x+.13,y-.01],[x-.07,y-.05])
  : ojo(x, y, .335, .397);
const cabeza = (dx = 0, dy = 0, ojos = true, emocion = '') => [
  ['pelo', e(dx, CAB.y + dy, CAB.rx, CAB.ry)], ['pelo', e(dx - 1.85, CAB.y + dy - 1.6, 0.74)], ['pelo', e(dx + 1.85, CAB.y + dy - 1.6, 0.74)],
  ['som', luna(dx, CAB.y + dy, CAB.rx, CAB.ry)], ['som', e(dx - 1.85, CAB.y + dy - 1.6, 0.55)],
  ['chapa', e(dx - 1.85, CAB.y + dy - 1.6, .4)], ['chapa', e(dx + 1.85, CAB.y + dy - 1.6, .4)],
  // Bajo las orejas, los mechones y el hocico se leen a escala de pueblo.
  ['pelo2', p([dx - 1, dy - 7.82], [dx - 0.46, dy - 8.03], [dx - 0.7, dy - 8.26], [dx - 0.16, dy - 8.14], [dx + 0.15, dy - 8.37], [dx + 0.27, dy - 8.15], [dx + 0.81, dy - 8.23], [dx + 0.62, dy - 7.84])],
  ['pelo2', e(dx + 0.24, CAB.y + dy + 0.6, 1.02, .76)],
  ['chapa', e(dx - 1.29, CAB.y + dy + .46, .51, .24)], ['chapa', e(dx + 1.74, CAB.y + dy + .46, .47, .24)],
  ['rasgo', emocion === 'canta' ? e(dx + .28, dy - 5.02, .29, .28) : p([dx - 0.32, dy - 5.41], [dx + 0.02, dy - 5.15], [dx + 0.28, dy - 5.35], [dx + 0.54, dy - 5.15], [dx + 0.92, dy - 5.41], [dx + 0.63, dy - 4.99], [dx + 0.28, dy - 5.08], [dx - 0.02, dy - 4.99])],
  ['rasgo', ojo(dx + .28, CAB.y + dy + .36, .41, .33)],
  ...(ojos ? [['rasgo', gesto(dx - .88, CAB.y + dy - .26, emocion)], ['rasgo', gesto(dx + 1.38, CAB.y + dy - .26, emocion && emocion !== 'guino')]] : []),
];
// (67b, Fable) La cabeza del osezno: la de siempre y sus dos ojitos, más grandes que los de un adulto para que a su talla (0.62) midan lo
// mismo en pantalla (sin ellos, junto al disfrazado de diciembre, que sí tiene cara, los demás se veían a medio dibujar). 0 nodos.
const cabezaCh = (dy=0) => [...cabeza(0, dy, false), ['rasgo', ojo(-.88, CAB.y + dy - .29, .42, .48)], ['rasgo', ojo(1.38, CAB.y + dy - .29, .42, .48)]];
// El caminante separa las patas del pelaje solo mientras cruza la calle.
// Los demás siguen en un trazo por tono, incluidas las fotos del ascenso.
const PATA_I = e(-1.02, -0.3, 0.9, 0.52), PATA_D = e(1.02, -0.3, 0.9, 0.52);
const PEDAL = p([-.91,-3.71],[-.45,-3.99],[.66,-3.72],[1.09,-3.33],[.7,-2.41],[.56,-1.91],[.99,-1.57],[.95,-1.31],[-.05,-1.23],[-.39,-1.61],[-.23,-2.75],[-1.22,-3.4]);
const cuerpo = () => [
  ['pelo', PATA_I], ['pelo', PATA_D],
  ['pelo', e(0, -2.5, 1.95, 2.4)], ['som', luna(0, -2.5, 1.95, 2.4, 0.36)],
];
const brazos = (izq = 0, der = 0) => [ // 0 = caído; 1 = arriba
  ['pelo', izq ? e(-2.2, -4.7, 0.62, 1.3) : e(-2.05, -2.9, 0.62, 1.25)], ['som', izq ? e(-2.2, -4.7, 0.62, 1.3) : e(-2.05, -2.9, 0.62, 1.25)],
  ['pelo', der ? e(2.2, -4.7, 0.62, 1.3) : e(2.05, -2.9, 0.62, 1.25)],
  ['palma', e(izq ? -2.2 : -2.23, izq ? -5.41 : -1.96, 0.37, 0.33)],
  ['palma', e(der ? 2.2 : 2.23, der ? -5.41 : -1.96, 0.37, 0.33)],
];
// La ropa (un color por oso: `r`): nunca le pasa por encima a la barbilla. No repite la de la familia (ni el azul marino con su parche
// ni el mameluco celeste): verde, rojo teja y maíz.
const camisa = (r) => [[r, p([-1.1, -4.4], [1.1, -4.4], [2.6, -3.75], [2.62, -2.75], [1.95, -2.85], [1.98, -1.75], [-1.98, -1.75], [-1.95, -2.85], [-2.62, -2.75], [-2.6, -3.75])],
  ['pelo2', p([-1.22, -4.03], [0, -3.68], [1.22, -4.03], [0.85, -3.21], [0, -3.55], [-0.85, -3.21])],
  ['palma', p([-1.96, -2.21], [0, -2.08], [1.96, -2.21], [1.96, -1.82], [0, -1.7], [-1.96, -1.82])],
  ['palma', p([0,-3.12],[.25,-2.89],[0,-2.65],[-.25,-2.89])]];
const vestido = (r) => [
  [r, p([-1.1, -4.4], [1.1, -4.4], [2.12, -3.64], [2, -2.71], [2.55, -0.98], [1.04, -0.72], [-0.44, -0.68], [-1.78, -0.76], [-2.55, -0.98], [-2, -2.71], [-2.12, -3.64])],
  ['pelo2', p([-1.16, -4.14], [0, -3.82], [1.16, -4.14], [0.61, -3.52], [0, -3.59], [-0.61, -3.52])],
  ...[-2, -1, 0, 1, 2].map((i) => {
    const x = i * 0.88, y = -1.14 - Math.abs(i) * 0.08;
    return ['palma', p([x, y - 0.31], [x + 0.22, y], [x, y + 0.23], [x - 0.22, y])];
  }),
  ['pelo2', p([-2.1, -2.67], [0, -2.46], [2.1, -2.67], [2.14, -2.42], [0, -2.18], [-2.14, -2.42])],
];
const delantal = () => [
  ['palma', p([-0.95, -3.5], [0.95, -3.5], [1.24, -1.4], [0.84, -1.05], [-0.84, -1.05], [-1.24, -1.4])],
  ['pelo2', p([-0.72, -2.47], [0.69, -2.47], [0.56, -1.92], [0, -1.75], [-0.53, -1.91])],
];
const pantaloncito = (r) => [[r, p([-1.9, -2.6], [1.9, -2.6], [1.95, -0.9], [0.2, -0.9], [0, -1.5], [-0.2, -0.9], [-1.95, -0.9])],
  [r, p([-1.41, -4.14], [-0.99, -4.07], [-0.66, -3.21], [0.66, -3.21], [0.99, -4.07], [1.41, -4.14], [1.23, -2.53], [-1.23, -2.53])],
  ['palma', p([-0.58, -2.36], [0.58, -2.36], [0.41, -1.99], [0, -1.83], [-0.41, -1.99])]];
const sombrero = (dy = 0) => [ // de palma: ala ancha y copa baja; las orejas asoman a los lados de la copa
  ['palma', e(0, -7.95 + dy, 3.15, 0.6)], ['palma', p([-1.2, -7.9 + dy], [1.2, -7.9 + dy], [0.92, -9.15 + dy], [-0.92, -9.15 + dy])],
  ['pelo2', e(-1.9, -8.25 + dy, 0.6, 0.5)], ['pelo2', e(1.9, -8.25 + dy, 0.6, 0.5)],
  ['rasgo', p([-1.05, -8.72 + dy], [1.05, -8.72 + dy], [1.12, -8.43 + dy], [0, -8.34 + dy], [-1.12, -8.43 + dy])],
];
const canasto = (r) => [ // el canasto en la cabeza, con lo que lleva
  ['r0',p([.09,-9.32],[.68,-9.98],[1.68,-9.9],[1.29,-9.31])],
  ['palma', p([-1.75, -8.15], [1.75, -8.15], [1.4, -9.4], [-1.4, -9.4])], [r, e(-.78, -9.43, .55, .45)], [r, e(.04, -9.52, .58, .48)], [r, e(.8, -9.47, .54, .44)],
  ['pelo2', p([-1.46,-9.11],[1.44,-9.11],[1.49,-8.94],[-1.49,-8.94])],
  ...[-.88,.72].map(i=>['pelo2',e(i,-9.56,.14,.1)]),
  ...[-1, 0, 1].map(i=>['pelo2', p([i*.78-.24,-8.77],[i*.78+.08,-8.77],[i*.78+.24,-8.51],[i*.78-.08,-8.51])]),
];

/** (Campamento 41) Las piezas de un oso movidas (`dx`, `dy`): para los que van de dos en dos (el abrazo) o en alto (la escalera, en hombros). */
const mv = (ps, dx, dy = 0) => ps.map(([t, q]) => [t, q[0] === 'p' ? ['p', q[1].map(([x, y]) => [x + dx, y + dy])] : [q[0], q[1] + dx, q[2] + dy, ...q.slice(3)]]);
// (Campamento 41) El perro de la plaza, echado (el mismo de arte-pueblo.js, en unidades de vecino): con los cohetes se esconde bajo el
// árbol de la plaza, y el 25 a mediodía, bajo la mesa del recalentado (el de siempre se esconde con el CSS esos turnos).
const PERRO_V = [[-1.0, -0.55], [-0.3, -0.75], [0.2, -1.55], [1.4, -1.95], [2.9, -1.85], [3.6, -1.5], [3.9, -2.45], [4.0, -3.05], [4.15, -3.55], [4.5, -3.05], [4.95, -2.95], [5.75, -2.6], [5.9, -2.35], [5.5, -2.1], [4.8, -1.95], [4.45, -1.2], [5.8, -0.45], [5.85, 0], [0.3, 0], [-0.25, -0.25]].map(([x, y]) => [x * 0.976, y * 0.976]);
/** Los personajes (101): cada uno, una lista de [tono, pieza] en sus unidades (el pie en 0, 0; el astro por +x). `r` = su color de ropa. */
const TIPOS = {
  campesino: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ...sombrero()],
  vendedora: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...delantal(), ...cabeza(), ...canasto('r1')],
  vecina: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...cabeza()],
  vecino: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza()],
  // el que se estira al amanecer: los dos brazos arriba
  estira: (r) => [...cuerpo(), ...brazos(1, 1), ...camisa(r).map(([t, [, pts]]) => [t, ['p', pts.filter(([x, y]) => !(Math.abs(x) > 2.2 && y > -3.5))]]), ...cabeza(0, 0.15)],
  // La abuela lleva anteojos de aro y un rebozo tejido.
  abuela: (r) => [
    ['rasgo', p([-1.9, 0], [-1.5, 0], [-1.6, -1.2], [1.6, -1.2], [1.5, 0], [1.9, 0], [2.0, -1.6], [-2.0, -1.6])],
    ['pelo', e(0, -3.1, 2.05, 1.85)], ['pelo', e(-1.15, -1.15, 0.9, 0.55)], ['pelo', e(1.15, -1.15, 0.9, 0.55)],
    [r, p([-1.15, -4.55], [1.15, -4.55], [2.45, -3.3], [2.2, -1.9], [0, -2.5], [-2.2, -1.9], [-2.45, -3.3])],
    ...cabeza(0, 0.55),
    ['rasgo', aro(-0.83, -5.98, 0.83, 0.16)], ['rasgo', aro(1.32, -5.98, 0.83, 0.16)],
    ['rasgo', p([-0.09, -6], [0.61, -6.04], [0.61, -5.84], [-0.09, -5.82])],
    ['palma', p([-2.31, -2.77], [-1.47, -3.32], [0, -2.97], [1.48, -3.32], [2.3, -2.78], [1.49, -3.03], [0, -2.63], [-1.47, -3.03])],
    ['pelo2', e(0, -3.29, 0.28)],
  ],
  // con la escoba: el palo en diagonal y las cerdas; la manita encima
  escoba: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...delantal(), ...cabeza(),
    ['palma', p([2.3, -4.9], [2.7, -4.9], [4.0, -0.9], [3.6, -0.9])], ['palma', p([3.3, -1.0], [4.4, -1.0], [4.9, 0.1], [3.2, 0.1])], ['pelo2', e(2.75, -3.2, 0.6, 0.55)]],
  // el osezno (lo escala `OSEZNO`), con su pantaloncito
  osezno: (r) => [...cuerpo(), ...brazos(), ...pantaloncito(r), ...cabezaCh()],
  // el osezno con el brazo arriba: sostiene el hilo de su piscucha (o saluda)
  oseznoArriba: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabezaCh()],
  // la pelota de los oseznos
  pelota: () => [
    ['pelo', e(0, -.75, .75)],
    ['r1', p([-.41,-.85],[-.04,-1.17],[.4,-.92],[.26,-.43],[-.24,-.44])],
    ['rasgo', p([-.6,-1.2],[-.15,-1.49],[-.22,-1.26])],
    ['rasgo', p([.57,-1.23],[.74,-.68],[.49,-.8])],
    ['rasgo', p([-.46,-.16],[.03,-.02],[-.09,-.27])],
  ],
  // (Campamento 36) de espaldas, de camino a misa o mirando el nacimiento (sin cara: la nuca y las orejas)
  // De espaldas se ven la costura de la boina, la tira de la
  // mochila y el broche. Las dos orejas sobresalen por los lados.
  espaldas: r=>[...cuerpo(), ...brazos(), ...vestido(r),
    ['pelo',e(0,CAB.y,CAB.rx,CAB.ry)], ['pelo',e(-1.85,CAB.y-1.6,.74)], ['pelo',e(1.85,CAB.y-1.6,.74)],
    ['som',luna(0,CAB.y,CAB.rx,CAB.ry)],
    [r,p([-2.33,-6.93],[-1.88,-7.61],[-1.12,-8.18],[.39,-8.41],[1.24,-8.12],[1.98,-7.45],[2.38,-6.93],[1.13,-6.59],[-.95,-6.55])],
    ['pelo2',p([-2.36,-6.99],[0,-6.76],[2.37,-6.99],[2.29,-6.59],[0,-6.32],[-2.22,-6.6])],
    ['palma',p([-.12,-8.41],[.25,-8.36],[.97,-6.76],[.64,-6.64])],
    ['pelo2',e(-.49,-8.07,.46,.4)],
    ['rasgo',p([-1.85,-4.07],[-1.63,-4.21],[.98,-2.7],[.83,-2.38])],
    ['palma',p([-.49,-3.35],[1.49,-3.32],[1.58,-1.87],[1.21,-1.68],[-.26,-1.68],[-.54,-2.08])],
    ['rasgo',p([-.46,-3.26],[.54,-2.92],[1.49,-3.3],[1.48,-2.97],[.45,-2.65],[-.47,-3.02])],
    ['pelo2',e(.46,-2.76,.21)], ['pelo2',e(-.58,-.9,.5,.42)]],
  // (36, idea 109) el padre a la puerta de la iglesia, el domingo: sotana negra y alzacuellos
  cura: () => [...cuerpo(), ...brazos(), ['rasgo', p([-1.1, -4.4], [1.1, -4.4], [2.6, -3.75], [2.62, -2.75], [2.0, -2.85], [2.4, -0.45], [-2.4, -0.45], [-2.0, -2.85], [-2.62, -2.75], [-2.6, -3.75])], ['pelo2', p([-0.5, -4.4], [0.5, -4.4], [0.4, -3.95], [-0.4, -3.95])], ...cabeza()],
  // (36) el abanderado del 15 de septiembre: el asta y la bandera azul, blanca y azul, sin escudo (el blanco, del pelo de encima)
  abanderado: (r) => [...cuerpo(), ...brazos(0, 1), ...camisa(r), ...cabeza(),
    ['rasgo', p([2.45, -11.6], [2.75, -11.6], [2.75, -3.3], [2.45, -3.3])], ['azul', p([2.75, -11.5], [6.6, -11.3], [6.6, -8.5], [2.75, -8.7])], ['pelo2', p([2.75, -10.55], [6.6, -10.35], [6.6, -9.45], [2.75, -9.65])]],
  // (36) el del bombo de la banda de paz
  bombo: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(0,0,true,'guino'), ['azul', e(0, -2.3, 1.95, 1.95)], ['pelo2', e(0, -2.3, 1.45, 1.45)], ['rasgo', p([-2.6,-3.48],[-.98,-2.47],[-1.11,-2.23],[-2.7,-3.23])], ['rasgo', e(-.97,-2.3,.31)], ['rasgo', p([2.46,-3.11],[.69,-2.06],[.78,-1.8],[2.56,-2.83])], ['rasgo',e(.74,-1.95,.31)]],
  // (36, idea 113) en Nochebuena y el 31, el osezno con su estrellita encendida (quieta: no titila)
  oseznoLuz: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabezaCh(), ['rasgo', p([2.15, -7.4], [2.35, -7.4], [2.35, -5.6], [2.15, -5.6])], ['brasa', e(2.25, -7.9, 0.7)]],
  // la pupusera detrás de su plancha (la plancha y su mesa, en negro; las pupusas, de masa; la brasa, encendida)
  pupusera: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...delantal(), ...cabeza(),
    ['rasgo', p([-3.6, -3.1], [3.6, -3.1], [3.6, -2.5], [3.0, -2.5], [3.0, 0], [2.6, 0], [2.6, -2.5], [-2.6, -2.5], [-2.6, 0], [-3.0, 0], [-3.0, -2.5], [-3.6, -2.5])],
    ['palma', e(-1.9, -3.3, 0.75, 0.3)], ['palma', e(0.1, -3.3, 0.75, 0.3)], ['palma', e(2.0, -3.3, 0.75, 0.3)], ['pelo2', e(1.2, -3.75, 0.6, 0.5)], ['brasa', e(0, -1.9, 2.2, 0.45)]],
  // 314 · Cuadro de paso bajo, parrilla sujeta al eje trasero, un pie
  // en el pedal y las manos sobre el manillar. El gorro es el de Alba.
  panadero: (r) => [
    ...[-2.6,2.9].flatMap(x=>[
      ['rasgo',aro(x,-1.35,1.35,.26)],['palma',aro(x,-1.35,.35,.21)],['rasgo',e(x,-1.35,.17)],
    ]),
    ['rasgo',p([-4.38,-3.17],[-1.19,-3.17],[-1.23,-2.92],[-2.89,-2.92],[-2.53,-1.41],[-2.72,-1.38],[-3.15,-2.92],[-4.29,-2.92])],
    ['rasgo',p([-2.6,-1.47],[-.91,-3.42],[-.47,-3.48],[.24,-1.64],[1.99,-3.34],[1.82,-4.38],[2.56,-4.38],[2.51,-4.15],[2.09,-4.12],[2.99,-1.39],[2.74,-1.29],[2.04,-3.01],[.32,-1.19],[.06,-1.18],[-.8,-3.15],[-2.53,-1.19])],
    ['rasgo',p([-2.6,-1.49],[.19,-1.49],[.28,-1.25],[-2.6,-1.24])],
    ['pelo',e(-.16,-4.68,1.64,1.46)],['pelo',PEDAL],
    ['rasgo',p([-1.96,-3.61],[-.12,-3.59],[-.19,-3.36],[-1.68,-3.31])],
    [r,p([-1.41,-6.02],[.96,-6.23],[1.76,-5.15],[.94,-3.75],[-1.79,-3.71],[-1.86,-4.75])],
    ['pelo2',p([-.13,-5.51],[.92,-5.51],[1.2,-4.13],[-.23,-4.17])],
    ['pelo2',e(1.83,-4.55,.73,.42)],
    ['palma',p([-2.21,-5.42],[-1.16,-5.94],[.75,-5.95],[.35,-5.47],[-1.06,-5.55],[-2.44,-5.08])],
    ['pelo',e(-.86,-8.42,.76)],['pelo',e(1.79,-8.4,.68)],
    ['pelo',e(.45,-7.26,2.05,1.76)],['pelo',e(2.28,-6.91,.97,.73)],
    ['chapa',e(-.96,-8.49,.39)],['chapa',e(1.92,-8.41,.35)],['chapa',e(.26,-6.85,.51,.29)],
    ['rasgo',e(3.01,-7.09,.42,.34)],['rasgo',ojo(1.38,-7.61,.38,.43)],
    ['rasgo',p([1.83,-6.72],[2.29,-6.58],[2.91,-6.8],[2.71,-6.5],[2.35,-6.38],[2.04,-6.44])],
    // El gorrito se inclina hacia atrás y deja las orejas al aire.
    ['pelo2',p([-.67,-8.92],[-1.38,-9.16],[-1.47,-9.57],[-1.2,-9.87],[-.85,-9.99],[-.42,-9.89],
      [-.26,-10.11],[.05,-10.25],[.42,-10.2],[.78,-9.96],[1.3,-10.05],[1.74,-9.83],[1.87,-9.4],[1.64,-9.12],[1.39,-8.94])],
    ['palma',p([-.47,-9.55],[-.23,-9.5],[-.07,-9.04],[-.26,-9.07])],
    ['palma',p([.77,-9.56],[.93,-9.49],[.73,-9.09],[.55,-9.09])],
    [r,p([-.89,-8.97],[1.57,-9.04],[1.57,-8.67],[-.62,-8.55])],
    // La cesta ajustada al portaequipaje, con dos panes y un paño.
    ['palma',p([-4.6,-4.32],[-1.97,-4.32],[-2.12,-3.11],[-4.28,-3.11])],
    ['palma',e(-3.9,-4.48,.61,.68)],['palma',e(-2.88,-4.71,.61,.84)],
    ['pelo2',p([-4.53,-4.28],[-2,-4.28],[-2.01,-4.06],[-4.43,-4.06])],
    ['pelo2',p([-4.16,-4.87],[-3.94,-4.96],[-3.58,-4.57],[-3.83,-4.52])],
    ['pelo2',p([-3.21,-5.21],[-3,-5.3],[-2.62,-4.97],[-2.81,-4.88])],
    ['pelo2',p([-3.06,-4.19],[-2.09,-4.2],[-2.37,-3.45])],
    ['rasgo',p([-4.35,-3.72],[-3.16,-3.72],[-3.02,-3.57],[-4.33,-3.57])],
    ['palma',e(.47,-1.22,.63,.14)],['pelo2',e(2.24,-4.59,.38,.29)],
  ],
  // la siesta del mediodía: sentado en el suelo, la cabeza caída y el sombrero sobre los ojos
  siesta: (r) => [
    ['pelo', e(0, -2.0, 2.0, 1.95)], ['som', luna(0, -2.0, 2.0, 1.95, 0.36)], ['pelo', e(-1.5, -0.35, 1.25, 0.5)], ['pelo', e(1.7, -0.35, 1.25, 0.5)],
    [r, p([-1.15, -3.8], [1.15, -3.8], [2.35, -2.8], [2.0, -1.2], [-2.0, -1.2], [-2.35, -2.8])],
    ['pelo', e(0.3, -4.9, CAB.rx, CAB.ry)], ['pelo', e(-1.55, -6.5, 0.74)], ['pelo', e(2.15, -6.5, 0.74)], ['som', luna(0.3, -4.9, CAB.rx, CAB.ry)],
    ['palma', e(0.75, -4.05, 1.05, 0.75)], ['rasgo', e(0.85, -4.3, 0.55, 0.38)],
    ['palma', p([-2.7, -5.9], [3.5, -5.2], [3.4, -4.7], [-2.8, -5.4])], ['palma', p([-0.8, -5.7], [1.6, -5.4], [1.3, -6.6], [-0.4, -6.85])],
    ['pelo2', e(-1.6, -6.45, 0.55, 0.45)], ['pelo2', e(2.2, -6.2, 0.55, 0.45)],
  ],
  // ---- (Campamento 41) La Navidad entera: los personajes de las maquetas aprobadas (prototipo v4), en la misma talla y los mismos tonos.
  sentado: (r) => [
    ['rasgo', p([-2.3,0],[-1.9,0],[-1.9,-1.2],[1.6,-1.2],[1.5,0],[1.9,0],[2,-1.6],[-1.9,-1.6],[-1.9,-3.7],[-2.3,-3.7])],
    ['pelo',e(0,-3.1,2.05,1.85)], ['pelo',e(-1.15,-1.15,.9,.55)], ['pelo',e(1.15,-1.15,.9,.55)],
    [r,p([-1.1,-3.77],[1.1,-3.77],[2.3,-3.2],[2,-2.23],[.37,-1.83],[-1.91,-2.19],[-2.3,-3.12])],
    ['pelo2',e(-2,-2.5,.6,.67)], ['pelo2',e(2,-2.5,.6,.67)],
    ...cabeza(0,.55),
    ['palma',p([-1.58,-3.46],[.1,-3.2],[1.54,-3.48],[1.49,-3.06],[.18,-2.8],[-1.56,-3.12])],
    ['pelo2',e(.28,-2.43,.21)]],
  huacal: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ['palma', p([0.9, -3.5], [3.0, -3.5], [2.6, -2.5], [1.3, -2.5])], ['pelo2', e(1.95, -2.5, 0.6, 0.45)]],
  matate: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ...sombrero(), ['palma', p([1.2, -3.4], [3.4, -3.4], [3.2, -1.0], [1.4, -1.0])], ['r2', e(1.8, -3.5, 0.5, 0.8)], ['r2', e(2.8, -3.6, 0.5, 0.8)], ['rasgo', p([-1.3, -4.3], [-0.9, -4.3], [1.9, -3.2], [1.5, -3.0])]],
  tendedero: () => [['rasgo', p([-7.2, 0], [-6.85, 0], [-6.85, -6.7], [-7.2, -6.7])], ['rasgo', p([6.85, 0], [7.2, 0], [7.2, -6.7], [6.85, -6.7])], ['rasgo', p([-7, -6.45], [7, -6.25], [7, -6.1], [-7, -6.3])],
    ['r1', p([-5.6, -6.25], [-3.7, -6.2], [-3.9, -3.6], [-5.4, -3.6])], ['pelo2', p([-3.0, -6.2], [0.4, -6.15], [0.4, -2.8], [-3.0, -2.8])], ['r2', p([1.2, -6.15], [2.9, -6.1], [3.3, -4.0], [0.9, -4.0])], ['r0', p([3.9, -6.1], [5.7, -6.05], [5.5, -3.3], [4.1, -3.3])]],
  abrazo: (r) => [
    ...mv([...cuerpo(), ...vestido(r)], -1.83),
    ...mv([...cuerpo(), ...camisa('r2')], 1.83),
    ...cabeza(-2.15, 0, true, 'sonrie'), ...cabeza(2.15, 0, true, 'sonrie'),
    ['pelo2', p([-2.16,-3.06],[-.25,-2.75],[1.27,-2.69],[.91,-3.33],[-2.45,-3.83])],
    ['pelo2', p([-1.22,-2.74],[-1.25,-2.25],[2.18,-2.99],[2.47,-3.74])],
    ['pelo2', e(1.11, -3.12, .55, .49)], ['pelo2', e(-1.26, -2.45, .53, .48)],
    ['palma', e(1.12,-3.07,.25,.18)], ['palma', e(-1.23,-2.43,.25,.17)]],
  mesa: () => [['rasgo', p([-7.6, 0], [-7.2, 0], [-7.2, -2.4], [7.2, -2.4], [7.2, 0], [7.6, 0], [7.6, -2.9], [-7.6, -2.9])], ['pelo2', p([-7.9, -3.4], [7.9, -3.4], [7.9, -2.3], [-7.9, -2.3])],
    ['r1', e(-5.2, -3.7, 0.9, 0.35)], ['r2', e(-2.2, -3.7, 0.9, 0.35)], ['r0', e(0.8, -3.7, 0.9, 0.35)], ['r2', e(3.6, -3.7, 0.9, 0.35)], ['palma', p([5.2, -5.2], [6.4, -5.2], [6.6, -3.5], [5.0, -3.5])], ['brasa', e(-0.7, -4.6, 0.3, 0.55)]],
  brindis: (r) => [...cuerpo(), ...brazos(0, 1), ...camisa(r), ...cabeza(0,0,true,'sonrie'),
    ['palma',aro(2.44,-6.5,.23,.11)],['pelo2',e(2.32,-5.71,.36,.39)], ['pelo2', e(2.34,-6.91,.41,.12)], ['palma', p([1.9, -6.9], [2.7, -6.9], [2.55, -5.9], [2.05, -5.9])]],
  regalo: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...cabeza(), ['r1', p([0.2, -3.9], [2.6, -3.9], [2.6, -1.9], [0.2, -1.9])], ['r2', p([1.2, -3.9], [1.6, -3.9], [1.6, -1.9], [1.2, -1.9])], ['r2', p([0.6, -4.5], [1.4, -3.9], [2.2, -4.5], [1.4, -4.1])], ['pelo2', e(0.2, -2.6, 0.5, 0.45)]],
  // Dos juguetes de arrastre. La cabina y el pico quedan del lado
  // del hilo para que se reconozcan incluso a la escala del portal.
  oseznoJuguete: (r) => [...cuerpo(), ...brazos(), ...pantaloncito(r), ...cabezaCh(),
    ['rasgo', p([2.1, -2.62], [2.36, -2.68], [3.78, -1.18], [3.53, -1.05])],
    ['r0', p([3.25, -1.36], [6.4, -1.36], [6.23, -.57], [3.4, -.57])],
    ...(r === 'r1' ? [
      ['r2', p([3.67,-1.3],[3.67,-2.55],[4.51,-2.55],[4.51,-1.3])],
      ['r1', p([4.8,-1.3],[4.8,-2.94],[6.17,-2.94],[6.17,-1.3])],
      ['palma', p([4.49,-3.27],[6.36,-3.27],[6.36,-2.78],[4.49,-2.78])],
    ] : [
      ['palma', e(5.06,-1.75,1.09,.7)],['palma', e(4.22,-2.53,.76)],
      ['r0', p([3.11,-2.48],[3.86,-2.71],[3.73,-2.18])],['rasgo', e(4.12,-2.68,.18)],
    ]),
    ['rasgo', e(4.1,-.45,.51)], ['rasgo', e(5.8,-.45,.51)]],
  volcancito: () => [['r1', p([-0.7, 0], [0.7, 0], [0.25, -1.5], [-0.25, -1.5])], ['brasa', p([-0.2, -1.5], [0.2, -1.5], [1.3, -4.2], [0.3, -2.8], [0, -4.9], [-0.3, -2.8], [-1.3, -4.2])]],
  hombros: (r) => [...cuerpo(), ...brazos(1, 1), ...camisa(r), ...cabeza(), ...mv([['pelo', e(0, -2.5, 1.95, 2.4)], ...pantaloncito('r1'), ...cabezaCh()].map(([t, q]) => [t, q[0] === 'p' ? ['p', q[1].map(([x, y]) => [x * 0.62, y * 0.62])] : [q[0], q[1] * 0.62, q[2] * 0.62, q[3] * 0.62, (q[4] ?? q[3]) * 0.62]]), 0, -7.6)],
  escalera: (r) => [['palma', p([-2.2, 0], [-1.8, 0], [-0.4, -11], [-0.8, -11])], ['palma', p([1.2, 0], [1.6, 0], [0.6, -11], [0.2, -11])], ['palma', p([-1.7, -2.6], [1.3, -2.6], [1.25, -2.2], [-1.65, -2.2])], ['palma', p([-1.3, -5.4], [1.0, -5.4], [0.95, -5.0], [-1.25, -5.0])], ['palma', p([-1.0, -8.2], [0.8, -8.2], [0.75, -7.8], [-0.95, -7.8])],
    ...mv([...cuerpo(), ...brazos(1, 1), ...camisa(r), ...cabeza()], 0, -5.2)],
  tamales: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...delantal(), ...cabeza(),
    ['rasgo', p([-2.8, -3.4], [2.8, -3.4], [2.3, -0.9], [-2.3, -0.9])], ['rasgo', e(0, -3.4, 2.9, 0.55)], ['r0', e(-1.0, -3.7, 1.1, 0.5)], ['r0', e(0.9, -3.8, 1.1, 0.5)], ['brasa', e(0, -0.5, 2.5, 0.5)], ['pelo2', e(1.9, -4.3, 0.6, 0.5)]],
  polvora: () => [['r1', p([-4, -0.3], [-3.2, -0.5], [-3.0, 0], [-3.8, 0.1])], ['palma', p([-1.2, -0.4], [-0.3, -0.2], [-0.5, 0.2], [-1.3, 0])], ['r1', p([1.4, -0.5], [2.3, -0.3], [2.1, 0.1], [1.3, 0])], ['palma', p([3.6, -0.2], [4.4, -0.4], [4.5, 0.1], [3.7, 0.2])], ['rasgo', p([-2.2, 0.3], [-1.6, 0.2], [-1.5, 0.6], [-2.1, 0.6])]],
  // la mesa de la cena en el teléfono: la versión corta (cuatro platos no caben en su calle)
  mesaCorta: () => [['rasgo', p([-4.4, 0], [-4.0, 0], [-4.0, -2.4], [4.0, -2.4], [4.0, 0], [4.4, 0], [4.4, -2.9], [-4.4, -2.9])], ['pelo2', p([-4.7, -3.4], [4.7, -3.4], [4.7, -2.3], [-4.7, -2.3])],
    ['r1', e(-2.6, -3.7, 0.9, 0.35)], ['r2', e(0.4, -3.7, 0.9, 0.35)], ['palma', p([2.2, -5.2], [3.4, -5.2], [3.6, -3.5], [2.0, -3.5])], ['brasa', e(-1.1, -4.6, 0.3, 0.55)]],
  // el 31 por la tarde, los volcancitos que preparan los oseznos (apagados: sin chispas)
  volcancitoApagado: () => [['r1', p([-0.7, 0], [0.7, 0], [0.25, -1.5], [-0.25, -1.5])], ['pelo2', p([-0.55, -0.55], [0.55, -0.55], [0.48, -0.8], [-0.48, -0.8])]],
  // el perro de la plaza, echado donde se esconde
  perroEchado: () => [['perro', p(...PERRO_V)]],
  // ---- (Campamento 40) El día entero del pueblo: los personajes de las maquetas aprobadas (prototipo v4), en la misma talla y tonos.
  // (136) la tortillera del mediodía: su comal redondo sobre la hornilla de barro, la brasa debajo y las tortillas (de día; no es la
  // plancha de la pupusera)
  tortillera: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...delantal(), ...cabeza(),
    ['palma', p([-3.1, 0], [-2.7, -2.3], [2.7, -2.3], [3.1, 0])], ['rasgo', e(0, -2.45, 3.2, 0.45)],
    ['pelo2', e(-1.6, -2.8, 0.85, 0.3)], ['pelo2', e(0.3, -2.8, 0.85, 0.3)], ['brasa', e(0, -0.75, 1.3, 0.5)], ['pelo2', e(1.3, -4.0, 0.62, 0.5)], ['pelo2', e(2.1, -3.75, 0.62, 0.5)]],
  // (137) el osezno a la salida de la escuela, con su bolsón cruzado
  oseznoBolson: (r) => [...cuerpo(), ...brazos(), ...pantaloncito(r), ...cabezaCh(),
    ['rasgo', p([-1.3, -4.3], [-0.9, -4.3], [1.9, -2.3], [1.5, -2.1])], ['palma', p([0.9, -2.7], [3.0, -2.7], [3.0, -0.8], [0.9, -0.8])]],
  // (138) la siesta en hamaca: sus dos postes, la hamaca y el de la siesta acostado con el sombrero en la cara (quieta: mecerse es la 199)
  hamaca: (r) => [['rasgo', p([-6.4, 0], [-6.0, 0], [-6.0, -5.6], [-6.4, -5.6])], ['rasgo', p([6.0, 0], [6.4, 0], [6.4, -5.6], [6.0, -5.6])],
    [r, p([-6.1, -5.3], [-4, -3.0], [0, -1.7], [4, -3.0], [6.1, -5.3], [6.1, -4.5], [4, -1.9], [0, -0.7], [-4, -1.9], [-6.1, -4.5])],
    ['pelo', e(0.6, -3.0, 2.7, 1.15)], ['pelo', e(-3.0, -3.7, 1.55, 1.35)], ['pelo', e(-4.1, -4.75, 0.6)], ['som', luna(-3.0, -3.7, 1.55, 1.35)], ['pelo', e(3.3, -3.3, 0.9, 0.55)],
    ['palma', p([-4.4, -4.6], [-1.6, -4.9], [-1.7, -4.3], [-4.3, -4.0])], ['palma', e(-2.9, -4.95, 0.9, 0.6)]],
  // (143) el jueves, en el tendedero van los uniformes de la escuela: camisas blancas y pantalones oscuros (el lunes, las sábanas:
  // `tendedero`, el mismo del 31)
  tendederoJueves: () => [['rasgo', p([-7.2, 0], [-6.85, 0], [-6.85, -6.7], [-7.2, -6.7])], ['rasgo', p([6.85, 0], [7.2, 0], [7.2, -6.7], [6.85, -6.7])], ['rasgo', p([-7, -6.45], [7, -6.25], [7, -6.1], [-7, -6.3])],
    ['pelo2', p([-6.2, -6.3], [-3.6, -6.25], [-3.3, -5.5], [-3.9, -5.3], [-3.9, -3.9], [-5.9, -3.9], [-5.9, -5.3], [-6.5, -5.5])], ['rasgo', p([-2.6, -6.2], [-0.8, -6.2], [-0.9, -3.2], [-1.5, -3.2], [-1.7, -4.6], [-1.9, -3.2], [-2.5, -3.2])],
    ['pelo2', p([0.2, -6.15], [2.8, -6.1], [3.1, -5.4], [2.5, -5.2], [2.5, -3.8], [0.5, -3.8], [0.5, -5.2], [-0.1, -5.4])], ['rasgo', p([3.8, -6.1], [5.6, -6.05], [5.5, -3.3], [4.9, -3.3], [4.7, -4.6], [4.5, -3.3], [3.9, -3.3])]],
  // (143) donde la calle es corta (el teléfono, el escritorio de un solo corredor), el tendedero corto: el mismo, más estrecho
  tendederoCorto: () => TIPOS.tendedero().map(([t, q]) => [t, ['p', q[1].map(([x, y]) => [x * 0.55, y])]]),
  tendederoJuevesCorto: () => TIPOS.tendederoJueves().map(([t, q]) => [t, ['p', q[1].map(([x, y]) => [x * 0.55, y])]]),
  // los oseznos de espaldas (la espera del 31, mirando la torre): su pantaloncito y la nuca
  oseznoEspaldas: (r) => [...cuerpo(), ...brazos(), ...pantaloncito(r), ['pelo', e(0, CAB.y, CAB.rx, CAB.ry)], ['pelo', e(-1.85, CAB.y - 1.6, 0.74)], ['pelo', e(1.85, CAB.y - 1.6, 0.74)], ['som', luna(0, CAB.y, CAB.rx, CAB.ry)]],
  // ---- (Campamento 52) Vecinos con oficio: cada uno con su prenda (idea 230), con los mismos tonos de siempre (0 nodos).
  // La tortillera sin su comal: su vestido y su delantal (de noche es la pupusera); con el brazo arriba, saluda.
  delantal: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...delantal(), ...cabeza()],
  delantalSaluda: (r) => [...cuerpo(), ...brazos(0, 1), ...vestido(r), ...delantal(), ...cabeza(0,0,true,'sonrie')],
  // La de la tienda (su canasto en la cabeza), saludando.
  vendedoraSaluda: (r) => [...cuerpo(), ...brazos(0, 1), ...vestido(r), ...delantal(), ...cabeza(0,0,true,'guino'), ...canasto('r1')],
  // La maestra: su libro bajo el brazo (tapa oscura y el canto de las hojas); el viernes, con el ramo que le dieron los oseznos.
  maestra: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...cabeza(),
    ['r0',p([.84,-3.93],[3.25,-3.54],[2.91,-1.54],[.58,-1.86])],
    ['palma',p([1.07,-3.73],[3.15,-3.39],[2.88,-1.75],[.85,-2.07])],
    ['pelo2',p([1.22,-3.78],[3.15,-3.47],[3.11,-3.24],[1.11,-3.57])],
    ['pelo2',p([1.71,-3.45],[2.02,-3.36],[1.93,-2.82],[1.76,-3.01],[1.61,-2.86])],
    ['pelo2',e(2.54,-2.3,.52,.4)],
  ],
  maestraRamo: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...cabeza(), ['r0', p([0.9, -4.6], [1.15, -4.6], [1.5, -2.6], [1.25, -2.6])], ['r0', p([1.75, -4.4], [2.0, -4.4], [1.6, -2.6], [1.35, -2.6])], ['r1', e(0.85, -5.0, 0.55)], ['r2', e(1.75, -4.8, 0.5)], ['r1', e(2.3, -5.3, 0.45)], ['pelo2', e(1.45, -2.65, 0.6, 0.5)]],
  // Sentada con su cuaderno abierto: corrige por la tarde o, en vacaciones, lee.
  lee: r=>[...TIPOS.sentado(r),
    [r,p([-1.61,-3.19],[.34,-2.91],[2.8,-3.3],[2.72,-1.95],[.47,-1.61],[-1.47,-1.99])],
    ['pelo2',p([-1.47,-3.43],[-.32,-3.38],[.47,-3.1],[1.4,-3.39],[2.58,-3.46],[2.31,-2.2],[1.41,-2.21],[.47,-1.95],[-.3,-2.17],[-1.25,-2.21])],
    ['rasgo',p([.38,-3.1],[.58,-3.1],[.59,-1.94],[.37,-1.94])],
    ['rasgo',p([1.14,-3],[1.92,-3.15],[1.86,-2.95],[1.15,-2.79])]],
  // El pescador: camisa, sombrero y, cuando vuelve del lago, la sarta de pescados colgando de la mano; o sentado remendando la atarraya.
  pescador: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ...sombrero()],
  pescadorSarta: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ...sombrero(), ['rasgo', p([2.3, -2.0], [2.5, -2.0], [2.5, -0.6], [2.3, -0.6])],
    ['pelo2', p([1.9, -1.7], [2.4, -1.5], [2.0, -0.3], [1.7, -0.6])], ['pelo2', p([2.45, -1.5], [2.95, -1.6], [3.1, -0.4], [2.7, -0.2])], ['pelo2', p([2.2, -0.9], [2.65, -0.8], [2.55, 0.2], [2.2, 0.1])]],
  pescadorSaluda: (r) => [...cuerpo(), ...brazos(0, 1), ...camisa(r), ...cabeza(0,0,true,'sonrie'), ...sombrero()],
  remienda: (r) => [...TIPOS.sentado(r), ...sombrero(0.55), ['palma', p([-0.6, -2.9], [3.4, -2.6], [3.9, -0.2], [0.1, -0.5])], ['rasgo', p([0.6, -2.8], [0.8, -2.8], [1.4, -0.4], [1.2, -0.4])], ['rasgo', p([2.0, -2.7], [2.2, -2.7], [2.7, -0.3], [2.5, -0.3])], ['rasgo', p([-0.3, -1.7], [3.6, -1.5], [3.6, -1.3], [-0.3, -1.5])]],
  // El sacristán (de oscuro: su ropa va con `r: 'rasgo'`) con su manojo de llaves en la mano.
  sacristan: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...pantaloncito(r), ...cabeza(), ['pelo2', aro(2.35, -1.75, 0.5, 0.17)], ['pelo2', p([2.25, -1.3], [2.45, -1.3], [2.45, -0.75], [2.25, -0.75])]],
  // El milpero: camisa, sombrero y su chuzo (el palo de sembrar), más alto que él.
  milpero: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ...sombrero(), ['rasgo', p([2.45, -10.2], [2.7, -10.2], [2.75, 0], [2.5, 0])], ['pelo2', e(2.15, -2.9, 0.6, 0.55)]],
  milperoSaluda: (r) => [...cuerpo(), ...brazos(0, 1), ...camisa(r), ...cabeza(0,0,true,'guino'), ...sombrero(), ['rasgo', p([-2.7, -9.6], [-2.45, -9.6], [-2.5, 0], [-2.75, 0])], ['pelo2', e(-2.15, -2.9, 0.6, 0.55)]],
  // (236) El recado del día: un osezno con algo en las manos (un huacal tapado, unas flores, un pollito en su caja) o de vuelta con un dulce.
  oseznoHuacal: (r) => [...cuerpo(), ...brazos(), ...pantaloncito(r), ...cabezaCh(), ['palma', p([0.6, -3.6], [3.0, -3.6], [2.7, -1.7], [0.9, -1.7])], ['pelo2', p([0.4, -3.9], [3.2, -3.9], [3.0, -3.3], [0.6, -3.3])]],
  oseznoFlores: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabezaCh(), ['r0', p([2.12, -7.4], [2.32, -7.4], [2.32, -5.6], [2.12, -5.6])], ['r1', e(2.22, -7.8, 0.75)], ['r2', e(2.22, -7.8, 0.3)]],
  oseznoPollito: (r) => [...cuerpo(), ...brazos(), ...pantaloncito(r), ...cabezaCh(), ['palma', p([0.7, -3.3], [3.1, -3.3], [3.0, -1.6], [0.8, -1.6])], ['r2', e(1.9, -3.75, 0.7, 0.6)], ['r2', e(2.35, -4.4, 0.42)], ['brasa', p([2.7, -4.45], [3.15, -4.35], [2.7, -4.25])]],
  oseznoDulce: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabezaCh(), ['r1', e(2.25, -6.0, 0.45)]],
  // ---- (237) Las cosas de cada quien (sin pie: no son vecinos): la bicicleta del panadero recostada, el comal frío de la tortillera (el
  // sábado, la olla de los tamales), la atarraya del pescador tendida en su palo y la escoba de la de la tienda junto a su puerta.
  bicicleta: () => [['rasgo', aro(-2.6, -1.35, 1.35, 0.3)], ['rasgo', aro(2.9, -1.35, 1.35, 0.3)],
    ['rasgo', p([-2.6, -1.5], [-0.6, -3.5], [2.2, -3.4], [2.9, -1.4], [2.6, -1.3], [2.0, -3.1], [-0.4, -3.2], [0.4, -1.3], [0.1, -1.2], [-0.7, -3.0], [-2.4, -1.2])],
    ['rasgo', p([-0.9, -3.4], [-0.6, -3.4], [-0.5, -4.3], [-0.8, -4.3])], ['rasgo', p([-1.4, -4.5], [-0.2, -4.5], [-0.2, -4.2], [-1.4, -4.2])],
    ['palma', p([-4.6, -4.4], [-1.9, -4.4], [-2.2, -2.9], [-4.3, -2.9])]],
  // El comal descansa sobre dos pies de barro. A la olla del sábado
  // se le ven las asas y las puntas de las hojas de los tamales.
  comal: () => [
    ['palma',p([-2.4,0],[-2.1,-1.8],[2.1,-1.8],[2.4,0])],
    ['rasgo',e(0,-1.95,2.5,.35)],
    ['rasgo',p([-2.4,0],[-2.1,-1.78],[-1.75,-1.65],[-1.95,-.34],[-1,-.34],[-.85,-.93],[-.5,-1.2],[.5,-1.2],[.85,-.93],[1,-.34],[1.97,-.34],[1.72,-1.65],[2.1,-1.78],[2.4,0])],
  ],
  olla: () => [
    ['r0',p([-1.58,-3.25],[-.36,-3.01],[.01,-2.48],[.37,-3.06],[1.63,-3.3],[.89,-2.39],[-.92,-2.39])],
    ['palma',p([-2.2,0],[-1.8,-.5],[1.8,-.5],[2.2,0])],
    ['palma',p([-1.65,-2.52],[1.65,-2.52],[1.85,-1.5],[1.56,-.69],[1,-.3],[-1,-.3],[-1.56,-.69],[-1.85,-1.5])],
    ['rasgo',aro(-1.68,-1.98,.47,.21)],['rasgo',aro(1.68,-1.98,.47,.21)],
    ['rasgo',e(0,-2.52,1.93,.27)],['rasgo',p([-1.75,-1.34],[-1,-.74],[.81,-.71],[1.74,-1.6],[1.63,-.7],[1,-.28],[-1,-.28],[-1.48,-.58])],
  ],
  atarraya: () => [['rasgo', p([-0.15, 0], [0.15, 0], [0.15, -7.2], [-0.15, -7.2])], ['palma', p([0, -7.0], [2.6, -1.0], [1.4, -0.4], [0, -0.8], [-1.4, -0.4], [-2.6, -1.0])],
    ['rasgo', p([-0.05, -6.8], [0.05, -6.8], [0.1, -0.8], [-0.1, -0.8])], ['rasgo', p([-1.6, -2.6], [1.6, -2.6], [1.7, -2.4], [-1.7, -2.4])], ['rasgo', p([-0.8, -4.6], [0.8, -4.6], [0.9, -4.4], [-0.9, -4.4])]],
  escobaSola: () => [['palma', p([-0.6, -6.2], [-0.3, -6.2], [0.4, -1.1], [0.1, -1.1])], ['palma', p([-0.4, -1.2], [0.9, -1.2], [1.2, 0], [-0.7, 0])]],
  // ---- (Campamento 49) Los actores partidos: lo que se mueve va en su capa pequeña (montana.js: capaVecino) y lo que se queda, en el
  // dibujo grande. La figura entera (sin capa: la entrada, la película) es la de siempre, y su caja de choque también.
  // (199) la hamaca se mece: los postes se quedan; la hamaca y el que duerme en ella, a su capa
  hamacaPostes: (r) => TIPOS.hamaca(r).slice(0, 2),
  hamacaSola: (r) => TIPOS.hamaca(r).slice(2),
  // (200) la tortillera palmea: los brazos y la tortilla que palmea, a su capa; el cuerpo, el comal y la brasa se quedan
  tortilleraCuerpo: (r) => { const q = TIPOS.tortillera(r); return [...q.slice(0, 4), ...q.slice(7, -2)]; },
  tortilleraManos: (r) => { const q = TIPOS.tortillera(r); return [...q.slice(4, 7), ...q.slice(-2)]; },
  // (201) la estrellita del osezno titila: la chispa, a su capa (un ambiental); el osezno con su varita se queda
  oseznoLuzSin: (r) => TIPOS.oseznoLuz(r).slice(0, -1),
  estrellita: (r) => TIPOS.oseznoLuz(r).slice(-1),
  // ---- (Campamento 42) Las fiestas del resto del año: los personajes de las maquetas aprobadas (prototipo-vida4.patch), con las mismas
  // piezas y los mismos tonos (0 nodos: van en los trazos de siempre).
  ramos: (r) => [...cuerpo(), ...brazos(0, 1), ...vestido(r), ...cabeza(), // (149) con su palma
    ['palma', p([2.0, -5.2], [2.4, -5.2], [3.9, -11.6], [3.0, -12.2], [2.5, -9.2], [1.4, -12.0], [0.7, -11.3], [1.9, -8.2])], ['r0', p([2.3, -9.0], [4.6, -10.4], [4.3, -9.6])]],
  oseznoLlanta: () => [...cuerpo(), ...brazos(1, 1), ...cabezaCh(), ['rasgo', aro(0, -2.4, 3.1, 1.05)]], // (151) al lago con su llanta
  guitarra: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(0,0,true,'canta'), ...sombrero(), ['palma', e(0.6, -2.4, 1.5, 1.2)], ['palma', e(-0.4, -3.1, 1.0, 0.85)], ['pelo2', e(.42, -2.54, .64)], ['rasgo', e(0.42, -2.54, 0.42)],
    ['palma',e(-3.96,-5.32,.14)],['palma',e(-3.44,-5.59,.13)],['pelo2',p([-.7,-3.29],[1.44,-2.13],[1.3,-1.93],[-.85,-3.07])],
    ['rasgo', p([-4.05,-5.29],[-3.36,-4.96],[-3.08,-5.34],[-3.86,-5.82],[-4.1,-5.57])],
    ['pelo2', e(-2.29,-4.28,.4,.48)], ['rasgo', p([-0.6, -3.5], [-0.3, -3.8], [-3.9, -5.6], [-4.1, -5.2])], ['pelo2', e(1.6, -2.4, 0.55, 0.45)]], // (153) las mañanitas
  flores: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...cabeza(), // (153, 159) con su ramo
    ['r0', p([0.5, -3.7], [1.2, -3.7], [1.5, -1.9], [1.1, -1.9])], ['r1', e(0.25, -4.15, 0.62)], ['r2', e(1.35, -4.3, 0.62)], ['r1', e(0.85, -4.85, 0.5)], ['pelo2', e(1.0, -3.2, 0.6, 0.45)]],
  corona: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ['r2', aro(0, -2.3, 1.9, 0.6)], ['r1', e(-1.6, -2.3, 0.45)], ['r1', e(1.6, -2.3, 0.45)], ['r1', e(0, -3.9, 0.45)], ['r1', e(0, -0.7, 0.45)]], // (159) la corona de papel
  velita: () => [['pelo2', p([-0.3, -1.7], [0.3, -1.7], [0.3, 0], [-0.3, 0])], ['brasa', e(0, -2.25, 0.5, 0.7)]], // (159) frente a cada casa, el anochecer del 2
  oseznoElote: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabezaCh(), ['palma', p([2.1, -6.6], [2.35, -6.6], [2.35, -5.4], [2.1, -5.4])], ['r2', e(2.22, -7.6, 0.55, 1.05)]], // (156, 220) el elote loco
  oseznoFarol: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabezaCh(), // (157) el farolito del 14 de septiembre
    ['rasgo', p([2.15, -8.6], [2.35, -8.6], [2.35, -5.6], [2.15, -5.6])], ['brasa', p([1.35, -10.8], [3.15, -10.8], [3.4, -8.6], [1.1, -8.6])], ['r1', p([1.2, -11.3], [3.3, -11.3], [3.15, -10.8], [1.35, -10.8])]],
  antorcha: (r) => [...cuerpo(), ...brazos(0, 1), ...camisa(r), ...cabeza(), ['palma', p([2.0, -8.6], [2.5, -8.6], [2.4, -5.2], [2.1, -5.2])], ['brasa', p([1.5, -8.6], [3.0, -8.6], [2.7, -9.8], [2.25, -11.0], [1.8, -9.7])]], // (157) la antorcha
  pinata: () => [['rasgo', p([-0.1, -21], [0.1, -21], [0.1, -14.2], [-0.1, -14.2])], ['r2', p([0, -15.6], [0.8, -13.6], [-0.8, -13.6])], ['r2', p([0, -9.2], [0.8, -11.2], [-0.8, -11.2])], // (158) la piñata, colgada
    ['r0', p([-3.2, -12.4], [-1.2, -13.2], [-1.2, -11.6])], ['r0', p([3.2, -12.4], [1.2, -13.2], [1.2, -11.6])], ['r1', e(0, -12.4, 1.6)], ['pelo2', e(0, -12.4, 0.6)]],
  vendado: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabeza(0, 0, false), // (158) el vendado, con su palo (sin ojos: van bajo la venda)
    ['r1', p([-2.3, -6.85], [2.3, -6.85], [2.3, -6.2], [-2.3, -6.2])], ['palma', p([1.9, -10.2], [2.3, -10.3], [2.6, -5.0], [2.2, -5.0])]],
  oseznoIndito: () => [...cuerpo(), ...brazos(), ['palma', camisa('x')[0][1]], ['r1', p([-1.1, -4.5], [1.1, -4.5], [0, -3.3])], ...cabezaCh(), ...sombrero()], // (160) cotón de manta, pañuelo rojo y sombrerito
  // ---- (Campamento 43) Las temporadas del pueblo: los personajes de las maquetas aprobadas (prototipo-vida4.patch; el osezno sentado en
  // el suelo, de prototipo-vida5.patch), con las mismas piezas y los mismos tonos (0 nodos).
  // (152) el osezno que baja mangos con su vara larga, y su canasto en el suelo con los que ya bajó
  oseznoVara: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabezaCh(),
    ['palma', p([2.0, -15.5], [2.4, -15.5], [2.5, -4.6], [2.1, -4.6])], ['palma', p([-5.2, -1.7], [-2.9, -1.7], [-3.2, 0], [-4.9, 0])], ['r2', e(-4.05, -1.9, 1.05, 0.55)]],
  // (154) sembrando con el chuzo (el de la siembra, más corto que el del milpero)
  chuzo: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ...sombrero(), ['palma', p([2.35, -7.6], [2.7, -7.6], [2.85, 0.2], [2.5, 0.2])], ['pelo2', e(2.6, -3.3, 0.6, 0.55)]],
  // (155) la del atol: su olla grande sobre la brasa y el cucharón
  atolera: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...delantal(), ...cabeza(),
    ['rasgo', p([-2.8, -3.4], [2.8, -3.4], [2.3, -0.9], [-2.3, -0.9])], ['rasgo', e(0, -3.4, 2.9, 0.55)], ['r2', e(0, -3.45, 2.2, 0.32)], ['brasa', e(0, -0.5, 2.5, 0.5)],
    ['palma', p([1.5, -6.6], [1.8, -6.6], [1.2, -3.4], [0.9, -3.4])], ['pelo2', e(1.6, -5.7, 0.6, 0.5)]],
  // (163) la portería de palo de la mejenga (una cosa: no es un vecino)
  porteria: () => [['pelo2', p([-4, 0], [-3.7, 0], [-3.7, -5], [3.7, -5], [3.7, 0], [4, 0], [4, -5.3], [-4, -5.3])]],
  // (164) el osezno sentado en el suelo, en la rueda de los cuentos
  oseznoSuelo: (r) => [['pelo', e(0, -1.5, 2.0, 1.5)], ['pelo', e(-1.5, -0.4, 1.0, 0.5)], ['pelo', e(1.5, -0.4, 1.0, 0.5)], [r, p([-1.7, -2.6], [1.7, -2.6], [1.9, -1.0], [-1.9, -1.0])], ['pelo2', e(-1.34,-1.34,.57,.46)], ['pelo2', e(1.34,-1.34,.57,.46)], ...cabezaCh(2.2)],
  // ---- (Campamento 45) Los animales de aquí: los de las maquetas aprobadas (prototipo-vida4.patch), sin cambios de forma. Quietos y en
  // los tonos de siempre (lo oscuro, la cresta roja, el verde del garrobo, los ojos encendidos): van en los mismos trazos (0 nodos).
  gallo: () => [['rasgo', p([-1.6, -1.0], [-1.9, -2.8], [-1.2, -2.0], [-0.2, -2.2], [0.5, -3.4], [1.1, -3.6], [1.6, -3.1], [1.2, -2.9], [1.1, -1.6], [0.3, -0.8], [0.3, 0], [0, 0], [0, -0.8], [-0.9, -0.8])], ['r1', p([0.5, -3.5], [0.8, -4.1], [1.1, -3.6], [1.4, -4.0], [1.5, -3.3])]],
  zanates: () => [['rasgo', p([-3.2, -0.9], [-2.2, -1.3], [-1.6, -1.0], [-2.0, -0.6], [-1.2, 0], [-3.4, -0.5])], ['rasgo', p([0.2, -0.9], [1.2, -1.3], [1.8, -1.0], [1.4, -0.6], [2.2, 0], [0, -0.5])], ['rasgo', p([3.8, -0.9], [4.8, -1.3], [5.4, -1.0], [5.0, -0.6], [5.8, 0], [3.6, -0.5])]],
  garrobo: () => [['r0', p([-3.4, -0.3], [-1.2, -0.9], [0.6, -1.3], [1.8, -1.9], [2.7, -1.7], [2.9, -1.2], [1.9, -0.9], [1.5, -0.3], [0.9, 0], [0.7, -0.5], [-0.8, -0.3], [-1.0, 0], [-1.5, 0], [-1.5, -0.3])], ['rasgo', e(2.3, -1.5, 0.18)]],
  // (Campamento 44) Lluvia y verano: las poses de la maqueta v4 (`prototipo-vida4.patch`), tal cual: la vecina con su paraguas, el que se
  // tapa con una hoja de huerta (camisa sin mangas: los brazos arriba la sujetan) y el osezno que salta en un charco; los charcos, de la
  // maqueta v5 (`charcos3`, en el tono de la sombra con un brillo de pelo).
  paraguas: (r) => [...cuerpo(), ...brazos(0, 1), ...vestido(r), ...cabeza(),
    ['rasgo', p([2.1, -10.4], [2.35, -10.4], [2.35, -4.6], [2.1, -4.6])], [r, ['p', [...arco(1.0, -9.3, 4.6, 2.5, 180, 360, 14), [4.45,-9], [3.2,-9.3], [2.2,-8.93], [1,-9.3], [0,-8.93], [-1.2,-9.3], [-2.25,-9]]]],
    ['palma', p([0.84,-11.78], [-0.52,-11.04], [-1.38,-9.4], [0,-9.07], [0.14,-10.43])],
    ['palma', p([1.1,-11.78], [2.11,-10.39], [2.3,-9.08], [3.19,-9.36], [2.54,-10.76])]],
  hojaHuerta: (r) => [...cuerpo(), ...brazos(1, 1), ...camisa(r).map(([t, [, pts]]) => [t, ['p', pts.filter(([x, y]) => !(Math.abs(x) > 2.2 && y > -3.5))]]), ...cabeza(0, 0.15),
    ['r0', p([-5.0, -7.5], [-4.6, -8.5], [-2, -9.5], [1.5, -9.7], [4.8, -8.8], [5.4, -7.9], [1.6, -8.7], [-2, -8.6])], ['pelo2', e(-2.3, -8.8, 0.55)], ['pelo2', e(2.3, -9.0, 0.55)]],
  oseznoSalta: (r) => [...mv([...cuerpo(), ...brazos(1, 1), ...pantaloncito(r), ...cabezaCh()], 0, -1.3), ['som', e(0, 0.25, 3.4, 0.6)], ['pelo2', e(-2.6, -0.5, 0.35, 0.5)], ['pelo2', e(2.7, -0.7, 0.35, 0.5)]],
  charcos3: () => [['som', e(-4, 0, 3.4, 0.75)], ['som', e(2.4, 0.9, 2.5, 0.55)], ['som', e(6.2, -0.4, 1.5, 0.38)], ['pelo2', e(-4.6, -0.15, 1.5, 0.2)], ['pelo2', e(2.0, 0.8, 1.0, 0.15)], ['pelo2', e(6.0, -0.45, 0.55, 0.1)]], // (67a) un brillo en cada charco: sin él, al anochecer se leían como sombras
  // (Campamento 54) La memoria del día, de la maqueta v5 (`prototipo-vida5.patch`, tal cual): los charcos que se secan (250) y los
  // papelitos de la piñata en la plaza la mañana del 2 de octubre (249, `s-confeti`).
  charcos2: () => [['som', e(-4, 0, 2.3, 0.5)], ['som', e(2.4, 0.9, 1.4, 0.32)], ['pelo2', e(-4.4, -0.1, 1.0, 0.15)], ['pelo2', e(2.2, 0.85, 0.55, 0.1)]],
  charcos1: () => [['som', e(-4, 0, 1.2, 0.28)], ['pelo2', e(-4.2, -0.06, 0.5, 0.09)]],
  // (67a, Fable) Los papelitos eran motas de menos de 1 px en el teléfono: ahora son catorce, más grandes y repartidos por los mismos
  // seis pasos de plaza, en los cuatro colores del papel de china (ninguno en el tono de la brasa, que de noche brilla), junto a lo que
  // quedó de la piñata.
  confeti: () => [...[['r1', -5.4, -0.1, 0.15], ['r2', -3.2, 0.5, -0.15], ['r0', -4.2, 1.0, 0.1], ['azul', -1.9, 0.9, 0.2], ['r1', -0.2, 1.0, -0.1], ['r2', 0.7, 0.3, 0.15], ['azul', 1.9, 0.5, -0.2],
    ['r0', 2.6, -0.6, 0.15], ['r1', 3.9, -0.1, -0.15], ['r2', 4.6, 0.9, 0.1], ['azul', 5.4, 0.2, 0.2], ['r0', 3.2, 0.9, -0.1], ['r1', -2.6, -0.6, 0.2], ['r2', -5.3, 0.9, -0.1]]
    .map(([t, x, y, g]) => [t, p([x - 0.6, y - 0.3 + g], [x + 0.6, y - 0.3 - g], [x + 0.55, y + 0.35 - g], [x - 0.55, y + 0.35 + g])]),
    ['r2', p([-1.4, -1.9], [0.2, -2.3], [1.0, -0.9], [-0.6, -0.3])], ['r1', p([-0.9, -1.6], [-0.3, -1.8], [0.2, -0.9], [-0.4, -0.7])]],
  tecolote: () => [['rasgo', e(0, -1.6, 1.25, 1.6)], ['rasgo', p([-1.2, -2.6], [-1.0, -3.6], [-0.4, -3.0])], ['rasgo', p([1.2, -2.6], [1.0, -3.6], [0.4, -3.0])], ['brasa', e(-0.5, -2.2, 0.32)], ['brasa', e(0.5, -2.2, 0.32)]],
  // ---- (Campamento 53C) Las historias de varios días: los personajes y las cosas de las maquetas aprobadas (`prototipo-vida5.patch`:
  // s-ramada, s-bebe, s-globo, s-circo), tal cual, en la misma talla y los mismos tonos (0 nodos: van en los trazos de siempre).
  // (240) La ramada de la atolada: el jueves, los cuatro horcones (y las palmas apiladas); el viernes, con su techo de palma; el sábado,
  // con banderines. (En la maqueta era una sola con su variante en `r`; aquí, tres tipos.)
  ramadaHorcones: () => RAMADA_HORCONES,
  ramada: () => [...RAMADA_HORCONES, ...RAMADA_TECHO],
  ramadaFiesta: () => [...RAMADA_HORCONES, ...RAMADA_TECHO, ['r1', p([-7.6, -7.4], [-6.4, -7.4], [-7, -6.2])], ['r2', p([-5.2, -7.4], [-4, -7.4], [-4.6, -6.2])], ['azul', p([-2.8, -7.4], [-1.6, -7.4], [-2.2, -6.2])], ['r1', p([-0.4, -7.4], [0.8, -7.4], [0.2, -6.2])], ['r2', p([2, -7.4], [3.2, -7.4], [2.6, -6.2])], ['azul', p([4.4, -7.4], [5.6, -7.4], [5, -6.2])], ['r1', p([6.6, -7.4], [7.6, -7.4], [7.1, -6.2])]],
  palmas: () => [['r0', p([-5, 0.3], [-3, -1.6], [3, -1.9], [5.5, -0.2], [3.6, 0.6], [-3.4, 0.7])], ['palma', p([-4.6, 0.9], [4.8, 0.5], [4.8, 0.9], [-4.6, 1.3])]],
  // (241) Nace un osezno: el tendedero de pañales (el último, un baberito de maíz) y la vecina con el osezno en brazos, envuelto en su manta.
  panales: () => [['rasgo', p([-7.2, 0], [-6.85, 0], [-6.85, -6.7], [-7.2, -6.7])], ['rasgo', p([6.85, 0], [7.2, 0], [7.2, -6.7], [6.85, -6.7])], ['rasgo', p([-7, -6.45], [7, -6.25], [7, -6.1], [-7, -6.3])],
    ...[-5.6, -3.4, -1.2, 1.0, 3.2].map((x) => ['pelo2', p([x, -6.25], [x + 1.7, -6.22], [x + 1.7, -4.4], [x, -4.4])]), ['r2', p([5.0, -6.15], [6.3, -6.12], [6.5, -4.9], [5.65, -4.7], [4.8, -4.9])]],
  bebe: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...cabeza(), ['pelo2', p([-0.2, -4.0], [2.7, -3.6], [2.5, -1.9], [-0.4, -2.2])], ['pelo', e(1.7, -4.4, 0.95, 0.85)], ['pelo', e(1.0, -5.1, 0.32)], ['pelo', e(2.4, -5.1, 0.32)], ['rasgo', e(2.0, -4.3, 0.16)]],
  // (242) El globo que se escapa: el de los globos (cinco, cada uno de un color), el osezno con el suyo, rojo, y el globo suelto en el árbol.
  globero: (r) => [...cuerpo(), ...brazos(0, 1), ...camisa(r), ...cabeza(), ...sombrero(), ['rasgo', p([2.2, -5.6], [2.4, -5.6], [2.4, -11], [2.2, -11])],
    ['r1', e(1.0, -12.4, 1.5, 1.8)], ['r2', e(3.7, -12.7, 1.5, 1.8)], ['r0', e(2.3, -14.8, 1.5, 1.8)], ['azul', e(0.1, -15.1, 1.4, 1.7)], ['brasa', e(4.5, -15.3, 1.4, 1.7)]],
  oseznoGlobo: (r) => [...cuerpo(), ...brazos(0, 1), ...pantaloncito(r), ...cabezaCh(), ['rasgo', p([2.15, -10.9], [2.35, -10.9], [2.35, -5.6], [2.15, -5.6])], ['r1', e(2.25, -12.8, 1.9, 2.3)], ['pelo2', e(1.55, -13.7, 0.45, 0.6)]],
  globoSuelto: () => [['rasgo', p([-0.1, -3.0], [0.1, -3.0], [0.6, -0.4], [0.4, -0.4])], ['r1', e(0, -4.9, 1.9, 2.3)], ['pelo2', e(-0.7, -5.8, 0.45, 0.6)]],
  // (244) Llega el circo: la lona tendida con sus dos palos, la carpa a rayas con su banderita, el oso en zancos y el osezno malabarista.
  // Sin animales y sin rueda. El redondel de aserrín que queda al irse (una mancha del color de la palma: lo puede pulir Fable).
  lona: () => [['r1', p([-7, 0], [-5, -1.6], [3, -1.9], [7, -0.4], [6, 0.5], [-6, 0.6])], ['pelo2', p([-3, -1.75], [-0.5, -1.85], [0.4, 0.55], [-2.2, 0.55])], ['pelo2', p([3, -1.9], [5, -1.2], [5.6, 0.5], [3.4, 0.5])],
    ['palma', p([-9, 0.4], [-8.6, 0.4], [-8.0, -9], [-8.4, -9])], ['palma', p([8.4, 0.2], [8.8, 0.2], [9.2, -6], [8.8, -6])]],
  carpa: () => [['r1', p([-9, 0], [-9, -6], [0, -13], [9, -6], [9, 0])], ['pelo2', p([-5.4, 0], [-5.4, -8.8], [-1.8, -11.6], [-1.8, 0])], ['pelo2', p([1.8, 0], [1.8, -11.6], [5.4, -8.8], [5.4, 0])],
    ['r2', p([-9.6, -6.3], [9.6, -6.3], [9.6, -5.3], [-9.6, -5.3])], ['rasgo', p([-1.3, 0], [-1.3, -4.0], [0, -5.0], [1.3, -4.0], [1.3, 0])],
    ['rasgo', p([-0.12, -13], [0.12, -13], [0.12, -15.6], [-0.12, -15.6])], ['r2', p([0.12, -15.6], [2.4, -15.0], [0.12, -14.3])]],
  zancos: (r) => [['palma', p([-1.4, 0], [-1.0, 0], [-1.0, -5], [-1.4, -5])], ['palma', p([1.0, 0], [1.4, 0], [1.4, -5], [1.0, -5])],
    ...mv([...cuerpo(), ...brazos(1, 0), ...camisa(r), ...cabeza(), ['r1', p([-1.6, -8.0], [1.6, -8.0], [0, -11.2])], ['r2', e(0, -11.3, 0.5)]], 0, -4.6)],
  malabar: (r) => [...cuerpo(), ...brazos(1, 1), ...pantaloncito(r), ...cabezaCh(), ['r1', e(-2.6, -10.6, 0.6)], ['r2', e(0, -12.0, 0.6)], ['r0', e(2.6, -10.6, 0.6)]],
  aserrin: () => [['palma', e(0, -0.2, 7.6, 1.3)], ['pelo2', e(-2.4, -0.4, 1.6, 0.22)]],
  // ---- (Campamento 55) Visitas de fuera: los personajes de las maquetas aprobadas (`prototipo-vida5.patch`: s-foto, s-boda, s-paletero),
  // tal cual, en la misma talla y los mismos tonos (0 nodos: van en los trazos de siempre). Lo que falta (el telescopio, la sábana con su
  // luz, el maletín del viajero, el cusuco, el tacuazín, el arroz en el atrio) espera su dibujo: 65, Fable.
  // (258) El fotógrafo con su cámara de cajón en su trípode y el caballito de madera donde posa un osezno.
  fotografo: (r) => [...mv([...cuerpo(), ...brazos(), ...camisa(r), ...cabeza(), ...sombrero()], -3.6),
    ['rasgo', p([0.9, 0], [1.2, 0], [2.6, -5.0], [2.3, -5.0])], ['rasgo', p([4.1, 0], [4.4, 0], [3.0, -5.0], [2.7, -5.0])], ['rasgo', p([2.5, 0], [2.8, 0], [2.8, -5], [2.5, -5])],
    ['rasgo', p([1.0, -7.8], [4.3, -7.8], [4.3, -5.0], [1.0, -5.0])], ['palma', e(4.5, -6.4, 0.5, 0.85)], ['r1', p([0.2, -8.1], [1.9, -8.1], [1.5, -4.4], [-0.1, -4.7])]],
  caballito: () => [['palma', p([-2.6, -3.2], [1.4, -3.4], [2.0, -5.6], [3.2, -5.9], [3.6, -4.6], [2.7, -4.3], [2.2, -2.0], [1.8, 0], [1.3, 0], [1.2, -1.8], [-1.8, -1.8], [-2.0, 0], [-2.5, 0], [-2.6, -1.6], [-3.4, -0.9], [-3.3, -2.4])],
    ['r1', p([-1.2, -3.5], [0.6, -3.6], [0.5, -2.6], [-1.1, -2.5])], ['rasgo', e(2.9, -5.2, 0.22)]],
  // (259) La boda: los novios (ella de blanco con su velo, él de oscuro, con su ramito) y las vecinas que echan arroz.
  novios: () => [...mv([...cuerpo(), ['pelo2', vestido('x')[0][1]], ...cabeza(0.35, 0), ['pelo2', p([-2.7, -7.6], [-1.5, -8.3], [-2.0, -3.0], [-3.7, -1.2])]], -1.9),
    ...mv([...cuerpo(), ['rasgo', camisa('x')[0][1]], ...cabeza(-0.35, 0)], 1.9), ['r1', e(-0.3, -3.3, 0.7)], ['r0', e(0.3, -2.8, 0.45)]],
  arroz: (r) => [...cuerpo(), ...brazos(1, 1), ...vestido(r), ...cabeza(), ['pelo2', e(-3.6, -10, 0.25)], ['pelo2', e(-2.2, -11.2, 0.25)], ['pelo2', e(3.2, -10.6, 0.25)], ['pelo2', e(1.6, -11.6, 0.25)], ['pelo2', e(0, -10.4, 0.25)], ['pelo2', e(4.4, -9.2, 0.25)]],
  // (260) El paletero a pie: la hielera al hombro y una paleta en la mano (sin carretón ni campana).
  paletero: (r) => [...cuerpo(), ...brazos(0, 1), ...camisa(r), ...cabeza(), ...sombrero(), ['pelo2', p([-4.4, -4.8], [-1.7, -4.8], [-1.7, -1.6], [-4.4, -1.6])], ['azul', p([-4.4, -3.7], [-1.7, -3.7], [-1.7, -3.0], [-4.4, -3.0])],
    ['rasgo', p([-1.7, -4.7], [-1.5, -4.9], [1.3, -4.5], [1.2, -4.25])], ['palma', p([2.15, -6.5], [2.35, -6.5], [2.35, -5.6], [2.15, -5.6])], ['r1', p([1.8, -8.2], [2.7, -8.2], [2.7, -6.5], [1.8, -6.5])]],
  // ---- (67a, Fable) Lo que faltaba por dibujar de las visitas (55), cada cosa dentro de la caja de la pieza que sustituye (el reparto no cambia).
  // (261) La sábana del cine: dos postes, la sábana blanca colgada (un poco vencida arriba) y, quieta sobre ella, la película: un sol
  // bajo, una loma y un oso a caballo. La misma caja que el tendedero.
  sabana: () => [['rasgo', p([-7.2, 0], [-6.85, 0], [-6.85, -6.7], [-7.2, -6.7])], ['rasgo', p([6.85, 0], [7.2, 0], [7.2, -6.7], [6.85, -6.7])],
    ['pelo2', p([-6.85, -6.5], [-3.4, -6.25], [0, -6.15], [3.4, -6.25], [6.85, -6.5], [6.6, -1.5], [3.3, -1.3], [0, -1.4], [-3.3, -1.3], [-6.6, -1.5])],
    ['brasa', e(3.0, -4.75, 1.15)], ['rasgo', p([-6.5, -1.6], [-6.4, -2.5], [-3.6, -3.3], [-0.8, -2.4], [1.6, -3.0], [4.2, -2.3], [6.5, -2.9], [6.55, -1.55], [3.3, -1.35], [0, -1.45], [-3.3, -1.35])],
    ['rasgo', e(-3.5, -4.25, 0.5)], ['rasgo', p([-3.95, -3.9], [-3.05, -3.9], [-2.9, -3.2], [-4.1, -3.2])], ['rasgo', p([-4.9, -3.7], [-2.5, -3.9], [-2.0, -4.5], [-1.6, -4.3], [-1.9, -3.2], [-2.3, -3.0], [-4.6, -2.9])]],
  // (263) La maestra con el telescopio de luna nueva, en su trípode y apuntando al cielo (nunca a la cumbre): va en el sitio de su libro,
  // del lado de la fila, y cabe en la caja de la maestra (el primero de la fila queda junto al ocular).
  maestraCielo: (r) => [...cuerpo(), ...brazos(), ...vestido(r), ...cabeza(),
    ['palma', p([1.45, 0], [1.8, 0], [2.55, -3.3], [2.25, -3.3])], ['palma', p([2.95, 0], [3.25, 0], [2.6, -3.3], [2.3, -3.3])], ['palma', p([2.25, 0], [2.55, 0], [2.55, -3.3], [2.25, -3.3])],
    ['pelo2', p([1.0, -2.75], [1.6, -1.95], [3.25, -4.45], [2.6, -5.35])], ['pelo2', e(1.35, -3.3, 0.55, 0.5)],
    ['rasgo', p([0.75, -2.45], [1.1, -3.0], [1.85, -2.2], [1.45, -1.65])], ['rasgo', p([2.3, -4.95], [3.0, -4.15], [2.8, -3.9], [2.1, -4.7])]],
  // (262) El viajero: el campesino de fuera con su maletín (de frente y de espaldas, mirando la iglesia), dentro de la caja del campesino.
  viajero: (r) => [...TIPOS.campesino(r), ['pelo2', e(2.2, -3.3, 0.55, 0.45)], ['rasgo', p([1.35, -2.75], [3.1, -2.75], [3.1, -0.95], [1.35, -0.95])], ['rasgo', p([1.8, -3.25], [2.65, -3.25], [2.65, -2.75], [2.4, -2.75], [2.4, -3.0], [2.05, -3.0], [2.05, -2.75], [1.8, -2.75])]], // (la manita asoma por encima del asa: `pelo2` se pinta antes que lo oscuro)
  viajeroEspaldas: (r) => [...cuerpo(), ...brazos(), ...camisa(r), ['pelo', e(0, CAB.y, CAB.rx, CAB.ry)], ['som', luna(0, CAB.y, CAB.rx, CAB.ry)], ...sombrero(),
    ['pelo2', e(2.2, -3.05, 0.55, 0.45)], ['rasgo', p([1.35, -2.75], [3.1, -2.75], [3.1, -0.95], [1.35, -0.95])]],
};
/** (Campamento 53C) Los horcones de la ramada y su techo de palma (maqueta `s-ramada`). */
const RAMADA_HORCONES = [['palma', p([-8, 0], [-7.6, 0], [-7.6, -8], [-8, -8])], ['palma', p([7.6, 0], [8, 0], [8, -8], [7.6, -8])], ['palma', p([-2.6, -1.2], [-2.2, -1.2], [-2.2, -8.6], [-2.6, -8.6])], ['palma', p([2.6, -1.2], [3.0, -1.2], [3.0, -8.6], [2.6, -8.6])]];
const RAMADA_TECHO = [['r0', p([-9, -7.6], [-4, -10.4], [5, -10.4], [9.2, -7.6], [9.2, -8.6], [5, -11.4], [-4, -11.4], [-9, -8.6])], ['r0', p([-9, -7.6], [9.2, -7.6], [5, -10.4], [-4, -10.4])]];
/** (Campamento 53C) Lo que levanta una historia en la plaza o en la calle: ocupa su sitio (nadie se le pone encima ni delante). */
export const ESTRUCTURAS = new Set(['ramadaHorcones', 'ramada', 'ramadaFiesta', 'palmas', 'panales', 'lona', 'carpa', 'aserrin', 'caballito']); // (55) el caballito del fotógrafo
/** (Campamento 41) Lo que no es un vecino sino una cosa en el suelo: sin sombra de pie, no cuenta entre los ocho y no aparta a nadie. */
export const COSAS = new Set(['pinata', 'velita', 'pelota', 'mesa', 'mesaCorta', 'volcancito', 'volcancitoApagado', 'polvora', 'tendedero', 'tendederoJueves', 'tendederoCorto', 'tendederoJuevesCorto', 'perroEchado', 'bicicleta', 'comal', 'olla', 'atarraya', 'escobaSola', 'porteria', 'gallo', 'zanates', 'garrobo', 'tecolote', 'charcos3', 'charcos2', 'charcos1', 'confeti', 'globoSuelto', 'sabana', ...ESTRUCTURAS]); // (45) los animales de aquí; (44 y 54) los charcos; (53C) lo de las historias; (54) los papelitos
/** (Campamento 40) Sin sombra de pie, pero sí es un vecino (cuenta y aparta a los demás): la hamaca, con sus postes y el que duerme en ella. */
export const SIN_PIE = new Set(['hamaca', 'hamacaPostes', 'hamacaSola', 'tortilleraManos', 'estrellita']); // (49) las partes que van a su capa no repiten la sombra
export const PERSONAJES = Object.keys(TIPOS);
// 313 · Es el traje de fiesta del osezno del barrio. Conserva su sitio,
// el tamaño, las dos orejas de peluche y el objeto de su turno, incluso
// cuando se vuelve de espaldas. Perfilamos la capa con los mismos tonos.
const capucha = () => [
  ['capa', p([-2.59,-5.32],[-2.25,-6.28],[-1.81,-7.33],[-.57,-8.18],[.34,-8.36],[1.96,-7.39],[2.58,-5.36],[2.32,-4.51],[1.71,-4.03],[-1.86,-4.1],[-2.54,-4.61])],
  ['r0', p([-2.58,-5.72],[-2.25,-6.94],[-1.26,-7.93],[.04,-8.46],[1.36,-8.03],[2.18,-7.14],[2.54,-5.57],[1.37,-6.37],[.13,-6.81],[-1.68,-5.91],[-2.52,-4.86])],
  ...[-1,1].flatMap(l=>[
    ['palma',e(l*1.88,-7.58,.73,.77)],
    ['metal',e(l*1.9,-7.51,.42,.43)],
    ['capa',p([l*1.95,-4.66],[l*2.48,-3.76],[l*2.64,-.63],[l*1.83,-.42],[l*.85,-1.59],[l*.77,-4.38])],
    ['metal',e(l*2.04,-2.58,.49,.68)],
  ]),
  ['r0',p([-1.77,-4.57],[1.86,-4.41],[1.44,-3.12],[1.81,-1.41],[.5,-1.25],[-1.69,-1.35],[-1.38,-3.17])],
];
const DISFRAZ_FRENTE = () => [
  ...capucha(),
  // Dos mejillas color de miel, nariz sobre el hocico y capucha fileteada.
  ['palma',p([-2.27,-5.42],[-1.81,-6.8],[.17,-7.6],[1.92,-6.91],[2.32,-5.08],[1.52,-4.41],[.04,-4.14],[-1.45,-4.37])],
  ['metal',p([-1.98,-6.24],[-1.52,-6.81],[.16,-7.32],[1.68,-6.83],[2.02,-6.15],[1.79,-5.48],[1.28,-5.18],[.79,-4.34],[-.41,-4.34],[-1.12,-5.07],[-1.67,-5.23])],
  ['pelo2',p([-.25,-7.16],[.18,-7.32],[.92,-6.98],[.27,-6.22])],
  ['pelo2',e(.17,-5.21,.89,.61)],
  ['rasgo',p([-1.54,-6.55],[-.23,-6.19],[-.41,-5.77],[-1.22,-5.8],[-1.58,-6.14])],
  ['rasgo',p([.54,-6.17],[1.77,-6.63],[1.65,-6.02],[1.37,-5.77],[.68,-5.8])],
  ['rasgo',e(.2,-5.39,.49,.36)],
  ['r2',e(-1.07,-4.12,.45)],['r2',e(1.13,-4.12,.45)],
  ['palma',p([-1.12,-4.12],[-.04,-3.6],[1.12,-4.12],[.36,-3.38],[-.26,-3.36])],
  ['palma',p([-1.44,-2.57],[-.41,-2.5],[-.41,-2.14],[-1.53,-2.23])],
  ['palma',p([.51,-2.5],[1.5,-2.68],[1.56,-2.23],[.51,-2.14])],
  ['r2',p([.05,-2.93],[.29,-2.57],[.75,-2.46],[.35,-2.18],[.42,-1.72],[.02,-1.93],[-.38,-1.69],[-.28,-2.19],[-.64,-2.47],[-.16,-2.55])],
];
const DISFRAZ_ESPALDAS = () => [
  ...capucha(),
  ['r0',p([-2.48,-6.19],[0,-7.45],[2.43,-6.31],[2.14,-4.82],[1.46,-4.26],[1.96,-.51],[-.56,-.85],[-1.88,-.48],[-1.44,-4.22],[-2.2,-4.66])],
  ['palma',p([0,-3.71],[.39,-3.03],[1.07,-2.87],[.57,-2.4],[.74,-1.69],[0,-2.12],[-.73,-1.69],[-.56,-2.4],[-1.04,-2.88],[-.4,-3])],
];
/** (57) Los oseznos que pueden llevar el disfraz (de pie, con la cabeza en su sitio). Los inditos del 12 ya van disfrazados de otra cosa;
 * el sentado de los cuentos, el que salta en el charco, el de la llanta y el de los ojos vendados, no. */
export const DISFRAZABLES = new Set(['osezno', 'oseznoArriba', 'oseznoLuz', 'oseznoLuzSin', 'oseznoJuguete', 'oseznoBolson', 'oseznoHuacal', 'oseznoFlores', 'oseznoPollito', 'oseznoDulce', 'oseznoElote', 'oseznoFarol', 'oseznoGlobo', 'oseznoVara', 'oseznoEspaldas']);
// Lo que el disfraz esconde del osezno (se quita): la cabeza con sus orejas y su sombra (la de `cabeza()` y la de espaldas, que es la
// misma sin cara), el pantaloncito, sea del color que sea, y los brazos caídos (van bajo la capa: si no, asomarían por sus bordes).
const firma = (q) => JSON.stringify(q);
const BAJO_DISFRAZ = new Set([...cabezaCh(), ...pantaloncito('x'), ...brazos()].map(([, q]) => firma(q)));
const BRAZO_ARRIBA = firma(brazos(0, 1)[2][1]);
/** (57) Las piezas del disfraz para un tipo (vacío si no lo lleva). */
export function piezasDisfraz(t) {
  if (!DISFRAZABLES.has(t)) return [];
  const piezas = t === 'oseznoEspaldas' ? DISFRAZ_ESPALDAS() : DISFRAZ_FRENTE();
  // El que alza el brazo lo saca de la capa, con su guante de metal (si no, lo que sostiene flotaría junto a la capucha).
  if (TIPOS[t]('r0').some(([tono, q]) => tono === 'pelo' && firma(q) === BRAZO_ARRIBA)) piezas.push(['metal', e(2.2, -4.75, 0.52, 0.95)]);
  return piezas;
}
/** (57) El osezno sin lo que el disfraz esconde (la cabeza y el pantaloncito). */
const bajoDisfraz = (piezas) => piezas.filter(([, q]) => !BAJO_DISFRAZ.has(firma(q)));

// La caja de cada personaje en sus unidades (de todas sus piezas): para que dos vecinos nunca se monten uno sobre otro.
// Al abrir el libro sólo se necesita el reparto de este turno. Conservar
// las medidas por tipo evita dibujar las 121 figuras al importar el módulo.
const CAJAS = Object.create(null);
function medirTipo(tipo) {
  const c = { x0: 0, x1: 0, y0: 0 };
  for (const [, q] of TIPOS[tipo]('r0')) {
    const pts = q[0] === 'p' ? q[1] : (q[0] === 'e' || q[0] === 'o') ? [[q[1] - q[3], q[2] - q[4]], [q[1] + q[3], q[2] + q[4]]] : [[q[1] - q[3], q[2] - q[3]], [q[1] + q[3], q[2] + q[3]]];
    for (const [x, y] of pts) { c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); }
  }
  return c;
}
/** La caja de un vecino puesto en la escena: { x0, x1, y0, y1 }. */
export function cajaVecino({ t, x, y, k, f = 1, s = 1 }) {
  CAJAS[t] ??= medirTipo(t);
  const c = CAJAS[t];
  const kk = k * s * E, a = x + f * c.x0 * kk, b = x + f * c.x1 * kk;
  return { x0: Math.min(a, b), x1: Math.max(a, b), y0: y + c.y0 * kk, y1: y };
}

/** El trazo de una pieza ya puesta en la escena. `m`: (x, y) de unidades a píxeles; `k`: escala. */
function trazo(pieza, m, k) {
  if (pieza[0] === 'e' || pieza[0] === 'o') {
    const [, cx, cy, rx, ry] = pieza, [x, y] = m(cx, cy), a = Math.max(0.1, rx * k), b = Math.max(0.1, ry * k);
    const base = `M${f1(x - a)} ${f1(y)}a${f1(a)} ${f1(b)} 0 1 0 ${f1(2 * a)} 0a${f1(a)} ${f1(b)} 0 1 0 ${f1(-2 * a)} 0Z`;
    if (pieza[0] !== 'o' || a < 0.78) return base;
    const r = a * 0.35;
    return base + `M${f1(x - a * 0.23 - r)} ${f1(y - b * 0.33)}a${f1(r)} ${f1(r)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-2 * r)} 0Z`;
  }
  if (pieza[0] === 'a') { // un aro: la elipse de fuera y la de dentro en sentido contrario (el hueco, con la regla de siempre)
    const [, cx, cy, r, g] = pieza, [x, y] = m(cx, cy), a = r * k, b = Math.max(0.1, (r - g) * k);
    return `M${f1(x - a)} ${f1(y)}a${f1(a)} ${f1(a)} 0 1 0 ${f1(2 * a)} 0a${f1(a)} ${f1(a)} 0 1 0 ${f1(-2 * a)} 0ZM${f1(x - b)} ${f1(y)}a${f1(b)} ${f1(b)} 0 1 1 ${f1(2 * b)} 0a${f1(b)} ${f1(b)} 0 1 1 ${f1(-2 * b)} 0Z`;
  }
  return `M${pieza[1].map(([px, py]) => m(px, py).map(f1).join(' ')).join('L')}Z`;
}

/**
 * Los vecinos. `lista`: [{ t, x, y, k, r = 0, f = 1, s = 1 }] (personaje, su pie, la escala del pueblo, su color de ropa 0–2, hacia
 * dónde mira y su talla: un osezno, `OSEZNO`). `sol`: ±1, de dónde viene la luz (la sombra propia va al otro lado, no a la mirada).
 * Devuelve { tonos: { pelo, som, r0, r1, r2, palma, pelo2, rasgo, brasa }, pie } con los trazos acumulados (uno por tono para todos).
 */
export function vecinos(lista, { sol = 1, articulaciones = null } = {}) {
  const tonos = Object.fromEntries(TONOS.map((t) => [t, '']));
  let pie = '';
  for (const { t, x, y, k, r = 0, f = 1, s = 1, disfraz = false } of [...lista].sort((a, b) => a.y - b.y)) {
    const kk = k * s * E, base = TIPOS[t]?.(typeof r === 'string' ? r : `r${r % 3}`) ?? []; // (52) `r: 'rasgo'`: el sacristán va de oscuro
    const piezas = disfraz && DISFRAZABLES.has(t) ? [...bajoDisfraz(base), ...piezasDisfraz(t)] : base; // (57) el disfraz de diciembre
    const m = (px, py) => [x + f * px * kk, y + py * kk];
    const mSom = (px, py) => [x + sol * px * kk, y + py * kk];
    for (const [tono, pieza] of piezas) {
      const d = trazo(pieza, tono === 'som' ? mSom : m, kk);
      if (articulaciones && pieza === PATA_I) articulaciones.i = d;
      else if (articulaciones && pieza === PATA_D) articulaciones.d = d;
      else if (articulaciones && pieza === PEDAL) articulaciones.pedal = d;
      // El rubor comparte el tono del contorno del pelaje, pero se
      // refleja con la mirada (la sombra se orienta según el sol).
      else tonos[tono==='chapa'?'som':tono] += d;
    }
    if (!COSAS.has(t) && !SIN_PIE.has(t)) {
      const q = (u, v) => `${f1(x + sol * u * kk)} ${f1(y + v * kk)}`;
      pie += `M${q(2.2, 0)}Q${q(0, -0.55)} ${q(-3.3, 0.24)}T${q(-1.2, 0.85)}Q${q(2.1, 0.57)} ${q(2.2, 0)}Z`;
    }
  }
  return { tonos, pie };
}
/** Los vecinos como SVG: la sombra de contacto y un trazo por tono (los vacíos no salen). Clases `v-vo-…`. */
export function svgVecinos(lista, { sol = 1, marcha = false } = {}) {
  const articulaciones = marcha && lista.length === 1 ? {} : null;
  const { tonos, pie } = vecinos(lista, { sol, articulaciones });
  const silueta = TONOS.filter((t) => tonos[t]).map((t) => `<path class="v-vo-${t}" d="${tonos[t]}"/>`).join('');
  const sombra = pie ? `<path class="v-vo-pie" d="${pie}"/>` : '';
  if (!articulaciones) return sombra + silueta;
  const patas = Object.entries(articulaciones).map(([n, d]) => `<path class="v-vo-pelo v-paso-${n}" d="${d}"/>`).join('');
  return sombra + patas + (articulaciones.i ? `<g class="v-zancada">${silueta}</g>` : silueta);
}
/** La manita alzada de un vecino con el brazo arriba (la que sostiene el hilo de la piscucha), en la escena. */
export function manoDe({ x, y, k, f = 1, s = 1 }) {
  const kk = k * s * E;
  return [x + f * 2.2 * kk, y - 5.7 * kk];
}

// ------------------------------------------------------------------------------------------------ el reparto según el turno (101–107)
/** El número del día (desde el lunes 1 de enero de 2024) de una fecha AAAA-MM-DD; 0 si no hay fecha. */
const numDia = (f) => (/^\d{4}-\d{2}-\d{2}$/.test(f ?? '') ? Math.round((Date.parse(`${f}T00:00:00Z`) - Date.UTC(2024, 0, 1)) / 864e5) : 0);
/**
 * (Campamento 40, idea 141) La carta del día de un turno: cuál de sus `n` repartos parecidos toca hoy (0 a n−1). Lo decide solo la fecha
 * (nunca la cuenta ni las compras): igual para toda la familia. Gira de un día al siguiente, así que **hoy nunca es como ayer**, y con
 * dos o tres cartas tampoco como el mismo día de la semana pasada (7 no es múltiplo de 2 ni de 3). Cada turno empieza en otra carta (su
 * `sal`), para que no cambien todos a la vez. Sin fecha (las pruebas de siempre, la entrada sin día), la carta 0: el reparto de antes.
 * @param {string} dia
 * @param {string} t
 * @param {number} n
 */
export function carta(dia, t, n) {
  if (!dia || n < 2) return 0;
  const sal = [...t].reduce((a, c) => a + c.charCodeAt(0), 0);
  return (((numDia(dia) + sal) % n) + n) % n;
}
/** (Campamento 45) El sitio del reloj de los animales: primero junto a la banca del árbol de la plaza ([sitio, i, unidades de lado]). */
const RELOJ = {
  gallo: [['banca', 0, 0], ['banca', 0, -3], ['plaza', 5, 1], ['plaza', 4, 2]],
  garrobo: [['banca', 0, 0], ['banca', 0, -3], ['plaza', 4, 3], ['plaza', 5, 1]],
  zanates: [['banca', 0, -2], ['banca', 0, -4], ['plaza', 5, -1], ['plaza', 4, 0]],
};
/** (Campamento 52) Los turnos de un día cualquiera (los de los vecinos con oficio): en ellos salen las cosas de cada quien (237). */
const DIARIOS = ['alba', 'amanece', 'manana', 'mananaLibre', 'tp-mangos', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'tp-lluvia', 'pupusas', 'tp-charcos', 'fresca', 'mercado']; // (44) la tarde de lluvia y los charcos
/** (Campamento 40, idea 145) Los turnos en que el perro se echa en otro sitio (dibujado con los vecinos; el de siempre se esconde). */
/**
 * (Campamento 54, idea 255) Donde duerme el perro de madrugada, por orden ([sitio, i, unidades de lado]): junto al puesto (donde esperó
 * a la pupusera), en el corredor de la abuela (a los pies de su taburete, a un lado o al otro) o a un lado del redondel de aserrín.
 */
const CHUCHO = { puesto: [['calle', 0, -6], ['calle', 0, -9]], abuela: [['corredor', 0, -3.4], ['corredor', 0, 3.4], ['corredor', 0, 0]], aserrin: [] }; // (el aserrín: su sitio de siempre en la plaza ya queda junto al redondel)

// Si un árbol ocupa el extremo de la calle, mover la fila o la mesa hasta
// el borde libre más cercano. Mantener quién está a cada lado y medir
// también la cesta y el sombrero. Si el claro es muy pequeño, cada uno
// prueba los lugares alternativos de siempre.
function juntarEnCalle(grupo, lug) {
  if (grupo.length < 2 || !lug.borde) return;
  const margen = .44 * grupo[0].k;
  const orden = [...grupo].sort((a, b) => a.x - b.x);
  const cajas = orden.map(cajaVecino);
  // El primer elemento es el centro del encuentro, la mesa o la cocinera.
  const centro = orden.indexOf(grupo[0]);
  const medir = (suma, c) => suma + c.x1 - c.x0 + margen;
  const ancho = cajas.reduce(medir, 0) - margen;
  const base = cajas[centro].x0 - cajas.slice(0, centro).reduce(medir, 0);
  const alto = Math.min(...cajas.map(c => c.y0)), bajo = Math.max(...cajas.map(c => c.y1));
  const reservas = (lug.ocupado ?? []).filter(c => c.y0 < bajo && c.y1 > alto);
  const [min, max] = lug.borde;
  const sitios = [base, min, max - ancho, ...reservas.flatMap(c => [c.x0 - ancho - margen, c.x1 + margen])];
  let x = sitios.sort((a,b) => Math.abs(a-base) - Math.abs(b-base))
    .find(z => z >= min && z + ancho <= max && reservas.every(c => z + ancho < c.x0 || z > c.x1));
  if (x == null) return;
  for (const [i, v] of orden.entries()) {
    v.x += x - cajas[i].x0;
    x += cajas[i].x1 - cajas[i].x0 + margen;
  }
}

// La fila se abre después de elegir a los vecinos. Así las manos y
// las orejas se separan sin que la última persona pierda su lugar.
// Primero se calcula cuánto sitio deja cada uno al siguiente. Se
// vuelve desde la derecha para mantener a todos cerca de su puerta.
const asientos=new Set(['espaldas','sentado','lee','abuela','vendedora','oseznoSuelo','oseznoFarol']);
function abrirFila(lista,lug,t){
  const posada=t==='tp-posada';
  if(!lug.borde||!lista.some(v=>asientos.has(v.t)))return;
  const [izq,der]=lug.borde;
  const fijos=[...(lug.ocupado??[])];
  const fila=[];
  for(const v of lista){
    if(COSAS.has(v.t))continue;
    const caja=cajaVecino(v);
    if(v.libre||v.actor||v.ronda||(!posada&&!asientos.has(v.t))){fijos.push(caja);continue}
    const {x0,x1}=caja;
    const sitio=(posada?8:2.7)*v.k;
    const a=Math.max(izq-x0,-sitio);
    const b=Math.min(der-x1,sitio);
    fila.push({...caja,v,a,b,dx:0});
  }
  const toca=(q,c)=>q.y0<c.y1-.6*q.v.k&&q.y1>c.y0+.6*q.v.k;
  fila.sort((a,b)=>a.v.x-b.v.x);
  for(const q of fila){
    const u=q.v.k;
    for(const f of fijos){
      if(!toca(q,f))continue;
      if(f.x0>=q.v.x)q.b=Math.min(q.b,f.x0-q.x1-.44*u);
      else q.a=Math.max(q.a,f.x1-q.x0+.44*u);
    }
    // A ambos lados del poste puede haber un asiento. No se fuerza
    // al vecino a quedarse en el lado que ocupa al principio.
    q.sitios=[[q.a,q.b]];
    if(posada||q.v.t==='oseznoSuelo')for(const [x] of lug.farol??[]){
      const iz=x-.41*u-q.x1,de=x+.41*u-q.x0;
      q.sitios=q.sitios.flatMap(([a,b])=>[[a,Math.min(b,iz)],[Math.max(a,de),b]]).filter(([a,b])=>a<=b);
    }
  }
  for(const margen of [.44,.17,0]){
    let cabe=true;
    for(const [i,q] of fila.entries()){
      q.min=q.a;
      for(let j=0;j<i;j++) {
        const f=fila[j];
        if(toca(q,f))q.min=Math.max(q.min,f.x1+f.min+margen*q.v.k-q.x0);
      }
      const sitio=q.sitios.find(([,b])=>b>=q.min);
      if(!sitio){cabe=false;break}
      q.min=Math.max(q.min,sitio[0]);
    }
    if(!cabe)continue;
    for(let i=fila.length-1;i>=0;i--){
      const q=fila[i];
      let max=q.b;
      for(let j=i+1;j<fila.length;j++){
        const f=fila[j];
        if(toca(f,q))max=Math.min(max,f.x0+f.dx-margen*f.v.k-q.x1);
      }
      q.dx=q.min;
      for(const [a,b] of q.sitios){
        if(a>max||b<q.min)continue;
        const dx=Math.max(a,q.min,Math.min(max,b,0));
        if(Math.abs(dx)<Math.abs(q.dx))q.dx=dx;
      }
      q.v.x+=q.dx;
    }
    return;
  }
}

export const PERRO_TURNOS = ['alba', 'amanece', 'manana', 'tortillas', 'salida', 'siesta', 'pupusas', 'posada', 'fresca', 'tp-mejenga', 'tp-charcos']; // (43) en la mejenga se echa en la calle: la plaza es la cancha; (44) los charcos son la hora de las pupusas
/**
 * (Campamento 52, idea 230) Los ocho vecinos de siempre: cada uno con su color de ropa (el mismo en todos los turnos: lo fija la persona,
 * no el turno) y su prenda. Ninguno lleva nombre ni es nadie de la familia; las ventanas (una por persona con cuenta) no se tocan.
 *   panadero    camisa roja y su bicicleta con el canasto del pan     tortillera  vestido verde y delantal (de noche, la pupusera)
 *   maestra     vestido de maíz y su libro bajo el brazo             pescador    camisa verde, sombrero; la sarta o la atarraya
 *   sacristan   de oscuro, con sus llaves                            tienda      vestido rojo, delantal y su canasto (barre su acera)
 *   milpero     camisa de maíz, sombrero y su chuzo                  abuela      su rebozo, en el taburete de su corredor
 */
export const VECINOS = {
  panadero: { r: 1, t: 'panadero' }, tortillera: { r: 0, t: 'delantal' }, maestra: { r: 2, t: 'maestra' }, pescador: { r: 0, t: 'pescador' },
  sacristan: { r: 'rasgo', t: 'sacristan' }, tienda: { r: 1, t: 'vendedora' }, milpero: { r: 2, t: 'milpero' }, abuela: { r: 2, t: 'abuela' },
};
/**
 * Quién está dónde. `lug`: los sitios del pueblo (`lugaresPueblo`: { atrio, corredor, calle, plaza, banca }, cada uno [[x, y, k]…]);
 * `t`: el turno (cielo.js: `turno`). `hilos`: cuántas piscuchas vuelan (de octubre a noviembre): esos oseznos de la plaza, cuando
 * están, llevan el brazo arriba y miran hacia ellas. Nunca más de `n` figuras (la pelota no cuenta) y nunca según las cuentas.
 * (Campamento 40) `dia`: la fecha (la carta del día, 141; el tendedero de los lunes y jueves, 143; la fila del fin de semana, 142);
 * `escuela`: si ese día hay escuela (cielo.js: `escuela`); `canton`: [x, y, k, f], dónde va hoy por el camino real la que baja del
 * cantón (144; montana.js lo saca de la hora al dibujar el turno), o null. (Campamento E) `animo`: el del valle según la semana del
 * precio (lib.js: `ANIMOS`; 'calma', el de siempre). (Campamento 54) `memoria`: la memoria del día (cielo.js: `memoriaDelDia`), o null.
 * (Campamento 55) `visita`: lo de una visita que va con los turnos de siempre (cielo.js: `visitaAhora`: el viajero y la víspera), o null.
 */
export function reparto(lug, t, { n = MAX_VECINOS, hilos = 0, dia = '', escuela = true, canton = null, hora = null, animo = 'calma', temporada = null, animal = '', historia = null, obra = null, conOsezno = false, entrada = false, memoria = null, visita = null, disfraz = false } = {}) {
  const mem = memoria;
  const L = [];
  const en = (sitio, i, tipo, extra = {}) => { const q = lug[sitio]?.[i]; if (q) L.push({ t: tipo, x: q[0] + (extra.dx ?? 0) * q[2], y: q[1] + (extra.dy ?? 0) * q[2], k: q[2], ...extra }); };
  // El balón bota por delante de los zapatos, incluso el día de Reyes.
  const pelota = () => en('plaza', 2, 'pelota', { dx: 1.6, dy: 2.7, actor: 'pelota' });
  const oseznos = (cuantos, tipo = null) => {
    for (let i = 0; i < cuantos; i++) {
      const hilo = !tipo && i < hilos;
      en('plaza', i, tipo ?? (hilo || i % 3 === 1 ? 'oseznoArriba' : 'osezno'), { s: OSEZNO, r: i, f: hilo || i % 2 === 0 ? 1 : -1, hilo });
    }
  };
  // (40, 145) El perro de hoy: a su lado de alguien (`perro(sitio, i, dx)`) o bajo la hamaca (`bajo`). Se pone al final, donde quepa sin
  // que nadie quede encima; si no cabe, en su sitio de siempre. Así, en sus turnos, el perro siempre va con los vecinos.
  let perroHoy = null;
  const perro = (sitio, i, dx = 0, extra = {}) => { const q = lug[sitio]?.[i]; perroHoy = q ? { x: q[0] + dx * q[2], y: q[1] + (extra.dy ?? 0) * q[2], k: q[2], bajo: Boolean(extra.bajo) } : null; };
  const c = (m) => carta(dia, t === 'vuelta' ? 'tarde' : t === 'salida' ? 'tortillas' : t === 'tp-charcos' ? 'pupusas' : t, m); // la vuelta y la salida siguen la carta de su turno de antes (44: los charcos, la de las pupusas)
  const md = (dia || '').slice(5), sem = dia ? new Date(`${dia}T12:00:00Z`).getUTCDay() : -1;
  const navidad = Boolean(md) && (md >= '12-01' || md <= '01-06');
  // (40, 144) La que baja del cantón por el camino real (de 5:30 a 7:00) y vuelve a subir (de 16:00 a 17:30); va al final de la lista.
  const delCanton = () => { if (canton) L.push({ t: 'vendedora', x: canton[0], y: canton[1], k: canton[2], r: 1, f: canton[3], canton: true }); };
  // ---- (Campamento 52) Vecinos con oficio: los turnos de un día cualquiera los hacen ocho vecinos de siempre, cada uno con su color de
  // ropa y su prenda (230), y su recorrido por horas (231–234): no caminan; su sitio sale de la hora al dibujar el turno (como la del
  // cantón), así que cada vez que se abre están un poco más allá. Nadie sale dos veces en un turno (`quien`). Sin hora (la entrada, las
  // pruebas de siempre), cada turno enseña su reparto de base.
  const ya = new Set();
  const quien = (id, sitio, i, extra = {}) => {
    if (ya.has(id) || !lug[sitio]?.[i]) return;
    ya.add(id);
    en(sitio, i, extra.t ?? VECINOS[id].t, { r: VECINOS[id].r, quien: id, ...extra });
  };
  const hh = Number.isFinite(hora) ? hora : null, entre = (a, b) => hh !== null && hh >= a && hh < b;
  // (238) La semana de cada oficio: el lunes el panadero descansa; el sábado la tortillera hace tamales; el milpero baja al pueblo solo
  // jueves y domingo (sin fecha, como siempre: está).
  const lunes = sem === 1, sabado = sem === 6, milpero = sem === -1 || sem === 4 || sem === 0;
  const escuelaSitio = lug.corredor?.length > 2 ? ['corredor', lug.corredor.length - 1] : ['calle', 0]; // la escuela: la última casa con corredor (con dos, la de la calle)
  // (236) El recado del día: un osezno lleva algo de una punta de la calle a la otra y vuelve. Entre semana de escuela, de 15:00 a 17:00;
  // los demás días, la mañana (8:00–11:00) o la tarde, según el día. Lo que lleva cambia cada día (huacal, flores, pollito).
  const recado = () => {
    if (hh === null || !dia) return;
    const nd = numDia(dia), deManana = !escuela && nd % 2 === 0, [a, b] = deManana ? [8, 11] : [15, 17];
    if (hh < a || hh >= b || !(deManana ? ['manana', 'mananaLibre', 'tp-mangos'] : ['tarde', 'vuelta']).includes(t)) return;
    const ruta = [...(lug.calle ?? [])].sort((p, q) => p[0] - q[0]);
    if (ruta.length < 2) return;
    const fr = (hh - a) / (b - a), A = ruta[0], B = ruta.at(-1), q = fr < 0.25 ? 0.1 : fr < 0.5 ? 0.5 : fr < 0.8 ? 0.9 : 0.45, vuelve = fr >= 0.8;
    const lleva = ['oseznoHuacal', 'oseznoFlores', 'oseznoPollito'][((nd % 3) + 3) % 3];
    L.push({ t: vuelve ? (nd % 2 ? 'oseznoDulce' : 'osezno') : lleva, x: A[0] + (B[0] - A[0]) * q, y: Math.max(A[1], B[1]) + 0.4 * A[2], k: A[2], s: OSEZNO, r: 2, f: vuelve ? -1 : 1, recado: true });
  };
  // (235) Encuentros: una vez por la mañana y otra por la tarde dos vecinos coinciden (sentados uno frente a otro o saludándose con el
  // brazo; nadie habla). Cada día, una carta distinta de una baraja de doce (seis de mañana y seis de tarde): nunca la de ayer ni la del
  // mismo día de la semana pasada. Las que piden al milpero (jueves y domingo) tienen su variante los demás días.
  const ENCUENTROS = {
    m: [
      () => { quien('abuela', 'corredor', 0); quien('sacristan', 'corredor', 0, { t: 'sentado', dx: 4.6, f: -1 }); },
      () => { quien('sacristan', 'atrio', 1); quien('pescador', 'atrio', 1, { t: 'pescadorSarta', dx: 4.2, f: -1 }); },
      () => { if (lunes) { quien('abuela', 'corredor', 0); quien(milpero ? 'milpero' : 'pescador', 'corredor', 0, { t: milpero ? 'milperoSaluda' : 'pescadorSaluda', dx: 5, f: -1 }); } else { quien('panadero', 'calle', 0, { f: -1, alt: [['calle', 1, 4], ['atrio', 1]] }); quien(milpero ? 'milpero' : 'pescador', 'calle', 0, { t: milpero ? 'milperoSaluda' : 'pescadorSaluda', dx: -7.4, alt: [['calle', 1, -3]] }); } },
      () => { quien('abuela', 'corredor', 0); quien('tortillera', 'corredor', 0, { t: 'sentado', dx: 4.6, f: -1 }); },
      () => { quien('sacristan', 'atrio', 0); quien('tortillera', 'atrio', 0, { t: 'delantalSaluda', dx: 4.2, f: -1 }); },
      () => { quien('abuela', 'corredor', 0); quien('panadero', 'corredor', 0, { t: 'vecino', dx: 4.6, f: -1 }); },
    ],
    t: [
      () => { quien('abuela', 'corredor', 0); quien('maestra', 'corredor', 0, { t: 'sentado', dx: 4.6, f: -1 }); },
      () => { quien('pescador', 'corredor', 1, { t: 'remienda' }); quien('panadero', 'corredor', 1, { t: 'sentado', dx: 4.6, f: -1 }); },
      () => { quien('pescador', 'calle', 1, { t: 'pescadorSaluda' }); quien(milpero ? 'milpero' : 'tienda', 'calle', 1, { t: milpero ? 'milpero' : 'vendedora', dx: 6, f: -1 }); },
      () => { quien('tortillera', 'calle', 0); quien('maestra', 'calle', 0, { dx: 5, f: -1 }); },
      () => { quien('panadero', 'calle', 0, { t: 'vecino' }); quien('tienda', 'calle', 0, { t: 'vendedoraSaluda', dx: 5, f: -1 }); },
      () => { quien('abuela', 'corredor', 0); quien('sacristan', 'corredor', 0, { t: 'sentado', dx: 4.6, f: -1 }); },
    ],
  };
  // El de la mañana, de 9:00 a 11:30 (el pescador ya volvió del lago); el de la tarde, toda la tarde. Sin hora, siempre (las pruebas).
  const encuentro = (cual) => { if (dia && (cual === 't' || hh === null || hh >= 9)) ENCUENTROS[cual][carta(dia, `encuentro-${cual}`, 6)](); };
  // El panadero por la mañana (231): a las 7:30 en el atrio y desde las 10:00 repartiendo en la plaza (el lunes descansa).
  const panaderoDeManana = () => { if (lunes) return; if (hh !== null && hh >= 10) quien('panadero', 'plaza', 4, { f: -1 }); else quien('panadero', 'atrio', 1); };
  // El pescador (233): hasta las 9:00 en el lago (su cayuco); a las 9:00 vuelve por la calle con la sarta; desde las 10:00 la vende en la plaza.
  const pescadorDeManana = () => { if (entre(9, 10)) quien('pescador', 'calle', 1, { t: 'pescadorSarta', f: -1, alt: [['calle', 1, -7], ['calle', 0, -7]] }); else if (hh !== null && hh >= 10) quien('pescador', 'plaza', 2, { t: 'pescadorSarta' }); };
  // ---- (Campamento 43, idea 154) La milpa con su gente: las dos primeras semanas de cada etapa, de 6:00 a 10:00 (cielo.js:
  // `temporadaDelPueblo`, que ya dice si el turno es una mañana de siempre), el milpero trabaja la milpa del valle y otro lo ayuda: en
  // la siembra con su chuzo, en la tapisca con su matate; en la dobla, de pie entre las matas (doblar la caña no tiene dibujo todavía).
  // Van antes que el pueblo (con ocho como mucho, no se quedan fuera) y el milpero ese rato no baja al pueblo. Donde no hay milpa
  // (`lug.milpa` vacío: a 1440×900 no cabe) no sale nadie y el milpero sigue su día.
  const faena = temporada?.milpa ?? '';
  if (faena && lug.milpa?.length) {
    quien('milpero', 'milpa', 0, { t: faena === 'tapisca' ? 'matate' : 'milpero' });
    en('milpa', 1, faena === 'siembra' ? 'chuzo' : faena === 'tapisca' ? 'matate' : 'campesino', { r: 1, f: -1 });
  }
  // ---- (Campamento 53C) Las historias de varios días (cielo.js: `historiaAhora`): el capítulo de hoy va antes que el pueblo (con ocho
  // como mucho, no se queda fuera). Lo que levanta en la plaza o en la calle (`ESTRUCTURAS`: la lona, la carpa, la ramada, los pañales)
  // ocupa su sitio de día y de noche: nadie se le pone encima ni delante, y las cosas del turno que caerían dentro (la pelota, los
  // charcos) no salen. Los de la historia salen de día (no antes del alba ni en la fresca). `alto`: si no cabe bajo lo que deja el
  // sendero encima de la plaza, se encoge un poco (hasta el 70 %) y si ni así cabe, no sale. Nada se mueve: todo quieto.
  const H = historia, gente = !['duerme', 'alba', 'fresca'].includes(t), ZANCOS = [['calle', 0, -5], ['atrio', 1], ['calle', 1, 4]];
  const her = (sitio, i, tipo, extra = {}) => en(sitio, i, tipo, { historia: H?.id ?? true, ...extra });
  const enCasa = (c, tipo, extra = {}) => { if (c) L.push({ t: tipo, x: c[0] + (extra.dx ?? 0) * c[2], y: c[1] + (extra.dy ?? 0) * c[2], k: c[2], historia: H?.id ?? true, ...extra }); };
  if (H?.id === 'circo') {
    if (H.cap === 'lona') { her('plaza', 2, 'lona', { dx: 1.8, dy: -1 }); if (gente) { her('plaza', 5, 'zancos', { r: 0, dx: 2, alto: true, alt: ZANCOS }); her('plaza', 0, 'oseznoArriba', { s: OSEZNO, r: 2, alt: [['atrio', 0], ['calle', 0, 4]] }); } }
    else if (H.cap === 'carpa' || H.cap === 'funcion') {
      her('plaza', 2, 'carpa', { dx: 1.8, dy: -1.4, alto: true });
      if (gente) { her('plaza', 5, 'zancos', { r: 0, dx: 3.5, alto: true, alt: ZANCOS }); her('plaza', 0, 'malabar', { s: OSEZNO, r: 1, dx: -3, alt: [['atrio', 0], ['calle', 0, 5], ['calle', 1, -4]] }); }
      // Los días de función, al anochecer (17:45–20:00), los vecinos llegan con los oseznos en hombros.
      if (H.cap === 'funcion') { her('calle', 0, 'hombros', { r: 0 }); her('atrio', 1, 'hombros', { r: 2, f: -1 }); }
    } else if (H.cap === 'aserrin') { her('plaza', 2, 'aserrin', { dx: 1.8, dy: -0.3 }); if (gente) her('plaza', 5, 'escoba', { r: 1, f: -1, dx: 1, alt: [['plaza', 0, -2], ['calle', 0, -5]] }); }
  } else if (H?.id === 'ramada') {
    her('plaza', 2, H.cap === 'techo' ? 'ramada' : H.cap === 'atolada' ? 'ramadaFiesta' : 'ramadaHorcones', { dx: 1.8, dy: -1, alto: true });
    if (H.cap === 'horcones') { her('plaza', 2, 'palmas', { dx: 12, dy: 0.5, aparte: [['plaza', 2, 12], ['atrio', 0], ['atrio', 4], ['calle', 0, -6], ['calle', 1, 6]] }); if (gente) her('plaza', 0, 'chuzo', { r: 1, alt: [['atrio', 0], ['calle', 0, -5]] }); }
    if (H.cap === 'techo' && gente) her('plaza', 5, 'escalera', { r: 0, dx: 3, alt: [['plaza', 0, -3]] }); // un vecino termina el techo desde su escalera
    // El sábado, de 16:00 a 17:45, la atolada debajo: la olla y uno con su huacal bajo el techo, y la guitarra al lado.
    if (H.cap === 'atolada' && t === 'tp-atolada') { her('plaza', 2, 'olla', { dx: 0.3, dy: 0.6, libre: true }); her('plaza', 2, 'huacal', { r: 2, dx: 5.4, dy: 0.8, libre: true }); her('plaza', 5, 'guitarra', { r: 1, dx: 4, alt: [['plaza', 0, -2], ['calle', 0, -5]] }); }
  } else if (H?.id === 'globo') {
    if (H.cap === 'plaza' && gente) { her('plaza', 4, 'globero', { r: 0, dx: 1, alto: true, alt: [['plaza', 5], ['atrio', 0], ['calle', 0, -5]] }); her('plaza', 1, 'oseznoGlobo', { s: OSEZNO, r: 2, alt: [['plaza', 3], ['atrio', 1]] }); }
    // El lunes amanece enredado en el árbol de la plaza (en su copa) y los oseznos lo miran desde abajo.
    if (H.cap === 'arbol') { her('banca', 0, 'globoSuelto', { dx: -1.5, dy: -13.5 }); if (gente) { her('plaza', 1, 'oseznoArriba', { s: OSEZNO, r: 0 }); her('plaza', 2, 'oseznoArriba', { s: OSEZNO, r: 1 }); } }
  } else if (H?.id === 'osezno' && !entrada) { // (241) nunca en la entrada
    if (H.cap !== 'brazos') her('calle', 1, 'panales', { dy: -0.6, aparte: [['calle', 1], ['calle', 1, -4], ['calle', 1, 4], ['calle', 0], ['calle', 0, -4]] });
    if (H.cap === 'visita' && gente) { const cerca = [['calle', 1, -9], ['calle', 1, 9], ['corredor', 1], ['corredor', 0], ['calle', 0], ['calle', 0, -5], ['atrio', 1]]; her('calle', 1, 'tamales', { r: 0, dx: -9, alt: cerca }); her('calle', 1, 'flores', { r: 1, dx: 9, f: -1, alt: cerca }); her('corredor', 1, 'huacal', { r: 2, alt: cerca }); }
    if (H.cap === 'brazos' && gente) { her('corredor', 1, 'bebe', { r: 1, alt: [['corredor', 0], ['calle', 1]] }); her('calle', 1, 'oseznoArriba', { s: OSEZNO, r: 0, dx: -4, alt: [['calle', 0], ['plaza', 4]] }); her('calle', 1, 'vecino', { r: 2, dx: 4, f: -1, alt: [['calle', 0, 4], ['atrio', 1]] }); }
  } else if (H?.id === 'casa' && obra && gente) { // (243) delante de la casa que se pinta: la escalera; el tercer día, dos la miran
    const c = lug.casas?.find((q) => q.i === obra.casa)?.pie;
    if (obra.cap !== 'entera') enCasa(c, 'escalera', { r: 0 }); else { enCasa(c, 'espaldas', { r: 1, dx: -2.6 }); enCasa(c, 'espaldas', { r: 2, dx: 2.6 }); }
  } else if (H?.id === 'mural' && gente) { // (247) los oseznos pintan la pared de la escuela; el viernes posan delante
    const c = lug.escuela?.lado, posan = H.cap === 'posan';
    for (let j = 0; j < (posan ? 3 : 2); j++) enCasa(c, posan ? 'osezno' : 'oseznoArriba', { s: OSEZNO, r: j, dx: (j - (posan ? 1 : 0.5)) * 3.4, f: posan || j ? 1 : -1 });
    if (posan) enCasa(c, 'maestra', { r: 2, dx: 6.4, f: -1 });
  }
  // ---- (Campamento 55, idea 262) El viajero: un oso de fuera, con sombrero y la camisa de un color que nadie del pueblo lleva (el azul
  // del 15 de septiembre; su maletín espera su dibujo: 65). No camina por su cuenta: su sitio sale de la hora al dibujar el turno (como
  // los vecinos con oficio). Llega por una punta de la calle (8:00), come junto a la tortillera (11:30), mira la iglesia desde el atrio
  // (14:00; si llueve, bajo un corredor) y se va por la otra punta (16:00–17:45). Va antes que el turno: con ocho como mucho, no se
  // queda fuera. `quien: 'viajero'`: al cambiar de turno puede ser el que camina a su sitio nuevo (49, 204).
  const vj = visita?.viajero ?? '';
  if (vj) {
    const ruta = [...(lug.calle ?? [])].sort((p0, q0) => p0[0] - q0[0]), A = ruta[0], B = ruta.at(-1);
    const pon = (q, extra) => { if (q) L.push({ t: 'viajero', x: q[0] + (extra.dx ?? 0) * q[2], y: q[1], k: q[2], r: 'azul', quien: 'viajero', viajero: vj, ...extra }); };
    const alt = (...xs) => xs.filter(([s0, i0]) => lug[s0]?.[i0]);
    if (vj === 'llega') pon(B, { dx: 3, f: -1, alt: alt(['calle', 1, 4], ['calle', 0, 8], ['calle', 1, -4], ['calle', 0, -6]) });
    else if (vj === 'come') pon(lug.calle?.[0], { dx: 6.4, f: -1, alt: alt(['calle', 0, 9.6], ['calle', 0, -9.6], ['calle', 1, -4], ['calle', 1, 4], ['corredor', 1, 4], ['corredor', 0, -4.6]) });
    else if (vj === 'mira') pon(lug.atrio?.[2], { t: 'viajeroEspaldas', f: 1, alt: alt(['atrio', 0], ['atrio', 4], ['atrio', 1], ['calle', 0, -6], ['calle', 1, 4]) });
    else if (vj === 'seVa') pon(A, { dx: -3, f: -1, alt: alt(['calle', 0, -8], ['calle', 1, -4], ['calle', 1, 4], ['calle', 0, 6]) });
    else if (vj === 'resguarda') pon(lug.corredor?.at(-1), { dx: 3, f: -1, alt: alt(['corredor', 0, 4.6], ['corredor', 1, 4]) });
  }
  // (55, idea 256) La víspera de una visita, con objetos: la tarde antes de la boda, una vecina lleva flores al atrio.
  if (visita?.vispera === 'flores') en('atrio', 0, 'flores', { r: 1, vispera: true, alt: [['atrio', 1], ['atrio', 4], ['calle', 1, 4]] });
  // (241) Desde que nace, algunas tardes la vecina sale a su corredor con el osezno en brazos (de fondo: cielo.js, `conElOsezno`).
  if (conOsezno && !entrada && ['tarde', 'vuelta', 'tp-lluvia'].includes(t)) en('corredor', 1, 'bebe', { r: 1 });
  // (Campamento 54, 249) Lo que quedó de ayer: la mañana después de la piñata, los papelitos en la plaza (una cosa) y, desde las 7:00,
  // alguien que los barre con su escoba, quieto (va antes que el turno: con ocho como mucho, no se queda fuera).
  if (mem?.rastro) {
    en('plaza', 2, mem.rastro, { dx: 1, memoria: true });
    if (mem.barre) en('plaza', 4, 'escoba', { r: 1, f: -1, memoria: true, alt: [['plaza', 5], ['plaza', 0, -2], ['calle', 0, -5]] });
  }
  // (Campamento 43, idea 152) Los mangos (marzo y abril): un osezno los baja con su vara bajo el árbol de la plaza (su canasto, al lado)
  // (la de la tienda, con su canasto de siempre en el atrio). Las mañanas sin escuela (`tp-mangos`) y el sábado de plaza (`temporada.mangos`).
  const mangos = () => { en('banca', 0, 'oseznoVara', { s: OSEZNO, r: 0, dx: -3 }); };
  if (t === 'alba') { if (!lunes) quien('panadero', lug.horno ? 'horno' : 'calle', 0, { horno: true }); perro('calle', 0, -8.5); } // (140, 231) antes del alba, el panadero carga su canasto con el horno encendido
  else if (t === 'amanece') {
    // La abuela se estira en su corredor; el sacristán, con sus llaves, abre la iglesia a las 5:30 (234; el domingo barre el atrio
    // antes de misa); el panadero sale en su bicicleta (a las 5:30 ya va por la calle); la de la tienda barre su acera; a las 6:45 la
    // maestra abre la escuela. El lunes el panadero descansa y el pan lo trae la de la tienda en su canasto.
    quien('abuela', 'corredor', 0, { t: 'estira' });
    if (sem === 0 && hh !== null && hh >= 6) quien('sacristan', 'atrio', 0, { t: 'escoba' }); else quien('sacristan', 'atrio', 3);
    if (lunes) quien('tienda', 'calle', 0);
    else {
      const lejos = hh !== null && hh >= 5.5 && lug.calle?.[1];
      // (49, idea 116) De 6:00 a 7:00 el panadero cruza la calle en su bicicleta (su capa: `cruza`; antes de las 6, quieto en ella).
      quien('panadero', 'calle', lejos ? 1 : 0, { ...(lejos ? { f: -1 } : {}), actor: 'cruza' });
      if (c(2) && !lejos) quien('tienda', 'calle', 1, { t: 'escoba', f: -1 }); else quien('tienda', 'corredor', 1, { t: 'escoba', f: -1, alt: [['corredor', 1, 4], ['calle', 0, -6]] });
    }
    if (escuela && hh !== null && hh >= 6.75) quien('maestra', ...escuelaSitio, { f: -1 });
    perro('calle', 0, -8.5); delCanton(); // (145) el perro sigue al panadero un trecho
  }
  // (37) `actor`: el que se mueve en su propia capa (montana.js), en su franja de data-mueve: la que barre de 7:00 a 8:00 y la pelota de
  // los oseznos de 15:00 a 16:30. Uno a la vez. Va el primero de su turno: nunca se queda fuera.
  else if (t === 'manana') {
    quien('tienda', 'corredor', 1, { t: 'escoba', actor: 'barre' });
    // (232) La maestra: a las 7:00 los oseznos entran en fila con su bolsón; a las 9:30, veinte minutos de recreo en la plaza.
    if (entre(7, 7.25)) { quien('maestra', ...escuelaSitio, { f: -1 }); for (let i = 1; i <= 3; i++) en(escuelaSitio[0], escuelaSitio[1], 'oseznoBolson', { s: OSEZNO, r: i, dx: -3.2 * i, f: 1 }); }
    else if (entre(9.5, 9.84)) { oseznos(4); quien('maestra', 'plaza', 5, { f: -1 }); }
    recado(); encuentro('m');
    panaderoDeManana(); pescadorDeManana();
    quien('abuela', 'corredor', 0);
    if (milpero) quien('milpero', 'calle', 0);
    quien('tortillera', 'calle', 1, { t: 'delantal', f: -1, alt: [['calle', 0, -5], ['atrio', 0]] }); // en su puerta (su comal, frío, al lado)
    perro('perro', 0);
  }
  else if (t === 'mananaLibre' || t === 'tp-mangos') {
    if (t === 'tp-mangos') mangos(); // (43, 152) la misma mañana sin escuela, con los mangos
    recado(); encuentro('m');
    quien('tienda', 'atrio', 0); panaderoDeManana(); pescadorDeManana(); quien('abuela', 'corredor', 0);
    if (milpero) quien('milpero', 'calle', 0, { f: -1 }); else quien('tortillera', 'calle', 1, { f: -1 });
    oseznos(4);
  }
  // (40, 136 y 137) A mediodía, la tortillera en la calle (donde de noche se pone la pupusera; el sábado, con su olla de tamales) y, a su
  // lado, el panadero que almuerza (231: su bicicleta, junto al comal); el sacristán junto a la torre (234). A las 12:00, los días de
  // escuela, los oseznos salen con su bolsón y la maestra (el viernes, con su ramo); el perro los espera. Sin escuela, juegan en la plaza.
  else if (t === 'tortillas' || t === 'salida') {
    const k = c(3);
    quien('tortillera', 'calle', 0, sabado ? { t: 'tamales' } : { t: 'tortillera', actor: 'palmea', capaT: 'tortilleraManos', quedaT: 'tortilleraCuerpo' });
    if (!lunes) quien('panadero', 'calle', 0, { t: 'sentado', dx: -6.4 }); else quien(['tienda', 'pescador', 'milpero'][milpero ? k : k % 2], 'calle', 0, { t: ['vendedora', 'pescador', 'milpero'][milpero ? k : k % 2], dx: 6.4, f: -1 });
    quien('abuela', 'corredor', 0); if (t === 'tortillas') quien('sacristan', 'atrio', 4);
    if (t === 'salida') { for (let i = 0; i < 4; i++) en('plaza', i, 'oseznoBolson', { s: OSEZNO, r: i, f: i % 2 ? -1 : 1 }); quien('maestra', ...escuelaSitio, { t: sem === 5 ? 'maestraRamo' : 'maestra', f: -1, alt: [['plaza', 5], ['corredor', 1, 3.5]] }); perro('plaza', 4, 1.5); }
    else { quien('tienda', 'atrio', 1); if (!escuela) oseznos(3); if (k === 1) perro('calle', 0, -5.5); else perro('perro', 0); }
  }
  // (40, 138) La siesta en hamaca, bajo el árbol de la plaza, con el perro echado debajo: es el pescador, con el sombrero en la cara. En
  // Navidad el árbol es el pino y está el nacimiento: duerme sentado en la banca, como antes, y el perro en su sitio.
  else if (t === 'siesta') {
    // (49, 199) la hamaca se mece de 13:00 a 14:00 (los postes se quedan en el dibujo grande); (200) a mediodía, la tortillera palmea.
    if (navidad) { quien('pescador', 'banca', 0, { t: 'siesta' }); perro('perro', 0); } else { quien('pescador', 'banca', 0, { t: 'hamaca', dy: 0.4, actor: 'hamaca', capaT: 'hamacaSola', quedaT: 'hamacaPostes', giro: -5.3 }); perro('banca', 0, -2.6, { dy: 0.5, bajo: true }); }
    quien('abuela', 'corredor', 0);
    if (c(2)) quien('tienda', 'atrio', 1); else quien('tienda', 'calle', 1, { f: -1 });
  }
  else if (t === 'tarde' || t === 'vuelta') {
    // La tarde: los oseznos y su pelota (el actor), el recado y el encuentro de la tarde; la maestra corrige cuadernos en su corredor (en
    // vacaciones, lee); el pescador remienda su atarraya; la vuelta (16:00–17:45) es la misma tarde con la del cantón subiendo.
    const k = c(3);
    oseznos(dia ? 4 : 5); pelota(); // (52) con el recado y el encuentro, cuatro
    recado(); encuentro('t');
    quien('abuela', 'corredor', 0);
    quien('maestra', 'corredor', Math.min(1, (lug.corredor?.length ?? 1) - 1), { t: 'lee', dx: lug.corredor?.length > 2 ? 0 : 3, f: -1 });
    if (lug.corredor?.length > 2) quien('pescador', 'corredor', 2, { t: 'remienda' });
    if (milpero) quien('milpero', 'calle', 0); else if (k === 0) quien('tienda', 'calle', 0); else if (k === 1) quien('sacristan', 'atrio', 1);
    if (t === 'vuelta') delCanton();
  }
  // (Campamento 44, idea 165) La tarde de lluvia (mayo–octubre, 14:00–17:45, salvo la canícula y las tardes de costumbre: cielo.js,
  // `llueveLaTarde`): la de la tienda y la maestra con su paraguas, uno tapándose con una hoja de huerta (el milpero los días que baja; si
  // no, el pescador), la abuela en su corredor y los oseznos bajo el corredor de al lado. Nadie en la plaza: no hay pelota (la franja de
  // la pelota queda sin actor) ni recado.
  else if (t === 'tp-lluvia') {
    // Los oseznos van primero (son la figura de la tarde): los mayores se apartan de ellos, no al revés.
    const bajo = lug.corredor?.length > 1 ? 1 : 0, dx0 = bajo ? 0 : 3.6;
    en('corredor', bajo, 'osezno', { s: OSEZNO, r: 1, dx: dx0 - 1.4 }); en('corredor', bajo, 'oseznoArriba', { s: OSEZNO, r: 0, dx: dx0 + 1.6, f: -1 });
    if (lug.corredor?.length > 2) en('corredor', 2, 'osezno', { s: OSEZNO, r: 2, f: -1 });
    quien('abuela', 'corredor', 0);
    quien('tienda', 'calle', 0, { t: 'paraguas', alt: [['calle', 0, -5]] });
    quien('maestra', 'atrio', 1, { t: 'paraguas', f: -1, alt: [['atrio', 0], ['calle', 1, 5]] });
    quien(milpero ? 'milpero' : 'pescador', 'calle', 1, { t: 'hojaHuerta', alt: [['calle', 0, -8], ['atrio', 2], ['atrio', 3], ['plaza', 4]] });
  }
  else if (t === 'pupusas' || t === 'posada' || t === 'tp-charcos') {
    // (Campamento 44, idea 166) Al escampar (17:45–18:30), la hora de las pupusas con los charcos en la plaza y dos oseznos saltando en
    // ellos (quietos: el salto es la pose). Van los primeros: con ocho como mucho, no se quedan fuera.
    // (Campamento 54, 250) Después, los charcos se secan (cielo.js: `charcosAhora`): con dos, salta un osezno; con uno, ninguno.
    const nCh = t === 'tp-charcos' ? 3 : t === 'pupusas' ? (mem?.charcos ?? 0) : 0;
    if (nCh) { en('plaza', 2, `charcos${nCh}`, { dx: 1 }); if (nCh >= 2) en('plaza', 1, 'oseznoSalta', { s: OSEZNO, r: 0 }); if (nCh === 3) en('plaza', 3, 'oseznoSalta', { s: OSEZNO, r: 2, f: -1 }); }
    // (36, idea 112) En Navidad, al anochecer, además la de la tienda y su osezno miran el nacimiento (de espaldas; el nacimiento no cambia).
    if (t === 'posada') { quien('tienda', 'portal', 0, { t: 'espaldas' }); en('portal', 0, 'osezno', { r: 2, s: OSEZNO, dx: 3.2, dy: 0.5 }); }
    const k = c(2);
    // La pupusera es la tortillera; espera el panadero (o la maestra); el sacristán, en el atrio, enciende la iglesia (234, 147).
    const inicioFila = L.length;
    quien('tortillera', 'calle', 0, { t: 'pupusera' }); quien(k ? 'maestra' : 'panadero', 'calle', 0, { t: k ? 'maestra' : 'vecino', dx: 6.2, f: -1 }); en('calle', 0, 'osezno', { r: 1, s: OSEZNO, dx: 9.6, f: -1 });
    // (40, 142, fundida en la 141) Viernes, sábado y domingo hay más fila donde la pupusera (hasta los ocho de siempre).
    if ([5, 6, 0].includes(sem)) { // del otro lado de la plancha (hacia la plaza) y, si ahí no caben, detrás de los que esperan; sin salirse de la calle
      for (const [id, tipo, dx, dx2, s] of [['pescador', 'pescador', -6.6, 12.6, 1], ['tienda', 'vendedora', -10, 15.8, 1], ['', 'osezno', -13, 19, OSEZNO]]) {
        if (id) quien(id, 'calle', 0, { t: tipo, dx, f: 1, fila: true, otro: dx2 - dx }); else en('calle', 0, tipo, { r: 0, s, dx, f: 1, fila: true, otro: dx2 - dx });
      }
      if (!nCh && t === 'pupusas') juntarEnCalle(L.slice(inicioFila), lug);
    }
    quien('abuela', 'corredor', 0, { alt: [['corredor', 1], ['plaza', 4]] }); quien('sacristan', 'atrio', 3);
    perro('calle', 0, -6); // (145) junto a la pupusera, esperando
  }
  // (40, 139) La fresca: de 20:00 a 22:00 los vecinos sacan su silla a la acera (uno junto al farol de la plaza, que de noche se ve); los
  // oseznos ya están adentro. El sacristán, en la puerta de la iglesia: a las 21:00 la cierra (234).
  else if (t === 'fresca') {
    const k = c(2);
    quien('abuela', 'corredor', 0); quien('tortillera', 'calle', 0, { t: 'sentado' }); quien('panadero', 'calle', 0, { t: 'sentado', dx: 5.6, f: -1 }); quien('maestra', 'calle', 1, { t: 'sentado', f: -1 });
    quien('pescador', 'farol', k, { t: 'sentado', dx: k ? -2.6 : 2.6, f: k ? -1 : 1 }); quien('sacristan', 'atrio', 3);
    if (!k) quien('tienda', 'atrio', 0, { t: 'delantal', f: -1 });
    perro('calle', 0, -5.5);
  }
  // ---- (Campamento 36) El calendario del pueblo: cada fecha, otro reparto de los mismos osos (desde el 52, los vecinos de siempre).
  // El domingo, a misa (108): de espaldas camino de la puerta, el panadero con un osezno, el padre a la puerta (109) y el sacristán.
  else if (t === 'misa') { en('atrio', 3, 'cura', {}); quien('tortillera', 'atrio', 0, { t: 'espaldas' }); quien('tienda', 'atrio', 1, { t: 'espaldas' }); quien('panadero', 'atrio', 4, { t: 'vecino' }); en('atrio', 4, 'osezno', { r: 0, s: OSEZNO, dx: 3.1 }); quien('abuela', 'corredor', 0); if (milpero) quien('milpero', 'calle', 0, { f: -1 }); quien('sacristan', 'atrio', 2); }
  // El sábado, más plaza (110): dos vendedoras con su canasto (la de la tienda y la que baja del cantón a vender lo de su huerta, 144),
  // el panadero, la tortillera, un osezno, la maestra y el pescador con su sarta.
  else if (t === 'mercado') { if (temporada?.mangos) mangos(); quien('tienda', 'atrio', 0); en('plaza', 0, 'vendedora', { r: 0, f: -1 }); quien('panadero', 'plaza', 2); quien('pescador', 'calle', 0, { t: 'pescadorSarta', f: -1 }); quien('tortillera', 'plaza', 4, { t: 'delantal' }); en('plaza', 5, 'osezno', { r: 1, s: OSEZNO, dx: 0.8 }); quien('abuela', 'corredor', 0); quien('maestra', 'calle', 1, { f: -1 }); }
  // El 15 de septiembre, el desfile (111): el abanderado con la azul y blanco, el del bombo de la banda de paz y los vecinos mirando.
  else if (t === 'desfile') { en('calle', 0, 'abanderado', { r: 0, f: -1 }); en('plaza', 1, 'bombo', { r: 0 }); en('plaza', 3, 'oseznoArriba', { r: 0, s: OSEZNO }); en('plaza', 5, 'vecino', { r: 0 }); en('atrio', 0, 'vecina', { r: 2 }); en('atrio', 0, 'osezno', { r: 1, s: OSEZNO, dx: 3 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 1, 'campesino', { r: 1, f: -1 }); }
  // (Nochebuena y el 31 de 18:00 a 1:00, con los oseznos y su estrellita (113), pasó a la cena del campamento 41: `nb-cena`, `f31-cena`.)
  // ---- (Campamento 41) La Navidad entera (24, 25, 31, 1 y 6): cada fecha, su guion por turnos (cielo.js: turno), de la madrugada a la
  // medianoche; los mismos osos y los mismos trazos (0 nodos). El actor de cada turno (uno a la vez) va en su capa: la que barre, la
  // pelota, el que brinda en la cena y el volcancito que chispea a las doce. Las cosas (`COSAS`) no cuentan entre los ocho.
  else if (t === 'nb-madruga') { en('calle', 0, 'panadero', { r: 1 }); en('corredor', 1, 'escoba', { r: 0, f: -1 }); en('atrio', 0, 'vendedora', { r: 2 }); en('corredor', 0, 'estira', { r: 2 }); }
  else if (t === 'nb-compras') { en('atrio', 0, 'vendedora', { r: 0 }); en('plaza', 0, 'vendedora', { r: 2, f: -1 }); en('calle', 1, 'escalera', { r: 0 }); en('calle', 0, 'matate', { r: 2 }); en('plaza', 2, 'huacal', { r: 1 }); en('corredor', 1, 'escoba', { r: 1, actor: 'barre' }); en('corredor', 0, 'abuela', { r: 2 }); en('plaza', 4, 'oseznoArriba', { s: OSEZNO, r: 1 }); }
  else if (t === 'nb-tamales') { en('calle', 0, 'tamales', { r: 0 }); en('calle', 0, 'sentado', { r: 2, dx: 6.4, f: -1 }); en('atrio', 1, 'regalo', { r: 0 }); en('calle', 1, 'vecina', { r: 1, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); oseznos(3); pelota(); }
  else if (t === 'nb-cena' || t === 'f31-cena') {
    const inicioCena = L.length;
    en('calle', 0, lug.forma === 'tel' || lug.forma === 'acostado' ? 'mesaCorta' : 'mesa', { dx: 3 });
    en('calle', 0, t === 'nb-cena' ? 'sentado' : 'brindis', { r: 0, dx: -6.5 }); en('calle', 0, 'brindis', { r: 1, dx: 12.5, f: -1, actor: 'brinda' });
    juntarEnCalle(L.slice(inicioCena), lug);
    en('calle', 1, t === 'nb-cena' ? 'brindis' : 'sentado', { r: 2, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); oseznos(3, 'oseznoLuz');
    if (t === 'nb-cena') en('portal', 0, 'espaldas', { r: 0 }); else en('atrio', 1, 'vecina', { r: 1 });
  }
  else if (t === 'nb-misa') {
    en('atrio', 3, 'cura', {});
    for (const [i, r] of [[0, 0], [1, 2], [4, 1], [2, 0]]) en('atrio', i, 'espaldas', { r });
    const pareja = L.length;
    en('calle', 0, 'vecino', { r: 2, f: -1 });
    en('calle', 0, 'osezno', { s: OSEZNO, r: 1, dx: -3.2 });
    juntarEnCalle(L.slice(pareja), lug);
    en('corredor', 0, 'abuela', { r: 2 });
  }
  else if (t === 'nb-doce' || t === 'f31-doce') {
    en('calle', 0, 'abrazo', { r: 0 }); en('atrio', 1, 'abrazo', { r: 1 }); if (t === 'nb-doce') en('calle', 1, 'regalo', { r: 2, f: -1 }); else en('calle', 1, 'abrazo', { r: 2, f: -1 });
    en('plaza', 1, 'oseznoArriba', { s: OSEZNO, r: 0 }); en('plaza', 3, 'oseznoLuz', { s: OSEZNO, r: 2, f: -1 }); en('plaza', 4, 'oseznoArriba', { s: OSEZNO, r: 1, f: -1 }); en('corredor', 0, 'abuela', { r: 2 });
    en('plaza', 0, 'volcancito', {}); en('plaza', 5, 'volcancito', { dx: 1, actor: 'chispea' }); en('banca', 0, 'perroEchado', { dx: -2.6, dy: 0.3 });
  }
  else if (t === 'n25-polvora') { en('calle', 0, 'polvora', {}); en('plaza', 2, 'polvora', {}); en('corredor', 1, 'escoba', { r: 1, actor: 'barre' }); }
  else if (t === 'n25-estrena') {
    // Los carritos viajan sobre la sexta plaza libre. Hay sitio para
    // los cinco sin perder las ruedas entre las piernas del siguiente.
    for (let i = 0; i < 5; i++) en('plaza', i, i % 2 ? 'oseznoJuguete' : 'osezno',
      { s: OSEZNO, r: i, f: i % 2 ? 1 : -1, dx: Math.floor(i / 2) * 1.76 - .18 });
    pelota(); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'sentado', { r: 1 }); en('calle', 1, 'vecina', { r: 0, f: -1 });
  }
  else if (t === 'n25-recalentado') { en('calle', 0, lug.forma === 'tel' || lug.forma === 'acostado' ? 'mesaCorta' : 'mesa', { dx: 3 }); en('calle', 0, 'perroEchado', { dx: 1, dy: 0.2 }); en('calle', 0, 'sentado', { r: 0, dx: -6.5 }); en('calle', 0, 'sentado', { r: 1, dx: 12.5, f: -1 }); en('calle', 1, 'vecina', { r: 2, f: -1 }); en('banca', 0, 'siesta', { r: 1 }); en('corredor', 0, 'abuela', { r: 2 }); }
  else if (t === 'n25-paseo') { en('calle', 0, 'hombros', { r: 0 }); en('calle', 0, 'vecina', { r: 1, dx: 5.2 }); en('portal', 0, 'espaldas', { r: 2 }); en('portal', 0, 'osezno', { s: OSEZNO, r: 0, dx: 3.2, dy: 0.5 }); en('atrio', 0, 'vecino', { r: 2 }); en('atrio', 0, 'oseznoJuguete', { s: OSEZNO, r: 1, dx: 3.4 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 1, 'sentado', { r: 2, f: -1 }); }
  else if (t === 'n25-fresca' || t === 'e1-fresca') { en('calle', 0, t === 'n25-fresca' ? 'pupusera' : 'sentado', { r: 0 }); en('calle', 0, 'sentado', { r: 1, dx: 5.6, f: -1 }); en('calle', 1, 'sentado', { r: 2, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); en('atrio', 1, 'vecina', { r: 1 }); en('atrio', 0, 'vecino', { r: 0, f: -1 }); }
  else if (t === 'f31-limpia') { en('corredor', 1, 'escoba', { r: 1, actor: 'barre' }); en('corredor', 0, 'tendedero', { dx: -1, dy: -0.4 }); en('atrio', 0, 'vendedora', { r: 0 }); en('calle', 0, 'escoba', { r: 2, f: -1 }); en('calle', 1, 'vecina', { r: 2, f: -1 }); en('plaza', 1, 'osezno', { s: OSEZNO, r: 0 }); en('plaza', 3, 'oseznoArriba', { s: OSEZNO, r: 1, f: -1 }); }
  else if (t === 'f31-estreno') { en('atrio', 0, 'vecina', { r: 1 }); en('calle', 0, 'vecino', { r: 0 }); en('calle', 1, 'campesino', { r: 2, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); oseznos(3); en('plaza', 0, 'volcancitoApagado', { dx: 2.6 }); en('plaza', 4, 'volcancitoApagado', { dx: -2.4 }); pelota(); }
  else if (t === 'f31-espera') { for (const [i, r] of [[0, 0], [1, 1], [2, 2], [4, 0]]) en('atrio', i, 'espaldas', { r }); en('calle', 0, 'espaldas', { r: 1 }); en('plaza', 1, 'oseznoEspaldas', { s: OSEZNO, r: 0 }); en('plaza', 3, 'oseznoEspaldas', { s: OSEZNO, r: 2 }); en('corredor', 0, 'abuela', { r: 2 }); en('plaza', 5, 'volcancitoApagado', { dx: 1 }); en('banca', 0, 'perroEchado', { dx: -2.6, dy: 0.3 }); }
  else if (t === 'e1-polvora') { en('calle', 0, 'polvora', {}); en('plaza', 2, 'polvora', {}); en('calle', 1, 'polvora', { dx: -2 }); }
  else if (t === 'e1-barre') { en('corredor', 1, 'escoba', { r: 0 }); en('plaza', 2, 'polvora', {}); en('corredor', 0, 'abuela', { r: 2 }); }
  else if (t === 'e1-visitas') { en('calle', 0, 'vecina', { r: 0 }); en('calle', 0, 'osezno', { s: OSEZNO, r: 1, dx: 3.1 }); en('calle', 1, 'vecino', { r: 2, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); en('corredor', 1, 'vecina', { r: 1, f: -1 }); oseznos(2); pelota(); }
  else if (t === 'e6-guarda') { en('plaza', 0, 'escalera', { r: 0, dx: -2 }); en('plaza', 2, 'oseznoArriba', { s: OSEZNO, r: 1, f: -1 }); en('plaza', 3, 'osezno', { s: OSEZNO, r: 2 }); en('calle', 0, 'vecina', { r: 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('atrio', 0, 'vendedora', { r: 0 }); }
  // ---- (Campamento 42) Las fiestas del resto del año (cielo.js: `turnoDelAnio`): cada fecha, su guion; otro reparto de los mismos osos y
  // de los mismos trazos (0 nodos). La figura de cada turno va la primera (con ocho como mucho, lo último es lo que no sale). Las
  // religiosas, sobrias: de espaldas camino de la iglesia, el padre a la puerta, como la misa del domingo; nada de procesiones.
  // Semana Santa (149–151): Ramos con su palma; Jueves y Viernes Santo, pocos, de espaldas frente a la iglesia; Gloria, al lago con la llanta.
  else if (t === 'sr-ramos') { en('atrio', 0, 'ramos', { r: 0 }); en('atrio', 3, 'cura', {}); en('atrio', 1, 'ramos', { r: 2, f: -1 }); en('atrio', 4, 'ramos', { r: 1 }); en('calle', 0, 'ramos', { r: 2 }); en('calle', 1, 'ramos', { r: 0, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); en('plaza', 2, 'oseznoArriba', { s: OSEZNO, r: 1 }); }
  else if (t === 'sr-vuelta') { en('calle', 0, 'ramos', { r: 0 }); en('calle', 0, 'osezno', { s: OSEZNO, r: 1, dx: 3.4 }); en('calle', 1, 'ramos', { r: 2, f: -1 }); en('corredor', 1, 'ramos', { r: 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('atrio', 3, 'sacristan', { r: 'rasgo' }); }
  else if (t === 'ss-silencio') { en('atrio', 0, 'espaldas', { r: 0 }); en('atrio', 1, 'espaldas', { r: 2 }); en('atrio', 4, 'espaldas', { r: 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('corredor', 1, 'sentado', { r: 2, f: -1 }); }
  else if (t === 'sg-lago') { for (const i of [0, 2, 4]) en('plaza', i, 'oseznoLlanta', { s: OSEZNO, f: i % 4 ? -1 : 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'vecina', { r: 1 }); }
  else if (t === 'sg-solo') { en('corredor', 0, 'abuela', { r: 2 }); en('atrio', 3, 'sacristan', { r: 'rasgo' }); }
  else if (t === 'sg-vuelven') { en('calle', 0, 'oseznoLlanta', { s: OSEZNO }); en('calle', 1, 'oseznoLlanta', { s: OSEZNO, f: -1 }); en('calle', 0, 'vecina', { r: 1, dx: 4 }); en('calle', 1, 'vecino', { r: 2, dx: -4, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); en('plaza', 1, 'osezno', { s: OSEZNO, r: 0 }); }
  // El 10 de mayo (153): las mañanitas con guitarra frente a una casa, los oseznos con su flor, la mesa puesta, la abuela con visita.
  else if (t === 'm10-mananitas') { en('calle', 0, 'guitarra', { r: 0 }); en('calle', 0, 'oseznoFlores', { s: OSEZNO, r: 1, dx: 4.2 }); en('calle', 0, 'oseznoFlores', { s: OSEZNO, r: 2, dx: 7.2 }); en('corredor', 1, 'vecina', { r: 1, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); }
  else if (t === 'm10-flores') { for (const i of [0, 2, 4]) en('plaza', i, 'oseznoFlores', { s: OSEZNO, r: i, f: i ? -1 : 1 }); en('corredor', 1, 'escoba', { r: 1, actor: 'barre' }); en('calle', 0, 'oseznoFlores', { s: OSEZNO, r: 1 }); en('atrio', 0, 'vendedora', { r: 0 }); en('corredor', 0, 'abuela', { r: 2 }); }
  else if (t === 'm10-mesa') { en('calle', 0, 'flores', { r: 0, dx: -6.5 }); en('calle', 0, lug.forma === 'tel' || lug.forma === 'acostado' ? 'mesaCorta' : 'mesa', { dx: 3 }); en('calle', 0, 'sentado', { r: 1, dx: 12.5, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); for (const i of [0, 2, 4]) en('plaza', i, 'oseznoFlores', { s: OSEZNO, r: i, f: i ? -1 : 1 }); en('atrio', 0, 'flores', { r: 1 }); }
  else if (t === 'm10-visita') { en('corredor', 0, 'abuela', { r: 2 }); en('corredor', 0, 'flores', { r: 1, dx: 4.6, f: -1 }); en('corredor', 1, 'sentado', { r: 2 }); en('calle', 0, 'vecino', { r: 0 }); oseznos(2); pelota(); }
  // El Día del Padre (219): por la tarde, papás con su osezno en hombros y la pelota en la plaza.
  else if (t === 'p17-hombros') { en('calle', 0, 'hombros', { r: 0 }); en('atrio', 0, 'hombros', { r: 1, f: -1 }); en('plaza', 1, 'vecino', { r: 2 }); en('plaza', 3, 'osezno', { s: OSEZNO, r: 1, f: -1 }); pelota(); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 1, 'vecino', { r: 2, f: -1 }); en('calle', 1, 'osezno', { s: OSEZNO, r: 0, dx: -3.4 }); }
  // El 5 y el 6 de agosto (156), sin rueda: el pueblo se adorna, la misa del 6, el almuerzo en la calle, los elotes locos y la plaza llena.
  else if (t === 'ag-adorna') { en('calle', 1, 'escalera', { r: 0 }); en('corredor', 1, 'escoba', { r: 1, actor: 'barre' }); en('atrio', 0, 'vendedora', { r: 2 }); en('calle', 0, 'vecina', { r: 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('plaza', 4, 'oseznoArriba', { s: OSEZNO, r: 1 }); en('plaza', 5, 'osezno', { s: OSEZNO, r: 0, dx: 0.8 }); }
  else if (t === 'ag-misa') { en('atrio', 3, 'cura', {}); for (const [i, r] of [[0, 0], [1, 2], [4, 1]]) en('atrio', i, 'espaldas', { r }); en('atrio', 2, 'vecino', { r: 0 }); en('atrio', 2, 'osezno', { s: OSEZNO, r: 1, dx: 3.1 }); en('corredor', 0, 'abuela', { r: 2 }); }
  else if (t === 'ag-almuerzo') { en('calle', 0, 'sentado', { r: 0, dx: -6.5 }); en('calle', 0, lug.forma === 'tel' || lug.forma === 'acostado' ? 'mesaCorta' : 'mesa', { dx: 3 }); en('calle', 0, 'sentado', { r: 1, dx: 12.5, f: -1 }); en('calle', 1, 'vecina', { r: 2, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); oseznos(2); }
  else if (t === 'ag-elotes') { en('plaza', 0, 'oseznoElote', { s: OSEZNO, r: 0 }); en('plaza', 2, 'oseznoElote', { s: OSEZNO, r: 2, f: -1 }); en('plaza', 4, 'vendedora', { r: 1, f: -1 }); en('plaza', 1, 'osezno', { s: OSEZNO, r: 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'vecino', { r: 0 }); en('calle', 1, 'vecina', { r: 2, f: -1 }); }
  else if (t === 'ag-plaza') { en('plaza', 1, 'oseznoElote', { s: OSEZNO, r: 0 }); en('calle', 0, 'pupusera', { r: 0 }); en('plaza', 0, 'vecina', { r: 0 }); en('plaza', 2, 'vecino', { r: 1, f: -1 }); en('plaza', 4, 'vecina', { r: 2 }); en('plaza', 3, 'osezno', { s: OSEZNO, r: 2, f: -1 }); en('calle', 0, 'vecino', { r: 2, dx: 6.2, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); }
  // El 14 de septiembre (157): los oseznos hacen sus farolitos, llega la antorcha y, al anochecer, todos con su farolito. El 15 (220),
  // además del desfile: se cuelgan las últimas banderitas, la plaza llena con elotes y el abanderado se lleva la bandera en alto.
  else if (t === 'p14-hacen') { for (let i = 0; i < 4; i++) en('plaza', i, 'oseznoFarol', { s: OSEZNO, r: i, f: i % 2 ? -1 : 1 }); en('plaza', 5, 'maestra', { r: 2, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'vecina', { r: 1 }); }
  else if (t === 'p14-antorcha') { en('calle', 0, 'antorcha', { r: 0 }); en('calle', 1, 'vecina', { r: 1, f: -1 }); en('plaza', 1, 'oseznoArriba', { s: OSEZNO, r: 0 }); en('plaza', 2, 'osezno', { s: OSEZNO, r: 1 }); en('plaza', 3, 'oseznoArriba', { s: OSEZNO, r: 2, f: -1 }); en('atrio', 0, 'vecino', { r: 2 }); en('corredor', 0, 'abuela', { r: 2 }); }
  else if (t === 'p14-farolitos') { for (let i = 0; i < 5; i++) en('plaza', i, 'oseznoFarol', { s: OSEZNO, r: i, f: i % 2 ? -1 : 1 }); en('calle', 0, 'antorcha', { r: 0 }); en('calle', 1, 'vecina', { r: 1, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); }
  else if (t === 'p15-banderitas') { en('calle', 1, 'escalera', { r: 0 }); en('corredor', 0, 'estira', { r: 2 }); en('calle', 0, 'vecino', { r: 1 }); en('atrio', 3, 'sacristan', { r: 'rasgo' }); }
  else if (t === 'p15-plaza') { en('plaza', 0, 'oseznoElote', { s: OSEZNO, r: 0 }); en('plaza', 2, 'oseznoElote', { s: OSEZNO, r: 2, f: -1 }); en('plaza', 4, 'vendedora', { r: 0, f: -1 }); en('plaza', 1, 'vecino', { r: 2 }); en('plaza', 3, 'osezno', { s: OSEZNO, r: 1 }); en('atrio', 0, 'vecina', { r: 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 1, 'campesino', { r: 1, f: -1 }); }
  else if (t === 'p15-guarda') { en('calle', 1, 'abanderado', { r: 0, f: -1 }); en('atrio', 0, 'vecina', { r: 2 }); en('atrio', 0, 'osezno', { s: OSEZNO, r: 1, dx: 3 }); en('plaza', 3, 'oseznoArriba', { s: OSEZNO, r: 0 }); en('plaza', 5, 'vecino', { r: 0 }); en('corredor', 0, 'abuela', { r: 2 }); }
  // El Día del Niño (158): por la mañana un vecino en su escalera cuelga la piñata; a las 15:00, el vendado y todos alrededor (la piñata
  // se mece en su capa: `mece`); al anochecer ya no está y los oseznos se reparten los dulces.
  else if (t === 'n1-cuelga') { en('plaza', 2, 'pinata', { dx: 1.6 }); en('plaza', 4, 'escalera', { r: 0, dx: 1 }); en('calle', 0, 'vecina', { r: 1 }); en('plaza', 0, 'oseznoArriba', { s: OSEZNO, r: 0 }); en('plaza', 1, 'osezno', { s: OSEZNO, r: 2 }); en('corredor', 0, 'abuela', { r: 2 }); en('atrio', 0, 'vendedora', { r: 2 }); }
  else if (t === 'n1-plaza') { en('plaza', 2, 'pinata', { dx: 1.6 }); oseznos(5); en('calle', 0, 'vecina', { r: 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('atrio', 0, 'vecino', { r: 0 }); }
  else if (t === 'n1-pinata') { en('plaza', 2, 'pinata', { dx: 1.6, actor: 'mece', giro: -21 }); en('plaza', 1, 'vendado', { s: OSEZNO, r: 0 }); for (const i of [0, 3, 4, 5]) en('plaza', i, i % 2 ? 'oseznoArriba' : 'osezno', { s: OSEZNO, r: i, f: i < 2 ? 1 : -1 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'vecina', { r: 1 }); en('calle', 1, 'vecino', { r: 2, f: -1 }); }
  else if (t === 'n1-dulces') { for (let i = 0; i < 4; i++) en('plaza', i, 'oseznoDulce', { s: OSEZNO, r: i, f: i % 2 ? -1 : 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'vecina', { r: 1 }); en('calle', 1, 'vecino', { r: 2, f: -1 }); }
  // Difuntos (159), con cuidado: flores y coronas de papel de colores camino de enflorar, el pueblo medio vacío a mediodía y, al
  // anochecer del 2, una velita frente a cada casa. Sin cementerio, sin cruces y sin luto.
  else if (t === 'd-flores') { en('calle', 0, 'flores', { r: 0 }); en('calle', 0, 'corona', { r: 2, dx: 5.6 }); en('atrio', 0, 'flores', { r: 1, f: -1 }); en('atrio', 4, 'vecino', { r: 0 }); en('atrio', 4, 'oseznoFlores', { s: OSEZNO, r: 1, dx: 3.1 }); en('corredor', 0, 'abuela', { r: 2 }); }
  else if (t === 'd-vacio') { en('corredor', 0, 'abuela', { r: 2 }); en('corredor', 1, 'sentado', { r: 2, f: -1 }); }
  else if (t === 'd-vuelven') { en('calle', 0, 'corona', { r: 2 }); en('corredor', 0, 'abuela', { r: 2 }); en('corredor', 0, 'flores', { r: 1, dx: 4.6, f: -1 }); en('calle', 1, 'vecino', { r: 0, f: -1 }); en('calle', 1, 'osezno', { s: OSEZNO, r: 1, dx: -3.4 }); }
  else if (t === 'd-velitas') {
    for (let i = 0; i < (lug.corredor?.length ?? 0); i++) en('corredor', i, 'velita', { dx: -3.6 });
    for (const i of [0, 1]) en('calle', i, 'velita', { dx: i ? 3 : -2.6 });
    en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'sentado', { r: 0, dx: 4 }); en('atrio', 0, 'corona', { r: 2 }); en('calle', 1, 'vecina', { r: 1, f: -1 });
  }
  // El 12 de diciembre (160): los oseznos de inditos (sombrerito, cotón de manta y pañuelo rojo) van a la iglesia, juegan así en la plaza y
  // vuelven a casa; el padre a la puerta, como la misa del domingo.
  else if (t === 'i12-iglesia') { en('atrio', 0, 'oseznoIndito', { s: OSEZNO }); en('atrio', 3, 'cura', {}); for (const i of [1, 4]) en('atrio', i, 'oseznoIndito', { s: OSEZNO, f: -1 }); en('atrio', 0, 'vecina', { r: 1, dx: 3.4 }); en('atrio', 2, 'vecino', { r: 0 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'oseznoIndito', { s: OSEZNO }); en('calle', 0, 'vecina', { r: 2, dx: 3.4 }); }
  else if (t === 'i12-plaza') { for (let i = 0; i < 4; i++) en('plaza', i, 'oseznoIndito', { s: OSEZNO, f: i % 2 ? -1 : 1 }); en('corredor', 0, 'abuela', { r: 2 }); en('calle', 0, 'vecina', { r: 1 }); en('atrio', 0, 'vendedora', { r: 0 }); }
  else if (t === 'i12-vuelta') { en('calle', 0, 'oseznoIndito', { s: OSEZNO }); en('calle', 1, 'oseznoIndito', { s: OSEZNO, f: -1 }); en('calle', 0, 'vecina', { r: 2, dx: 3.4 }); en('calle', 1, 'vecino', { r: 0, dx: -3.6, f: -1 }); en('corredor', 0, 'abuela', { r: 2 }); en('corredor', 1, 'oseznoIndito', { s: OSEZNO }); }
  // ---- (Campamento 43) Las temporadas del pueblo (cielo.js: `turno`): otros repartos de los mismos ocho vecinos y de los mismos trazos.
  // (163) El domingo por la tarde, la mejenga: dos porterías de palo en la plaza, los oseznos jugando y la pelota de siempre (el actor de
  // su franja, 15:00–16:30); el panadero mira desde la calle.
  else if (t === 'tp-mejenga') {
    pelota();
    // Las porterías, en los extremos de la plaza (el perro se echa en la calle, lejos de la cancha: `PERRO_TURNOS`); la del
    // otro lado, sin pisar el sitio de las gallinas (`lug.ocupado`): si no, unos pasos adentro.
    // Deja el borde del farol a los pollitos. El perro sigue
    // viendo el partido desde la calle, detrás del primer plano.
    perro('calle', 1, -9, { dy: 1.8 });
    for (const [i, dxs] of [[0, [-3]], [5, [4, 2, 0, -2]]]) {
      const q = lug.plaza?.[i], libre = q && dxs.find((dx) => { const b = cajaVecino({ t: 'porteria', x: q[0] + dx * q[2], y: q[1], k: q[2] }); return i === 0 || !(lug.ocupado ?? []).slice(1).some((o) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0); });
      en('plaza', i, 'porteria', { dx: libre ?? dxs[0] });
    }
    for (const i of [1, 2, 3, 4]) en('plaza', i, i % 2 ? 'osezno' : 'oseznoArriba', { s: OSEZNO, r: i, f: i < 3 ? 1 : -1 });
    quien('panadero', 'calle', 0, { t: 'vecino' }); quien('abuela', 'corredor', 0); quien('tienda', 'calle', 1, { t: 'vecina', f: -1 });
  }
  // (155) Los sábados de julio y agosto, la atolada: la tortillera con la olla del atol sobre su brasa, vecinos con su huacal y los
  // oseznos con su elote; hasta las 16:30 la pelota sigue en la plaza (su franja).
  else if (t === 'tp-atolada') {
    quien('tortillera', 'calle', 0, { t: 'atolera' }); quien('panadero', 'calle', 0, { t: 'huacal', dx: 6.2, f: -1 }); quien('pescador', 'calle', 1, { t: 'huacal' });
    en('plaza', 0, 'oseznoElote', { s: OSEZNO, r: 0 }); en('plaza', 3, 'oseznoElote', { s: OSEZNO, r: 2, f: -1 }); en('plaza', 2, 'osezno', { s: OSEZNO, r: 1 });
    pelota(); quien('abuela', 'corredor', 0); delCanton();
  }
  // (161) Del 16 al 23 de diciembre, de 18:30 a 20:00, la posada: un grupito con farolitos frente a una casa (de espaldas, mirando su
  // puerta), cada noche otra (la calle tiene un sitio frente a cada casa: `lug.calle`); quietos: no hay procesión. La pupusera sigue en
  // su sitio si esa noche no es su casa, y la de la tienda y su osezno miran el nacimiento, como cada noche de diciembre.
  else if (t === 'tp-posada') {
    const casas = lug.calle?.length ?? 0, noche = /^\d{4}-12-(1[6-9]|2[0-3])$/.test(dia) ? Number(dia.slice(8, 10)) - 16 : 0, i = casas ? noche % casas : 0;
    // En fila, alternados (un osezno, un mayor…), con su sitio cada uno: los oseznos no se montan sobre los mayores.
    en('calle', i, 'espaldas', { r: 0, dx: -3 }); en('calle', i, 'espaldas', { r: 2, dx: 4.8 });
    for (const [j, dx, f] of [[0, -7, 1], [1, 0.9, 1], [2, 8.8, -1]]) en('calle', i, 'oseznoFarol', { s: OSEZNO, r: j, dx, dy: 0.5, f });
    if (i !== 0) quien('tortillera', 'calle', 0, { t: 'pupusera' });
    quien('tienda', 'portal', 0, { t: 'espaldas' }); en('portal', 0, 'osezno', { r: 2, s: OSEZNO, dx: 3.2, dy: 0.5 }); quien('abuela', 'corredor', 0);
  }
  // (164) Las noches de luna llena, de 20:00 a 20:30, los cuentos: la abuela saca su taburete a la plaza y los oseznos se sientan en el
  // suelo a su alrededor, en rueda; dos vecinos miran desde sus sillas en la acera. Nadie habla: se entiende por la rueda.
  else if (t === 'tp-cuentos') {
    quien('abuela', 'plaza', 2, { dx: 1 });
    for (const [i, dx, dy] of [[0, 0, 0], [1, 0, 0.6], [3, 0.5, 0.8], [4, 0, 0.4], [5, 0, 0]]) en('plaza', i, 'oseznoSuelo', { s: OSEZNO, r: i % 3, dx, dy, f: i < 2 ? 1 : -1 });
    quien('tortillera', 'calle', 0, { t: 'sentado' }); quien('panadero', 'calle', 1, { t: 'sentado', f: -1 });
  }
  // ---- (Campamento 55) Las visitas de fuera y los encuentros raros (cielo.js: `turnoVisita`): su turno, otro reparto de los mismos osos
  // (los de la maqueta, tal cual: `p5-globo1`, `p5-foto`, `p5-boda`, `p5-paletero`). La figura de la visita va la primera; lo que no
  // tiene dibujo (el telescopio, la sábana con su luz) se queda en lo más cercano que ya existe (65, Fable). Todo quieto.
  // (257) El de los globos, un domingo al mes por la tarde: bajo el sendero (se encoge si no cabe, como el de la historia del globo).
  else if (t === 'vi-globos') {
    en('plaza', 4, 'globero', { r: 0, dx: 1, alto: true, visita: 'globos', alt: [['plaza', 5], ['atrio', 0], ['calle', 0, -5]] }); en('plaza', 1, 'oseznoGlobo', { s: OSEZNO, r: 2, alt: [['plaza', 3], ['atrio', 1]] });
    en('plaza', 2, 'oseznoArriba', { s: OSEZNO, r: 1, f: -1 }); en('plaza', 0, 'osezno', { s: OSEZNO, r: 0 });
    quien('abuela', 'corredor', 0); quien('tienda', 'calle', 0, { t: 'vecina' }); quien(milpero ? 'milpero' : 'pescador', 'calle', 1, { t: 'campesino', f: -1 });
  }
  // (258) El fotógrafo, un domingo cada dos meses por la mañana: su cámara en el trípode y el caballito donde posa un osezno (montado a
  // propósito: `libre`); otro espera su turno con su mamá.
  else if (t === 'vi-fotografo') {
    en('plaza', 1, 'fotografo', { r: 2, visita: 'fotografo', alt: [['plaza', 3], ['plaza', 0]] }); en('plaza', 4, 'caballito', { dy: 0.4, aparte: [['plaza', 4, 4], ['plaza', 5, 2], ['plaza', 3, 2], ['plaza', 0, -2]] });
    en('plaza', 4, 'osezno', { s: OSEZNO, r: 1, libre: true, monta: true }); // (su sitio, el del caballito: abajo, al repartir)
    quien('tienda', 'plaza', 5, { t: 'vecina', dx: 2 }); en('plaza', 5, 'osezno', { s: OSEZNO, r: 2, dx: 5.4 });
    quien('abuela', 'corredor', 0); quien('panadero', 'calle', 0, { t: 'campesino' });
  }
  // (259) La boda, el último sábado de febrero a las 16:30: los novios salen de la iglesia (sin nombres ni fecha de nadie), el padre a la
  // puerta, dos vecinas echan arroz y uno toca la guitarra.
  else if (t === 'vi-boda') {
    en('atrio', 0, 'novios', { dx: 2.5, dy: 0.6, visita: 'boda', alt: [['atrio', 1], ['atrio', 2]] }); en('atrio', 3, 'cura', {});
    quien('tienda', 'atrio', 1, { t: 'arroz' }); quien('tortillera', 'atrio', 2, { t: 'arroz', r: 2, f: -1, alt: [['calle', 0, 4]] }); quien('pescador', 'atrio', 4, { t: 'guitarra', r: 1, alt: [['calle', 1, 4]] });
    en('calle', 0, 'oseznoFlores', { s: OSEZNO, r: 1 }); quien('panadero', 'calle', 0, { t: 'vecino', dx: 3.6 }); quien('abuela', 'corredor', 0); en('plaza', 1, 'oseznoArriba', { s: OSEZNO, r: 0, f: -1 });
  }
  // (260) El paletero a pie, los domingos de marzo y abril a la hora del calor: los oseznos lo rodean.
  else if (t === 'vi-paletero') {
    en('plaza', 2, 'paletero', { r: 0, visita: 'paletero', alt: [['plaza', 3], ['plaza', 1]] }); en('plaza', 0, 'oseznoArriba', { s: OSEZNO, r: 1 }); en('plaza', 1, 'osezno', { s: OSEZNO, r: 2, dy: 0.8 }); en('plaza', 4, 'oseznoArriba', { s: OSEZNO, r: 0, f: -1 });
    quien('abuela', 'corredor', 0); quien('tortillera', 'calle', 0, { t: 'sentado' });
  }
  // (261) El cine en una sábana, un sábado al mes de noviembre a abril (apagado: que lo diga la familia): la sábana es la del tendedero
  // (la de verdad, blanca y con su luz quieta, espera su dibujo: 65) y los vecinos la miran de espaldas.
  else if (t === 'vi-cine') {
    en('plaza', 2, 'sabana', { dy: -0.4, levanta: true, visita: 'cine', aparte: [['plaza', 2], ['plaza', 3], ['plaza', 1]] });
    quien('tienda', 'plaza', 0, { t: 'espaldas' }); quien('tortillera', 'plaza', 4, { t: 'espaldas', r: 2 }); en('plaza', 1, 'oseznoEspaldas', { s: OSEZNO, r: 0 }); en('plaza', 3, 'oseznoEspaldas', { s: OSEZNO, r: 2 });
    quien('abuela', 'corredor', 0); quien('sacristan', 'atrio', 3);
  }
  // (263) El telescopio de luna nueva, de 19:30 a 21:00: la maestra en la plaza y los oseznos en fila, esperando su turno de mirar el
  // cielo (el telescopio, que apunta arriba y nunca a la cumbre, espera su dibujo: 65). Esa noche se ven todas las estrellas (como siempre:
  // sin luna, ninguna se apaga). La pupusera sigue en su sitio hasta las 20:00.
  else if (t === 'vi-telescopio') {
    quien('maestra', 'plaza', 2, { t: 'maestraCielo', f: -1, visita: 'telescopio', alt: [['plaza', 3], ['plaza', 1]] });
    for (let i = 1; i <= 3; i++) en('plaza', 2, 'oseznoEspaldas', { s: OSEZNO, r: i - 1, dx: -0.4 - 3.4 * i, alt: [['plaza', Math.min(5, 2 + i)]] });
    if (hh === null || hh < 20) quien('tortillera', 'calle', 0, { t: 'pupusera' });
    quien('abuela', 'corredor', 0); quien('sacristan', 'atrio', 3);
  }
  // (265) El primer aguacero, a mediados de mayo de 15:00 a 16:00 (la lluvia de calendario del 44, no el clima real): medio pueblo sale a
  // la calle a mirar el cielo, los oseznos con los brazos en alto, la abuela en su corredor y la ropa recogida a medias.
  else if (t === 'vi-aguacero') {
    en('plaza', 1, 'oseznoSalta', { s: OSEZNO, r: 0, visita: 'aguacero' }); en('plaza', 3, 'oseznoSalta', { s: OSEZNO, r: 2, f: -1 }); en('calle', 0, 'oseznoArriba', { s: OSEZNO, r: 1, dx: -4 });
    en('corredor', 1, 'tendederoCorto', { dy: -0.4, levanta: true, aparte: [['corredor', 2], ['calle', 1], ['corredor', 1], ['calle', 0, 6]] });
    quien('abuela', 'corredor', 0); quien('panadero', 'calle', 0, { t: 'estira' }); quien('tienda', 'calle', 1, { t: 'vecina', f: -1 });
  }
  // 'duerme' (22:00–5:00): nadie en la calle (103).
  // ---- (Campamento E) El ánimo del valle según la semana del precio (lib.js: `animoDelValle`): vestuario y reparto del turno que toque,
  // nunca un actor. Solo en los turnos de un día cualquiera (no el sábado de plaza, la misa, el desfile ni la Navidad entera, que mandan)
  // y siempre después del reparto del turno: si la calle va llena, lo del ánimo es lo que no sale (el actor nunca se queda fuera). Los
  // mismos vecinos y poses de siempre (0 nodos): nada de brazos arriba, cohetes ni farolitos (son de los hitos). Si baja, se juntan
  // (sentados de dos en dos, en los corredores); si sube, salen (la ropa tendida cualquier día, vecinos de paseo en la plaza).
  const conAnimo = animo !== 'calma' && Boolean(dia) && DIARIOS.includes(t) && t !== 'mercado';
  const libre = (ids) => ids.find((id) => !ya.has(id));
  const junto = (sitio, i, dx, ids) => { const id = libre(ids); if (id) quien(id, sitio, i, { t: 'sentado', dx, f: -1, animo }); };
  const paseo = (i, ids, f = 1) => { const id = libre(ids); if (id) quien(id, 'plaza', i, { f, animo }); };
  if (conAnimo && (animo === 'fresco' || animo === 'abrigo')) {
    const gente = ['tortillera', 'maestra', 'sacristan', 'tienda', 'panadero', 'pescador'];
    if (!ya.has('abuela')) quien('abuela', 'corredor', 0, { animo });
    junto('corredor', 0, 4.6, gente); // con la abuela, en su corredor
    if (animo === 'abrigo') { const a = libre(gente); if (a) { quien(a, 'corredor', 1, { t: 'sentado', animo }); junto('corredor', 1, 4.6, gente); } } // y otra pareja en el de al lado
  }
  if (conAnimo && (animo === 'aire' || animo === 'plaza') && t !== 'tp-lluvia') { // uno de paseo en la plaza; con «plaza», dos (con lluvia, nadie pasea)
    paseo(1, ['maestra', 'tienda', 'tortillera', 'sacristan']);
    if (animo === 'plaza') paseo(3, ['panadero', 'pescador', 'milpero', 'tienda'].filter((id) => id !== 'milpero' || milpero), -1);
  }
  // Todos reservan su silueta, incluidos los oseznos. El de la fila
  // busca un hueco si su sitio ya lo ocupa el del portal. Tampoco se para
  // nadie sobre el perro, las gallinas o la cruz (`lug.ocupado`): un adulto da unos pasos a un lado (3 o 6 unidades) o no sale.
  const puestos = [...(lug.ocupado ?? [])], m = 0.35;
  const dentro = (q) => { if (!lug.borde) return true; const cj = cajaVecino(q); return cj.x0 >= lug.borde[0] && cj.x1 <= lug.borde[1]; };
  let figuras = 0;
  const choca = (c, roce) => puestos.some((q) => c.x0 < q.x1 - roce && c.x1 > q.x0 + roce && c.y0 < q.y1 - roce && c.y1 > q.y0 + roce);
  const fuera = [];
  const levantado = []; // (53C) las cajas de lo que levanta la historia
  const encima = (b) => levantado.some((q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0);
  const techo = Number.isFinite(lug.techoPlaza) ? lug.techoPlaza : -Infinity;
  for (const v0 of L) {
    let v = v0;
    // (53C) Lo alto de una historia (la carpa, la ramada, el de los globos, el de los zancos) se encoge si no cabe bajo el sendero.
    if (v.alto) { v = [1, 0.85, 0.7].map((s2) => ({ ...v0, s: (v0.s ?? 1) * s2 })).find((q) => cajaVecino(q).y0 >= techo); if (!v) continue; }
    // (53C) Lo que levanta la historia ocupa su sitio. Lo que va aparte (las palmas apiladas, los pañales) prueba unos pasos a un lado si
    // pisa a alguien o algo ya puesto (las gallinas, el perro); si no cabe, no sale.
    if (ESTRUCTURAS.has(v.t) || v.levanta) { // (55) `levanta`: la sábana del cine y la ropa a medio recoger también ocupan su sitio
      if (v.aparte) { v = v.aparte.map(([s2, i2, dx2 = 0]) => { const q = lug[s2]?.[i2]; return q && { ...v, x: q[0] + dx2 * q[2], y: q[1] + (v0.dy ?? 0) * q[2], k: q[2] }; }).find((q) => q && !choca(cajaVecino(q), 0) && dentro(q)); if (!v) continue; }
      const cj = cajaVecino(v), r0 = m * v.k; levantado.push(cj); puestos.push({ x0: cj.x0 - r0, x1: cj.x1 + r0, y0: cj.y0 - r0, y1: cj.y1 + r0 }); fuera.push(v); continue; // (sin roce: con su margen)
    }
    // (55) El osezno que posa montado en el caballito del fotógrafo, donde quedó el caballito (si no salió, tampoco él).
    if (v.monta) { const cab = fuera.find((w) => w.t === 'caballito'); if (!cab) continue; v = { ...v, x: cab.x - 0.4 * cab.k, y: cab.y - 3.2 * cab.k, k: cab.k }; }
    if (v.libre) { fuera.push(v); if (!COSAS.has(v.t)) { puestos.push(cajaVecino(v)); figuras++; } continue; }
    if (COSAS.has(v.t)) {
      const caja = cajaVecino(v);
      // vo-bota avanza un bote y salta hasta 1,2 veces su altura.
      // La lona del circo también ocupa el espacio de ese arco.
      if (v.actor === 'pelota') {
        caja.y0 -= 2.88 * v.k;
        caja.x1 += 2.4 * v.k;
      }
      if (!encima(caja)) fuera.push(v);
      continue;
    }
    if (figuras >= n) continue;
    const roce = m * v.k, adulto = (v.s ?? 1) >= 1;
    // (40) Quien se aparta unos pasos no se sale de la calle (`lug.borde`: en escritorio acaba junto al sendero); la fila del fin de
    // semana (142) prueba primero su lado y, si no cabe, el otro, detrás de los que esperan (también los oseznos).
    // (52, 236) El osezno del recado también da unos pasos a un lado si su sitio está ocupado.
    const pruebas = (adulto || v.recado || v.fila ? [0, 3, -3, 6, -6] : [0]).map((dx) => ({ q: { ...v, x: v.x + dx * v.k }, borde: dx !== 0 || v.fila || v.viajero })); // (55) el viajero, en las puntas de la calle: nunca fuera de ella
    if (v.fila) pruebas.push({ q: { ...v, x: v.x + v.otro * v.k, f: -1 }, borde: true });
    // (52) Un vecino con oficio puede traer otros sitios donde estar si el suyo está ocupado (`alt`: [[sitio, i, dx]…]).
    for (const [s2, i2, dx2 = 0] of v.alt ?? []) { const q = lug[s2]?.[i2]; if (q) pruebas.push({ q: { ...v, x: q[0] + dx2 * q[2], y: q[1], k: q[2] }, borde: true }); }
    const w = pruebas.find(({ q, borde }) => !choca(cajaVecino(q), roce) && (!borde || dentro(q)))?.q;
    if (!w) continue;
    puestos.push(cajaVecino(w));
    fuera.push(w);
    figuras++;
  }
  // (40, 145) El perro de hoy, el último: donde quepa sin que nadie le quede encima (o bajo la hamaca, a propósito); si no, en su sitio.
  // (Campamento 54, 255) De madrugada (22:00–6:00, cielo.js: `chucho`) duerme donde hubo comida o cariño: junto al puesto de la pupusera,
  // en el corredor de la abuela o junto al redondel de aserrín (encima no: el aserrín se pinta después que el perro). Prueba sus sitios en
  // orden, sin que nadie ni nada le quede encima; si no cabe en ninguno, en su sitio de siempre. Nunca sobre el sendero ni contra el
  // cielo: son sitios del pueblo, dentro de la calle (`dentro`).
  const sitiosPerro = mem?.perro ? CHUCHO[mem.perro] : null;
  const duerme = sitiosPerro?.map(([s2, i2, dx2]) => { const q = lug[s2]?.[i2]; return q && { t: 'perroEchado', x: q[0] + dx2 * q[2], y: q[1], k: q[2], memoria: true }; })
    .find((q) => q && !choca(cajaVecino(q), m * q.k) && dentro(q));
  if (duerme) { fuera.push(duerme); puestos.push(cajaVecino(duerme)); }
  else if (sitiosPerro && !(perroHoy && PERRO_TURNOS.includes(t))) { // (54) sin sitio de memoria ni del turno: su sitio de siempre (si nada levantado lo tapa)
    const s0 = lug.perro?.[0], base = s0 && { t: 'perroEchado', x: s0[0], y: s0[1], k: s0[2], memoria: true };
    if (base && !encima(cajaVecino(base))) fuera.push(base);
  } else if (perroHoy && PERRO_TURNOS.includes(t)) {
    const v = { t: 'perroEchado', x: perroHoy.x, y: perroHoy.y, k: perroHoy.k }, cj = cajaVecino(v);
    const s0 = lug.perro?.[0];
    if ((perroHoy.bajo && fuera.some((w) => w.actor === 'hamaca')) || !choca(cj, m * v.k)) { fuera.push(v); puestos.push(cj); } else if (s0 && !encima(cajaVecino({ t: 'perroEchado', x: s0[0], y: s0[1], k: s0[2] }))) fuera.push({ t: 'perroEchado', x: s0[0], y: s0[1], k: s0[2] }); // (53C) bajo la carpa o la ramada, no
  }
  // (Campamento 54) Lo que se queda (cielo.js: `memoriaDelDia`), después del perro y solo donde no tapa ni pisa a nadie (si no cabe, ese
  // rato no sale: el rastro sustituye, no se suma): la pelota donde cayó (254), la mesa de Nochebuena vacía (252) y los charcos que aún
  // no se secan fuera de la hora de las pupusas (250; en ella van con los oseznos que saltan, arriba).
  const queda = (tipo, sitios) => {
    for (const [s2, i2, dx2, dy2 = 0] of sitios) {
      const q = lug[s2]?.[i2];
      if (!q) continue;
      const v = { t: tipo, x: q[0] + dx2 * q[2], y: q[1] + dy2 * q[2], k: q[2], memoria: true }, cj = cajaVecino(v);
      if (!choca(cj, m * v.k) && !encima(cj) && dentro(v)) { fuera.push(v); puestos.push(cj); return; }
    }
  };
  if (mem?.pelota && !fuera.some((v) => v.t === 'pelota')) queda('pelota', [['plaza', 2, 1.7, -0.2], ['plaza', 3, 1.2], ['plaza', 1, 1.2], ['plaza', 4, 1.2]]);
  // La mesa, la misma de la cena y en el mismo sitio (como en la cena, sin mirar lo de alrededor: la calle está vacía).
  if (mem?.mesa && lug.calle?.[0]) { const q = lug.calle[0]; fuera.push({ t: lug.forma === 'tel' || lug.forma === 'acostado' ? 'mesaCorta' : 'mesa', x: q[0] + 3 * q[2], y: q[1], k: q[2], memoria: true }); }
  if (mem?.charcos && !fuera.some((v) => v.t.startsWith('charcos'))) queda(`charcos${mem.charcos}`, [['plaza', 2, 1]]);
  // (40, 143) Lunes y jueves, la ropa tendida (el lunes, sábanas; el jueves, los uniformes de la escuela) de la mañana a las 16:00; en la
  // lluviosa se recoge al empezar la siesta, antes del aguacero. Delante de una casa con corredor donde no tape a nadie; si no cabe, no sale.
  const lluviosa = Boolean(md) && md.slice(0, 2) >= '05' && md.slice(0, 2) <= '10';
  // (E) Con el valle al aire libre, la ropa sale cualquier día (los mismos turnos; el jueves, los uniformes; los demás, las sábanas).
  if ((sem === 1 || sem === 4 || (conAnimo && (animo === 'aire' || animo === 'plaza'))) && (['manana', 'mananaLibre', 'tp-mangos', 'tortillas', 'salida'].includes(t) || ((!lluviosa || temporada?.seco) && ['siesta', 'tarde'].includes(t)))) { // (44, 167) la tarde que no llueve (la canícula), como en la seca
    const tipo = sem === 1 ? 'tendedero' : 'tendederoJueves';
    const sitios = [...(lug.corredor ?? []).slice(2), ...[...(lug.calle ?? [])].reverse(), ...(lug.corredor ?? []).slice(0, 2)];
    // Primero el largo, sin moverlo; si no cabe en ningún sitio, el corto, con unos pasos a un lado si hace falta.
    const patio = (lug.tendales ?? []).map(q => [q, q[3] ? tipo : tipo+'Corto', 0]);
    const prueba = [...patio, ...sitios.map((q) => [q, tipo, 0]), ...sitios.flatMap((q) => [0, -3, 3, -6, 6].map((dx) => [q, `${tipo}Corto`, dx]))];
    for (const [q, tt, dx] of prueba) {
      const v = { t: tt, x: q[0] + dx * q[2], y: q[1] - 0.4 * q[2], k: q[2] }, cj = cajaVecino(v);
      // La ropa se tiende entre las casas o en un hueco de la calle.
      // El mostrador y el umbral quedan libres aunque abra el puesto.
      if (lug.umbrales?.some(({puerta:[x,y,k]})=>cj.y1>y-6.8*k&&cj.x0<x+4.7*k&&cj.x1>x-4.7*k)) continue;
      if (!choca(cj, m * v.k) && !encima(cj) && dentro(v)) { fuera.push(v); puestos.push(cj); break; }
    }
  }
  // (52, 237) Las cosas de cada quien: la casa de cada vecino se reconoce por lo suyo, fuera (nunca en las ventanas), y está cuando su
  // dueño está en casa: la bicicleta del panadero recostada en su pared (el lunes descansa y no la saca; a mediodía, junto al comal), el
  // comal frío de la tortillera (el sábado, la olla de los tamales), la atarraya del pescador tendida en su corredor y la escoba junto a la
  // puerta de la de la tienda. Van las últimas y solo donde no tapan a nadie (si no caben, ese rato no salen). Solo los días de siempre.
  const cosa = (tipo, sitios, dxs = [0, -3, 3, -6, 6]) => {
    for (const [sitio, i, dx0 = 0] of sitios) {
      const q = lug[sitio]?.[i];
      if (q) for (const dx of dxs) {
        const v = { t: tipo, x: q[0] + (dx0 + dx) * q[2], y: q[1] - 0.3 * q[2], k: q[2] }, cj = cajaVecino(v);
        if (!choca(cj, m * v.k) && dentro(v)) { fuera.push(v); puestos.push(cj); return; }
      }
    }
  };
  if (dia && !navidad && DIARIOS.includes(t)) {
    const pan = fuera.find((v) => v.quien === 'panadero'), ensuCasa = pan?.t !== 'panadero'; // sin su bicicleta: la dejó en su pared
    if (sem !== 1 && (t === 'tortillas' || t === 'salida') && pan) cosa('bicicleta', [['calle', 0, -12.5], ['calle', 0, 7]]);
    else if (sem !== 1 && ensuCasa && !['alba', 'amanece', 'manana', 'mananaLibre', 'tp-mangos', 'mercado'].includes(t)) cosa('bicicleta', [['calle', 0, -4]]);
    if (['manana', 'mananaLibre', 'tp-mangos', 'siesta', 'tarde', 'vuelta'].includes(t)) cosa(sem === 6 ? 'olla' : 'comal', [['calle', 1, -4], ['calle', 1, 4]]);
    if (['siesta', 'tarde', 'vuelta', 'tp-lluvia'].includes(t)) cosa('atarraya', [['corredor', 2, 3], ['corredor', 1, 3], ['corredor', 0, -3]]);
    if (!fuera.some((v) => v.quien === 'tienda' && v.t === 'escoba')) cosa('escobaSola', [['corredor', 1, 2.6], ['corredor', 1, -2.6]], [0, 1.5, -1.5]);
  }
  // ---- (Campamento 45) El reloj de los animales (172, con la 54 y la 173; cielo.js: `animalDelPueblo`): el animal de la hora, quieto,
  // en un solo sitio de la plaza: junto a la banca, bajo el árbol (detrás de la calle: nunca se le pone delante al panadero que cruza
  // ni al que camina). Va el último y solo donde no tapa a nadie: si la banca está ocupada (la hamaca, la siesta), unos pasos más allá
  // o en la orilla de la plaza; si no cabe, ese rato no sale. El tecolote, en la rama baja del árbol, dentro de su copa (`lug.rama`).
  if (animal === 'tecolote') { const q = lug.rama?.[0]; if (q) fuera.push({ t: 'tecolote', x: q[0], y: q[1], k: q[2], animal: true }); }
  else if (RELOJ[animal]) {
    const v = RELOJ[animal].flatMap(([sitio, i, dx0]) => { const q = lug[sitio]?.[i]; return q ? [0, 1.5, -1.5].map((dx) => ({ t: animal, x: q[0] + (dx0 + dx) * q[2], y: q[1] - 0.2 * q[2], k: q[2], animal: true })) : []; })
      .find((w) => !choca(cajaVecino(w), m * w.k) && dentro(w));
    if (v) { fuera.push(v); puestos.push(cajaVecino(v)); }
  }
  // (49, idea 118) La ronda: en la mañana de la que barre y en la tarde de la pelota, cuando el actor descansa, la abuela se mece en su
  // taburete (su capa, la misma fase: nunca los dos a la vez).
  if (['manana', 'tarde', 'vuelta'].includes(t) && fuera.some((v) => v.actor === 'barre' || v.actor === 'pelota')) {
    const ab = fuera.find((v) => v.quien === 'abuela' && v.t === 'abuela');
    if (ab) ab.ronda = 'abuela';
  }
  abrirFila(fuera,lug,t);
  // (Campamento 57) En diciembre (cielo.js: `disfrazDelDia`, solo la fecha), un osezno de pie de los que salieron lleva su disfraz de capa
  // y máscara: el mismo osezno en el mismo sitio, con la misma caja (no cambia quién sale ni dónde). Si no hay ninguno, no sale.
  // (67b, Fable) El primero que no quede delante del pino de Navidad (`lug.pino`: verde sobre verde, la capucha se perdía); si todos
  // quedan delante, el primero, como antes.
  if (disfraz) {
    const os = fuera.filter((v) => DISFRAZABLES.has(v.t)), pn = lug.pino;
    const o = os.find((v) => { if (!pn) return true; const c = cajaVecino(v); return c.x1 < pn.x0 || c.x0 > pn.x1 || c.y0 > pn.y1; }) ?? os[0];
    if (o) o.disfraz = true;
  }
  return fuera;
}
/**
 * (435) Lo que lleva puesto un tipo y, aparte, lo que no es cuerpo ni ropa (`extra`: su canasto, su palo, su comal). Lo usan los osos
 * con el dibujo nuevo (`vestuario-vecinos.js`), que ponen el cuerpo por su cuenta. `sitios`: dónde está cada cuerpo del tipo
 * ([dx, dy, talla]), para los que van de dos en dos o en alto.
 */
export function despiece(t, r = 'r0', sitios = [[0, 0]]) {
  const piezas = TIPOS[t]?.(r) ?? [], de = (...listas) => new Set(listas.flat().map(([, q]) => firma(q)));
  const partes = {
    camisa: de(camisa('')), vestido: de(vestido('')), pantaloncito: de(pantaloncito('')), delantal: de(delantal()), sombrero: de(sombrero(), sombrero(0.55)), canasto: de(canasto('')),
  };
  const lleva = {}, cuerpos = [cuerpo(), brazos(), brazos(1, 1), ...['', 'sonrie', 'guino', 'canta'].flatMap((g) => [cabeza(0, 0, true, g), cabeza(0, 0.55, true, g)]), cabezaCh(), camisa(''), vestido(''), pantaloncito(''), delantal(), sombrero(), sombrero(0.55), canasto('')].flat();
  const base = de(...sitios.map(([dx, dy, k = 1]) => mv(k === 1 ? cuerpos : cuerpos.map(([u, q]) => [u, encoger(q, k)]), dx, dy)));
  for (const [n, set] of Object.entries(partes)) lleva[n] = piezas.some(([, q]) => set.has(firma(q)));
  const hay = (q) => piezas.some(([, x]) => firma(x) === firma(q));
  return { ...lleva, arriba: { i: hay(brazos(1, 0)[0][1]), d: hay(brazos(0, 1)[2][1]) }, nino: hay(cabezaCh().at(-1)[1]), extra: piezas.filter(([, q]) => !base.has(firma(q))) };
}
const encoger = (q, k) => (q[0] === 'p' ? ['p', q[1].map(([x, y]) => [x * k, y * k])] : [q[0], q[1] * k, q[2] * k, q[3] * k, (q[4] ?? q[3]) * k]);
/** (49) Los tipos que pueden caminar de un sitio a otro (de pie, sin silla ni hamaca). */
const CAMINAN = new Set(['vecino', 'vecina', 'vendedora', 'delantal', 'maestra', 'pescador', 'pescadorSarta', 'milpero', 'sacristan', 'panadero', 'campesino', 'cura', 'escoba', 'vendedoraSaluda', 'pescadorSaluda', 'milperoSaluda', 'delantalSaluda']);
/**
 * (Campamento 49, idea 204) Al cambiar de turno, un vecino camina de donde estaba a su sitio nuevo en vez de aparecer. `antes`: la lista
 * que estaba dibujada; `ahora`: la del turno nuevo; `lug`: los sitios (con lo ocupado). Elige al que va más lejos de los que siguen en
 * la calle, de pie antes y después, por un trecho casi llano (sube o baja como mucho cinco unidades), y comprueba **cada paso**: su caja
 * no toca la de nadie del turno nuevo ni lo ocupado (el perro, las gallinas, la cruz, el árbol). Devuelve { v, pasos: [[x, y]…], f } o
 * null (entonces aparece directo). `anda`: la figura que camina (la de su sitio nuevo si es de pie; si no, la de antes).
 */
export function recorrido(antes, ahora, lug) {
  if (!antes?.length || !ahora?.length) return null;
  const c = [];
  for (const v of ahora) {
    if (!v.quien || v.actor || v.ronda || COSAS.has(v.t)) continue;
    const a = antes.find((x) => x.quien === v.quien);
    if (!a || !CAMINAN.has(a.t) || Math.abs(a.k - v.k) > 0.01) continue; // de pie al salir: camina así y, al llegar, se sienta o se pone a lo suyo
    const dx = v.x - a.x, dy = v.y - a.y, d = Math.hypot(dx, dy);
    if (d < 2 * v.k || d > 100 * v.k || Math.abs(dy) > 5 * v.k || !Number.isFinite(d)) continue;
    c.push({ v, a, dx, dy, d });
  }
  c.sort((p, q) => q.d - p.d);
  const roce = 0.35;
  // Si el camino entero no está libre, llega andando el último trecho que sí lo está (desde un poco antes de su sitio): nunca pasa por
  // encima de nadie. Primero el que hace el camino entero; si no, el trecho más largo (al menos tres pasos y tres unidades).
  let mejor = null;
  for (const { v, a, dx, dy, d } of c) {
    const n = Math.max(4, Math.min(20, Math.round(d / (1.6 * v.k)))), f = dx >= 0 ? 1 : -1, anda = { ...v, t: CAMINAN.has(v.t) ? v.t : a.t };
    const otros = [...(lug.ocupado ?? []), ...ahora.filter((x) => x !== v).map(cajaVecino)], m = roce * v.k;
    const pasos = Array.from({ length: n + 1 }, (_, i) => [a.x + (dx * i) / n, a.y + (dy * i) / n]);
    const libre = ([x, y]) => {
      const b = cajaVecino({ ...anda, x, y, f });
      return (!lug.borde || (b.x0 >= lug.borde[0] && b.x1 <= lug.borde[1])) && otros.every((q) => !(b.x0 < q.x1 - m && b.x1 > q.x0 + m && b.y0 < q.y1 - m && b.y1 > q.y0 + m));
    };
    let i = n;
    while (i > 0 && libre(pasos[i - 1])) i--;
    if (!libre(pasos[n])) continue;
    if (i === 0) return { v, anda, pasos, f };
    const tramo = pasos.slice(i), largo = (d * (n - i)) / n;
    if (tramo.length >= 4 && largo >= 3 * v.k && (!mejor || largo > mejor.largo)) mejor = { v, anda, pasos: tramo, f, largo };
  }
  if (mejor) { const { largo: _l, ...r } = mejor; return r; }
  return null;
}
/**
 * (Campamento 49, idea 116) Hasta dónde puede ir uno en línea recta por la calle sin que su caja toque a nadie (`otros`: las cajas de
 * los demás y lo ocupado), en pasos de una unidad: el desplazamiento en x (con su signo) del tramo libre, 0 si no hay sitio.
 */
export function tramoLibre(v, hastaX, otros) {
  const dir = Math.sign(hastaX - v.x), m = 0.35 * v.k;
  let ok = 0;
  for (let dx = v.k; dir && dx <= Math.abs(hastaX - v.x) + 1e-6; dx += v.k) {
    const b = cajaVecino({ ...v, x: v.x + dir * dx });
    if (otros.some((q) => b.x0 < q.x1 - m && b.x1 > q.x0 + m && b.y0 < q.y1 - m && b.y1 > q.y0 + m)) break;
    ok = dx;
  }
  return dir * ok;
}
/** El charco de luz de la plancha de la pupusera (de noche, como la luz de las puertas): [x, y, radio] o null si no está. */
export function luzPupusa(lista) {
  const v = lista.find((q) => q.t === 'pupusera');
  if (v) return [v.x, v.y + 0.4 * v.k, 8 * v.k];
  // (52, 231) Antes del alba, el horno del panadero: la única luz del pueblo, junto a su casa (donde carga el canasto).
  const h = lista.find((q) => q.horno);
  return h ? [h.x - 3 * h.k, h.y + 0.4 * h.k, 7 * h.k] : null;
}
/**
 * (Campamento 59, la fiesta del hito) El reparto de la fiesta: los mismos ocho vecinos de siempre (con su color de ropa) y el del bombo,
 * en la plaza. **Hasta nueve** (`MAX_FIESTA`: el tope «ocho como mucho» de un día cualquiera se abre solo en la fiesta de un hito) y,
 * como siempre, nunca según las cuentas: el cuadro lo pone el guion (lib.js: `guionFiesta`), no el saldo. Cada cuadro es una pose quieta
 * (a saltos, como los turnos): 'salen' (cuatro llegan a la plaza), 'rueda' (ocho en rueda, los de delante de espaldas, y el bombo),
 * 'arriba' (la rueda con los brazos arriba), 'rueda5' y 'arriba5' (la de la etapa principal, de cinco), 'tres' (la intermedia: tres
 * con los brazos arriba) y 'chocolate' (la pupusera hace de chocolatera y los demás brindan con su taza). Sin plaza, nadie.
 * @param {{ plaza?: number[][] }} lug
 * @param {string} cuadro
 */
export function repartoFiesta(lug, cuadro) {
  const pl = lug.plaza ?? [];
  if (!pl.length) return [];
  const k = pl[0][2], cx = pl.reduce((a, q) => a + q[0], 0) / pl.length, cy = pl.reduce((a, q) => a + q[1], 0) / pl.length;
  const L = [], V = VECINOS;
  const pon = (t, dx, dy, extra = {}) => L.push({ t, x: cx + dx * k, y: cy + dy * k, k, ...extra });
  const rueda = (tipos, rx, ry) => tipos.forEach(([t, r, osezno], i) => {
    const a = (i / tipos.length) * Math.PI * 2 + 0.4, s = Math.sin(a), delante = s > 0.35;
    // Los de delante miran al centro de la rueda: de espaldas (sin cara); los oseznos, más pequeños, delante también se ven de frente.
    pon(delante && !osezno ? 'espaldas' : t, Math.cos(a) * rx, s * ry, { r, f: Math.cos(a) > 0 ? -1 : 1, ...(osezno ? { s: OSEZNO } : {}) });
  });
  const bombo = () => pon('bombo', 15.5, -0.4, { r: V.sacristan.r, f: -1 });
  const ocho = (arriba) => [
    [arriba ? 'estira' : 'vecina', V.tortillera.r], [arriba ? 'oseznoArriba' : 'osezno', 0, true], [arriba ? 'estira' : 'vecino', V.panadero.r], [arriba ? 'estira' : 'vecina', V.maestra.r],
    [arriba ? 'oseznoArriba' : 'osezno', 1, true], [arriba ? 'estira' : 'vecina', V.tienda.r], [arriba ? 'estira' : 'vecino', V.pescador.r], [arriba ? 'estira' : 'vecino', V.milpero.r]];
  if (cuadro === 'salen') {
    pon('vecina', -7, 0.2, { r: V.tortillera.r }); pon('osezno', -3.5, 0.8, { r: 0, s: OSEZNO }); pon('vecino', 5.5, -0.2, { r: V.panadero.r, f: -1 }); pon('abuela', 11.5, 0.4, { r: V.abuela.r, f: -1 });
  } else if (cuadro === 'rueda' || cuadro === 'arriba') { rueda(ocho(cuadro === 'arriba'), 10, 1.7); bombo(); }
  else if (cuadro === 'rueda5' || cuadro === 'arriba5') { rueda(ocho(cuadro === 'arriba5').filter((_, i) => i % 3 !== 2).slice(0, 5), 7.5, 1.4); }
  else if (cuadro === 'tres') { pon('oseznoArriba', -3.5, 0.4, { r: 0, s: OSEZNO }); pon('estira', 0.6, 0, { r: V.maestra.r }); pon('oseznoArriba', 4.6, 0.4, { r: 2, s: OSEZNO, f: -1 }); }
  else if (cuadro === 'chocolate') {
    pon('pupusera', -1.5, -0.4, { r: V.tortillera.r }); pon('brindis', -8.5, 0.4, { r: V.maestra.r }); pon('osezno', -5.2, 1.1, { r: 2, s: OSEZNO });
    pon('brindis', 5.6, 0, { r: V.panadero.r, f: -1 }); pon('abuela', 10, 0.7, { r: V.abuela.r, f: -1 }); pon('oseznoArriba', 13.4, 1.1, { r: 1, s: OSEZNO, f: -1 });
  }
  return L.slice(0, MAX_FIESTA);
}
/** (59) En la fiesta de un hito, hasta nueve vecinos (el tope de un día cualquiera sigue en `MAX_VECINOS`). */
export const MAX_FIESTA = 9;
