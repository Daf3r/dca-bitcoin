// Campamento 22C · el valle, de verdad: el pueblo al pie de la montaña, en primer plano. Funciones puras que devuelven SVG como texto
// (sin DOM ni el `rnd()` de la montaña: lo que necesita azar usa el suyo), en el lenguaje de la escena: planos con luz y sombra, sin
// contornos, cada cosa asentada en su suelo. Un trazo por tono para todo el pueblo (pocos nodos). Los colores salen del CSS (bloque
// «Campamento 22C» al final de styles.css), que sigue a la hora; lo de temporada se dibuja siempre y el CSS lo enseña cuando toca.
// `sitiosPueblo` decide dónde va cada cosa con el sitio que deja el sendero (nunca lo pisa): en el teléfono, bajo el primer tramo
// del camino; en escritorio, a la izquierda de la salida. El sendero empieza en el pueblo.

const f1 = (n) => n.toFixed(1);
const revision=new URL(import.meta.url).searchParams.get('v');
export const tiendas='/tiendas.svg'+(/^[a-f0-9]{12}$/.test(revision)?'?v='+revision:'');
function portadas(umbrales) {
  if(!Array.isArray(umbrales))return '';
  return umbrales.map(({distintivo:[x,y,k],aula,horno})=>aula||horno?
    `<use class="v-portada" href="${tiendas}#portada-${aula?'aula':'pan'}" transform="translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(3)})"/>`:'').join('');
}
const P = ([x, y]) => `${f1(x)} ${f1(y)}`;
const poli = (pts) => `M${pts.map(P).join('L')}Z`;
const elipse = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
function azar(s) {
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
const punto = ([x, y]) => `M${P([x, y])}h0.01`;

// Las casas: [ancho del frente, alto de la pared, fondo, alto del tejado, color, corredor]. Colores de pueblo de aquí: cal, añil,
// ocre, rosa y verde agua (sin el de nadie: no se asocian a personas).
const COLORES = ['cal', 'anil', 'ocre', 'rosa', 'menta'];
// La cornisa y el marco del arco necesitan ocho unidades de pared.
// En las casas bajas cede la pendiente, sin subir la cumbrera.
const CASAS = [
  [15, 8, 9, 5.4, 1, true], [12, 8, 8, 4.4, 2, false],
  [16, 8.4, 9, 5.6, 0, true], [12.5, 8, 8, 4.6, 3, false],
  [14, 8, 9, 5.4, 4, true], [12, 8, 8, 3.8, 0, false],
  [13, 8, 8.5, 4.6, 2, true],
];
// Centro del respiradero del hastial, también el vitral de la posada.
const respiradero = (w,h,d) => [w + .31*d,h + .12*d + .62];
const ALTO_IGLESIA = 40; // del suelo a la punta de la cruz (unidades)
// Reserva desde la cruz hasta la última fila de adoquines. Si se
// olvida el patio, la iglesia salta al lugar que ocupa la escuela.
const TORRE_MIN = .72, PATIO = 22.35;
export const altoAtrio = (u, patio = false) => {
  const torre = ALTO_IGLESIA * TORRE_MIN * u + 8;
  return patio ? torre + PATIO * u : torre / .75;
};
// Cota mínima de la terraza. La calle puede crecer al retirar el portal.
export const TERRAZA = 13.8;
/**
 * (Campamento 50, idea 205) La plaza de verdad. Su núcleo de siempre (`anchoNucleo`: el árbol —el pino en Navidad—, los faroles, los
 * oseznos, las gallinas, el asta y, a su derecha, el nacimiento: 24 unidades en el teléfono y acostado, 30 en lo demás) no cambia de
 * sitios; antes, entre el atrio de la iglesia y el árbol, va el kiosko en su propio sitio (`anchoKiosko`). Todo lo del núcleo se mide
 * desde `plaza.xr` (donde empieza el núcleo); el perro y la cruz de mayo siguen en la esquina del atrio (`plaza.x`). El árbol de la
 * plaza es ahora la ceiba (más alta y más ancha que el maquilishuat, que se muda a la terraza de atrás: `sit.maqui`).
 */
export const anchoNucleo = (forma) => (forma === 'tel' || forma === 'acostado' ? 24 : 30);
const lamparas = (x,w,k,q) => [x+Math.min(3.6*k,w*.42-9*k),q.farol ?? x+w-k];
const altoPino = q => Math.min(1, (q.alto ?? 36) / 36);
const nacimiento = (q,cx,w,yg,k) => q.pesebre ?? [cx + w*.62, yg + .4*k, .9*k];
export const anchoKiosko = (forma) => (forma === 'tel' || forma === 'acostado' ? 10 : 13);
/** Lo alto de la ceiba (del suelo de la calle a lo más alto de su copa) y del kiosko (hasta la punta de su remate), en unidades de la plaza. */
export const ALTO_CEIBA = 26, ALTO_KIOSKO = 18.2;
/**
 * (50) El kiosko y la ceiba de una plaza, en la escena. El kiosko: su centro y su suelo (al fondo de la plaza: la gente se para
 * delante, como delante de una casa), su medio ancho y su escala (se encoge si el sendero deja poco sitio encima, `altoK`). La ceiba:
 * su pie (el del árbol de la plaza de siempre), su alto (lo que deja el sendero, `alto`; entre 15 y 26 unidades), la copa y la rama
 * baja (dentro de la copa: donde se posa el tecolote). Pura: la usan `pueblo`, `lugaresPueblo` y test_lib.
 */
export function geoKiosko(sit, q) {
  const k0 = sit.u * q.s, K = q.kU ?? anchoKiosko(sit.forma), e = Math.max(0.7, Math.min(1, ((q.altoK ?? 99) - 1) / ALTO_KIOSKO)), k = k0 * e;
  const a = K * 0.5 - 0.7, kx = q.x + K * 0.5 * k0, ky = sit.yg - 1.2 * k0;
  const w = anchoNucleo(sit.forma) * k0, cx = (q.xr ?? q.x) + w * 0.42, h = Math.max(15, Math.min(ALTO_CEIBA, (q.alto ?? 99) - 1)), rx = (7.6 + h * 0.08) * k0, ry = (3 + h * 0.055) * k0;
  const cy = sit.yg - h * k0 + ry * 1.22;
  return { k, a, kx, ky, techo: ky - (ALTO_KIOSKO - 1.2) * k, ceiba: { x: cx, y: sit.yg - 0.6 * k0, h: h * k0, rx, ry, cy, rama: [cx + sit.sol * rx * 0.3, cy + ry * 0.12, k0] } };
}
// (Campamento 35) El perro echado, de perfil y mirando a la derecha, con la cabeza alzada: su pie de atrás en (0, 0); `K_PERRO` es su
// escala frente a la del pueblo. Mide `ANCHO_PERRO` unidades del pueblo (de la punta de la cola a las patas de delante).
const PERRO = [[-1.0, -0.55], [-0.3, -0.75], [0.2, -1.55], [1.4, -1.95], [2.9, -1.85], [3.6, -1.5], [3.9, -2.45], [4.0, -3.05], [4.15, -3.55], [4.5, -3.05], [4.95, -2.95], [5.75, -2.6], [5.9, -2.35], [5.5, -2.1], [4.8, -1.95], [4.45, -1.2], [5.8, -0.45], [5.85, 0], [0.3, 0], [-0.25, -0.25]];
const K_PERRO = 0.8;
export const ANCHO_PERRO = 6.9 * K_PERRO;
/** Dónde empieza el cuerpo del perro echado (su pie de atrás) desde el borde izquierdo de su caja, en unidades del pueblo. */
export const COLA_PERRO = 1.0 * K_PERRO;

// (349) La base del farol queda detrás de la gallina. Los pollitos
// picotean a su derecha, por debajo de las varas del portal.
function sitioCorral(q, w, yg, k) {
  const x0 = (q.xr ?? q.x) + .78*w - .65*k;
  return { x0, x1: x0 + 6.3*k, y0: yg - 1.6*k, y1: yg + 2.9*k };
}

// Un mismo dibujo en reposo y en las capas animadas. Así no tenemos
// que insertar cuatro siluetas en la página para medirlas al arrancar.
export function animalesPlaza({ plaza: q, yg, u, forma, sol }) {
  if (!q) return { gallinas: [], perro: null, corral: '' };
  const k = q.s * u;
  const { x0, x1 } = sitioCorral(q, anchoNucleo(forma)*k, yg, k);
  // El símbolo mide 63 por 30 puntos, a diez puntos por unidad. Cada
  // ave ocupa una capa centrada en las patas, en el mismo sistema.
  const corral = `<use class="v-gallina" href="${tiendas}#corral" x="${f1(x0)}" y="${f1(yg)}" width="${f1(x1 - x0)}" height="${f1(3*k)}"/>`;
  const ave = (nombre, dx, dy, radio) => {
    const x = x0 + dx*k, y = yg + dy*k, r = radio*k;
    const dibujo = `<use href="${tiendas}#corral-${nombre}" transform="translate(${f1(x0)} ${f1(yg)}) scale(${(k/10).toFixed(4)})"/>`;
    return { dibujo, caja: [x-r, y-2*r, 2*r, 2*r] };
  };
  const gallinas = [ave('madre', 1.28, 2.62, 1.26), ave('oro', 3.85, 2.76, .76), ave('miel', 5.58, 2.19, .68)];
  // El perro se echa en la grada del atrio. La caja incluye la cola
  // y las orejas incluso cuando el turno oculta el trazo original.
  const x = q.x - 1.8*k, y = yg + 1.6*k, kd = K_PERRO*k;
  const perro = {
    x, y, k,
    dibujo: poli(PERRO.map(([px, py]) => [x+px*kd, y+py*kd])),
    sombra: elipse(x+2.4*kd-.6*k*sol, y+.2*k, 3.4*kd, .5*kd),
    caja: [x-COLA_PERRO*k, y-3.55*kd, ANCHO_PERRO*k, 3.55*kd],
  };
  return { gallinas, perro, corral };
}

// La perspectiva de la salida de humo sirve al dibujo y a los tendederos.
const conFogon = i => i % 3 === 0;
const BOCA_FOGON = 2.6;
const altoTejado = i => {
  const [, h, d, rh] = CASAS[i % CASAS.length];
  return h + rh + d * .12;
};
const ejeFogon = (w,d) => w * .74 + d * .62 * .4;
/**
 * (Pulido de la iglesia y el paisaje bajo) Las piezas de una casa, como polígonos en la escena: el frente, el hastial (al lado del
 * astro), el faldón de teja con su borde, el canto del tejado de atrás, el alero, los postes del corredor, la puerta, las dos ventanas
 * y, en las casas con fogón, la chimenea sobre el faldón, de donde sale el humo. Pura: la dibuja `pueblo` y la comprueba test_lib
 * (el tejado asienta sobre la pared, la puerta y las ventanas dentro de su fachada, la chimenea sobre el tejado).
 * Escala: la puerta mide 6 unidades (un vecino oso, 6.7) y las ventanas van de 3 a 5.6, a la altura de una persona.
 */
export function piezasCasa(x, y0, s, i, u, sol = 1, pintada = null, terraza = false) {
  const modelo = i % CASAS.length;
  const [w, h, d, rh, base, corredor] = CASAS[modelo], color = pintada ?? base; // (53C) `pintada`: el color de la casa que se pintó
  const k = u * s, ox = sol > 0 ? x : x + (w + d * 0.62) * k;
  const m = (px, py) => [ox + sol * px * k, y0 + py * k];
  const dx = d * 0.62, dy = -d * 0.24, ov = 1.4; // el fondo en perspectiva y el vuelo del alero
  // 353 · Dos casas de la terraza son de cuatro aguas. La cumbrera
  // se acorta por los extremos sin mover el alero ni subir hacia el camino.
  const cuatroAguas = terraza && (modelo === 3 || modelo === 5);
  const cima = dy / 2 - h - rh;
  const cumbrera = [m(dx / 2 - ov * .5 + (cuatroAguas ? 2.15 : 0), cima), m(w + dx / 2 - (cuatroAguas ? 4.4 : 0), cima)];
  const esquina = w + ov * .4, borde = w + dx + ov * .6;
  const cornisa = -h + (terraza ? .9 : 0), pieSombra = -h + (corredor ? h * .82 : 1.6);
  const lado = [m(w, 0), m(w + dx, dy), m(w + dx, dy - h + (cuatroAguas ? .9 : 0))];
  const techoS = [cumbrera[1], m(borde, dy - h + .9), m(borde, dy - h + 1.8)];
  if (!cuatroAguas) {
    lado.push(cumbrera[1]);
    techoS.push(m(w + dx / 2, cima + 1.1));
  }
  lado.push(m(w, -h));
  techoS.push(m(esquina, -h + 1.8), m(esquina, -h + .9));
  // La chimenea: en el faldón, cerca de la cumbrera y hacia el hastial; su pie entra en el tejado y asoma 2.2 por encima de la cumbrera.
  const cx = ejeFogon(w,d), cy = -h + 0.9 + 0.8 * (dy / 2 - rh - 0.9);
  return {
    k, color: COLORES[color], corredor, cuatroAguas, fogon: !terraza && conFogon(i),
    sombra: [m(-1.5, 0.4), m(w + dx + 1, dy + 0.4), m(w + dx - 3, dy + 1.8), m(-4, 1.6)],
    frente: [m(0, 0), m(w, 0), m(w, -h), m(0, -h)],
    lado, techoS,
    techo: [m(-ov, -h + 0.9), m(w + ov * 0.4, -h + 0.9), cumbrera[1], cumbrera[0]],
    teja: [m(-ov, -h + 0.9), m(w + ov * 0.4, -h + 0.9)],
    alero: [m(0, cornisa), m(w, cornisa), m(w, pieSombra), m(0, pieSombra)],
    postes: corredor ? [0.04, 0.36, 0.68, 0.96].map((t) => [m(w * t, 0), m(w * t, -h + 0.9)]) : [],
    puerta: [m(w * 0.42, 0), m(w * 0.42 + 2.6, 0), m(w * 0.42 + 2.6, -6), m(w * 0.42, -6)],
    ventanas: [0.14, 0.76].map((t) => [m(w * t, -3), m(w * t + 2, -3), m(w * t + 2, -5.6), m(w * t, -5.6)]),
    chimenea: [m(cx - 0.65, cy + 0.6), m(cx + 0.65, cy + 0.6), m(cx + 0.65, dy / 2 - h - rh - 2.2), m(cx - 0.65, dy / 2 - h - rh - 2.2)],
    humo: m(cx, dy / 2 - h - rh - BOCA_FOGON),
    luzPuerta: [...m(w * 0.42 + 1.3, 0.6), 5 * k],
    alerosCordel: [m(-ov, -h + 1), m(w + ov * 0.4, -h + 1)],
  };
}
/** La caja de una casa en la escena (pared, tejado y su fondo): [x0, y0, x1, y1]. `y0` es la cumbrera; `ym`, lo alto de la pared. */
export function cajaCasa(x, y0, s, i, u, sol = 1) {
  const [w, h, d] = CASAS[i % CASAS.length], k = u * s, ancho = (w + d * 0.62) * k;
  return { x0: x - 1.4 * k, x1: x + ancho + 1.4 * k, y0: y0 - altoTejado(i) * k, ym: y0 - h * k, y1: y0, sol };
}
// El tablón queda entre la calle y la fauna. La senda sube desde la
// izquierda hasta el inicio de la primera curva y después solo gana
// altura. Basta medir esa recta a 16 px del borde del cartel.
export function sitioTablon(pb, { W, H, bx, by, giro, fin }) {
  const alLado = pb.forma === 'esc' || pb.forma === 'acostado';
  const minimo = 68, margenSenda = 16;
  const derecha = Math.round(fin - 6);
  const ancho = Math.round(Math.min(108, Math.max(minimo, W * .085)));
  const [cx, cy] = giro ?? [bx, by];
  const bajoSenda = x => {
    const t = Math.min(1, (x - margenSenda - bx) / Math.max(1, cx - bx));
    return Math.ceil(by + (cy - by) * t + margenSenda);
  };
  if (alLado) {
    // En pantallas anchas y bajas el cartel grande tapaba la subida.
    // Conservar el mayor tamaño posible y una zona de toque de al menos 68 × 49.
    for (let w = ancho; w >= minimo; w--) {
      const x = derecha - w - Math.min(16, w - minimo);
      if (x < Math.max(pb.xFin + 10, bx + 18)) continue;
      const alto = Math.ceil(w * .72);
      const y = Math.max(Math.round(Math.min(H - 16, pb.yg + 19) - alto), bajoSenda(x));
      if (y + alto <= H - (w === minimo ? 6 : 16)) return { x, y, ancho: w, alto };
    }
    return null;
  }
  // En vertical los postes se apoyan en la loma, encima de los tejados.
  const x = derecha - ancho, alto = Math.ceil(ancho * .72);
  let pie = pb.yg - 52;
  if (x < bx + 18 || Math.round(pie - alto) < by + 4) return null;
  for (const q of pb.atras) {
    const casa = cajaCasa(q.x, q.y, q.s, q.i, pb.u, pb.sol);
    pie = Math.min(pie, casa.y0 - 2);
  }
  const y = Math.round(pie - alto);
  return y >= bajoSenda(x) ? { x, y, ancho, alto } : null;
}

// 232 · La cubierta, la torre y los escalones caben en las mismas 30 unidades que
// se reservan en la calle. Con la luz al otro lado se refleja la pieza completa.
const ANCHO_IGLESIA = 30;
function planoIglesia(x, k, yg, sol) {
  const ox = x + (sol > 0 ? 8.3 : ANCHO_IGLESIA - 8.3) * k;
  return (px, py) => [ox + sol * px * k, yg + py * k];
}
export function cajaIglesia(x, s, u, yg, sol = 1) {
  const k = u * s, m = planoIglesia(x, k, yg, sol);
  const a = m(-8.1, 0)[0], b = m(20.7, 0)[0];
  return { x0: Math.min(a, b), x1: Math.max(a, b), y0: yg - 37 * k, ym: yg - 21 * k, y1: yg };
}

/**
 * Dónde va cada pieza del pueblo. `limite(xa, xb)`: la y más alta (en pantalla, la menor) que pueden alcanzar los tejados entre `xa` y
 * `xb` sin acercarse al sendero ni a la salida. Se recorre de izquierda a derecha: primero la iglesia con su plaza, luego las casas (una
 * fila delante y, donde cabe, otra detrás, más chica). Lo que no cabe se encoge o no se pone; nunca se pone encima del camino.
 * (Campamento D) `escala`: en escritorio, el pueblo entero más grande (la pantalla grande a 1080p: ×1.5): las mismas piezas, menos casas.
 */
export function sitiosPueblo({ W, H, forma, by, bx, pts = [], lago = null, techo = 0, sol = 1, ancho = null, escala = 1, alza = false, kiosko = null, patio = false, navidad = false, linde = Infinity }) {
  // (Campamento 50) En escritorio el sitio del kiosko cede antes que una casa: se prueba con 13, 11.5 y 10 unidades y se queda el más
  // ancho que conserva todas las casas del frente (en la pantalla grande, con el pueblo a ×1.35, el de 13 se llevaba la segunda).
  if (kiosko == null && forma === 'esc') {
    const ops = [13, 11.5, 10].map((kk) => sitiosPueblo({ W, H, forma, by, bx, pts, lago, techo, sol, ancho, escala, alza, patio, navidad, linde, kiosko: kk }));
    const casas = (o) => o.piezas.filter((q) => q.tipo === 'casa').length, mas = Math.max(...ops.map(casas));
    return ops.find((o) => casas(o) === mas);
  }
  const tel = forma === 'tel', esc = forma === 'esc', acostado = forma === 'acostado';
  // La escala: un rancho del frente mide unos 28 px en el teléfono, 30 en la tablet y 40 en escritorio.
  const base = tel ? Math.max(1.4, Math.min(2.4, W / 168)) : forma === 'tab' ? 2.5 : esc ? Math.max(2.4, Math.min(3.6, H / 225)) : 1.3;
  const xMax = esc ? Math.min(bx-26,linde) : acostado ? Math.min(bx - 18, W * 0.5) : lago ? Math.min(W - 4, lago.cx - lago.rx * 0.95) : W - 4;
  let k = esc ? escala : 1;
  if(esc){
    // Primero aprovechar el margen izquierdo. Si la copa aún tapa un
    // puesto, ajustar la calle completa para conservar los oficios.
    const anchoCalle=Math.min(bx-40,(ancho??(560+kiosko*base)*escala)-26);
    // Con el kiosco corto caben las dos casas en 110 unidades.
    // Conservar también esa pareja al entrar sin compras o de visita.
    const minimo=110*base*escala;
    k*=Math.min(1,Math.max(1,xMax-14)/Math.max(minimo,anchoCalle));
  }
  const u=base*k;
  // La calle: en el teléfono y la tablet, a media franja del valle (delante va el primer plano); en escritorio, en el valle de la izquierda.
  // (Campamento 50, idea 207) `alza`: con el velo fino (por pestañas, sin franja de valle) la calle sube para quedar entera por encima de él.
  // En Resumen, los recados y el gato tienen sitio delante de los vecinos.
  // Se reserva también el borde de los botones en los teléfonos cortos.
  const pie = alza ? 22 : 14;
  const fondo = esc ? H * 0.925 : acostado ? H - (alza ? 21 : 12) : Math.min(H - pie, by + (H - by) * 0.75);
  const yg = patio ? Math.min(fondo, H - PATIO*u) : fondo;
  // (50) En escritorio el pueblo gana hacia la izquierda el ancho del kiosko (antes empezaba a 30 px o más del borde; ahora, a 14).
  const x0 = esc ? Math.max(14, xMax + 26 - (ancho ?? 560 * k + kiosko * u)) : 4;
  // Los puntos del sendero, cada 4 px (para medir cuánto sitio deja encima).
  const muestras = [];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx2, by2] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx2 - ax, by2 - ay) / 4));
    for (let j = 0; j <= n; j++) muestras.push([ax + ((bx2 - ax) * j) / n, ay + ((by2 - ay) * j) / n]);
  }
  const techoMin = techo + (esc ? 30 : 14);
  const limite = (xa, xb) => {
    // Un mismo edificio puede quedar bajo dos tramos del zigzag.
    // Lo limita el de más abajo en la pantalla, incluidas las luces.
    let y = -Infinity;
    for (const [x, yy] of muestras) if (x > xa - 7 && x < xb + 7) y = Math.max(y, yy);
    return Math.max(techoMin, y + 7);
  };
  const cabe = (xa, xb, alto) => yg - alto >= limite(xa, xb) && xa >= 0 && xb <= W;
  const piezas = [];
  // Cada pieza ocupa [xa, xb]: se busca, desde el cursor, el primer sitio donde cabe (o se encoge hasta un 70 %).
  let cursor = x0;
  const colocar = (anchoU, altoU, extra = {}, maximo = 1) => {
    for (const s of [maximo, 0.86, 0.72]) {
      if (s > maximo) continue;
      for (let x = cursor; x + anchoU * u * s <= xMax; x += 3) {
        if (cabe(x, x + anchoU * u * s, altoU * u * s)) { cursor = x + anchoU * u * s; return { x, s, ...extra }; }
      }
    }
    return null;
  };
  // El ancho incluye la nave lateral. El kiosco empieza después del último contrafuerte.
  // En una franja de valle baja, incluso la punta de la cruz queda
  // bajo el inicio del recorrido. En escritorio el pueblo está al lado.
  const altoTorre = esc ? 1 : Math.max(TORRE_MIN,Math.min(1,(yg-by-7.5)/(ALTO_IGLESIA*u)));
  const iglesia = colocar(ANCHO_IGLESIA, ALTO_IGLESIA, { tipo: 'iglesia' }, altoTorre);
  if (iglesia) piezas.push(iglesia);
  // La plaza: un hueco de 26 unidades (el pino de Navidad y, en otras fechas, su árbol), con los faroles en sus esquinas.
  // (50) Antes del núcleo, el sitio del kiosko (con la ceiba detrás): la plaza mide el núcleo más ese sitio.
  const nucleoU = anchoNucleo(forma), kioskoU = kiosko ?? anchoKiosko(forma), plazaU = nucleoU + kioskoU;
  const plaza = colocar(plazaU, 24, { tipo: 'plaza' });
  // Lo alto de la plaza (el pino de Navidad, unas 36 unidades, y el asta de la bandera) se ajusta al sitio que deja el sendero encima.
  // (50) `alto` se mide sobre el núcleo (como siempre); `altoK`, sobre el kiosko y la copa de la ceiba.
  if (plaza) {
    const kp = u * plaza.s;
    plaza.xr = plaza.x + kioskoU * kp;
    plaza.kU = kioskoU;
    plaza.alto = (yg - limite(plaza.xr, plaza.x + plazaU * kp)) / kp;
    plaza.altoK = (yg - limite(plaza.x + 1 * kp, plaza.xr - 1 * kp)) / kp;
    piezas.push(plaza);
  }
  // Las casas del frente, hasta donde quepan.
  const casasFrente = [];
  for (let i = 0; i < CASAS.length; i++) {
    const [w, h, d, rh] = CASAS[i];
    cursor += (i ? 2 : 1) * u; // (50) la primera, un paso más cerca de la plaza (el kiosko le quitó sitio a la fila)
    const c = colocar(w + d * 0.62 + 2, h + rh + d * 0.24 + 1, { tipo: 'casa', i });
    if (!c) break;
    casasFrente.push(c);
    piezas.push(c);
  }
  // En diciembre reservamos la huella del portal entre los regalos y
  // la primera casa. Alero, placa y vecinos reciben la misma posición.
  // Probamos la escala mayor que respeta la ladera y conserva la fila.
  if (plaza && navidad) {
    const kp = u * plaza.s;
    const centro = plaza.xr + .42 * nucleoU * kp;
    const ramas = centro + 9.4 * 1.05 * altoPino(plaza) * kp;
    // El sexto aporte añade dos figuras y sus varas hasta 12.09 u.
    // Guardamos el ancho final para que las casas no se muden en plena fiesta.
    const radioPortal = 12.2;
    const fin = casasFrente.length ? Math.min(cursor, xMax) : xMax;
    const inicio = ramas + Math.min(3.2 * kp, (fin - ramas) * .16);
    for (let paso = 0; paso <= 26; paso++) {
      const k = kp * (.9 - paso * .032);
      const x = inicio + radioPortal * k;
      let extremo = x + radioPortal * k;
      if (extremo >= fin || !cabe(inicio, extremo, 15.3 * k)) continue;
      const fila = [];
      for (const q of casasFrente) {
        const [w, h, d, rh] = CASAS[q.i];
        const s = Math.min(q.s, 1 - paso * .028);
        const izq = extremo + .92 * u;
        extremo = izq + (w + d * .62 + 2.24) * u * s;
        if (extremo > fin || !cabe(izq, extremo, (h + rh + d * .24 + 1) * u * s)) break;
        fila.push({x: izq + (sol > 0 ? 1.4 : .84) * u * s, s});
      }
      if (fila.length !== casasFrente.length) continue;
      fila.forEach((q, j) => Object.assign(casasFrente[j], q));
      plaza.pesebre = [x, yg + .4 * kp, k];
      plaza.farol = (ramas + inicio) / 2;
      cursor = Math.max(cursor, extremo);
      break;
    }
  }
  // 352 · Dejar un peldaño entre el fogón más alto y las puertas de
  // atrás. Usar la escala final de cada casa, también en las posadas.
  const atras = [];
  const pieMinimo = yg - TERRAZA * u;
  let yAtras = pieMinimo;
  for (const { s, i } of casasFrente) {
    const altura = (altoTejado(i) + (conFogon(i) ? BOCA_FOGON : 0)) * s;
    yAtras = Math.min(yAtras, yg - (altura + 1.25) * u);
  }
  const desde = plaza?.xr ?? (iglesia ? iglesia.x + ANCHO_IGLESIA * u * iglesia.s + 2 * u : x0);
  for (let x = desde, j = 0; x < cursor - 6 * u; j++) {
    const i = (j * 3 + 2) % CASAS.length, [w, h, d, rh] = CASAS[i], s = 0.7 - (j % 2) * 0.06;
    const xb = x + (w + d * 0.62) * u * s;
    const tope = limite(x, xb);
    // Conservar los solares que ya cabían a la cota mínima. Si el
    // sendero baja sobre uno de ellos, ajustar solo esa casa, centrada.
    // El árbol y la ropa siguen en los huecos entre solares.
    if (xb < xMax && pieMinimo - (h + rh + d * .24) * u * s >= tope) {
      const escalaCasa = Math.min(s, (yAtras - tope) / (altoTejado(i) * u));
      const margen = (w + d * .62) * u * (s - escalaCasa) / 2;
      atras.push({ inicio: x, fin: xb, x: x + margen, s: escalaCasa, i, y: yAtras });
    }
    x = xb + (2 + (j % 3) * 3) * u;
  }
  const xFin = Math.max(cursor, x0 + 40);
  // (50) El maquilishuat (el de febrero, rosado) se muda de la plaza a la terraza de atrás, al final de su fila de casas: solo donde hay
  // terraza y el sendero deja sitio encima.
  let maqui = null;
  if (atras.length) {
    // Si baja el sendero, el árbol arraiga un poco más abajo en el talud.
    const plantar = (x,r) => {
      const pie = Math.max(yAtras, limite(x-r,x+r) + 2.2*r);
      if (pie <= pieMinimo) maqui = {x, y:pie+.9*u, r};
    };
    const radio = 5.2*u, fin = atras.at(-1).fin, xm = Math.min(fin+5*u,xMax-radio*.6);
    if (xm >= fin - radio*.2) plantar(xm,radio);
    if (!maqui) {
      // Al dejar libre el kiosco, a veces la fila llega hasta el lago.
      // Usar el hueco mayor entre dos tejados. Reservamos el borde de
      // las facetas y volvemos a comprobar el sendero a esa altura.
      for (let i=1;i<atras.length;i++) {
        const a=atras[i-1].fin, b=atras[i].inicio, r=Math.min(radio,(b-a)*.44), x=(a+b)/2;
        if (r>=3.4*u && r>(maqui?.r??0)) plantar(x,r);
      }
    }
  }
  // Los niños de la plaza (de octubre a noviembre sostienen el hilo de las piscuchas).
  // (Campamento 35) Entre la esquina del perro y las gallinas (a 0.78 del ancho de la plaza): nadie encima de ellos.
  // Cada osezno ocupa 2,8 unidades con la mano alzada. En el teléfono
  // se aprovecha el lado del kiosco sin acercar el último a las gallinas.
  const ultimo = (nucleoU * .78 - 2.6) * (plaza?.s ?? 1);
  const paso = Math.min(ultimo / 5, Math.max(3.16, (ultimo - 4) / 5));
  const ninos = plaza ? [0, 1, 2, 3, 4, 5].map((j) => [plaza.xr + (ultimo - (5-j) * paso) * u, yg + (2.6 + (j % 2) * 1.2) * u]) : [];
  // Los vecinos (osos, campamento 35) y los animales: en la calle, delante de las casas y en la plaza (`lugaresPueblo`).
  const fondoCalle = Math.min((patio?18.3:15.6)*u, (H-yg)*.91);
  return { u, u0: u / k, yg, fondoCalle, x0, xFin, xMaxArbol: xMax - 6 * u, piezas, atras, plaza, iglesia, maqui, sol, forma, ninos, xTope: esc ? xMax : Infinity, caja: [x0 - 4, Math.min(yg - ALTO_IGLESIA * u, yAtras - 12 * u), xFin + 4, yg + 4 * u] };
}

