// Las láminas de «Tu historia» (493). El escenario de cada una es una foto del valle en 3D (`foto-gal-*.webp`), y aquí solo se dibujan los
// datos, en las medidas de la foto: la estrella en su cielo, la semana en su telar, la nota en su hoja. Sin estilos en línea.
// Las marcas data-i corresponden a su índice en el libro. En las obras densas, las marcas y puntos se agrupan para no superar los 400 nodos.
// El río y la cámara están en arte-viajes.js.
import { mayoriaExtra } from './lib.js';
import { foto } from './foto.js';
import { remanso } from './arte-piedras.js';

const f1 = (n) => n.toFixed(1);
/** (Campamentos 57 y 58) El tope de nodos de cualquier dibujo de «Tu historia» (lo comprueba `test_lib`). */
export const TOPE_NODOS = 400;
/** @type {[number, number]} */
const LAMINA = [640, 480];
/** Una lámina: la foto de su escenario con el dibujo encima. */
const lamina = (cual, clase, dibujo) => foto(`gal-${cual}`, LAMINA, clase, '', dibujo);
const lin = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('');
/** Un número fijo entre 0 y 1 para (i, k): da a cada pieza su forma propia, siempre la misma (no es azar). */
const fijo = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
/** Un punto (o varios) como trazo de largo casi cero con puntas redondas: miles de estrellas caben en un solo `<path>`. */
const punto = (x, y) => `M${f1(x)} ${f1(y)}h0.01`;
export const MES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// ================================================================ la constelación
// El cielo se lee como un calendario: cada mes es una figura, de izquierda a derecha y de arriba abajo, con su nombre debajo. Ocupa lo que
// queda sobre la cumbre y las nubes de la foto; el osito del telescopio mira desde abajo.
const CIELO = { x: 88, y: 22, an: 464, al: 190 };

/** Destello de cuatro puntas, relleno: largo `l`, cintura `c`. */
export const destello = (x, y, l, c) => `M${f1(x)} ${f1(y - l)}Q${f1(x + c)} ${f1(y - c)} ${f1(x + l)} ${f1(y)}Q${f1(x + c)} ${f1(y + c)} ${f1(x)} ${f1(y + l)}Q${f1(x - c)} ${f1(y + c)} ${f1(x - l)} ${f1(y)}Q${f1(x - c)} ${f1(y - c)} ${f1(x)} ${f1(y - l)}Z`;

/** La bóveda: lo que está a los lados cuelga un poco más, como el cielo visto desde abajo. */
const boveda = (x, hondo) => hondo * ((x - 320) / 232) ** 2;
/** Los meses con estrellas y el trozo de cielo de cada uno. Hasta año y medio, cada mes es una figura con su nombre; con más, el cielo es un
 * calendario: un año por hilera y un mes por columna. */
function mesesEnElCielo(estrellas) {
  /** @type {Map<string, number[]>} */
  const por = new Map();
  for (const e of estrellas) { const mes = e.fecha.slice(0, 7), g = por.get(mes); if (g) g.push(e.i); else por.set(mes, [e.i]); }
  const n = por.size;
  if (n > 18) {
    const a0 = Number([...por.keys()][0].slice(0, 4)), filas = Number([...por.keys()].at(-1).slice(0, 4)) - a0 + 1;
    const al = Math.min(40, (CIELO.al - 14) / filas), an = (CIELO.an - 34) / 12, y0 = CIELO.y + 14 + Math.max(0, (CIELO.al - 14 - al * filas) * 0.3);
    return [...por].map(([mes, indices]) => {
      const x = CIELO.x + 34 + (Number(mes.slice(5)) - 0.5) * an;
      return { mes, indices, an, al, x, y: y0 + (Number(mes.slice(0, 4)) - a0 + 0.5) * al + boveda(x, 24), fila: true, dice: '' };
    });
  }
  let filas = 1, mejor = 0;
  for (let f = 1; f <= Math.min(n, 14); f++) {
    const lado = Math.min(CIELO.an / Math.ceil(n / f) / 1.4, CIELO.al / f);
    if (lado > mejor) { mejor = lado; filas = f; }
  }
  const al = Math.min(CIELO.al / filas, 128), y0 = CIELO.y + (CIELO.al - al * filas) / 2, rotulo = 13; // lo que se deja debajo para el nombre
  return [...por].map(([mes, indices], k) => {
    const fila = Math.floor((k * filas) / n), desde = Math.ceil((fila * n) / filas), hasta = Math.ceil(((fila + 1) * n) / filas);
    const an = Math.min(CIELO.an / (hasta - desde), 190), x = CIELO.x + CIELO.an / 2 + (k - desde - (hasta - desde - 1) / 2) * an + (fijo(k, 41) - 0.5) * an * 0.12;
    return {
      mes, indices, an, al: al - rotulo, x, fila: false,
      y: y0 + fila * al + (al - rotulo) / 2 + (fijo(k, 42) - 0.5) * al * 0.07 + boveda(x, 12),
      dice: `${MES_C[Number(mes.slice(5)) - 1]}${!k || mes.endsWith('-01') ? ` ${mes.slice(0, 4)}` : ''}`,
    };
  });
}

// El toque y el dibujo comparten las mismas coordenadas. Dentro de su mes, las estrellas se reparten sin amontonarse (sucesión R2) y van por
// fecha de izquierda a derecha.
export function posicionesCielo(estrellas) {
  /** @type {[number, number][]} */
  const pos = Array(estrellas.length);
  mesesEnElCielo(estrellas).forEach((m, k) => {
    const n = m.indices.length, uno = n === 1;
    const sitios = m.indices.map((_, q) => [(0.5 + fijo(k, 43) + q * 0.7548776662) % 1, (0.5 + fijo(k, 44) + q * 0.5698402909) % 1]).sort((a, b) => a[0] - b[0]);
    m.indices.forEach((i, q) => {
      const [u, v] = uno ? [0.5, 0.5] : [(q + 0.5) / n * 0.6 + sitios[q][0] * 0.4, sitios[q][1]];
      pos[i] = [m.x + (u - 0.5) * m.an * 0.76, m.y + (v - 0.5) * m.al * 0.74];
    });
  });
  return pos;
}

export function marcaCielo(pos,sel) {
  if (sel != null && pos[sel]) {
    const [x, y] = pos[sel];
    return `<path class="h-marca-c" d="M${f1(x - 16)} ${f1(y)}h-7M${f1(x + 16)} ${f1(y)}h7M${f1(x)} ${f1(y - 16)}v-7M${f1(x)} ${f1(y + 16)}v7M${f1(x - 11)} ${f1(y)}a11 11 0 1 0 22 0a11 11 0 1 0-22 0"/>`;
  }
  return '';
}

