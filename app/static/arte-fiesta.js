// (Campamento 59) El arte de la fiesta del hito: funciones puras que devuelven SVG como texto, sin DOM. Los colores los pone el CSS
// (clases `fi-…`, con las variables que mueve la hora); nada de estilo en línea. Cada pieza que se mueve devuelve su caja [x, y, w, h]
// en píxeles de la escena: montana.js la pone en su propia capa pequeña (un <svg> hermano del principal) y la mueve entera.

const f1 = (n) => n.toFixed(1);
/** Un azar con semilla (el de la escena, `rnd()`, no se toca: la forma de la montaña no cambia). */
function azar(s) {
  let x = s >>> 0;
  return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
}
const circulo = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;

/**
 * Las ondas de la campana de la torre: tres arcos sobre la campana y su destello. (x, y): el centro de la campana; `k`: la escala del
 * pueblo. La capa entera late (escala y opacidad) una vez por toque. Dos trazos.
 * @param {number} x
 * @param {number} y
 * @param {number} k
 */
export function ondasCampana(x, y, k) {
  let d = '';
  for (let i = 1; i <= 3; i++) { const r = (2 + i * 2.2) * k; d += `M${f1(x - r * 0.8)} ${f1(y - r * 0.6)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r * 0.8)} ${f1(y - r * 0.6)}`; }
  const R = 9.4 * k;
  return { caja: [x - R, y - R * 1.05, 2 * R, R * 1.5], svg: `<path class="fi-onda" d="${d}"/><path class="fi-campana" d="${circulo(x, y, 1.1 * k)}"/>` };
}

/**
 * Los farolitos de papel que suben de la plaza: `n` (1 a 10) en una nube alrededor de (cx, cy), cada uno su halo, su cuerpo y su llama,
 * todos en tres trazos (uno por tono). La capa sube entera (transform). `semilla`: el mismo reparto en cada aparato.
 * (Campamento 60) `parte`: de los `n` de la nube, solo los pares (0) o los nones (1): así el halving pone ocho en dos capas intercaladas,
 * cuatro que suben y cuatro que se apagan a media altura. `hilera`: la noche del millón, diez en hilera, uno por cada cien mil, como una
 * escalera de luz hacia la cumbre (`dir`: hacia dónde sube, 1 a la derecha); el último, de oro y más grande, en sus dos trazos (cinco en
 * total).
 * @param {number} n
 * @param {number} cx
 * @param {number} cy
 * @param {number} k
 * @param {number} [semilla]
 * @param {{ parte?: 0 | 1, hilera?: boolean, dir?: number }} [o]
 */
export function farolitos(n, cx, cy, k, semilla = 59, { parte, hilera = false, dir = 1 } = {}) {
  const r = azar(semilla);
  let halos = '', cuerpos = '', llamas = '', oroH = '', oroC = '', x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) {
    let x, y, e;
    if (hilera) {
      // La escalera: de la plaza hacia arriba y hacia la cumbre, con un leve vaivén (no una regla).
      x = cx + dir * (i * 4.6 - 13) * k; y = cy - (i * 3.3 - 6) * k + (i % 2 ? 0.7 : -0.4) * k; e = k * (i === n - 1 ? 1.05 : 0.62 + r() * 0.08);
    } else {
      const a = (i / Math.max(1, n)) * Math.PI * 2 + r() * 0.8, dist = n > 1 ? (3 + r() * 6) * k : 0;
      x = cx + Math.cos(a) * dist * 1.6; y = cy + Math.sin(a) * dist - i * 1.2 * k; e = k * (0.55 + r() * 0.25);
    }
    if (parte !== undefined && i % 2 !== parte) continue;
    const oro = hilera && i === n - 1;
    const h = circulo(x, y, (oro ? 5.4 : 4.2) * e), c = `M${f1(x - 1.6 * e)} ${f1(y - 2.2 * e)}h${f1(3.2 * e)}l${f1(0.6 * e)} ${f1(3.9 * e)}h${f1(-4.4 * e)}Z`;
    if (oro) { oroH += h; oroC += c; } else { halos += h; cuerpos += c; }
    llamas += `M${f1(x - 0.8 * e)} ${f1(y + 2 * e)}h${f1(1.6 * e)}v${f1(0.8 * e)}h${f1(-1.6 * e)}Z`;
    const R = (oro ? 5.6 : 4.4) * e;
    x0 = Math.min(x0, x - R); x1 = Math.max(x1, x + R); y0 = Math.min(y0, y - R); y1 = Math.max(y1, y + R);
  }
  const oro = oroH ? `<path class="fi-halo fi-oro" d="${oroH}"/><path class="fi-cuerpo fi-oro" d="${oroC}"/>` : '';
  return { caja: [x0, y0, x1 - x0, y1 - y0], svg: `<path class="fi-halo" d="${halos}"/><path class="fi-cuerpo" d="${cuerpos}"/>${oro}<path class="fi-llama" d="${llamas}"/>` };
}