// ------------------------------------------------------------------------------------------------ los sitios de los vecinos
/**
 * (Campamento 35) Dónde pueden estar los vecinos osos, de izquierda a derecha: el atrio de la iglesia, los corredores de las casas
 * que lo tienen, la calle junto a las que no, los seis sitios de la plaza (los oseznos), la banca bajo el árbol de la plaza y el poste
 * del farol (donde se amarran las piscuchas cuando no hay oseznos). Cada sitio, [x, y, k] (su pie y la escala del pueblo). Solo
 * depende del sitio del pueblo: nunca de las cuentas ni de las compras.
 */
// La escuela ocupa la misma casa todo el día. El árbol de fuego
// queda detrás de las fachadas, incluso al cambiar el lado del sol.
export function casaEscuela(sit) {
  const casas = sit.piezas.filter(q => q.tipo === 'casa');
  const corredor = q => CASAS[q.i % CASAS.length][5];
  const galerias = casas.filter(corredor);
  return galerias.length >= 2 ? galerias.at(-1) : casas.find(q => !corredor(q)) ?? casas[0] ?? null;
}
/** (Campamento 53C, 243 y 248) El color de una casa del frente con lo que cada año dejó (`obras.casas`: [casa, paso]…). */
export const colorCasa = (i, obras) => (obras?.casas ?? []).reduce((c, [j, paso]) => (j === i ? (c + paso) % COLORES.length : c), CASAS[i % CASAS.length][4]);
export function lugaresPueblo(sit) {
  const { u, yg, piezas, sol } = sit;
  const lug = { atrio: [], umbrales: [], corredor: [], calle: [], plaza: [], banca: [], poste: [], portal: [], ocupado: [], perro: [], farol: [], rama: [], casas: [], escuela: null, forma: sit.forma }, delante = []; // (41) `forma`: en el teléfono, la mesa corta
  const escuela = casaEscuela(sit); // (53C) la pared del mural
  const fogones = [];
  for (const q of piezas) {
    const k = u * q.s;
    if (q.tipo === 'iglesia') {
      const punto = planoIglesia(q.x, k, yg, sol), m = (px, py) => [...punto(px, py), k];
      // A los lados de la puerta, delante de la nave, en la puerta (el padre, el domingo: campamento 36) y delante de la torre.
      lug.atrio.push(m(14.2, 1.6), m(1.8, 2.6), m(20.2, 3.4), m(8, 1.2), m(-4.2, 3.4));
    } else if (q.tipo === 'plaza') {
      const w = anchoNucleo(sit.forma) * k, xr = q.xr ?? q.x, cx = xr + w * 0.42; // (50) el núcleo de la plaza, después del kiosko
      const geo = geoKiosko(sit, q);
      lug.kiosko = [geo.kx, geo.ky, geo.k]; // (50) el suelo del kiosko: para la banda del domingo, cuando tenga reparto
      lug.banca.push([cx + w * 0.2, yg + 0.5 * k, k]);
      lug.techoPlaza = yg - (q.alto ?? 99) * k; // (53C) hasta dónde puede subir lo que se levanta en la plaza (lo que deja el sendero)
      // (67b) La falda del pino de Navidad (su piso de abajo, `pinoPlaza`): para que el osezno disfrazado de verde no se elija delante de él.
      { const kp = k * 1.05 * altoPino(q); lug.pino = { x0: cx - 9.4 * kp, x1: cx + 9.4 * kp, y1: yg - 0.6 * k - 1.6 * kp }; }
      // (Campamento 45, idea 173) La rama baja del árbol de la plaza, del lado del astro y dentro de su copa: donde se posa el tecolote.
      lug.rama.push(geo.ceiba.rama); // (50) ahora, en la copa de la ceiba
      // (36) Frente al nacimiento de Navidad, del lado contrario al astro y con aire (no lo tapan).
      lug.nacimiento = nacimiento(q,cx,w,yg,k);
      lug.portal.push([lug.nacimiento[0] - sol * 14 * k, yg + 2.4 * k, k]);
      const postes=lamparas(xr,w,k,q);
      for(const x of postes)lug.poste.push([x,yg-5.1*k,k]);
      // (Pulido) Lo que ya ocupa la plaza y nadie pisa: el perro echado y las gallinas (ver `pueblo`). Delante de la cruz de mayo sí
      // se para la gente (así se diseñó en el campamento 34).
      const xp = q.x - 1.8 * k, kd = K_PERRO * k;
      // (Campamento 40, idea 145) El sitio de siempre del perro (cuando el turno lo lleva a otro lado y ahí no cabe, vuelve a este) y,
      // para la fresca (139), junto al pie de cada farol de la plaza.
      lug.perro.push([xp, yg + 1.6 * k, k]);
      for(const x of postes)lug.farol.push([x,yg+1.2*k,k]);
      lug.ocupado.push({ x0: xp - 1.0 * kd, x1: xp + 5.9 * kd, y0: yg + 1.6 * k - 3.6 * kd, y1: yg + 1.6 * k + 0.3 * k }, sitioCorral(q, w, yg, k));
    } else if (q.tipo === 'casa') {
      const [w, h, d, rh, , corredor] = CASAS[q.i % CASAS.length], ox = sol > 0 ? q.x : q.x + (w + d * 0.62) * k;
      const m = (px, py) => [ox + sol * px * k, yg + py * k, k];
      // Con corredor: dos sitios en él y uno en la calle, delante (va al final de la calle); sin corredor, uno en la calle, a su lado.
      // (50) En escritorio la fila llega más cerca de la salida del sendero: el sitio de la calle junto a la última casa no pasa de `xTope`
      // menos 14.5 unidades (lo que ocupa a su derecha lo más ancho que se pone ahí: la mesa del recalentado del 25, con el que se sienta a
      // 12.5), para que nadie quede bajo la marca de la salida.
      if (corredor) { lug.corredor.push(m(w * 0.7, 0.5), m(w * 0.22, 0.5)); delante.push(m(w * 0.3, 4.2)); } else { const c = m(w + 3.2, 3.4); c[0] = Math.min(c[0], (sit.xTope ?? Infinity) - 14.5 * k); lug.calle.push(c); }
      // (53C) Delante de su pared (la escalera de la que se pinta, 243) y, la de la escuela, delante de su pared lateral (el mural, 247).
      lug.casas.push({ i: q.i, pie: m(w * 0.5, corredor ? 0.7 : 1.2) });
      // Centros de las aberturas de piezasCasa. La ronda pasa de un
      // umbral al siguiente y se ven las luces desde el empedrado.
      if (conFogon(q.i)) fogones.push(m(ejeFogon(w,d),0));
      const distintivo = m(.44*w + .062*d, -h + (.9-rh-.12*d)/2);
      const [rx,ry]=respiradero(w,h,d);
      lug.umbrales.push({aula:q===escuela,alto:h,distintivo,lucero:m(rx,-ry),puerta:m(w*.42+1.3,0),ventanas:[.14,.76].map(t=>m(w*t+1,-4.3))});
      if (q === escuela) lug.escuela = { i: q.i, lado: m(w + d * 0.31, 2.2) };
    }
  }
  for (const [x, y] of sit.ninos ?? []) lug.plaza.push([x, y, u]);
  // La maestra y Alba vuelven a las mismas puertas que se ven desde el valle.
  const horno = lug.umbrales.find(q => !q.aula);
  if (horno) {
    horno.horno = true;
    const [x,y,k] = horno.puerta;
    lug.horno = [[x,y+1.2*k,k]];
  }
  lug.tendales = [];
  for (const [i,a] of (sit.atras ?? []).entries()) {
    if (!i) continue;
    const desde = sit.atras[i-1].fin;
    const sitio = (a.inicio-desde)/u, x = (a.inicio+desde)/2;
    if (sitio < 4.9 || x < (lug.pino?.x1 ?? 0)+5*u) continue;
    if (sit.maqui && Math.abs(x-sit.maqui.x)<sit.maqui.r+sitio*u/2) continue;
    // La bocanada mayor crece hasta 2,2 veces y deriva 5 px hacia
    // la derecha. Si roza la sábana larga, probar con la cuerda corta.
    const k = .49*u;
    for (const largo of sitio>7.6 ? [true,false] : [false]) {
      const r = (largo ? 7.2 : 3.96)*k;
      if (fogones.some(([fx,,fk]) => x+r>=fx-5.3*fk && x-r<=fx+5.3*fk+5)) continue;
      lug.tendales.unshift([x,a.y+.65*u,k,largo]);
      break;
    }
  }
  lug.fuente = fuenteDePlaza(sit);
  lug.borde = [sit.x0, sit.xFin]; // (40) de dónde a dónde llega la calle: la fila del fin de semana no se sale de ella (ni llega al sendero)
  lug.calle.push(...delante); // primero la calle junto a las casas sin corredor; después, delante de las que lo tienen
  return lug;
}

