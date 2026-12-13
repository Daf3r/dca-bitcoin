// Piezas ilustradas de la escena (campamento 12): funciones puras que devuelven trozos de SVG como texto. No miran el DOM ni
// llaman a `rnd()`: todo son puntos fijos que crecen con la escena, así que la forma de la montaña no cambia. Los colores los
// pone el CSS (siguen a la hora y al tema); la visibilidad de lo de temporada la deciden los atributos que deja cielo.js en
// <html> (`data-fiesta`, `data-epoca`, `data-cohetes`): la escena lo dibuja siempre y el CSS lo muestra solo cuando toca.

const f1 = (n) => n.toFixed(1);
const lin = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('');

// ---------------------------------------------------------------- volcanes de Occidente (sierra lejana)
// Perfiles en unidades de la altura del Santa Ana (x: anchos; y: alturas; 0 es el pie). Están dibujados a mano a partir de
// fotos: el Santa Ana (Ilamatepec), ancho y con la cima truncada por su cráter; el Cerro Verde, una loma redonda; el Izalco,
// un cono casi perfecto de ceniza con la punta roma; y el Quetzaltepec (volcán de San Salvador), un macizo con El Picacho a un
// lado y la caldera del Boquerón como una meseta con su muesca.
const PERFILES = {
  'santa-ana': [[-3.3, 0], [-2.5, 0.13], [-1.8, 0.33], [-1.25, 0.56], [-0.82, 0.78], [-0.55, 0.93], [-0.42, 0.99], [-0.3, 0.97], [-0.2, 0.93],
    [0.12, 0.92], [0.24, 0.96], [0.38, 1.01], [0.52, 0.97], [0.85, 0.8], [1.35, 0.56], [2.05, 0.31], [2.85, 0.11], [3.6, 0]],
  'cerro-verde': [[-1.25, 0], [-0.85, 0.24], [-0.45, 0.41], [0, 0.47], [0.45, 0.41], [0.85, 0.24], [1.25, 0]],
  izalco: [[-1.35, 0], [-1, 0.19], [-0.65, 0.42], [-0.34, 0.65], [-0.13, 0.78], [-0.06, 0.8], [0.02, 0.775], [0.08, 0.795], [0.14, 0.78],
    [0.35, 0.65], [0.66, 0.42], [1, 0.19], [1.35, 0]],
  'san-salvador': [[-3.4, 0], [-2.5, 0.16], [-1.8, 0.38], [-1.3, 0.6], [-1, 0.75], [-0.8, 0.86], [-0.7, 0.885], [-0.58, 0.83], [-0.4, 0.785],
    [-0.1, 0.775], [0.02, 0.735], [0.16, 0.735], [0.28, 0.775], [0.62, 0.785], [0.73, 0.81], [0.9, 0.72], [1.3, 0.55], [2, 0.32], [2.7, 0.13], [3.5, 0]],
};
/** Altura de un perfil (en unidades) a `d` unidades de su centro. */
function alturaPerfil(pts, d) {
  if (d <= pts[0][0] || d >= pts[pts.length - 1][0]) return 0;
  for (let i = 1; i < pts.length; i++) {
    if (d <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((y1 - y0) * (d - x0)) / (x1 - x0); }
  }
  return 0;
}

/**
 * La cadena volcánica de Occidente como sierra lejana: el Izalco, el Cerro Verde y el Santa Ana a la izquierda y el volcán de
 * San Salvador a la derecha (los lados de la escena, donde la montaña principal deja ver el horizonte). `suelo` es la línea
 * base y `lado` de qué lado está el astro (1 a la derecha): ese flanco de cada cumbre lleva un filo de luz. Devuelve la silueta
 * (una sola pieza, con el degradado de la perspectiva atmosférica), el cono del Izalco por delante (más oscuro: es ceniza) y
 * los filos de luz.
 */
export function volcanes(W, H, suelo, lado = 1) {
  const A = Math.min(H * (W < 1100 ? 0.11 : 0.12), W * (W < 700 ? 0.14 : 0.1)); // la altura del Santa Ana: crece con la escena, sin volverse una aguja en el teléfono
  // Dónde va cada uno: en los lados que la montaña deja libres. En el teléfono y la tablet, el Izalco a la izquierda y el Santa Ana
  // asomando por la derecha; en escritorio, el volcán de San Salvador a la izquierda y el grupo de Santa Ana a la derecha, junto al sol.
  const sitios = W < 1100
    ? { izalco: W * 0.02 + 1.35 * A, 'cerro-verde': W - 1.5 * A, 'santa-ana': W - 0.25 * A }
    : { 'san-salvador': W * 0.1, 'santa-ana': W * 0.74, 'cerro-verde': W * 0.74 + 1.25 * A, izalco: W * 0.74 + 2.35 * A };
  const nombres = Object.keys(sitios);
  const altura = (n, x) => alturaPerfil(PERFILES[n], (x - sitios[n]) / A) * A;
  // Entre los volcanes, lomas bajas de la cordillera (ondas fijas).
  const loma = (x) => A * (0.1 + 0.045 * Math.sin(x / (W / 6.5) + 1.1) + 0.025 * Math.sin(x / (W / 17) + 0.4));
  const paso = Math.max(2, W / 360);
  const pts = [];
  const quien = [];
  for (let x = -paso; x <= W + paso; x += paso) {
    let h = loma(x), n = '';
    for (const k of nombres) { const v = altura(k, x); if (v > h) { h = v; n = k; } }
    pts.push([x, suelo - h]);
    quien.push(n);
  }
  const silueta = `M${f1(-paso)} ${f1(H)}${pts.map(([x, y]) => `L${f1(x)} ${f1(y)}`).join('')}L${f1(W + paso)} ${f1(H)}Z`;
  // El cono del Izalco por delante: su ceniza oscura llega hasta media ladera (se recorta por abajo con un degradado del CSS).
  const izPts = PERFILES.izalco.map(([d, h]) => [sitios.izalco + d * A, suelo - h * A]);
  const cono = `${lin(izPts)}Z`;
  // Filos de luz: el flanco que mira al astro de cada cumbre, solo donde ese volcán es el que se ve (no por encima de otro).
  let filos = '';
  for (const k of nombres.filter((n) => n !== 'cerro-verde' && sitios[n] > W * 0.05 && sitios[n] < W * 0.95)) {
    const tramo = pts.filter(([x], i) => quien[i] === k && (x - sitios[k]) * lado > -0.05 * A && (x - sitios[k]) * lado < 1.6 * A);
    if (tramo.length > 2) filos += lin(tramo);
  }
  // Barrancos en ambas caras del volcán. Los extremos arrancan en el
  // perfil real y convergen en el pie con la luz del cielo de esa hora.
  let barrancos = '', aristas = '';
  for (let i = 2; i < pts.length - 4; i += 4 + i % 5) {
    const n = quien[i];
    if (!n || quien[i + 3] !== n) continue;
    const [x, y] = pts[i], h = suelo - y, dx = (x - sitios[n]) * 0.38;
    if (h < A * 0.18) continue;
    const pie = [x + dx * (1 + 0.6 * Math.sin(i)), y + h * (0.65 + 0.3 * Math.sin(i * 1.3))];
    const pliegue = [x + dx * 0.4 + paso * (1.7 + 1.5 * Math.sin(i)), y + h * 0.46];
    barrancos += lin([pts[i], pliegue, pie, [x + dx * 0.3, y + h * 0.4]]) + 'Z';
    aristas += lin([pts[i + 2], pts[i + 3], pie, pliegue]) + 'Z';
  }
  const vapor = `<g transform="translate(${f1(sitios.izalco)} ${f1(suelo - 0.78 * A)}) scale(${f1(A / 80)})"><path class="fumarola" d="M-3 0C-15-14 4-17-10-24C-15-27-30-25-29-36C-45-39-35-51-20-44C-6-49 3-35-4-31C11-20-5-10 3 0Z"/></g>`;
  return vapor + `<path class="lejos" d="${silueta}" fill="url(#m-lejos)" data-volcanes="${nombres.join(' ')}"/>`
    + `<path class="barrancos" d="${barrancos}"/><path class="filos-sol" d="${aristas}"/>`
    + `<path class="volcan-ceniza" d="${cono}"/><path class="volcan-filo" d="${filos}"/>`;
}

// ---------------------------------------------------------------- torogoz
/**
 * Un torogoz (Eumomota superciliosa, el ave nacional) que cruza el cielo al amanecer: de perfil, mirando a la derecha, con su
 * cuerpo verde, la ceja turquesa, el antifaz negro, el vientre canela y la cola larga de raquetas. Aletea a ratos y planea
 * (el CSS anima el ala con `scaleY` y el vuelo con `transform`). Solo con todos los efectos.
 */
export function torogoz(y, k = 1) {
  return `<g transform="translate(0 ${f1(y)})"><g class="efecto-ambiente ave torogoz"><g class="toro-bota"><g transform="scale(${f1(k * 1.15)})">`
    // La cola: las plumas cortas, las varillas desnudas y las dos raquetas de la punta.
    + '<path class="toro-cola" d="M-5.5 0.4L-13 1.2L-12.4 2.7L-5.2 1.9Z"/>'
    + '<path class="toro-varilla" d="M-12.5 1.5L-21.4 2.9M-12.4 2.1L-21.2 3.9"/>'
    + '<path class="toro-raqueta" d="M-21 2.6C-22.4 1.6-24.6 1.8-26 3.1C-24.6 4.1-22.4 3.9-21 2.6ZM-20.8 3.8C-22.2 3-24.3 3.3-25.6 4.6C-24.2 5.4-22.1 5.1-20.8 3.8Z"/>'
    // El ala de atrás (más oscura) y el cuerpo con su vientre canela.
    + '<path class="toro-ala toro-ala-lejos" d="M2.2 -1.3C0.4 -4.4 -2.2 -7 -5.2 -8.4C-3.6 -5.6 -2.6 -3 -2.2 -0.6Z"/>'
    + '<path class="toro-cuerpo" d="M7.6 -1.6C5.6 -3.6 -1.4 -3.2 -6 0.3C-1.6 2.9 4.6 3 7.6 1.1Z"/>'
    + '<path class="toro-vientre" d="M6.2 1.2C3 2.7 -1.6 2.5 -5 0.9C-1.3 1.5 2.8 1.3 6.2 1.2Z"/>'
    // La cabeza, el pico curvo, el antifaz y la ceja turquesa que le da nombre.
    + '<circle class="toro-cuerpo" cx="7.7" cy="-0.4" r="2.7"/>'
    + '<path class="toro-pico" d="M10 -0.9C11.6 -0.9 13 -0.3 14 0.9C12.6 0.5 11.2 0.6 10 0.8Z"/>'
    + '<path class="toro-antifaz" d="M5.6 -0.5L10.2 -0.3"/>'
    + '<path class="toro-ceja" d="M5.5 -1.9Q7.8 -3.3 10.1 -1.7"/>'
    // El ala de delante: verde arriba y turquesa en las plumas de vuelo.
    + '<path class="toro-ala" d="M3.6 -1C1.6 -5 -1.6 -8.6 -5.6 -10.6C-4 -6.8 -2.6 -3.4 -1.8 -0.2Z"/>'
    + '</g></g></g></g>';
}