// Árbol de expansión mínima sobre los puntos del mes. Se añade la
// estrella más cercana a la figura entera. No hay cruces ni saltos
// arbitrarios entre compras que compartan fecha.
function enlaces(puntos) {
  const n = puntos.length, cerca = Array(n).fill(Infinity), origen = Array(n), pares = [];
  for (let k = 0, i = 0; k < n; k++) {
    const [x, y] = puntos[i];
    if (k) pares.push([puntos[origen[i]], puntos[i]]);
    cerca[i] = -1;
    let proximo = -1;
    for (let j = 0; j < n; j++) {
      if (cerca[j] < 0) continue;
      const [a, b] = puntos[j], d = (a - x) ** 2 + (b - y) ** 2;
      if (d < cerca[j]) { cerca[j] = d; origen[j] = i; }
      if (proximo === -1 || cerca[j] < cerca[proximo]) proximo = j;
    }
    i = proximo;
  }
  return pares;
}
export function figuraDelMes(pos,indices) {
  if(!indices.length)return '';
  const puntos=indices.map(i=>pos[i]), trazos=enlaces(puntos).map(lin).join('');
  const radio=Math.min(6.4,92/Math.sqrt(pos.length));
  const luces=puntos.map(([x,y])=>punto(x,y)).join('');
  return `<g fill="none" stroke-linecap="round">
    ${trazos?`<path d="${trazos}" stroke="#0b1238" stroke-width="4" opacity=".6"/>
    <path class="hv-trazo" d="${trazos}" stroke="#ffce70" stroke-width="1.7" pathLength="1"/>`:''}
    <path d="${luces}" stroke="#ff9842" stroke-width="${f1(radio*3.2)}" opacity=".26"/>
    <path d="${luces}" stroke="#ffb03c" stroke-width="${f1(radio*1.5)}"/>
    <path d="${puntos.map(([x,y])=>destello(x,y,radio*1.26,radio*.3)).join('')}" fill="#fff8db"/>
  </g>`;
}

/** Constelación: una estrella por compra o por semana en los libros grandes. */
export function constelacion(estrellas, { sel = null, puntos = null } = {}) {
  const n = estrellas.length, densa = n > 150;
  if (!n) return lamina('cielo', 'h-const', '');
  const pos = puntos ?? posicionesCielo(estrellas), meses = mesesEnElCielo(estrellas);
  // Las figuras de todos los meses, tenues. La línea se queda a un paso de cada estrella, como en las cartas del cielo.
  let lineas = '';
  for (const m of meses) for (const [[x0, y0], [x1, y1]] of enlaces(m.indices.map((i) => pos[i]))) {
    const d = Math.hypot(x1 - x0, y1 - y0), u = (densa ? 3 : 5) / (d || 1);
    if (u < 0.42) lineas += lin([[x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], [x1 - (x1 - x0) * u, y1 - (y1 - y0) * u]]);
  }
  let s = `<path class="hc-linea" d="${lineas}"/>`;
  // Las estrellas en tres grupos por brillo (un path cada uno), el resplandor de las que brillan, y las extra, doradas.
  let tenue = '', media = '', viva = '', halo = '', calido = '', brillo = '';
  for (const e of estrellas) {
    const [x, y] = pos[e.i], p = punto(x, y);
    if (n <= 100) brillo += destello(x, y, 3.4 + e.mag * 5.4, 1.2);
    if (e.extra) { calido += p; continue; }
    if (e.mag < 0.38) tenue += p; else if (e.mag < 0.7) { media += p; halo += p; } else { viva += p; halo += p; }
  }
  // Las destacadas (con destello de cuatro puntas): las más brillantes, hasta 14 y separadas entre sí, para que no se amontonen.
  const destacadas = [];
  for (const e of [...estrellas].sort((a, b) => b.mag - a.mag || b.i - a.i)) {
    if (destacadas.length >= Math.max(1, Math.min(14, Math.round(n * 0.07)))) break;
    if (destacadas.every((o) => Math.hypot(pos[o.i][0] - pos[e.i][0], pos[o.i][1] - pos[e.i][1]) > 34)) destacadas.push(e);
  }
  for (const e of destacadas) { const [x, y] = pos[e.i], l = (6 + 7 * e.mag) * (densa ? 0.62 : 1); brillo += destello(x, y, l, l * 0.14); }
  s += `<path class="hc-halo" d="${halo}"/><path class="hc-halo hc-halo2" d="${halo}"/><path class="hc-calido" d="${calido}"/>`
    + `<path class="hc-tenue" d="${tenue}"/><path class="hc-media" d="${media}"/><path class="hc-viva" d="${viva}"/>`
    + `<path class="hc-destello" d="${brillo}"/><path class="hc-nucleo-c" d="${calido}"/>`;
  // El nombre de cada mes bajo su figura. En el calendario, el año al principio de su hilera y los meses arriba.
  const letra = (x, y, dice, ancla = 'middle') => { s += `<text class="hc-mes" x="${f1(x)}" y="${f1(y)}" text-anchor="${ancla}">${dice}</text>`; };
  if (meses[0].fila) {
    const { an, al, mes } = meses[0], a0 = Number(mes.slice(0, 4)), filas = Number(meses.at(-1).mes.slice(0, 4)) - a0 + 1, paso = Math.ceil(13 / al);
    const x0 = CIELO.x + 34, y0 = meses[0].y - boveda(meses[0].x, 24);
    for (let a = 0; a < filas; a += paso) letra(x0 - 1, y0 + a * al + boveda(x0 - 20, 24) + 4, `${a0 + a}`, 'end');
    for (let m = 0; m < 12; m++) { const x = x0 + (m + 0.5) * an; letra(x, y0 - al / 2 + boveda(x, 24) - 4, MES_C[m]); }
  } else for (const m of meses) letra(m.x, m.y + m.al / 2 + 7, m.dice);
  // Titileo (solo con todos los efectos): doce estrellas como mucho, de las destacadas, en cuatro ritmos.
  s += '<g class="efecto-ambiente hc-titilan">';
  destacadas.slice(0, 12).forEach((e, k) => { const [x, y] = pos[e.i]; s += `<path class="hc-titila tw${k % 4}" d="${destello(x, y, (5 + 7 * e.mag) * (densa ? 0.62 : 1), 1)}"/>`; });
  s += '</g><g class="hc-toques">';
  // Zonas para tocar: un círculo invisible por estrella. Si el cielo es denso,
  // un solo vigía sobre todo el cielo: `historia.js` elige la estrella más cercana al toque.
  if (estrellas[0].semanal || n>300) s += '<rect class="hc-vigia" x="60" y="0" width="520" height="236"/>';
  else for (const e of estrellas) s += `<circle class="pieza h-estrella${e.i === sel ? ' sel' : ''}" data-i="${e.i}" cx="${f1(pos[e.i][0])}" cy="${f1(pos[e.i][1])}" r="13"/>`;
  return lamina('cielo', `h-const${densa ? ' densa' : ''}`, `${s}</g>${marcaCielo(pos,sel)}`);
}