// ------------------------------------------------------------------ (Campamento 60) el toque del bloque
// La campana de la torre ya vive en su capa pequeña (campamento 49). Con un bloque nuevo, dos capas más, cada una con un trazo: la luz que
// se asoma al arco del campanario y un par de arcos a los lados (no arriba: no pisan la cúpula ni la cruz). Sin el naranja de la fiesta:
// de día, el oscuro del hueco; de noche, la cal (el CSS: `.red-onda`). La geometría sale de la caja de la campana (arte-pueblo.js: la
// campana mide 1.8 × 2.6 unidades del pueblo; el arco del campanario, 3.8 × 6, de 1 unidad bajo la campana a 2.4 sobre ella).

/**
 * Los arcos del toque, a los lados del campanario: `pares` pares de arcos (uno, o dos para los toques raros), como paréntesis «( )». (x, y):
 * el centro de la campana; `k`: la unidad del pueblo (el ancho de la campana / 1.8). Un trazo.
 * @param {number} x
 * @param {number} y
 * @param {number} k
 * @param {number} [pares]
 */
export function toqueBloque(x, y, k, pares = 1) {
  let d = '';
  const a = 0.5;
  let R = 0;
  for (let i = 0; i < Math.max(1, Math.min(2, pares)); i++) {
    const r = (3.6 + i * 2) * k, dx = r * Math.cos(a - i * 0.04), dy = r * Math.sin(a - i * 0.04);
    d += `M${f1(x - dx)} ${f1(y - dy)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(x - dx)} ${f1(y + dy)}M${f1(x + dx)} ${f1(y - dy)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + dx)} ${f1(y + dy)}`;
    R = r;
  }
  const m = R + 0.8 * k;
  return { caja: [x - m, y - m * 0.7, 2 * m, m * 1.4], svg: `<path class="red-onda" d="${d}"/>` };
}

/**
 * La luz que se asoma al arco del campanario (un trazo, del tamaño del hueco): la campana suelta luz un instante. (x, y): el centro de la
 * campana; `k`: la unidad del pueblo.
 * @param {number} x
 * @param {number} y
 * @param {number} k
 */
export function luzDelArco(x, y, k) {
  const a = 1.9 * k, arriba = y - 1.3 * k - 2.4 * k, abajo = y + 1.3 * k + 1.0 * k;
  const d = `M${f1(x - a)} ${f1(abajo)}L${f1(x - a)} ${f1(arriba + a)}Q${f1(x - a)} ${f1(arriba)} ${f1(x)} ${f1(arriba)}Q${f1(x + a)} ${f1(arriba)} ${f1(x + a)} ${f1(arriba + a)}L${f1(x + a)} ${f1(abajo)}Z`;
  return { caja: [x - a - 0.5, arriba - 0.5, 2 * a + 1, abajo - arriba + 1], svg: `<path class="red-luz" d="${d}"/>` };
}

/**
 * 357 · El tren de la última hora. La muesca del andén indica el instante
 * real. El vagón puede desplazarse unos píxeles si a esa hora llegaron
 * varios bloques. Se conservan todas las muescas y el total, y se ilustran
 * los quince más recientes. Dos trazos, hasta 15 usos y un rótulo.
 * @param {number} x0 ahora
 * @param {number} x1 hace una hora
 * @param {number} y
 * @param {number} t
 * @param {Array<{x:number,ultimo:boolean}>} puntos
 * @param {boolean|string} [rotulo]
 */