// ---------------------------------------------------------------- papel picado
/** La silueta de la montaña del logo (la misma de la marca), como calado. */
function montanaCalada(cx, cy, u) {
  const p = [[1.5, 16.5], [9, 3.5], [13, 10], [16, 6], [22.5, 16.5]].map(([x, y]) => [cx + (x - 12) * u * 0.4, cy + (y - 10) * u * 0.4]);
  return `${lin(p)}Z`;
}

/**
 * Una tira de papel picado (fiestas agostinas, patrias y navidad): seis banderitas de papel de china colgadas de un cordel
 * entre dos estacas. Cada una tiene su doblez arriba, un borde de picos, una hilera de rombos calados y, en el centro, la
 * silueta de la montaña (las de los extremos) o una cifra del año (las cuatro del centro). Las cifras se calan con una máscara
 * (letra de las cifras de la app); como la máscara va en el espacio de cada banderita, se mueve con ella al ondear.
 * Los colores los da el CSS según `html[data-fiesta]`; el resto del año está oculta.
 */
export function papelPicado(x1, x2, y, anio, k = 1, estacas = true, id = 'm-pp') {
  const cifras = String(anio).slice(-4).split('');
  const motivos = ['m', ...cifras, 'm'];
  const n = motivos.length;
  const paso = (x2 - x1) / n;
  const fw = Math.min(paso * 0.86, 17 * k), fh = fw * 1.3, u = fw / 12;
  const comba = Math.min(12 * k, (x2 - x1) * 0.05);
  const yc = (t) => y + comba * 4 * t * (1 - t); // el cordel cuelga (parábola)
  let banderas = '', cifrasMask = '';
  motivos.forEach((m, i) => {
    const t = (i + 0.5) / n, cx = x1 + (x2 - x1) * t, top = yc(t) + 0.6 * u;
    const l = cx - fw / 2, r = cx + fw / 2, b = top + fh;
    // Borde de abajo en ondas (cinco picos redondeados).
    let d = `M${f1(l)} ${f1(top)}L${f1(r)} ${f1(top)}L${f1(r)} ${f1(b - 1.4 * u)}`;
    for (let j = 0; j < 4; j++) d += `Q${f1(r - (j + 0.5) * (fw / 4))} ${f1(b + 0.6 * u)} ${f1(r - (j + 1) * (fw / 4))} ${f1(b - 1.4 * u)}`;
    d += 'Z';
    // Hilera de rombos calados bajo el doblez y otra sobre el borde.
    for (const yy of [top + 2.4 * u, b - 3.2 * u]) for (const dx of [-3.6, -1.2, 1.2, 3.6]) d += `M${f1(cx + dx * u)} ${f1(yy - 0.75 * u)}l${f1(0.6 * u)} ${f1(0.75 * u)}l${f1(-0.6 * u)} ${f1(0.75 * u)}l${f1(-0.6 * u)} ${f1(-0.75 * u)}Z`;
    if (m === 'm') d += montanaCalada(cx, top + 7.6 * u, u);
    else cifrasMask += `<text class="pp-cifra" x="${f1(cx)}" y="${f1(top + 11.1 * u)}" font-size="${f1(9.4 * u)}" text-anchor="middle">${m}</text>`;
    banderas += `<g class="pp-bandera pp-c${i % 3}"><path fill-rule="evenodd" mask="url(#${id})" d="${d}"/><path class="pp-doblez" d="M${f1(l)} ${f1(top)}h${f1(fw)}v${f1(1.1 * u)}h${f1(-fw)}Z"/></g>`;
  });
  const alto = 30 * k + comba * 2;
  const mask = `<mask id="${id}" maskUnits="userSpaceOnUse" x="${f1(x1 - 20)}" y="${f1(y - 40)}" width="${f1(x2 - x1 + 40)}" height="${f1(alto + 80)}"><rect x="${f1(x1 - 20)}" y="${f1(y - 40)}" width="${f1(x2 - x1 + 40)}" height="${f1(alto + 80)}" fill="#fff"/>${cifrasMask}</mask>`;
  return `<g class="papel-picado" aria-hidden="true">${mask}${estacas ? `<path class="pp-estaca" d="M${f1(x1)} ${f1(y - 3)}V${f1(y + 30 * k)}M${f1(x2)} ${f1(y - 3)}V${f1(y + 30 * k)}"/>` : ''}`
    + `<path class="pp-cordel" d="M${f1(x1)} ${f1(y)}Q${f1((x1 + x2) / 2)} ${f1(y + comba * 2)} ${f1(x2)} ${f1(y)}"/>${banderas}</g>`;
}

// ---------------------------------------------------------------- cohetes de fin de año
/**
 * Cohetes del 31 de diciembre a medianoche: dos volcancitos (fuentes de chispas que saltan del suelo) y dos silbadores que
 * suben en zigzag y revientan arriba. Cada pieza es una forma fija; el CSS la mueve (solo transform y opacity) y le da su
 * retraso con `:nth-child`. Solo con `html[data-cohetes]` y todos los efectos. (Campamento 39, idea 125) `puestos`: falso fuera de su
 * hora (de 23:40 a 0:40, cielo.js: `cohetesPuestos`): queda solo el grupo, vacío, con sus medidas para ponerlos (`rehacerCohetes`).
 */
export function cohetes(W, suelo, k = 1, alto = 140, puestos = true) {
  const volcancito = (x) => `<g class="volcancito" transform="translate(${f1(x)} ${f1(suelo)}) scale(${f1(k)})"><path class="vc-cono" d="M-3.4 0L-1.5 -7H1.5L3.4 0Z"/><path class="vc-banda" d="M-2.6 -3H2.6"/>`
    + `<g class="vc-chispas" transform="translate(0 -7)">${'<circle class="chispa" r="1.3"/>'.repeat(5)}</g></g>`;
  const silbador = (x, a) => `<g class="silbador" transform="translate(${f1(x)} ${f1(suelo)})"><g class="sb-sube"><path class="sb-estela" d="M0 0V12"/><circle class="sb-cabeza" r="1.8"/></g>`
    + `<g transform="translate(0 ${f1(-a)}) scale(${f1(k)})"><g class="sb-estallido"><path d="M0 -15V-6M0 6V15M-15 0H-6M6 0H15M-10.6 -10.6L-4.3 -4.3M4.3 4.3L10.6 10.6M-10.6 10.6L-4.3 4.3M4.3 -4.3L10.6 -10.6"/><circle r="19"/></g></g></g>`;
  const dentro = puestos ? `${volcancito(W * 0.3)}${volcancito(W * 0.66)}${silbador(W * 0.12, alto)}${silbador(W * 0.88, alto * 0.82)}` : '';
  return `<g class="efecto-ambiente cohetes" data-cw="${W}" data-cs="${suelo}" data-ck="${k}" data-ca="${alto}" aria-hidden="true">${dentro}</g>`;
}
/** (Campamento 39, idea 125) Pone o quita lo de dentro de un grupo `.cohetes` ya dibujado (a las 23:40 y a las 0:40), con sus medidas. */
export function rehacerCohetes(g, puestos) {
  const n = (k) => Number(g.getAttribute(`data-${k}`));
  const nuevo = puestos ? cohetes(n('cw'), n('cs'), n('ck'), n('ca')) : '';
  g.innerHTML = puestos ? nuevo.slice(nuevo.indexOf('>') + 1, -'</g>'.length) : '';
}

// ---------------------------------------------------------------- clima
// Se recorta contra la sierra. En el segundo arco los colores se invierten.
export function arcoiris(cx, cy, radio, doble = true) {
  const franja = (otro) => {
    const tonos = ['#ff7a78', '#ffb668', '#ffed95', '#85e4b0', '#66cfee', '#ad9ef5'];
    return (otro ? tonos.reverse() : tonos).map((color, i) => {
      const r = (otro ? 126 : 100) - 2.85 * i;
      return `<path d="M-${r} 0a${r} ${r} 0 0 1 ${2*r} 0" stroke="${color}"/>`;
    }).join('');
  };
  return `<g class="arco-luz" transform="translate(${f1(cx)} ${f1(cy)}) scale(${(radio / 100).toFixed(3)})" fill="none" stroke-width="3">
    ${franja(false)}${doble ? `<g class="arco-doble" opacity=".49">${franja(true)}</g>` : ''}
  </g>`;
}
// Un solo trazo por material. Los brillos del rocío y los del agua
// comparten las coordenadas de la orilla, también en horizontal.
export function huellaClima({ cx, cy, rx, ry }) {
  const k = Math.min(1.6, rx / 64);
  return `<g class="huella-tiempo" transform="translate(${f1(cx)} ${f1(cy+ry)}) scale(${k})">
    <path class="huella-agua" fill="#81cfdd" d="M-64 9q11-4 22-1t6 4q-10 2-24 0t-4-3M16 14q9-3 16 0q-6 3-16 0M-30 14q3-2 8 0q-3 2-8 0"/>
    <path class="huella-luz" stroke="#fcfcdb" stroke-linecap="round" d="M-61 10h9m3 1h6M21 14h4M39 3h3M-22 8h1M-7 12h2M47 1h1M-51 6h1M0 4h2"/>
    <path class="huella-salta" fill="none" stroke="#fff9d8" stroke-width="1.3" stroke-linecap="round" d="M-50 9l-3-2m5 1 2-3M23 13l-3-4m6 2 2-3M-32-12l-2-2m5 1 3-3M12-10l-1-3m3 2 3-2M47-12l-3-4m5 3 3-2"/>
    <path class="huella-polvo" stroke="#ffcd75" stroke-linecap="round" stroke-width="2" d="M-86 6h.4m12-3h.5m5-7h.3m3 12h.1m-24-11h.6m-8 8h.3m16-16h.4m-9-3h.5"/>
  </g>`;
}
/**
 * Época lluviosa (mayo a octubre), por la tarde: una nube cargada y una llovizna fina de 20 gotas que cae de vez en cuando
 * detrás de la montaña. Época seca: un aire dorado muy leve sobre el horizonte. Las dos son ambiente (solo con todos los
 * efectos) y el CSS decide cuál se ve por `html[data-epoca]` y la franja del día.
 */