// ================================================================ la torre de piedras

export function torre(piedras, opciones = {}) {
  return lamina('piedras', 'h-torre', remanso(piedras, opciones));
}

// ================================================================ la manta de añil (campamento 13B)
// Una manta teñida con añil, como las de Izalco y Suchitoto, a medio tejer en el telar de la plaza: una fila por año, una celda por semana. El
// añil es más hondo cuanto más sats tuvo esa semana (tono 1 a 4); una semana sin compras es algodón crudo, el mismo hilo sin teñir (nunca un
// hueco). Las compras extra llevan una puntada naranja en cruz (campamento 57: si más de la mitad de las de esa semana lo fueron). Lo de antes
// de tu primera semana no se teje; lo que falta del año es la urdimbre de la foto, que sigue esperando. El hilo baja hasta el ovillo de la abuela.
export const TELA = { x: 108.5, y: 62.5, an: 423, al: 232 };
/** La semana lleva la puntada de «extra» si más de la mitad de sus compras lo fueron (campamento 57). */
const bordada = (w) => w.extra && mayoriaExtra(w.nExtra ?? 1, w.n || 1);

// Bordados sobre el hilo real de la semana. Los tres trazos se agrupan
// para que la manta de muchos años no añada nodos por cada compra.
function bordados(celdas) {
  let crudo='',oro='',flor='';
  for(const {x,y,w,wc,ch} of celdas) {
    if (!w.tono) continue;
    const cx=x+wc/2, cy=y+ch/2, a=wc*.4,b=Math.min(ch*.36,a*2.6);
    const rombo=lin([[cx,cy-b],[cx+a,cy],[cx,cy+b],[cx-a,cy]])+'Z';
    if(w.tono<3) oro+=rombo; else crudo+=rombo;
    if(wc>12 && !bordada(w)) flor+=destello(cx,cy,Math.min(a,b)*.62,a*.18);
  }
  return `<path class="ha-rombos" d="${crudo}"/><path class="ha-rombos ha-rombos-azul" d="${oro}"/><path class="ha-flor" d="${flor}"/>`;
}

// En la manta una hebra sigue el borde inferior de cada racha. Al
// cambiar de fila se reanuda en la siguiente. Las pausas son puntadas
// cortas y la semana todavía abierta es un aro sin cerrar.
export function hiloDeSemanas(celdas, tramos, elegido) {
  let hilo='',nudos='',pausas='',abierto='',sombra='';
  for(const t of tramos) {
    const mostrar=!elegido||t===elegido;
    for(let i=t.a;i<=t.b;i++) {
      const {x,y,w,h}=celdas[i], cx=x+w/2, cy=y+h/2;
      if(!mostrar) {
        sombra+=`M${f1(x)} ${f1(y)}h${f1(w)}v${f1(h)}h-${f1(w)}Z`;
      } else if(t.tipo==='racha') {
        const inicio=i===t.a||celdas[i-1].y!==y,fin=i===t.b||celdas[i+1].y!==y;
        const dy=y+h-Math.min(4,h*.13);
        if(inicio) {
          hilo+=`M${f1(x+1)} ${f1(dy)}`;
          nudos+=punto(x+Math.min(3,w*.37),dy);
        }
        if(fin) {
          hilo+=`H${f1(x+w-1)}`;
          nudos+=punto(x+w-Math.min(3,w*.37),dy);
        }
      } else if(t.tipo==='pausa') {
        const dx=Math.min(6,w*.24);
        pausas+=`M${f1(cx-dx)} ${f1(cy)}h${f1(2*dx)}`;
      } else {
        const r=f1(Math.min(7,w*.34,h*.26));
        abierto=`M${f1(cx)} ${f1(cy-Number(r))}a${r} ${r} 0 1 0 ${r} ${r}`;
      }
    }
  }
  return `<g fill="none" stroke-linecap="round">
    <path d="${sombra}" fill="#071532" opacity=".56"/>
    <path d="${hilo}" stroke="#422446" stroke-width="3.7"/>
    <path d="${hilo}" class="hv-trazo" pathLength="1" stroke="#ffda72" stroke-width="2"/>
    <path d="${nudos}" stroke="#ffffda" stroke-width="3.6"/>
    <path d="${pausas}" stroke="#374872" stroke-width="2.4"/>
    <path d="${abierto}" stroke="#197165" stroke-width="1.9"/>
  </g>`;
}

export function marcaDeSemana(celda) {
  if(!celda)return '';
  const {x,y,w,h}=celda;
  const rect=`M${f1(x-1)} ${f1(y-1)}h${f1(w+2)}v${f1(h+2)}h-${f1(w+2)}Z`;
  return `<path class="ha-sel-fondo" d="${rect}"/><path class="ha-sel" d="${rect}"/>`;
}

/** El rectángulo de cada semana real: una fila por año, que llena el ancho tenga 52 o 53 semanas. */
function tejer(datos) {
  const filas = datos.anios.length, ch = Math.min(44, TELA.al / filas);
  // Con un solo año (las primeras semanas), la tela es solo lo que va de tu primera semana a fin de año, más grande y centrada.
  const uno = filas === 1 ? datos.anios[0].semanas.filter((w) => !w.antes) : null;
  const wUno = uno ? Math.min(TELA.an / uno.length, 32) : 0;
  const indice = new Map(datos.celdas.map((x, i) => [x.idx, i])), celdas = [];
  datos.anios.forEach((a, fila) => {
    const n = a.semanas.length, wc = uno ? wUno : TELA.an / n, x0 = uno ? TELA.x + (TELA.an - uno.length * wUno) / 2 : TELA.x, k0 = uno ? n - uno.length : 0;
    a.semanas.forEach((w, k) => { if (!w.antes && !w.futura) celdas.push({ w, i: indice.get(w.idx), x: x0 + (k - k0) * wc, y: TELA.y + fila * ch, wc, ch }); });
  });
  return celdas;
}