// ------------------------------------------------------------------------------------------------ el dibujo
// 232 · Coordenadas locales, trazos compartidos. Las siluetas salen en
// coordenadas del valle para que la campana y la gente conserven sus anclajes.
function trazos(m, k) {
  const p = (x, y) => P(m(x, y));
  const pol = (...pts) => poli(pts.map(([x, y]) => m(x, y)));
  const caja = (x, y, w, h) => pol([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
  const disco = (x, y, r) => elipse(...m(x, y), r * k, r * k);
  const arco = (x, y, r, h) => {
    const t = y - h;
    return `M${p(x - r, y)}L${p(x - r, t + r)}Q${p(x - r, t)} ${p(x, t)}Q${p(x + r, t)} ${p(x + r, t + r)}L${p(x + r, y)}Z`;
  };
  return { p, pol, caja, disco, arco };
}

// 234 · Una guirnalda sigue la perspectiva de cada alero. El retablo
// usa el mismo verde, carmín y oro que las luces junto al kiosco.
function fiestaEnAleros(focos, m, k, ancho, n, fondo) {
  const {p, disco, pol} = trazos(m,k);
  for (let j=0; j<n; j++) {
    const a = j*ancho/n, b = (j+1)*ancho/n, c=(a+b)/2;
    focos[1] += `M${p(a,0)}Q${p(c,fondo*1.74)} ${p(b,0)}L${p(b,.64)}Q${p(c,fondo*2+.82)} ${p(a,.64)}Z`;
    for (const t of [.24,.5,.76]) {
      const x = a + t*(b-a), y= .42+3.8*t*(1-t)*fondo;
      focos[t===.5?0:2] += disco(x,y,.38);
    }
    const escala = Math.min(1,(b-a)/6);
    const r = (x,y) => [a+x*escala, y*escala];
    focos[0] += pol(r(-1.1,-.34),r(0,.1),r(1.12,-.32),r(1,.8),r(.27,.5),r(.79,1.5),r(.17,1.43),r(0,.54),r(-.38,1.45),r(-.86,1.38),r(-.28,.44),r(-1.12,.83));
    focos[2] += disco(a,.26,.28);
  }
}

function navidadAtrio(focos, m, k) {
  // Corona calada alrededor del vitral. Mantiene a la vista la campana.
  const {p,pol,disco} = trazos(m,k);
  const aro = (r,s) => `M${p(8-r,-15.6)}a${f1(r*k)} ${f1(r*k)} 0 1 ${s} ${f1(2*r*k)} 0a${f1(r*k)} ${f1(r*k)} 0 1 ${s} ${f1(-2*r*k)} 0Z`;
  focos[1] += aro(3.49,0)+aro(2.42,1);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    focos[i%3===1?0:2] += disco(8+2.96*Math.cos(a),-15.6+2.96*Math.sin(a),.31);
  }
  focos[0] += pol([5.93,-12.97],[8,-12.37],[10.1,-13.21],[9.61,-11.52],[8.55,-11.98],[9.13,-10.78],[8.35,-11.12],[8,-12.08],[7.46,-10.81],[6.73,-10.73],[7.24,-12],[6.12,-11.5]);
  focos[2] += disco(8,-12.2,.43);
  fiestaEnAleros(focos,(a,b)=>m(-7.4+a,-17.34+b),k,7.4,1,.94);
  fiestaEnAleros(focos,(a,b)=>m(-7.4+a,-25.55+b),k,7.4,2,.44);
  for(const x of [1,15]) {
    focos[1] += `M${p(x-.35,-15.58)}Q${p(x+.82,-12)} ${p(x+.28,-9.85)}L${p(x-.22,-10.41)}Q${p(x+.22,-12)} ${p(x-.35,-15.58)}Z`;
    for (let j=0;j<6;j++) focos[j%2===1?2:0] += disco(x+.1,-15+j*.92,.31);
  }
}

// 315 · El alfarero y las jardineras usan los mismos pigmentos que
// persianas, aleros, vitral y calados. No añaden nodos al dibujo.
function jardinera(add, m, k, pie) {
  const {p,pol,disco,caja}=trazos(m,k);
  if(pie) {
    add('techo-s',pol([-1.37,-1.78],[1.37,-1.78],[.96,-.05],[-.99,-.05]));
    add('techo-l',caja(-1.58,-1.98,3.16,.5));
    add('ig-vitrales',pol([-.67,-1.4],[.67,-1.4],[.48,-.39],[-.48,-.39]));
    add('calado',disco(0,-.95,.28));
  }
  const t=pie?-1.86:0;
  add('persiana',`M${p(-1.08,t+.16)}Q${p(-1.69,t-.14)} ${p(-2.4,t-1.61)}Q${p(-1.56,t-1.55)} ${p(-.88,t-.77)}L${p(-1.29,t-2.57)}L${p(-.38,t-1.21)}Q${p(.14,t-2.75)} ${p(.98,t-2.95)}L${p(.78,t-1.19)}L${p(2.61,t-2.24)}Q${p(2.29,t-.83)} ${p(1.24,t+.07)}Z`);
  add('ig-dorado',disco(.1,t-2.22,.56)+disco(1.74,t-1.21,.38));
  add('techo-l',disco(-1.34,t-1.61,.68)+disco(.78,t-.88,.44));
  add('calado',disco(.05,t-2.43,.21)+disco(-.65,t-.58,.39));
}
function callejones(add,{piezas,u,yg,sol}){
  // Los campos llegan por detrás de las casas. En los huecos entre
  // dos paredes bajas asomaban sus troncos, cortados por la terraza.
  // Los peldaños del callejón usan la tierra y la piedra de la plaza.
  let inicio = null, pared = null;
  for (const q of piezas) {
    if (q.tipo !== 'casa') continue;
    inicio ??= q.x;
    if (pared !== null && q.x > pared) {
      const medio = (q.x+pared)/2, r = (q.x-pared)/2;
      const p = (a,h) => P([medio+a*r,yg-h*u]);
      const n = q.i%2 ? 3 : 4;
      for (let i=0; i<n; i++) {
        const h=1.44+(i+.35)*(5.4/n), a=.80-i*.093;
        add('plaza', `M${p(-a,h)}L${p(a,h)} ${p(a-.05,h+.5)} ${p(.05-a,h+.5)}Z`);
        // La contrahuella comparte la sombra fija de la casa.
        // El borde de los adoquines termina al pie de la calle.
        add('alero', `M${p(-a,h)}L${p(a,h)} ${p(a,h-.43)} ${p(-a,h-.43)}Z`);
      }
    }
    const [ancho,,fondo] = CASAS[q.i];
    pared = q.x+(ancho+.62*fondo)*q.s*u;
  }
  if (inicio !== null) {
    // Redondear la base del hastial que queda al descubierto.
    const pie=(x,h)=>P([x,yg+h*u]);
    const izq=sol<0 ? inicio-1.5*u : inicio;
    const der=sol>0 ? pared+1.5*u : pared;
    add('calle', `M${pie(izq,.25)}Q${pie(inicio,-.8)} ${pie(inicio,-2.4)}L${pie(inicio,-9)} ${pie(pared,-9)} ${pie(pared,-2.4)}Q${pie(pared,-.8)} ${pie(der,.25)}Z`);
  }
}

function empedrado(add,sit){
  const {u,yg,x0,xFin}=sit;
  const fondo=sit.fondoCalle??5.6*u;
  const fin=(xFin-x0)/u,h=fondo/u;
  const m=(a,b)=>[x0+a*u,yg+b*u],{p,pol}=trazos(m,u);
  // El borde se estrecha como un camino gastado, se pierde entre
  // las matas y deja libre la bajada al río por el lado derecho.
  add('calle',`M${p(-1,.09)}L${p(fin,.09)}Q${p(fin+3.2,.6)} ${p(fin+2.85,h*.43)}L${p(fin+3.69,h*.52)}Q${p(fin+6.37,h*.57)} ${p(fin+5.8,h*.71)}L${p(fin+2.15,h*.78)}Q${p(fin+1.33,h+.75)} ${p(fin-6,h-.11)}C${p(fin*.81,h-1.14)} ${p(fin*.46,h+.28)} ${p(fin*.25,h-.24)}L${p(3,h-.49)}Q${p(-6.45,h-.61)} ${p(-3.87,h*.59)}Q${p(-4.8,.05)} ${p(-1,.09)}Z`);
  const rnd=azar(609);
  // (437) Losas en perspectiva: filas a la soga, finas junto a las casas y más grandes al acercarse. Cada una es un trazo de punta
  // redonda; tres grosores bastan y el barro de las juntas es el propio suelo.
  for(let fila=0,y=.55;y<h-.75;fila++){
    const t=y/h,alto=.44+.5*t,plano=Math.min(2,Math.floor(t*3));
    let x=.4+(fila%2)*.9+rnd()*.5;
    while(x<fin+(t>.4&&t<.7?2.4:-1.2)-6*Math.max(0,t-.8)){
      const w=(.8+.9*rnd())*(.72+.7*t);
      if(rnd()>.1) add(`losa-${plano}`,`M${p(x,y)}h${f1(w*u)}`);
      x+=w+alto*1.12;
    }
    y+=alto*1.1;
  }
  // El pasto se mete en el borde: la plaza nace del terreno en vez de flotar encima. Dos tonos, atrás y delante.
  if(h>6) for(let j=0;j<2;j++) for(let x=-3.5+j*.6;x<fin+4.6;x+=.62+rnd()*.95){
    const t=x/fin,alza=(.5+.95*rnd())*(j?1:1.35)*(t>.94||t<.08?1.5:1),inclina=(rnd()-.5)*.8;
    const base=t>.93?h*(.84-(t-.93)*1.6)+rnd()*.5:h+.35*Math.sin(x*.21)-.25+j*.5;
    add(`pasto-${j}`,`M${p(x-.34,base)}Q${p(x-.2,base-alza*.5)} ${p(x-.3+inclina,base-alza)}Q${p(x+.02,base-alza*.45)} ${p(x+.05,base-.1)}Q${p(x+.2,base-alza*.4)} ${p(x+.44+inclina*.6,base-alza*.72)}Q${p(x+.32,base-alza*.3)} ${p(x+.4,base)}Z`);
  }
  if(h>6) {
    for(const [a,b,k] of [[fin+2.44,h*.45,1.29],[fin+4.09,h*.72,.8],[fin+.45,h*.96,1.54],[fin-3.42,h*.91,.95],[fin-6.38,h*.96,.56],[2.4,h*.77,.79],[5.87,h*.86,.68]]){
      jardinera(add,(x,y)=>m(a+x*k,b+y*k),k*u,false);
    }
  }
}

// Cal, teja, cantera y azulejo. La nave se ve en escorzo, entre el frontón
// y el paso a la plaza. La puerta, los vitrales y la campana se iluminan por separado.
function iglesiaDelValle(add, x, yg, k, sol) {
  const m = planoIglesia(x, k, yg, sol), { p, pol, caja, disco, arco } = trazos(m, k);
  const ancho = 16, cx = ancho / 2, torre = -3.7;
  add('sombra', pol([-8, 0], [20.5, -2.8], [18.8, -1.2], [16, 2.2], [-8, 2.2]));
  add('ig-lado', pol([15, 0], [20.5, -2.7], [20.5, -16.3], [15, -13.6]));
  add('ig-torre-s', pol([19.6, -2.25], [20.7, -2.8], [20.7, -16.4], [19.6, -15.9]));
  // El faldón nace detrás del frontón. La cumbrera y las dos hileras
  // de tejas acaban en su propia vertiente sin atravesar la cal.
  add('ig-cupula', pol([8, -21.4], [14.15, -23], [20.7, -16], [15, -13.35]));
  add('techo-s', pol([10.1, -21.95], [14.1, -23.25], [14.75, -22.6], [10.7, -21.42]));
  add('teja', `M${p(13.25, -22.1)}L${p(19.5, -15.6)}M${p(12.13, -21.75)}L${p(18.2, -15.05)}M${p(11, -21.5)}L${p(13, -19.45)}M${p(16.35, -15.85)}L${p(17.35, -14.75)}`);

  // El remate curvo y su cornisa siguen el mismo perfil.
  const perfil = y => `M${p(0, -16.8 + y)}L${p(1.6, -16.8 + y)}Q${p(2, -19 + y)} ${p(4, -19.3 + y)}Q${p(5.1, -19.5 + y)} ${p(5.5, -21 + y)}Q${p(8, -24.3 + y)} ${p(10.5, -21 + y)}Q${p(10.9, -19.5 + y)} ${p(12, -19.3 + y)}Q${p(14, -19 + y)} ${p(14.4, -16.8 + y)}L${p(ancho, -16.8 + y)}`;
  add('ig-frente', perfil(0) + `L${p(ancho, 0)}L${p(0, 0)}Z`);
  add('ig-relieve', caja(0, -1.4, ancho, 1.4) + arco(cx, 0, 4, 10.3) + disco(cx, -15.6, 2.94));
  for (const a of [0.25, 14.65]) {
    add('ig-relieve', caja(a, -15.7, 1.1, 14.3));
    add('ig-moldura', `M${p(a - .3, -15.4)}L${p(a + 1.4, -15.4)}M${p(a - .3, -2.6)}L${p(a + 1.4, -2.6)}`);
  }
  add('ig-moldura', perfil(.65) + arco(cx, 0, 3.55, 9.7) + disco(cx, -15.6, 2.45));
  add('ig-portal', arco(cx, 0, 2.9, 8.97));
  add('ig-tablas', `M${p(cx, -8.8)}L${p(cx, 0)}M${p(5.25, -5.75)}L${p(10.75, -5.75)}M${p(5.25, -1.7)}L${p(10.75, -1.7)}`);
  add('ig-ventana', arco(3, -8.6, .9, 4.2) + arco(13, -8.6, .9, 4.2) + arco(18, -6, .8, 5.3));
  add('ig-vitrales', disco(cx, -15.6, 2.1));
  const petalo = (x, y) => disco(cx + x, -15.6 + y, .43);
  add('ig-dorado', disco(cx, -15.6, .62) + petalo(0, 1.33) + petalo(0, -1.33) + petalo(1.33, 0) + petalo(-1.33, 0) + caja(7.45, -10.6, 1.1, 1.3));

  // Jambas de piedra, cerradura, orla del vitral y dos macetas
  // a la altura del escalón. Las hojas nunca cruzan el portal.
  for(const d of [-1,1]){
    const a=cx+3.66*d;
    add('ig-dorado',caja(a-.35,-6.49,.72,.64)+disco(cx+.54*d,-3.1,.24));
    add('ig-vitrales',caja(a-.24,-5.79,.49,4.72)+caja(a-.59,-1.03,1.18,.85));
    add('ig-moldura',`M${p(a-.49,-6.67)}L${p(a+.49,-6.67)}`);
    add('ig-relieve',arco(cx+d*5,-8.17,1.25,4.95));
    add('ig-dorado',disco(cx+1.01*d,-14.55,.23)+disco(cx+1.01*d,-16.65,.23));
    jardinera(add,(x,y)=>m(cx+d*5.94+x*.88,.4+y*.88),.88*k,true);
  }
  // Torre con zócalo y cornisa, campana de bronce y cúpula de gajos.
  add('ig-torre', caja(-7.4, -25.6, 7.4, 25.6));
  add('ig-torre-s', caja(-7.4, -25.6, 1.05, 25.6));
  add('ig-relieve', caja(-7.4, -1.4, 7.4, 1.4) + caja(-7.8, -17.8, 8.2, 1) + caja(-7.9, -26, 8.4, .9));
  add('ig-moldura', `M${p(-8, -25.1)}L${p(.55, -25.1)}M${p(-7.8, -16.8)}L${p(.4, -16.8)}M${p(-7.4, -7)}L${p(0, -7)}`);
  add('ig-ventana', arco(torre, -9.4, .88, 3.95));
  add('ig-relieve',arco(torre,-18.06,2.71,6.59));
  add('ig-moldura',arco(torre,-18.11,2.42,6.33));
  add('ig-dorado',disco(torre,-4.1,1)+caja(-7.36,-16.67,7.19,.31));
  add('ig-vitrales',disco(torre,-4.1,1.36));
  add('calado',disco(torre,-4.1,.76));
  add('persiana',pol([torre,-4.84],[torre+.58,-4.1],[torre,-3.36],[torre-.58,-4.1]));
  add('ig-hueco', arco(torre, -18.2, 2.18, 6));
  add('ig-campana', `M${p(-5.1, -19.55)}Q${p(-4.66, -20)} ${p(-4.65, -21.1)}Q${p(torre, -23.6)} ${p(-2.75, -21.1)}Q${p(-2.74, -20)} ${p(-2.3, -19.55)}Z` + disco(torre, -19.18, .35));
  // Cúpula de teja sobre un tambor ochavado con linterna. Las juntas
  // siguen la curvatura y la cara opuesta queda en sombra.
  add('ig-relieve', pol([-7.75, -25.85], [-7.1, -27.25], [-.3, -27.25], [.35, -25.85])
    + caja(-4.72, -33.25, 2.04, 1.86));
  add('ig-cupula', `M${p(-7.5, -27)}Q${p(-7.23, -30.1)} ${p(-4.6, -31.77)}L${p(-2.8, -31.77)}Q${p(-.17, -30.1)} ${p(.1, -27)}Z`
    + pol([-5.03, -33.08], [torre, -34.35], [-2.37, -33.08]));
  add('techo-s', `M${p(-7.5, -27)}Q${p(-7.23, -30.1)} ${p(-4.6, -31.77)}Q${p(-5.88, -29.84)} ${p(-5.86, -27)}Z`);
  add('teja', `M${p(-7.22, -27.35)}Q${p(torre, -26.8)} ${p(-.2, -27.35)}M${p(-6.9, -28.58)}Q${p(torre, -28.13)} ${p(-.55, -28.58)}M${p(-6.05, -29.94)}Q${p(torre, -29.7)} ${p(-1.28, -29.94)}`);
  add('ig-dorado', `M${p(-3.15, -31.7)}Q${p(-1.45, -29.94)} ${p(-1.33, -27)}L${p(-2, -27)}Q${p(-2.1, -29.9)} ${p(-3.15, -31.7)}Z`
    + caja(-7.73, -26.95, 8.05, .42));
  add('ig-cruz', `M${p(torre, -31.95)}L${p(torre, -32.6)}M${p(torre, -34)}L${p(torre, -37)}M${p(torre - 1.18, -35.92)}L${p(torre + 1.18, -35.92)}`);
  // El atrio termina antes de la plaza. El sacristán se sitúa en el eje de la hoja.
  add('ig-atrio', caja(-8.1, 0, 24.5, .77) + caja(3.65, 1.18, 8.7, .54));
  add('ig-atrio-s', caja(-8.1, .77, 24.5, .41) + caja(3.65, 1.72, 8.7, .45));
  return [...m(cx, .8), 9 * k];
}

// Una glorieta octogonal. El fondo de madera en sombra tapa la terraza de
// atrás. Los arcos se abren hacia la plaza y dejan paso a la banda del domingo.
function kioskoDelValle(add, geo, sol) {
  const { k, a, kx, ky } = geo, m = (x, y) => [kx + sol * x * k, ky + y * k];
  const { p, pol, disco } = trazos(m, k);
  const b = a * .41, lado = a - .94, base = 2.1;
  add('sombra', elipse(kx - sol * .6 * k, ky + .5 * k, a * k, .92 * k));
  add('ig-atrio', pol([-lado, -.5], [-b, 0], [b, 0], [lado, -.5], [lado, -base - .4], [b, -base], [-b, -base], [-lado, -base - .4]));
  add('ig-atrio-s', pol([-lado, -.5], [-b, 0], [-b, -base], [-lado, -base - .4]) + pol([-b, 0], [b, 0], [b + .44, .98], [-b - .44, .98]));
  const fondo = pol([-lado, -10.3], [lado, -10.3], [lado, -base - .4], [b, -base], [-b, -base], [-lado, -base - .4]);
  // La falda es continua, con dos facetas y una linterna bajo el remate.
  const faldon = `M${p(-a, -9.8)}Q${p(-a * .55, -10.65)} ${p(-1, -14.1)}L${p(1, -14.1)}Q${p(a * .55, -10.65)} ${p(a, -9.8)}L${p(b, -9.16)}L${p(-b, -9.16)}Z`;
  const sombra = `M${p(-a, -9.8)}Q${p(-a * .55, -10.65)} ${p(-1, -14.1)}L${p(-.42, -14.1)}L${p(-b, -9.16)}Z`
    + pol([b, -9.16], [a, -9.8], [0, -8.45], [-a, -9.8], [-b, -9.16]) + pol([-1.35, -15.35], [0, -16.85], [1.35, -15.35]);
  const postes = [-lado, -b, b, lado];
  let madera = `M${p(-a, -9.8)}L${p(-b, -9.16)}L${p(b, -9.16)}L${p(a, -9.8)}M${p(-b, .35)}L${p(b, .35)}`;
  for (let i = 0; i < postes.length; i++) {
    const x = postes[i], y = Math.abs(x) === b ? -base : -base - .4;
    madera += `M${p(x, y)}L${p(x, -9.45)}`;
    if (!i) continue;
    const ant = postes[i - 1];
    madera += `M${p(ant, -7.05)}Q${p((x + ant) / 2, -10.5)} ${p(x, -7.05)}`;
    if (i !== 2) madera += `M${p(ant, -4.45)}L${p(x, -4.45)}M${p((x + ant) / 2, -4.45)}L${p((x + ant) / 2, -2.58)}`;
  }
  add('ig-dorado', pol([-.64, -15.35], [.64, -15.35], [.64, -14.1], [-.64, -14.1]) + disco(0, -16.7, .35) + disco(0, -7, .68));
  // Dos limatesas claras, goterones de cobre bajo el alero y la
  // lámpara suspendida del centro, que sigue el turno de los faroles.
  for(const d of [-1,1]){
    madera+=`M${p(d*.65,-14)}Q${p(d*.92,-11.83)} ${p(d*b,-9.18)}`;
    add('ig-dorado',disco(d*lado,-9.24,.39)+disco(d*b,-9.03,.39));
  }
  add('ig-dorado',pol([-.83,-6.89],[.83,-6.89],[.48,-5.8],[-.48,-5.8]));
  add('calado',disco(0,-6.67,.42));
  madera+=`M${p(0,-8.93)}L${p(0,-7.35)}`;
  return `<path class="v-ki-fondo" d="${fondo}"/><path class="v-ki-techo" d="${faldon}"/><path class="v-ki-techo-s" d="${sombra}"/><path class="v-ki-madera" d="${madera}" stroke-width="${f1(.62 * k)}"/>`;
}

// La pileta queda junto a la grada, más cerca de la cámara que los
// vecinos. También en el paisaje quieto se ve el agua. El barquito y
// las gotas usan estas mismas coordenadas en la franja animada.
function fuenteDePlaza(s) {
  const q=s.plaza;
  if(!q||!s.iglesia)return null;
  const k=s.u*Math.min(q.s,s.iglesia.s), espacio=s.fondoCalle??11*s.u;
  const z=Math.min(k,espacio/10.2);
  return [q.x-2.3*z,s.yg+Math.min(6.22*z,espacio-3.7*z),z];
}

// La arcilla comparte tinta con la teja, el agua con el vidrio azul,
// los remates con los bronces y la espuma con los calados. La pila se
// pinta en los cuatro trazos que ya existen, también sin animación.
function pila(q,add,foco) {
  if(!q)return;
  const [x,y,k]=q,m=(a,b)=>[x+a*k,y+b*k];
  const {p,pol,disco,caja}=trazos(m,k);
  add('techo-s',`M${p(-8.96,-1)}V${f1(y+.66*k)}C${p(-8.96,4.4)} ${p(8.96,4.4)} ${p(8.96,.66)}L${p(8.96,-1)}Z`
    +elipse(...m(0,-1),9.27*k,2.57*k));
  add('ig-vitrales',elipse(...m(0,-1.1),8.15*k,1.97*k));
  add('ig-dorado',pol([-2.25,-1],[-.66,-2],[-.66,-5.1],[-3.69,-7],[3.69,-7],[.66,-5.1],[.66,-2],[2.25,-1])
    +disco(0,-7.91,.82));
  let luz=elipse(...m(0,-7),3.71*k,.67*k);
  for(const l of [-1,1]){
    luz+=`M${p(0,-8)}Q${p(1.8*l,-13.7)} ${p(2.79*l,-7)}Q${p(1.71*l,-12)} ${p(0,-7.25)}Z`
      +`M${p(2.73*l,-7)}Q${p(6*l,-6.9)} ${p(6*l,-1.43)}L${p(5.56*l,-1.43)}Q${p(5.56*l,-6.4)} ${p(2.73*l,-6.45)}Z`
      +elipse(...m(l*5.8,-1.41),1.22*k,.26*k)
      +`M${p(0,.96)}Q${p(8.05*l,.84)} ${p(9.21*l,-1.33)}Q${p(8.95*l,1.42)} ${p(0,1.61)}Z`
      +`M${p(-9.2*l,-1.05)}Q${p(-8.61*l,-3.5)} ${p(0,-3.6)}Q${p(-8.09*l,-3.01)} ${p(-8.19*l,-1.05)}Z`;
  }
  for(let i=-3;i<=3;i++)luz+=caja(i*2.53-.23,1.38-i*i*.096,.48,1.5);
  add('calado',luz);
  // Se borda en las mismas tres tintas de las fachadas, también
  // cuando los efectos están en pausa y no se monta el lienzo.
  foco[1]+='M'+p(-8.8,-.2)+'Q'+p(0,3.11)+' '+p(8.8,-.2)+'L'+p(8.07,1.62)+'Q'+p(0,4.4)+' '+p(-8.07,1.62)+'Z';
  for(const i of [-1,1]){
    const a=7.87*i;
    foco[0]+=pol([a-1.32,.01],[a,.68],[a+1.32,.01],[a+1.3,1.61],[a+.48,1.32],
      [a+.63,2.41],[a,1.88],[a-.61,2.46],[a-.43,1.39],[a-1.32,1.69]);
    foco[2]+=disco(a,.92,.38);
  }
}

// La ceiba se abre en dos pisos. En los árboles de la loma el follaje
// es más redondo. Los cuatro tonos comparten la luz de la montaña.
export function follaje(x, y, rx, ry, sol, ceiba = false) {
  const p = (a,b) => P([x + sol*a*rx, y + b*ry]);
  const hoja = (a,b,r) => `M${p(a,b)}q${f1(sol*rx*r*.1)} ${f1(-ry*r)} ${f1(sol*rx*r)} ${f1(-ry*r*.65)}q${f1(-sol*rx*r*.08)} ${f1(ry*r*.87)} ${f1(-sol*rx*r)} ${f1(ry*r*.65)}Z`;
  const base = `M${p(-.81,.4)}C${p(-1.1,.38)} ${p(-1.02,-.27)} ${p(-.8,-.3)}Q${p(-.76,-.86)} ${p(-.39,-.71)}C${p(-.22,-1.21)} ${p(.15,-.88)} ${p(.18,-.84)}Q${p(.63,-1)} ${p(.71,-.44)}C${p(1,-.39)} ${p(1.12,.44)} ${p(.81,.39)}Q${p(.56,.58)} ${p(.34,.34)}Q${p(.07,.6)} ${p(-.28,.39)}Q${p(-.47,.51)} ${p(-.81,.4)}Z`;
  let media = `M${p(-.48,-.32)}Q${p(-.47,-.78)} ${p(-.11,-.69)}Q${p(.24,-1.02)} ${p(.51,-.6)}Q${p(.81,-.54)} ${p(.74,-.25)}Q${p(.94,-.23)} ${p(.94,.12)}Q${p(.81,.21)} ${p(.55,.02)}Q${p(.26,.34)} ${p(.1,-.07)}Q${p(-.18,.16)} ${p(-.26,-.25)}Z`;
  if (ceiba) media += `M${p(-.51,-.66)}Q${p(-.66,-1.1)} ${p(-.29,-1.24)}Q${p(.04,-1.85)} ${p(.42,-1.33)}C${p(.79,-1.42)} ${p(.87,-.55)} ${p(.62,-.52)}Z`;
  const luz = hoja(.26,-.42,.21) + hoja(.55,-.16,.12) + hoja(-.67,-.26,.17)
    + (ceiba ? hoja(.1,-1.11,.28) + hoja(-.28,-.95,.16) : hoja(.05,-.62,.15));
  const sombra = `M${p(-.84,.31)}Q${p(-.9,-.37)} ${p(-.62,-.18)}Q${p(-.33,-.64)} ${p(-.23,-.04)}Q${p(-.08,-.15)} ${p(.06,.22)}Q${p(-.19,.48)} ${p(-.45,.14)}Q${p(-.63,.44)} ${p(-.84,.31)}Z`;
  return {base,media,luz,sombra};
}

/**
 * El pueblo. Devuelve un solo SVG (en orden de atrás adelante): la calle y la plaza, las casas de atrás, la iglesia, las casas del
 * frente, los árboles, el pino de Navidad y el portal del nacimiento (Navidad), los faroles, los cordeles (foquitos en Navidad,
 * banderitas en las fiestas), los vecinos osos y los animales, el humo del fogón. `ventanas`: cuántas se encienden de noche (una por
 * persona). `vecinos`: el SVG de los vecinos del turno de ahora (montana.js), en su grupo `.v-vecinos`, que se rehace al cambiar de turno.
 */
export function pueblo(sit, { aportes = 0, ventanas = 0, evitar = null, vecinos = '', obras = null, tienda = false, animales = animalesPlaza(sit) } = {}) {
  const { u, yg, piezas, atras, sol } = sit;
  // Un acumulador por tono: todo el pueblo en unos pocos trazos. La fila de atrás va en los suyos (B), que se pintan antes que la
  // iglesia y que el frente: así nada de atrás queda encima de lo de delante (pulido del pueblo).
  const A = {}, B = {};
  let dest = A;
  const add = (k, d) => { dest[k] = (dest[k] ?? '') + d; };
  const sitiosVentana = [];
  const humos = [];
  const faroles = [];
  const cordeles = [];
  const foco = ['', '', ''];
  const charcos = []; // charcos de luz en el suelo (de noche): [x, y, radio]
  empedrado(add,sit);
  callejones(add,sit);
  // ---- una casa: frente (la pared larga, de cara), su hastial (al lado del astro), el tejado de teja, el alero y la puerta.
  // (Campamento 53C) Lo que cada año deja (243, 247 y 248: cielo.js, `obrasDelPueblo`): el color de las casas del frente que se pintaron,
  // la media pared del segundo día de obra (un trazo más, del color nuevo, entre las fachadas y los hastiales) y el mural de la escuela
  // en su pared lateral (de una a tres manchas planas: el sol, el volcán y el torogoz; un trazo cada una, después de los hastiales).
  const escuela = obras?.mural ? casaEscuela(sit) : null;
  // La primera fachada a pie de calle es la del hogar. El color elegido
  // solo se aplica a sus planos. Puerta, ventanas y paso quedan intactos.
  const hogar = piezas.find((p) => p.tipo === 'casa');
  let colorObra = '';
  const mural = { sol: '', volcan: '', ave: '' };
  const casa = (x, y0, s, i, fila, q = null) => {
    const c = piezasCasa(x, y0, s, i, u, sol, fila === 0 && obras ? colorCasa(i, obras) : null, fila === 1);
    add('sombra', poli(c.sombra));
    add(`frente-${c.color}`, poli(c.frente));
    add(`lado-${c.color}`, poli(c.lado));
    if (fila === 0 && obras?.obra?.casa === i && obras.obra.cap === 'media') {
      const [a, b, cc, d] = c.frente, mid = (p0, p1) => [p0[0] + (p1[0] - p0[0]) * 0.5, p0[1] + (p1[1] - p0[1]) * 0.5];
      add('obra', poli([a, mid(a, b), mid(d, cc), d]));
      colorObra = COLORES[(colorCasa(i, obras) + obras.obra.paso) % COLORES.length];
    }
    if (q && q === escuela) {
      // La pared lateral (el hastial sin su punta): de abajo cerca, abajo lejos, arriba lejos y arriba cerca; (a, b) de 0 a 1 en ella.
      const [P0, P1, P2, , P3] = c.lado, en = (a, b) => [P0[0] + (P1[0] - P0[0]) * a + (P3[0] - P0[0] + (P2[0] - P1[0] - P3[0] + P0[0]) * a) * b, P0[1] + (P1[1] - P0[1]) * a + (P3[1] - P0[1] + (P2[1] - P1[1] - P3[1] + P0[1]) * a) * b];
      const ovalo = (a, b, ra, rb) => poli(Array.from({ length: 10 }, (_, j) => en(a + ra * Math.cos((j * Math.PI) / 5), b + rb * Math.sin((j * Math.PI) / 5))));
      if (obras.mural >= 1) mural.sol = ovalo(0.3, 0.74, 0.16, 0.1);
      if (obras.mural >= 2) mural.volcan = poli([en(0.4, 0.14), en(0.94, 0.14), en(0.76, 0.5), en(0.64, 0.5)]);
      if (obras.mural >= 3) mural.ave = ovalo(0.24, 0.36, 0.1, 0.055) + poli([en(0.17, 0.33), en(0.1, 0.18), en(0.14, 0.17), en(0.22, 0.3)]);
    }
    const faldon = poli(c.techo);
    if (q && q === hogar) {
      add('hogar', poli(c.frente));
      add('cubierta', faldon);
    }
    const [X, Y] = c.frente[0], k = c.k;
    const [ancho, alto, d] = CASAS[i % CASAS.length];
    const punto = (a, b) => [X + sol * a * k, Y - b * k];
    const pt = (a, b) => P(punto(a, b));
    const tabla = (a, b, w, h) => poli([punto(a,b), punto(a+w,b), punto(a+w,b+h), punto(a,b+h)]);
    const arco = (x, r, h) => `M${pt(x-r,0)}L${pt(x-r,h-r)}C${pt(x-r,h+r*.31)} ${pt(x+r,h+r*.31)} ${pt(x+r,h-r)}L${pt(x+r,0)}Z`;
    const moldura = fila ? 'moldura' : 'calado';

    // Teja árabe. Cada canal acaba en una boca curva bajo la cornisa.
    const [izq, der, alta, baja] = c.techo;
    const interpolar = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);
    const entre = (a, b, t) => P(interpolar(a,b,t));
    const canales = Math.round((ancho + 2) / (fila ? 2.25 : 1.82));
    const paso = (der[0] - izq[0]) / canales;
    add('techo-l', faldon);
    // La sombra de las cornisas tiñe también la teja de barro oscuro.
    const tostada = fila && (c.cuatroAguas || i === 0);
    if (tostada) add('alero', faldon);
    add('techo-s', poli(c.techoS));
    add('teja', `M${P(izq)}L${P(der)}M${P(baja)}L${P(alta)}`);
    add(moldura, tabla(-1.15, alto-1.42, ancho+1.51, .23));
    for (let j = 0; j < canales; j++) {
      const t = j / canales, pie = entre(izq, der, t);
      if (j) add('teja', `M${pie}L${entre(baja, alta, t)}`);
      add('techo-s', `M${pie}q${f1(paso/2)} ${f1(k*.94)} ${f1(paso)} 0Z`);
      // Los brillos de la terraza son más espaciados. Cada uno
      // permanece dentro de su canal, lejos del respiradero.
      if (fila ? !tostada && (i+j)%3===0 : (i+j)%2) {
        const punta = (j+.23)/canales;
        const inicio = interpolar(baja,alta,punta);
        const fin = entre(inicio,interpolar(izq,der,punta),fila ? .56 : .33+.13*(j%3));
        add(moldura, `M${P(inicio)}l${f1(paso*(fila ? .27 : .23))} 0L${fin}Z`);
      }
    }
    fiestaEnAleros(foco,(a,b)=>punto(a,alto-.12-b),k,ancho,fila?1:2,fila?.49:.7);

    // Zócalo que dobla la esquina y respiradero en el hastial.
    const dx = d * .62, dy = d * .24;
    add('alero', poli(c.alero) + tabla(0,0,ancho,1.16));
    add('alero', poli([punto(ancho,0),punto(ancho+dx,dy),punto(ancho+dx,dy+1.16),punto(ancho,1.16)]));
    if (!c.cuatroAguas) {
      const centro = punto(...respiradero(ancho,alto,d));
      add('techo-s', elipse(...centro, .78*k, 1.04*k));
      add(moldura, elipse(...centro, .39*k, .61*k));
    }
    if (fila && i === 1) {
      // La maceta descansa en el peldaño del muro ocre.
      const x = ancho + dx * .48, y = dy * .48;
      const maceta = (a,b) => pt(x+a,y+b);
      add('techo-l', `M${maceta(-1.48,1.87)}L${maceta(1.48,1.87)}L${maceta(.94,.03)}L${maceta(-.94,.03)}Z`);
      add('teja', `M${maceta(-1.16,1.85)}Q${maceta(-2.98,4.14)} ${maceta(-.61,3.38)}Q${maceta(-.03,5.92)} ${maceta(.87,3.42)}Q${maceta(3.02,4.26)} ${maceta(1.15,1.85)}Z`);
      add('moldura', tabla(x-1.52,y+1.54,3.04,.36));
      for (const [a,b] of [[-.97,2.83],[.09,3.8],[1,2.76]])
        add('moldura', elipse(...punto(x+a,y+b),.34*k,.34*k));
    }
    if (c.cuatroAguas) {
      // El postigo sigue la profundidad de la pared, bajo la limatesa.
      const v = (a,b) => punto(ancho+a*dx,b+a*dy);
      add('teja', poli([v(.22,2.57),v(.76,2.57),v(.76,5.17),v(.22,5.17)]));
      add('moldura', poli([v(.16,2.1),v(.82,2.1),v(.82,2.55),v(.16,2.55)]) + poli([v(.46,2.55),v(.51,2.55),v(.51,5.17),v(.46,5.17)]));
      add('teja', `M${P(alta)}L${P(der)}M${P(alta)}L${P(c.techoS[1])}`);
    } else if (!fila && q !== escuela) {
      const ventana = (a, b) => punto(ancho+a*dx, b+a*dy);
      add('persiana', poli([ventana(.33,2.22),ventana(.68,2.22),ventana(.68,5.12),ventana(.33,5.12)]));
      add('calado', poli([ventana(.26,1.93),ventana(.75,1.93),ventana(.75,2.32),ventana(.26,2.32)]));
    }

    // Carpintería de la galería, en los mismos trazos de cada fila.
    let anterior;
    for (const [a,b] of c.postes) {
      const xPoste = Math.abs(a[0]-X)/k;
      if (fila) {
        // Las tres arcadas de cal descansan en los mismos pilares.
        add('moldura', tabla(xPoste-.27,1.4,.54,alto-2.65));
        if (anterior != null) {
          const l = anterior+.26, r = xPoste-.26;
          add('moldura', `M${pt(l,alto-1.34)}L${pt(l,4.48)}C${pt(l,7.32)} ${pt(r,7.32)} ${pt(r,4.48)}L${pt(r,alto-1.34)}Z`);
        }
        anterior = xPoste;
      } else add('poste', `M${P(a)}L${P(b)}`);
      add('techo-s', tabla(xPoste-.43,0,.86,1.47));
      add(moldura, tabla(xPoste-.53,1.29,1.06,.37));
    }
    const puerta = ancho * .42 + 1.3;
    if (fila && !c.corredor) {
      add('techo-s', tabla(puerta-1.73,0,3.46,6.13));
      add('puerta', tabla(puerta-1.33,0,2.66,5.86));
      add('moldura', tabla(puerta-1.91,6.04,3.82,.48));
    } else {
      add('techo-s', arco(puerta,1.81,6.46));
      add('puerta', arco(puerta,1.33,6));
    }
    add(moldura, tabla(puerta-.12,.12,.24,4.58) + tabla(puerta-1.29,4.48,2.58,.24));
    if (!fila) {
      add('calado', elipse(...punto(puerta+.64,2.48),.26*k,.26*k));
      add('calado', `M${pt(puerta-1,4.96)}q${f1(sol*k)} ${f1(-1.54*k)} ${f1(sol*2*k)} 0Z`);
    }
    for (const [j, v] of c.ventanas.entries()) {
      const a = Math.abs(v[0][0] - X) / k;
      add('techo-s', tabla(a-.22,2.77,2.44,3.08));
      add(moldura, tabla(a-.4,2.54,2.8,.45) + tabla(a+.91,3,.18,2.6));
      if (fila) {
        if (!c.corredor) {
          add('teja', tabla(a-.85,2.9,.63,2.85) + tabla(a+2.22,2.9,.63,2.85));
        }
        add(j === i%2 ? 'ventana' : 'puerta', poli(v));
        continue;
      }
      sitiosVentana.push({ q:v, orden:sitiosVentana.length });
      add('calado', tabla(a,4.66,2,.21));
      if ((j+i)%2) {
        add('persiana', tabla(a-.87,2.95,.64,2.75) + tabla(a+2.22,2.95,.64,2.75));
      } else {
        add('techo-l', poli([punto(a-.34,2.53),punto(a+2.34,2.53),punto(a+2,1.37),punto(a,1.37)]));
        add('persiana', `M${pt(a-.27,2.55)}Q${pt(a-1.87,4.34)} ${pt(a+.51,3.19)}Q${pt(a+.88,4.55)} ${pt(a+1.5,3.21)}Q${pt(a+3.41,4.2)} ${pt(a+2.2,2.55)}Z`);
        for (const [dx,dy] of [[-.14,3.24],[.84,3.72],[1.92,3.22]]) add('calado', elipse(...punto(a+dx,dy),.39*k,.38*k));
      }
    }
    if (!fila && c.fogon) {
      const xFogon = Math.abs(c.humo[0] - X) / k, alto = (Y - c.humo[1]) / k;
      add('puerta', tabla(xFogon - 1.04, alto - .85, 2.08, .55));
      add('calado', tabla(xFogon - .55, alto - 2.32, .31, 1.39));
      add('chimenea', poli(c.chimenea));
      humos.push([...c.humo,k]);
    }
    if (fila === 0) charcos.push(c.luzPuerta); // la luz de la puerta en la calle
    return { techo: c.frente[3], alero: c.alerosCordel };
  };
  // ---- la plaza: el empedrado, el árbol de la plaza (un mango, que en Navidad deja su sitio al pino), los faroles y el portal.
  // (Campamento 50, idea 205) El empedrado llega del atrio al final del núcleo; el núcleo (árbol, faroles, gallinas, asta y nacimiento)
  // empieza después del sitio del kiosko (`xr`). `x0` es la esquina del atrio: ahí siguen el perro echado y la cruz de mayo.
  const plaza = (q) => {
    const k = u * q.s, w = anchoNucleo(sit.forma) * k, x0 = q.x, x = q.xr ?? q.x;
    add('plaza', `M${f1(x0 - 4 * k)} ${f1(yg + 1.6 * k)}L${f1(x + w + 4 * k)} ${f1(yg + 1.6 * k)}L${f1(x + w - 1 * k)} ${f1(yg - 3.2 * k)}L${f1(x0 + 2 * k)} ${f1(yg - 3.2 * k)}Z`);
    add('plaza-borde', `M${f1(x0 + 2 * k)} ${f1(yg - 3.2 * k)}L${f1(x + w - 1 * k)} ${f1(yg - 3.2 * k)}`);
    for (const fx of lamparas(x,w,k,q)) faroles.push([fx, yg - 0.6 * k, k]);
    return { x0, cx: x + w * 0.42, w, k, alto: altoPino(q), geo: geoKiosko(sit, q) };
  };
  // ---- dibujar, de atrás adelante
  dest = B;
  for (const a of atras) casa(a.x, a.y, a.s, a.i, 1);
  // Las escaleras y los canteros enlazan los dos niveles. En la
  // terraza, las flores y los peldaños comparten trazo con las molduras.
  if (atras.length) {
    const ya = atras[0].y;
    const xa = atras[0].x - 2*u, xb = Math.max(...atras.map(a => a.x + (CASAS[a.i][0] + CASAS[a.i][2]*.62) * u*a.s)) + 2*u;
    const loma = (x,h) => P([x, ya+h*u]);
    const m = (xa+xb)/2;
    add('terraza', `M${loma(xa,-1)}Q${loma(m,-2.9)} ${loma(xb,-1)}Q${loma(xb+3*u,1.7)} ${loma(xb,6.8)}C${loma(m,5.16)} ${loma(m,11.9)} ${loma(xa,5.22)}Q${loma(xa-2*u,2.1)} ${loma(xa,-1)}Z`);
    add('alero', `M${loma(xa,2.7)}C${loma(m,5.6)} ${loma(m,1.48)} ${loma(xb,2.1)}L${loma(xb,5.3)}Q${loma(m,3.42)} ${loma(xa,3.9)}Z`);
    const arbusto = (x, h, r) => {
      const p = (a,b) => loma(x+a*r*u,h-b*r);
      add('teja', `M${p(-1.9,0)}Q${p(-2.8,1.74)} ${p(-.96,1.43)}Q${p(-.15,3.51)} ${p(.82,1.68)}Q${p(2.42,2)} ${p(1.93,.12)}Q${p(.4,-.5)} ${p(-1.9,0)}Z`);
      add('techo-l',elipse(x-.2*u*r,ya+(h-1.94*r)*u,.42*u*r,.42*u*r));
      add('moldura',elipse(x+.96*u*r,ya+(h-1.3*r)*u,.31*u*r,.31*u*r));
    };
    for (const [j,a] of atras.entries()) {
      const [w,,d] = CASAS[a.i];
      const puerta = a.x + (sol > 0 ? .42*w+1.3 : .58*w+d*.62-1.3)*u*a.s;
      arbusto(a.x-.39*u,.64,.81);
      if (j%2) arbusto(puerta+3*u,4.87,1.15);
      else arbusto(puerta-3*u,4.58,.87);
      for (let z=0; z<(j%2 ? 3 : 5); z++) {
        const h = 1.05+z*.97, x = puerta + (j%2 ? -1 : 1)*z*.61*u;
        const dx = u*(1.36+.12*z);
        add('moldura', `M${loma(x-dx,h)}L${loma(x+dx,h)} ${loma(x+dx+.22*u,h+.39)} ${loma(x-dx-.22*u,h+.39)}Z`);
      }
    }
  }
  dest = A;
  let pz = null, cruzMayo = ''; // (34) la cruz del Día de la Cruz
  const altos = [];
  for (const p of piezas) {
    if (p.tipo === 'iglesia') {
      const k = u * p.s;
      charcos.push(iglesiaDelValle(add,p.x,yg,k,sol));
      navidadAtrio(foco,planoIglesia(p.x,k,yg,sol),k);
    }
    else if (p.tipo === 'plaza') pz = plaza(p);
    else { const r = casa(p.x, yg, p.s, p.i, 0, p); altos.push(r); if (altos.length % 2 === 0 && altos.length < 6) { const [a, b] = [altos[altos.length - 2], r]; cordeles.push([a.alero[1], b.alero[0]]); } }
  }
  const kioskoV = pz ? kioskoDelValle(add, pz.geo, sol) : '';
  if (pz) {
    const { kx, ky, k } = pz.geo;
    charcos.push([kx, ky + 1.2 * k, 8 * k]);
  }
  // Las ventanas: tantas encendidas como personas con cuenta, empezando por las del frente; las demás, oscuras.
  let vent = Math.max(0, ventanas);
  for (const { q } of sitiosVentana) {
    if (vent > 0) { add('luz', poli(q)); add('halo', `M${P([(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2])}h0.01`); vent--; } else add('ventana', poli(q));
  }
  // El remate de hierro queda por debajo del umbral de la terraza.
  // La escala de la plaza puede ser menor que la de la calle.
  const alturas = [10,10.35];
  const luzPlaza = (i) => {
    const [x,y,k] = faroles[i];
    return [x,y-alturas[i]*k];
  };
  for (const [i,[fx, fy, k]] of faroles.entries()) {
    const [, centro] = luzPlaza(i);
    const {p,pol,caja,disco} = trazos((a,b)=>[fx+a*k,centro+b*k],k);
    add('sombra', elipse(fx - sol*.5*k,fy+.3*k,1.6*k,.45*k));
    charcos.push([fx,fy+.6*k,9*k]);
    add('farol-poste', `M${f1(fx)} ${f1(fy)}L${p(0,1.1)}M${p(-1.32,-.84)}L${p(1.32,-.84)}`
      + caja(-.39,alturas[i]-1.72,.78,1.72)+caja(-.75,alturas[i]-.36,1.5,.36)
      + `M${p(-.56,1.29)}L${p(.56,1.29)}`);
    add('farol-lampara',pol([-.72,1.17],[.72,1.17],[1.14,-.88],[0,-2.02],[-1.14,-.88])
      + pol([-.49,.85],[-.73,-.5],[.73,-.5],[.49,.85])+disco(0,-2.1,.31));
    add('farol-luz', `M${p(0,.5)}L${p(0,-.19)}`);
  }
  if (faroles.length >= 2) cordeles.push([luzPlaza(0),luzPlaza(1)]);
  // 232 · El cordel parte de la linterna del kiosco. Dos tramos de farol a
  // farol, sin atravesar el rosetón, las columnas ni el arco del campanario.
  if (pz && faroles.length) {
    const { kx, ky, k } = pz.geo, [fx, fy, fk] = faroles[0];
    cordeles.unshift([[kx + k, ky - 14.5 * k], [fx, fy - 11 * fk]]);
    const a = pz.geo.a-.44;
    fiestaEnAleros(foco,(x,y)=>[kx+(x-a)*k,ky+(y-9.47)*k],k,a*2,3,.63);
  }
  // Los cordeles: una catenaria entre sus dos puntos; en Navidad, foquitos de tres colores; en las fiestas, banderitas.
  const rnd = azar(61);
  const bandera = ['', '', ''];
  let cuerda = '';
  for (const [[ax, ay], [bx, by]] of cordeles) {
    const L = Math.hypot(bx - ax, by - ay), cae = Math.min(10 * u, L * 0.16), mx = (ax + bx) / 2, my = (ay + by) / 2 + cae;
    cuerda += `M${P([ax, ay])}Q${P([mx, my + cae])} ${P([bx, by])}`;
    const n = Math.max(3, Math.round(L / (3.4 * u)));
    for (let j = 1; j < n; j++) {
      const t = j / n, x = (1 - t) ** 2 * ax + 2 * (1 - t) * t * mx + t * t * bx, y = (1 - t) ** 2 * ay + 2 * (1 - t) * t * (my + cae) + t * t * by;
      foco[j % 3] += elipse(x,y+.52*u,.46*u,.55*u);
      if (j % 2) bandera[(j >> 1) % 3] += poli([[x - 1.1 * u, y], [x + 1.1 * u, y], [x, y + 2.4 * u]]);
    }
    rnd();
  }
  if (animales.perro) {
    add('animal', animales.perro.dibujo);
    add('perro-sombra', animales.perro.sombra);
  }
  // (Campamento 34) El Día de la Cruz (3 de mayo): en la plaza, una cruz de palo adornada con frutas (jocotes y mangos) y una cadena
  // de papel de colores, como se hace aquí para recibir las lluvias. Su palo queda a la izquierda del perro echado (los brazos y las
  // frutas, por encima de él) y la gente de la plaza se para delante. Se dibuja siempre y montana.js la poda los demás días.
  if (pz) {
    const k = pz.k, x = pz.x0 - 3.4 * k, y = yg + 1.6 * k, P2 = (dx, dy) => P([x + dx * k, y + dy * k]);
    const palo = `M${P2(-0.35, 0)}L${P2(0.35, 0)}L${P2(0.35, -9)}L${P2(-0.35, -9)}ZM${P2(-2.8, -6.6)}L${P2(2.8, -6.6)}L${P2(2.8, -5.9)}L${P2(-2.8, -5.9)}Z`;
    const fruta = (fx, fy, r) => `M${P2(fx - r, fy)}a${f1(r * k)} ${f1(r * k)} 0 1 0 ${f1(2 * r * k)} 0a${f1(r * k)} ${f1(r * k)} 0 1 0 ${f1(-2 * r * k)} 0`;
    const jocotes = [[-2.4, -5.3], [2.4, -5.3], [0, -9.4]].map(([fx, fy]) => fruta(fx, fy, 0.55)).join('');
    const mangos = [[-1.2, -5.4], [1.2, -5.4], [0.7, -3.6]].map(([fx, fy]) => fruta(fx, fy, 0.6)).join('');
    const cadena = `M${P2(-2.8, -6.3)}L${P2(-2, -4.6)}L${P2(-1.2, -6.2)}L${P2(-0.4, -4.6)}L${P2(0.4, -6.2)}L${P2(1.2, -4.6)}L${P2(2, -6.2)}L${P2(2.8, -4.6)}`;
    cruzMayo = `<g class="v-cruz-mayo"><path class="v-cm-palo" d="${palo}"/><path class="v-cm-cadena" d="${cadena}" stroke-width="${f1(0.5 * u)}"/><path class="v-cm-jocote" d="${jocotes}"/><path class="v-cm-mango" d="${mangos}"/></g>`;
  }
  // Fiestas patrias (13 al 15 de septiembre): la bandera azul y blanca en su asta, en la plaza.
  let patrias = '';
  if (pz) {
    const k = pz.k, ax = pz.cx + pz.w * 0.5, ay = yg - 0.4 * k, top = ay - Math.min(24, 34 * pz.alto) * k, fw = 9 * k, fh = 5.6 * k;
    const franja = (i) => `M${P([ax, top + (fh / 3) * i])}C${P([ax + fw * 0.4, top + (fh / 3) * i - 1 * k])} ${P([ax + fw * 0.6, top + (fh / 3) * i + 1 * k])} ${P([ax + fw, top + (fh / 3) * i])}L${P([ax + fw, top + (fh / 3) * (i + 1)])}C${P([ax + fw * 0.6, top + (fh / 3) * (i + 1) + 1 * k])} ${P([ax + fw * 0.4, top + (fh / 3) * (i + 1) - 1 * k])} ${P([ax, top + (fh / 3) * (i + 1)])}Z`;
    patrias = `<path class="v-patrias v-asta" d="M${P([ax, ay])}L${P([ax, top - 1.2 * k])}" stroke-width="${f1(0.6 * k)}"/><path class="v-patrias v-bandera-azul" d="${franja(0)}${franja(2)}"/><path class="v-patrias v-bandera-blanca" d="${franja(1)}"/>`;
  }
  // El pino de Navidad de la plaza y el portal del nacimiento (solo en Navidad; el CSS lo enseña).
  let navidad = '';
  if (pz) navidad = pinoPlaza(pz.cx, yg - 0.6 * pz.k, pz.k * 1.05 * pz.alto) + portal(...nacimiento(sit.plaza,pz.cx,pz.w,yg,pz.k), sol, aportes);
  // El árbol de la plaza, un maquilishuat (en febrero, todo rosado); en Navidad deja su sitio al pino.
  // (Pulido) La sombra del árbol de la plaza (o del pino) en el suelo, como la de las casas.
  if (pz) add('sombra', elipse(pz.cx - sol * 1.5 * pz.k, yg - 0.2 * pz.k, 6.4 * pz.k, 1.0 * pz.k));
  // (Campamento 50, idea 205) El árbol de la plaza es la ceiba: el tronco claro y recto, con sus gambas al pie y dos ramas tendidas, y
  // la copa ancha y chata, en dos pisos redondeados (el de arriba, más corto y hacia el astro). Cinco trazos (el maquilishuat tenía
  // seis: sus flores caídas ya no van aquí). En Navidad deja su sitio al pino, como siempre.
  const mango = pz ? (() => {
    const { x, y, rx, ry, cy } = pz.geo.ceiba, k = pz.k, c = (px, py) => [x + sol * px * k, y + py * k], yr = (cy - y) / k, R = rx / k;
    const tronco = poli([c(-3, 0.5), c(-1.6, -1.7), c(-1.1, -5.2), c(-0.8, yr), c(0.8, yr), c(1.1, -5.2), c(1.6, -1.7), c(3, 0.5), c(1.2, -0.5), c(0, 0.7), c(-1.2, -0.5)])
      + poli([c(-0.7, yr * 0.56), c(-R * 0.64, yr + 0.3), c(-R * 0.58, yr - 0.9), c(-0.6, yr * 0.72)]) + poli([c(0.7, yr * 0.48), c(R * 0.68, yr + 0.4), c(R * 0.62, yr - 0.8), c(0.6, yr * 0.66)]);
    const acc = follaje(x,cy,rx,ry,sol,true);
    return `<path class="v-ceiba-tronco v-sin-navidad" d="${tronco}"/><path class="copa v-ceiba v-sin-navidad" d="${acc.base}"/><path class="copa-media v-ceiba v-sin-navidad" d="${acc.media}"/><path class="copa-luz v-ceiba v-sin-navidad" d="${acc.luz}"/><path class="copa-sombra v-ceiba v-sin-navidad" d="${acc.sombra}"/>`;
  })() : '';
  // El humo nace a escala de la cocina, también si en diciembre el
  // nacimiento estrechó la primera casa. Una capa pequeña por chimenea.
  const humo = humos.slice(0, sit.forma === 'esc' ? 2 : 1).map(([hx, hy, k], i) => [0, 1, 2].map(j =>
    `<circle class="efecto-ambiente v-humos v-hu v-hu-${j}${i ? ' v-hu-b' : ''}" cx="${f1(hx)}" cy="${f1(hy)}" r="${f1((1.9 + j * .24) * k)}"/>`
  ).join('')).join('');
  const sw = (n) => ` stroke-width="${f1(n * u)}"`;
  const p = (clase, k, extra = '', X = A) => (X[k] ? `<path class="${clase}" d="${X[k]}"${extra}/>` : '');
  pila(fuenteDePlaza(sit),add,foco);
  const frentes = COLORES.map((c) => p(`v-frente v-c-${c}`, `frente-${c}`)).join('') + p('v-hogar', 'hogar') + (colorObra ? p(`v-frente v-c-${colorObra} v-obra`, 'obra') : '') + COLORES.map((c) => p(`v-pared-l v-c-${c}`, `lado-${c}`)).join('')
    + Object.entries(mural).map(([k, d]) => (d ? `<path class="v-mural v-mural-${k}" d="${d}"/>` : '')).join('');
  // La fila de atrás, entera y en su orden (loma, sombra, paredes, tejados, puertas y ventanas), antes que la iglesia.
  const filaAtras = p('v-terraza', 'terraza', '', B) + p('v-sombra v-sombra-atras', 'sombra', '', B) + COLORES.map((c) => p(`v-frente v-c-${c}`, `frente-${c}`, '', B)).join('') + COLORES.map((c) => p(`v-pared-l v-c-${c}`, `lado-${c}`, '', B)).join('')
    + p('v-techo-l', 'techo-l', '', B) + p('v-alero', 'alero', '', B) + p('v-techo-s', 'techo-s', '', B) + p('v-teja v-teja-atras', 'teja', sw(.21), B) + p('v-puerta', 'puerta', '', B) + p('v-ventana v-ventana-atras', 'ventana', '', B) + p('v-calado v-calado-atras', 'moldura', '', B);
  // (Campamento 53B) La bruma baja del pueblo: un jirón quieto DETRÁS de la fila de atrás (se pinta antes que ella), a la altura de
  // sus tejados: flota sobre la loma, no toca la terraza, la calle ni la plaza, y se deshace antes de los extremos del pueblo. Solo en
  // escritorio, donde el pueblo queda a la izquierda de la salida del sendero (en el teléfono y la tablet detrás de las casas están el
  // pie de la montaña y el sendero: ahí no va). Mismo degradado que la neblina del valle (`.v-mar`); su opacidad, `--v-mar`.
  const bruma = sit.forma === 'esc' && atras.length
    ? `<ellipse class="v-mar v-mar-pueblo" cx="${f1(sit.x0 + (sit.xFin - sit.x0) * 0.44)}" cy="${f1(atras[0].y - 9.5 * u)}" rx="${f1((sit.xFin - sit.x0) * 0.42)}" ry="${f1(9 * u)}"/>` : '';
  // Los árboles de aquí, detrás de las casas (campamento 22B, idea 56, ahora en el pueblo): un maquilishuat junto a la iglesia (en
  // febrero, todo rosado) y un árbol de fuego al final de la calle (en abril, rojo). Con sus flores caídas cuando florecen.
  const arbolito = (sp, x, y, r) => {
    const fuego = sp === 'fuego', rx = r * (fuego ? 1.3 : 1), ry = r * (fuego ? 0.66 : 0.86), cy = y - r * (fuego ? 1.02 : 1.25), tw = r * 0.11;
    let tronco = poli([[x - tw, y], [x + tw, y], [x + tw * 0.7, cy + ry * 0.4], [x - tw * 0.7, cy + ry * 0.4]]);
    if (fuego) tronco += poli([[x - tw * 0.5, cy + ry * 0.9], [x - rx * 0.42, cy + ry * 0.2], [x - rx * 0.36, cy + ry * 0.05], [x, cy + ry * 0.62], [x + rx * 0.4, cy + ry * 0.08], [x + rx * 0.46, cy + ry * 0.24], [x + tw * 0.5, cy + ry * 0.9]]);
    const c = follaje(x,cy,rx,ry,sol);
    const fx = x - sol * rx * 0.12, fr = rx * 0.95, fy = y + 0.5 * u;
    return `<path class="v-flores v-flores-${sp}" d="M${f1(fx - fr)} ${f1(fy)}Q${f1(fx)} ${f1(fy - 1.6 * u)} ${f1(fx + fr)} ${f1(fy)}Q${f1(fx)} ${f1(fy + 1.6 * u)} ${f1(fx - fr)} ${f1(fy)}Z"/><path class="v-ar-tronco" d="${tronco}"/>`
      + `<path class="copa v-${sp}" d="${c.base}"/><path class="copa-media v-${sp}" d="${c.media}"/><path class="copa-luz v-${sp}" d="${c.luz}"/><path class="copa-sombra v-${sp}" d="${c.sombra}"/>`;
  };
  // (Pulido del pueblo) Si el árbol del primer día está en ese sitio, el de fuego no se pone: sus dos troncos juntos se leían como una persona.
  const xFuego = Math.min(sit.xFin + 7 * u, (sit.xMaxArbol ?? Infinity)), rFuego = 6.6 * u * 1.3 + 2 * u;
  const maquiV = sit.maqui ? arbolito('maqui', sit.maqui.x, sit.maqui.y, sit.maqui.r) : ''; // (50) en la terraza de atrás
  // Si el lago acerca el flamboyán a la casa, enraíza detrás del zócalo.
  const yFuego = yg + (xFuego < sit.xFin ? -2.9 : .6)*u;
  const fuegoV = evitar && xFuego + rFuego > evitar[0] && xFuego - rFuego < evitar[1] ? '' : arbolito('fuego', xFuego, yFuego, 6.6 * u); // al final de la calle, a la vista
  if (fuegoV) add('sombra', elipse(xFuego - sol * 1.6 * u, yFuego + .3 * u, 6 * u, 1.1 * u));
  // Los charcos de luz: dos trazos (el halo ancho y el centro), sin degradados (más baratos de pintar que una elipse con degradado cada uno).
  // (437) Con degradado: la luz se deshace en el suelo en vez de terminar en un borde. Una elipse más, grande y suave, para la plaza entera.
  const luzSuelo = `<radialGradient id="v-g-luz"><stop offset="0" class="vg-l0"/><stop offset=".42" class="vg-l1"/><stop offset="1" class="vg-l2"/></radialGradient>`
    + charcos.map(([x, y, r]) => `<ellipse class="v-charco" cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 1.35)}" ry="${f1(r * .5)}"/>`).join('');
  // El suelo recibe la luz del lado del astro y se apaga hacia el otro; el canto de abajo le da grueso.
  const suelo = `<linearGradient id="v-g-suelo" x1="${sol > 0 ? 1 : 0}" y1="0" x2="${sol > 0 ? 0 : 1}" y2=".25"><stop offset="0" class="vg-s0"/><stop offset=".55" class="vg-s1"/><stop offset="1" class="vg-s2"/></linearGradient>`
    + (A.calle ? `<path class="v-calle-canto" transform="translate(0 ${f1(.8 * u)})" d="${A.calle}"/>` : '') + p('v-calle', 'calle') + [0, 1, 2].map((j) => p(`v-losa v-losa-${j}`, `losa-${j}`, sw(.42 + .2 * j))).join('')
    // Lo que está más cerca de quien mira queda en penumbra; junto a las casas llega la luz de las ventanas.
    + (A.calle ? `<linearGradient id="v-g-penumbra" x1="0" y1="0" x2="0" y2="1"><stop offset=".18" class="vg-p0"/><stop offset="1" class="vg-p1"/></linearGradient><path fill="url(#v-g-penumbra)" d="${A.calle}"/>` : '')
    + p('v-pasto', 'pasto-0') + p('v-pasto v-pasto-1', 'pasto-1');
  return `<g class="v-canton v-pueblo" aria-hidden="true">${suelo}${p('v-plaza', 'plaza')}${p('v-plaza-borde', 'plaza-borde', sw(0.5))}${luzSuelo}${p('v-sombra', 'sombra')}${p('v-sombra v-sombra-perro', 'perro-sombra')}${bruma}${filaAtras}${maquiV}${fuegoV}`
    + `${p('v-ig-lado', 'ig-lado')}${p('v-ig-cupula', 'ig-cupula')}${p('v-ig-frente', 'ig-frente')}${p('v-ig-torre', 'ig-torre')}${p('v-ig-relieve', 'ig-relieve')}${p('v-ig-torre-s', 'ig-torre-s')}${p('v-ig-atrio', 'ig-atrio')}${p('v-ig-atrio-s', 'ig-atrio-s')}${p('v-ig-moldura', 'ig-moldura', sw(0.45))}${p('v-ig-cruz', 'ig-cruz', sw(0.55))}`
    + `${frentes}${p('v-alero', 'alero')}${p('v-techo-l', 'techo-l')}${p('v-hogar-cubierta', 'cubierta')}${p('v-techo-s', 'techo-s')}${p('v-teja', 'teja', sw(0.33))}${p('v-chimenea', 'chimenea')}${p('v-poste', 'poste', sw(0.55))}${kioskoV}`
    + `${p('v-puerta', 'puerta')}${p('v-ig-hueco', 'ig-hueco')}${p('v-ig-portal', 'ig-portal')}${p('v-ig-campana', 'ig-campana')}${p('v-ig-ventana', 'ig-ventana')}${p('v-ig-tablas', 'ig-tablas', sw(.35))}${p('v-ig-vitrales', 'ig-vitrales')}${p('v-ig-dorado', 'ig-dorado')}<path class="v-ventana" d="${A.ventana ?? ''}"/><path class="v-luz" d="${A.luz ?? ''}"/><path class="v-halo" d="${A.halo ?? ''}"${sw(4.2)}/>`
    + p('v-persiana', 'persiana') + p('v-calado', 'calado')
    + `${portadas(tienda)}${mango}`
    + `<path class="v-cordel" d="${cuerda}"${sw(.3)}/>${[1,0,2].map(j=>`<path class="v-navidad v-foco v-foco-${j}" d="${foco[j]}"/>`).join('')}`
    + `${p('v-farol-poste', 'farol-poste', sw(.55))}${p('v-farol-lampara', 'farol-lampara')}${p('v-farol-luz', 'farol-luz', sw(1.1))}`
    + `${navidad}${bandera.map((d, j) => `<path class="v-fiesta v-band v-band-${j}" d="${d}"/>`).join('')}`
    // Un lugar estable en la pared. Solo el turno a la vista pide la ilustración del puesto.
    + `${patrias}${cruzMayo}${tienda ? '<use class="v-tiendita"/>' : ''}<g class="v-vecinos">${vecinos}</g>${p('v-animal', 'animal')}${animales.corral}${humo}</g>`;
}