export function clima(W, H, yH, fase) {
  return `<g class="efecto-ambiente clima-lluvia" aria-hidden="true" data-w="${W}" data-h="${H}" data-horizonte="${yH}">${nubeDeLluvia(W, H, fase)}</g>`
    + `<rect class="efecto-ambiente aire-seco" x="0" y="${f1((yH - 0.2) * H)}" width="${W}" height="${f1(H * 0.32)}" fill="url(#m-aire)"/>`;
}

// El frente llega una hora antes de las gotas. Entre dos intensidades
// se conservan los mismos trazos y los tiempos de caída de las gotas.
export function nubeDeLluvia(W, H, fase) {
  if (fase !== 'frente' && fase !== 'lluvia') return '';
  // En el teléfono y la tablet, a la izquierda (sobre el Izalco); en escritorio, a la derecha (sobre el Santa Ana): siempre en un cielo libre de texto.
  const cx = W < 1100 ? W * 0.17 : W * 0.88, cy = H * (W < 1100 ? 0.46 : 0.3), k = Math.max(0.9, Math.min(1.6, W / 500));
  const p = (dx, dy) => `${f1(cx + dx * k)} ${f1(cy + dy * k)}`;
  const nube = `M${p(-70, 0)}C${p(-80, 0)} ${p(-78, -12)} ${p(-62, -13)}C${p(-60, -28)} ${p(-34, -32)} ${p(-24, -20)}C${p(-16, -38)} ${p(16, -40)} ${p(22, -22)}`
    + `C${p(34, -30)} ${p(56, -24)} ${p(54, -11)}C${p(72, -12)} ${p(78, 0)} ${p(64, 0)}Z`;
  const frente = `<g class="clima-frente">
    <path class="frente-alto" d="M${p(-116,-5)}Q${p(-115,-32)} ${p(-79,-29)}Q${p(-56,-63)} ${p(-20,-47)}Q${p(7,-62)} ${p(37,-36)}Q${p(75,-39)} ${p(79,-19)}Q${p(94,-19)} ${p(99,-4)}Z"/>
    <path class="nube-cargada" d="${nube}"/>
    <path class="frente-ribete" d="M${p(-100,-2)}q9-8 20-4q6-12 19-9q14-15 30 1q20-7 28 8q18-3 20 5q-9 4-22 2q-9 6-21 2q-29 8-43 1q-10 2-31-6Z"/>
    <path class="frente-luz" d="M${p(-24,0)}l-7 14 6-2 -4 12 12-17 -7 1 7-8Z"/>
  </g>`;
  if (fase === 'frente') return frente;
  // Las veinte gotas tienen cinco ritmos. Se mueve un grupo por ritmo,
  // con las seis primeras separadas para conservar la lluvia de la tele.
  const fases = Array.from({ length: 5 }, () => ({ tele: '', fina: '' }));
  for (let i = 0; i < 20; i++) {
    const x = cx + (-62 + ((i * 37) % 120)) * k, y = cy + (2 + ((i * 13) % 9)) * k;
    fases[i % fases.length][i < 6 ? 'tele' : 'fina'] += `M${f1(x)} ${f1(y)}l-1.6 7`;
  }
  const gotas = fases.map(({ tele, fina }) => `<g class="gota"><path d="${tele}"/><path class="lluvia-fina" d="${fina}"/></g>`).join('');
  return `${frente}<g class="gotas">${gotas}</g>`;
}

// ---------------------------------------------------------------- árboles de honor
/**
 * Una copa facetada, en el mismo lenguaje que la roca de la montaña: un polígono irregular (radios fijos, sin azar) partido en
 * triángulos desde un vértice interior desplazado hacia la luz. Cada faceta toma el tono que le toca según hacia dónde mira su
 * borde: las que miran al astro van en luz, las de abajo y del otro lado en sombra; las aristas en luz llevan un filo. Devuelve
 * el contorno y tres trazos (luz, media luz y sombra), cada uno una sola pieza.
 */
export function facetas(cx, cy, rx, ry, radios, L, giro = 0, acc = { base: '', luz: '', media: '', sombra: '', filo: '' }, abajo = 0.7) {
  const n = radios.length;
  // Dos anillos de vértices (el de fuera con radios irregulares fijos y uno interior a media distancia, girado medio paso) y la
  // cima: como una cúpula vista de frente. Por debajo la copa es más plana (`abajo`).
  const anillo = (k, d) => radios.map((r, i) => {
    const t = giro + ((i + d) / n) * Math.PI * 2 - Math.PI / 2, sy = Math.sin(t) > 0 ? abajo : 1;
    return [cx + Math.cos(t) * rx * r * k, cy + Math.sin(t) * ry * r * k * sy];
  });
  const v = anillo(1, 0), w = anillo(0.56, 0.5), P = [cx + L * rx * 0.08, cy - ry * 0.12];
  const lx = L * 0.55, ly = -0.62, lz = 0.56; // de dónde viene la luz (el astro, algo de frente)
  const tono = (pts, z) => {
    const mx = pts.reduce((s, p) => s + p[0], 0) / 3, my = pts.reduce((s, p) => s + p[1], 0) / 3;
    const dx = (mx - cx) / rx, dy = (my - cy) / ry;
    const d = dx * lx + dy * ly + z * lz;
    const tri = `M${f1(pts[0][0])} ${f1(pts[0][1])}L${f1(pts[1][0])} ${f1(pts[1][1])}L${f1(pts[2][0])} ${f1(pts[2][1])}Z`;
    if (d > 0.62) acc.luz += tri; else if (d > 0.4) acc.media += tri; else if (d < 0.08) acc.sombra += tri;
  };
  acc.base += `${lin(v)}Z`;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tono([w[i], v[i], v[j]], 0.25);
    tono([w[i], v[j], w[j]], 0.55);
    tono([P, w[i], w[j]], 0.85);
    // Filo de luz en el borde que mira al astro.
    const ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], m = Math.hypot(ex, ey) || 1;
    if ((ey / m) * lx + (-ex / m) * ly > 0.5) acc.filo += `M${f1(v[i][0])} ${f1(v[i][1])}L${f1(v[j][0])} ${f1(v[j][1])}`;
  }
  return acc;
}
const copaSvg = (c) => `<path class="copa" d="${c.base}"/><path class="copa-media" d="${c.media}"/><path class="copa-luz" d="${c.luz}"/><path class="copa-sombra" d="${c.sombra}"/><path class="copa-filo" d="${c.filo}"/>`;

/**
 * Los árboles de honor, facetados como la montaña. `L` es de qué lado viene la luz (1 = desde la derecha).
 * - Ceibo (compra 100): tronco recto y gris con dos aletones en la base y la copa en sombrilla: dos pisos anchos y planos.
 * - Amate (500): tronco macizo que se tuerce y se abre en brazos, raíces aéreas y una copa enorme y redonda.
 * - Maquilishuat (1,000): tronco esbelto en «V» y racimos rosados como gemas; al pie, una alfombra de flores; con todos los
 *   efectos caen tres pétalos de vez en cuando.
 */