/** La tela: cada semana tocable es un `<rect class="pieza celda tono-N">` con `data-i` (su índice en `datos.celdas`). La lámina y su taller. */
export function tejido(celdas, sel) {
  // Una banda por hilera, de la primera a la última semana tejida.
  const bandas = [];
  for (const c of celdas) { const b = bandas.at(-1); if (b && b.y === c.y) b.w = c.x + c.wc - b.x; else bandas.push({ x: c.x, y: c.y, w: c.wc, h: c.ch }); }
  const rect = (b, e = 0) => `M${f1(b.x - e)} ${f1(b.y - e)}h${f1(b.w + 2 * e)}v${f1(b.h + 2 * e)}h${f1(-b.w - 2 * e)}Z`;
  const toda = bandas.map((b) => rect(b)).join(''), x0 = Math.min(...bandas.map((b) => b.x)), x1 = Math.max(...bandas.map((b) => b.x + b.w)), pieDeTela = bandas.at(-1).y + bandas.at(-1).h;
  let s = '<defs>'
    // La trama: hilos que pasan por encima y por debajo de la urdimbre (un tejido llano visto de cerca).
    + '<pattern id="h-a-trama" width="4" height="3.4" patternUnits="userSpaceOnUse"><path class="ha-p-luz" d="M0.2 0.3h1.6v1h-1.6ZM2.2 2h1.6v1h-1.6Z"/>'
    + '<path class="ha-p-sombra" d="M0 1.5h2v0.4H0ZM2 3.2h2v0.2H2ZM2 0h2v0.2H2ZM1.9 0v1.7h0.2V0ZM3.9 1.7v1.7h0.2V1.7Z"/></pattern>'
    // Los pliegues: la tela no está tensa, cae en ondas suaves; y la sombra del rodillo, que la tapa por arriba.
    + `<linearGradient id="h-a-pliegue" gradientUnits="userSpaceOnUse" x1="${f1(x0)}" y1="0" x2="${f1(x1)}" y2="0">`
    + '<stop class="ha-g-sombra" offset="0"/><stop class="ha-g-luz" offset="0.05"/><stop class="ha-g-sombra" offset="0.19"/><stop class="ha-g-luz" offset="0.36"/><stop class="ha-g-sombra" offset="0.56"/>'
    + '<stop class="ha-g-luz" offset="0.78"/><stop class="ha-g-sombra" offset="1"/></linearGradient>'
    + `<linearGradient id="h-a-luz" gradientUnits="userSpaceOnUse" x1="0" y1="${TELA.y}" x2="0" y2="${f1(TELA.y + 34)}"><stop class="ha-l0" offset="0"/><stop class="ha-l1" offset="0.5"/><stop class="ha-l2" offset="1"/></linearGradient></defs>`;
  s += `<path class="ha-sombra" d="${bandas.map((b) => rect({ ...b, x: b.x + 3, y: b.y + 5 })).join('')}"/><path class="ha-crudo" d="${toda}"/>`;
  for (const c of celdas) s += `<rect class="pieza celda tono-${c.w.tono}${bordada(c.w) ? ' extra' : ''}${c.i === sel ? ' sel' : ''}" data-i="${c.i}" x="${f1(c.x)}" y="${f1(c.y)}" width="${f1(c.wc + 0.05)}" height="${f1(c.ch)}"/>`;
  // Jaspe: el añil teñido con reserva no queda parejo; unas vetas claras, fijas para cada semana, como el hilo que no tomó el tinte.
  let jaspe = '', jaspeOsc = '', cruz = '', pasada = '', orillo = '';
  for (const c of celdas) {
    if (bordada(c.w)) { const r = Math.min(c.wc, c.ch) * 0.3, mx = c.x + c.wc / 2, my = c.y + c.ch / 2; cruz += `M${f1(mx - r)} ${f1(my - r)}l${f1(2 * r)} ${f1(2 * r)}m0 ${f1(-2 * r)}l${f1(-2 * r)} ${f1(2 * r)}`; }
    if (!c.w.tono) continue;
    const f = fijo(c.w.idx, 31), g = fijo(c.w.idx, 32);
    if (f > 0.42) jaspe += `M${f1(c.x + c.wc * (0.2 + 0.6 * g))} ${f1(c.y + c.ch * (0.12 + 0.3 * f))}v${f1(c.ch * (0.25 + 0.3 * g))}`;
    if (c.w.tono >= 2 && g < 0.35) jaspeOsc += `M${f1(c.x + c.wc * (0.3 + 0.4 * f))} ${f1(c.y + c.ch * 0.55)}v${f1(c.ch * 0.3)}`;
  }
  // Una pasada más gruesa entre un año y el siguiente, como el cambio de madeja; y los orillos, un hilo más firme donde acaba la tela.
  bandas.forEach((b, k) => {
    const ant = bandas[k - 1], sig = bandas[k + 1];
    if (ant) pasada += `M${f1(Math.max(b.x, ant.x))} ${f1(b.y)}H${f1(Math.min(b.x + b.w, ant.x + ant.w))}`;
    orillo += `M${f1(b.x)} ${f1(b.y)}v${f1(b.h)}M${f1(b.x + b.w)} ${f1(b.y)}v${f1(b.h)}`;
    if (!sig) orillo += `M${f1(b.x)} ${f1(b.y + b.h)}h${f1(b.w)}`;
    else if (sig.x + sig.w < b.x + b.w) orillo += `M${f1(sig.x + sig.w)} ${f1(b.y + b.h)}H${f1(b.x + b.w)}`;
    if (ant && ant.x > b.x) orillo += `M${f1(b.x)} ${f1(b.y)}H${f1(ant.x)}`;
  });
  // El hilo que se está tejiendo: da la vuelta en la última semana, corre por el borde de la tela y baja hasta el añil del canasto.
  const u = celdas.at(-1), hx = u.x + u.wc, borde = pieDeTela + 4, giro = Math.min(hx - 8, 292);
  const hilo = `M${f1(hx)} ${f1(u.y + u.ch - 3)}q7 2 3 ${f1(borde - u.y - u.ch + 3)}C${f1(hx - 6)} ${f1(borde + 3)} ${f1((hx + giro) / 2)} ${f1(borde + 1)} ${f1(giro)} ${f1(borde + 9)}S198 ${f1((borde + 416) / 2)} 194 418`;
  s += `<g class="ha-sobre"><path class="ha-jaspe" d="${jaspe}"/><path class="ha-jaspe-osc" d="${jaspeOsc}"/>${bordados(celdas)}`
    + `<path class="ha-trama" d="${toda}"/><path class="ha-luz" d="${toda}"/><path class="ha-pliegue" d="${toda}"/><path class="ha-pasada" d="${pasada}"/><path class="ha-orillo" d="${orillo}"/>`
    + (cruz ? `<path class="ha-cruz-sombra" d="${cruz}"/><path class="ha-cruz" d="${cruz}"/>` : '')
    + `<g class="ha-telar"><path class="ha-hebra-sombra" d="${hilo}"/><path class="ha-hebra" d="${hilo}"/><path class="ha-hebra-luz" d="${hilo}"/></g></g>`;
  // La semana elegida: un marco naranja con un filo oscuro, por encima de todo (no recibe el toque).
  const e = celdas.find((c) => c.i === sel);
  if (e) { const m = rect({ x: e.x, y: e.y, w: e.wc, h: e.ch }, 1.3); s += `<path class="ha-sel-fondo" d="${m}"/><path class="ha-sel" d="${m}"/>`; }
  return s;
}
const tela = (celdas, sel, clase = '') => lamina('telar', `h-manta${clase}`, tejido(celdas, sel));

