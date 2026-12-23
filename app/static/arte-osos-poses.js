// Los osos en plano que viven dentro de otro dibujo: el campamento del lago, el paseo de la familia, el padre con el pequeño a hombros, el
// guía de cada altura y los planos del saludo de la postal. Los sueltos de la interfaz son retratos en 3D (`ositos.js`, campamento 452).
// Funciones puras que devuelven SVG como texto: sin DOM y sin estilos en línea. Las piezas son las de `arte-osos.js` (`PARTES`), así que si
// cambia la cara en la cumbre cambia en todas partes; los colores van por variables (`--oso-*`).
import { PARTES } from './arte-osos.js';

const { arco, elipse, canto, familia, detalles, manos, ROPA, GALA, BUFANDA, GORRO, MOCHILA, CORREAS, BOTAS, SUELAS, LAZOS } = PARTES;
const f1 = (n) => n.toFixed(1);
const RAD = Math.PI / 180;
const ESCALA = { grande: 1, chico: 0.7, mameluco: 0.84 };
const CUELLO = [0, -8.4];
const girar = (pts, ang, [cx, cy] = CUELLO) => { const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
const mover = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
/** Suma planos a un tono de `pl` (crea su lista si no la tiene). */
const sumar = (pl, tono, ...pts) => {
  if (!pl[tono]) pl[tono] = [];
  pl[tono].push(...pts);
};
/** Una cápsula (un bracito) de `a` a `b` con radio `r`. */
const capsula = ([ax, ay], [bx, by], r, n = 7) => {
  const ang = Math.atan2(by - ay, bx - ax) / RAD;
  return [...arco(bx, by, r, r, ang - 90, ang + 90, n), ...arco(ax, ay, r, r, ang + 90, ang + 270, n)];
};
/** El canto en tono medio de un bracito iluminado: una media luna por su lado de fuera (el de la luz), como el de la cabeza. */
const cantoBrazo = ([ax, ay], [bx, by], r, lado = 1) => {
  const ang = Math.atan2(by - ay, bx - ax) / RAD, nx = -Math.sin(ang * RAD) * lado, ny = Math.cos(ang * RAD) * lado, h = r * 0.55;
  return [[ax + nx * r, ay + ny * r], [bx + nx * r, by + ny * r], ...arco(bx, by, r, r, ang + 90 * lado, ang, 3).slice(1), [bx + nx * (r - h), by + ny * (r - h)], [ax + nx * (r - h), ay + ny * (r - h)]];
};
const ojosCerrados = (cara, feliz = false) => feliz
  ? cara.centros.map(([x, y]) => canto(x, y + 0.8, 1.05, 0.9, 200, 340, 0.36, 9))
  : cara.dormido;
/** Una zeta llena (de dormir), con su esquina abajo a la izquierda en (x, y) y alto `h`. */
const zeta = (x, y, h) => { const w = h * 0.9, t = h * 0.22; return [[x, y - h], [x + w, y - h], [x + w, y - h + t], [x + t * 1.4, y - t], [x + w, y - t], [x + w, y], [x, y], [x, y - t], [x + w - t * 1.4, y - h + t], [x, y - h + t]]; };
/** Una chispa de cuatro puntas en (x, y). */
const chispa = (x, y, r) => [[x, y - r], [x + r * 0.26, y - r * 0.26], [x + r, y], [x + r * 0.26, y + r * 0.26], [x, y + r], [x - r * 0.26, y + r * 0.26], [x - r, y], [x - r * 0.26, y - r * 0.26]];

/**
 * Un oso (sus planos por tono) en una pose. `cabeza`: grados que inclina la cabeza; `ojos`: 'abiertos' | 'abajo' | 'dormido' | 'feliz';
 * `brazos`: [{ de, a, lado: 'luz'|'sombra', aparte }] (sin manitas en la panza si hay brazos). Un brazo `aparte` no se suma a los planos
 * del cuerpo: va en `pl.aparte` (el brazo que saluda, que se mueve solo). `sueno`: de madrugada cierra los ojos y le salen sus zetas
 * (el que está despierto); `cumple`: el gorrito del grande en vez del gorro de Navidad. Devuelve { tono: [puntos…] }.
 */
function oso(quien, { cabeza = 0, ojos = 'abiertos', brazos = [], manitas = true, sueno = true, cumple = false, botas = false, orejas = false, corre = false, mirada = 0 } = {}) {
  const pl = { aparte: {} };
  const add = (tono, pts, a = pl) => sumar(a, tono, pts);
  const cab = (pts) => (cabeza ? girar(pts, cabeza) : pts);
  // Orejas, mejillas y almohadillas cambian con la postura. Las orejas
  // acompañan el giro de cabeza y los pies se quedan en el suelo.
  const { piezas, cara, interior } = familia[quien];
  // En los primeros planos, el cuarto dato de la pieza identifica la oreja.
  // Su forro y su contorno giran juntos, desde la base junto a la sien.
  if (orejas) pl.orejas = [{}, {}];
  if (corre) pl.pies = [{}, {}];
  const plano = (lado) => orejas && lado ? pl.orejas[lado < 0 ? 0 : 1] : pl;
  interior.forEach((pts, i) => add('hocico', cab(pts), plano(i ? 1 : -1)));
  for (const pts of cara.mejillas) add('hocico', cab(pts));
  if (botas) {
    for (const pts of BOTAS) add('palo', pts);
    for (const pts of SUELAS) add('rasgos', pts);
    for (const pts of LAZOS) add('hocico', pts);
  } else for (const pts of detalles) add('hocico', pts, corre ? pl.pies[pts[0][0] < 0 ? 0 : 1] : pl);
  for (const [tono, pts, gira, lado, pata] of piezas) {
    const pieza = corre && pata ? pl.pies[pata < 0 ? 0 : 1] : plano(lado);
    add(tono, gira ? cab(pts) : pts, pieza);
  }
  for (const [tono, pts] of ROPA[quien] || []) add(tono, pts);
  // En la lámina, los rombos se calan en el propio peto. El cuello y
  // el pañuelo de los otros dos se enseñan con el calendario.
  if (quien === 'mameluco') {
    for (const rombo of GALA.mameluco.slice(1, 4)) add('celeste', rombo.slice().reverse());
  } else for (const pts of GALA[quien]) add('gala', pts);
  if (quien !== 'grande') for (const pts of BUFANDA) add('bufanda', pts); // el grande no: ya lleva su cinta
  // Brazos: el iluminado en luz con su canto; el de la sombra, en el tono medio (en el de sombra se fundía con la media luna de la cabeza
  // y parecía un ala). La manita al final, del crema del hocico.
  // (Pulido integral) Bracitos de peluche, gorditos (r 1.75; antes 1.35 se leían como palitos).
  for (const { de, a, lado = 'luz', r = 1.75, aparte = false } of brazos) {
    const dest = aparte ? pl.aparte : pl;
    add(lado === 'luz' ? 'luz' : 'medio', capsula(de, a, r), dest);
    if (lado === 'luz') add('medio', cantoBrazo(de, a, r, a[0] < de[0] ? -1 : 1), dest);
    if (a[1] < -10) {
      add('hocico', elipse(a[0], a[1] + 0.33, r * 0.54, r * 0.44, 12), dest);
      for (const i of [-1, 0, 1]) add('hocico', elipse(a[0] + i * r * 0.52, a[1] - r * (i ? 0.35 : 0.57), r * 0.2, r * 0.23, 8), dest);
    } else add('hocico', elipse(a[0], a[1], r * 1.08, r, 12), dest);
  }
  add('hocico', cab(cara.hocico));
  if (manitas && !brazos.length) for (const m of manos) add('hocico', m);
  for (const curva of cara.boca) add('rasgos', cab(curva));
  if (ojos === 'abiertos' || ojos === 'abajo') for (const o of cara.pupilas) add('ojos', cab(mover(o, mirada, ojos === 'abajo' ? 0.7 : 0)));
  else for (const o of ojosCerrados(cara, ojos === 'feliz')) add('ojos-cerrados', cab(o));
  if (quien === 'grande' && ojos === 'abiertos') {
    const cejas = [canto(-3.08, -14.62, 1.14, 0.73, 195, 302, 0.35, 7), canto(3.93, -14.74, 1, 0.64, 232, 338, 0.31, 7)];
    for (const c of cejas) add('ojos', cab(c));
  }
  // De madrugada, los que están despiertos cierran los ojos (el CSS cambia unos por otros) y les salen dos zetas.
  if (sueno && (ojos === 'abiertos' || ojos === 'abajo')) { for (const o of ojosCerrados(cara)) add('ojos-zz', cab(o)); add('zz', zeta(7.2, -17.2, 2.2)); add('zz', zeta(9.9, -20.8, 2.8)); }
  if (cumple && quien === 'grande') {
    add('gorro', cab(GORRO));
    for (const [x,y] of [[-1.14,-17.56],[0.12,-18.62],[1.45,-17.81],[0.86,-19.86]]) add('gorro', cab(elipse(x,y,0.36,0.35)));
  }
  else if (quien === 'grande') {
    // El gorro de Navidad del grande (el chico y el del mameluco llevan su bufanda): rojo, con su borde y su pompón blancos.
    add('gorro-nav', cab([[-5.38,-15.71],[-4.52,-17.98],[-3.36,-19.06],[-1.8,-19.78],[0.7,-20.2],[3.14,-19.97],[5.24,-19.3],[6.99,-18.15],[7.68,-16.48],[7.45,-15.57],[5.53,-16.08],[4.97,-17.02],[4.29,-16.8],[4.57,-15.65],[0,-16.25]]));
    add('pompon', cab([[-5.7,-16.14],[-5.12,-16.8],[-3.7,-17.13],[-3.26,-17.51],[-1.93,-17.45],[-0.54,-17.89],[0.8,-17.74],[2.2,-17.81],[3.41,-17.38],[4.65,-17.23],[5.09,-16.58],[4.73,-15.64],[3.36,-15.72],[2.71,-16.06],[1.66,-15.88],[0.2,-16.23],[-1.57,-16.02],[-2.54,-16.07],[-4.41,-15.42],[-5.21,-15.46]]));
    add('pompon', cab(elipse(7.68, -15.52, 1.51, 1.34, 15)));
    add('pompon', cab(canto(1.13, -16.69, 3.48, 2.4, 194, 255, 0.32)));
  }
  return pl;
}

const TONOS = ['halo', 'mochila', 'sombra', 'luz', 'medio', 'marino', 'celeste', 'parche', 'cinta', 'bufanda', 'gala', 'tapa', 'papel', 'pliegue', 'palo', 'farol', 'llama', 'vidrio', 'lacre', 'cobija', 'cobija-b', 'hocico', 'rasgos', 'ojos', 'ojos-cerrados', 'ojos-zz', 'gorro', 'gorro-nav', 'pompon', 'chispa', 'signo', 'zz'];
/** Los tonos que solo se ven en su momento (el CSS los enseña; ver arriba). Los ojos abiertos se esconden de madrugada. */
const CLASE_TONO = { bufanda: ' v-navidad', 'gorro-nav': ' v-navidad', pompon: ' v-navidad', 'ojos-zz': ' v-sueno', zz: ' v-sueno', ojos: ' se-duerme' };
const d = (lista) => lista.map((pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`).join('');

/** Coloca un oso (sus planos) en (x, y) con escala `s` y lo vuelve un grupo; lo `aparte` va al final, en su propio grupo. */
function grupo(quien, pl, x = 0, y = 0, s = ESCALA[quien], tintas = null) {
  const T = (lista) => lista.map((pts) => pts.map(([px, py]) => [x + px * s, y + py * s]));
  const todos = [];
  const trazos = (planos) => TONOS.filter((t) => planos[t]).map((t) => {
    const pts = T(planos[t]);
    todos.push(...pts.flat());
    // La lámina independiente lleva sus propios colores, sin hojas de estilo.
    if (tintas) return tintas[t] ? `<path fill="${tintas[t]}" d="${d(pts)}"/>` : '';
    // Solo ocultar los ojos despiertos cuando hay una segunda expresión.
    const extra = t === 'ojos' && !planos['ojos-zz'] ? '' : (CLASE_TONO[t] ?? '');
    return `<path class="oso-${t}${extra}" d="${d(pts)}"/>`;
  }).join('');
  const orejas = (pl.orejas ?? []).map((o, i) => `<g class="oso-oreja oso-oreja-${i ? 'd' : 'i'}">${trazos(o)}</g>`).join('');
  const aparte = pl.aparte ? trazos(pl.aparte) : '';
  const pies = (pl.pies ?? []).map((pie, i) => `<g class="tr-pie-${i ? 'd' : 'i'}">${trazos(pie)}</g>`).join('');
  return { svg: `<g class="oso oso-${quien}">${orejas}${trazos(pl)}${pies}${aparte ? `<g class="oso-saluda">${aparte}</g>` : ''}</g>`, pts: todos };
}

/** La sombra de contacto del suelo (de la tarjeta), bajo los osos. */
const suelo = (x0, x1, y) => `<path class="oso-suelo" d="${d([arco((x0 + x1) / 2, y + 0.4, (x1 - x0) / 2, 1.5, 0, 350, 18)])}"/>`;

/** Arma el <svg>: viewBox ajustado a lo dibujado (con margen), `tam` = alto en px; clase de la pose. */
function svgDe(nombre, partes, tam) {
  let cuerpo = '';
  const pts = [];
  for (const p of partes) { cuerpo += p.svg; pts.push(...p.pts); }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = Math.min(...ys), y1 = Math.max(...ys, 0.6);
  const m = 1.2, vb = [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m + 1.4];
  const w = Math.round((tam * vb[2]) / vb[3]);
  return `<svg class="oso-ilu oso-pose-${nombre}" viewBox="${vb.map(f1).join(' ')}" width="${w}" height="${tam}" aria-hidden="true" focusable="false">${suelo(x0 + 1, x1 - 1, y1 - 0.6)}${cuerpo}</svg>`;
}

// ---------------------------------------------------------------------------------------------------------------- las poses
const HOMBRO = { luz: [4.4, -7.4], sombra: [-4.4, -7.4] };
/** Dónde termina el brazo que saluda del grande (lo usa la prueba que comprueba el eje del saludo en styles.css). */
export const SALUDO = { de: HOMBRO.luz, a: [8.2, -13.6], r: 1.75 };
/** El guía con un libro abierto en el regazo, para el campamento del lago. */
function leyendo() {
  const pl = oso('grande', { sueno: false, cabeza: -5, ojos: 'abajo', manitas: false });
  sumar(pl, 'tapa', [[-6.6, -6.9], [0, -5.7], [6.6, -6.9], [6.8, -1.5], [0, -0.4], [-6.8, -1.5]]);
  sumar(pl, 'papel', [[-6, -6.4], [-0.35, -5.3], [-0.35, -1.0], [-6.1, -2.0]], [[0.35, -5.3], [6, -6.4], [6.1, -2.0], [0.35, -1.0]]);
  sumar(pl, 'pliegue', [[-5.1, -5.2], [-1.2, -4.5], [-1.2, -4.1], [-5.1, -4.8]], [[-5.1, -3.8], [-1.2, -3.1], [-1.2, -2.7], [-5.1, -3.4]], [[1.2, -4.5], [5.1, -5.2], [5.1, -4.8], [1.2, -4.1]]);
  sumar(pl, 'cinta', [[2.47, -5.78], [3.24, -5.91], [3.4, -3.31], [3, -3.49], [2.6, -3.07]]);
  sumar(pl, 'chispa', [[1.18, -2.18], [2.51, -3.47], [3.17, -3.01], [3.97, -4.04], [5.09, -2.83]]);
  sumar(pl, 'hocico', elipse(-6.6, -4.2, 1.6, 1.5, 9), elipse(6.7, -4.4, 1.6, 1.5, 9));
  return grupo('grande', pl, 0, 0, 1).svg;
}
// 238 · Objetos en la mano del guía. El anclaje es la mano, así se
// pueden alzar en la llegada sin despegarse del brazo en la vuelta.
const EQUIPO = {
  cabana: `<path fill="none" stroke="#ffe097" stroke-width=".65" d="M-2 1q2-4.2 4 0M-1.9 1v5h4V1"/>
    <path fill="#a93f28" d="M-2.7 1.6-1.2 0h2.4l1.6 1.6ZM-2.4 5h5L3 6.2h-6Z"/>
    <path fill="#ffad3c" d="M-1.7 1.6h3.4v3.5h-3.4Z"/><path fill="#fffac2" d="M.2 2Q-2 5 .2 5 1.5 5 .2 2"/>`,
  mirador: `<path fill="#162838" d="M-3 0h6l1.4 4.8h-9Z"/>
    <path fill="#3f8391" d="M-3.6.4h2.7l.2 3.8h-3.5Zm4.6 0h2.6l.6 3.8H.7Z"/>
    <path fill="#182944" stroke="#ffcc6c" stroke-width=".72" d="M-.4 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm4.9 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z"/>
    <path fill="#b1fbfa" d="M-3.7 4q0-1.7 1.7-1.1ZM1.2 4q0-1.7 1.7-1.1Z"/>`,
  observatorio: `<g transform="rotate(-33)"><path fill="#252e51" d="M-5-1.1h5v2.2h-5ZM-2-1.9h6v3.8h-6Z"/>
    <path fill="#ffd17a" d="M-5.5-1.5h1.4v3h-1.4ZM-2.2-1.8h1.1v3.6h-1.1ZM0-1.9h3.9v3.8H0Z"/>
    <path fill="#b75f33" d="M0 .5h3.9v1.4H0Z"/><path fill="#142442" d="M3.5-2.6h1.7v5.2H3.5Z"/><path fill="#8ae7f9" d="M4.7-2.2h1v4.4h-1Z"/></g>`,
  faro: `<path fill="none" stroke="#16324b" stroke-width="1" d="M0 1q4-3 5 1t-4 5Q-4 8-4 4q0-4 4-3Z"/>
    <circle cy="3" r="3.3" stroke="#e45431" stroke-width="1.9" fill="none"/>
    <path fill="#fff2bf" d="M-1-1.4h2V.7h-2ZM-1 5.3h2v2h-2ZM-4.4 2h2v2h-2Zm6.7 0h2v2h-2Z"/>`,
  estacion: `<g transform="rotate(-16)"><path fill="#cf5334" d="M-4 0h9v6h-9Z"/>
    <path fill="#ffe79f" d="M-4 0h9v1q-1 1 0 2v2h-9V3q1-1 0-2Z"/>
    <path fill="#7c3928" d="M1 0h.6v5H1ZM-3 1H0v.9h-3Zm0 1.6h2.6v1H-3Zm5-.5h2v1H2Z"/></g>`,
  jardin: `<path fill="#214b41" d="M-1 2v-6h1.4v6Z"/>
    <path fill="#82d773" d="M-.3 0Q-4 0-5-3.6q5-.4 4.7 3.6Zm0-1q.4-5 5-5-.1 4-5 5Z"/>
    <path fill="#b34b29" d="M-3 1h6L2 6h-4Z"/><path fill="#ffbd6d" d="M-3.6.7h7v1.6h-7ZM-.4 3h1v2h-1Z"/>`,
  biblioteca: `<path fill="#145859" d="M-3.5-2H3v8h-6.5Z"/>
    <path fill="#ffe39a" d="M-2-1.6h.7v7H-2ZM-1-.4h3v1h-3Zm0 1.6h2v.6h-2ZM-2 4.5h5v1H-2Z"/>
    <path fill="#ff7653" d="M.5 4h1V7l-.5-.8-.5.8Z"/>`,
  molino: `<path fill="#ad5b28" d="M-1 5 0-4l1 9Zm0 0L-4-3 0 4ZM0 4l4-8-3 9Z"/>
    <path fill="#ffe08e" d="M-.8-3l1-4 1 4-1 2ZM-1-1q-3-.4-3.7-4Q-2-5-.9-1ZM1-1q.3-4 3.8-5Q4-2 1-1ZM-1 2q-4 0-4-3 3 0 4 3Zm2 0q1-3 4-3 0 2-4 3Z"/>
    <path fill="#ec6037" d="M-2 2h4v1.6h-4Z"/>`,
  reloj: `<path fill="none" stroke="#ffbb50" stroke-width=".9" d="M-1-.4q1-2 2 0v1h-2Z"/>
    <circle cy="3.6" r="3.3" fill="#ec9a45" stroke="#663133" stroke-width=".65"/><circle cy="3.6" r="2.6" fill="#fff2c9"/>
    <path stroke="#242a4a" stroke-width=".8" fill="none" d="M0 1.5v2.2l1.4.9"/>`,
  puente: `<circle cy="2" r="4" fill="#172d44" stroke="#ffca74" stroke-width=".84"/>
    <path fill="#ff713c" d="M3-.9 1.1 3-1 1Z"/><path fill="#e7fffc" d="M-3 5-1 1 1.1 3Z"/>`,
  planetario: `<circle cy="2" r="3.6" fill="#d88646"/><path fill="#ffdc84" d="M-3.6 2A3.6 3.6 0 0 1 3-.1Z"/>
    <path stroke="#9ee6e9" stroke-width="1.2" fill="none" d="M3-.8q6-.8-1 2.8t-7 1q0-.6 1.7-1.6"/>`,
  sol: `<path fill="#fb903b" d="M0-4l1.4 3 3-1-1.1 3L5 3l-3 .8-.5 3L0 5l-3 1 1-2.6-3-2.9 3-.1-1-3Z"/>
    <circle cy="1.5" r="2.7" fill="#fff1a9"/>`,
};

export function guiaDeAltura(estado, tipo) {
  const llegada = estado === 'alcanzado', deVuelta = estado === 'regreso';
  const mano = [9.3, llegada ? -11 : -7.6];
  const pl = oso('grande', {
    sueno:false, botas:!llegada, cabeza:deVuelta?-5:0, ojos:llegada?'feliz':'abiertos',
    brazos:[{ de:HOMBRO.luz, a:mano }, { de:HOMBRO.sombra, a:llegada?[-8,-15.6]:deVuelta?[-8.3,-12]:[-6,-4], lado:'sombra' }],
  });
  if (!llegada) {
    sumar(pl,'mochila',MOCHILA);
    sumar(pl,'parche',...CORREAS);
    sumar(pl,'cinta',[...arco(-8.91,-12.74,1.67,1.56,90,270,9),[-5.95,-14.3],[-6.29,-11.18]]);
    sumar(pl,'papel',canto(-8.96,-12.7,1.15,1.05,18,341,.44,14));
  } else sumar(pl,'chispa',chispa(-12,-18.6,2.2),chispa(12,-17.5,1.5));
  const objeto = {
    svg:`<g class="m-equipo" transform="translate(${mano.join(' ')})"><g>${EQUIPO[tipo]}</g></g>`,
    pts:[[15,-1]],
  };
  return svgDe('guia', [grupo('grande',pl,0,0,1),objeto], 68);
}

// La pareja se dibuja por profundidad. El pequeño se asoma por
// detrás del gorro y se agarra junto a las orejas del grande.
export function aHombros() {
  const peque = grupo('chico', oso('chico', { cabeza: -7, sueno: false,
    brazos: [{ ...SALUDO, aparte: true }, { de: HOMBRO.sombra, a: [-7,-2], lado: -1 }] }), 0, -15.7, .68);
  const padre = grupo('grande', oso('grande', { sueno: false, ojos: 'feliz',
    brazos: [{ de: HOMBRO.luz, a: [6.9,-13.5] }, { de: HOMBRO.sombra, a: [-6.9,-13.5], lado: -1 }] }), 0, 0);
  return `<g class="oso-ilu" transform="translate(0 0) scale(4.6)">${peque.svg}${padre.svg}</g>`;
}

// El lienzo de la postal recibe solo los polígonos de la familia. Comparte
// la geometría del saludo sin consultar el DOM, el calendario ni la cuenta.
export function planosDelSaludo() {
  return [['mameluco', -10.6, 2.6, -1], ['chico', 10, 3.4, 1], ['grande', 0, 0, 1]].map(([quien, x, y, lado]) => {
    const pl = oso(quien, {
      sueno: false, ojos: quien === 'grande' ? 'feliz' : 'abiertos',
      brazos: [{ de: lado > 0 ? HOMBRO.luz : HOMBRO.sombra, a: [8.3 * lado, -13], lado: lado > 0 ? 'luz' : 'sombra' }],
    });
    const planos = TONOS.filter((t) => pl[t] && !['gala', 'gorro-nav', 'pompon'].includes(t)).map((t) => [t, d(pl[t])]);
    return { quien, x, y, escala: ESCALA[quien], planos };
  });
}

/** La huella de una pata (el sello de los de la cumbre): la almohadilla y cuatro deditos, en un solo trazo. */
export function huella({ tam = 28 } = {}) {
  const pts = [elipse(0, 2.4, 3.4, 2.7, 14), elipse(-3.6, -1.8, 1.25, 1.5, 9), elipse(-1.25, -3.6, 1.25, 1.55, 9), elipse(1.35, -3.6, 1.25, 1.55, 9), elipse(3.7, -1.8, 1.25, 1.5, 9)];
  return `<svg class="oso-ilu oso-huella" viewBox="-5.6 -6 11.2 11.6" width="${tam}" height="${Math.round(tam * 1.04)}" aria-hidden="true" focusable="false"><path class="oso-huella-p" d="${d(pts)}"/></svg>`;
}

// La orilla del mapa. Una sola pose por franja horaria. Las patas descansan
// sobre la misma línea aunque el plano se refleje al cruzar el lago.
export function campistas(actividad) {
  const enSitio = (quien, x, y, tam, opciones) =>
    (actividad === 'mariposa' ? '' : `<ellipse class="tr-sombra" cx="${x}" cy="${y+tam}" rx="${tam*7.7}" ry="${tam*1.42}"/>`)
    + grupo(quien, oso(quien, { sueno: false, ...opciones }), x, y, tam).svg;
  switch (actividad) {
    case 'cafe':
      return `<g class="tr-despertar">${enSitio('mameluco', 45, 67, 1.95, { cabeza: -3, manitas: false })}
        <ellipse class="tr-bostezo" cx="45" cy="49.2" rx="2.15" ry="2.4" fill="#512d31"/>
        <g class="tr-estira"><path class="oso-medio" d="M35 57L26 47Q23 40 30 40L39 51Z"/>
          <path class="oso-luz" d="M52 51L60 40Q67 38 65 45L55 57Z"/>
          <path class="oso-hocico" d="M30 43a2.5 2.5 0 1 0-.1 0M65 43a2.5 2.5 0 1 0-.1 0"/></g></g>`;
    case 'siembra':
      return `<g class="tr-jardinero">${enSitio('chico', 44, 65, 1.66, {
        cabeza: 8, corre: true, brazos: [{ ...SALUDO, aparte: true }, { de: HOMBRO.sombra, a: [-9, -8], lado: 'sombra' }],
      })}</g>`;
    case 'riego':
      return enSitio('mameluco', 48, 66, 1.78, { cabeza: -12, mirada: -.3, ojos: 'abajo' });
    case 'pesca':
      return enSitio('grande', 50, 66, 1.82, { cabeza: -8, ojos: 'abajo' });
    case 'lectura':
      return `<g transform="translate(45 67) scale(1.93)">${leyendo()}</g>`;
    case 'lluvia':
      return enSitio('chico', 47, 68, 1.65, { cabeza: -9, brazos: [{ de: HOMBRO.sombra, a: [-6.2, -4.8], lado: 'sombra' }] });
    case 'fogata':
      return enSitio('mameluco', 44, 65, 1.84, { cabeza: 13, ojos: 'dormido' })
        + enSitio('chico', 62, 68, 1.41, { cabeza: -16, ojos: 'dormido' });
    case 'merienda':
      return enSitio('grande', 34, 64, 1.93, { cabeza: 10, ojos: 'feliz' })
        + enSitio('chico', 60, 67, 1.44, { cabeza: -12, mirada: -.52, corre:true, brazos: [{ de: HOMBRO.sombra, a: [-6.6, -5], lado: 'sombra' }] })
        + `<path class="tr-abrazo oso-luz" d="M42 59Q54 62 58 57Q61 52 55 53Q51 56 42 54Z"/>`;
    case 'mariposa':
      return `<g class="tr-carrera">
        <ellipse class="tr-sombra" cx="42" cy="68" rx="13" ry="3"/>
        ${enSitio('chico', 42, 66.5, 1.67, {
          cabeza: -6, orejas: true, corre: true,
          brazos: [{ ...SALUDO, aparte: true }, { de: HOMBRO.sombra, a: [-7.9, -6.6], lado: 'sombra' }],
        })}
      </g>`;
    case 'nieve':
      return enSitio('mameluco', 22, 65, 1.62, { ojos: 'feliz', cabeza: -8, brazos: [{ ...SALUDO, aparte: true }] });
    default:
      return '';
  }
}

// Los tres al mismo nivel de suelo. El saludo gira en el hombro,
// nunca arrastra ni la cinta ni la sombra. Unidades locales del peluche.
export function paseoFamiliar(tintas = null) {
  const grupoFamiliar = [
    ['grande', 0, -1.6, 1, 5, [7.9, -12.7], -.34],
    ['mameluco', -15.8, 0, .84, 9, [8.7, -11.3], .45],
    ['chico', 14, .6, .71, -9, [8.4, -14], -.52],
  ];
  return `<g class="oso-ilu caminata">${grupoFamiliar.map(([quien,x,y,s,cabeza,a,mirada])=>{
    const planos = oso(quien, { sueno:false, cabeza, mirada, corre:true, orejas:true,
      brazos:[{ ...SALUDO, a, aparte:true }, { de:HOMBRO.sombra, a:[-5.25,-4], lado:'sombra' }] });
    const cuerpo = grupo(quien,planos,0,0,1,tintas?.[quien]).svg;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="andar andar-${quien}">
      <ellipse cx="-.6" cy="1.1" rx="7.9" ry="1.5" fill="#172738" opacity=".28"/>${cuerpo}
    </g></g>`;
  }).join('')}</g>`;
}