export function caminoDeBloques(x0, x1, y, t, puntos, rotulo = true) {
  const izq = Math.min(x0, x1), der = Math.max(x0, x1);
  const X = (/** @type {number} */ p) => x1 + p * (x0 - x1);
  const tren = puntos.slice(0, 15).map(p => ({ x: X(p.x), ultimo: p.ultimo })).sort((a, b) => a.x - b.x);
  const paso = Math.min(t * 1.8, (der - izq) / Math.max(1, tren.length - 1));
  const ancho = paso * 0.91;
  // Si chocan dos grupos, repartir el espacio alrededor del centro común.
  // Se trabaja en una vía sin el ancho de los vagones y se devuelve al final.
  const grupos = [];
  for (const [i, v] of tren.entries()) {
    const grupo = { x: v.x - i * paso, n: 1 };
    while (grupos.length && grupos.at(-1).x > grupo.x) {
      const a = grupos.pop();
      grupo.x = (a.x * a.n + grupo.x * grupo.n) / (a.n + grupo.n);
      grupo.n += a.n;
    }
    grupos.push(grupo);
  }
  let j = 0;
  for (const grupo of grupos) {
    const x = Math.max(izq, Math.min(der - (tren.length - 1) * paso, grupo.x));
    for (let i = 0; i < grupo.n; i++, j++) tren[j].x = x + j * paso;
  }

  const inicio = izq - t * .82, fin = der + t * .82;
  const arcos = Math.max(1, Math.round((fin - inicio) / (t * 2.8))), luz = (fin - inicio) / arcos;
  const base = y + t * .61;
  let via = `M${f1(inicio)} ${f1(y - t * .1)}H${f1(fin)}V${f1(base)}`;
  for (let i = 0; i < arcos; i++) {
    const x = fin - i * luz;
    via += `v${f1(t * .36)}h-${f1(t * .16)}V${f1(base)}Q${f1(x - luz / 2)} ${f1(y - t * .17)} ${f1(x - luz + t * .16)} ${f1(base)}v${f1(t * .36)}h-${f1(t * .16)}V${f1(base)}`;
  }
  via += `H${f1(inicio)}Z`;
  let marcas = `M${f1(inicio)} ${f1(y - t * .08)}H${f1(fin)}`;
  for (let i = 0; i <= 6; i++) marcas += `M${f1(X(i / 6))} ${f1(y - t * .18)}v${f1(t * .32)}`;
  const r = f1(t * .105);
  for (const p of puntos) marcas += `M${f1(X(p.x))} ${f1(y - t * .02)}l${r} ${r}-${r} ${r}-${r}-${r}Z`;
  let svg = `<path class="tc-regla" d="${via}"/><path class="tc-marcas" d="${marcas}"/>`;
  for (const v of tren) {
    const e = v.ultimo ? ancho : ancho * 0.91;
    svg += `<use${v.ultimo ? ' class="rh-ultimo"' : ''} href="#tv-${v.ultimo ? 'locomotora' : 'vagon'}" x="${f1(v.x - e / 2)}" y="${f1(y - t * 0.12 - e * 0.8)}" width="${f1(e)}" height="${f1(e * 0.8)}"/>`;
  }
  if (rotulo) {
    const x = rotulo === 'inicio' ? x0 : x1, n = puntos.length;
    const ahora = rotulo === 'ambos' ? `<tspan class="tc-ahora" x="${f1(x0)}" text-anchor="${x0 === izq ? 'start' : 'end'}">Ahora</tspan>` : '';
    svg += `<text class="tc-rotulo" x="${f1(x)}" y="${f1(y - t * 1.89)}" text-anchor="${x === izq ? 'start' : 'end'}">Última hora · ${n} ${n === 1 ? 'bloque' : 'bloques'}${ahora}</text>`;
  }
  return { caja: [izq - t, y - t * 3.1, der - izq + 2 * t, t * 4.2], svg };
}