/** Manta: `datos` es `lib.semanasManta`. */
export const manta = (datos, { sel = null } = {}) => datos.celdas.length ? tela(tejer(datos), sel) : lamina('telar', 'h-manta', '');

/**
 * La manta del primer año (campamento 20, 5b): `datos` es `lib.mantaPrimerAnio`. Una sola pieza de 4 hileras de `cols` semanas, de la primera
 * semana del libro a la de su aniversario, tejida de arriba abajo como en el telar. Así unas pocas semanas ya son un retazo que se ve, y la manta
 * no queda partida entre dos años del calendario.
 */
export function mantaPrimer(datos, { sel = null } = {}) {
  if (!datos.celdas.length) return lamina('telar', 'h-manta h-manta-primer', '');
  // Ampliar la primera hilera al empezar. Desde la semana 13 conserva el paso trimestral.
  const cols = Math.min(datos.cols, Math.max(4, datos.celdas.length)), una = datos.celdas.length <= cols;
  const wc = Math.min(TELA.an / cols, 62), ch = una ? 66 : 50, x0 = TELA.x + (TELA.an - wc * cols) / 2;
  return tela(datos.celdas.map((w, i) => ({ w, i, x: x0 + (i % cols) * wc, y: TELA.y + Math.floor(i / cols) * ch, wc, ch })), sel, ' h-manta-primer');
}

// ================================================================ la partitura (campamento 13C; campamentos 57 y 58)
// Una pauta por año: cuanto más caro estaba BTC, más aguda la nota. La clave es la montañita del logo. Tres alturas
// (`lib.figurasPartitura` y `lib.figurasTodos`):
//  · por días (hasta 60 notas en el año): una cabeza por día de compra, repartidas por cantidad y no por calendario (las del mismo
//    día son un acorde con su «×n»); las de un mismo mes van unidas por su barra, como corcheas, y cada mes lleva su nombre encima.
//  · por semanas (más de 60): una figura por semana en cuatro pautas de catorce semanas. La barra es el rango de precios de la
//    semana; la cabeza, su nota del medio, más grande con más compras, y el número debajo, cuántas. Una rayita es una semana sin compras.
//    La semana elegida se abre debajo, día por día (sin piezas tocables: se lee en el texto).
//  · todos los años: una pauta por año y una figura por mes, del mismo modo.
// La marca de «extra» va por mayoría: la cabeza naranja si más de la mitad de lo que junta fue extra (sin aros).

const PASO_P = 6; // media distancia entre dos líneas de la pauta
const SISTEMA = 112; // alto de cada sistema (pauta con sus líneas adicionales y sus plicas)
const X0P = 56, X1P = 308; // donde empiezan las notas (tras la clave) y donde acaba la pauta
const PASO_C = 3.4, SISTEMA_C = 74, X0C = 44; // la pauta compacta de las figuras por semana y por mes
const POR_SISTEMA = 14; // semanas por pauta (cuatro pautas: hasta 56 semanas, y un año tiene como mucho 54)
const DIA_C = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Una cabeza de nota: una elipse inclinada (dos arcos), como las de una partitura grabada. */
export function cabeza(x, y, rx, ry) {
  const t = (-22 * Math.PI) / 180, dx = rx * Math.cos(t), dy = rx * Math.sin(t);
  return `M${f1(x - dx)} ${f1(y - dy)}a${f1(rx)} ${f1(ry)} -22 1 0 ${f1(2 * dx)} ${f1(2 * dy)}a${f1(rx)} ${f1(ry)} -22 1 0 ${f1(-2 * dx)} ${f1(-2 * dy)}Z`;
}

// Clave de sol trazada con curvas, en la misma caja que la clave original.
export function clave(x,yc,P) {
  const k=P/PASO_P;
  return `<g transform="translate(${x+17*k} ${yc}) scale(${k})" pointer-events="none">
    <path fill="#d6a05c" opacity=".4" d="M0-22Q23-12 13 11L0 24l-13-13Q-23-12 0-22"/>
    <path fill="none" stroke="#97602e" stroke-width="1" d="M-2-29Q-16-23-16-13M8 24q8-4 9-12"/>
    <path class="hp-clave" fill-rule="evenodd" d="M2-32C-13-20 9 16 4 26c-2 5-9 5-11-1q2 2 4-1c3-6-6-8-7-2-1 11 15 14 17 3C11 9-8-17 2-27Q8-18-4-8C-27 10-4 23 8 14c10-8 2-22-8-18-7 3-7 11 0 13-5-5 0-12 6-8 11 8-6 22-14 11C-19-2 16-12 2-32Z"/>
    <path d="${destello(13,-21,6,1.4)}${destello(-12,19,3,1)}" fill="#db702b"/>
  </g>`;
}

/** La hoja del atril de la foto, donde caben las pautas. */
const HOJA = { x: 91, y: 15, an: 334, al: 432 };
/** Pone un dibujo de 320 de ancho y `H` de alto en la hoja. `data-caja` dice dónde quedó: el atril ampliado y la tele encuadran una pauta. */
function hoja(H, dibujo) {
  const k = Math.min(HOJA.an / 320, HOJA.al / H), x = HOJA.x + (HOJA.an - 320 * k) / 2, y = HOJA.y + (HOJA.al - H * k) * 0.35;
  return lamina('atril', 'h-partitura', `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(4)})">${dibujo}</g>${NOTAS}`).replace('<svg ', `<svg data-caja="${f1(x)} ${f1(y)} ${k.toFixed(4)}" `);
}
// Las notas que salen de la guitarra, solo mientras suena.
export const NOTAS = '<g class="dh-notas" aria-hidden="true"><path d="M478 128v-19l13-4v17h-2.4v-11l-8.2 2.6V128Z"/><ellipse cx="475" cy="128" rx="5.6" ry="4"/><ellipse cx="486" cy="122.5" rx="5.6" ry="4"/><path d="M604 104V82q13 11 7 16l-4.5-6v12Z"/><ellipse cx="601" cy="104" rx="5.6" ry="4"/></g>';