export function arbolHonor(tipo, x, yb, h, L = 1) {
  const sombraTronco = (d) => `<path class="tronco-sombra" d="${d}"/>`;
  if (tipo === 'ceibo') {
    const t = h * 0.05, yt = yb - h * 0.68;
    // Tronco con aletones: el lado en sombra es una faceta propia y cada aletón lleva su cara iluminada y su cara oscura.
    const tronco = lin([[x - t * 4.4, yb], [x - t * 1.2, yb - h * 0.16], [x - t * 0.75, yt], [x + t * 0.75, yt], [x + t * 1.2, yb - h * 0.16], [x + t * 4.4, yb]]) + 'Z';
    const oscura = lin([[x - L * t * 4.4, yb], [x - L * t * 1.2, yb - h * 0.16], [x - L * t * 0.75, yt], [x, yt], [x + L * t * 0.1, yb - h * 0.2], [x - L * t * 0.4, yb]]) + 'Z'
      + lin([[x + L * t * 0.7, yb], [x + L * t * 0.35, yb - h * 0.12], [x + L * t * 1.9, yb]]) + 'Z';
    const ramas = `M${f1(x)} ${f1(yt + 3)}L${f1(x - h * 0.2)} ${f1(yt - h * 0.06)}L${f1(x - h * 0.42)} ${f1(yt - h * 0.075)}M${f1(x)} ${f1(yt + 3)}L${f1(x + h * 0.22)} ${f1(yt - h * 0.05)}L${f1(x + h * 0.44)} ${f1(yt - h * 0.09)}M${f1(x)} ${f1(yt)}L${f1(x + L * h * 0.04)} ${f1(yt - h * 0.17)}`;
    const c = facetas(x, yb - h * 0.76, h * 0.6, h * 0.1, [1, 0.62, 0.95, 0.7, 1.05, 0.9, 1.25, 1.1, 1.3, 1.15, 1.25, 1.05], L, 0.1);
    facetas(x - L * h * 0.05, yb - h * 0.9, h * 0.38, h * 0.085, [1, 0.7, 1, 0.75, 1.1, 1, 1.25, 1.15, 1.2, 1.05], L, 0.3, c);
    // La ceiba reparte las ramas sobre los contrafuertes. Los dos brazos
    // laterales tienen su propio follaje, sin ampliar la caja de la copa.
    let raices = '', horquillas = '', vetas = '';
    const punto = (u,v) => [x + u*h, yb - v*h];
    for (const f of [-1, 1]) {
      raices += lin([punto(.29*f,0),punto(.15*f,.06),punto(.036*f,.32),punto(.015*f,.08),punto(.07*f,0)])+'Z';
      vetas += lin([punto(.23*f,0),punto(.074*f,.10),punto(.042*f,.23),punto(.14*f,.048)])+'Z';
      horquillas += lin([punto(0,.52),punto(.17*f,.64),punto(.36*f,.68),punto(.43*f,.77)]);
      facetas(...punto(.37*f,.74 + .03*f), .24*h, .105*h, [1,.93,1.02,.84,1.24,.8,1.22,.83,1.1,.95], L, .1*f, c);
    }
    return `<path class="tronco" d="${tronco}${raices}"/>${sombraTronco(oscura + vetas)}<path class="rama" d="${ramas}${horquillas}"/>${copaSvg(c)}`;
  }
  if (tipo === 'amate') {
    const t = h * 0.08;
    // Tronco corto y macizo que se tuerce: sus caras son facetas (la de la luz y la de la sombra se cruzan al subir).
    const tronco = lin([[x - t * 2.6, yb], [x - t * 1.1, yb - h * 0.1], [x - t * 1.2, yb - h * 0.3], [x - t * 3.4, yb - h * 0.52], [x - t * 2.3, yb - h * 0.56],
      [x - t * 0.3, yb - h * 0.42], [x + t * 0.2, yb - h * 0.58], [x + t * 1.2, yb - h * 0.58], [x + t * 0.9, yb - h * 0.44], [x + t * 3.1, yb - h * 0.52], [x + t * 3.5, yb - h * 0.46],
      [x + t * 1.3, yb - h * 0.3], [x + t * 1.1, yb - h * 0.1], [x + t * 2.8, yb]]) + 'Z';
    const giro = lin([[x - L * t * 2.6, yb], [x - L * t * 1.1, yb - h * 0.1], [x - L * t * 1.2, yb - h * 0.3], [x - L * t * 3.4, yb - h * 0.52], [x - L * t * 2.3, yb - h * 0.56],
      [x - L * t * 0.3, yb - h * 0.42], [x + L * t * 0.4, yb - h * 0.25], [x - L * t * 0.2, yb - h * 0.1], [x + L * t * 0.2, yb]]) + 'Z';
    const raices = `M${f1(x - h * 0.34)} ${f1(yb - h * 0.44)}V${f1(yb - h * 0.16)}M${f1(x - h * 0.25)} ${f1(yb - h * 0.42)}V${f1(yb - h * 0.27)}M${f1(x + h * 0.3)} ${f1(yb - h * 0.43)}V${f1(yb - h * 0.2)}M${f1(x + h * 0.38)} ${f1(yb - h * 0.45)}V${f1(yb - h * 0.33)}`;
    const c = facetas(x, yb - h * 0.62, h * 0.62, h * 0.4, [1, 0.94, 1.03, 0.95, 1.05, 0.97, 1.02, 0.93, 1.04, 0.96, 1.03, 0.94, 1.05, 0.96, 1.02, 0.95], L, 0.1, undefined, 0.55);
    return `<path class="rama raiz" d="${raices}"/><path class="tronco" d="${tronco}"/>${sombraTronco(giro)}${copaSvg(c)}`;
  }
  // Maquilishuat: el tronco esbelto, sus brazos y los racimos de flor (gemas rosadas) con huecos entre ellos.
  const t = h * 0.03, yr = yb - h * 0.42;
  const tronco = lin([[x - t * 1.7, yb], [x - t, yr], [x + t, yr], [x + t * 1.7, yb]]) + 'Z';
  const racimos = [[-0.24, 0.64, 0.13], [0.22, 0.69, 0.12], [-0.04, 0.83, 0.15], [0.29, 0.89, 0.1], [-0.31, 0.87, 0.1], [0.07, 0.99, 0.085]];
  const brazos = racimos.slice(0, 5).map(([dx, dy]) => `M${f1(x)} ${f1(yr + 1)}L${f1(x + dx * h * 0.45)} ${f1(yb - h * (dy * 0.75))}L${f1(x + dx * h * 0.85)} ${f1(yb - h * (dy - 0.03))}`).join('');
  const c = { base: '', luz: '', media: '', sombra: '', filo: '' };
  racimos.forEach(([dx, dy, r], i) => facetas(x + dx * h, yb - dy * h, r * h, r * h * 0.8, [[1, 0.8, 1.1, 0.85, 1, 0.9], [0.9, 1.1, 0.8, 1, 0.95, 1.05]][i % 2], L, i * 0.5, c));
  const caidas = [-0.36, -0.24, -0.13, -0.03, 0.08, 0.17, 0.28, 0.38].map((dx, i) => `M${f1(x + dx * h)} ${f1(yb - 1 - (i % 3) * 1.1)}l${f1(h * 0.018)} ${f1(-h * 0.01)}l${f1(h * 0.018)} ${f1(h * 0.01)}Z`).join('');
  // Pétalos que caen (ambiente): tres rombos que bajan girando desde la copa.
  const petalos = [[-0.2, 0.62], [0.18, 0.66], [0.02, 0.78]].map(([dx, dy]) => `<path class="petalo" d="M${f1(x + dx * h)} ${f1(yb - dy * h)}l2.2 -1.2l2.2 1.2l-2.2 1.2Z"/>`).join('');
  return `<path class="tronco" d="${tronco}"/>${sombraTronco(lin([[x + L * t * 0.1, yb], [x, yr], [x - L * t, yr], [x - L * t * 1.7, yb]]) + 'Z')}<path class="rama" d="${brazos}"/>`
    + `${copaSvg(c)}<path class="flores-caidas" d="${caidas}"/><g class="efecto-ambiente petalos">${petalos}</g>`;
}

// ---------------------------------------------------------------- la luna-moneda
/**
 * La moneda ₿ que sale de la luna: un canto (el grosor que se ve de lado), la cara con su borde en relieve y el signo con sus
 * dos barritas arriba y abajo, grabado (una sombra debajo y el trazo claro encima), y un brillo que la cruza al terminar de girar.
 * En unidades del radio de la luna.
 */
export function monedaB(cx, cy, r, id = 'm-moneda-c') {
  const signo = 'M-0.28 -0.5V0.5M-0.28 -0.5H0.08C0.42 -0.5 0.42 -0.03 0.08 -0.03H-0.28M0.08 -0.03H0.16C0.52 -0.03 0.52 0.5 0.16 0.5H-0.28'
    + 'M-0.12 -0.66V-0.5M0.08 -0.66V-0.5M-0.12 0.5V0.66M0.08 0.5V0.66';
  return `<g class="moneda-b" transform="translate(${f1(cx)} ${f1(cy)}) scale(${f1(r)})"><g class="moneda-gira">`
    + `<clipPath id="${id}"><circle r="0.92"/></clipPath>`
    + '<circle class="moneda-canto" cx="0.07" r="0.98"/><circle class="moneda-disco" r="0.96"/><circle class="moneda-cara" r="0.82"/>'
    + '<circle class="moneda-relieve" r="0.74"/>'
    + `<path class="moneda-grabado" transform="translate(0.035 0.045)" d="${signo}"/><path class="moneda-signo" d="${signo}"/>`
    + `<g clip-path="url(#${id})"><path class="moneda-brillo" d="M-0.5 -1.2L-0.2 -1.2L-0.9 1.2L-1.2 1.2Z"/></g></g></g>`;
}

// ---------------------------------------------------------------- el petroglifo (campamento 13C)
// La tarjeta de un campamento alcanzado es una laja de la misma roca facetada de la montaña: la cifra y la fecha en relieve (luz de
// arriba a la derecha: una copia clara corrida hacia la luz, una de sombra hacia el otro lado y la cara encima) y, a la izquierda, un
// glifo antiguo grabado a surco: la estación de luz (el hito de piedra con su farol) o, en la cumbre, el cuerno de roca con su bandera
// y una espiral de sol. Al abrirse, el glifo se «talla» (sus trazos se dibujan) y saltan unas astillas (el CSS; solo transform, opacity
// y el trazo).

const escT = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** La laja: un contorno irregular fijo (no depende de los datos: todas las piedras son de la misma cantera). */
const LAJA = [[12, 24], [30, 10], [70, 7], [118, 11], [168, 6], [212, 9], [230, 22], [234, 58], [231, 96], [218, 110], [168, 113], [112, 110], [56, 114], [20, 108], [8, 84], [6, 48]];

/** Facetas de la laja (como `facetas`, pero para un contorno dado): un anillo interior a media distancia y un vértice alto hacia la luz. */
function tallarLaja(v, cx, cy, rx, ry) {
  const n = v.length, acc = { luz: '', media: '', sombra: '', filo: '' };
  const w = v.map((_, i) => { const a = v[i], b = v[(i + 1) % n]; return [cx + ((a[0] + b[0]) / 2 - cx) * 0.74, cy + ((a[1] + b[1]) / 2 - cy) * 0.7]; });
  const P = [cx + rx * 0.12, cy - ry * 0.18];
  const tono = (pts, z) => {
    const mx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, my = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    const d = ((mx - cx) / rx) * 0.55 + ((my - cy) / ry) * -0.62 + z * 0.56;
    const tri = `${lin(pts)}Z`;
    if (d > 0.58) acc.luz += tri; else if (d > 0.36) acc.media += tri; else if (d < 0.1) acc.sombra += tri;
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, wp = w[(i + n - 1) % n];
    tono([wp, v[i], w[i]], 0.12);
    tono([w[i], v[i], v[j]], 0.12);
    tono([wp, w[i], P], 0.75);
    const ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], m = Math.hypot(ex, ey) || 1;
    if ((ey / m) * 0.55 + (-ex / m) * -0.62 > 0.4) acc.filo += `M${f1(v[i][0])} ${f1(v[i][1])}L${f1(v[j][0])} ${f1(v[j][1])}`;
  }
  return acc;
}