/** 234 · Ramas que se solapan, guirnaldas en dos senos y adornos que
 * comparten tinta con los regalos. El remate cabe en los 32.2 u de la copa. */
export function pinoPlaza(x, y, k) {
  const m = (px,py) => [x + px*k, y + py*k];
  const { p, pol, caja, disco } = trazos(m,k);
  let sombra = '', luz = '', guirnalda = '';
  const focos = ['', '', ''], esferas = ['', ''];
  // La base de cada rama ondula sobre la siguiente, con puntas a los lados.
  const pisos = [[-3,12,9.2],[-10.3,11,7.8],[-17.1,9.5,6.1],[-23.1,7.8,4.3]];
  for (const [i,[b,h,w]] of pisos.entries()) {
    const q = (a,t) => p(a*w,b+t*h);
    sombra += `M${q(0,-1)}Q${q(-.44,-.28)} ${q(-1,0)}Q${q(-.79,.08)} ${q(-.59,.01)}L${q(-.7,.13)}Q${q(-.2,.05)} ${q(0,.13)}Q${q(.29,.06)} ${q(.69,.13)}L${q(.61,.01)}Q${q(.83,.1)} ${q(1,0)}Q${q(.43,-.29)} ${q(0,-1)}Z`;
    luz += `M${q(0,-.94)}Q${q(.39,-.36)} ${q(.94,-.02)}L${q(.6,-.09)}L${q(.63,.01)}Q${q(.48,-.05)} ${q(.06,.035)}L${q(.18,-.16)}L${q(-.14,-.14)}L${q(.16,-.37)}L${q(-.04,-.34)}Z`;
    // Luces en las puntas, separadas de las bolas y sus reflejos.
    guirnalda += `M${q(-.7,-.26)}Q${q(-.26,.055)} ${q(0,-.23)}Q${q(.26,.045)} ${q(.7,-.26)}`;
    const n = 7-i;
    for (let j=0;j<n;j++) {
      const t = (j+.42)/n, a = (t-.5)*1.52;
      const cy = b-h*(.27 + .21*Math.sin((t+.05)*Math.PI) + (j%2 ? -.03 : .035));
      focos[(i+j)%3] += punto(m(w*a,cy));
    }
    for (const [j,a] of [-.48,.02,.48].entries()) {
      const cx = a*w, cy = b-(j === 1 ? .185 : .078)*h, r = .85-.07*i;
      esferas[(i+j)%2] += disco(cx,cy,r);
      focos[2] += punto(m(cx+.18,cy-.23));
    }
  }
  const tronco = caja(-1,-3,2,3) + caja(-6.1,-.8,11.3,.82);
  esferas[0] += caja(-5.8,-3.5,3.6,3.3) + caja(3.9,-2.6,2.8,2.6);
  esferas[1] += caja(-4.3,-3.6,.54,3.55) + caja(-6,-3.1,4,.53) + caja(1.24,-4,3.03,4) + caja(5.2,-2.7,.45,2.7);
  const lazo = `M${p(0,-30.8)}Q${p(-3.7,-33.6)} ${p(-3,-29.6)}Q${p(-1.9,-28.8)} ${p(0,-30.3)}Q${p(3.7,-28)} ${p(3,-31.9)}Q${p(2.6,-32.4)} ${p(0,-30.8)}Z`
    + pol([-.5,-30.9],[-2.2,-27.2],[-1.4,-27.5],[-1,-27],[-.1,-30],[1.1,-27.3],[1.35,-28.1],[2.3,-27.8],[.6,-30.8])
    + caja(2.44,-4.1,.57,4.16) + caja(1.13,-3.1,3.31,.46);
  focos[2] += punto(m(0,-30.65));
  esferas[1] += disco(0,-30.57,.53);
  // La cinta de los paquetes de la base queda delante de la bola más baja.
  esferas[1] += caja(-5.54,-2.73,3.28,.23);
  const nav = 'v-navidad v-pino-nav';
  return `<path class="${nav} v-pn-tronco" d="${tronco}"/>`
    + `<path class="${nav} v-pn" d="${sombra}"/><path class="${nav} v-pn-l" d="${luz}"/><path class="${nav} v-pn-guirnalda" d="${guirnalda}" stroke-width="${f1(.34*k)}"/>`
    + esferas.map((d,i)=>`<path class="${nav} v-pn-esfera v-pe-${i}" d="${d}"/>`).join('')
    + `<path class="${nav} v-pn-lazo" d="${lazo}"/>`
    + focos.map((d,i)=>`<path class="${nav} v-pn-foco v-pf-${i}" d="${d}" stroke-width="${f1((i===2 ? .75 : .94)*k)}"/>`).join('');
}