/** Las cinco líneas de cada pauta, sus barras y sus claves; `S` pautas con centro `yc(j)`, y otras `libres` debajo, sin estrenar. */
function pautas(S, yN, yc, P, libres = 0) {
  let lineas = '', barras = '', claves = '', vacias = '';
  const cinco = (j) => [2, 4, 6, 8, 10].map((p) => `M12 ${f1(yN(j, p))}H${X1P}`).join('');
  for (let j = 0; j < S; j++) {
    lineas += cinco(j);
    barras += `M12 ${f1(yN(j, 10))}V${f1(yN(j, 2))}`;
    if (j < S - 1) barras += `M${X1P} ${f1(yN(j, 10))}V${f1(yN(j, 2))}`;
    claves += clave(15, yc(j), P);
  }
  for (let j = S; j < S + libres; j++) vacias += cinco(j);
  return `<path class="hp-linea" d="${lineas}"/>${vacias ? `<path class="hp-linea hp-libre" d="${vacias}"/>` : ''}<path class="hp-barra" d="${barras}"/><path class="hp-fin" d="M${X1P - 5} ${f1(yN(S - 1, 10))}V${f1(yN(S - 1, 2))}"/>`
    + `<path class="hp-final" d="M${X1P - 1.2} ${f1(yN(S - 1, 10))}V${f1(yN(S - 1, 2))}"/>${claves}`;
}

/**
 * Partitura: `fig` = lo que dan `lib.figurasPartitura` (un año, por días o por semanas) o `lib.figurasTodos` (todos los años, por
 * meses). Cada figura tocable es una `.pieza.hp-toque` con `data-i` (su índice en `fig.figuras`, el mismo que suena con «Tocar»):
 * un círculo sobre la cabeza por días; una columna de pauta entera por semanas y por meses (no se tapan entre sí).
 */
export function partitura(fig, { sel = null, detalleSemanal = true } = {}) {
  const figuras = fig?.figuras ?? [];
  if (fig?.modo === 'semana' || fig?.modo === 'todos') return resumen(fig, sel, detalleSemanal);
  const F = figuras.length;
  const S = Math.max(1, Math.ceil(F / 16)); // sistemas: hasta 16 figuras en cada uno
  const libres = Math.max(0, 3 - S), H = 24 + (S + libres) * SISTEMA; // una hoja de música tiene más pautas de las que se han escrito
  const yc = (j) => 12 + SISTEMA / 2 + j * SISTEMA;
  const yN = (j, p) => yc(j) - (p - 6) * PASO_P;
  const ancho = X1P - X0P - 10;
  let s = pautas(S, yN, yc, PASO_P, libres);
  const por = Math.max(1, Math.ceil(F / S));
  // Dónde va cada figura: su sistema y su lugar en él por orden (no por calendario), y su y por su nota.
  const pos = figuras.map((f, k) => {
    const j = Math.floor(k / por), q = k - j * por;
    return { f, j, x: X0P + 5 + ((q + 0.5) / por) * ancho, y: yN(j, f.paso), mes: f.mes };
  });
  const rx = 4.2, ry = rx * 0.72;
  // Los meses: una barra entre dos figuras de meses distintos y el nombre del mes sobre la primera de cada uno.
  let barras = '', etiquetas = '', numeros = '';
  pos.forEach((p, k) => {
    const a = pos[k - 1];
    if (a && a.j === p.j && a.mes !== p.mes) barras += `M${f1((a.x + p.x) / 2)} ${f1(yN(p.j, 10))}V${f1(yN(p.j, 2))}`;
    if (!a || a.j !== p.j || a.mes !== p.mes) etiquetas += `<text class="hp-eti" x="${f1(p.x - rx)}" y="${f1(yN(p.j, 12.8))}">${MES_C[p.mes]}</text>`;
    if (p.f.n > 1) numeros += `<text class="hp-num" x="${f1(p.x)}" y="${f1(yN(p.j, -0.9))}" text-anchor="middle">×${p.f.n}</text>`;
  });
  s += `<path class="hp-barra" d="${barras}"/>`;

  // Las plicas y las barras: las figuras de un mismo mes van unidas; una sola en su mes es una negra.
  const L = 3.4 * PASO_P;
  let plicas = '', vigas = '', adicionales = '', cabezas = '', extras = '';
  const grupos = [];
  // Un mismo mes va unido, salvo un salto muy grande (más de una octava): ahí cada nota lleva su plica, como en un grabado cuidado.
  for (const p of pos) {
    const g = grupos.at(-1);
    const junto = g && g[0].j === p.j && g[0].mes === p.mes && Math.max(p.f.paso, ...g.map((q) => q.f.paso)) - Math.min(p.f.paso, ...g.map((q) => q.f.paso)) <= 7;
    if (junto) g.push(p); else grupos.push([p]);
  }
  for (const g of grupos) {
    const media = g.reduce((a, p) => a + p.f.paso, 0) / g.length, abajo = media >= 6, sx = abajo ? -rx * 0.86 : rx * 0.86;
    if (g.length === 1) {
      const p = g[0], ab = p.f.paso >= 6, sx1 = ab ? -rx * 0.86 : rx * 0.86;
      plicas += `M${f1(p.x + sx1)} ${f1(p.y)}V${f1(p.y + (ab ? L : -L))}`;
      continue;
    }
    // La barra: con la pendiente de la primera a la última (moderada) y lo bastante lejos para que todas las plicas la alcancen.
    const a = g[0], b = g.at(-1), xa = a.x + sx, xb = b.x + sx;
    const pend = Math.max(-0.22, Math.min(0.22, (b.y - a.y) / Math.max(1, xb - xa)));
    const base = g.map((p) => (abajo ? p.y + L * 0.85 : p.y - L * 0.85) - pend * (p.x + sx - xa));
    const c0 = abajo ? Math.max(...base) : Math.min(...base);
    const yv = (x) => c0 + pend * (x - xa);
    for (const p of g) plicas += `M${f1(p.x + sx)} ${f1(p.y)}V${f1(yv(p.x + sx))}`;
    const t = 2.4, dir = abajo ? -1 : 1;
    const viga = (off) => `M${f1(xa - 0.5)} ${f1(yv(xa) + off)}L${f1(xb + 0.5)} ${f1(yv(xb) + off)}L${f1(xb + 0.5)} ${f1(yv(xb) + off + dir * t)}L${f1(xa - 0.5)} ${f1(yv(xa) + off + dir * t)}Z`;
    vigas += viga(0);
    if (g.length >= 4) vigas += viga(dir * 4.2); // semicorcheas: una segunda barra
  }
  // Las líneas adicionales (el do de abajo y el la de arriba) y las cabezas: naranja si la mayoría de las compras de ese día fue extra.
  for (const p of pos) {
    if (p.f.paso <= 0 || p.f.paso >= 12) adicionales += `M${f1(p.x - rx - 2.6)} ${f1(p.y)}h${f1(2 * rx + 5.2)}`;
    if (p.f.extra) extras += cabeza(p.x, p.y, rx, ry); else cabezas += cabeza(p.x, p.y, rx, ry);
  }
  s += `<path class="hp-adicional" d="${adicionales}"/><path class="hp-plica" d="${plicas}"/><path class="hp-viga" d="${vigas}"/>`
    + `<path class="hp-cabeza" d="${cabezas}"/><path class="hp-cabeza hp-extra" d="${extras}"/>${etiquetas}${numeros}`;
  // Las zonas para tocar: un círculo por figura (invisible; se enciende al elegirla o mientras suena).
  s += '<g class="hp-toques">';
  for (const p of pos) s += `<circle class="pieza hp-toque${p.f.i === sel ? ' sel' : ''}" data-i="${p.f.i}" cx="${f1(p.x)}" cy="${f1(p.y)}" r="9"/>`;
  return hoja(H, `${s}</g>`);
}