/**
 * Una palma de cohete: `rayos` rayos desde el centro y una chispa al final de cada uno, en dos trazos. (x, y): el centro; `r`: el radio;
 * `c`: el color (0–3, clases `fi-c0`…`fi-c3`). La capa estalla entera (escala y opacidad).
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {number} c
 * @param {number} [rayos]
 */
export function palma(x, y, r, c, rayos = 12) {
  let d = '', pts = '';
  for (let i = 0; i < rayos; i++) {
    const a = (i / rayos) * Math.PI * 2 + 0.2, r0 = r * 0.28, r1 = r * (0.78 + 0.11 * ((i * 7) % 3));
    d += `M${f1(x + Math.cos(a) * r0)} ${f1(y + Math.sin(a) * r0)}L${f1(x + Math.cos(a) * r1)} ${f1(y + Math.sin(a) * r1 + r * 0.06)}`;
    const px = x + Math.cos(a) * r1 * 1.12, py = y + Math.sin(a) * r1 * 1.12 + r * 0.1;
    pts += `M${f1(px - 0.9)} ${f1(py)}h1.8`;
  }
  const R = r * 1.25 + 2;
  return { caja: [x - R, y - R, 2 * R, 2 * R], svg: `<path class="fi-rayos fi-c${c % 4}" d="${d}"/><path class="fi-chispas" d="${pts}"/>` };
}

/**
 * El farol del hito: un farolito de papel colgado de un cordel entre los dos faroles de la plaza, encendido hasta la medianoche del día
 * de la fiesta. Sin cifra ni nombre. (x0, x1): los postes; `y`: la altura del cordel (bajo sus lámparas); `k`: la escala. Tres trazos, quietos.
 * @param {number} x0
 * @param {number} x1
 * @param {number} y
 * @param {number} k
 */
export function farolHito(x0, x1, y, k) {
  const x = (x0 + x1) / 2, yc = y + 1.2 * k, yf = yc + 0.8 * k;
  const cordel = `M${f1(x0)} ${f1(y)}Q${f1(x)} ${f1(y + 2.4 * k)} ${f1(x1)} ${f1(y)}M${f1(x)} ${f1(yc)}v${f1(0.8 * k)}`;
  const cuerpo = `M${f1(x - 1.2 * k)} ${f1(yf)}h${f1(2.4 * k)}l${f1(0.45 * k)} ${f1(2.7 * k)}h${f1(-3.3 * k)}Z`;
  return `<g class="v-farol-hito" aria-hidden="true"><path class="fi-halo" d="${circulo(x, yf + 1.4 * k, 3.6 * k)}"/><path class="fi-cordel" d="${cordel}"/><path class="fi-cuerpo" d="${cuerpo}"/></g>`;
}

// 208 · La moneda del campanario. Ocho luminarias al inicio del rito.
// Cuatro se apagan en la segunda mitad, igual que en la procesión del valle.
export function medallaHalving() {
  // Un trazo para los cuatro puntos cardinales y el mismo girado para los intermedios.
  const hilera='M48 6l2.8 6L48 16l-2.8-4ZM90 48l-6 2.8L80 48l4-2.8ZM48 90l-2.8-6L48 80l2.8 4ZM6 48l6-2.8L16 48l-4 2.8Z';
  return `<svg class="fi-medalla" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
    <path fill="#a9502a" d="M24 63L17 93l15-7 8 9 8-25 9 25 9-9 13 6-7-30Z"/>
    <circle cx="48" cy="48" r="43" fill="#804125"/>
    <circle cx="48" cy="45" r="42" fill="#ffdf87" stroke="#c17839" stroke-width="2"/>
    <g transform="translate(0 -3)">
      <circle cx="48" cy="48" r="38" fill="#122f42"/>
      <circle cx="48" cy="48" r="31" fill="#254560" stroke="#ce9758"/>
      <path fill="#ffe097" d="${hilera}"/>
      <path class="fi-cuatro" fill="#ffad58" transform="rotate(45 48 48)" d="${hilera}"/>
      <circle cx="48" cy="48" r="25" fill="#e9903b" stroke="#ffdd85" stroke-width="2"/>
      <path fill="#16363d" d="M48 23a25 25 0 0 1 0 50Z"/>
      <path fill="#ffedb2" d="M29 52L42 35l6 9 5-7 15 20-15-9-5 5-8-9Z"/>
      <path fill="#c96e35" d="M26 58l12-8 8 6 2-2v18q-16 0-22-14Z"/>
      <path fill="#729f91" d="M48 60l11-6 10 7q-6 11-21 11Z"/>
      <path fill="#fff0be" d="M53 29l1.8 3.2L58 34l-3.2 1.4L53 39l-1.6-3.6L48 34l3.4-1.8ZM72 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
      <path fill="none" stroke="#fff0be" stroke-width="2" d="M48 22v52"/>
    </g></svg>`;
}