/**
 * El portal del nacimiento: una champa de palma sobre dos horcones, con la Virgen arrodillada, San José con su vara, el niño en el
 * pesebre (la luz sale de ahí), el buey y el burrito. Siluetas contra su luz cálida; de noche, con su halo.
 */
export function portal(x, y, k, sol = 1, aportes = 0) {
  const m = (px, py) => [x + sol * px * k, y + py * k];
  const { p, pol, caja, disco } = trazos(m,k);
  let techo = pol([-10,-10],[-9.36,-11.3],[-.75,-14.7],[0,-14.94],[9.1,-11.55],[10,-10],[9.3,-10.2],[8.79,-9.7],[.1,-12.78],[-9.29,-9.4]);
  const palma = Array.from({length:15},(_,i)=>{
    const a=i*1.19-8,b=-14.25+Math.abs(a)*.39;
    return `M${p(a,b)}L${p(a+.45,b+1.76+i%2*.32)}`;
  }).join('');
  let horcones = caja(-8.3,-10.8,1,10.9)+caja(7.3,-10.8,1,10.9)
    + pol([-8,-6.31],[-4.24,-11.3],[-5.7,-11.3],[-7.7,-8.5])
    + pol([8,-6.31],[4.24,-11.3],[5.7,-11.3],[7.7,-8.5])
    + caja(-9,-.55,18,.86)+caja(-.6,-14.18,1.2,2.1);
  const fondo = pol([-7.6,0],[7.6,0],[7.6,-10.24],[0,-13.02],[-7.6,-10.24]);
  // Siluetas de madera recortada, a contraluz del pesebre.
  let figuras = `M${p(-5.73,0)}Q${p(-5.94,-3)} ${p(-4.58,-5.29)}Q${p(-4.33,-7.63)} ${p(-2.91,-6.24)}Q${p(-2.2,-5.52)} ${p(-3.01,-4.7)}L${p(-1.55,-3.2)}Q${p(-2.22,-2.45)} ${p(-3.03,-3.3)}Q${p(-3.67,-1.64)} ${p(-1.87,-.44)}L${p(-1.99,0)}Z`
    + disco(3.63,-7.02,1) + `M${p(1.89,0)}L${p(2.76,-3.66)}L${p(1.76,-3.91)}Q${p(3.27,-7.24)} ${p(4.4,-5.99)}L${p(5.18,.07)}Z`
    + caja(5.25,-7.77,.32,7.77) + `M${p(5.25,-7.73)}Q${p(6,-9.43)} ${p(6.48,-7.64)}L${p(6.08,-7.55)}Q${p(5.77,-8.51)} ${p(5.55,-7.46)}Z`
    + pol([-1.9,-2.1],[1.95,-2.1],[1.27,-.8],[1.64,0],[1.05,0],[.4,-.52],[-.39,-.52],[-1,0],[-1.6,0],[-1.3,-.78])
    + pol([-8.94,0],[-9.2,-3.3],[-10.22,-4.05],[-9.89,-4.42],[-8.87,-4.07],[-8.2,-5.27],[-7.67,-4.02],[-6.47,-3.52],[-6.82,-2.71],[-7.63,-2.76],[-7.81,0])
    + pol([7.44,0],[7.87,-2.87],[6.44,-3.31],[6.14,-4.21],[7.5,-4.92],[7.37,-6.38],[8.07,-5.47],[8.93,-6.28],[8.88,-4.65],[9.22,0]);
  let nino = `M${p(-1.17,-2.86)}Q${p(.86,-2.23)} ${p(1.45,-2.94)}M${p(-1.16,-2.98)}h.01M${p(0,-7.26)}L${p(0,-11.37)}M${p(-1.54,-9.28)}L${p(1.54,-9.28)}M${p(-.91,-10.22)}L${p(.91,-8.34)}M${p(.91,-10.22)}L${p(-.91,-8.34)}`;
  // Los ocho aportes van tallados en la fachada. Los vecinos pasan
  // delante de ellos incluso si el sol invierte la escena. El lienzo
  // superior solo lleva la luz de la estrella y del recorrido.
  if(aportes>=1)for(let j=-4;j<=4;j++){
    const px=j*1.53;
    techo+=pol([px,.21],[px+.46,-.68],[px+.38,.02],[px+1.24,-.46],[px+.69,.42]);
  }
  if(aportes>=2)nino+='M'+p(-6.76,-8.31)+'L'+p(0,-11.99)+' '+p(6.76,-8.31);
  if(aportes>=3)techo+=pol([-1.95,-2.24],[0,-1.84],[1.95,-2.24],[1.44,-1.51],[-1.47,-1.51]);
  if(aportes>=4){
    techo+=pol([-8.82,-3.71],[-7.78,-4.25],[-6.91,-3.35],[-7.23,-3.01],[-8.04,-3.37],[-8.51,-1.89]);
    nino+='M'+p(-7.98,-3.63)+'h.01';
  }
  if(aportes>=5){
    techo+=pol([7.43,-4.41],[8.23,-4.84],[8.65,-3.46],[8.05,-2.12],[7.43,-3.13],[6.66,-3.58]);
    nino+='M'+p(7.62,-3.97)+'h.01';
  }
  if(aportes>=6)for(const i of [-1,1]){
    const a=10.37*i;
    figuras+=disco(a,-4.94,.94)+pol([a-.57,-4.37],[a+.57,-4.37],[a+1.17,-.37],[a-1.17,-.37]);
    horcones+=caja(a+i*1.41,-5.07,.31,5.07);
    techo+=disco(a-i*.17,-4.85,.62)+pol([a-.69,-4.03],[a+.73,-4.15],[a+.6,-3.51],[a-.91,-3.28]);
  }
  const mantos=aportes>=7?'<path class="v-navidad v-belen-mantos" fill="#328883" d="'
    +'M'+p(2.38,-.58)+'Q'+p(3.17,-6.77)+' '+p(4.23,-5.73)+'L'+p(4.77,-.59)+'Z'
    +'M'+p(-5.31,-.71)+'Q'+p(-4.73,-5.58)+' '+p(-3.94,-4.68)+'L'+p(-3.17,-1.48)+' '+p(-2.26,-.74)+'Z"/>':'';
  if(aportes>=7)techo+=pol([2.68,-3.18],[4.47,-3.61],[4.49,-3.22],[2.61,-2.81]);
  if(aportes>=8)nino+='M'+p(-1.48,-13.51)+'L'+p(1.48,-13.51)+'M'+p(0,-15.18)+'L'+p(0,-11.85);
  return `<circle class="v-navidad v-belen-halo" cx="${f1(x)}" cy="${f1(y - 4 * k)}" r="${f1(15 * k)}" fill="url(#m-farol)"/>`
    + `<path class="v-navidad v-belen-fondo" d="${fondo}"/><path class="v-navidad v-belen-horcon" d="${horcones}"/><path class="v-navidad v-belen-figuras" d="${figuras}"/>`
    + mantos + `<path class="v-navidad v-belen-nino" d="${nino}" stroke-width="${f1(.74 * k)}"/><path class="v-navidad v-belen-techo" d="${techo}"/><path class="v-navidad v-belen-palma" d="${palma}" stroke-width="${f1(0.4 * k)}"/>`;
}