/** El glifo grabado: la estación de luz (hito de piedra y farol con sus rayos) o, en la cumbre, el cuerno, la bandera y el sol. */
function glifo(cima) {
  if (cima) {
    return 'M20 98H80'
      + 'M23 98L38 60L44 68L56 34L64 52L77 98'        // el pico con su cuerno de roca
      + 'M45 70L50 63L53 69'                           // el rellano de la cumbre
      + 'M50 63V36M50 36L61 40L50 44'                  // la bandera
      + 'M70 25a3 3 0 1 1 -3 -3a6 6 0 1 1 -6 6a9 9 0 0 1 9 -9'; // la espiral del sol, como en los grabados antiguos
  }
  return 'M18 98H82'
    + 'M37 98L40.5 62H55.5L59 98'                      // el hito de piedra
    + 'M39 86H57M40 74H56'                             // sus hiladas
    + 'M42 62V50L48 44L54 50V62'                       // el farol
    + 'M48 58.5Q45 55 48 51Q51 55 48 58.5'             // su llama
    + 'M48 38V31M58.5 43.5L63.5 39M37.5 43.5L32.5 39M62 52H68M34 52H28' // los rayos de luz
    + 'M22 98l-3 6M27 98l-3 6M70 98l3 6M76 98l3 6';    // la piedra donde se asienta
}

/** La laja tallada de la tarjeta de un campamento alcanzado: `cifra` («1M», «1 BTC»), `titulo` y `fecha` ya escrita («4 sept 2026»). */
export function petroglifo({ cifra, titulo, fecha, cima = false }) {
  const forma = `${lin(LAJA)}Z`;
  const t = tallarLaja(LAJA, 120, 60, 114, 54);
  // El grosor de la laja (su canto, visto abajo a la izquierda) y su sombra.
  const canto = `${lin(LAJA.map(([x, y]) => [x - 3, y + 6]))}Z`;
  // El grano de la piedra: puntitos oscuros y claros (fijos) y una grieta con su labio de luz.
  let grano = '', granoLuz = '';
  for (let k = 0; k < 46; k++) {
    const x = 16 + 208 * ((k * 0.618034) % 1), y = 16 + 88 * ((k * 0.381966 + 0.13 * Math.sin(k)) % 1);
    if (k % 3) grano += `M${f1(x)} ${f1(y)}h0.01`; else granoLuz += `M${f1(x)} ${f1(y)}h0.01`;
  }
  const grieta = 'M231 74L222 77L216 86L207 89';
  const titular = String(titulo ?? '').split(/\s/)[0].toUpperCase() || (cima ? 'CUMBRE' : 'CAMPAMENTO');
  const c = String(cifra ?? '');
  const fs = Math.min(44, 132 / (Math.max(2, c.length) * 0.6));
  const textos = `<text class="pt-titular" x="160" y="33" text-anchor="middle">${escT(titular)}</text>`
    + `<text class="pt-cifra" x="160" y="${f1(58 + fs * 0.36)}" text-anchor="middle" font-size="${f1(fs)}">${escT(c)}</text>`
    + `<text class="pt-fecha" x="160" y="99" text-anchor="middle">${escT(fecha)}</text>`;
  const g = glifo(cima);
  // Las astillas que saltan al tallar: siete lascas pequeñas (el CSS les da su rumbo con `.a0`…`.a6`).
  const astillas = [[50, 40], [58, 62], [40, 80], [64, 92], [130, 70], [186, 52], [168, 96]]
    .map(([x, y], k) => `<path class="pt-astilla a${k}" d="M${x} ${y}l${f1(2 + (k % 3))} ${f1(-1.2 - (k % 2))}l${f1(0.6 + (k % 2))} ${f1(2.4)}Z"/>`).join('');
  return `<svg class="pt-laja${cima ? ' pt-cima' : ''}" viewBox="0 0 240 124" aria-hidden="true" focusable="false">`
    + `<ellipse class="pt-suelo" cx="118" cy="118" rx="112" ry="6"/>`
    + `<path class="pt-canto" d="${canto}"/><path class="pt-piedra" d="${forma}"/>`
    + `<path class="pt-media" d="${t.media}"/><path class="pt-luz" d="${t.luz}"/><path class="pt-sombra" d="${t.sombra}"/>`
    + `<path class="pt-grano" d="${grano}"/><path class="pt-grano-luz" d="${granoLuz}"/>`
    + `<path class="pt-liquen" d="M14 92q4 -5 9 -2q3 5 -2 8q-5 1 -7 -6ZM198 12q6 -2 9 2q-2 4 -8 3ZM222 102q4 -1 5 2q-2 3 -5 1Z"/>`
    + `<path class="pt-grieta" d="${grieta}"/><path class="pt-grieta-luz" d="${grieta}" transform="translate(0.8 -0.8)"/>`
    + `<path class="pt-filo" d="${t.filo}"/>`
    // El surco del glifo: la pared que mira a la luz (clara, abajo a la izquierda), la que no (oscura) y el fondo.
    + `<g class="pt-glifo"><path class="pt-surco-luz" pathLength="1" transform="translate(-0.7 0.8)" d="${g}"/>`
    + `<path class="pt-surco-osc" pathLength="1" transform="translate(0.6 -0.7)" d="${g}"/><path class="pt-surco" pathLength="1" d="${g}"/></g>`
    + '<path class="pt-surco-osc pt-raya" pathLength="1" d="M92 26V100"/>'
    // El relieve: cada texto tres veces.
    + `<g class="pt-texto"><g class="pt-rel-osc" transform="translate(-0.9 1.1)">${textos}</g><g class="pt-rel-luz" transform="translate(0.7 -0.7)">${textos}</g><g class="pt-rel">${textos}</g></g>`
    + `<g class="pt-astillas">${astillas}</g></svg>`;
}

// ---------------------------------------------------------------------------------------------
// Campamento 15A · el grabado del Diario
// ---------------------------------------------------------------------------------------------
// Un grabado a tinta, como los de los periódicos viejos: la misma montaña de la app (rellano en la cumbre, cuerno de roca a la derecha,
// arista quebrada) pero dibujada con líneas. La luz llega de arriba a la derecha: la cara izquierda va rayada (trama), la derecha queda
// en papel con un lavado cálido cerca de la cumbre. El sendero son puntos de tinta y lo recorrido, un trazo naranja hasta «Tú».
// Sin texto, sin azar; colores por clases `dm-…` (bloque «Campamento 15A» de styles.css). ~20 nodos.
const DM_SENDA = [[122, 122], [90, 111], [142, 97], [100, 83], [134, 69], [106, 55], [126, 42], [114, 25]];
/** El punto a la fracción `t` (0–1) del largo de una línea quebrada y los puntos recorridos hasta él. */
const aLo = (pts, t) => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let resto = Math.min(1, Math.max(0, t)) * seg.reduce((a, b) => a + b, 0);
  const hecho = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (resto <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? Math.min(1, resto / seg[i]) : 0;
      const p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
      hecho.push(p);
      return { p, hecho };
    }
    resto -= seg[i];
    hecho.push(pts[i + 1]);
  }
  return { p: pts[0], hecho };
};
/** El grabado de la portada del Diario: la montaña con tu punto a la altura `altitud` (0 a 1). */
export function miniMontana({ altitud = 0.5 } = {}) {
  const { p, hecho } = aLo(DM_SENDA, altitud);
  const monte = [[10, 122], [50, 84], [62, 89], [97, 41], [109, 23], [118, 23], [126, 13], [133, 27], [150, 52], [165, 47], [230, 122]];
  const sombra = [[10, 122], [50, 84], [62, 89], [97, 41], [109, 23], [118, 23], [121, 40], [116, 58], [124, 76], [118, 98], [126, 122]];
  const nieve = [[98, 40], [109, 23], [118, 23], [126, 13], [133, 27], [141, 39], [135, 36], [129, 43], [122, 37], [115, 45], [108, 38], [103, 43]];
  // El cielo de grabado: rayas horizontales que se acortan hacia el sol.
  let cielo = '';
  for (let k = 0; k < 6; k++) { const y = 10 + k * 7; cielo += `M${6 + k * 3} ${y}H${150 - k * 9 - (k < 3 ? 40 : 0)}`; }
  let rayos = '';
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; rayos += `M${f1(198 + Math.cos(a) * 15)} ${f1(30 + Math.sin(a) * 15)}L${f1(198 + Math.cos(a) * (k % 2 ? 19 : 22))} ${f1(30 + Math.sin(a) * (k % 2 ? 19 : 22))}`; }
  // Pinos de tinta al pie, a los dos lados del arranque del sendero.
  const pinos = [[36, 122, 9], [50, 122, 12], [62, 122, 8], [172, 122, 10], [186, 122, 13], [200, 122, 9]]
    .map(([x, y, h]) => `M${x} ${y}L${f1(x - h * 0.42)} ${f1(y - h * 0.4)}H${f1(x - h * 0.2)}L${x} ${y - h}L${f1(x + h * 0.2)} ${f1(y - h * 0.4)}H${f1(x + h * 0.42)}Z`).join('');
  return '<svg class="dm" viewBox="0 0 240 132" aria-hidden="true" focusable="false"><defs>'
    + '<pattern id="dm-trama" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect class="dm-tr-fondo" width="3.2" height="3.2"/><path class="dm-tr" d="M0 1.6H3.2"/></pattern>'
    + '</defs>'
    + `<path class="dm-cielo" d="${cielo}"/>`
    + '<circle class="dm-sol" cx="198" cy="30" r="10"/>'
    + `<path class="dm-rayos" d="${rayos}"/>`
    // La sierra del fondo, rayada y tenue.
    + '<path class="dm-sierra" d="M0 104L22 92L40 97L70 80L92 88L118 76L150 86L176 72L204 84L222 80L240 88V122H0Z"/>'
    + `<path class="dm-monte" d="${lin(monte)}Z"/>`
    + `<path class="dm-luz" d="M118 23L126 13L133 27L150 52L165 47L178 62L140 70L124 76L116 58L121 40Z"/>`
    + `<path class="dm-sombra" d="${lin(sombra)}Z"/>`
    + `<path class="dm-nieve" d="${lin(nieve)}Z"/>`
    + `<path class="dm-arista" d="M118 23L121 40L116 58L124 76L118 98L126 122M133 27L140 46M150 52L158 70"/>`
    + `<path class="dm-silueta" d="${lin(monte)}"/>`
    + `<path class="dm-senda" d="${lin(DM_SENDA)}"/>`
    + `<path class="dm-hecho" d="${lin(hecho)}"/>`
    + `<path class="dm-pinos" d="${pinos}"/>`
    + '<path class="dm-suelo" d="M4 122.5H236M22 127H96M118 127H218"/>'
    + `<circle class="dm-yo-halo" cx="${f1(p[0])}" cy="${f1(p[1])}" r="7"/><circle class="dm-yo" cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.4"/>`
    + '</svg>';
}