// 229 · La cinta del primer millón sirve también como estandarte en la plaza.
// El monograma está trazado para que se lea igual a cualquier escala.
export const monograma = '<path fill="none" stroke="#fff2bd" stroke-linejoin="round" stroke-linecap="round" stroke-width="4.5" d="m-19-5 6-5V9m-6 0h12m6 0v-19L8 2l9-12V9"/>';
export function cintaMillon() {
  return `<g>
    <path fill="#9b3632" d="M-26-37h52L21 9l10 36-17-5-6 11-8-29-10 29-6-11-16 5 11-36Z"/>
    <path fill="#ffc256" d="M-19-35h5l5 40-9 32-4-1 9-32Zm38 0h-5L9 5l9 32 4-1-9-32Z"/>
    <g transform="translate(0 -6)">
      <circle cy="3" r="36" fill="#833928"/>
      <circle r="36" fill="#ee9232" stroke="#ffdb7b" stroke-width="3"/>
      <circle r="31" fill="#143c51" stroke="#fee8a2" stroke-width="2"/>
      <path fill="#339396" d="M-28 12-16-8-5 1 9-16 27 11Q22 26 0 30q-20-2-28-18Z"/>
      <path fill="#19465b" d="M-28 12-11 4 1 11 17-4 28 12Q22 26 0 30q-20-2-28-18Z"/>
      <path fill="#ffce65" d="m0-28 2 5 6 .4-4 4 1 5-5-2-5 2 1-5-4-4 6-.4Z"/>
      <path fill="none" stroke="#ffb855" stroke-width="2" d="M-22 14q20 14 44 0"/>
      ${monograma}
      <path fill="#ffefad" d="M-13 20h4v4h-4zm7 2h4v4h-4zm8 0h4v4H2zm7-2h4v4H9Z"/>
    </g>
    <path fill="#fff2b1" d="M31-49l2 8 8 2-8 2-2 8-2-8-8-2 8-2Z"/>
  </g>`;
}
export const medallaMillon = () => `<svg class="fi-medalla fi-millon" viewBox="-48 -51 96 104" aria-hidden="true" focusable="false">${cintaMillon()}</svg>`;

// Un único grupo de luz a escala del pueblo. Las dos mitades se separan
// sobre el campanario cuando se apagan los cuatro faroles alternos.
export function eclipsePlaza(x, y, k) {
  const r=Math.min(40,Math.max(20,k*12));
  // La propia caja del SVG sitúa el eclipse. El creciente y los destellos
  // se dibujan juntos. Solo la mitad naranja necesita animarse por separado.
  return { caja:[x-r*1.6,y-r*1.6,r*3.2,r*3.2],vista:'-51.2 -51.2 102.4 102.4',svg:`
    <circle r="29" fill="#152c49" opacity=".86" stroke="#ffc667" stroke-dasharray="1 4" stroke-width="1.5"/>
    <path fill="#ffe8a9" fill-rule="evenodd" d="M0-21a21 21 0 0 0 0 42h1v-42ZM-11-16-1 0-11 16l-1.3-1.6L-3.5 0-12.3-14.4Z${Array.from({length:8},(_,i)=>`M${f1(37*Math.sin(i*Math.PI/4))} ${f1(37*Math.cos(i*Math.PI/4)-6)}l1.6 4.5 4 1.5-4 1.5-1.6 4.5-1.6-4.5-4-1.5 4-1.5Z`).join('')}"/>
    <path class="fi-luna" fill="#ff9733" d="M1-21a21 21 0 0 1 0 42Z"/>` };
}