/**
 * El llano del valle: el suelo donde viven el pueblo y el lago, delante del pie de la montaña. En el teléfono y la tablet es la franja
 * de abajo (de la salida al borde); en escritorio y acostado, una loma suave a la izquierda de la salida. Con su degradado (luz arriba,
 * más hondo abajo) y un filo de luz en su borde. El color de la época (verde o dorado) lo pone el CSS.
 */
function tramosLlano({ W, H, forma, by, bx }) {
  const lado = forma === 'esc' || forma === 'acostado';
  const top = lado ? Math.min(by - 4, H * (forma === 'esc' ? 0.71 : 0.74)) : by + 8;
  // Curvas cuadráticas [inicio, control, fin] del borde, de izquierda a derecha.
  return lado ? [[[-10, top], [bx * 0.55, top - 10], [bx + 30, by + 8]], [[bx + 30, by + 8], [bx + 120, by + 16], [W + 10, by + 22]]] : [[[-10, top + 6], [W * 0.42, top - 8], [W + 10, top + 4]]];
}
/** El borde del llano como polilínea (cada 6 px): lo usan el bosque, que crece en él, y el primer plano. */
export function bordeLlano(geo) {
  const out = [];
  for (const [a, c, b] of tramosLlano(geo)) {
    for (let t = 0; t <= 1; t += 1 / 40) { const v = 1 - t; out.push([v * v * a[0] + 2 * v * t * c[0] + t * t * b[0], v * v * a[1] + 2 * v * t * c[1] + t * t * b[1]]); }
  }
  return out;
}
/** La y del borde del llano en una x. */
export function enBorde(borde, x) {
  if (x <= borde[0][0]) return borde[0][1];
  for (let i = 1; i < borde.length; i++) if (x <= borde[i][0]) { const [x0, y0] = borde[i - 1], [x1, y1] = borde[i]; return y0 + ((y1 - y0) * (x - x0)) / Math.max(1e-6, x1 - x0); }
  return borde[borde.length - 1][1];
}
export function llano(geo) {
  const { W, H } = geo, tr = tramosLlano(geo), top = Math.min(...tr.map((q) => Math.min(q[0][1], q[1][1], q[2][1])));
  const borde = `M${P(tr[0][0])}${tr.map(([, c, b]) => `Q${P(c)} ${P(b)}`).join('')}`;
  return `<g class="v-llano-g" aria-hidden="true"><linearGradient id="m-v-llano" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(top)}" x2="0" y2="${f1(H)}"><stop offset="0" class="vll-0"/><stop offset="0.5" class="vll-1"/><stop offset="1" class="vll-2"/></linearGradient>`
    + `<path class="v-llano" d="${borde}L${f1(W + 10)} ${f1(H + 10)}L-10 ${f1(H + 10)}Z" fill="url(#m-v-llano)"/><path class="v-llano-filo" d="${borde}"/></g>`;
}