// ---------------------------------------------------------------------------------------------
// Campamento 15B · piedritas, farol de cumpleaños, luciérnagas y sismógrafo. Funciones puras, sin azar y sin <defs> propios (las
// piedritas salen muchas veces por página); los colores los pone el CSS (bloque «Campamento 15B»).
// ---------------------------------------------------------------------------------------------
/**
 * Una piedra de río con cuatro anclas (izquierda, arriba, derecha, abajo) desplazadas por `v`, para que cada una sea distinta: el
 * contorno, la cara que mira a la luz (arriba a la derecha), la cara en sombra (abajo a la izquierda), un filo de luz y, si `veta`,
 * la veta de cuarzo que las hace reconocibles (las piedras de una apacheta se escogen por bonitas).
 */
function piedra(cx, cy, rx, ry, v, tono = 0, veta = false) {
  const K = 0.62;
  const L = [cx - rx, cy + v[0] * ry], T = [cx + v[1] * rx, cy - ry], Rr = [cx + rx, cy + v[2] * ry], B = [cx + v[3] * rx, cy + ry];
  const P = (q) => `${f1(q[0])} ${f1(q[1])}`;
  const arco = (a, b, ax, ay, bx, by) => `C${f1(a[0] + ax)} ${f1(a[1] + ay)} ${f1(b[0] + bx)} ${f1(b[1] + by)} ${P(b)}`;
  const kx = K * rx, ky = K * ry;
  const lt = arco(L, T, 0, -ky, -kx, 0), tr = arco(T, Rr, kx, 0, 0, -ky), rb = arco(Rr, B, 0, ky, kx, 0), bl = arco(B, L, -kx, 0, 0, ky);
  const c = [cx + rx * 0.18, cy - ry * 0.05];
  const contorno = `M${P(L)}${lt}${tr}${rb}${bl}Z`;
  // La cara iluminada: de la cima a la derecha por el borde y de vuelta por el centro; la sombra: de la derecha baja a la izquierda.
  const luz = `M${P(T)}${tr}L${f1(c[0] + rx * 0.1)} ${f1(c[1] + ry * 0.2)}L${f1(cx - rx * 0.35)} ${f1(cy - ry * 0.35)}Z`;
  const som = `M${f1(cx + rx * 0.62)} ${f1(cy + ry * 0.72)}${arco([cx + rx * 0.62, cy + ry * 0.72], B, -kx * 0.3, ky * 0.25, kx * 0.4, 0)}${bl}L${f1(cx - rx * 0.2)} ${f1(cy + ry * 0.25)}Z`;
  const filo = `M${f1(cx - rx * 0.55)} ${f1(cy - ry * 0.72)}Q${f1(T[0])} ${f1(cy - ry * 1.02)} ${f1(cx + rx * 0.72)} ${f1(cy - ry * 0.55)}`;
  const vt = veta ? `<path class="pi-veta" d="M${f1(cx - rx * 0.9)} ${f1(cy + ry * 0.12)}Q${f1(cx - rx * 0.05)} ${f1(cy + ry * 0.62)} ${f1(cx + rx * 0.92)} ${f1(cy - ry * 0.02)}"/>` : '';
  return `<g class="pi-p pi-t${tono}"><path class="pi-cuerpo" d="${contorno}"/><path class="pi-luz" d="${luz}"/><path class="pi-som" d="${som}"/>${vt}<path class="pi-filo" d="${filo}"/><path class="pi-borde" d="${contorno}"/></g>`;
}
/** Una piedrita (el gesto de la apacheta): una piedra de río con su veta de cuarzo, facetada con la luz del proyecto. */
export function piedrita() {
  return '<svg class="pie-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    + '<ellipse class="pi-suelo" cx="12.4" cy="19.6" rx="9.4" ry="1.7"/>'
    + `<g class="pi-una">${piedra(12, 13.4, 9.4, 6.3, [0.22, -0.16, 0.08, 0.1], 0, true)}</g></svg>`;
}
// Las piedras de la apacheta, de abajo arriba: tamaño, forma (anclas), desplazamiento lateral (equilibrio) y tono.
const APACHETA = [
  { rx: 9.4, ry: 3.9, v: [0.3, -0.2, 0.15, 0.08], dx: 0, t: 0 },
  { rx: 7.2, ry: 3.3, v: [0.1, 0.22, 0.3, -0.1], dx: 1.1, t: 1 },
  { rx: 5.8, ry: 2.9, v: [0.35, -0.3, 0.05, 0.15], dx: -0.9, t: 2 },
  { rx: 4.6, ry: 2.5, v: [0.15, 0.12, 0.35, 0], dx: 0.7, t: 0 },
  { rx: 3.5, ry: 2.4, v: [0.3, -0.05, 0.2, 0.1], dx: -0.2, t: 1 },
];
/** La apacheta de `n` piedritas (de 1 a 5 se apilan en equilibrio, cada una distinta; más de 5 se quedan en 5). */
export function apacheta(n = 1) {
  const k = Math.min(5, Math.max(1, Math.round(Number(n) || 1)));
  if (k === 1) return piedrita();
  let y = 21.2, s = '';
  const alto = APACHETA.slice(0, k).reduce((a, p) => a + p.ry * 1.72, 0);
  const esc = Math.min(1, 19.5 / alto);
  APACHETA.slice(0, k).forEach((p, i) => {
    const rx = p.rx * esc, ry = p.ry * esc;
    y -= ry;
    s += piedra(12 + p.dx * esc, y, rx, ry, p.v, p.t, i === k - 1);
    y -= ry * 0.72;
  });
  return `<svg class="pie-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><ellipse class="pi-suelo" cx="12.4" cy="21.6" rx="${f1(10 * esc + 0.4)}" ry="1.5"/>${s}</svg>`;
}
/**
 * El farol extra de un cumpleaños: un farolito de papel facetado (el lenguaje de los faroles de los campamentos: tejado de dos aguas,
 * cara en sombra, filo de luz) sobre una estaca clavada en una piedra; la inicial va recortada en el papel y la llama la enciende por
 * detrás. Cuatro papelitos de fiesta alrededor. (x, y) es la base; `k`, la escala de la escena.
 */
export function farolCumple({ inicial = '?', x = 0, y = 0, k = 1 } = {}) {
  const letra = escT(String(inicial || '?').slice(0, 2));
  return `<g class="farol-cumple" transform="translate(${f1(x)} ${f1(y)}) scale(${k})">`
    + '<ellipse class="fc-charco" cy="0" rx="18" ry="4.2" fill="url(#m-luz)"/>'
    + '<circle class="fc-halo" cy="-17" r="24" fill="url(#m-luz)"/>'
    + '<circle class="efecto-ambiente fc-pulso" cy="-17" r="15" fill="url(#m-luz)"/>'
    + '<path class="fc-piedra" d="M-5.2 0.6L-4 -2.6L-0.8 -3.6L3.4 -2.9L5.4 0.6Z"/><path class="fc-piedra-som" d="M0.4 0.6L-0.8 -3.6L3.4 -2.9L5.4 0.6Z"/>'
    + '<path class="fc-estaca" d="M0 -3V-6.6"/>'
    // El cuerpo: ocho caras vistas de frente (tres se ven), más ancho a media altura.
    + '<path class="fc-papel" d="M-5.4 -6.4L-8.2 -11V-23L-5.4 -27.6H5.4L8.2 -23V-11L5.4 -6.4Z"/>'
    + '<ellipse class="fc-brillo" cy="-17" rx="5.2" ry="8.4"/>'
    + '<path class="fc-cara-som" d="M-5.4 -6.4L-8.2 -11V-23L-5.4 -27.6Z"/>'
    + '<path class="fc-cara-luz" d="M5.4 -6.4L8.2 -11V-23L5.4 -27.6Z"/>'
    + '<path class="fc-costilla" d="M-5.4 -6.6V-27.4M5.4 -6.6V-27.4"/>'
    + '<path class="fc-borde" d="M-5.4 -6.4L-8.2 -11V-23L-5.4 -27.6H5.4L8.2 -23V-11L5.4 -6.4Z"/>'
    + `<text class="fc-letra" y="-12.6" text-anchor="middle">${letra}</text>`
    // La boca de abajo con su brasa y el tejado de dos aguas (como los faroles de los campamentos), con su argolla.
    + '<path class="fc-aro" d="M-5.8 -6.6H5.8V-5.2H-5.8Z"/><ellipse class="fc-brasa" cy="-7.4" rx="2.6" ry="0.9"/>'
    + '<path class="fc-techo" d="M-7.2 -27.4H7.2L0 -32.4Z"/><path class="fc-techo-luz" d="M0 -32.4L7.2 -27.4H3.6Z"/>'
    + '<path class="fc-argolla" d="M-1.5 -32.6A1.6 1.6 0 1 1 1.5 -32.6"/>'
    + '<g class="efecto-ambiente fc-llama"><ellipse cy="-9.2" rx="2.2" ry="2.8"/></g>'
    // Papelitos de fiesta: cuatro, quietos (con «todos» flotan un poco).
    + '<g class="fc-fiesta"><path class="fc-c1" d="M-12.6 -30.4l1.6 -1.6 1.6 1.6 -1.6 1.6Z"/><path class="fc-c2" d="M11 -34.2h2.6v1.4h-2.6Z" transform="rotate(-24 12.3 -33.5)"/>'
    + '<circle class="fc-c3" cx="13.4" cy="-24.6" r="1.1"/><path class="fc-c2" d="M-14.4 -21.6h2.4v1.3h-2.4Z" transform="rotate(32 -13.2 -21)"/></g>'
    + '</g>';
}
// Las luciérnagas: posiciones fijas en fracciones del ancho y del alto (todas en el 40 % de abajo, lejos del saldo); las cuatro
// últimas solo salen en la época de lluvias.
const LUCIERNAGAS = [[0.07, 0.84], [0.19, 0.77], [0.29, 0.89], [0.4, 0.81], [0.55, 0.9], [0.63, 0.79], [0.76, 0.86], [0.9, 0.8],
  [0.13, 0.92], [0.47, 0.75], [0.7, 0.93], [0.95, 0.9]];
