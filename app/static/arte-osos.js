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

// Las tres siluetas se calculan una vez. El grande tiene patillas, el
// pequeño tiene orejas redondas y el del mameluco tiene un remolino.
function peluche(quien) {
  const chico = quien === 'chico', peto = quien === 'mameluco';
  const rx = chico ? 2.43 : peto ? 1.78 : 1.96;
  const ex = chico ? 4.72 : peto ? 5.33 : 5.19;
  const ey = chico ? -15.46 : peto ? -16.21 : -15.98;
  const flequillo = chico
    ? [[-4.9,-15.9], [-4.05,-16.53], [-2.36,-17.02], [-0.98,-17.24], [-1.36,-17.96], [0.41,-17.35], [1.57,-17.8], [1.39,-17.12], [3.4,-16.8], [4.6,-16.1]]
    : peto ? [[-4.9,-15.9], [-3.7,-16.8], [-2.65,-17.19], [-2.85,-17.63], [-1.29,-17.31], [-1.45,-17.79], [-0.23,-17.99], [1.04,-17.86], [2.63,-17.28], [3.65,-17], [4.6,-16.3]]
    : frente;
  const lados = chico
    ? [[5.62,-15], [6.31,-13.6], [6.61,-12.5], [6.64,-11.87], [6.59,-11.46], [6.45,-10.93], [6.23,-10.38], [5.87,-9.83], [5.27,-9.05], [4.37,-8.31], [3.16,-7.79], [1.43,-7.38], [0,-7.26]]
    : peto ? [[5.67,-15.29], [6.41,-13.93], [6.66,-12.45], [6.98,-11.9], [6.81,-11.6], [7.04,-10.82], [6.65,-10.96], [6.6,-10.1], [6.08,-9.12], [4.94,-8.21], [3.3,-7.5], [1.5,-7.04], [0,-6.93]]
    : mejilla;
  const centro = [...flequillo, ...lados];
  const sombra = [...centro, ...lados.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  const luz = [...flequillo, ...lados.slice(0, 10), [2.2, -7.68], [0.12, -7.62], [-1.92, -7.93], [-3.61, -8.65], [-4.91, -9.9], [-5.57, -11.23], [-5.66, -12.81], [-5.38, -14.47]];
  // A veinte píxeles la luz se mete dentro del borde de nieve. Agrupar
  // las sombras deja libre un tono cálido para las patas, sin moverlas
  // junto al hocico ni sumar nodos a la montaña.
  const cumbre = [
    ['medio', elipse(0, -4.2, 5.8, 4.7, 16)],
    ['medio', sombra],
    ...[-1, 1].flatMap((l) => [
      ['medio', elipse(l * ex, ey, rx, rx, 16)],
      ['medio', elipse(l * 3.48, -0.6, 2.45, 2.02, 16)],
    ]),
    ['luz', elipse(0, -4.55, 4.65, 3.68, 14)],
    ['luz', sombra.map(([x, y]) => [0.85 * x + 0.18, (y + 12.35) * 0.81 - 12.12])],
  ];
  const piezas = [
    ['sombra', elipse(0, -8, 4.6, 1.5, 10)],
    ['sombra', CUE_SOMBRA],
    ['sombra', elipse(-ex, ey, rx, rx, 24), true, -1],
    ['sombra', sombra, true],
    ['luz', CUE_LUZ],
    ['luz', elipse(ex, ey, rx, rx, 24), true, 1],
    ['luz', luz, true],
    ['medio', [[6.4, -12.2], ...lados.slice(3), [-2, -7.16], [-4.4, -8.05], [-2.1, -7.72], [0.7, -7.63], [2.9, -7.95], [4.56, -8.6], [5.8, -9.63], [6.27, -10.88]], true],
    ['medio', [...huevo(-88, 96, 14, -0.15), ...huevo(96, -88, 14, 1.35)]],
    ...[-1, 1].flatMap((lado) => [
      ['medio', canto(lado * ex, ey, rx, rx, lado < 0 ? 84 : -104, lado < 0 ? 255 : 69, 0.48, 12), true, lado],
      // La quinta posición separa la pata para las carreras de la orilla.
      ['medio', elipse(lado * 3.48, -0.6, 2.45, 2.02, 22), false, 0, lado],
    ]),
  ];
  if (peto) {
    const rizo = [[-2.58,-17.37], [-1.02,-17.79], [0.59,-17.64], [1.61,-16.93], [1.61,-16.22], [1.04,-15.7], [0.42,-15.76], [0.11,-16.16], [0.64,-16.08], [0.88,-16.56], [-0.08,-16.99]];
    piezas.push(['medio', rizo, true]);
    cumbre.push(['patas', rizo]);
  }
  const interior = [-1, 1].map((lado) => elipse(lado * (ex + 0.18), ey - 0.19, rx * 0.57, rx * 0.52, 16));
  // Nieve posada sobre el peluche, dentro de la silueta que ya se midió.
  // La oreja más expuesta recoge más nieve y el remolino queda a la vista.
  const escarcha = [-1, 1].map((lado) => {
    const x = lado * ex, y = ey - rx;
    const alto = (peto ? lado > 0 : lado < 0) ? 1.45 : 1.03;
    return [...arco(x, ey, rx - 0.26, rx - 0.25, 211, 329, 9),
      [x + 0.51 * rx, y + alto], [x + 0.17, y + alto - 0.19], [x - 0.37, y + alto + 0.18], [x - 0.8, y + alto - 0.15]];
  });
  if (!peto) escarcha.push([[-2.9,-16.65], [-1.53,-17.03], [-0.7,-16.94], [0,-17.36], [1.35,-16.91], [1.77,-17.01], [3,-16.45], [2.14,-16.1], [0.9,-16.28], [0.46,-15.7], [-0.36,-15.64], [-0.92,-16.22], [-2.36,-16.11]]);
  escarcha.push(elipse(peto ? 3.14 : -2.18, -15.31, 0.48, 0.4), elipse(4.91, -6.84, 0.75, 0.41));
  return { piezas, interior, cumbre, escarcha, cara: rostro(quien, 0), arriba: rostro(quien, -1.66) };
}
const detalles = [-1, 1].flatMap((lado) => [
  elipse(lado * 3.48, -0.18, 1.14, 0.85, 14),
  ...[-1, 0, 1].map((i) => elipse(lado * 3.48 + i * 0.98, -1.49 + Math.abs(i) * 0.29, 0.37, 0.43, 8)),
]);
const manos = [-1, 1].map((lado) => elipse(3.34 * lado, -4.44, 1.67, 1.51, 16));

// Solo los planos de la cara siguen la mirada. Los ojos y la sonrisa
// comparten sus puntos de anclaje en el libro, la cabina y la montaña.
function rostro(quien, dy) {
  const chico = quien === 'chico', peto = quien === 'mameluco';
  const cx = chico ? 0.15 : peto ? -0.36 : 0.48, cy = (chico ? -10.43 : peto ? -10.31 : -10.7) + dy;
  const escala = chico ? 0.84 : peto ? 0.93 : 1;
  const local = (pts) => pts.map(([x, y]) => [cx + x * escala, cy + y * escala]);
  const nariz = local([[0,-1.7], [0.94,-1.61], [1.44,-1.36], [1.56,-0.9], [1.4,-0.51], [0.74,0.06], [0.27,0.3], [-0.24,0.3], [-0.79,0.02], [-1.4,-0.54], [-1.57,-1.06], [-1.27,-1.49], [-0.73,-1.65]]);
  const sonrisa = peto
    ? [local(canto(0.24, 0, 1.52, 1.2, 8, 159, 0.39, 14))]
    : [-1, 1].map((lado) => local(canto(lado * 0.76, 0.23, 0.96, 1, 7, 173, 0.36, 11)));
  const distancia = chico ? 3.05 : peto ? 3.58 : 3.37;
  const centros = [-1, 1].map((lado) => [cx + lado * distancia, cy - (chico ? 2.04 : 2.27) - lado * 0.06]);
  const r = chico ? 1.12 : peto ? 0.94 : 1;
  const ojos = centros.map(([x, y]) => elipse(x, y, r, r * 1.14, 20));
  const brillo = centros.map(([x, y]) => elipse(x - 0.23, y - 0.41, r * 0.36, r * 0.36, 10).reverse());
  const mejillas = centros.map(([x, y], i) => elipse(x + (i ? 0.75 : -0.78), y + 1.62, chico ? 1.1 : 0.95, chico ? 0.76 : 0.55, 14));
  const hocico = local(elipse(0, 0, 2.83, 2.17, 26));
  const boca = [nariz, ...sonrisa, local(elipse(-0.47, -1.15, 0.48, 0.22, 10)).reverse()];
  const pupilas = [...ojos, ...brillo];
  const dormido = centros.map(([x, y]) => canto(x, y - 0.23, 1.1, 0.74, 16, 164, 0.44, 9));
  return { hocico, mejillas, boca, pupilas, dormido, centros };
}
const familia = Object.fromEntries(OSOS.map((nombre) => [nombre, peluche(nombre)]));
const { piezas: PIEZAS, cara: CARA, interior } = familia.grande;
const ROPA = {
  grande: [
    ['marino', prenda(-2.3)],
    ['parche', [[0.71, -4.61], [1.34, -5.99], [1.74, -5.37], [2.42, -6.58], [3.47, -4.71]]],
    ['parche', [[-5.44, -2.89], [-1, -2.5], [2, -2.5], [5.43, -2.88], [5.43, -2.51], [1, -2.1], [-2.3, -2.16], [-5.42, -2.53]]],
    ['cinta', [[-4.7, -7.76], [-3.69, -8.45], [4.55, -3.04], [4.1, -2.21]]],
    ['cinta', elipse(-0.14, -4.99, 0.4, 0.4).reverse()],
  ],
  mameluco: [['celeste', prenda(-1.35)], ...[-1, 1].map((l) => ['celeste', elipse(l * 1.48, -5.74, 0.41, 0.41).reverse()]),
    ['celeste', [[-1.4, -3.95], [-1.12, -2.74], [0, -2.24], [1.12, -2.74], [1.4, -3.95], [0, -3.72]]]],
  chico: [],
};
// Un bordado por prenda. En la cumbre, el lazo del grande sustituye
// la cinta cruzada. Los calados dejan ver la tela de debajo.
const rombo = (x, y, r) => [[x-r,y], [x,y-r], [x+r,y], [x,y+r]];
const GALA = {
  grande: [
    [[-2.58,-6.76],[-1.77,-6.64],[0,-5.72],[1.82,-6.68],[2.55,-6.65],[2.16,-5.32],[2.41,-4.63],[1.5,-4.64],[0,-5.16],[-1.68,-4.59],[-2.42,-4.63],[-2,-5.57]],
    rombo(0,-5.48,0.36), rombo(0,-4.02,0.37), rombo(0,-3.07,0.31),
    ...[-1,1].map((l) => [[l*5.52,-6.11],[l*5.81,-5.44],[l*4.5,-4.9],[l*4.08,-5.49]]),
  ],
  mameluco: [
    [[-4.88,-7.74],[-2.11,-6.61],[0,-6.4],[2.12,-6.61],[4.88,-7.74],[4.28,-6.71],[0,-5.3],[-4.28,-6.71]],
    ...[-1,0,1].map((i) => rombo(i*1.12,-4.61 - Math.abs(i)*0.09,0.45)),
    [[-5.17,-2.99],[0,-1.97],[5.17,-2.99],[5.11,-2.36],[0,-1.38],[-5.11,-2.36]],
  ],
  chico: [
    [[-4.9,-7.92],[-2,-6.93],[0,-6.8],[2,-6.93],[4.9,-7.92],[5.49,-6.31],[2.54,-5.44],[0,-3.12],[-2.54,-5.44],[-5.49,-6.31]],
    rombo(0,-5.21,0.88), rombo(-1.87,-5.94,0.39), rombo(1.87,-5.94,0.39),
  ],
};
const BUFANDA = [[...BARBILLA.filter(([x]) => Math.abs(x) < 5.6), ...arco(CAB.x, CAB.y, CAB.rx + 1.1, CAB.ry + 1.1, 40, 140, 8)], [[-3.75, -7.5], [-1.76, -7.7], [-1.3, -5.6], [-0.73, -3.33], [-1.34, -3.17], [-1.72, -3.65], [-1.85, -2.96], [-2.77, -2.8]]];
const GORRO = [[-2.85, -16.8], [-1.6, -16.46], [0.29, -16.32], [1.79, -16.52], [3.08, -16.92], [0.88, -21.03], ...arco(0.44, -21.63, 0.67, 0.67, 35, -225, 12)]; // el gorrito de cumpleaños, en la cabeza del grande
// La sombra de contacto en la nieve, hacia el lado contrario al astro (empieza bajo el cuerpo: el borde de abajo da a la sombra).
// La sombra elíptica cubre las dos patas y se alarga hacia el sendero.
const PIE = elipse(-1.4, 0.75, 8.85, 1.57, 16);

// (Campamento 47, idea 24) Dormidos (de 22:00 a 5:00; el CSS los enseña): la nariz de siempre y los ojos cerrados, dos medias lunas hacia
// abajo. Un trazo por oso, en lugar de sus rasgos (que se esconden). Y (189) el sombrero de palma del grande en marzo y abril, al sol de
// mediodía: el ala no pasa del ancho de la cabeza; la copa sube algo más (montana.js mira sus puntas contra el cielo, `PUNTAS_SOMBRERO`).
const SOMBRERO = [elipse(0.5, -16.4, 6.3, 1.15, 22), [...arco(0.5, -17.01, 3.27, 2.29, 180, 360, 14), [2.2,-17.6], [0.4,-17.78], [-1.33,-17.65]]];
export const PUNTAS_SOMBRERO = [[0.5, -19.3], [-5.8, -16.4], [6.8, -16.4], [-2.8, -18.4], [3.8, -18.4]];
/** (47, idea 24) Las zetas del sueño, en (x, y) de la escena (abajo a la izquierda de la primera), con `e` px por unidad: dos Z llenas. */
const zeta = (x, y, h) => { const w = h * 0.9, t = h * 0.24; return [[x, y - h], [x + w, y - h], [x + w, y - h + t], [x + t * 1.4, y - t], [x + w, y - t], [x + w, y], [x, y], [x, y - t], [x + w - t * 1.4, y - h + t], [x, y - h + t]]; };
const ZETAS = [zeta(0, 0, 2.6), zeta(3.4, -3.6, 3.2)];
/** La caja de las zetas en sus unidades (desde el punto donde empiezan): para mirarlas contra el cielo. */
export const CAJA_ZETAS = { x0: 0, y0: -6.8, x1: 6.3, y1: 0 };
export function zetas(x, y, e) { return `<path class="oso-zz" d="${ZETAS.map((z) => d(z.map(([u, v]) => [x + u * e, y + v * e]))).join('')}"/>`; }

const TONOS = ['medio', 'luz', 'marino', 'celeste', 'parche', 'cinta', 'bufanda', 'gala', 'patas', 'escarcha', 'hocico', 'rasgos', 'hocico-arriba', 'rasgos-arriba', 'dormido', 'gorro', 'sombrero', 'hola'];
const d = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`;
/**
 * Los osos en la escena. `lista`: [{ x, y, s, quien }] (el pie de cada uno, su escala y cuál es); `k`: escala de la escena (`ec × 1.1`).
 * Un grupo por oso (`oso oso-grande|chico|mameluco`), de atrás adelante, con un trazo por tono; la sombra de contacto de todos va aparte,
 * debajo. Con `aurora`, cada cara va también mirando arriba (el CSS enseña una u otra); con `cumple`, el grande lleva su gorrito.
 * (Campamento 47) Cada uno lleva además sus ojos cerrados (`oso-dormido`, escondidos); con `sombrero`, el grande su sombrero de palma
 * (sin gorrito); con `hola`, su brazo levantado (188); `asoma`: cuál mira hacia el pueblo cuando pasa algo abajo (229: `oso-asoma`), y
 * los que no son el grande saben hacia qué lado queda él (`oso-hacia-i` o `-d`: hacia ahí se acomodan).
 * Devuelve el contenido del grupo de los osos (decorativo: la descripción de la montaña lo dice).
 */
export function osos(lista, { k = 1, aurora = false, cumple = false, sombrero = false, hola = false, asoma = null, gala = false, escarcha = false, sujetan = {} } = {}) {
  let pie = '', cuerpos = '';
  const gx = lista.find((o) => o.quien === 'grande')?.x ?? 0;
  for (const { x, y, s = 1, quien = 'grande' } of [...lista].sort((a, b) => a.y - b.y)) {
    const e = k * s * K_OSO, T = (pts) => d(pts.map(([px, py]) => [x + px * e, y + py * e]));
    pie += T(PIE);
    const pl = {};
    const add = (tono, pts) => { pl[tono] = (pl[tono] || '') + T(pts); };
    const { cumbre, interior: orejas, cara, arriba } = familia[quien];
    for (const [tono, pts] of cumbre) add(tono, pts);
    for (const [tono, pts] of ROPA[quien]) {
      if (gala && tono === 'cinta') continue;
      add(tono, pts);
    }
    if (gala) for (const pts of GALA[quien]) add('gala', pts);
    if (escarcha && !(quien === 'grande' && (cumple || sombrero))) {
      for (const pts of familia[quien].escarcha) add('escarcha', pts);
    }
    // Al sujetar objetos en el primer plano de Equipo, cada mano
    // ocupada se dibuja con su objeto en vez de seguir en el regazo.
    const reposo = sujetan[quien] ? manos.slice(0, 2 - sujetan[quien]) : manos;
    for (const pts of [...orejas, ...reposo, ...detalles]) add('patas', pts);
    if (quien !== 'grande') for (const pts of BUFANDA) add('bufanda', pts);
    // El pequeño y el del mameluco se orientan hacia el mayor. Al
    // asomarse o mirar el cielo recuperan el eje completo de la cara.
    const direccion = asoma === quien ? 0 : Math.sign(gx - x);
    const mirar = (f, sufijo) => {
      for (const pts of [f.hocico, ...f.mejillas]) add('hocico' + sufijo, pts);
      for (const pts of f.boca) add('rasgos' + sufijo, pts);
      for (const pts of f.pupilas) add('rasgos' + sufijo, sufijo || !direccion ? pts
        : pts.map(([u,v]) => [u + .44 * direccion,v - .22]));
    };
    mirar(cara, '');
    if (aurora) mirar(arriba, '-arriba');
    if (cumple && quien === 'grande') add('gorro', GORRO);
    for (const pts of [...cara.boca, ...cara.dormido]) add('dormido', pts);
    if (sombrero && !cumple && quien === 'grande') for (const pts of SOMBRERO) add('sombrero', pts);
    if (hola && quien === 'grande') { add('hola', ESTIRA[0]); add('hola', ESTIRA_MANOS[0]); }
    // (Campamento 33) Los brazos alzados de estirarse, en un solo trazo y escondidos: dentro del contorno de siempre (nada sale contra el cielo).
    // Palma abierta, dos brazos en alto o un abrazo hacia fuera.
    const alzar = quien === 'chico' ? [1, 1] : quien === 'grande' ? [.6, 1] : [.48, .48];
    const brazos = [...ESTIRA, ...ESTIRA_MANOS].map((pts, i) => T(pts.map(([u,v]) =>
      [u, -7.4 + (v+7.4)*alzar[i%2]]))).join('');
    const extra = `${asoma === quien ? ' oso-asoma' : ''}${quien !== 'grande' ? ` oso-hacia-${gx < x ? 'i' : 'd'}` : ''}`;
    cuerpos += `<g class="oso oso-${quien}${extra}">${TONOS.filter((t) => pl[t]).map((t) => `<path class="oso-${t}${t === 'bufanda' ? ' v-navidad' : ''}" d="${pl[t]}"/>`).join('')}<path class="oso-brazos" d="${brazos}"/></g>`;
  }
  return `<path class="oso-pie" d="${pie}"/>${cuerpos}`;
}

// ---------------------------------------------------------------------------------------------------------------- «Tú»
// (Campamento 31) «Tú» como oso que sube: un cuarto osito, blanco y sin la ropa de los tres (así no se confunde con el grande de la
// cumbre), con su mochila y sus correas naranjas (el naranja es lo tuyo) y su palito. Sentado como ellos: un peluche que alguien hace
// subir. Los pies en (0, 0): montana.js lo pone sobre el punto exacto del sendero, y esa altitud es el dato.
const MOCHILA = [...arco(-7.42, -10.45, 2.72, 2.45, 180, 300, 9), [-4.2, -12.2], [-3.8, -4.4], ...arco(-6.6, -4.6, 2.8, 2, 0, 160, 8), [-9.88, -6.2], [-10.09, -7.45], [-9.84, -9.65]];
const CORREAS = [-1, 1].map((l) => [[l * 4.55, -9.42], [l * 3.03, -8.9], [l * 1.68, -6.24], [l * 1.36, -2.63], [l * 2.95, -2.86], [l * 3.38, -5.83]]);
const HEBILLAS = [-1, 1].map((l) => [[l * 3.53, -6.47], [l * 1.65, -6.84], [l * 1.38, -6.1], [l * 3.29, -5.71]]);
const PALO = [[7.6, -15.6], [8.4, -15.6], [7.6, 0.4], [6.8, 0.4]];
const EMPUÑADURA = [
  [...arco(8.03, -15.41, 0.91, 0.79, 180, 360, 8), [8.55, -12.15], [7.06, -12.22]],
  canto(8.59, -13.45, 1.19, 2.06, -107, 116, 0.42, 10),
  [[6.24, -0.75], [8.19, -0.66], [8.16, -0.19], [6.21, -0.28]],
];
// Botas de agua en el sendero y de cuero con cordones en el mapa.
const BOTAS = [-1, 1].map((l) => [[1.13, -1.31], [1.33, -2.73], [4.89, -2.83], [5.18, -1.96], [5.83, -1.51], [6.09, -0.45], [5.97, 0.52], [5.41, 1.04], [2.03, 1.06], [1.14, 0.41]].map(([x, y]) => [x * l, y]));
const SUELAS = [-1, 1].map((l) => [[1.06, 0.22], [3.85, 0.34], [6.07, 0.02], [5.92, 1.06], [5.04, 1.36], [2.29, 1.45], [1.26, 1.02]].map(([x, y]) => [x * l, y]));
const LAZOS = [-1, 1].map((l) => [[2.08, -2.76], [3.95, -2.29], [2.76, -1.86], [4.47, -1.4], [4.48, -1.01], [1.91, -1.78], [2.94, -2.29], [1.99, -2.45]].map(([x,y]) => [x * l,y]));
/** (Campamento 26) Las piezas de siempre, para dibujar a los mismos osos en otras poses en la interfaz (`arte-osos-poses.js`). */
export const PARTES = { arco, elipse, canto, CAB, PIEZAS, CARA, familia, detalles, manos, interior, ROPA, GALA, BUFANDA, GORRO, PIE, MOCHILA, CORREAS, PALO, EMPUÑADURA, HEBILLAS, BOTAS, SUELAS, LAZOS };

/** Un bracito (una cápsula de `a` a `b`, radio `r`), para los brazos alzados de la celebración. */
const capsula = ([ax, ay], [bx, by], r, n = 6) => { const ang = Math.atan2(by - ay, bx - ax) / RAD; return [...arco(bx, by, r, r, ang - 90, ang + 90, n), ...arco(ax, ay, r, r, ang + 90, ang + 270, n)]; };
const ANTEBRAZO = capsula([4.74, -5.89], [7.31, -5.2], 1.52);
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
const CARPA = [[-10.74, 0.2], [-7.27, -6.48], [-4.24, -13.83], [-3.36, -14.36], [2.6, -12.8], [4.01, -7.38], [6.53, -1.09], [1.55, 0.27]];
const CARPA_PUERTA = [[-8.87, 0.2], [-6.08, -5.46], [-4.05, -11.93], [-2.05, -5.48], [0.57, 0.22]];
const CARPA_LUZ = [[-7.25, 0.2], [-5.11, -4.27], [-4.03, -9.6], [-3.1, -4.27], [-1.06, 0.2]];
const CARPA_COSTURA = [[-3.86, -14.1], [-3.08, -13.6], [0.03, -6.72], [3.2, -0.34], [2.24, -0.09], [-0.99, -6.92]];
const VENTANA = [[1.71, -8.16], [3.34, -8.46], [4.26, -5.46], [2.84, -4.99]];
// Los doce banderines caben en dos guías, de la cumbrera al bastón.
const BANDERINES = Array.from({ length: 12 }, (_, i) => {
  const u = i % 6, x = -3.13 + 1.8 * u;
  const y = -14.07 - u * 0.25 + 1.44 * Math.sin((u + 0.5) * Math.PI / 6) + (i < 6 ? 0 : 2.65);
  return [[x, y], [x + 1.64, y - 0.19], [x + 0.91, y + 1.75]];
});
// (272) Las cuatro noches se dibujan en los mismos tres planos de
// la carpa. El libro y los ojos se calan en sentido contrario al fondo.
const FUERA = [
  elipse(2.66, -2.13, 2.46, 2.19, 12),
  elipse(2.77, -5.18, 2.94, 2.39, 16),
  elipse(0.64, -6.88, 0.92, 0.9),
  elipse(4.73, -6.85, 1, 0.9),
];
const OJOS_LUNA = [elipse(1.65, -5.83, 0.36, 0.47), elipse(4.19, -5.83, 0.36, 0.47), elipse(3.22, -5.19, 0.78, 0.49)];
const LIBRO = [[-6.04, -3.29], [-4.07, -2.56], [-1.95, -3.29], [-1.71, -1.52], [-3.78, -0.77], [-4.07, -1.97], [-4.36, -0.77], [-6.33, -1.52]];
const OJOS_LIBRO = [-4.86, -3.32].map((x) => elipse(x, -4.32, 0.28, 0.4));
const ROPA_MOJADA = [[7.84, -12.46], [9.6, -11.35], [9.85, -7.49], [8.97, -7.46], [9.59, -4.79], [5.59, -4.79], [6.38, -7.62], [5.13, -7.5], [5.56, -11.19]];
const MEDIAS = [2.14, 5.12].map((x) => [[x, -10.67], [x + 1.94, -10.85], [x + 1.84, -7.09], [x + 1.45, -6.51], [x - 0.57, -6.51], [x - 0.92, -7.84], [x, -8.19]]);
const TENDIDO = [[0.38,-12.47], [3.18,-11.02], [7.9,-11.41], [7.92,-10.91], [3.11,-10.38], [0.38,-11.92]];
const LECTURA = [[-6.16, -3.3], [-5.64, -4.84], ...arco(-5.54,-5.76,0.68,0.68,140,342,9), [-4.06,-6.08], ...arco(-2.65,-5.76,0.68,0.68,192,397,9), [-2.44,-4.72], [-1.85,-3.44], [-0.74,0.06], [-7.36,0.06]].reverse();
const LUZ_LECTURA = [[-8.23, 0.09], [-4.07, -11.23], [0, 0.09]];
const ADORNOS = [...FUERA, ...OJOS_LUNA, LIBRO, ...OJOS_LIBRO, ROPA_MOJADA, ...MEDIAS, TENDIDO, LECTURA, LUZ_LECTURA];

export function planosCarpa(k, ban, noche) {
  const tela = [CARPA], puerta = [CARPA_PUERTA], luz = [CARPA_LUZ, CARPA_COSTURA, VENTANA];
  if (noche === 'leyendo') {
    luz[0] = LUZ_LECTURA;
    luz.push(LECTURA, LIBRO, ...OJOS_LIBRO);
  } else if (noche === 'luna') {
    luz.pop();
    luz.push(...FUERA, ...OJOS_LUNA.map((p) => [...p].reverse()));
  } else if (noche === 'lluvia') {
    puerta[0] = [[-4.19,-11.93], [-3.72,-11.93], [-3.53,0.19], [-4.38,0.19]];
    luz[0] = ROPA_MOJADA;
  } else if (noche === 'calcetines') {
    luz.pop();
    puerta.push(TENDIDO);
    luz.push(...MEDIAS);
  }
  if (ban) {
    // Cada hilera tiene su propio cordel. La punta de cada banderín
    // sobresale por debajo aunque no se haya completado la hilera.
    for (const y of [0, ...(ban > 6 ? [2.65] : [])]) {
      puerta.push([[-3.42,-14.4+y], [1.92,-13.28+y], [8.15,-15.59+y], [8.14,-15.24+y], [1.91,-12.89+y], [-3.42,-14.08+y]]);
    }
    luz.push(...BANDERINES.slice(0, ban));
  }
  const trazo = (piezas) => piezas.map((pts) => d(pts.map(([x, y]) => [x * k, y * k]))).join('');
  return `<path class="tu-carpa-tela" d="${trazo(tela)}"/><path class="tu-carpa-puerta" d="${trazo(puerta)}"/><path class="tu-carpa-luz" d="${trazo(luz)}"/>`;
}
// (193) De espaldas: la mochila al frente, en medio de la espalda (la cara, las manitas y las correas se esconden).
const MOCHILA_ESPALDA = [...arco(0, -9.2, 3.9, 1.7, 180, 360, 6), ...arco(0, -4.4, 4.4, 2.4, 0, 180, 6)];
// (192) El capote amarillo de la lluviosa: la capucha alrededor de la cara y la capa del cuello abajo (la mochila sigue asomando).
const CAPOTE = [
  canto(CAB.x, CAB.y, CAB.rx + 1.21, CAB.ry + 0.33, 141, 399, 1.45, 23),
  [...BARBILLA, [6.87, -4.3], [7.45, -1.93], [4.62, -1.06], [1.54, -0.77], [0, -3.91], [-0.96, -0.56], [-5.82, -1.09], [-7.78, -1.76], [-6.62, -4.65]],
];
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
export const PIEZAS_TU48 = [CARPA, CARPA_PUERTA, CARPA_LUZ, MOCHILA_ESPALDA, CARPA_COSTURA, VENTANA, ...ADORNOS, ...BOTAS, ...SUELAS, ...LAZOS, ...BANDERINES, ...EMPUÑADURA, ...HEBILLAS, ...CAPOTE, ...CUERDA, ...PIOLET, ...FLOR, ...TECOMATE, TECOMATE_TAPON, ...PARCHES.map(([x, y]) => elipse(x, y, 0.62, 0.62, 6))];

// 253 · Siete cortes en la caja del guía. Cada tocado tiene silueta
// propia a 24 px. Al ampliar aparecen las costuras y el emblema de latón.
// Los colores de la ropa usan la correa y un único trazo más, el ribete.
const COSTADOS = prenda(-2.29);
const TIRANTES = [-1,1].map(l=>[[4.55,-7.93],[3.14,-7.14],[1.51,-5.85],[1.24,-2.35],[2.44,-2.51],[2.74,-5.38]].map(([x,y])=>[l*x,y]));
const PETO = [[-2.39,-5.34],[2.41,-5.34],[2.81,-2.23],[0,-1.88],[-2.78,-2.24]];
const CRUCE = [[-4.91,-7.46],[-2.19,-6.65],[0,-6.22],[3.51,-7.15],[5.05,-7.42],[3.18,-5.7],[.23,-4.03],[-1.99,-5]];
const CIERRE = [[-.26,-6.36],[.26,-6.36],[.26,-2],[-.26,-2]];
const CORTE = {
  // Sombrero de fieltro, cinta de cuero y un botón de brújula.
  senda:{
    copa:[[-4.45,-15.53],[-3.55,-17.63],[-2.65,-18.1],[-.34,-17.74],[2.51,-18.14],[3.43,-17.8],[4.49,-15.46],[6.32,-14.76],[4.63,-14.32],[.88,-14.68],[-4.12,-14.4],[-6.08,-14.89]],
    cinta:[[[-4.21,-16.29],[-.9,-16.63],[3.99,-16.45],[4.38,-15.52],[-.68,-15.71],[-4.52,-15.34]]],
    insignia:[elipse(1.55,-16.05,.61,.61,10)],
    vivo:[...TIRANTES,CIERRE],
  },
  // Gorro marinero con faro, cuello de impermeable y doble botonadura.
  faro:{
    copa:[[-5.06,-14.39],[-4.51,-16.4],[-2.61,-17.59],[.14,-18.17],[2.97,-17.46],[4.43,-16.28],[5.27,-14.47],[.03,-14.95]],
    cinta:[[[-5.33,-15.43],[-.12,-16.05],[5.34,-15.41],[5.51,-14.05],[.31,-14.66],[-5.52,-14.01]]],
    insignia:[[[-.68,-14.79],[-.32,-16.57],[.34,-16.57],[.78,-14.79]],[[-.69,-16.79],[0,-17.38],[.71,-16.79]]],
    vivo:[CRUCE,[[-5.48,-3.09],[0,-2.87],[5.46,-3.1],[5.43,-2.31],[0,-1.99],[-5.42,-2.54]]],
  },
  // Pañuelo anudado junto a la oreja y delantal del molino.
  molino:{
    copa:[[-5.69,-14.28],[-4.95,-16.11],[-2.71,-17.4],[.33,-18.16],[2.68,-17.69],[4.82,-16.2],[5.77,-13.77],[1.94,-15.1],[-1.52,-15.31]],
    cinta:[[[-5.48,-15.71],[-.51,-16.13],[5.46,-15.01],[5.71,-13.88],[-.36,-15.25],[-5.71,-14.45]],
      [[-4.2,-15],[-7.73,-17.58],[-7.56,-15.52],[-5.03,-14.39],[-7.9,-14.21],[-6.92,-12.64]]],
    insignia:[-2.4,-.34,1.69,3.66].map(x=>elipse(x,-16.98+x*x*.083,.32,.32,7)),
    vivo:[...TIRANTES,PETO],
  },
  // Gorra de estación, visera inclinada y pañuelo anudado.
  tren:{
    copa:[[-4.31,-14.81],[-5.36,-16.72],[-3.07,-17.97],[2.48,-18.18],[5.24,-16.99],[4.6,-15.78],[3.24,-14.71],[-.58,-14.95]],
    cinta:[[[-4.16,-15.61],[3.91,-16.32],[6.05,-14.95],[5.49,-14.31],[1.47,-14.87],[-4.25,-14.42]]],
    insignia:[[[-1.23,-16.74],[.03,-17.68],[1.37,-16.89],[.34,-15.96]]],
    vivo:[CRUCE,[[.1,-4.79],[1.76,-5.4],[2.87,-3.11],[1.72,-3.47],[1.13,-2.64]]],
  },
  // Ala de paja y una flor del jardín prendida en un costado.
  cristal:{
    copa:[[-6.94,-14.2],[-4.02,-15.42],[-3.51,-16.94],[-1.97,-17.91],[.63,-18.15],[3.19,-17.62],[4.41,-15.57],[6.82,-14.09],[4.91,-13.85],[.18,-14.55],[-5.17,-13.95]],
    cinta:[[[-4.02,-16.14],[-.16,-16.53],[3.58,-16.69],[4.39,-15.41],[-.34,-15.19],[-4.31,-14.99]],
      ...Array.from({length:5},(_,i)=>elipse(3.4+.92*Math.cos(i*72*RAD),-16+.93*Math.sin(i*72*RAD),.76,.76,9))],
    insignia:[elipse(3.4,-16,.65,.65,9)],
    vivo:[...TIRANTES,PETO],
  },
  // Boina ladeada, pluma y solapa de observación.
  nido:{
    copa:[[-5.4,-14.41],[-6.04,-16.17],[-4.21,-17.67],[-1.26,-18.16],[2.21,-17.83],[4.84,-16.32],[4.21,-15.67],[.31,-15.21]],
    cinta:[[[-5.22,-14.98],[-.66,-15.95],[4.71,-16.43],[4.42,-15.41],[-1.16,-14.81],[-4.84,-13.8]],
      [[2.02,-15.11],[2.75,-17.46],[4.54,-18.17],[4.06,-17.19],[5.12,-17.76],[4.64,-16.37]]],
    insignia:[[[2,-15.22],[4.4,-17.53],[2.82,-15.3]]],
    vivo:[[[4.51,-7.41],[2.77,-7.01],[-3.54,-2.25],[-1.76,-2.09]]],
  },
  // Gafas de nieve sobre la frente y parka con canesú en V.
  cabina:{
    copa:[[-5.32,-15.34],[-3.86,-16.63],[-1.72,-17.66],[.43,-18.16],[3.01,-17.54],[4.95,-16.1],[5.73,-14.23],[.08,-14.81],[-5.8,-14.07]],
    cinta:[[[-5.94,-16.6],[-3.33,-17.38],[3.76,-17.28],[5.96,-16.2],[5.19,-14.86],[3.94,-13.97],[1.44,-14.11],[0,-15],[-1.58,-14.1],[-4.77,-14.19]]],
    insignia:[-3.92,.85].map(x=>[[x,-14.86],[x+.92,-16.74],[x+2.12,-16.68],[x+1.19,-14.82]]),
    vivo:[CRUCE,CIERRE],
  },
};
const BOTONES = [-1,1].map(x=>elipse(.96*x,-3.75,.32,.32,7));
// Unir polígonos en el mismo sentido evita huecos cuando se
// superponen dos piezas de la misma tinta, por ejemplo pétalo y cinta.
function coser(add, traje, cumple) {
  const prenda = CORTE[traje];
  const pieza = (tono, puntos) => {
    let area = 0;
    for (const [i,[x,y]] of puntos.entries()) {
      const [u,v] = puntos[(i+1)%puntos.length];
      area+=x*v-u*y;
    }
    add(tono,area<0?[...puntos].reverse():puntos);
  };
  pieza('correa',COSTADOS);
  for(const p of prenda.vivo) pieza('ribete',p);
  for(const p of BOTONES) pieza('hocico',p);
  if(cumple) return;
  pieza('correa',prenda.copa);
  for(const p of prenda.cinta) pieza('ribete',p);
  for(const p of prenda.insignia) pieza('hocico',p);
}

// Las piezas compartidas con el vestuario se pueden actualizar sin
// volver a construir el guía, sus poses ni el resto de la montaña.
const trazar=(pts,k)=>d(pts.map(([x,y])=>[x*k,y*k]));
export function patronDeTraje(k,traje,cumple,tecomate) {
  const pl={};
  const add=(tono,puntos)=>{pl[tono]=(pl[tono]||'')+trazar(puntos,k)};
  if (Object.hasOwn(CORTE,traje)) coser(add,traje,cumple);
  else for (const pts of [...CORREAS,...HEBILLAS]) add('correa',pts);
  const agarre = tecomate ? manos[1] : elipse(7.56, -5.27, 1.61, 1.52, 15);
  for (const pts of [CARA.hocico, ...CARA.mejillas, manos[0], agarre, ...interior, ...detalles]) add('hocico',pts);
  return pl;
}

/**
 * El oso de «Tú» (decorativo; la descripción de la montaña dice dónde vas). `k`: unidades → px. Un trazo por tono; los brazos alzados
 * de la celebración van dibujados y escondidos (`tu-festeja`: los enseña la clase `festeja` de #m-yo); la bufanda de Navidad
 * (`v-navidad`) y, con `cumple`, el gorrito, como los de la cumbre. `bajo`: lo que va entre su sombra y el osito (la pisada de «Tú»).
 * (Campamento 48) Con `poses`, también la carpa (`tu-carpa`, fuera del osito), la mochila de espaldas y el capote (`tu-lluvia`),
 * escondidos; `equipo` (0, 1: la cuerda, 2: y el piolet), `parches` (cuántos), `flor` y `tecomate`, solo si tocan. El eco no los lleva.
 * (269) Los banderines comparten el trazo de la luz y se cuentan también en `data-banderines`.
 */
export function osoTu({ k = 1, cumple = false, bajo = '', poses = false, equipo = 0, parches = 0, flor = false, tecomate = false, banderines = 0, noche = '', traje = '' } = {}) {
  const vestido = Object.hasOwn(CORTE,traje);
  const T = (pts) => trazar(pts,k);
  const pl = patronDeTraje(k,traje,cumple,tecomate);
  const add = (tono, pts) => { pl[tono] = (pl[tono] || '') + T(pts); };
  if (equipo >= 2) for (const pts of PIOLET) add('piolet', pts);
  add('mochila', MOCHILA);
  if (equipo >= 1) for (const pts of CUERDA) add('cuerda', pts); // el aro de fuera y, al revés, el hueco
  for (const [x, y] of PARCHES.slice(0, Math.max(0, Math.min(MAX_PARCHES, parches)))) add('parches', elipse(x, y, 0.62, 0.62, 6));
  if (flor) for (const pts of FLOR) add('flor', pts);
  for (const [tono, pts] of PIEZAS) add(tono, pts);
  if (poses) add('mochila-espalda', MOCHILA_ESPALDA);
  if (poses) for (const pts of [...CAPOTE, ...BOTAS]) add('capote', pts);
  for (const pts of BUFANDA) add('bufanda', pts);
  if (!tecomate) add('luz', ANTEBRAZO);
  for (const pts of [...CARA.boca, ...CARA.pupilas]) add('rasgos', pts);
  if (tecomate) { for (const pts of TECOMATE) add('tecomate', pts); add('tecomate-tapon', TECOMATE_TAPON); }
  if (cumple) add('gorro', GORRO);
  for (const pts of [PALO, ...EMPUÑADURA]) add('palo', pts);
  const orden = ['piolet', 'mochila', 'cuerda', 'parches', 'flor', 'sombra', 'luz', 'medio', 'mochila-espalda', 'correa', 'ribete', 'capote', 'bufanda', 'palo', 'hocico', 'rasgos', 'tecomate', 'tecomate-tapon', 'gorro'];
  const clase = (t) => `oso-${t}${t === 'bufanda' ? ' v-navidad' : t === 'capote' ? ' tu-lluvia' : ''}`;
  const festeja = `<g class="tu-festeja">${['luz', 'medio'].map((t) => `<path class="oso-${t}" d="${T(BRAZOS_ARRIBA[t])}"/>`).join('')}<path class="oso-hocico" d="${BRAZOS_ARRIBA.hocico.map(T).join('')}"/></g>`;
  const ban = Math.max(0, Math.min(12, Math.floor(Number(banderines) || 0)));
  const carpa = poses ? `<g class="tu-carpa"${ban ? ` data-banderines="${ban}"` : ''} data-escala="${k}">${planosCarpa(k, ban, noche)}</g>` : '';
  return `<path class="oso-pie" d="${T(PIE)}"/>${bajo}${carpa}<g class="oso oso-tu"${vestido?` data-traje="${traje}"`:''}>${orden.filter((t) => pl[t]).map((t) => `<path class="${clase(t)}" d="${pl[t]}"/>`).join('')}${festeja}</g>`;
}

// ---------------------------------------------------------------------------------------------------------------- el sitio
// La escala y la posición cambian al rotar o mover el saldo. La forma
// local se conserva, incluido el borde que se contrasta con la nieve.
function medirOso(quien, gorro = false) {
  const puntos = [...familia[quien].cumbre.flatMap(([, p]) => p), ...PIE];
  if (gorro) puntos.push(...GORRO);
  const xs = puntos.map(([x]) => x), ys = puntos.map(([, y]) => y);
  return {
    borde: contorno(puntos),
    limites: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
  };
}
const medidas = Object.fromEntries(OSOS.map((quien) => [quien, medirOso(quien)]));
const conGorro = { ...medidas, grande: medirOso('grande', true) };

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
  const formas = opc.cumple ? conGorro : medidas;
  const cs = lista.map(({ x, y, s, quien }) => {
    const e = k * s * K_OSO, [u0, v0, u1, v1] = formas[quien].limites;
    return [x + u0 * e, y + v0 * e - SALTO, x + u1 * e, y + v1 * e];
  });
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

// Cada arista solo se cruza una vez por fila. Sirve tanto para los
// asientos de la cumbre (1 px) como para el cielo sobre el valle (3 px).
export function interiorPorFilas(pts, y0, alto, paso = 1) {
  const filas = Array.from({ length: alto }, () => []);
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    const a = Math.max(0, Math.ceil((Math.min(yi, yj) - y0) / paso));
    const b = Math.min(alto - 1, Math.floor((Math.max(yi, yj) - y0) / paso));
    for (let r = a; r <= b; r++) {
      const py = y0 + r * paso;
      if ((yi > py) !== (yj > py)) filas[r].push(((xj - xi) * (py - yi)) / (yj - yi) + xi);
    }
  }
  return (x, fila) => {
    let dentro = false;
    for (const corte of filas[fila]) if (x < corte) dentro = !dentro;
    return dentro;
  };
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
    const dentro = interiorPorFilas(pts, y0, alto);
    const g = new Int8Array(ancho * alto).fill(-1);
    return (x, y) => {
      const i = Math.round(x) - x0, j = Math.round(y) - y0;
      if (i < 0 || j < 0 || i >= ancho || j >= alto) return false;
      const n = j * ancho + i;
      if (g[n] < 0) g[n] = dentro(x0 + i, j) ? 1 : 0;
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
  const formas = cumple ? conGorro : medidas;
  /** ¿Cabe un oso (su pie en x, y) en la zona `z`? Primero lo barato (bordes, cajas, pies), después el sendero y el cielo. */
  const cabe = (x, y, s, quien, z) => {
    const e = k * s * K_OSO, [u0, v0, u1, v1] = formas[quien].limites;
    const b0 = x + u0 * e, b1 = y + v0 * e - SALTO, b2 = x + u1 * e, b3 = y + v1 * e;
    if (b0 < 4 || b2 > W - 4 || b1 < 2 || b3 > H - 4) return false;
    for (const c of cajas) if (b0 < c[2] && b2 > c[0] && b1 < c[3] && b3 > c[1]) return false;
    for (const [u, v] of APOYO) if (!pies[z](x + u * e, y + v * e)) return false;
    for (const [px, py] of senda) { const dx = Math.max(b0 - px, 0, px - b2), dy = Math.max(b1 + SALTO - py, 0, py - b3); if (dx * dx + dy * dy < 144) return false; }
    for (const [vx, vy] of formas[quien].borde) if (!enMonte(x + vx * e, y + vy * e - SALTO - 2)) return false;
    return true;
  };
  // Candidatos cada 2 px, del más cercano al más lejano de un punto de la nieve al sol, abajo a la derecha de la meta. El grande está en
  // el candidato en todas las disposiciones: se prueba una vez por candidato y zona (y se recuerda), y solo después los demás.
  const cx = sx + 34 * ec, cy = sy + 22 * ec, cand = [];
  // 224 · El grande siempre está en (x,y). Los dos lados del asiento
  // deben tocar la cara al sol en las tres zonas. Descartarlos aquí
  // evita crear y ordenar candidatos imposibles, sin cambiar los empates.
  const eGrande = k * K_OSO;
  const [[u0, v0], [u1, v1]] = APOYO;
  for (let y = y0 + 20; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) {
    if (!enCara(x + u0 * eGrande, y + v0 * eGrande) || !enCara(x + u1 * eGrande, y + v1 * eGrande)) continue;
    cand.push([x, y, (x - cx) ** 2 + (y - cy) ** 2]);
  }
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