// Una parcela baja no admite cafetos y una orilla estrecha puede quedar
// sin árboles. No crear trazos vacíos ni animaciones para esas plantas.
function trazoValle(clase, d, ancho) {
  if (!d) return '';
  const grosor = ancho == null ? '' : ` stroke-width="${f1(ancho)}"`;
  return `<path class="${clase}" d="${d}"${grosor}/>`;
}

/**
 * Los campos del llano: parcelas en perspectiva (verde tierno, verde hondo y la del color de la época), separadas por setos de matas,
 * entre el bosque del pie de la montaña y el pueblo. Una de ellas es la milpa (devuelve su sitio). De `x0` a `x1`.
 */
export function campos({ borde, yAbajo, x0 = -6, x1, k = 1, vx, evitar = null, ancho = Infinity, techoPueblo = -Infinity, lago = null }) {
  const rnd = azar(83);
  const semillas = azar(301), ramas = azar(532), hojas = azar(110);
  let flores = '', espigas = '';
  let ribazos = '', reflejos = '', cafeto = '', brotes = '', cerezas = '', mangos = '', mangoSol = '', fruta = '';
  const plantas = azar(733);
  const tono = ['', '', '', ''];
  let surco = '', copa = '', copaL = '', tronco = '', loma = '';
  // Franjas que siguen el terreno (lomas suaves): cada franja ondula a su ritmo; entre una y otra, una hilera de árboles.
  const fr = [0, 0.36, 0.68, 1], fase = [0, 1.7, 3.1, 4.4];
  const yF = (j, x) => { const t = enBorde(borde, x) + 4 * k; return t + (yAbajo - t) * fr[j] + (j && j < 3 ? Math.sin(x / (70 * k) + fase[j]) * 5 * k : 0); };
  const curva = (j, a, b) => { const out = []; for (let x = a; x <= b + 0.1; x += Math.max(6, (b - a) / 5)) out.push([x, yF(j, x)]); return out; };
  const inclina = (x, j) => x + (x - vx) * 0.22 * fr[j];
  let milpa = null, mejor = -1;
  for (let j = 0; j < 3; j++) {
    let a = x0;
    while (a < x1) {
      const b = Math.min(x1 + 8, a + (40 + rnd() * 60) * k);
      const arriba = curva(j, a, b).map(([x, y]) => [inclina(x, j), y]), abajo = curva(j + 1, a, b).map(([x, y]) => [inclina(x, j + 1), y]);
      const t = Math.floor(rnd() * 4);
      tono[t] += poli([...arriba, ...abajo.reverse()]);
      // Bandas de sembrado en perspectiva. La luz cambia con el viento,
      // pero las raíces se quedan entre las dos curvas de su parcela.
      for (let x = a + 3 * k; x < b - 3 * k; x += (3 + 7 * semillas()) * k) {
        const u = 0.12 + semillas() * 0.76;
        const alto = yF(j + 1, x) - yF(j, x);
        if (alto < 5 * k) continue;
        const cx = inclina(x, j) * (1 - u) + inclina(x, j + 1) * u;
        const cy = yF(j, x) + u * alto;
        const h = (0.68 + 0.16 * j + 0.62 * hojas()) * k;
        if (t === 0 || t === 1) {
          // Dos hojas en el mismo plano que el seto y la flor a contraluz.
          const tallo = cy + h;
          copa += poli([[cx, tallo], [cx - 2 * h, cy - h], [cx - 0.5 * h, cy - 0.6 * h], [cx, cy], [cx + 2 * h, cy - 0.7 * h], [cx + h, cy + 0.7 * h]]);
          flores += elipse(cx, cy - 0.82 * h, 0.93 * h, 0.84 * h);
        } else {
          // Al mover el sol, el brillo se desplaza por encima del surco.
          espigas += poli([[cx - 1.8 * h, cy], [cx + 0.5 * h, cy - 2 * h], [cx, cy - 0.46 * h], [cx + 2.6 * h, cy - 1.32 * h], [cx + h, cy]]);
        }
      }
      // Surcos: en las parcelas aradas y en las de la época, rayas que siguen la loma.
      if (t >= 2) for (const s of [0.35, 0.7]) surco += `M${curva(j, a + 3 * k, b - 3 * k).map(([x, y]) => P([x + (x - vx) * 0.22 * (fr[j] + (fr[j + 1] - fr[j]) * s), y + (yF(j + 1, x) - y) * s])).join('L')}`;
      // Hileras cortas de siembra que se abren hacia la cámara.
      if (t < 2) {
        for (let x = a + 6 * k; x < b - 3 * k; x += (8 + 3 * j) * k) {
          const y = yF(j, x), alto = yF(j + 1, x) - y;
          if (alto < 8 * k) continue;
          const px = inclina(x, j), salida = inclina(x, j + 1) - px;
          surco += `M${P([px + salida * 0.11, y + alto * 0.11])}q${P([salida * 0.6 - k, alto * 0.46])} ${P([salida * 0.8, alto * 0.77])}`;
        }
      }
      // Las curvas de nivel se desplazan con el punto de fuga. Los dos tonos
      // hacen legible la separación entre hileras, incluso en la estación seca.
      const atajo = (x, q) => [inclina(x, j) + (inclina(x, j + 1) - inclina(x, j)) * q,
        yF(j, x) + (yF(j + 1, x) - yF(j, x)) * q];
      const altura = yF(j + 1, (a + b) / 2) - yF(j, (a + b) / 2);
      if (altura > 9 * k) {
        const n = Math.min(7, Math.max(2, Math.floor(altura / (4.7 * k))));
        const cafe = j === 0 && (a < x0 + k || t === 1) || j === 1 && t === 3;
        for (let i = 0; i < n; i++) {
          const q = (i + .42) / n, h = (1.2 + (j + q) * .64) * k;
          const trazo = curva(j, a + 2 * k, b - 2 * k).map(([x]) => atajo(x, q));
          if (trazo.length < 2) continue;
          const arriba = trazo.map(([x, y]) => [x + .3 * h, y - .55 * h]);
          const abajo = trazo.map(([x, y]) => [x - .23 * h, y + .48 * h]);
          ribazos += poli([...trazo, ...abajo.reverse()]);
          reflejos += poli([...arriba, ...trazo.reverse()]);
          if (!cafe || i % 2) continue;
          for (let x = a + 4 * k; x < b - 2 * k; x += (6 + plantas() * 3) * k) {
            const [u, fila] = atajo(x, q);
            const v = fila + (plantas() - .5) * 1.6 * k, r = (1.26 + plantas() * 1.25 + j * .25) * k;
            cafeto += elipse(u, v, 2.05 * r, r) + elipse(u - .65 * r, v - r * .54, r * .89, r);
            brotes += elipse(u + r * .85, v - .55 * r, .94 * r, .62 * r);
            if (plantas() < .65) cerezas += elipse(u + r * .36, v - .5 * r, .52 * k, .67 * k);
          }
        }
      }
      // La milpa: la parcela de delante más ancha. (Pulido del paisaje bajo) Con `evitar` (el pueblo, [x0, x1]), primero las de delante
      // que quedan fuera de él y dentro de la pantalla; si no hay, una de la franja de atrás que quede entera por encima de sus tejados
      // (`techoPueblo`, al pie del bosque); si tampoco, no hay milpa en ese tamaño. Detrás de las casas, sus matas salían entre los
      // tejados y bajo la calle parecían una cerca. Solo elige: no gasta azar (los campos se ven igual).
      // El trozo de la parcela donde puede ir: dentro de la pantalla y fuera del pueblo (el mayor de los dos lados); `crudo` deshace la
      // inclinación de la franja para medir su alto en ese trozo.
      const A = inclina(a, j), B = inclina(b, j), crudo = (X) => (X + vx * 0.22 * fr[j]) / (1 + 0.22 * fr[j]);
      let lados = [[Math.max(A, 2), Math.min(B, ancho - 2)]];
      for (const [e0, e1] of evitar ? (Array.isArray(evitar[0]) ? evitar : [evitar]) : []) lados = lados.flatMap(([s0, s1]) => [[s0, Math.min(s1, e0)], [Math.max(s0, e1), s1]]).filter(([s0, s1]) => s1 > s0);
      const [sa, sb] = evitar ? lados.reduce((u, s) => (s[1] - s[0] > u[1] - u[0] ? s : u), [0, 0]) : [A, B];
      const ra = crudo(sa), rb = crudo(sb), ya = Math.max(yF(j, ra), yF(j, rb)), yb = Math.min(yF(j + 1, ra), yF(j + 1, rb));
      // Ni en el lago: sus matas (unas 11 unidades de alto) no pueden subir hasta el agua.
      const enLago = (x0l, x1l) => lago && x0l < lago[2] + 4 && x1l > lago[0] - 4 && ya - 11 * k < lago[3] + 2 && yb > lago[1];
      const ancha = sb - sa >= 26 * k;
      // Primero un trozo fuera del pueblo (mejor delante); si no, la parcela entera de atrás que quede por encima de sus tejados.
      const sobre = evitar && j === 0 && Math.max(yF(1, a), yF(1, b)) < techoPueblo && A >= 2 && B <= ancho - 2 && !enLago(A, B);
      const valor = !evitar ? (j === 2 ? b - a : -1) : ancha && !enLago(sa, sb) ? (sb - sa) + [1e4, 2e4, 3e4][j] : sobre ? (B - A) + 5e3 : -1;
      if (valor > mejor) {
        mejor = valor;
        const [x0m, x1m] = !evitar || !(ancha && !enLago(sa, sb)) ? [A, B] : [sa, sb], y0m = Math.max(yF(j, crudo(x0m)), yF(j, crudo(x1m))), y1m = Math.min(yF(j + 1, crudo(x0m)), yF(j + 1, crudo(x1m)));
        milpa = { x: x0m + 3 * k, y: y0m + 2 * k, w: x1m - x0m - 8 * k, h: Math.max(8 * k, y1m - y0m - 4 * k), caida: 0 };
      }
      a = b;
    }
    // La loma de esta franja: un filo de luz en su borde de arriba.
    if (j) loma += `M${curva(j, x0, x1).map(([x, y]) => P([inclina(x, j), y])).join('L')}`;
    // La hilera de árboles del lindero (redondos, con su lado de luz).
    if (j) {
      for (let x = x0 + rnd() * 20 * k; x < x1; x += (11 + rnd() * 16) * k) {
        if (rnd() < 0.3) continue;
        const cx = inclina(x, j), cy = yF(j, x) - 1 * k, r = (3 + rnd() * 1.8) * k * (0.8 + fr[j] * 0.35);
        const alto = ramas() > 0.68, lado = ramas() > 0.5 ? 1 : -1;
        if (!alto && plantas() < .44) {
          const copaY = cy - r * 1.45;
          for (const [dx, dy, radio] of [[-.88, -.1, 1], [.75, -.28, 1.13], [0, -.99, .89]]) {
            const u = cx + r * dx, v = copaY + r * dy, radioX = r * radio;
            mangos += elipse(u, v, radioX, .98 * radioX);
            mangoSol += elipse(u + .24 * r, v - r * .34, radioX * .72, radioX * .58);
            fruta += elipse(u + .54 * r, v + r * .22, .2 * r, .32 * r);
          }
          // El tronco comparte un trazo sin relleno con la arboleda.
          // Una sola raíz y dos ramas, sin el triángulo hueco al pie.
          const p = (a, b) => P([cx+lado*a*r, cy+b*r]);
          tronco += `M${p(0,.82)}Q${p(.14,.27)} ${p(-.04,-.15)}L${p(-.86,-1.23)}M${p(-.04,-.15)}L${p(.73,-1.31)}`;
          surco += `M${p(-.92,.86)}l${P([lado*r*1.62,-r*.04])}`;
          continue;
        }
        const h = alto ? 2.15 : 1.18, pico = cy - (h - 1.2) * r;
        tronco += `M${P([cx, cy + 1.1 * r])}L${P([cx, pico])}l${P([lado * r * 0.73, -0.77 * r])}`;
        surco += `M${P([cx, cy + r])}l${P([-1.35 * r, 0.21 * r])}`;
        // Unas copas se abren en abanico y otras suben en punta. El
        // generador de ramas es independiente de las parcelas y la milpa.
        const grupo = alto ? [[-0.43, -0.4, 0.68], [0.55, -0.15, 0.71], [0.04, -1.17, 0.79]]
          : [[-0.78, -0.27, 0.73], [0.75, -0.1, 0.83], [-0.09, -0.79, 1.05]];
        for (const [u, v, tam] of grupo) {
          const px = cx + lado * u * r, py = pico + v * r, rx = r * tam, ry = rx * (alto ? 1.48 : 0.93);
          copa += elipse(px, py, rx, ry);
          copaL += elipse(px + r * 0.18, py - ry * 0.26, rx * 0.76, ry * 0.63);
        }
      }
    }
  }
  // (Campamento 53A) Aquí no hay neblina: los velos del 22B (y el montículo que se probó en su lugar) quedaban montados sobre el pueblo.
  // La del valle va detrás de la montaña (arte-valle.js: marDeNiebla) y el pueblo se ve limpio delante de ella.
  const svg = tono.map((d, i) => trazoValle(`v-parc v-parc-${i}`, d)).join('')
    + trazoValle('v-surco', surco, 0.8 * k) + trazoValle('v-loma-campo', loma, 1.1 * k)
    + trazoValle('v-ribazo', ribazos) + trazoValle('v-ribazo-sol', reflejos)
    + trazoValle('v-cafetal', cafeto) + trazoValle('v-brote', brotes) + trazoValle('v-cerezas', cerezas)
    + trazoValle('v-vereda', loma, k * 3.1) + trazoValle('v-vereda-sol', loma, k * 1.3)
    + trazoValle('v-espigas', espigas) + trazoValle('v-floracion', flores)
    + trazoValle('v-arbolito-tronco', tronco, 0.9 * k) + trazoValle('v-arbolito', copa) + trazoValle('v-arbolito-l', copaL)
    + trazoValle('v-mango', mangos) + trazoValle('v-mango-sol', mangoSol) + trazoValle('v-mango-fruta', fruta);
  return { svg, milpa: evitar && mejor < 0 ? null : milpa };
}