/**
 * La escala común conserva el tamaño del halo y las distancias de vuelo en
 * pantalla grande. El centro de cada círculo es su posición en el valle.
 * Brillo (opacidad) y vuelo (transformación) pueden animarse en el mismo nodo.
 */
export function luciernagas({ W = 300, H = 400 } = {}) {
  const r = Number(Math.max(1, Math.min(1.5, W / 700)).toFixed(2));
  const s = LUCIERNAGAS.map(([fx, fy], i) => `<circle class="lu lu-${i + 1}" cx="${f1(fx * W / r)}" cy="${f1(fy * H / r)}" r="7" fill="url(#m-lu)"/>`).join('');
  return `<g class="luciernagas efecto-ambiente" transform="scale(${r})" aria-hidden="true">${s}</g>`;
}
/**
 * La tira del sismógrafo de la tele (600×120 de referencia): papel cuadriculado que entra por el rodillo, la línea de tinta del precio y
 * la pluma con su gota de tinta en el último punto, montada en un brazo que sale de la caja del aparato. Sin texto ni colores de alarma.
 * `puntos` sale de `lib.muestrasSismo` (x 0–1, y 0–1 con 1 arriba).
 */
export function sismografo({ puntos = [], ancho = 600, alto = 120 } = {}) {
  const x0 = 14, x1 = ancho - 78, y0 = 22, y1 = alto - 20, top = 8, bot = alto - 8, rod = x1 + 8;
  const X = (p) => x0 + p.x * (x1 - x0), Y = (p) => y1 - p.y * (y1 - y0);
  const d = puntos.map((p, i) => `${i ? 'L' : 'M'}${f1(X(p))} ${f1(Y(p))}`).join('');
  const u = puntos.at(-1) ?? { x: 1, y: 0.5 };
  const tx = X(u), ty = Y(u);
  // Borde izquierdo rasgado (la tira se arrancó a medianoche): dientes fijos.
  let roto = '';
  for (let yy = bot, i = 0; yy > top; yy -= 6, i++) roto += `L${f1(x0 - 6 + (i % 3 === 1 ? 3.2 : i % 3 === 2 ? 1.2 : 0))} ${f1(Math.max(top, yy - 6))}`;
  const papel = `M${x0 - 6} ${top}H${rod + 4}V${bot}H${x0 - 6}${roto}Z`;
  let fina = '', gruesa = '', horas = '';
  for (let x = x0 + 6; x < rod; x += 12) {
    const raya = `M${x} ${top + 4}V${bot - 4}`;
    if ((x - x0 - 6) % 60 === 0) gruesa += raya; else fina += raya;
  }
  for (let y = top + 6, i = 0; y < bot - 2; y += 12, i++) {
    const raya = `M${x0 - 2} ${y}H${rod}`;
    if (i % 4 === 2) gruesa += raya; else fina += raya;
  }
  for (let x = x0 + 6; x < rod; x += 60) horas += `M${x} ${top}V${top + 5}M${x} ${bot}V${bot - 5}`;
  // El brazo: del eje en la caja a la pluma; la pluma es una cápsula a lo largo del brazo, cerca de la punta.
  const ex = ancho - 30, ey = alto / 2, dx = tx - ex, dy = ty - ey, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const q = (a, b) => `${f1(tx - ux * a + nx * b)} ${f1(ty - uy * a + ny * b)}`;
  const pluma = `M${q(3.5, 0)}L${q(7, 2.6)}L${q(20, 2.6)}L${q(20, -2.6)}L${q(7, -2.6)}Z`;
  return `<svg class="sm-svg" viewBox="0 0 ${ancho} ${alto}" aria-hidden="true" focusable="false">`
    + `<g class="sm-tira"><path class="sm-sombra" d="${papel}" transform="translate(2 4)"/><path class="sm-papel" d="${papel}"/>`
    + `<path class="sm-fina" d="${fina}"/><path class="sm-gruesa" d="${gruesa}"/><path class="sm-hora" d="${horas}"/>`
    + `<path class="sm-margen" d="M${x0 - 4} ${top + 4}H${rod}M${x0 - 4} ${bot - 4}H${rod}"/>`
    + (d ? `<path class="sm-tinta-c" d="${d}"/><path class="sm-tinta" d="${d}"/>` : '')
    + `<path class="sm-luz" d="M${x0 - 4} ${top + 1}H${rod}"/></g>`
    // El rodillo por donde entra el papel y la caja del aparato.
    + `<rect class="sm-rodillo" x="${rod}" y="${top - 6}" width="18" height="${bot - top + 12}" rx="6"/><rect class="sm-rodillo-luz" x="${rod + 10}" y="${top - 3}" width="3" height="${bot - top + 6}" rx="1.5"/>`
    + `<path class="sm-rodillo-som" d="M${rod + 2} ${top - 2}V${bot + 2}"/>`
    + `<path class="sm-caja" d="M${rod + 20} ${top - 8}H${ancho - 4}a4 4 0 0 1 4 4V${bot + 4}a4 4 0 0 1 -4 4H${rod + 20}Z"/>`
    + `<path class="sm-caja-filo" d="M${rod + 22} ${top - 7}H${ancho - 5}"/>`
    + `<rect class="sm-placa" x="${ancho - 44}" y="${bot - 18}" width="28" height="9" rx="2"/><path class="sm-placa-l" d="M${ancho - 39} ${bot - 13.5}H${ancho - 21}"/>`
    + `<circle class="sm-tornillo" cx="${ancho - 12}" cy="${top + 2}" r="2"/><circle class="sm-tornillo" cx="${ancho - 12}" cy="${bot - 2}" r="2"/>`
    + `<path class="sm-brazo-s" d="M${f1(ex)} ${f1(ey + 2)}L${f1(tx - ux * 12)} ${f1(ty - uy * 12 + 2.5)}"/>`
    + `<path class="sm-brazo" d="M${f1(ex)} ${f1(ey)}L${f1(tx - ux * 12)} ${f1(ty - uy * 12)}"/>`
    + `<path class="sm-pluma" d="${pluma}"/>`
    + `<circle class="sm-eje" cx="${ex}" cy="${ey}" r="7"/><circle class="sm-eje-c" cx="${ex}" cy="${ey}" r="2.4"/>`
    + `<circle class="sm-gota-h" cx="${f1(tx)}" cy="${f1(ty)}" r="6"/><circle class="sm-gota" cx="${f1(tx)}" cy="${f1(ty)}" r="3"/><circle class="sm-gota-b" cx="${f1(tx + 0.9)}" cy="${f1(ty - 1)}" r="0.9"/>`
    + '</svg>';
}

// ---------------------------------------------------------------- campamento 16A
/**
 * El reloj de sol (idea 35): la sombra de la cumbre cae sobre el suelo según la hora real de El Salvador y once piedritas marcan
 * de las 7 a las 17. La sombra (`.reloj-sombra`) la coloca `montana.js: colocarReloj` (cada 5 minutos). Ambiente.
 */
export function relojDeSol(sx, gy, W, evitar = null) {
  let alcance = Math.max(30, Math.min(sx - 10, W - sx - 10, W * 0.42));
  // (Pulido del paisaje bajo) Con `evitar` ([x0, x1], la calle del pueblo en el mismo suelo), el reloj se estrecha para no poner sus
  // piedritas en la calle; si ni así cabe, las de ese lado no se ponen.
  if (evitar) {
    const hueco = evitar[1] < sx ? sx - evitar[1] - 8 : evitar[0] > sx ? evitar[0] - sx - 8 : 0;
    if (hueco >= 30) alcance = Math.min(alcance, hueco);
  }
  let piedras = '', medio = '';
  // Once piedritas planas (en perspectiva: elipses), algo mayores a las 9, 12 y 15, y un gnomon corto en el centro. (Campamento 39,
  // idea 128) Del mismo color: las diez en un trazo y la de las 12 (algo más viva) en otro; cada piedra, un subtrazo «M…Z».
  for (let h = 7; h <= 17; h++) {
    const g = h === 12 ? 1.5 : h % 3 === 0 ? 1.2 : 1, px = sx + ((h - 12) / 5) * alcance;
    if (evitar && px > evitar[0] - 4 && px < evitar[1] + 4) continue;
    const x = Number(f1(px)), y = Number(f1(gy)), a = Number(f1(2.3 * g)), b = Number(f1(1.1 * g));
    const d = `M${f1(x - a)} ${f1(y)}a${f1(a)} ${f1(b)} 0 1 0 ${f1(2 * a)} 0a${f1(a)} ${f1(b)} 0 1 0 ${f1(-2 * a)} 0Z`;
    if (h === 12) medio = d; else piedras += d;
  }
  const trazo = (d, c) => (d ? `<path class="${c}" d="${d}"/>` : '');
  return `<g class="efecto-ambiente reloj" data-sx="${f1(sx)}" data-gy="${f1(gy)}" data-alcance="${f1(alcance)}" aria-hidden="true"><path class="reloj-sombra" d=""/>${trazo(piedras, 'reloj-piedra')}${trazo(medio, 'reloj-piedra reloj-medio')}<path class="reloj-gnomon" d="M${f1(sx)} ${f1(gy)}v-7"/></g>`;
}