/** Una figura resumen: la barra del rango de su nota, la cabeza en la del medio (más grande con más compras) y su cantidad debajo. */
function figuraResumen(f, x, yN, j, rmax, acc, numMin) {
  if (f.pasoMax > f.pasoMin) acc.rango += `M${f1(x)} ${f1(yN(j, f.pasoMax))}V${f1(yN(j, f.pasoMin))}`;
  const r = Math.min(rmax, 2.5 + 0.8 * Math.sqrt(f.n - 1)), y = yN(j, f.paso);
  acc[f.extra ? 'ex' : 'no'] += cabeza(x, y, r, r * 0.74);
  if (f.paso <= 0 || f.paso >= 12) acc.adicional += `M${f1(x - r - 2)} ${f1(y)}h${f1(2 * r + 4)}`;
  if (f.n >= numMin) acc.num += `<text class="hp-num" x="${f1(x)}" y="${f1(yN(j, -2.6))}" text-anchor="middle">${f.n}</text>`;
}
const juntar = (acc) => `<path class="hp-rango" d="${acc.rango}"/><path class="hp-adicional" d="${acc.adicional}"/><path class="hp-cabeza" d="${acc.no}"/><path class="hp-cabeza hp-extra" d="${acc.ex}"/>`
  + `<path class="hp-sil" d="${acc.sil}"/>${acc.num}`;
const nuevoAcc = () => ({ rango: '', adicional: '', no: '', ex: '', sil: '', num: '' });
const fechaUTC = (anio, dia) => new Date(Date.UTC(anio, 0, 1 + dia));