/**
 * La ladera baja de la montaña (antes, una masa casi vacía): claros de pasto, bosquecillos de pinos con su lado de luz y peñas
 * facetadas, todo lejos del sendero y de los campamentos con sus rótulos (`cajas`). Más grande y más denso cuanto más abajo
 * (perspectiva). Va en `#m-v-ladera` (recortado por la silueta), detrás de la nieve, del sendero y de los campamentos. Estático:
 * unos pocos trazos por tono. `L`/`R`: las siluetas izquierda y derecha (ordenadas por y); `pts`: los vértices del sendero.
 */
export function laderaBaja({ W, sy, by, L, R, pts = [], cajas = [], k = 1, sol = 1 }) {
  const rnd = azar(97);
  const xL = (y) => enY(L, y), xR = (y) => Math.min(W + 4, enY(R, y));
  const muestras = [];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by2] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by2 - ay) / 5));
    for (let j = 0; j <= n; j++) muestras.push([ax + ((bx - ax) * j) / n, ay + ((by2 - ay) * j) / n]);
  }
  const lejos = (x, y, m) => muestras.every(([a, b]) => Math.abs(a - x) > m || Math.abs(b - y) > m || Math.hypot(a - x, b - y) > m) && !cajas.some((c) => x > c[0] - 4 && x < c[2] + 4 && y > c[1] - 4 && y < c[3] + 6);
  const alto = by - sy, y0 = sy + alto * 0.42;
  let claro = '', pinoS = '', pinoL = '', pinoF = '', rocaS = '', rocaL = '', rocaT = '';
  // Claros de pasto: manchas suaves (detrás de todo).
  for (let i = 0; i < 7; i++) {
    const v = 0.5 + rnd() * 0.5, y = sy + alto * v, x = xL(y) + (xR(y) - xL(y)) * (0.08 + rnd() * 0.84), a = (16 + rnd() * 22) * k * (0.6 + v * 0.6), b = a * 0.32;
    // Estratos diagonales que siguen la caída de la ladera.
    const pasto = (u, v) => [x + u * a, y + (v - u * sol * 1.07) * b];
    claro += poli([pasto(-1, 0.2), pasto(-0.3, -0.56), pasto(-0.53, -0.22), pasto(1, -0.38), pasto(0.12, 0.12), pasto(0.42, 0.17), pasto(-0.67, 0.43)]);
    claro += poli([pasto(-0.3, 0.71), pasto(0.79, 0.28), pasto(0.1, 0.67)]);
  }
  // Bosquecillos: centros al azar en la mitad de abajo; cada uno, unos pinos alrededor.
  const pinos = [];
  for (let g = 0; g < (W < 700 ? 14 : 20); g++) {
    const v = Math.sqrt(rnd()), y = y0 + (by - y0) * v, x = xL(y) + (xR(y) - xL(y)) * (0.04 + rnd() * 0.92);
    const n = 3 + Math.floor(rnd() * 6);
    for (let j = 0; j < n; j++) {
      const px = x + (rnd() - 0.5) * 30 * k, py = y + (rnd() - 0.5) * 9 * k, t = Math.max(0, Math.min(1, (py - y0) / (by - y0)));
      const h = (5 + 9 * t) * k * (0.75 + rnd() * 0.5);
      if (px < xL(py) + 3 || px > xR(py) - 3 || !lejos(px, py - h * 0.5, 7 + h * 0.6)) continue;
      pinos.push([px, py, h]);
    }
  }
  pinos.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h] of pinos) {
    const w = h * 0.34;
    const rama = (lado) => [[0, 1], [0.51, 0.54], [0.25, 0.6], [0.79, 0.28], [0.38, 0.35], [1, 0], [0, 0.04]].map(([u, v]) => [x + lado * w * u, y - v * h]);
    pinoS += poli(rama(-sol));
    pinoL += poli(rama(sol));
    if (h > 11 * k) pinoF += poli([[x, y - h * 1.02], [x - w * 0.7, y - h * 0.32], [x + w * 0.7, y - h * 0.32]]);
  }
  // Peñas facetadas: la cara al astro, la de sombra y su techo.
  for (let i = 0; i < 9; i++) {
    const v = 0.3 + rnd() * 0.6, y = sy + alto * v, x = xL(y) + (xR(y) - xL(y)) * (0.06 + rnd() * 0.88), a = (5 + rnd() * 6) * k * (0.7 + v * 0.5), h = a * (0.7 + rnd() * 0.5);
    if (!lejos(x, y - h / 2, 10 + a)) continue;
    const top = [x + (rnd() - 0.5) * a * 0.4, y - h];
    rocaS += poli([[x - a, y], top, [x + a * 0.15, y - h * 0.35], [x + a * 0.1, y + 0.5]].map(([px, py]) => [x + (px - x) * sol, py]));
    rocaL += poli([top, [x + a, y], [x + a * 0.1, y + 0.5], [x + a * 0.15, y - h * 0.35]].map(([px, py]) => [x + (px - x) * sol, py]));
    rocaT += poli([top, [x + a * 0.55, y - h * 0.55], [x + a * 0.15, y - h * 0.35]].map(([px, py]) => [x + (px - x) * sol, py]));
  }
  return `<path class="lb-claro" d="${claro}"/><path class="lb-roca-s" d="${rocaS}"/><path class="lb-roca-l" d="${rocaL}"/><path class="lb-roca-t" d="${rocaT}"/>`
    + `<path class="lb-pino-s" d="${pinoS}"/><path class="lb-pino-l" d="${pinoL}"/><path class="lb-pino-f" d="${pinoF}"/>`;
}
/** La x de una polilínea (ordenada por y) a esa altura. */
function enY(pts, y) {
  if (!pts.length) return 0;
  if (y <= pts[0][1]) return pts[0][0];
  for (let i = 1; i < pts.length; i++) if (y <= pts[i][1]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return x0 + ((x1 - x0) * (y - y0)) / Math.max(1e-6, y1 - y0); }
  return pts[pts.length - 1][0];
}

/**
 * El primer plano (lo más cerca de quien mira): matas, magueyes, zacate y, en las orillas, árboles altos que enmarcan la escena. Más
 * oscuro y más saturado que el valle (es lo más cercano). Delante del pueblo y del lago queda bajo (solo zacate y alguna mata): se
 * ve todo. `sitios`: las x de los pinos de adorno de antes (siguen gastando el `rnd()` de la montaña); `huecos`: [xa, xb] donde va bajo.
 */
export function primerPlano({ W, H, sitios = [], huecos = [], k = 1, forma = 'tel' }) {
  const rnd = azar(71);
  const enHueco = (x, m = 0) => huecos.some(([a, b]) => x > a - m && x < b + m);
  let zacate = '', zacateL = '', mata = '', mataL = '', arbol = '', arbolL = '', maguey = '', flor = '', pascua = '', pascuaC = '';
  // El zacate: matojos a lo largo de todo el borde.
  for (let x = -4; x < W + 6; x += (4.5 + rnd() * 5) * k) {
    const y = H + 1 - rnd() * 3 * k, h = (enHueco(x) ? 3.5 : 6) * k * (0.7 + rnd() * 0.7);
    const d = `M${f1(x - 2 * k)} ${f1(y)}L${f1(x - 1.2 * k)} ${f1(y - h * 0.7)}L${f1(x - 0.4 * k)} ${f1(y - 1.5 * k)}L${f1(x + 0.3 * k)} ${f1(y - h)}L${f1(x + 1 * k)} ${f1(y - 1.4 * k)}L${f1(x + 1.9 * k)} ${f1(y - h * 0.6)}L${f1(x + 2.3 * k)} ${f1(y)}Z`;
    if (rnd() < 0.35) zacateL += d; else zacate += d;
  }
  // Matas redondas y magueyes donde no estorban; árboles altos solo en las orillas (lejos de los huecos).
  for (const x of sitios) {
    const r = rnd(), y = H + 2 - rnd() * 4 * k;
    const bajo = enHueco(x, 8 * k) ? 0.5 : 1; // delante del pueblo y del lago, solo matas bajas (se ve todo)
    if (bajo < 1 && r >= 0.5) { if (r < 0.75) flor += `M${P([x, y - 3 * k])}h0.01`; continue; }
    if (r < 0.5) {
      const a = (7 + rnd() * 7) * k * bajo, b = a * (0.55 + rnd() * 0.2);
      mata += `M${f1(x - a)} ${f1(y)}Q${f1(x - a * 1.05)} ${f1(y - b * 1.2)} ${f1(x - a * 0.25)} ${f1(y - b * 1.35)}Q${f1(x + a * 0.2)} ${f1(y - b * 2)} ${f1(x + a * 0.7)} ${f1(y - b * 1.25)}Q${f1(x + a * 1.1)} ${f1(y - b * 0.9)} ${f1(x + a)} ${f1(y)}Z`;
      mataL += `M${f1(x - a * 0.1)} ${f1(y - b * 1.15)}Q${f1(x + a * 0.25)} ${f1(y - b * 1.85)} ${f1(x + a * 0.68)} ${f1(y - b * 1.2)}Q${f1(x + a * 0.8)} ${f1(y - b * 0.9)} ${f1(x + a * 0.45)} ${f1(y - b * 0.85)}Z`;
      if (rnd() < 0.5) flor += `M${P([x - a * 0.4, y - b * 1.1])}h0.01M${P([x + a * 0.3, y - b * 1.5])}h0.01`;
      // En Navidad las matas son flor de pascua: estrellas de brácteas rojas con su centro dorado.
      // (Una estrella de seis puntas por flor: un solo polígono, pocos segmentos.)
      for (const [fx, fy, fr] of [[x - a * 0.3, y - b * 1.3, 3], [x + a * 0.32, y - b * 1.5, 3.3]]) {
        const rr = fr * k;
        pascua += poli(Array.from({ length: 12 }, (_, j) => { const t = (j / 12) * Math.PI * 2 + fx, q = j % 2 ? 0.42 : 1; return [fx + Math.cos(t) * rr * q, fy + Math.sin(t) * rr * q]; }));
        pascuaC += `M${P([fx, fy])}h0.01`;
      }
    } else if (r < 0.72) {
      // Un maguey: hojas largas en abanico.
      const h = (9 + rnd() * 6) * k;
      for (const [dx, t] of [[-1, 0.55], [-0.55, 0.85], [0, 1], [0.6, 0.8], [1, 0.5]]) maguey += `M${f1(x - 1.2 * k)} ${f1(y)}Q${f1(x + dx * h * 0.25)} ${f1(y - h * t * 0.6)} ${f1(x + dx * h * 0.5)} ${f1(y - h * t)}Q${f1(x + dx * h * 0.2)} ${f1(y - h * t * 0.4)} ${f1(x + 1.2 * k)} ${f1(y)}Z`;
    } else if (!enHueco(x, 30 * k) && (x < W * (forma === 'esc' ? 0.05 : 0.09) || x > W * (forma === 'esc' ? 0.95 : 0.91))) {
      // Un árbol de la orilla: un pino de tres pisos, alto (enmarca), con su lado de luz.
      const h = (30 + rnd() * 26) * k * (forma === 'esc' ? 1.1 : 1), w = h * 0.3;
      for (const [y0, hh, ww] of [[0.18, 0.5, 1], [0.42, 0.42, 0.8], [0.62, 0.38, 0.58]]) {
        const base = y - h * y0, cima = base - h * hh;
        arbol += poli([[x, cima], [x - w * ww, base], [x + w * ww, base]]);
        arbolL += poli([[x, cima], [x + w * ww, base], [x + w * ww * 0.2, base]]);
      }
      arbol += poli([[x - 1 * k, y], [x + 1 * k, y], [x + 0.8 * k, y - h * 0.2], [x - 0.8 * k, y - h * 0.2]]);
    }
  }
  return '<g class="v-primer" aria-hidden="true">'
    + trazoValle('v-pp-arbol', arbol) + trazoValle('v-pp-arbol-l', arbolL)
    + trazoValle('v-pp-mata', mata) + trazoValle('v-pp-mata-l', mataL) + trazoValle('v-pp-maguey', maguey)
    + trazoValle('v-pp-zacate', zacate) + trazoValle('v-pp-zacate-l', zacateL)
    + trazoValle('v-pp-flor v-sin-navidad', flor, 2 * k)
    + trazoValle('v-navidad v-pascua', pascua) + trazoValle('v-navidad v-pascua-c', pascuaC, 1.3 * k) + '</g>';
}

// 73 y 75 · Agrupar las dos orillas por material. Un solo trazo por tono,
// aunque haya helechos en ambas esquinas. Troncos y hojas ceden ante la plaza.
export function lindero({ W, H, huecos, k, forma, calle = null }) {
  const s = Math.min(2.7, k * (forma === 'esc' ? 1.22 : 1.06), W / 287, H / 404);
  const d = new Map();
  for (const l of [1, -1]) {
    const x = (u) => (l === 1 ? 0 : W) + l * u * s;
    const bajo = (u) => huecos.some(([a, b]) => a <= x(u) && x(u) <= b) ? .56 : 1;
    const a = bajo(40), b = bajo(82);
    const pinta = (c, p, dx = 0, dy = 0, kx = 1, ky = kx) => {
      // La peña deja ver el pilón. En el teléfono pequeño el borde
      // de las plantas acompaña al pavimento hasta el final del pueblo.
      const puntos = p.map(([u, v]) => {
        const px=x(dx+u*kx), h=(dy+v*ky)*s;
        if(!calle||l<0||px<8*s||h<0)return [px,H-h];
        const [hasta,suelo]=calle;
        const peso=Math.min(1,(px/s-8)/17,Math.max(0,(hasta+19*s-px)/(19*s)));
        const factor=Math.max(.18,Math.min(1,(H-suelo)/(23*s)));
        return [px,H-h*(1-peso*(1-factor))];
      });
      d.set(c, (d.get(c) ?? '') + poli(puntos));
    };
    pinta('borde-oscuro', [[-5,20],[31,12],[58,8],[75,11],[98,5],[138,-1],[-5,-1]]);
    pinta('loma-prado', [[-4,18],[12,21],[34,11],[21,10],[32,6],[3,12]]);
    pinta('loma-prado', [[52,8],[70,12],[95,8],[123,0],[97,1],[101,3],[74,4]]);
    pinta('pena', [[-11,19],[20,25],[31,19],[42,21],[56,9],[61,-4],[-6,-8]], 0, 8, 1, a);
    pinta('pena-cara', [[9,21],[20,25],[31,19],[42,21],[56,9],[52,2],[34,12],[21,14],[19,6],[1,13]], 0, 8, 1, a);
    pinta('pena-sol', [[-4,23],[17,27],[29,24],[31,19],[17,19],[9,15]], 0, 8, 1, a);
    pinta('pena-sol', [[31,19],[42,21],[53,11],[44,15]], 0, 8, 1, a);
    pinta('liquen', [[5,24],[19,28],[26,25],[17,24],[14,20]], 0, 8, 1, a);
    pinta('liquen', [[30,17],[40,20],[45,17],[37,16],[37,12]], 0, 8, 1, a);
    if (l === -1) {
      pinta('corteza', [[-13,5],[10,12],[13,16],[16,16],[15,13],[24,14],[28,5],[0,-3]], 64, 7, b);
      pinta('albura', [[-12,4],[13,12],[24,13],[12,10]], 64, 7, b);
      d.set('albura', d.get('albura') + elipse(x(64 + 26 * b), H - s * (7 + 9.4 * b), 4.3 * b * s, 5.5 * b * s));
      pinta('anillo-tronco', [[24,13],[28,9],[25,6],[26,9]], 64, 7, b);
    }
    for (const [u, v, r] of [[95,4,1],[116,1,.7],[71,6,.89]]) {
      pinta('pena-sol', [[0,0],[3,4],[9,4],[13,0]], u, v, r);
      pinta('pena', [[0,0],[13,0],[10,-2],[3,-2]], u, v, r);
    }
    for (const [u, v, r] of [[7,11,.95],[54,7,.72*a],[88,3,.54*b]]) {
      pinta('fronda', [[0,-1],[-5,14],[-15,19],[-10,14],[-13,14],[-6,10],[-9,10],[-3,6]], u, v, r);
      pinta('fronda', [[0,-1],[4,10],[15,14],[9,11],[13,10],[6,8],[10,7],[4,5]], u, v, r);
      pinta('fronda-sol', [[0,-1],[-1,13],[5,26],[4,20],[7,22],[3,16],[6,17],[2,12],[5,13],[1,8]], u, v, r);
    }
    for (const [u, r] of [[l === 1 ? 63 : 39,b],[l === 1 ? 73 : 49,b*.7]]) {
      pinta('seta-pie', [[-2,0],[-1,11],[1,11],[2,0]], u, 6, r);
      pinta('seta', [[-7,10],[-3,16],[0,17],[4,16],[7,10],[0,9]], u, 6, r);
    }
    pinta('pasto', [[-8,9],[7,6],[9,12],[10,5],[28,9],[38,2],[55,5],[58,11],[59,4],[76,4],[75,9],[82,3],[97,4],[113,-1],[-5,-1]]);
  }
  return `<g class="v-lindero" aria-hidden="true">${Array.from(d, ([c, p]) => `<path class="v-${c}" d="${p}"/>`).join('')}</g>`;
}