/** La monedita que queda brillando en el fondo del lago por cada venta (idea 40; hasta 5). */
export function monedasDelLago(cx, cy, rx, ry, n) {
  const sitios = [[-0.35, 0.12], [0.12, 0.3], [0.4, 0.02], [-0.08, 0.34], [0.26, 0.2]];
  return sitios.slice(0, Math.min(5, n)).map(([x, y], i) => `<g class="lago-moneda" transform="translate(${f1(cx + rx * x)} ${f1(cy + ry * y)})"><ellipse class="lm-brillo" rx="5.6" ry="2.8"/><ellipse class="lm-disco" rx="2.9" ry="1.5"/><path class="lm-raya" d="M-1.7 -0.4q1.7 -1 3.4 0"/></g>`.replace('class="lago-moneda"', `class="lago-moneda m${i}"`)).join('');
}

// ---------------------------------------------------------------- (Campamento 46) el cielo de aquí
/**
 * (Idea 180) Las figuras del cielo que se ve desde El Salvador al anochecer, como en una carta del cielo (norte arriba, este a la
 * izquierda), en unidades de la figura: [x, y, r], con `r` el radio de la estrella en px (de 0.45 a 1.6, como las demás). No son un
 * dibujo nuevo: son unas veinte de las 46 estrellas de siempre, colocadas donde están de verdad (montana.js gasta igual sus `rnd()`).
 *   orion    Orión (Betelgeuse, Bellatrix, Meissa, el cinturón, la espada, Saiph y Rigel), Aldebarán y las Siete Cabritas (las Pléyades)
 *   alacran  el Alacrán (Escorpio): Antares, las tenazas y la cola con su aguijón
 */
export const FIGURAS_CIELO = {
  orion: [[0, 0, 1.55], [0.5, 0.05, 1.15], [0.27, -0.22, 0.8], [0.17, 0.42, 1.05], [0.27, 0.39, 1.05], [0.37, 0.35, 1.05], [0.25, 0.58, 0.6], [0.26, 0.66, 0.7], [0.08, 0.85, 1.05], [0.6, 0.8, 1.45],
    [0.95, -0.3, 1.3], [1.03, -0.34, 0.6], [1.08, -0.39, 0.55],
    [1.32, -0.72, 0.6], [1.37, -0.74, 0.55], [1.41, -0.69, 0.6], [1.35, -0.66, 0.5], [1.3, -0.67, 0.5], [1.44, -0.75, 0.45], [1.38, -0.79, 0.45]],
  alacran: [[0.38, -0.56, 1.1], [0.33, -0.4, 1.15], [0.3, -0.24, 0.85], [0.44, -0.66, 0.6], [0.16, -0.3, 0.75], [0.05, -0.18, 1.6], [-0.02, -0.07, 0.85], [-0.05, 0.12, 1.05],
    [-0.07, 0.3, 0.9], [-0.05, 0.45, 0.85], [0.03, 0.6, 0.85], [0.18, 0.7, 1.05], [0.33, 0.68, 0.85], [0.4, 0.58, 0.95], [0.33, 0.5, 1.25], [0.28, 0.48, 0.8]],
};
/**
 * (180) Dónde cabe una figura: el mayor tamaño (su alto, de `alto[1]` a `alto[0]` px) y el primer sitio, de arriba abajo y de izquierda
 * a derecha (cada `paso` px), en que todas sus estrellas, con 5 px de aire, caen en el cielo libre (`libre(x, y)`: lo decide quien
 * llama: ni la montaña, ni los textos, ni la luna); con `cerca`, el de ese tamaño más cerca de ese punto. Devuelve { x, y, s } (el
 * origen y la escala de la figura) o null si no cabe.
 */
export function sitioFigura(pts, { libre, alto = [70, 170], paso = 6, W = 2600, H = 1500, cerca = null }) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), h0 = y1 - y0 || 1;
  const AIRE = [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]];
  for (let a = alto[1]; a >= alto[0]; a *= 0.88) {
    const s = a / h0;
    let mejor = null, dm = Infinity;
    for (let y = -y0 * s; y + y1 * s < H; y += paso) {
      for (let x = -x0 * s; x + x1 * s < W; x += paso) {
        // Con `cerca` ([x, y]), de los sitios de ese tamaño, el que deja el centro de la figura más cerca de ese punto (lo que no
        // mejora al mejor ya hallado ni se mira).
        const d = cerca ? Math.hypot(x + ((x0 + x1) / 2) * s - cerca[0], y + ((y0 + y1) / 2) * s - cerca[1]) : 0;
        if (d >= dm || !pts.every(([px, py]) => AIRE.every(([dx, dy]) => libre(x + px * s + dx, y + py * s + dy)))) continue;
        if (!cerca) return { x, y, s };
        dm = d; mejor = { x, y, s };
      }
    }
    if (mejor) return mejor;
  }
  return null;
}
/** (Idea 182) El lucero: un destello de cuatro puntas (largo `l`), relleno, en un solo trazo. */
export function luceroD(x, y, l) {
  const c = l * 0.22;
  return `M${f1(x)} ${f1(y - l)}Q${f1(x + c)} ${f1(y - c)} ${f1(x + l)} ${f1(y)}Q${f1(x + c)} ${f1(y + c)} ${f1(x)} ${f1(y + l)}Q${f1(x - c)} ${f1(y + c)} ${f1(x - l)} ${f1(y)}Q${f1(x - c)} ${f1(y - c)} ${f1(x)} ${f1(y - l)}Z`;
}

// 161 · Un refugio en miniatura. El viajero pisa la pendiente a la
// altura de la fracción real de la meta. La laja original va delante.
export function refugioBandera(alLlegar, cima, avance) {
  const cielo = alLlegar ? ['#152749','#b87176','#605478','#263653','#173347'] :
    cima ? ['#326496','#ffc77d','#787d96','#3b6378','#1a444c'] :
      ['#4a93a9','#ffda94','#68968d','#3f756d','#133d46'];
  const [a,b,c,d,e] = cielo;
  const x = 32+190*avance;
  const y = 100-29*avance;
  const dibujo = `<svg viewBox="0 0 320 116" class="m-paisaje" aria-hidden="true" focusable="false">
    <defs><linearGradient id="m-tarde" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".85" stop-color="${b}"/></linearGradient></defs>
    <path fill="url(#m-tarde)" d="M0 0H320V116H0Z"/>
    ${alLlegar ? `<path fill="#fff3bf" d="M216 9a13 13 0 1 0 14 18q-17 1-14-18"/>
      <path fill="#ffdfa8" d="M177 9l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM283 17l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"/>
      <path fill="none" stroke="#ffe1ad" stroke-width="2" stroke-linecap="round" d="M18 10h.2M65 7h.1M104 17h.2M151 7h.2M194 25h.2M257 12h.1M302 34h.1"/>` :
      `<circle cx="110" cy="38" r="23" fill="#fff1a8" opacity=".25"/><circle cx="110" cy="38" r="17" fill="#ffedb6"/>
      <path fill="#fff1c6" opacity=".7" d="M6 23q13-4 21-3c9-15 27-9 29-2l23 5ZM73 46q12-5 27-5 10-8 20 0l23 4Z"/>
      <path stroke="${d}" stroke-width="1.6" fill="none" d="M132 22q4-2 8 2 3-5 7-4m5-8q3-1 6 2 2-3 6-3"/>`}
    <path fill="${c}" d="M0 58l59-29 46 32 37-17 42 7 43-29 62 31 31-23v86H0Z"/>
    <path fill="${d}" d="M0 75 57 45 80 57 106 52 160 68 205 36 211 40 227 22 210 54 291 48 320 66V116H0Z"/>
    <path fill="#ffe7c8" d="M35 40 59 29 79 43 64 37 61 42 53 36ZM192 46 227 22 250 33 233 30 221 44 222 35 210 44 207 39Z"/>
    <path fill="${e}" d="M0 57 9 46 18 68 29 44 38 65 43 52 53 76 73 67 98 78 110 64 120 76 138 62 150 70 174 53 184 69 219 58 260 62 279 41 288 57 300 24 307 46 317 24 320 38V116H0Z"/>
    <path fill="${alLlegar?'#324658':'#678859'}" d="M0 90Q123 81 201 64T320 57V116H0Z"/>
    <path fill="${e}" d="M0 86q65 3 128 26 132-16 192-46v50H0Z"/>
    ${alLlegar ? '' : `<path d="M32 100 222 71 268 69" fill="none" stroke="#ffe6b8" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="round"/>
      <path d="M32 100 222 71" fill="none" stroke="#ffad46" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="${avance*100} 101"/>
      <ellipse cx="${x}" cy="${y+3}" rx="27" ry="4" fill="#102431" opacity=".45"/>
      <path stroke="#502e2a" stroke-width="3" d="M257 10v46"/><path class="m-viento" fill="#ffd161" d="M258 10q6-3 14 0t13 0l-6 6 4 6q-5 3-12 0t-13 0Z"/>
      <ellipse fill="#142f33" cx="266" cy="69" rx="35" ry="4"/>
      <path fill="#ba5231" d="M236 68 257 35 278 35 299 68Z"/><path fill="#ff9c44" d="M236 68 257 35 277 68Z"/>
      <path fill="#ffdc87" d="M246 68 257 45 269 68Z"/><path fill="#6d352e" d="M254 68 257 45 266 68Z"/>
      <path stroke="#ffe498" stroke-width="2" d="M233 70 259 33M255 33 278 70M279 35 301 69"/>`}
    <path stroke="#ffcd7f" stroke-linecap="round" stroke-width="2" d="M10 106l-2-3m7 4 1-2M276 92l-1-4m5 3 4-3M238 111v-4m4 1 4-5M297 104l2-4"/>
  </svg>`;
  return {dibujo,izquierda:alLlegar?81:100*x/320,abajo:alLlegar?8:100*(113-y)/116};
}