/** Las figuras por semana (un año) o por mes (todos los años), en pautas compactas; con una semana elegida, sus días debajo. */
function resumen(fig, sel, detalleSemanal) {
  const figuras = fig.figuras, todos = fig.modo === 'todos';
  const S = todos ? Math.max(1, fig.anios.length) : 4;
  const slots = todos ? 12 : POR_SISTEMA;
  // Solo la galería abre una semana debajo. Allí se reserva su espacio
  // antes de elegir, para que no se muevan las flechas. En TV y en la
  // portada se aprovecha el papel entero para las cuatro pautas del año.
  const desplegable = !todos && detalleSemanal;
  const elegida = desplegable && sel != null ? figuras[sel] : null;
  // Los números y los días terminan cerca de la última línea. Separarlos
  // del borde de la hoja.
  const libres = todos ? Math.max(0, 5 - S) : 0, H = 32 + (S + libres) * SISTEMA_C + (desplegable ? SISTEMA_C + 22 : 0);
  const yc = (j) => 14 + SISTEMA_C / 2 + j * SISTEMA_C + (desplegable && j >= S ? 12 : 0);
  const yN = (j, p) => yc(j) - (p - 6) * PASO_C;
  const ancho = (X1P - X0C - 10) / slots;
  let s = pautas(S, yN, yc, PASO_C, libres);
  const xDe = (k) => X0C + 4 + (k + 0.5) * ancho;
  const lugar = (f) => (todos ? { j: f.fila, k: f.col } : { j: Math.floor(f.col / POR_SISTEMA), k: f.col % POR_SISTEMA });
  // Qué dice cada pauta: el año (todos) o sus meses (por semanas, de la primera a la última semana que le tocan).
  let eti = '';
  if (todos) fig.anios.forEach((a, j) => { eti += `<text class="hp-eti" x="${X1P}" y="${f1(yN(j, 13.6))}" text-anchor="end">${a}</text>`; });
  else {
    const lunes = -((fechaUTC(fig.anio, 0).getUTCDay() + 6) % 7); // el lunes de la semana del 1 de enero, en días desde el 1 de enero
    const fin = (Date.UTC(fig.anio + 1, 0, 1) - Date.UTC(fig.anio, 0, 1)) / 864e5 - 1;
    for (let j = 0; j < S; j++) {
      const d0 = Math.max(0, lunes + j * POR_SISTEMA * 7), d1 = Math.min(fin, lunes + (j + 1) * POR_SISTEMA * 7 - 1);
      if (d0 > fin) continue;
      const m0 = fechaUTC(fig.anio, d0).getUTCMonth(), m1 = fechaUTC(fig.anio, d1).getUTCMonth();
      eti += `<text class="hp-eti" x="${X1P}" y="${f1(yN(j, 13.6))}" text-anchor="end">${m0 === m1 ? MES_C[m0] : `${MES_C[m0]} – ${MES_C[m1]}`}</text>`;
    }
  }
  const acc = nuevoAcc();
  let toques = '', marco = '';
  // Las rayitas de silencio: los huecos entre la primera figura y la última.
  const ocupado = new Set(figuras.map((f) => { const l = lugar(f); return l.j * slots + l.k; }));
  if (figuras.length) {
    const a = lugar(figuras[0]), b = lugar(figuras.at(-1));
    for (let q = a.j * slots + a.k + 1; q < b.j * slots + b.k; q++) if (!ocupado.has(q)) { const x = xDe(q % slots); acc.sil += `M${f1(x - 2.2)} ${f1(yN(Math.floor(q / slots), 6))}h4.4`; }
  }
  for (const f of figuras) {
    const { j, k } = lugar(f), x = xDe(k);
    figuraResumen(f, x, yN, j, todos ? 6 : 5.4, acc, todos ? 1 : 2);
    toques += `<rect class="pieza hp-toque hp-col${f.i === sel ? ' sel' : ''}" data-i="${f.i}" x="${f1(x - ancho / 2)}" y="${f1(yN(j, 14))}" width="${f1(ancho)}" height="${f1(18 * PASO_C)}" rx="4"/>`;
  }
  // La semana elegida, abierta día por día (solo se mira: el detalle se lee en el texto de debajo). Sin elegir, su pauta vacía y una pista.
  if (desplegable && !elegida) {
    let lineas = '';
    for (const p of [2, 4, 6, 8, 10]) lineas += `M12 ${f1(yN(S, p))}H${X1P}`;
    s += `<g class="hp-semana hp-vacia"><path class="hp-corte" d="M20 ${f1(yc(S) - SISTEMA_C / 2 - 2)}H${X1P - 8}"/><path class="hp-linea" d="${lineas}"/>`
      + `<text class="hp-eti" x="${f1((X0C + X1P) / 2)}" y="${f1(yN(S, -5.4))}" text-anchor="middle">toca una semana para verla día por día</text></g>`;
  }
  if (elegida) {
    const j = S, dias = (Date.UTC(...ymd(elegida.hasta)) - Date.UTC(...ymd(elegida.desde))) / 864e5 + 1;
    const anchoD = (X1P - X0C - 10) / 7, d0 = new Date(Date.UTC(...ymd(elegida.desde)));
    const dAcc = nuevoAcc();
    let dEti = '';
    for (let k = 0; k < dias; k++) {
      const d = new Date(d0.getTime() + k * 864e5), iso = d.toISOString().slice(0, 10), x = X0C + 4 + (k + 0.5) * anchoD;
      dEti += `<text class="hp-eti hp-dia" x="${f1(x)}" y="${f1(yN(j, -5.4))}" text-anchor="middle">${DIA_C[(d.getUTCDay() + 6) % 7]} ${d.getUTCDate()}</text>`;
      const g = elegida.notas.filter((nt) => nt.fecha === iso);
      if (!g.length) continue;
      const ps = g.map((nt) => nt.paso).sort((a, b) => a - b), nEx = g.filter((nt) => nt.extra).length;
      figuraResumen({ n: g.length, paso: ps[Math.floor((ps.length - 1) / 2)], pasoMin: ps[0], pasoMax: ps.at(-1), extra: nEx * 2 > g.length }, x, yN, j, 5.4, dAcc, 2);
    }
    let lineas = '';
    for (const p of [2, 4, 6, 8, 10]) lineas += `M12 ${f1(yN(j, p))}H${X1P}`;
    const c = clave(15, yc(j), PASO_C);
    s += `<g class="hp-semana"><path class="hp-corte" d="M20 ${f1(yc(j) - SISTEMA_C / 2 - 2)}H${X1P - 8}"/><path class="hp-linea" d="${lineas}"/>`
      + `<path class="hp-barra" d="M12 ${f1(yN(j, 10))}V${f1(yN(j, 2))}M${X1P} ${f1(yN(j, 10))}V${f1(yN(j, 2))}"/>`
      + `${c}${juntar(dAcc)}${dEti}</g>`;
    const { j: js, k: ks } = lugar(elegida);
    marco = `<path class="hp-lazo" d="M${f1(xDe(ks))} ${f1(yN(js, -2.6) + 3)}V${f1(yc(S) - SISTEMA_C / 2 - 2)}"/>`;
  }
  s += eti + juntar(acc) + marco;
  return hoja(H, `${s}<g class="hp-toques">${toques}</g>`);
}
/** «2026-11-03» → [2026, 10, 3] (para `Date.UTC`). */
const ymd = (f) => { const [y, m, d] = f.split('-').map(Number); return /** @type {[number, number, number]} */ ([y, m - 1, d]); };

// Los emblemas de la fila son los mismos objetos de las láminas, en miniatura (`foto-minis.webp`), y cada ficha lleva a su osito, en un retrato.
export const emblemaHistoria = (vista) => foto(`mini-${vista}`, [44, 44], 'dh-emblema');
const OSOS = { tronco: ['camara', 204], constelacion: ['cielo', 253], torre: ['piedra', 237], manta: ['ovillo', 181], estratos: ['canoa', 170], partitura: ['musica', 277] };
export const osoGaleria = (vista) => foto(`oso-gal-${OSOS[vista][0]}`, [OSOS[vista][1], 300], vista === 'partitura' ? 'dh-rasgueo' : '');

/** (138) En el atril ampliado y en la tele, una pauta ocupa todo el ancho disponible. Se
 * conserva el SVG original con sus marcas y zonas de toque; aquí solo se elige qué parte se ve. */
export function recortePauta(fig, i) {
  const lista = fig.figuras, f = lista[Math.max(0,i)];
  if (!f) return null;
  if (fig.modo === 'dia') {
    const n = Math.ceil(lista.length/16);
    const j = Math.floor(Math.max(0,i) / Math.ceil(lista.length/n));
    return { j, n, y:12+j*SISTEMA, alto:SISTEMA };
  }
  const todos = fig.modo === 'todos';
  const j = todos ? f.fila : Math.floor(f.col/POR_SISTEMA);
  return { j, n:todos?fig.anios.length:4, y:14+j*SISTEMA_C, alto:SISTEMA_C };
}
/** Deja a la vista solo esa pauta, entera. Falso si ya lo estaba. @param {Element} svg @param {{ y: number, alto: number }} pauta */
export function encuadrarPauta(svg, { y, alto }) {
  const [x0, y0, k] = (svg.getAttribute('data-caja') ?? '0 0 1').split(' ').map(Number);
  const caja = [x0, y0 + y * k, 320 * k, alto * k].map((v) => v.toFixed(1)).join(' ');
  if (svg.getAttribute('viewBox') === caja) return false;
  svg.setAttribute('viewBox', caja);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  return true;
}
