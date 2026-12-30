// La montaña de la cabecera: el saldo en sats es la altitud y los hitos son campamentos.
import { escenaDiciembre } from './diciembre.js';
import { situarVigias, saludarGuia, terminarSaludo, turnoVigias, pasoDelGuia, llegarAlCamino } from './vigias.js';
import { perfil, fachada } from './arte-altura.js';
import { dibujarLaguna, luzSobreAgua } from './laguna.js';
import { sitioFauna, visitaFauna } from './arte-fauna.js';
import { montarSierra, pasoDelTren, prepararVia, hayMotor, acompanar } from './motor.js';
import { trazado, trenDeLaSierra } from './sierra.js';
import { hoyISO, MAX_PINOS, estiranLosOsos, ultimoTramo, arbolesDe, escalaMontana, altitud, satsEnAltitud, descripcionMontana, nombreHito, rotuloHito, nombreRefugio, refugioDeHito, entero, textoCampamento, fechaLarga, iluminacionLunar, etapasHasta, etapaSiguiente, marcasDeEtapa, rangoEtapa, firmasDe, textoFirmantes, accionFirmas, arbolDelPrimerDia, inicialesGrabadas, fechaGrabada, lucesDelValle, piscuchasDelValle, textoValle, textoOsos, ANIMOS } from './lib.js';
import { sinMovimiento, conAmbiente, quietudCalle, modoCalle, tallerCalle } from './movimiento.js';
import { volcanes, torogoz, papelPicado, cohetes, rehacerCohetes, clima, nubeDeLluvia, arcoiris, huellaClima, arbolHonor, monedaB, farolCumple, luciernagas, relojDeSol, monedasDelLago, FIGURAS_CIELO, sitioFigura, luceroD } from './arte.js';
import { reparto, repartoFiesta, svgVecinos, manoDe, luzPupusa, cajaVecino, recorrido, tramoLibre } from './arte-vecinos.js';
import { farolHito as dibujoFarolHito } from './arte-fiesta.js';
import { sitiosPueblo, lugaresPueblo, altoAtrio, animalesPlaza, pueblo, llano, bordeLlano, enBorde, primerPlano, lindero, campos as camposLlano, laderaBaja } from './arte-pueblo.js';
import { OSOS, osos, sitioOsos, piesOsos, dentroDe, interiorPorFilas, osoTu, planosCarpa, CAJA_TU, K_OSO, PUNTAS_ESTIRA, PUNTAS_SOMBRERO, zetas, CAJA_ZETAS, plantado, etapaOsoNieve } from './arte-osos.js';
import { escalaValle, formaValle, sitiosValle, sitiosLadera, sitiosDeRoca, roquedo, canton, milpa, sitiosMilpa, caminoReal, arbolPrimerDia, cajasArbol, alBordeDelPueblo, quebrada, pasoDelAgua, tule, vidaLago, orillaLago, lucesValle, piscuchas, hilosPiscuchas, grabadoLuna, marDeNiebla, potrero, bandadas, zompopos, relampago, sitioRayo, alturaVolcanes } from './arte-valle.js';
const f1 = (n) => n.toFixed(1);
// Escalones de cuarzo entre las facetas. El mismo trazo corto en
// los dos motores, por debajo de la nieve y del camino. La semilla es
// propia para que el bosque y el cauce conserven todas sus posiciones.
function vetasCortas(alto, pt) {
  const rnd=azar(377), paso=alto>510 ? 2 : 1;
  let trazo='';
  for (let i=0;i<Math.min(108,alto*.16);i++) {
    const lado=i%2 ? 1 : -1;
    const [x,y]=pt(lado,.18+.75*rnd(),.19+.52*Math.sqrt(rnd()));
    const a=paso*lado, b=a*(1+Math.floor(rnd()*3));
    trazo+=`M${Math.round(x)} ${Math.round(y)}h${b}v${paso}h${a*2}v${paso}h${-a*3}v${-paso}h${a-b}Z`;
  }
  return trazo;
}

/** (Campamento 39) Un círculo como subtrazo, redondeado como el `<circle>` de antes (centro y radio a una décima): para juntar muchos en un trazo. */
const circuloD = (cx, cy, r) => { const x = Number(f1(cx)), y = Number(f1(cy)), q = Number(f1(r)); return `M${f1(x - q)} ${f1(y)}a${f1(q)} ${f1(q)} 0 1 0 ${f1(2 * q)} 0a${f1(q)} ${f1(q)} 0 1 0 ${f1(-2 * q)} 0Z`; };
const elipseD = (cx, cy, rx, ry) => { const x = Number(f1(cx)), y = Number(f1(cy)), a = Number(f1(rx)), b = Number(f1(ry)); return `M${f1(x - a)} ${f1(y)}a${f1(a)} ${f1(b)} 0 1 0 ${f1(2 * a)} 0a${f1(a)} ${f1(b)} 0 1 0 ${f1(-2 * a)} 0Z`; };

function azar(s) {
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

/** Composición según el tamaño: en móvil la cumbre baja para dejar el cielo al saldo. */
function composicion(W, H, techo, pie, forma, patio) {
  // techo: dónde acaba el texto del saldo; la cumbre y su etiqueta quedan por debajo.
  // En móvil y tablet el botón fijo «Anotar compra» ocupa los últimos ~90 px: el sendero empieza por encima (`pie`, 104 px).
  // Cuando la escena deja libre la franja de abajo para que se asomen las pestañas (campamento 17), el botón ya no flota sobre
  // ella y el sendero puede arrancar más abajo (`pie` menor, lo da el CSS con `--pie`): la montaña casi no pierde alto.
  // Teléfono acostado (idea 64): la escena mide lo que la pantalla (poca altura), el saldo va a la izquierda y la montaña a la
  // derecha, a lo ancho; el botón «Anotar» va abajo a la izquierda, así que el sendero puede bajar hasta casi el borde.
  // (Campamento 22C) En el teléfono y la tablet el valle va delante, al pie: si sobra alto, el sendero arranca más arriba y deja una
  // franja de valle (`valle`, px) para el pueblo y el lago. En pantallas
  // cortas la prioridad es poder leer la subida Y ver las puntas del
  // campanario y del árbol. El primer zigzag no cruza los tejados.
  // Una franja corta sobre el formulario también puede ser ancha.
  // Solo trasladar la cumbre al costado si hay contenido a su izquierda.
  if (forma === 'acostado') return { sx: W * 0.7, sy: Math.max(H * 0.36, 92), base: [W * 0.5, H - 26], vueltas: 4, ancho: 0.2, campos: 3, sol: [W * 0.92, H * 0.3], rs: H * 0.07, lago: [W * 0.85, W * 0.11], valle: 0 };
  if (W < 700) {
    const sy = Math.max(H * 0.43, techo + (H < 530 ? 44 : H < 600 ? 54 : 70));
    // En la entrada corta, si la torre no cabe al principio de la fila
    // salta al centro y se lleva el kiosco y la escuela por delante.
    const u = Math.min(W / 168, 2.4);
    const normal = Math.min(42 * u + 12, (H - sy) * .43);
    const margen = patio ? Math.max(normal, Math.min(altoAtrio(u, patio), (H - sy) * .62)) : normal;
    const valle = Math.max(0, margen-pie, Math.min(H * 0.19, H - pie - sy - SUBIDA_MIN.tel));
    return { sx: W * 0.62, sy, base: [W * 0.14, H - pie - valle], vueltas: 5, ancho: 0.34, campos: 3, sol: [W * 0.86, Math.max(H * 0.47, techo + W * .12 + 6)], rs: W * 0.1, valle };
  }
  if (W < 1100) {
    const sy = Math.max(H * 0.3, techo + 70);
    const margen = patio ? Math.min((H-sy)*.55,altoAtrio(2.5)) : Math.min((H-sy)*.4,120);
    const valle = Math.max(0, margen-pie, Math.min(H * 0.18, H - pie - sy - SUBIDA_MIN.tab));
    return { sx: W * 0.64, sy, base: [W * 0.2, H - pie - valle], vueltas: 6, ancho: 0.27, campos: 4, sol: [W * 0.87, H * 0.3], rs: W * 0.07, valle };
  }
  // Escritorio: el pico se dimensiona por la altura y se compone en un marco centrado de hasta
  // 1600 px (2000 desde 2400 px de ancho, 2400 desde 3200), alineado con el contenido; fuera del marco solo hay cielo y cordillera.
  const marco = Math.min(W, W >= 3200 ? 2400 : W >= 2400 ? 2000 : 1600); // crece con la raíz en pantallas muy anchas (styles.css: --medio-ancho)
  const dcha = (W + marco) / 2;
  const mw = Math.min(marco, H * 1.7);
  return { sx: dcha - mw * 0.42, sy: H * 0.16, base: [dcha - mw * 0.74, H * 0.915], vueltas: 7, ancho: mw * 0.26 / W, campos: 4, sol: [dcha - mw * 0.12, H * 0.24], rs: H * 0.08, valle: 0 };
}
/** (22C) A partir de aquí la altura adicional se reparte con el llano. */
const SUBIDA_MIN = { tel: 252, tab: 430 };

/**
 * La luna con su fase (0 nueva, 0.25 cuarto creciente, 0.5 llena, 0.75 cuarto menguante): el disco apagado y encima la parte
 * iluminada (un semicírculo y media elipse, que es el terminador). Creciente se ilumina por la derecha; menguante, al revés.
 */
export function luna(cx, cy, r, fase, { conejo = false } = {}) {
  const k = Math.cos(2 * Math.PI * fase); // 1 nueva, -1 llena
  const rx = Math.abs(k) * r;
  const barrido = k > 0 ? 0 : 1;
  // Al menguar, invertir el barrido de ambos arcos. El mismo contorno
  // delimita los mares y la luz. La fase está en coordenadas del SVG:
  // sin view-box el navegador desplaza ese recorte hasta la caja de los mares.
  const mengua = fase > 0.5;
  const luz = `M${f1(cx)} ${f1(cy - r)}A${f1(r)} ${f1(r)} 0 0 ${mengua ? 0 : 1} ${f1(cx)} ${f1(cy + r)}A${f1(rx)} ${f1(r)} 0 0 ${mengua ? 1 - barrido : barrido} ${f1(cx)} ${f1(cy - r)}Z`;
  // Los mares (rediseño Fable): unas manchas tenues, fijas, que solo se ven en la parte iluminada (se recortan con ella) y un
  // borde algo más apagado (el limbo): la luna deja de ser un disco plano.
  // (Campamento 39, idea 128) Los siete mares, del mismo tono, en un solo trazo.
  const mar = (dx, dy, rx2, ry2) => elipseD(cx + dx * r, cy + dy * r, rx2 * r, ry2 * r);
  // (Campamento 46, idea 179) Las noches de luna llena, los mares de verdad (como se ven desde aquí, con el norte arriba), que dibujan
  // el conejo de la tradición mesoamericana: las orejas (Fecunditatis y Néctar, largas hacia abajo a la derecha), la cabeza
  // (Tranquilidad), el lomo (Serenidad y Lluvias) y las patas (Nubes y Humores, con el Océano de las Tormentas). El mismo trazo.
  const mares = conejo
    ? mar(-0.56, -0.06, 0.22, 0.4) + mar(-0.3, -0.42, 0.24, 0.19) + mar(0.16, -0.38, 0.16, 0.15) + mar(0.37, -0.08, 0.19, 0.15) + mar(0.72, -0.3, 0.1, 0.12)
      + mar(0.6, 0.18, 0.08, 0.2) + mar(0.66, 0.4, 0.05, 0.08) + mar(0.4, 0.3, 0.07, 0.14) + mar(0.36, 0.48, 0.04, 0.07) + mar(-0.12, 0.36, 0.17, 0.13) + mar(-0.46, 0.42, 0.09, 0.09) + mar(-0.05, -0.74, 0.3, 0.06)
    : 'M-73-20Q-70-41-51-45L-43-39Q-35-47-25-35T-26-20Q-18-6-30 4L-41 3Q-47 18-58 9T-68-6Z'
      + 'M-39-59Q-31-76-7-70L-1-65Q17-57 9-48T-16-45L-26-50Z'
      + 'M16-35Q22-55 37-46T46-26L41-22Q21-16 16-35Z'
      + 'M31-14Q39-26 51-21L64-9Q64 7 54 11L43 5Q29 6 31-14Z'
      + 'M8 22Q9 5 22 9T31 22L19 31Q8 30 8 22Z'
      + 'M-43 42Q-35 27-22 36L-13 44Q-15 56-29 55T-43 42Z'
      + 'M58-40A7 10-25 1 0 68-45Q75-32 58-40Z';
  // Las siluetas de los siete mares usan un radio de 100. Las pequeñas
  // hendiduras de luz se recortan con la misma fase, incluso en los iconos.
  const local = `translate(${f1(cx)} ${f1(cy)}) scale(${r / 100})`;
  return `<circle class="luna-sombra" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"/><path class="astro" d="${luz}"/>`
    + `<g class="luna-mares" clip-path="path('${luz}') view-box"><path d="${mares}"${conejo ? '' : ` transform="${local}"`}/>`
    + (conejo ? '' : `<path transform="${local}" fill="#fff9d0" d="M-26 25l-2 8-9 4 9 1 4 10 1-9 12-5-12 1ZM63 27q-7-3-10 4t5 11q-4-9 5-15ZM-8-51q5-7 12-5-7-8-12 5M-61-24q9-7 18 1-8-15-18-1M-70 15l2 5 5 2-5 1-2 6-1-5-6-2 6-2ZM21-21a5 5 0 1 1 0 .1"/>`)
    + `<circle class="luna-limbo" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.97)}"/></g>`;
}

// 230 · La estación y el pueblo comparten el dibujo del valle. El radio
// local es el mismo en ambos SVG. El encuadre lo decide cada paisaje.
export function dibujarLunaDelValle(grupo) {
  const cielo = window.libroCielo, fase = cielo?.faseLunar?.();
  if (!grupo || !Number.isFinite(fase)) return;
  const conejo = Boolean(cielo.conejo?.(cielo.dia(), cielo.hora()));
  const clave = fase.toFixed(4) + (conejo ? '-conejo' : '');
  if (grupo.dataset.fase === clave) return;
  grupo.dataset.fase = clave;
  grupo.innerHTML = luna(0, 0, 19, fase, { conejo });
}

/**
 * Luz del cielo (rediseño Fable), todo quieto (sin animación: no cuesta nada al desplazar):
 * - la **Vía Láctea**, de noche: una banda tenue en diagonal con polvo de estrellas (un solo trazo de puntos; `azar` propio);
 * - **rayos crepusculares**, al amanecer y al atardecer: cinco haces que salen del sol por detrás de la montaña y se apagan con
 *   la distancia: hacia arriba, justo antes del texto del saldo (`techo`); en escritorio su alcance no llega a la columna del
 *   saldo. Nunca aclaran el fondo de una cifra.
 * El CSS enseña una u otra según `html[data-cielo]`.
 */
/**
 * (Campamento 46, ideas 180 y 182) Las 46 estrellas, en sus cinco trazos de siempre (uno por ritmo), con dos cosas del cielo de aquí:
 * - la figura de la temporada (cielo.js: `figuraDelCielo`; arte.js: `FIGURAS_CIELO`): las primeras estrellas de la lista se colocan
 *   como en el cielo, en el primer sitio libre donde quepa entera (`sitioFigura`): ni en la montaña (su silueta, `pts`), ni bajo los
 *   textos de la escena, ni junto a la luna o al rótulo de la cumbre, ni por debajo de los volcanes. Si no cabe, las de siempre.
 * - el lucero (`lucero`, un destello quieto) donde quepa junto al astro, solo los días que lo hay; el CSS lo enseña a su hora
 *   (`html[data-lucero]`). Ningún `rnd()`: las estrellas ya los gastaron en su orden.
 */
/** (46) Las cajas de los textos de la escena (las mismas que esquivan los osos), medidas al empezar a dibujar: con la página aún sin tocar, no fuerzan otro cálculo de la página. */
function cajasDeTexto(host) {
  const hr = host.getBoundingClientRect(), cont = host.closest('.escena, .pe-escena') ?? host.parentElement;
  return [...(cont?.querySelectorAll(':scope > .cima, :scope > .saldo, :scope > .pe-cab, :scope > .pe-cap') ?? []), ...document.querySelectorAll('.login-caja')]
    .map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height)
    .map((r) => [r.left - hr.left - 6, r.top - hr.top - 6, r.right - hr.left + 6, r.bottom - hr.top + 6]);
}
function estrellasDelCielo(host, { W, H, c, ec, estrellas, pts, dia, textos }) {
  const C = window.libroCielo;
  const bajo = c.sy + 0.12 * H;
  // Las posiciones de cada astro comparten el cielo a intervalos de 3 px.
  // Cada fila conserva los cruces con la silueta y cada casilla su respuesta.
  const G = 3, cols = Math.ceil(W / G) + 1, filas = Math.ceil(Math.max(0, bajo) / G) + 1;
  const memo = new Uint8Array(cols * filas), enMonte = interiorPorFilas(pts, 0, filas, G);
  function libreYa(x, y, fila) {
    if (Math.abs(x - c.sx) < 70 * ec && y > c.sy - 70 * ec) return false;
    for (const t of textos) if (x > t[0] && x < t[2] && y > t[1] && y < t[3]) return false;
    return !enMonte(x, fila) && fuera(x, y, c.sol, c.rs * 1.7);
  }
  const libre = (x, y) => {
    if (!(x > 6 && x < W - 6 && y > 6 && y < bajo)) return false;
    const fila = Math.round(y / G), col = Math.round(x / G), i = fila * cols + col;
    if (!memo[i]) memo[i] = libreYa(col * G, fila * G, fila) ? 1 : 2;
    return memo[i] === 1;
  };
  // Solo hace falta calcular una distancia si los dos ejes están cerca.
  // En cada sitio de un planeta se comprueban hasta 46 estrellas.
  const fuera = (x, y, p, r) => Math.abs(x - p[0]) > r || Math.abs(y - p[1]) > r
    || Math.hypot(x - p[0], y - p[1]) > r;
  function lejosDe(x, y, grupo, r) {
    for (const p of grupo) if (!fuera(x, y, p, r)) return false;
    return true;
  }
  const lista = estrellas.map((e) => [...e]);
  let s = '', lucero = null;
  const lz = dia && C?.lucero ? C.lucero(dia) : '';
  if (lz) {
    const l = Math.max(3.4, c.rs * 0.11), aire = (x, y) => libre(x, y) && libre(x + 8, y) && libre(x - 8, y) && libre(x, y + 8) && libre(x, y - 8);
    for (const k of [2.6, 3.4, 4.4]) {
      lucero = [-125, -55, -150, -30, 180, 0, -90].map((g) => [c.sol[0] + Math.cos((g * Math.PI) / 180) * k * c.rs, c.sol[1] + Math.sin((g * Math.PI) / 180) * k * c.rs]).find(([x, y]) => aire(x, y)) ?? null;
      if (lucero) break;
    }
    // Si junto al astro no hay sitio (el teléfono, con el saldo encima), el punto de cielo libre más cercano a él.
    if (!lucero) { const sp = sitioFigura([[0, 0, 1]], { libre: aire, alto: [1, 1], paso: 6, W, H: bajo, cerca: c.sol }); if (sp) lucero = [sp.x, sp.y]; }
    if (lucero) s += `<path class="lucero" d="${luceroD(lucero[0], lucero[1], l)}"/>`;
  }
  const fig = dia && C?.figuraDelCielo ? C.figuraDelCielo(dia) : '';
  const figura = FIGURAS_CIELO[fig];
  // Cerca del hueco entre la cumbre y el astro (en el teléfono queda a la izquierda, bajo el saldo: es el cielo que hay), sin el lucero.
  const libreF = (x, y) => libre(x, y) && (!lucero || fuera(x, y, lucero, 16));
  const cerca = [(c.sx + c.sol[0]) / 2, Math.min(c.sy, c.sol[1]) - c.rs];
  const sf = figura ? sitioFigura(figura, { libre: libreF, alto: [70, Math.min(190, H * 0.28)], paso: Math.max(6, Math.round(W / 140)), W, H: bajo, cerca }) : null;
  if (sf) figura.forEach(([x, y, r], i) => { lista[i] = [sf.x + x * sf.s, sf.y + y * sf.s, r]; });
  host.dataset.figura = sf ? fig : ''; // (lo leen las pruebas)
  // (Campamento 69, idea 16) Los planetas de esa noche: un punto quieto cada uno (no titilan), en fila de poniente a oriente según su
  // distancia al Sol, donde haya cielo libre y lejos del lucero y de las estrellas de la figura. Solo los que se ven ese día: +1 nodo
  // cada uno, tres como mucho. Ningún `rnd()`.
  const pls = dia && C?.planetas ? C.planetas(dia) : {};
  const elo = Object.keys(pls).length ? C.elongaciones(dia) : {};
  const puestos = [];
  for (const p of Object.keys(pls)) {
    const fr = Math.min(1, Math.max(0, (elo[p] - 30) / 300)), meta = [W * (0.14 + 0.72 * fr), bajo * 0.34];
    const lejos = (x, y) => libreF(x, y) && libre(x + 7, y) && libre(x - 7, y) && libre(x, y + 7) && libre(x, y - 7)
      && lejosDe(x, y, puestos, 26) && lejosDe(x, y, lista, 9);
    const sp = sitioFigura([[0, 0, 1]], { libre: lejos, alto: [1, 1], paso: 6, W, H: bajo, cerca: meta });
    if (!sp) continue;
    puestos.push([sp.x, sp.y]);
    s += `<path class="planeta p-${p}" d="${circuloD(sp.x, sp.y, Math.max(1.5, c.rs * (p === 'jupiter' ? 0.06 : 0.048)))}"/>`;
  }
  const ritmos = ['', '', '', '', ''];
  lista.forEach(([x, y, r], i) => { ritmos[i % 5] += circuloD(x, y, r); });
  // Las estrellas, antes que el lucero (como siempre: primero en el cielo).
  s = ritmos.map((d, i) => `<path class="estrella t${i}" d="${d}"/>`).join('') + s;
  return s;
}
function luzDelCielo(W, H, c, techo) {
  const cx = W * 0.4, cy = H * 0.2, largo = Math.hypot(W, H) * 1.15, ancho = Math.max(80, Math.min(W, H) * 0.24);
  const rnd = azar(23);
  let polvo = '';
  for (let i = 0; i < 80; i++) { const u = rnd() - 0.5, g = (rnd() + rnd() + rnd()) / 3 - 0.5; polvo += `M${f1(cx + u * largo)} ${f1(cy + g * ancho * 1.25)}h0.01`; }
  const via = `<g class="via-lactea" transform="rotate(-27 ${f1(cx)} ${f1(cy)})"><rect x="${f1(cx - largo / 2)}" y="${f1(cy - ancho / 2)}" width="${f1(largo)}" height="${f1(ancho)}" fill="url(#m-via)"/><path class="via-polvo" d="${polvo}"/></g>`;
  const [sx, sy] = c.sol, R = Math.min(Math.max(W, H) * 0.62, W >= 1100 ? W * 0.3 : Infinity);
  const haz = (grados, abre) => { const a = (grados - abre / 2) * Math.PI / 180, b = (grados + abre / 2) * Math.PI / 180; return `M${f1(sx)} ${f1(sy)}L${f1(sx + Math.cos(a) * R)} ${f1(sy + Math.sin(a) * R)}L${f1(sx + Math.cos(b) * R)} ${f1(sy + Math.sin(b) * R)}Z`; };
  // El degradado es una elipse: a lo ancho llega lejos y hacia arriba se apaga justo antes del texto del saldo (sin corte seco).
  const k = Math.min(1, Math.max(60, sy - techo - 10) / R);
  const rayos = `<radialGradient id="m-rayo" gradientUnits="userSpaceOnUse" cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(R)}" gradientTransform="translate(${f1(sx)} ${f1(sy)}) scale(1 ${k.toFixed(3)}) translate(${f1(-sx)} ${f1(-sy)})"><stop offset="0" class="ry-0"/><stop offset="0.22" class="ry-1"/><stop offset="1" class="ry-2"/></radialGradient>`
    + `<path class="rayos" fill="url(#m-rayo)" d="${haz(196, 7)}${haz(218, 10)}${haz(244, 6)}${haz(268, 11)}${haz(296, 7)}${haz(322, 9)}${haz(172, 8)}"/>`;
  // Luz descendente por los claros de las nubes. Evitar el saldo a la izquierda.
  const sol = `<path class="abanico-sol" fill="url(#m-descenso)" d="${haz(84, 8)}${haz(105, 2)}${haz(118, 12)}${haz(127, 3)}${haz(141, 6)}"/>`;
  return via + rayos + `<radialGradient id="m-descenso" gradientUnits="userSpaceOnUse" cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(Math.min(R, H * .46))}"><stop offset=".09" class="sol-haz"/><stop offset="1" class="ry-2"/></radialGradient>` + sol;
}

// Los portillos entre las dos cordilleras. Al dar más ancho al valle se
// abren nuevas quebradas, en vertical se conserva la vista del volcán.
// Un trazo por cada material, con su propio azar para no afectar al sendero.
function portillos(W, H, horizonte, sx) {
  const rnd = azar(7309), extenso = W > H * 2.1;
  const paso = Math.min(W / 9, H * (extenso ? .13 : .18));
  const amplitud = Math.min(W * .1, H * .12);
  const perfil = (i) => {
    const p = (x, y) => `${f1(x)} ${f1(y)}`;
    let loma = `M-20 ${H}`, luz = '', pared = '';
    for (let x = -20; x < W + paso; x += paso) {
      const v = (x - sx) / paso;
      const y = horizonte + amplitud * (i * .57 + .68 + .28 * Math.cos(v * .8 + i * 4)
        + rnd() * .3 - .27 * Math.sin(v * 1.6 - i));
      const borde = p(x, y), dx = paso * (.21 + rnd() * .59);
      const mitad = p(x + dx, y + .12 * amplitud);
      loma += `L${borde} ${mitad}`;
      luz += `M${borde}L${mitad} ${p(x + dx * .2, y + (.2 + rnd()) * amplitud)}Z`;
      pared += `M${borde}L${p(x - .65 * paso, y + .9 * amplitud)} ${p(x - .23 * paso, y + amplitud * .54)}Z`;
    }
    return `<g class="portillo portillo-${i}"><path d="${loma}L${W + 20} ${H}Z"/><path class="portillo-luz" d="${luz}"/><path class="portillo-cara" d="${pared}"/></g>`;
  };
  return perfil(0) + perfil(1);
}

// La sombra cruza la pared detrás de la nieve, las marcas y el camino.
// La forma ya está proyectada sobre el macizo. Solo se mueve un trazo.
function sombraViajera(W, H, sy, alto) {
  const base = sy + .48 * alto;
  const banco = (x, y, k) => `M${f1(x)} ${f1(y)}q${f1(k * .28)} ${f1(-k * .18)} ${f1(k * .55)} ${f1(-k * .12)}q${f1(k * .21)} ${f1(-k * .11)} ${f1(k * .51)} ${f1(-k * .025)}q${f1(-k * .3)} ${f1(k * .18)} ${f1(-k * .5)} ${f1(k * .14)}q${f1(-k * .21)} ${f1(k * .08)} ${f1(-k * .56)} ${f1(k * .005)}Z`;
  const k = Math.min(W * .55, H * .67);
  return `<path class="sombra-viajera" d="${banco(W * .21, base, k)}${banco(W * .65, base + alto * .3, k * .74)}${banco(W * .88, base - alto * .115, k * .44)}"/>`;
}


// Tres profundidades en la misma capa de parallax de las sierras. Los pinos
// crecen desde la curva de cada loma. Un trazo por plano, incluso en la tele.
function pinares(W, H, horizonte) {
  const semilla = azar(731);
  const k = Math.min(1.8, Math.max(0.72, Math.min(W, H) / 550));
  const punto = (x, y) => `${f1(x)} ${f1(y)}`;
  let s = '';
  for (let i = 0; i < 3; i++) {
    const altura = (x) => horizonte + H * (0.16 + 0.098 * i + 0.054 * Math.sin(x * 8 / W + i * 2.6)
      + 0.013 * Math.sin(x * 27 / W + i * 2) + 0.006 * Math.cos(x * 42 / W));
    let trazo = `M-8 ${H}`;
    for (let x = -8; x < W + 12; x += (6 + i * 3) * k) trazo += `L${punto(x, altura(x))}`;
    trazo += `L${W + 12} ${H}Z`;
    for (let x = -6; x <= W + 6; x += k * (2.5 + 4 * i + semilla() * 5)) {
      // En la última loma los claros dejan ver la niebla entre arboledas.
      const grupo = Math.sin(x / (35 * k) + i) * 0.4 + 0.6;
      const a = (4 + i * 10) * k * (0.45 + grupo * semilla() * 1.9);
      const y = altura(x) + 3 * k;
      if (y - a > H || (i === 2 && grupo < 0.37)) continue;
      const p = (u, v) => punto(x + u * a, y - v * a);
      trazo += `M${p(0, 1)}L${p(0.17, 0.46)} ${p(0.09, 0.5)} ${p(0.26, 0)} ${p(-0.26, 0)} ${p(-0.09, 0.5)} ${p(-0.17, 0.46)}Z`;
    }
    s += `<path class="pinar pinar-${i}" d="${trazo}"/>`;
  }
  return s;
}

/**
 * Relieve de la montaña (rediseño Fable): la ladera dejaba de leerse como roca porque era un solo plano. Aquí van, en el mismo
 * lenguaje de facetas de los árboles y las piedras, unos espolones que bajan de la arista central: cada uno tiene un flanco en
 * sombra (el que da la espalda al astro) y otro que recibe algo de luz, y un filo fino en la cresta. En la cara iluminada, dos
 * contrafuertes con su sombra. Y al pie, un bosque ralo que sube por la falda y da escala (la montaña se ve grande).
 * Todo son puntos fijos en coordenadas de la propia ladera (u: de la arista a la silueta; v: de la cumbre al pie): no se gasta
 * `rnd()` (el bosque usa su propio `azar`), así que la silueta, el sendero y los campamentos no cambian. Tonos muy bajos: el
 * camino y los rótulos mandan.
 */
function relieve({ sx, sy, alto, izq, der, quiebre, W, H }) {
  const enY = (pts, y) => { // x de una polilínea (ordenada por y) a esa altura
    if (y <= pts[0][1]) return pts[0][0];
    for (let i = 1; i < pts.length; i++) if (y <= pts[i][1]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return x0 + ((x1 - x0) * (y - y0)) / Math.max(1e-6, y1 - y0); }
    return pts[pts.length - 1][0];
  };
  const L = [...izq].sort((a, b) => a[1] - b[1]), A = [[sx, sy], ...quiebre], R = [[sx, sy], ...der];
  const pt = (lado, u, v) => { const y = sy + alto * v, xa = enY(A, y), xb = enY(lado < 0 ? L : R, y); return [xa + (xb - xa) * u, y]; };
  const d = (pts) => pts.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join('');
  // Una malla de planos por cara: nudos fijos (u, v) y triángulos con su tono (s = sombra, l = luz; el número, cuánto).
  // Un trazo por tono para las dos caras. Las facetas contiguas comparten
  // vértices y los filos van al final, sin costuras entre planos del mismo tono.
  const tonos = { s1: '', s2: '', s3: '', l1: '', l2: '' };
  let crestas = '';
  const cara = (lado, nudos, planos, filos) => {
    const P = Object.fromEntries(Object.entries(nudos).map(([k, [u, v]]) => [k, pt(lado, u, v)]));
    for (const [a, b, c2, tono] of planos) tonos[tono] += d([P[a], P[b], P[c2]]) + 'Z';
    for (const filo of filos) crestas += d(filo.split(' ').map((k) => P[k]));
  };
  let s = '<g class="relieve" clip-path="url(#m-silueta)">';
  // Ladera del sendero (a la izquierda de la arista; la luz viene de la derecha): un espolón que baja de la cumbre (A0 · M1 · M3 · M5)
  // y un valle entre él y la arista (A1 · M2 · M4). Lo que mira a la izquierda queda en sombra.
  cara(-1, {
    A0: [0, 0], A1: [0, 0.22], A2: [0, 0.5], A3: [0, 0.78], A4: [0, 1.05],
    S1: [1, 0.3], S2: [1, 0.56], S3: [1, 0.8], S4: [1, 1.05],
    M1: [0.52, 0.19], M2: [0.38, 0.44], M3: [0.64, 0.6], M4: [0.3, 0.8], M5: [0.7, 0.9],
  }, [
    ['A0', 'A1', 'M1', 'l2'], ['A0', 'M1', 'S1', 's3'], ['A1', 'M2', 'M1', 's1'], ['A1', 'A2', 'M2', 'l1'], ['M1', 'M2', 'M3', 'l2'],
    ['M1', 'M3', 'S1', 's2'], ['S1', 'M3', 'S2', 's3'], ['A2', 'M4', 'M2', 's1'], ['A2', 'A3', 'M4', 'l1'], ['M3', 'M4', 'M5', 'l1'],
    ['M3', 'M5', 'S2', 's2'], ['S2', 'M5', 'S3', 's3'], ['M4', 'A4', 'M5', 's1'], ['S3', 'M5', 'S4', 's2'],
  ], ['A0 M1 M3 M5', 'A1 M2 M4']);
  // Cara iluminada: dos contrafuertes con la sombra abajo a la izquierda.
  cara(1, {
    A0: [0, 0], A1: [0, 0.22], A2: [0, 0.5], A3: [0, 0.78], A4: [0, 1.05],
    R1: [1, 0.3], R2: [1, 0.6], R3: [1, 1.05], N1: [0.5, 0.26], N2: [0.42, 0.54], N3: [0.6, 0.84],
  }, [
    ['A0', 'N1', 'A1', 'l2'], ['A1', 'N1', 'N2', 's2'], ['N1', 'R1', 'R2', 'l1'], ['A2', 'N2', 'N3', 's1'], ['N2', 'R2', 'N3', 'l1'], ['A3', 'N3', 'A4', 's1'], ['R2', 'R3', 'N3', 's1'],
  ], ['A0 N1 N2 N3']);
  for (const [tono, trazo] of Object.entries(tonos)) s += `<path class="rel-${tono[0] === 's' ? 'sombra' : 'luz'} r${tono}" d="${trazo}"/>`;
  s += `<path class="rel-filo" d="${crestas}"/>`;
  // Canales quebrados de roca y neveros. El mismo relieve en las cuatro franjas,
  // recortado por la silueta y sin consumir el azar del sendero.
  const veta = azar(73);
  let luz = '', sombra = '', hielo = '';
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 36; i++) {
      const u = veta(), v = 0.06 + veta() * 0.56;
      const largo = 0.05 + veta() * 0.23, ancho = 0.02 + veta() * 0.12;
      const a = pt(lado, u, v), b = pt(lado, u + ancho, v + largo * 0.46);
      const c = pt(lado, u + ancho * 0.6, v + largo * 0.45);
      const pie = pt(lado, u + ancho * 1.7, v + largo);
      luz += d([a, b, c, pie, pt(lado, u, v + largo * 0.4)]) + 'Z';
      sombra += d([a, pt(lado, u - ancho, v + largo * 0.7), pie, c]) + 'Z';
      if (v < .25) {
        // Hielo colgante. Cada canal comparte su arista con la roca,
        // con una grieta en la cara fría y una cornisa en la soleada.
        const cola = pt(lado, u+ancho*.92, v+largo*(lado < 0 ? .58 : .84));
        hielo += d([a,b,c,cola,pt(lado,u+ancho*.28,v+largo*.32)]) + 'Z';
        sombra += d([c,cola,pt(lado,u+ancho*.59,v+largo*.77)]) + 'Z';
      }
    }
  }
  const vetas = vetasCortas(alto, pt);
  s += `<path class="roca-honda" d="${sombra}"/><path class="roca-sol" d="${luz}${vetas}"/><path class="nevero" d="${hielo}"/>`;
  // Abetos escalonados en un solo trazo.
  const rnd = azar(11), k = Math.max(0.8, Math.min(1.9, Math.min(W, H) / 520));
  let bosque = '';
  for (let i = 0; i < Math.round(W / 1.75); i++) {
    const v = 0.6 + 0.42 * rnd() ** 0.5, r1 = rnd(), r2 = rnd(), r3 = rnd(), y = sy + alto * v, t = Math.max(0, (v - 0.6) / 0.4);
    if (r2 > t ** 1.7 * 1.25) continue; // menos árboles (y más chicos) cuanto más arriba
    const x0 = enY(L, y), x1 = enY(R, y), x = x0 + (x1 - x0) * (0.03 + 0.94 * r1), a = k * (3.5 + 8 * t) * (0.75 + 0.5 * r3);
    bosque += d([[0, -1.3], [0.28, -0.55], [0.16, -0.6], [0.42, 0], [-0.42, 0], [-0.16, -0.6], [-0.28, -0.55]]
      .map(([dx, dy]) => [x + dx * a, y + dy * a])) + 'Z';
  }
  return { svg: `${s}<path class="rel-bosque" d="${bosque}"/></g>`, vetas };
}

/**
 * Una nube de cúmulo: base plana y cuatro lomos redondos (un solo trazo, sin elipses apiladas). Con su degradado
 * (`#m-nube`) la parte de arriba recibe la luz y la base queda en la sombra del cielo.
 */
function cumulo(x, y, k) {
  const p = (dx, dy) => `${f1(x + dx * k)} ${f1(y + dy * k)}`;
  return `M${p(-52, 0)}C${p(-60, 0)} ${p(-58, -12)} ${p(-44, -12)}C${p(-42, -26)} ${p(-20, -28)} ${p(-12, -18)}`
    + `C${p(-6, -36)} ${p(22, -38)} ${p(26, -20)}C${p(36, -26)} ${p(50, -20)} ${p(46, -10)}C${p(60, -10)} ${p(62, 0)} ${p(52, 0)}Z`;
}
/** Tres nubes que cruzan despacio (solo con todos los efectos): van detrás de la montaña y por debajo del texto del saldo. */
function nubes(H, horizonte) {
  const una = (y, k, clase) => `<g class="efecto-ambiente nube ${clase}"><path d="${cumulo(0, y, k)}${cumulo(64 * k, y - k, k * 0.52)}${cumulo(-56 * k, y - k, k * 0.45)}"/>
    <path class="nube-luz" d="${cumulo(15*k,y-k*12,k*.48)}${cumulo(-14*k,y-k*6,k*.39)}${cumulo(53*k,y-k*4,k*.3)}"/></g>`;
  const y = Math.min(H * 0.55, horizonte * H);
  return una(y * 0.8, 0.9, 'n1') + una(y, 1.4, 'n2') + una(y * 0.92, 0.65, 'n3'); // por debajo de la cumbre: asoman a los lados de la montaña y nunca tapan la meta
}
/** Dos bandas de niebla entre la sierra y la montaña (solo con todos los efectos): degradados que se desvanecen arriba y abajo. */
function niebla(W, H, y) {
  return `<g class="efecto-ambiente niebla"><rect class="niebla-a" x="${f1(-W * 0.15)}" y="${f1(y * H - H * 0.05)}" width="${f1(W * 1.3)}" height="${f1(H * 0.1)}" fill="url(#m-niebla)"/><rect class="niebla-b" x="${f1(-W * 0.15)}" y="${f1(y * H + H * 0.035)}" width="${f1(W * 1.3)}" height="${f1(H * 0.08)}" fill="url(#m-niebla)"/></g>`;
}
let estado = null;

// Historia puede llegar después de la primera pintura. Solo se conserva
// el plano del dibujo vigente.
export function planoDeOrillas(host) {
  return estado?.host === host ? estado.orillas : null;
}

/** La franja de nieve de la cumbre: más honda cuanto más cerca de la meta (la altitud va de 0 a 1 hasta la cumbre). */
// La línea de nieve, de derecha a izquierda: [posición a lo ancho (0 a 1), hondura]. Lenguas largas por las canales y roca que sube
// entre ellas, a pasos desiguales (antes eran ocho dientes parejos y la nieve parecía un glaseado).
const DIENTES = [[0.03, 0.6], [0.12, 0.98], [0.19, 0.7], [0.29, 1.18], [0.36, 0.84], [0.42, 0.95], [0.47, 0.62], [0.535, 1.02], [0.6, 0.68], [0.69, 1.24], [0.76, 0.86], [0.83, 1.05], [0.9, 0.7], [0.97, 0.9]];
const NIEVE_MIN = 0.55; // con la altitud en cero: una capa fina
const NIEVE_MAX = 1.5;  // llegando a la cumbre: la cumbre bien cubierta
/** (Campamento 25) Los mismos puntos que `trazoNieve`, como polígono (la regla de los osos los usa). */
function puntosNieve({ sx, sy, ancho, nv }, alt) {
  const hondo = nv * (NIEVE_MIN + (NIEVE_MAX - NIEVE_MIN) * Math.min(1, Math.max(0, alt)));
  return [[sx - ancho, sy - 120], [sx + ancho, sy - 120], ...DIENTES.map(([u, k]) => [sx + ancho - 2 * ancho * u, sy + hondo * k])];
}
function trazoNieve({ sx, sy, ancho, nv }, alt) {
  const hondo = nv * (NIEVE_MIN + (NIEVE_MAX - NIEVE_MIN) * Math.min(1, Math.max(0, alt)));
  let d = `M${f1(sx - ancho)} ${f1(sy - 120)}L${f1(sx + ancho)} ${f1(sy - 120)}`; // (arriba con holgura: el cuerno de la cumbre llega a 39 · 1.6 px)
  for (const [u, k] of DIENTES) d += `L${f1(sx + ancho - 2 * ancho * u)} ${f1(sy + hondo * k)}`;
  return `${d}Z`;
}

/**
 * Aurora (idea 110): tres cintas suaves en el cielo nocturno mientras tu racha sea larga. Solo ambiente (`efecto-ambiente`,
 * y el CSS la muestra de noche). Va entre el cielo y la montaña, por debajo del saldo (`techo`), y es muy tenue: es un
 * premio, no un adorno que compita con las cifras. Sin llamadas a `rnd()`.
 */
function cintaD(W, y, amp, alto) {
  let d = `M${f1(-W * 0.1)} ${f1(y)}`;
  for (let i = 0; i < 6; i++) d += `Q${f1((W * (i + 0.5)) / 6)} ${f1(y + (i % 2 ? amp : -amp))} ${f1((W * (i + 1)) / 6)} ${f1(y)}`;
  return `${d}L${f1(W * 1.1)} ${f1(y)}L${f1(W * 1.1)} ${f1(y + alto)}L${f1(-W * 0.1)} ${f1(y + alto)}Z`;
}
function auroraBoreal(W, H, techo) {
  const y0 = Math.max(techo + 12, H * 0.2), alto = H * 0.14;
  const cinta = (k, dy, amp) => `<path class="aurora-cinta a${k}" d="${cintaD(W, y0 + dy, amp, alto)}"/>`;
  return `<g class="efecto-ambiente aurora">${cinta(0, 0, alto * 0.35)}${cinta(1, alto * 0.45, alto * 0.28)}${cinta(2, alto * 0.9, alto * 0.22)}</g>`;
}

/**
 * Lago al pie de la montaña (idea 113): un estanque que refleja el cielo y, de noche, la luna con su fase (el brillo del
 * reflejo sigue a `--luna-ilum`) y unas estrellas; con todos los efectos una ondulación leve. Se coloca bajo la luna,
 * por debajo del arranque del sendero y a un lado, así que nunca empuja el camino ni las etiquetas.
 */
/** Dónde está el lago y cuánto mide (lo usan el lago y el valle: la quebrada llega a él). */
function geoLago(c, W, H) {
  // (Campamento 50, ideas 206 y 209) En pantallas anchas (desde 1440 px) el lago crece: es un lago de verdad bajo el astro, con sitio
  // para su orilla (el muelle, la atarraya, el osezno de la caña). No toca el `rnd()` ni la montaña: solo su óvalo y lo que se aparta de él.
  if (W >= 1440 && !c.lago && !(c.valle > 30)) return { cx: Math.min(Math.max(c.sol[0], W * 0.2), W * 0.8), cy: H * 0.9, rx: Math.min(W * 0.11, 240), ry: Math.max(8, H * 0.027), ancho: true };
  // (22C) Con la franja del valle delante (teléfono y tablet altos), el lago está en el valle, a la derecha del pueblo.
  if (c.valle > 30) return { cx: W * 0.82, cy: c.base[1] + (H - c.base[1]) * 0.5, rx: Math.min(W * 0.16, 120), ry: Math.max(11, H * 0.022) };
  const cx = c.lago ? c.lago[0] : Math.min(Math.max(c.sol[0], W * 0.2), W * 0.8), cy = W >= 1100 && !c.lago ? H * 0.9 : Math.min(H * 0.875, c.base[1] - 24); // en escritorio, al fondo del valle, tras los pinos
  // En la portada de poca altura el sendero llega hasta la orilla interior.
  // Dejamos un prado en la otra orilla para la vaca y la garcita de atrás.
  // Con la escena plegándose el ancho puede ser transitoriamente de
  // unos píxeles. El prado nunca puede comerse la orilla entera.
  const prado = W < 700 && H <= 520 ? Math.min(32 * escalaValle(W, H),(W-cx)*.8) : 0;
  const rx = c.lago ? c.lago[1] : Math.min(W * 0.16, 120, W - cx - prado);
  return { cx, cy, rx, ry: Math.max(9, H * (W >= 1100 ? 0.021 : 0.018)) };
}
// La laguna descansa en un repliegue del terreno. El desagüe cambia de
// orilla con el encuadre y serpentea hacia fuera del sendero.
function pradera(cx, cy, rx, ry, H, W) {
  const lado = cx > W / 2 ? 1 : -1;
  const p = (u, v) => `${f1(cx + rx * lado * u)} ${f1(cy + v * (H - cy))}`;
  const orilla = `M${p(-1.92, 1)}C${p(-1.22, 0.32)} ${p(-1.65, -0.09)} ${p(-0.64, -0.21)}Q${p(-0.24, -0.1)} ${p(0.27, -0.31)}T${p(1.56, -0.1)}L${p(2.4, 1)}Z`;
  // La familia pesca en la playa central. El arroyo sale por el
  // extremo del lago y se curva entre los juncos, al otro lado de la cesta.
  const agua = `M${p(.762, .04)}C${p(1.54, .34)} ${p(.53, .42)} ${p(.84, .58)}S${p(1.29, .86)} ${p(.91, 1)}`;
  const espuma = [[.8,.58],[.917,.64],[1.042,.73]].map(([x,y]) => `M${p(x,y)}h${f1(rx * .08 * lado)}`).join('');
  const rnd = azar(354);
  let juncos = '', flores = '';
  for (let i = 0; i < 75; i++) {
    const u = (i % 2 ? 1 : -1) * (0.79 + rnd() * 0.42);
    const v = 0.12 + rnd() * 0.21;
    const h = (0.13 + rnd() * 0.44) * ry;
    juncos += `M${p(u, v)}l-2 -${f1(h)} 3 ${f1(0.7 * h)} 2 -${f1(h)} -1 ${f1(1.3 * h)}Z`;
    if (i % 4 === 0) flores += `M${p(u, v)}v-${f1(h)}`;
  }
  return {
    fondo: `<path class="pradera" d="${orilla}"/><path class="juncos" d="${juncos}"/><path class="juncos-flor" d="${flores}"/>`,
    salida: `<path class="paso-ribera" d="${agua}"/><path class="paso-rio desague" d="${agua}"/><path class="espuma" d="${espuma}"/>`,
  };
}

function lago(c, W, H, ventas = 0, kv = 1) {
  const { cx, cy, rx, ry, ancho } = geoLago(c, W, H);
  // (50) La orilla con vida, solo en pantallas anchas; el muelle, desde 1920 px.
  const orilla50 = ancho ? orillaLago({ cx, cy, rx, ry, k: kv }, { muelle: W >= 1920, osos: (l) => svgVecinos(l, { sol: c.sol[0] >= c.sx ? 1 : -1 }) }) : '';
  const reflejo = `<path class="lago-reflejo" d="${[0, 1, 2, 3].map((i) => elipseD(cx + (i % 2 ? 3 : -3), cy - ry * 0.35 + i * ry * 0.38, rx * (0.26 - i * 0.045), Math.max(1.1, ry * 0.1))).join('')}"/>`;
  const puntos = [[-0.5, -0.2], [-0.2, 0.25], [0.45, -0.1], [0.62, 0.3], [-0.68, 0.2]];
  const estrellas = `<path class="lago-estrella" d="${puntos.map(([x, y]) => circuloD(cx + rx * x, cy + ry * y, 0.9)).join('')}"/>`;
  const sol = `<path class="lago-sol" d="${[0, 1].map((i) => elipseD(cx, cy - ry * 0.25 + i * ry * 0.5, rx * (0.42 - i * 0.16), Math.max(1, ry * 0.1))).join('')}"/>`;
  // La orilla no es un óvalo: un contorno irregular (sin azar: ondas fijas) que se adelgaza por los lados, como un reflejo
  // en el suelo del valle y no un plato apoyado.
  // Dos ensenadas y una lengua de hierba dejan un canal libre para el cayuco.
  const p = (x, y) => `${f1(cx + x * rx)} ${f1(cy + y * ry)}`;
  const fondo = `M${p(-1, 0.14)}Q${p(-1.05, -0.5)} ${p(-0.75, -0.48)}T${p(-0.48, -0.69)}Q${p(-0.3, -1.22)} ${p(0.04, -0.87)}T${p(0.46, -0.8)}Q${p(0.81, -1)} ${p(0.85, -0.42)}T${p(0.99, 0.12)}`;
  const orilla = fondo + `Q${p(1.03, 0.58)} ${p(0.75, 0.64)}T${p(0.42, 0.87)}Q${p(0.3, 1.12)} ${p(-0.14, 0.81)}C${p(-0.55, 0.54)} ${p(-0.73, 1.27)} ${p(-0.9, 0.47)}Z`;
  // Ribera en dos planos, siguiendo el mismo contorno incluso en la seca.
  const ribera = (clase, escala, h) => `<path class="${clase}" transform="translate(${f1(cx)} ${f1(cy + ry * h)}) scale(${escala} 1.35) translate(${f1(-cx)} ${f1(-cy)})" d="${orilla}"/>`;
  // En el teléfono bajo y en horizontal el lago queda por encima de los campos.
  // Apoyarlo en la falda hasta el suelo evita una orilla flotante sobre la bruma.
  const falda = W < 1100 && !(c.valle > 30)
    ? `<path class="ribera-falda" d="M${p(-1.54, 6)}Q${p(-1.3, 0.4)} ${p(-1, -0.54)}T${p(-0.47, -1.26)}Q${p(0.1, -1.74)} ${p(0.83, -1.2)}L${p(1.32, -0.6)} ${p(2.1, 7)}V${H}H${f1(cx - 1.54 * rx)}Z"/>`
    : '';
  const cauce = falda + ribera('ribera-fondo', 1.1, 0.22) + ribera('ribera-pasto', 1.07, 0);
  const reflejos = `<path class="ribera-reflejo" d="${fondo}L${p(0.88, 0.22)} ${p(0.73, -0.17)} ${p(0.54, 0.29)} ${p(0.33, -0.43)} ${p(0.19, -0.32)} ${p(-0.08, 0.39)} ${p(-0.32, -0.33)} ${p(-0.59, -0.18)} ${p(-0.76, 0.26)} ${p(-0.93, 0.03)}Z"/>`;
  // (Campamento 22) El lago de época: en la seca el agua baja (`.lago-nivel` encoge en el CSS) y deja ver su playa; en la lluviosa la
  // cubre. Tule en la orilla, una garza quieta y el cayuco del pescador.
  const pozo = W >= 1100 && !c.lago ? pradera(cx, cy, rx, ry, H, W) : { fondo: '', salida: '' };
  // El contorno viene en coordenadas del valle. El recorte CSS path() sobre
  // el grupo podía situarse fuera del lago y ocultar todos los reflejos.
  return pozo.fondo + `<g class="lago" data-gz="${f1(2 * cx)}" aria-hidden="true">${cauce}<path class="lago-playa" d="${orilla}"/>${pozo.salida}<g class="lago-nivel"><path class="lago-agua" d="${orilla}" fill="url(#m-lago)"/><clipPath id="m-orilla"><path d="${orilla}"/></clipPath><g class="ribera-espejo" clip-path="url(#m-orilla)">${reflejos}${luzSobreAgua(p, c.sx < cx)}<g class="lago-luz">${sol}</g><g class="lago-luna">${reflejo}${estrellas}</g></g>${monedasDelLago(cx, cy, rx, ry, ventas)}<ellipse class="efecto-ambiente lago-onda" cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx * 0.6)}" ry="${f1(ry * 0.6)}"/><path class="lago-borde" d="${fondo}"/>${vidaLago({ cx, cy, rx, ry, k: kv })}</g>${tule({ cx, cy, rx, ry, k: kv })}${orilla50}<!--v-vacas--></g>`; // (22B) las vacas, en la orilla (se ponen con el valle)
}

/**
 * (Rendimiento iPhone) La escena en capas. El dibujo se sigue armando en un solo texto, como siempre: el cielo, la sierra lejana y la
 * sierra media van cada una en su `<g class="par par-…">`. Aquí, ya en el DOM, cada uno de esos grupos pasa a su propio `<svg
 * class="capa par par-…">`, hermano del principal. Motivo (medido): Safari no compone por separado los hijos de un SVG; mover un `<g>`
 * con el parallax le obligaba a repintar el dibujo entero (unos 900 nodos, a ×3) en cada fotograma del desplazamiento, y el iPhone se
 * quedaba en 24 fps con la montaña a la vista. Un `<svg>` hermano con `will-change: transform` (styles.css, solo con efectos «todos»,
 * que es cuando hay parallax) es una capa de la GPU: al deslizar solo se mueven imágenes ya pintadas y nada se repinta.
 * - El `<svg>` principal (role="img", la descripción, la montaña, el sendero, los campamentos: los datos, que no se mueven) sigue siendo
 *   el PRIMERO de `host` (lo buscan `host.querySelector('svg')`, tv.js y las pruebas con `getScreenCTM`). Las capas van detrás en el
 *   DOM, pero se pintan debajo: `z-index: -1` dentro de `host`, que aísla su propia pila (también en otro anfitrión, como la película).
 * - `#m-alba` (el velo de las celebraciones) estaba entre el cielo y las sierras: va al final de la capa del cielo (tiñe solo el cielo).
 * - Los ids no cambian y siguen siendo únicos: las capas usan los degradados (`url(#m-…)`) definidos en el `<svg>` principal.
 * - Los `<svg>` no reciben toques (`pointer-events: none`); la luna sí (sus tres toques: la moneda), y el clic sube hasta `host`.
 * - El frente (`<svg class="frente">`, justo después del principal): de `#m-luzhecha` al final, lo que cambia con el avance (ver abajo).
 * La forma, los `rnd()` y el orden de pintado no cambian: se ve igual. Orden en `host`: principal, las capas pequeñas que se mueven
 * enteras (la cabina del teleférico y los animales del pueblo: campamentos 32 y 34), frente, cielo, lejana, media.
 */
/**
 * (Campamento 30, idea 19) Lo de otra temporada no se queda en la escena. La escena se calcula y se arma igual (la forma no cambia: el
 * mismo `rnd()` en el mismo orden) y, al ponerla, se quitan las piezas que el calendario de hoy esconde en todo el día: la Navidad
 * fuera del 1 dic – 6 ene, los cohetes fuera del 24–25 y 31 dic – 1 ene (y esos días, su grupo va vacío salvo de 23:40 a 0:40: campamento
 * 39, idea 125, `libro:cohetes`), el papel picado y las banderas fuera de las fiestas, las
 * piscuchas fuera de octubre y noviembre, los zompopos fuera del 15–21 de mayo, las otras etapas de la milpa, la quebrada de la otra
 * época y las flores de otro mes. **Lo de la hora no se toca** (luna, estrellas, luciérnagas, el mar de niebla, la luz del lago): eso
 * sigue dibujado y lo enseña el CSS. Al cambiar de día con la app abierta, cielo.js avisa (`libro:dia`) y la escena se vuelve a dibujar.
 * Las fechas son las de cielo.js (`window.libroCielo`), las mismas que deja en <html>; sin cielo.js no se quita nada.
 */
export function fueraDeTemporada(d, C = globalThis.window?.libroCielo) {
  if (!C?.navidad) return [];
  const md = d.slice(5), fi = C.fiesta(d), mp = C.milpa(d), fl = C.flor(d), lluviosa = C.epoca(d) === 'lluviosa';
  // (Campamento 44) La tarde de lluvia de hoy (165–167): sin ella (la seca, la canícula, una tarde de costumbre) no se dibujan la
  // llovizna del cielo, el capote de «Tú» ni el paraguas de la cumbre.
  const llueve = C.llueveLaTarde ? C.llueveLaTarde(d) : lluviosa;
  return [
    C.navidad(d) ? '.v-sin-navidad' : '.v-navidad, .oso-bufanda',
    fi !== 'patrias' && '.v-patrias',
    !llueve && '.v-seta, .v-seta-pie',
    !['12-24', '12-25', '12-31', '01-01'].includes(md) && '.cohetes',
    !fi && '.papel-picado',
    !['agostinas', 'patrias'].includes(fi) && '.v-fiesta',
    !C.piscuchas(d) && '.v-piscuchas',
    !C.zompopos(d) && '.v-zompopos',
    `.v-mp:not(.v-mp-${mp})`,
    lluviosa ? '.v-q-hilo' : '.v-q-llena',
    fl !== 'maquilishuat' && '.v-flores-maqui', fl !== 'fuego' && '.v-flores-fuego',
    md !== '05-03' && '.v-cruz-mayo', // (34) el Día de la Cruz
    ![6, 30].some((h) => C.lunaLlena(C.faseLunar(new Date(Date.parse(`${d}T00:00:00Z`) + h * 3600e3)))) && '.v-grabado', // (697) el grabado de la luna llena: solo los días en que la hay, al empezar o al acabar
    !(C.banistas?.(d)) && '.lo-banistas', // (50, 206) los bañistas del lago: solo el Sábado de Gloria y el Domingo de Pascua
    md !== '12-24' && md !== '12-25' && '.c-regalo', // (41) los regalos de la cumbre
    !(C.historiaDelDia?.(d)?.cap === 'cumbre') && '.c-globo', // (53C, 242) el globo que llegó a la cumbre
    !llueve && '.tu-lluvia', // (48) el capote de «Tú»
    !llueve && '.clima-lluvia', // (44) la nube cargada y sus 20 gotas
    !etapaOsoNieve(d) && '.c-nieve-oso', !llueve && '.c-lluvia', !['09-13', '09-14', '09-15'].includes(md) && '.c-patria', // (47) lo plantado junto a los osos
  ].filter(Boolean);
}

/**
 * (Campamento 31) «Tú» es un osito que sube: la escala del osito (un cuarto más que los de la cumbre) y lo que va en #m-yo debajo de él:
 * la caja de «Tú» (`.yo-anillo`, invisible: con ella se apartan los rótulos, los osos de la cumbre y las tarjetas de la tele), la pisada
 * naranja con borde de nieve (`.yo-punto`: el dato, que se lee igual a 320 px) y el osito con los pies en el punto exacto del sendero.
 */
const kTu = (ec) => ec * 1.1 * K_OSO * 1.25;
export const cajaTu = (ec) => { const k = kTu(ec); return { x: CAJA_TU.x0 * k, y: CAJA_TU.y0 * k, w: (CAJA_TU.x1 - CAJA_TU.x0) * k, h: (CAJA_TU.y1 - CAJA_TU.y0) * k }; };
function yoTu(ec, cumple, extra = {}) {
  const c = cajaTu(ec);
  // La pisada va sobre la sombra del osito y bajo su cuerpo, más ancha que él: asoma a los lados y por delante.
  return `<rect class="yo-anillo" x="${f1(c.x)}" y="${f1(c.y)}" width="${f1(c.w)}" height="${f1(c.h)}"/><g class="tu">${osoTu({ k: kTu(ec), cumple, ...extra, bajo: `<ellipse class="yo-punto" rx="${f1(8.6 * kTu(ec))}" ry="${f1(2.4 * kTu(ec))}" cy="${f1(0.6 * kTu(ec))}"/>` })}</g>`;
}

/**
 * (Campamento 32) El teleférico del valle, solo en pantallas anchas (desde 1100 px; en el teléfono el cable cruzaría el sendero): un
 * cable sobre la loma de detrás del pueblo, con sus dos apoyos, quietos en el dibujo grande (en el valle); y la
 * cabina roja con los tres asomados en su propia capa pequeña (un <svg> encima del dibujo grande y debajo del frente), que solo se mueve
 * con «todos» y en su franja de `data-mueve` (10:00–13:00): cruza en 40 s, espera y vuelve; si no, quieta en la estación del pueblo.
 * Si el cable pasara a menos de 10 px del sendero, no se pone. Devuelve si se puso.
 */
function telefericoValle(host, W, pueblo, camino, L) {
  const { iglesia, u0: u, yg, sol } = pueblo;
  if (W < 1100 || !iglesia || !camino) return false;
  // 232 · Ambas pilonas descansan en la loma. El viaje parte a la derecha
  // del campanario, incluso cuando la fachada se refleja al cambiar la luz.
  const escala = pueblo.u * iglesia.s;
  const A = [iglesia.x + (sol > 0 ? 14 : 31.8) * escala, yg - (sol > 0 ? 35.6 : 38.6) * pueblo.u];
  const B = [A[0] + 46 * u, A[1] - 8.6 * u];
  const [dx, dy] = [B[0] - A[0], B[1] - A[1]], dd = dx * dx + dy * dy;
  for (let l = 0; l <= L; l += 4) {
    const q = camino.getPointAtLength(l), k = Math.max(0, Math.min(1, ((q.x - A[0]) * dx + (q.y - A[1]) * dy) / dd));
    if (Math.hypot(q.x - A[0] - k * dx, q.y - A[1] - k * dy) < 10) return false;
  }
  const pie = host.querySelector('#m-v-pie');
  if (!pie) return false;
  const torres = [A, B].map(([x, y]) => {
    const p = (a, b) => `${f1(x + a * u)} ${f1(y + b * u)}`;
    return `M${p(-.42, 0)}L${p(-1.9, 6.7)}L${p(-1.02, 6.7)}L${p(0, 1.8)}L${p(1.02, 6.7)}L${p(1.9, 6.7)}L${p(.42, 0)}Z`
      + `M${p(-1.45, -.44)}L${p(1.45, -.44)}L${p(1.45, .46)}L${p(-1.45, .46)}Z`
      + `M${p(-1.2, 4.25)}L${p(1.2, 4.25)}L${p(1.2, 4.8)}L${p(-1.2, 4.8)}Z`
      + `M${p(-2.48, 6.5)}L${p(2.48, 6.5)}L${p(2.85, 7.28)}L${p(-2.85, 7.28)}Z`;
  }).join('');
  pie.insertAdjacentHTML('beforeend', `<path class="v-tele-cable" d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}"/><path class="v-tele-torre" d="${torres}"/>`);
  // La cabina, en sus unidades (el colgador arriba, en el 0,0 del cable): 18 de ancho, del tamaño de la gente del pueblo.
  const k = u / 2.8, w = 18 * k, h = 16 * k;
  const cab = document.createElementNS(NS, 'svg');
  for (const [a, v] of [['class', 'tele-cabina'], ['viewBox', '-9 -1 18 16'], ['width', f1(w)], ['height', f1(h)], ['aria-hidden', 'true'], ['focusable', 'false']]) cab.setAttribute(a, v);
  // Los tres pasajeros comparten trazos y la cabina sigue siendo una sola capa.
  const caras = [-4.45, 0, 4.45].map(x => `M${x - 1.76} 10V8.4a1.76 1.76 0 0 1 3.52 0V10ZM${x - 2.05} 7a.65 .65 0 1 1 1.3 0a.65 .65 0 1 1 -1.3 0M${x + .75} 7a.65 .65 0 1 1 1.3 0a.65 .65 0 1 1 -1.3 0`).join('');
  cab.innerHTML = '<path class="tc-colgador" d="M-.55 0H.55V4H-.55ZM-1.6-.7H1.6V.5H-1.6Z"/>'
    + '<path class="tc-techo" d="M-8.6 5.6Q-7 3.1-5.9 3.1H5.9Q7 3.1 8.6 5.6Z"/>'
    + '<path class="tc-ventana" d="M-7 5.4H7V10H-7Z"/>'
    + `<path class="tc-caras" d="${caras}"/>`
    + '<path class="tc-cabina" d="M-8.4 5.4H-6.9V9.5H6.9V5.4H8.4V11Q8.4 14.6 4.8 14.6H-4.8Q-8.4 14.6-8.4 11Z"/>'
    + '<path class="tc-franja" d="M-7.9 10.45H7.9L7.68 11.4H-7.68ZM-1 12.8L0 11.8L1 12.8L0 13.8Z"/>';
  // Las dos estaciones, en px del anfitrión (el svg de la escena mide W×H px: 1 unidad = 1 px), para el CSS del viaje.
  const pos = ([x, y]) => [`${f1(x - w / 2)}px`, `${f1(y - k)}px`];
  const [ax, ay] = pos([A[0] + dx * 0.08, A[1] + dy * 0.08]), [bx, by] = pos([A[0] + dx * 0.92, A[1] + dy * 0.92]);
  for (const [n, v] of [['--ax', ax], ['--ay', ay], ['--bx', bx], ['--by', by]]) cab.style.setProperty(n, v);
  cab.style.width = `${f1(w)}px`; cab.style.height = `${f1(h)}px`; // (`.montana svg` las estira al anfitrión entero)
  const frente = host.querySelector(':scope > svg.frente');
  if (frente) frente.before(cab); else host.append(cab);
  return true;
}

/**
 * (Campamento 34) El pueblo vive: la gallina y los pollitos de la plaza picotean por la mañana y el perro cruza la plaza por la tarde y se echa
 * en su sitio de siempre. Cada animal va en su propia capa pequeña (un <svg> encima del dibujo grande y debajo del frente,
 * con las coordenadas de la escena en su viewBox) que se mueve entera: solo transform y opacidad de la capa, nada se repinta. Llevan
 * `efecto-ambiente` y se ven solo en su franja de data-mueve (gallinas 8:00–10:00, perro 14:00–16:30); mientras, las del dibujo grande
 * se esconden. Fuera de su franja, quietos como siempre. El perro cruza una sola vez (al abrir o al empezar su franja) y se queda echado.
 */
function medirPueblo(host, animales) {
  const svg = host.querySelector(':scope > svg');
  const pie = host.querySelector('#m-v-pie');
  if (!svg || !pie) return;
  // Leer todas las cajas antes de mover las chimeneas o crear capas.
  // El cayuco aún está en el sistema de coordenadas original del lago.
  const cay = svg.querySelector('.lago .v-cayuco');
  const barca = cay && { cay, m:cay.getCTM(), base:svg.getCTM(), b:cay.getBBox() };
  const cam = pie.querySelector('.v-ig-campana');
  let caja;
  if (cam?.getAttribute('d')) {
    try { caja = cam.getBBox(); } catch { /* queda en su dibujo original */ }
  }
  return () => {
    animalesDelPueblo(host, animales);
    ambientalesDelValle(host,barca);
    if (caja) campanaDelPueblo(host,cam,caja);
  };
}

function animalesDelPueblo(host, { gallinas, perro }) {
  const frente = host.querySelector(':scope > svg.frente');
  const capa = (clase, [x, y, w, h], html, vars = {}) => {
    const s = document.createElementNS(NS, 'svg');
    for (const [a, v] of [['class', `efecto-ambiente v-capa-animal ${clase}`], ['viewBox', `${f1(x)} ${f1(y)} ${f1(w)} ${f1(h)}`], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(a, v);
    Object.assign(s.style, { left: `${f1(x)}px`, top: `${f1(y)}px`, width: `${f1(w)}px`, height: `${f1(h)}px` });
    for (const [n, v] of Object.entries(vars)) s.style.setProperty(n, v);
    s.innerHTML = html;
    if (frente) frente.before(s); else host.append(s);
  };
  gallinas.forEach(({ dibujo, caja }, i) => capa(`v-capa-gallina g${i+1}`, caja, dibujo));
  if (perro) {
    const { x, y, k, caja: [izq, arriba, w, h] } = perro, x0 = x - .2*k;
    // De pie, de perfil, mirando a donde va (a la derecha): lomo, cabeza, cola y cuatro patas, en sus unidades k (el echado mide 5.2).
    // Llega andando desde cinco largos a la izquierda hasta donde se echa.
    const q = (px, py) => `${f1(x0 + px * k)} ${f1(y + py * k)}`;
    const anda = `M${q(0, -2.4)}L${q(3.6, -2.4)}L${q(4.4, -3.4)}L${q(5.3, -3.3)}L${q(5.2, -2.6)}L${q(4.4, -1.6)}L${q(4.1, -1.6)}L${q(4.1, 0)}L${q(3.6, 0)}L${q(3.5, -1.3)}L${q(1.1, -1.3)}L${q(1, 0)}L${q(0.5, 0)}L${q(0.5, -1.5)}L${q(-0.1, -1.9)}L${q(-0.9, -3)}L${q(-0.6, -3.1)}L${q(0, -2.4)}Z`;
    capa('v-capa-perro v-capa-perro-anda', [x0 - 1.4 * k, y - 3.9 * k, 7.2 * k, 4.2 * k], `<path d="${anda}"/>`, { '--dx': `${f1(-5 * w)}px` });
    capa('v-capa-perro v-capa-perro-echado', [izq-.5, arriba-.5, w+1, h+1], `<path d="${perro.dibujo}"/>`);
  }
}

/**
 * (Campamento 51, F3 del diseño) Los ambientales del valle: hasta tres cosas lentas junto al actor principal (cielo.js: `AMBIENTALES`,
 * `data-ambiente`). Cada una pasa del dibujo grande a su propia capa pequeña (un <svg> encima del dibujo grande y debajo del frente,
 * como las gallinas): se **mueven** sus nodos, no se copian (un nodo más por capa, el <svg>). Así lo que respira todo el día no repinta
 * la montaña: solo transform y opacidad, solo con «todos» y solo a su hora (el CSS esconde la capa entera fuera de ella).
 * - El humo: las tres bocanadas de cada chimenea con fogón (una en el teléfono, dos en pantallas anchas), cada chimenea en su capa.
 * - El cayuco: el grupo entero (el pescador, el remo, la lámpara), con la transformación que tenía en el lago (en la seca el agua baja:
 *   `.lago-nivel` se encoge), para que quede justo donde estaba.
 * Devuelve las capas puestas.
 */
function ambientalesDelValle(host,barca) {
  const svg = host.querySelector(':scope > svg'), frente = host.querySelector(':scope > svg.frente');
  if (!svg) return [];
  const capas = [];
  // El humo solo se ve con «todos» (`efecto-ambiente`); el cayuco se ve con cualquier nivel (quieto) y se mueve solo con «todos»: su
  // capa no lleva `efecto-ambiente` y está en la lista de la pausa al deslizar (styles.css).
  const capa = (clase, [x, y, w, h], nodos, matriz = null) => {
    const s = document.createElementNS(NS, 'svg');
    for (const [a, v] of [['class', `${clase.includes('humo') ? 'efecto-ambiente ' : ''}v-capa-amb ${clase}`], ['viewBox', `${f1(x)} ${f1(y)} ${f1(w)} ${f1(h)}`], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(a, v);
    Object.assign(s.style, { left: `${f1(x)}px`, top: `${f1(y)}px`, width: `${f1(w)}px`, height: `${f1(h)}px` });
    let dentro = s;
    if (matriz) { dentro = document.createElementNS(NS, 'g'); dentro.setAttribute('transform', `matrix(${[matriz.a, matriz.b, matriz.c, matriz.d, matriz.e, matriz.f].map((n) => n.toFixed(4)).join(' ')})`); s.append(dentro); }
    dentro.append(...nodos);
    if (frente) frente.before(s); else host.append(s);
    capas.push(s);
  };
  // El humo: los círculos de una chimenea comparten su centro; suben 16 px, se corren 5 y crecen hasta 2.2 veces (styles.css: v-humo).
  const humos = [...svg.querySelectorAll('#m-v-pie .v-hu')];
  for (const [i, chimenea] of [humos.filter((c) => !c.classList.contains('v-hu-b')), humos.filter((c) => c.classList.contains('v-hu-b'))].entries()) {
    if (!chimenea.length) continue;
    const cx = Number(chimenea[0].getAttribute('cx')), cy = Number(chimenea[0].getAttribute('cy')), r = Math.max(...chimenea.map((c) => Number(c.getAttribute('r')))) * 2.2 + 1;
    capa(`v-amb-humo v-amb-humo-${i + 1}`, [cx - r, cy - 16 - r, 5 + 2 * r, 16 + 2 * r], chimenea);
  }
  // El cayuco: con su transformación en el dibujo (la del lago en la seca), medida en el sistema del <svg> principal.
  if (barca) {
    const { cay, m, base, b } = barca;
    if (m && base) {
      const t = base.inverse().multiply(m), pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f]);
      const x0 = Math.min(...pts.map((q) => q[0])) - 8, x1 = Math.max(...pts.map((q) => q[0])) + 8, y0 = Math.min(...pts.map((q) => q[1])) - 2, y1 = Math.max(...pts.map((q) => q[1])) + 2;
      capa('v-amb-cayuco', [x0, y0, x1 - x0, y1 - y0], [cay], t);
    }
  }
  return capas;
}

/**
 * (Campamento 49, idea 25) La campana de la torre: su trazo pasa del dibujo grande a su capa pequeña (se mueve, no se copia: un nodo más,
 * el <svg>) y a las 12:00 se mece cinco minutos (`data-mueve="campana"`, solo con «todos»; muda, como todo). El giro, desde arriba.
 */
function campanaDelPueblo(host,cam,b) {
  const frente = host.querySelector(':scope > svg.frente');
  if (!b.width || ![b.x, b.y, b.width, b.height].every(Number.isFinite)) return null;
  const m = b.width, [x, y, w, h] = [b.x - m, b.y - 0.5, b.width + 2 * m, b.height + m];
  const s = document.createElementNS(NS, 'svg');
  for (const [a, v] of [['class', 'v-capa-campana'], ['viewBox', `${f1(x)} ${f1(y)} ${f1(w)} ${f1(h)}`], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(a, v);
  Object.assign(s.style, { left: `${f1(x)}px`, top: `${f1(y)}px`, width: `${f1(w)}px`, height: `${f1(h)}px` });
  s.append(cam);
  if (frente) frente.before(s); else host.append(s);
  return s;
}

/**
 * (Campamento 35) El Pueblo de los Osos: el turno de ahora (cielo.js, por la hora y el día de El Salvador) y lo que se dibuja de él. Al
 * cambiar de turno con la página abierta (`libro:turno`, unas seis veces al día) se rehace solo el grupo de los vecinos (`.v-vecinos`)
 * de cada escena viva: es la única excepción a «nada se redibuja al cambiar de hora» (idea 102), un repintado del dibujo grande. Desde el
 * campamento 46 (con el visto bueno del dueño del 26 nov 2026) también al cambiar el animal de la hora (unas cuatro o cinco veces más al
 * día: 4:30 si hubo tecolote, 6:00, 11:00, 17:30 y 18:30), con el mismo aviso y solo ese grupo (y la capa del actor).
 */
/** (Campamento 51, idea 228) La frase del foco del día para la descripción: lo raro si lo hay; si no, la rutina del día (cielo.js). */
const focoDelDia = () => { const C = window.libroCielo, d = C?.dia?.(); return d ? (C.fraseDelFoco?.(d) ?? C.fraseRutina?.(d) ?? '') : ''; };
/** (Campamento 52, idea 238) El día de la semana en El Salvador (0 = domingo; −1 sin fecha): la descripción cuenta la semana de los oficios. */
const diaSemana = () => { const d = window.libroCielo?.dia?.(); return d ? new Date(`${d}T12:00:00Z`).getUTCDay() : -1; };
const turnoDelPueblo = () => window.libroCielo?.turno?.(window.libroCielo.dia(), window.libroCielo.hora()) ?? 'manana';
const elipseV = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
/**
 * (Campamento 40, idea 144) Dónde va la que baja del cantón por el camino real: baja de 5:30 a 7:00 (turno `amanece`) y vuelve a subir de
 * 16:00 a 17:30 (`vuelta`). No camina: su sitio sale de la hora **al dibujar el turno** (cada vez que se abre, un poco más allá) y se
 * queda quieta hasta el turno siguiente. Guarda 13 px del sendero (de los pies a la cabeza) y no se mete en el conacaste; si no, más
 * abajo, o no sale. Solo donde hay camino real (en el teléfono y la tableta: en escritorio la calle ya lleva a la salida). [x, y, k, f]
 */
function sitioCanton(cm, t, h) {
  if (!cm || !['amanece', 'vuelta'].includes(t)) return null;
  const sube = t === 'vuelta', fr = Math.min(1, Math.max(0, (h - (sube ? 16 : 5.5)) / 1.5));
  if (sube && h >= 17.5) return null;
  const pto = (q) => { const v = 1 - q; return [v * v * cm.ini[0] + 2 * v * q * cm.ctrl[0] + q * q * cm.fin[0], v * v * cm.ini[1] + 2 * v * q * cm.ctrl[1] + q * q * cm.fin[1]]; };
  const segs = cm.pts.slice(1).map((b, i) => [cm.pts[i], b]);
  const dist = ([x, y]) => Math.min(...segs.map(([[ax, ay], [bx, by]]) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, q = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)); return Math.hypot(x - ax - q * dx, y - ay - q * dy); }));
  for (let q = sube ? 0.05 + 0.65 * fr : 0.7 - 0.65 * fr; q >= 0.05; q -= 0.05) {
    const [x, y] = pto(q), k = cm.u * (1 - 0.35 * q), alto = 9.5 * k * 0.82;
    const lejos = dist([x, y]) >= 13 && dist([x, y - alto]) >= 13 && dist([x, y - alto / 2]) >= 13;
    const arbol = cm.arbol && Math.hypot(x - cm.arbol.x, y - cm.arbol.y) < cm.arbol.ra + 4 * k;
    // Ni encima de los tejados: donde el camino sale de la plaza pasa por detrás del pueblo (su caja, con su alto de casa).
    const [c0, c1, c2] = cm.caja, tejados = x + 3 * k > c0 && x - 3 * k < c2 && y > c1 - 2 * k;
    if (!lejos || arbol || tejados || !Number.isFinite(x + y + k)) continue;
    const [ax] = pto(Math.max(0, q - 0.02)), [bx] = pto(Math.min(1, q + 0.02)); // hacia dónde va: al pueblo al bajar, al cantón al subir
    return [x, y, k, (sube ? bx - ax : ax - bx) >= 0 ? 1 : -1];
  }
  return null;
}
/**
 * (Campamento 40, pedido del dueño) El árbol del primer día se pinta después del pueblo: con sus cajas en lo ocupado, ningún vecino queda
 * bajo su tronco ni su copa (antes, con la fila de las pupusas de un viernes a 1440 px, el tronco le cruzaba el cuerpo a una vecina).
 */
function conArbol(lug, arbol) {
  if (arbol) for (const [x0, y0, x1, y1] of cajasArbol(arbol)) lug.ocupado.push({ x0, y0, x1, y1 });
  return lug;
}
/** (Campamento 40) Lo que el reparto necesita del día y la hora (la carta del día, la escuela, la del cantón y, desde el 52, la hora de cada vecino): lo mismo para el grupo y la capa. */
function opcionesReparto(info, t) {
  const C = window.libroCielo, dia = C?.dia?.() ?? '', hora = C?.hora?.() ?? 12;
  // (Campamento 52) `hora`: los vecinos con oficio están en el sitio de esa hora (no caminan: se dibuja al poner la escena o el turno).
  // (Campamento 43) `temporada`: la milpa con su gente y los mangos del sábado de plaza (cielo.js: `temporadaDelPueblo`).
  const animal = C?.animalDelPueblo && dia ? C.animalDelPueblo(dia, hora) : '';
  info.animal = animal; // (46) el animal pedido al dibujar: si cambia con la página abierta, se rehacen los vecinos (`vigilarTurno`)
  // (Campamento 54) La memoria del día (los charcos que se secan, la pelota olvidada, dónde duerme el perro…): su clave, como el animal.
  const memoria = C?.memoriaDelDia && dia ? C.memoriaDelDia(dia, hora) : null;
  info.memoria = C?.claveMemoria && dia ? C.claveMemoria(dia, hora) : '';
  return { memoria, hilos: info.cometas.length, dia, escuela: C?.escuela ? C.escuela(dia) : true, canton: sitioCanton(info.camino, t, hora), hora, animo: animoAhora(), temporada: C?.temporadaDelPueblo && dia ? C.temporadaDelPueblo(dia, hora) : null,
    animal, // (45) el animal de la hora en la plaza (se mira al dibujar el turno)
    // (53C) La historia de varios días a esta hora, la obra de la casa que se pinta, el osezno de las tardes y si es la entrada (el
    // osezno, 241, nunca sale en ella).
    historia: C?.historiaAhora && dia ? C.historiaAhora(dia, hora) : null, obra: C?.obrasDelPueblo && dia ? C.obrasDelPueblo(dia).obra : null,
    conOsezno: Boolean(C?.conElOsezno && dia && C.conElOsezno(dia, hora)), entrada: Boolean(info.entrada),
    // (Campamento 55) Lo de una visita que va con los turnos de siempre: el viajero (su sitio sale de la hora al dibujar el turno, como los
    // vecinos con oficio: no repinta nada de más) y la víspera de la boda (en los turnos de la tarde).
    visita: C?.visitaAhora && dia ? C.visitaAhora(dia, hora) : null,
    disfraz: Boolean(C?.disfrazDelDia && dia && C.disfrazDelDia(dia)) }; // (57) el osezno de capa y máscara, solo por la fecha
}
// ------------------------------------------------------------------ (Campamento E) el precio, a su ritmo: el ánimo del valle
// lib.js decide el estado con los cierres diarios (`animoDelValle`); datos.js lo trae con el histórico (`ponerAnimo`). Aquí se recuerda,
// se deja en `<html data-animo>` (sin él: la calma) y, si cambia, se rehacen solo los vecinos de cada escena viva, sin que nadie camine.
// El cielo, los textos y la descripción no lo leen. Con el interruptor de este aparato apagado («El valle sigue al precio: no»), calma.
const CLAVE_ANIMO = 'libro.valle.precio';
let animoCalculado = 'calma', sigueEstaVisita = null;
/** (E) ¿Sigue el valle al precio en este aparato? (encendido de fábrica; solo se guarda «no»). */
export function valleSiguePrecio() {
  if (sigueEstaVisita !== null) return sigueEstaVisita;
  try { return localStorage.getItem(CLAVE_ANIMO) !== '0'; } catch { return true; }
}
/** (E) Para probar un estado sin esperar al mercado (como `libro.hora`): `localStorage` `libro.animo` = calma, fresco, abrigo, aire o plaza. */
const animoForzado = () => { try { const a = localStorage.getItem('libro.animo'); return ANIMOS.includes(/** @type {any} */ (a)) ? a : null; } catch { return null; } };
/** (E) El ánimo que se dibuja ahora. Deja `<html data-animo>` al día (sin rehacer nada). */
export function animoAhora() {
  const a = valleSiguePrecio() ? (animoForzado() ?? animoCalculado) : 'calma', html = document.documentElement;
  if (a === 'calma') delete html.dataset.animo; else html.dataset.animo = a;
  return a;
}
/** (E) El estado calculado de hoy (o el interruptor recién tocado): si lo que se ve cambia, se rehacen los vecinos de cada escena viva. */
export function ponerAnimo(a = animoCalculado) {
  const antes = document.documentElement.dataset.animo ?? 'calma';
  animoCalculado = ANIMOS.includes(a) ? a : 'calma';
  if (animoAhora() === antes) return;
  for (const [h, v] of vecinosVivos) {
    const g = h.isConnected && h.querySelector('.v-vecinos');
    if (!g) { vecinosVivos.delete(h); continue; }
    if (fiestaViva && h === estado?.host) continue; // (59) con la fiesta en marcha, espera: al acabar se pone el de ese momento
    if (caminando?.host === h) pararCamino();
    g.innerHTML = htmlVecinos(v, v.turno);
    if (v.conCapa) capaVecino(h, v, v.turno);
  }
}
// La portada, la visita pública y las postales no consultan precios.
// Una señal que caduca mientras la pantalla descansa no se reproduce.
let soplo = 0, vence = 0;
export function ponerViento(nivel, ts) {
  const avisa = nivel !== soplo || (nivel && Date.now() >= vence);
  soplo = nivel;
  vence = nivel ? ts + 90000 : 0;
  if (avisa) window.dispatchEvent(new Event('libro:viento'));
}
function vientoEnPlaza() {
  if (!document.getElementById('cotizacion') || !valleSiguePrecio()) return null;
  return Date.now() < vence ? soplo : 0;
}
/** (E) El interruptor de «Tu cuenta» (por aparato). */
export function fijarValleSiguePrecio(si) {
  sigueEstaVisita = Boolean(si);
  try { if (si) localStorage.removeItem(CLAVE_ANIMO); else localStorage.setItem(CLAVE_ANIMO, '0'); } catch { /* vale esta visita */ }
  ponerAnimo();
  window.dispatchEvent(new Event('libro:viento'));
}
/**
 * (Campamento 49) Lo que va al dibujo grande de cada vecino cuando hay capas: el actor (o su parte quieta, `quedaT`: los postes de la
 * hamaca, el cuerpo de la tortillera), sin la abuela de la ronda y sin la chispa de las estrellitas; `sin`: el que va caminando (204).
 */
function enDibujo(todos, conCapa, sin = null, enLienzo = false) {
  if (enLienzo) return todos.filter((v) => v.animal); // (435) los demás los pinta el motor (osos-calle.js)
  if (!conCapa) return todos;
  return todos.filter((v) => v !== sin && !v.ronda && (!v.actor || v.quedaT)).map((v) => (v.actor ? { ...v, t: v.quedaT } : v.t === 'oseznoLuz' ? { ...v, t: 'oseznoLuzSin' } : v));
}
function htmlVecinos(info, t, { sin = null, todos = null } = {}) {
  const { lug, sol, cometas, conCapa = false } = info;
  todos ??= reparto(lug, t, opcionesReparto(info, t));
  info.lista = todos; // (49, 204) lo que está dibujado: de aquí sale el que camina al cambiar de turno
  const lista = enDibujo(todos, conCapa, sin, info.enLienzo);
  const manos = todos.filter((v) => v !== sin && v.hilo).map(manoDe);
  const mx = cometas.reduce((a, q) => a + q.x, 0) / Math.max(1, cometas.length);
  const poste = [...lug.poste].sort((a, b) => Math.abs(a[0] - mx) - Math.abs(b[0] - mx))[0];
  const luz = luzPupusa(todos);
  return `${luz ? `<path class="v-charco v-vo-luz" d="${elipseV(luz[0], luz[1], luz[2], luz[2] * 0.32)}"/>` : ''}${svgVecinos(lista, { sol })}${hilosPiscuchas(cometas, cometas.map((_, i) => manos[i] ?? poste))}`;
}
/** (37, 49) Una capa de vecino: un <svg> pequeño con las coordenadas de la escena, hermano del principal y debajo del frente. */
function capaDeVecinos(host, clase, lista, sol, { arriba = 0, giro = null, vars = {} } = {}) {
  const cs = lista.map(cajaVecino), k = lista[0].k, m = 1.5 * k;
  const c = { x0: Math.min(...cs.map((q) => q.x0)), x1: Math.max(...cs.map((q) => q.x1)), y0: Math.min(...cs.map((q) => q.y0)), y1: Math.max(...cs.map((q) => q.y1)) };
  const [x, y, w, h] = [c.x0 - m, c.y0 - m - arriba, c.x1 - c.x0 + 2 * m, c.y1 - c.y0 + 2 * m + arriba];
  if (![x, y, w, h].every(Number.isFinite)) return null;
  const s = document.createElementNS(NS, 'svg');
  for (const [a, v] of [['class', clase], ['viewBox', `${f1(x)} ${f1(y)} ${f1(w)} ${f1(h)}`], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(a, v);
  Object.assign(s.style, { left: `${f1(x)}px`, top: `${f1(y)}px`, width: `${f1(w)}px`, height: `${f1(h)}px` });
  s.style.setProperty('--bote', `${f1(-2.4 * k)}px`);
  // El giro: desde los pies (la que barre, la abuela) o desde donde cuelga (la hamaca, `giro` en unidades del vecino).
  const oy = giro === null ? c.y1 : lista[0].y + giro * lista[0].k * 0.82 * (lista[0].s ?? 1);
  s.style.setProperty('--pie', `${f1(((oy - y) / h) * 100)}%`);
  // (49, 118) La fase de un reloj común (la hora del aparato): la que barre y la abuela de la ronda nunca se mueven a la vez, aunque una capa se rehaga.
  s.style.setProperty('--fase', `${(-(Date.now() / 1000) % 3600).toFixed(2)}s`);
  for (const [n, v] of Object.entries(vars)) s.style.setProperty(n, v);
  const marcha = s.classList.contains('v-capa-camina') || s.classList.contains('v-actor-cruza');
  if (marcha) {
    const largo = k * (lista[0].s ?? 1) * 0.82;
    s.style.setProperty('--apoyo', `${f1(largo)}px`);
    s.style.setProperty('--rumbo', String(lista[0].f ?? 1));
  }
  s.innerHTML = svgVecinos(lista, { sol, marcha });
  const frente = host.querySelector(':scope > svg.frente');
  if (frente) frente.before(s); else host.append(s);
  return s;
}
/** (49, 116) ¿Está `v` claramente detrás de `actor` (sus pies, al menos una unidad más arriba en la escena)? */
const detrasDe = (v, actor) => v.y < actor.y - actor.k;
/**
 * (Campamento 37, idea 114) La capa del vecino: el que se mueve (la que barre, la pelota de los oseznos) no vive en el dibujo grande
 * sino en su propio <svg> pequeño, hermano del principal, encima de él y debajo del frente; lo único que cambia es el transform de ese
 * elemento, solo con «todos» y en su franja de data-mueve. Quieto, se ve igual con cualquier nivel de efectos. Se rehace con el turno.
 * (Campamento 49) También el panadero que cruza (116), la tortillera que palmea (200, solo sus manos), la hamaca (199, sin sus postes),
 * la abuela de la ronda (118, otra capa, en la misma fase) y las estrellitas de los oseznos (201: un ambiental, `v-capa-amb`).
 */
function capaVecino(host, info, t) {
  host.querySelectorAll(':scope > svg:is(.v-capa-vecino, .v-amb-estrellitas)').forEach((x) => x.remove());
  const todos = info.lista ?? reparto(info.lug, t, opcionesReparto(info, t));
  const actor = todos.find((v) => v.actor);
  if (info.enLienzo && actor?.actor !== 'cruza') return; // (435) se mueven en el motor; del que cruza, aquí solo se mide su tramo
  if (actor) {
    const vars = {};
    if (actor.actor === 'cruza') {
      // (116) De lado a lado de la calle: hasta la otra punta, sin pasar por encima de nadie (si no hay sitio, se queda).
      const calle = [...(info.lug.calle ?? [])].sort((a, b) => a[0] - b[0]), lejos = calle.length ? (Math.abs(calle[0][0] - actor.x) > Math.abs(calle.at(-1)[0] - actor.x) ? calle[0] : calle.at(-1)) : null;
      // Pasa por delante de quien está más atrás (en su corredor, en el atrio: la capa va encima y él está delante), nunca por encima de
      // quien está a su altura o más adelante, ni de lo ocupado (el perro, las gallinas, la cruz, el árbol).
      const otros = [...(info.lug.ocupado ?? []), ...todos.filter((v) => v !== actor && !detrasDe(v, actor)).map(cajaVecino)];
      const ida = lejos ? tramoLibre(actor, lejos[0], otros) : 0;
      vars['--ida'] = `${f1(ida)}px`;
      // Mira hacia donde va (el `scaleX(-1)` de la vuelta lo da la animación); sin tramo libre, quieto y sin animación.
      if (ida) actor.anda = { f: Math.sign(ida), ida }; else actor.anda = { quieto: true };
    }
    if (info.enLienzo) return;
    const nombre = actor.anda?.quieto ? 'quieto' : actor.actor;
    capaDeVecinos(host, `v-capa-vecino v-actor-${nombre}`, [{ ...actor, ...(actor.anda?.f ? { f: actor.anda.f } : {}), t: actor.capaT ?? actor.t }], info.sol, { arriba: actor.actor === 'pelota' ? 3 * actor.k : 0, giro: actor.giro ?? null, vars });
  }
  const ronda = todos.find((v) => v.ronda);
  if (ronda) capaDeVecinos(host, `v-capa-vecino v-ronda v-ronda-${ronda.ronda}`, [ronda], info.sol);
  const luces = todos.filter((v) => v.t === 'oseznoLuz').map((v) => ({ ...v, t: 'estrellita' }));
  if (luces.length) capaDeVecinos(host, 'v-capa-amb v-amb-estrellitas', luces, info.sol);
}
/**
 * (Campamento 49, idea 204) Al cambiar de turno, el vecino que se queda en la calle camina a su sitio nuevo: el grupo se dibuja sin él y
 * él va en su capa (`v-capa-camina`), paso a paso, de donde estaba a donde va (arte-vecinos.js: `recorrido`, que comprueba cada paso).
 * Mientras camina es el actor principal (`data-camina` en la escena: lo demás del pueblo espera); al llegar, se dibuja con los demás.
 * Solo con «todos» y con la página a la vista; si no, o si no hay un trecho libre, aparece directo, como siempre. En el teléfono, solo
 * si lo que se mueve es del pueblo (espera) o nada: nunca dos principales a la vez.
 */
let caminando = null;
// (49) Lo que espera en pausa mientras uno camina (las capas del pueblo); con otro principal fuera del pueblo (el torogoz, los pericos,
// las luciérnagas, las bandadas), en el teléfono nadie camina: serían dos a la vez. En pantallas anchas caben dos.
const ESPERAN = new Set(['cruza', 'barre', 'gallinas', 'campana', 'palmea', 'hamaca', 'perro', 'pelota', 'brinda', 'chispea', 'teleferico']);
const puedeCaminar = () => { const mv = document.documentElement.dataset.mueve ?? ''; return !mv || ESPERAN.has(mv) || Boolean(window.matchMedia?.('(min-width: 1100px)').matches); };
function pararCamino() {
  if (!caminando) return;
  const { host, capa, fin } = caminando;
  caminando = null;
  capa.remove(); delete host.dataset.camina; clearTimeout(fin);
}
function caminar(h, v, t, antes) {
  pararCamino();
  const todos = reparto(v.lug, t, opcionesReparto(v, t)), g = h.querySelector('.v-vecinos');
  const rec = v.conCapa && !v.enLienzo && conAmbiente() && !sinMovimiento() && document.visibilityState === 'visible' && h === estado?.host && !estado.pelicula && puedeCaminar() ? recorrido(antes, todos, v.lug) : null;
  g.innerHTML = htmlVecinos(v, t, { todos, sin: rec?.v ?? null });
  v.turno = t;
  capaVecino(h, v, t);
  if (!rec) return;
  const [x0, y0] = rec.pasos[0], n = rec.pasos.length - 1, d = rec.v;
  const capa = capaDeVecinos(h, 'efecto-ambiente v-capa-camina', [{ ...rec.anda, f: rec.f }], v.sol, { vars: { '--dx': `${f1(x0 - d.x)}px`, '--dy': `${f1(y0 - d.y)}px`, '--pasos': String(n), '--largo': (n * 0.25).toFixed(2) } });
  if (!capa) { g.innerHTML = htmlVecinos(v, t, { todos }); return; }
  h.dataset.camina = '1';
  const llega = () => { if (caminando?.capa !== capa) return; pararCamino(); if (g.isConnected && v.turno === t) g.innerHTML = htmlVecinos(v, t, { todos }); };
  capa.addEventListener('animationend', (evento) => { if (evento.target === capa) llega(); });
  caminando = { host: h, capa, fin: setTimeout(llega, 1000 * (n * 0.4 + 4)) }; // por si la animación no corre (pestaña oculta)
}
// El arco va detrás de los volcanes y el frente, delante. Solo cambia
// esta parte de la capa lejana. El resto sigue en su sitio y en movimiento.
function arcoDeLaSierra(W, H, yH, fase) {
  if (fase !== 'arco' && fase !== 'doble') return '';
  const r = Math.min(W * .299, H * .225);
  return arcoiris(W < 1100 ? r * .88 : W - r * .94, H * yH + r * .31, r, fase === 'doble');
}
function cambiarLluvia() {
  const fase = document.documentElement.dataset.faseLluvia;
  for (const nube of document.querySelectorAll('.par-lejos > .clima-lluvia')) {
    const capa = nube.parentElement;
    const W = Number(nube.dataset.w), H = Number(nube.dataset.h), yH = Number(nube.dataset.horizonte);
    nube.innerHTML = nubeDeLluvia(W, H, fase);
    capa.querySelector(':scope > .arco-luz')?.remove();
    const arco = arcoDeLaSierra(W, H, yH, fase);
    if (arco) capa.insertAdjacentHTML('afterbegin', arco);
  }
}

/** (Campamento 39, idea 125) A las 23:40 y a las 0:40 (`libro:cohetes`, cielo.js) se ponen o se quitan los cohetes de cada escena viva. */
let oyeEscena = false;
function vigilarNoches() {
  if (oyeEscena) return;
  oyeEscena = true;
  window.addEventListener('libro:lluvia', cambiarLluvia);
  window.addEventListener('libro:carpa', () => {
    const noche = document.documentElement.dataset.nocheTu;
    for (const g of document.querySelectorAll('g.tu-carpa')) {
      g.innerHTML = planosCarpa(Number(g.dataset.escala), Number(g.dataset.banderines ?? 0), noche);
    }
  });
  window.addEventListener('libro:cohetes', () => {
    const C = window.libroCielo, puestos = Boolean(C?.cohetesPuestos?.(C.dia(), C.hora()));
    for (const g of document.querySelectorAll('g.cohetes')) if (puestos !== Boolean(g.firstElementChild)) rehacerCohetes(g, puestos);
  });
}
// Un solo taller por escena. Con movimiento reducido se monta una
// postura de la lámina de fachadas, sin descargar el motor de la calle.
let escenarioCalle,turnoCalle=0,pararCalle;
// El encargo solo conoce la geometría de la primera etapa ya ganada.
// No recibe las compras ni la altura del libro. El modo visita no usa la ruta.
function primeraRuta({campos,camino,sats,enAltura,esc,ec,W,H}) {
  const primero=campos[0];
  if(!primero||primero.cima||sats<primero.m)return null;
  const final=enAltura(altitud(primero.m,esc));
  const casa={x:primero.p.x+DH*primero.lado*ec,y:primero.p.y};
  return {casa,final,punto:l=>camino.getPointAtLength(l),W,H,k:Math.max(.7,ec*.76)};
}
// Al lado de la huella puede haber varias posiciones legibles. Preferir
// la que deja pasar a los caminantes sin mover el oso ni su marca.
function sitioRotuloEco(libres) {
  if(libres.length<2 || estado.pelicula)return libres[0];
  const ruta=primeraRuta(estado);
  if(!ruta)return libres[0];
  const {k,final,punto}=ruta;
  const paso=8,margen=paso/2+2;
  const pie=7*k+margen,gorra=33*k+margen,lado=23*k+margen;
  // Si la curva rodea al eco, conservar la alternativa que deja más
  // camino libre. El orden de la etiqueta desempata.
  let opciones=libres;
  for(let d=0;d<=final && opciones.length>1;d+=paso){
    const {x,y}=punto(d);
    const quedan=opciones.filter(b=>b.x>x+lado||b.x+b.w<x-lado||b.y>y+pie||b.y+b.h<y-gorra);
    if(!quedan.length)break;
    opciones=quedan;
  }
  return opciones[0];
}
function prepararCalle(host,sit,lug,W,H,vecinos,lago,ruta) {
  if(host.id!=='montana')return;
  let previa=pararCalle?.();
  pararCalle=null;
  const n=++turnoCalle;
  escenarioCalle=null;
  if(!lug.pino||!lug.kiosko)return;
  const calle={
    W,H,lago,ruta,motor:hayMotor,yg:sit.yg,fondo:sit.fondoCalle,viento:vientoEnPlaza,pasaTren:()=>pasoDelTren(host),presentes:()=>vecinos.lista,
    // (435) El motor avisa cuando ya pinta a los del turno, y cuando los deja.
    enLienzo:(si)=>{
      const g=host.querySelector('.v-vecinos');
      if(!g||!vecinos.lista||Boolean(vecinos.enLienzo)===si)return;
      if(caminando?.host===host)pararCamino();
      vecinos.enLienzo=si;
      g.innerHTML=htmlVecinos(vecinos,vecinos.turno,{todos:vecinos.lista});
      if(vecinos.conCapa)capaVecino(host,vecinos,vecinos.turno);
    },
   u:lug.kiosko[2],centro:(lug.pino.x0+lug.pino.x1)/2,
    iglesia:lug.atrio[3]?.[0],kiosko:lug.kiosko,puertas:(lug.umbrales??[]).map(c=>c.puerta[0]),
    umbrales:lug.umbrales??[],fuente:lug.fuente,escuela:lug.escuela?.lado,portal:lug.nacimiento,
    limites:lug.borde,pino:(lug.pino.x1-lug.pino.x0)/18.8,
  };
  let actual='';
  const abrir=async()=>{
    if(turnoCalle!==n||!host.isConnected||document.hidden)return;
    const modo=modoCalle(host);
    if(modo===actual)return;
    actual=modo;
    previa=pararCalle?.()??previa;
    pararCalle=null;
    if(modo==='fuera')return;
    try {
      const taller=tallerCalle(modo);
      const modulo=taller.modulo??await taller.pendiente;
      if(turnoCalle===n&&actual===modo&&host.isConnected&&!pararCalle){
        pararCalle=modulo.montarCalle(host,calle,previa);
      }
    } catch {
      // Los vecinos del turno siguen en el SVG sin conexión.
      if(actual===modo)actual='';
    }
  };
  escenarioCalle=abrir;
  abrir();
}
if(typeof document!=='undefined'&&typeof MutationObserver!=='undefined'){
  const arrancar=()=>escenarioCalle?.();
  new MutationObserver(arrancar).observe(document.documentElement,{attributeFilter:['data-efectos','data-reposo','data-turno']});
  document.addEventListener('visibilitychange',arrancar);
  quietudCalle?.addEventListener('change',arrancar);
}

const vecinosVivos = new Map(); // escena → { lug, sol, cometas, turno, conCapa }
let oyeTurno = false;
function vigilarTurno(host, info) {
  vecinosVivos.set(host, info);
  if (oyeTurno) return;
  oyeTurno = true;
  window.addEventListener('libro:turno', () => {
    const t = turnoDelPueblo(), C = window.libroCielo, d = C?.dia?.() ?? '', an = C?.animalDelPueblo && d ? C.animalDelPueblo(d, C.hora()) : '';
    const me = C?.claveMemoria && d ? C.claveMemoria(d, C.hora()) : ''; // (54) la memoria del día
    for (const [h, v] of vecinosVivos) {
      const g = h.isConnected && h.querySelector('.v-vecinos');
      if (!g) { vecinosVivos.delete(h); continue; }
      if (fiestaViva && h === estado?.host) continue; // (59) con la fiesta en marcha, el turno espera: al acabar se pone el de ese momento
      if (v.turno !== t) {
        if (v.conCapa) caminar(h, v, t, v.lista); else { g.innerHTML = htmlVecinos(v, t); v.turno = t; } // (49, 204) uno camina a su sitio nuevo
      } else if ((v.animal ?? '') !== an || (v.memoria ?? '') !== me) {
        // (Campamento 46, encargo del dueño) Solo cambió el animal de la hora: se rehacen los vecinos con él (o sin él), sin que nadie
        // camine; la capa del actor se vuelve a poner con el reparto nuevo (como al acabar la fiesta). Si el animal no cabe (el garrobo
        // de 11:00 a 11:30 en la plaza de la mañana), lo dibujado no cambia: no se repinta. (Campamento 54) Lo mismo cuando cambia la
        // memoria del día (los charcos que se secan a las 19:30 y a las 21:00, los papelitos barridos a las 9:00).
        const firma = (l) => (l ?? []).map((x) => `${x.t}@${x.x.toFixed(1)},${x.y.toFixed(1)}`).join(' ');
        const antes = firma(v.lista), todos = reparto(v.lug, t, opcionesReparto(v, t));
        if (firma(todos) === antes) continue;
        if (caminando?.host === h) pararCamino();
        g.innerHTML = htmlVecinos(v, t, { todos });
        if (v.conCapa) capaVecino(h, v, t);
      } else continue;
      // (Campamento 40, idea 148) La descripción de la montaña cuenta el turno de ahora (y, desde el 45, el animal): se rehace con él.
      if (estado?.host === h && estado.valle) { estado.valle.turno = t; describir(estado.sats, estado.etapaDesc); }
    }
  });
}

// ------------------------------------------------------------------ (Campamento 59) la fiesta del hito, en la escena viva
// El guion vive en lib.js (`guionFiesta`), el arte en arte-fiesta.js y el que lo dirige en fiesta.js; aquí, lo que solo la escena sabe:
// dónde están la plaza, la campana, la cumbre y «Tú», y cómo cambiar a los vecinos de la plaza (otro reparto de los mismos trazos).
let fiestaViva = false;
/** (59) Con la fiesta en marcha, el cambio de turno no rehace a los vecinos (al acabar, `vecinosFiesta(null)` pone los de ese momento). */
export const marcarFiesta = (on) => { fiestaViva = Boolean(on); };
/** (59) El farol del hito colgado entre los dos faroles de la plaza (sin plaza, nada). */
function farolDelPueblo(lug) {
  const [a, b] = lug.poste ?? [];
  return a && b ? dibujoFarolHito(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]) - 5.2 * a[2], a[2]) : ''; // el cordel, bajo las lámparas (a 10.4 unidades del suelo; el poste de las piscuchas, a 5.1)
}
/**
 * (59) Los sitios de la fiesta en la escena viva de la página (no en la película): la plaza (su centro, la escala y la altura de sus
 * faroles), la campana de la torre, la cumbre, «Tú» y el ancho y alto de la escena. null si no hay escena o pueblo.
 */
export function sitiosFiesta() {
  if (!estado || estado.pelicula || !estado.host.isConnected) return null;
  const v = vecinosVivos.get(estado.host), pl = v?.lug?.plaza ?? [];
  if (!pl.length) return null;
  const k = pl[0][2], cx = pl.reduce((a, q) => a + q[0], 0) / pl.length, cy = pl.reduce((a, q) => a + q[1], 0) / pl.length;
  const cam = estado.host.querySelector('.v-ig-campana'); // (49, 25) la campana vive en su capa pequeña
  let campana = null;
  try { const b = cam?.getAttribute('d') ? cam.getBBox() : null; if (b?.width) campana = { x: b.x + b.width / 2, y: b.y + b.height / 2 }; } catch { /* sin caja */ }
  const yo = estado.host.querySelector('#m-yo')?.getBBox?.();
  const yoM = estado.host.querySelector('#m-yo')?.getCTM?.(), base = estado.host.querySelector(':scope > svg.frente')?.getCTM?.();
  let tu = { x: estado.c.sx, y: estado.c.sy + 40 };
  if (yo && yoM && base) { const t = base.inverse().multiply(yoM); tu = { x: t.a * (yo.x + yo.width / 2) + t.e, y: t.d * (yo.y + yo.height / 2) + t.f }; }
  const poste = v.lug.poste ?? [];
  return { host: estado.host, W: estado.W, H: estado.H, k, plaza: { x: cx, y: cy, alto: poste.length ? Math.min(...poste.map((q) => q[1])) : cy - 6 * k }, campana, cumbre: { x: estado.c.sx, y: estado.c.sy }, tu, techo: estado.techo };
}
/** (59) Los vecinos de la plaza en un cuadro de la fiesta (lib.js: `guionFiesta`); con `null`, los del turno de ahora (y su capa). */
export function vecinosFiesta(cuadro) {
  if (!estado) return;
  const h = estado.host, v = vecinosVivos.get(h), g = h.isConnected && h.querySelector('.v-vecinos');
  if (!v || !g) return;
  pararCamino(); // (49) la fiesta corta al que caminaba: queda en su sitio
  if (cuadro) v.enLienzo = false; // (435) y los osos vuelven a este dibujo mientras dura
  if (!cuadro) {
    const t = turnoDelPueblo();
    g.innerHTML = htmlVecinos(v, t); v.turno = t; if (v.conCapa) capaVecino(h, v, t);
    if (estado.valle) { estado.valle.turno = t; describir(estado.sats, estado.etapaDesc); }
    return;
  }
  const poste = [...(v.lug.poste ?? [])];
  g.innerHTML = svgVecinos(repartoFiesta(v.lug, cuadro), { sol: v.sol }) + (poste.length ? hilosPiscuchas(v.cometas, v.cometas.map(() => poste[0])) : '');
}
/** (59) Deja encendido el farol del hito en la escena de ahora (si no lo está ya). */
export function ponerFarolHito() {
  const pie = estado?.host.querySelector('#m-v-pie'), v = estado && vecinosVivos.get(estado.host);
  if (!pie || !v || pie.querySelector('.v-farol-hito')) return;
  const html = farolDelPueblo(v.lug);
  if (html) pie.querySelector('.v-pueblo')?.insertAdjacentHTML('afterend', html);
}
/**
 * (Campamento 25; 47, idea 187) El saltito de los de la cumbre, con uno de tres festejos según el día (el de la escena, no el del reloj):
 * solo el saltito, el saltito con los brazos arriba (si caben; si no, mirando arriba) o el saltito mirando al cielo. Dura lo mismo.
 */
let festejoFin = 0;
function festejoCumbre(os, recibir = false) {
  if (!os) return;
  terminarSaludo(os);
  const dia = window.libroCielo?.dia?.() ?? '', n = Math.round(Date.parse(`${dia}T12:00:00Z`) / 864e5) % 3;
  const extra = n === 1 && !os.hasAttribute('data-sin-estirar') ? 'festeja-brazos' : n >= 1 ? 'festeja-arriba' : '';
  clearTimeout(festejoFin);
  if (['salta', 'festeja-brazos', 'festeja-arriba'].some((c) => os.classList.contains(c))) { os.classList.remove('salta', 'festeja-brazos', 'festeja-arriba'); os.getBoundingClientRect(); } // otro saltito seguido: que empiece de nuevo
  os.classList.add('salta', ...(extra ? [extra] : []));
  festejoFin = setTimeout(() => {
    os.classList.remove('salta', 'festeja-brazos', 'festeja-arriba');
    if (recibir) saludarGuia(os);
  }, 2000);
}
/** (59) El clímax en la cumbre: los osos de arriba dan su saltito y, si toca, «Tú» levanta los brazos (los mismos gestos del 25 y el 31). */
export function gestoCumbre(conTu) {
  const host = estado?.host;
  if (!host) return;
  festejoCumbre(host.querySelector('#m-osos.osos'));
  if (conTu) { const yo = host.querySelector('#m-yo'); yo?.classList.add('festeja'); setTimeout(() => yo?.classList.remove('festeja'), 2600); }
}

/** Quita de `raiz` (la plantilla de la escena o la escena ya puesta) lo de otra temporada (ver `fueraDeTemporada`). */
function podar(raiz) {
  for (const sel of fueraDeTemporada(globalThis.window?.libroCielo?.dia?.() ?? '')) for (const e of raiz.querySelectorAll(sel)) e.remove();
}

function enCapas(fragmento, W, H) {
  const svg = fragmento.querySelector('svg');
  const capas = [...svg.querySelectorAll('.par')].map((g) => {
    const capa = svg.ownerDocument.createElementNS(NS, 'svg');
    for (const [k, v] of [['viewBox', `0 0 ${W} ${H}`], ['width', W], ['height', H], ['aria-hidden', 'true'], ['focusable', 'false'], ['class', `capa ${g.getAttribute('class')}`]]) capa.setAttribute(k, v);
    capa.append(...g.childNodes); // (30, idea 20) sin el grupo de antes, que ya no llevaba nada: un nodo menos por capa
    g.remove();
    return capa;
  });
  const alba = svg.querySelector('#m-alba');
  if (alba && capas[0]) capas[0].append(alba);
  // El frente (`<svg class="frente">`, encima del principal): de `#m-luzhecha` al final del dibujo va lo que cambia con el avance —la luz y
  // el trazo del camino recorrido, las luminarias de Navidad, las marcas de etapa, los campamentos con sus faroles, «Tú» y su rótulo, la
  // celebración (`#m-fx`), el suelo del pie y lo que va delante—. Al subir (una compra nueva) o en la película del ascenso eso cambia en
  // cada fotograma: separado, Safari repinta solo el frente (pocas piezas) y no la montaña, el valle y el pueblo, que no se mueven.
  // El orden de pintado es el mismo de siempre: el frente va justo después del principal y por encima.
  const desde = svg.querySelector('#m-luzhecha');
  if (desde) {
    const frente = svg.ownerDocument.createElementNS(NS, 'svg');
    for (const [k, v] of [['viewBox', `0 0 ${W} ${H}`], ['width', W], ['height', H], ['aria-hidden', 'true'], ['focusable', 'false'], ['class', 'frente']]) frente.setAttribute(k, v);
    const mover = [];
    for (let n = desde; n; n = n.nextSibling) mover.push(n);
    frente.append(...mover);
    svg.after(frente);
    // (437) En pantalla grande, las matas y las rocas del borde van en su franja: el puntero las mueve al revés que el fondo.
    const orilla = W >= 1100 && frente.querySelector('.v-lindero');
    if (orilla) {
      const franja = svg.ownerDocument.createElementNS(NS, 'svg'), y = Math.round(H * 0.8);
      for (const [k, v] of [['viewBox', `0 ${y} ${W} ${H - y}`], ['width', W], ['height', H - y], ['aria-hidden', 'true'], ['focusable', 'false'], ['class', 'par par-frente']]) franja.setAttribute(k, v);
      franja.append(orilla);
      frente.after(franja);
    }
  }
  fragmento.append(...capas);
}

// Los degradados con coordenadas relativas sirven a los dos encuadres.
// Una sola paleta por documento. Se conserva al girar, cambiar de estación
// y pasar de la portada a la película. La geometría variable sigue en la escena.
const grad = (id, attrs, paradas) => `<linearGradient id="${id}" ${attrs}>${paradas.map(([o, k]) => `<stop offset="${o}" class="${k}"/>`).join('')}</linearGradient>`;
// Las paradas y sus clases nunca cambian. Al girar el teléfono solo
// se mueven los extremos de cada vector. La película y el libro usan
// la misma paleta y nunca se muestran simultáneamente.
function orientarTinta(id, x1, y1, x2, y2) {
  const tinta = document.getElementById(id);
  for (const [eje, n] of Object.entries({x1, y1, x2, y2})) {
    const valor = f1(n);
    if (tinta.getAttribute(eje) !== valor) tinta.setAttribute(eje, valor);
  }
}
function prepararTintas() {
  if (document.getElementById('m-tintas')) return;
  const svg = document.createElementNS(NS, 'svg');
  svg.id = 'm-tintas';
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  const fijas = `<radialGradient id="m-luz"><stop offset="0" class="luz-0"/><stop offset="1" class="luz-1"/></radialGradient><radialGradient id="m-lu"><stop offset="0" class="lu-g0"/><stop offset="0.193" class="lu-g0"/><stop offset="0.193" class="lu-g1"/><stop offset="1" class="lu-g2"/></radialGradient><radialGradient id="m-farol"><stop offset="0" class="fa-0"/><stop offset="0.42" class="fa-1"/><stop offset="1" class="fa-2"/></radialGradient><linearGradient id="m-bano" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ba-0"/><stop offset="1" class="ba-1"/></linearGradient><linearGradient id="m-aurora" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="au-0"/><stop offset="0.55" class="au-1"/><stop offset="1" class="au-2"/></linearGradient><filter id="m-bruma" x="-2%" y="-5%" width="104%" height="110%"><feGaussianBlur stdDeviation="1.6"/></filter>`
    + '<radialGradient id="m-humo"><stop offset="0" stop-color="#fff3dd"/><stop offset=".56" stop-color="#faebde" stop-opacity=".77"/><stop offset="1" stop-color="#eadeda" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="m-sol"><stop offset="0" class="so-0"/><stop offset="0.72" class="so-1"/><stop offset="1" class="so-2"/></radialGradient>'
    + `<radialGradient id="m-halo"><stop offset="0" class="h-0"/><stop offset="0.3" class="h-1"/><stop offset="0.55" class="h-2"/><stop offset="1" class="h-3"/></radialGradient>`
    + grad('m-lejos', 'gradientUnits="userSpaceOnUse"', [[0, 'lj-0'], [1, 'lj-1']])
    + grad('m-medio', 'gradientUnits="userSpaceOnUse"', [[0, 'md-0'], [1, 'md-1']])
    + grad('m-ladera', 'gradientUnits="userSpaceOnUse"', [[0, 'ld-0'], [0.55, 'ld-1'], [1, 'ld-2']])
    // (Campamento 22B) La cara iluminada: el mismo degradado de siempre, con el vector alargado hasta el pie (las paradas de antes
    // quedan en el mismo sitio: 0.45 × 0.55 y 1 × 0.55) y una parada más, la falda baja, que toma el verde o el dorado de la época.
    + grad('m-cara', 'gradientUnits="userSpaceOnUse"', [[0, 'cr-0'], [0.2475, 'cr-1'], [0.55, 'cr-2'], [1, 'cr-3']])
    + grad('m-nube', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'nb-0'], [1, 'nb-1']])
    + grad('m-brisa', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'nl-0'], [.29, 'nb-1'], [.67, 'nb-0'], [1, 'nl-0']])
    + grad('m-niebla', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'nl-0'], [0.5, 'nl-1'], [1, 'nl-0']])
    + grad('m-conifera', 'x1="0" y1="0.42" x2="1" y2="0.55"', [[0, 'pf-0'], [.5, 'pf-1'], [.52, 'pf-2'], [1, 'pf-3']])
    + grad('m-lago', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'lg-0'], [1, 'lg-1']])
    + grad('m-suelo', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'sl-0'], [1, 'sl-1']])
    + grad('m-humo', 'x1="0" y1="1" x2="0" y2="0"', [[0, 'hm-0'], [1, 'hm-1']])
    + grad('m-ceniza', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'ce-0'], [0.75, 'ce-1']])
    + grad('m-via', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'vl-0'], [0.5, 'vl-1'], [1, 'vl-0']])
    + grad('m-aire', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'ai-0'], [0.62, 'ai-1'], [1, 'ai-0']])
    + grad('m-v-loma', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'vlo-0'], [0.55, 'vlo-1'], [1, 'vlo-2']])
    // (Campamentos 53A y 53B) La neblina: un óvalo que llena la caja de cada pieza, espeso en el centro y nada en el borde. Un solo
    // degradado para los bancos (rectángulos de los que se ve la mitad de arriba) y los jirones (óvalos enteros): `.v-mar`.
    + '<radialGradient id="m-v-mar"><stop offset="0" class="vm-0"/><stop offset="0.8" class="vm-1"/><stop offset="1" class="vm-2"/></radialGradient>'
    + '<radialGradient id="m-v-rayo" cx="0.48" cy="0.55" r="0.62"><stop offset="0" class="ry-0"/><stop offset="0.45" class="ry-1"/><stop offset="1" class="ry-2"/></radialGradient>';
  svg.innerHTML = `<defs>${fijas}${coronaComun()}</defs>`;
  document.body.append(svg);
}

/**
 * Dibuja la escena en `host` con la escala de `sats` y deja a "Tú" en `inicio` (para animar luego con subir).
 */
let generacionMontana = 0;
// Al entrar, ceder entre planos deja atender el teclado y la navegación.
// Ningún SVG parcial llega a la pantalla. Un giro, otra escena o una
// compra toman prioridad y sustituyen el dibujo que seguía en preparación.
export async function abrirMontana(host, opciones) {
  const turno = ++generacionMontana;
  const planos = componerMontana(host, opciones);
  while (!planos.next().done) {
    if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
    else await new Promise(continuar => setTimeout(continuar,0));
    if (turno !== generacionMontana || !host.isConnected) return false;
  }
  return true;
}

// Los cambios interactivos y la película necesitan la geometría en el mismo cuadro.
export function dibujarMontana(host, opciones) {
  generacionMontana++;
  const planos = componerMontana(host, opciones);
  while (!planos.next().done) { /* completar en este turno */ }
}

function* componerMontana(host, { sats, meta, letrero = null, etapa = meta, inicio = sats, techo = 0, fechas = {}, compras = 0, plantas = [], plantar = false, tocable = false, aurora = false, eco = null, aniv = false, lluvia = 0, memoria = 0, ventas = 0, mensajes = [], puedeEscribir = false, firmas = [], cumples = [], pie = 104, libro = false, personas = 0, iniciales = '', primera = null, meses = 0, anios = 0, pelicula = false, rotulo = null, farolHito = false, tazas = false, lleva = {}, ambiente = false }) {
  const W = Math.round(host.clientWidth), H = Math.round(host.clientHeight);
  if (!W || !H) return;
  const estilos = getComputedStyle(host);
  const escalaPueblo = Number.parseFloat(estilos.getPropertyValue('--pueblo-k')) || 1;
  const escalaTexto = Number.parseFloat(estilos.getPropertyValue('--rotulo-k')) || 1;
  const columnaTV = host.id === 'montana' && document.documentElement.hasAttribute('data-tv')
    ? W * .06 + 20 : 0;
  const textosCielo = cajasDeTexto(host); // (46) antes de escribir nada en la página
  const forma = formaValle(W, H);
  const patio = (tocable || ambiente) && !pelicula && host.id === 'montana';
  const c = composicion(W, H, techo, pie, forma, patio);
  const esc = escalaMontana(sats, c.campos);
  const rnd = azar(42);
  // Degradados de la escena (dirección «Hora dorada»): el cielo es continuo (sin franjas), la luz del astro se difumina y cada
  // sierra se funde hacia el color del horizonte según lo lejos que está (perspectiva atmosférica). Los colores salen de las
  // variables de cielo.js, así que siguen a la hora sin volver a dibujar.
  const yH = c.sy / H + 0.2; // altura aproximada del horizonte (la sierra lejana)
  const lado = c.sol[0] >= c.sx ? 1 : -1; // de qué lado está el astro: esa cara de la montaña recibe la luz
  const derX0 = c.sx + (c.sx - (c.base[0] - W * 0.2)) * 0.95;
  const jirones = forma === 'esc'; // (53B) los jirones de la neblina y la bruma del pueblo (arte-pueblo.js: misma condición): solo en escritorio
  // En formato ancho el horizonte puede quedar por encima del 31 %.
  // Repartir las paradas evita que dos colores coincidan en una línea dura.
  const horizonte = Math.min(0.9, yH * 1.18);
  // Los clipPath, mask y degradados específicos de cada figura son elementos
  // SVG sin dibujo propio. Se declaran junto a la figura y solo la paleta
  // común necesita un contenedor de definiciones.
  const defs = grad('m-cielo', 'x1="0" y1="0" x2="0" y2="1"', [[0, 'g-c0'], [horizonte * 0.27, 'g-c1'], [horizonte * 0.56, 'g-c2'], [horizonte * 0.82, 'g-c3'], [horizonte, 'g-c4']])
    + `<radialGradient id="m-resplandor" gradientUnits="userSpaceOnUse" cx="${f1(c.sol[0])}" cy="${f1(yH * H)}" r="${f1(Math.max(W, H) * 0.75)}" gradientTransform="translate(${f1(c.sol[0])} ${f1(yH * H)}) scale(1 0.55) translate(${f1(-c.sol[0])} ${f1(-yH * H)})"><stop offset="0" class="r-0"/><stop offset="0.45" class="r-1"/><stop offset="1" class="r-2"/></radialGradient>`
    // Los jirones (solo en escritorio: arte-valle.js y arte-pueblo.js) se deshacen desde el centro, sin meseta: más blandos que un banco.
    + (jirones ? '<radialGradient id="m-v-jiron"><stop offset="0" class="vj-0"/><stop offset="1" class="vm-2"/></radialGradient>' : '');
  prepararTintas();
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="m-desc"><desc id="m-desc"></desc><defs>${defs}</defs><g aria-hidden="true">`;
  host.style.setProperty('--escena-w', `${W}px`); // las nubes, la niebla y las aves cruzan en CSS: necesitan saber cuánto mide la escena
  // Capa del cielo (parallax): cielo, estrellas, fugaz, sol, luna, nubes y aves.
  s += '<g class="par par-cielo">';
  // Un solo rectángulo con el degradado de las cinco capas (antes eran cinco franjas de bordes duros) y el resplandor del horizonte bajo el astro.
  s += `<rect class="cielo-0" x="0" y="0" width="${W}" height="${H}" fill="url(#m-cielo)"/><rect class="resplandor" x="0" y="0" width="${W}" height="${H}" fill="url(#m-resplandor)"/>`;
  // (Campamento 39, idea 126) Las 46 estrellas, en cinco trazos: uno por ritmo (las de un mismo ritmo ya titilaban a la vez); el mismo
  // `rnd()` en el mismo orden, y cada estrella, un círculo dentro de su trazo. 41 nodos y 32 animaciones menos, y se ve igual.
  // (Campamento 46, idea 180) Las primeras de ellas pueden ir donde está la figura del cielo de aquí esa temporada (Orión y las
  // Cabritas, el Alacrán): se gastan los mismos `rnd()` y se colocan después, cuando ya se sabe dónde está la montaña (`<!--estrellas-->`).
  const estrellas = [];
  for (let i = 0; i < 46; i++) { const x = rnd() * W, y = rnd() * H * 0.5, r = 0.5 + rnd() * 1.1; estrellas.push([x, y, r]); }
  s += '<!--estrellas-->';
  // Estrella fugaz (muy esporádica, solo de noche y con todos los efectos): una raya corta que cruza el cielo alto.
  s += `<line class="fugaz" x1="${f1(W * 0.16)}" y1="${f1(H * 0.1)}" x2="${f1(W * 0.16 + 46)}" y2="${f1(H * 0.1 + 20)}"/>`;
  // Lluvia de estrellas real (idea 43): esa noche cruzan más (dos de más a los lados del máximo, cuatro la noche del máximo).
  for (let k = 0; k < Math.round(lluvia * 4); k++) { const x0 = W * (0.3 + 0.17 * k), y0 = H * (0.07 + 0.045 * ((k * 3) % 4)); s += `<line class="fugaz f${k + 2}" x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x0 + 46)}" y2="${f1(y0 + 20)}"/>`; }
  s += luzDelCielo(W, H, c, techo);
  // Sol (amanecer, día y atardecer) y luna con su fase real (noche): el CSS muestra uno u otro según `html[data-cielo]`.
  // El halo es un degradado radial (luz que se difumina), no un disco.
  const halo = `<circle class="halo" cx="${f1(c.sol[0])}" cy="${f1(c.sol[1])}" r="${f1(c.rs * 3.4)}" fill="url(#m-halo)"/>`;
  s += `<g class="sol">${halo}<circle class="astro sol-disco" cx="${f1(c.sol[0])}" cy="${f1(c.sol[1])}" r="${f1(c.rs * 0.9)}" fill="url(#m-sol)"/>`
    + `<path class="m-franja-sol" transform="translate(${f1(c.sol[0])} ${f1(c.sol[1])}) scale(${(c.rs * .009).toFixed(4)})" d="M-92-36Q-48-50 26-39T96-23Q68-23 20-30T-92-36M-99-5Q-55 7-6-1T98-7Q26-4 1 4T-99-5M-94 28Q-49 18-6 25T94 30Q55 42-7 32T-94 28M-75 60Q-51 47-2 55T75 58Q43 67 1 63T-75 60Z"/></g>`; // el sol, algo menor que la luna: con su halo se lee como luz, no como un disco
  const Cc = window.libroCielo, hoyC = Cc?.dia?.() ?? '', horaC = Cc?.hora?.() ?? 12;
  s += `<g class="luna">${halo}${luna(c.sol[0], c.sol[1], c.rs, Cc?.faseLunar() ?? 0.5, { conejo: Boolean(hoyC && Cc.conejo?.(hoyC, horaC)) })}${monedaB(c.sol[0], c.sol[1], c.rs)}</g>`;
  // El torogoz cruza al amanecer por el cielo libre entre el saldo y la cumbre.
  s += (aurora ? auroraBoreal(W, H, techo) : '') + nubes(H, yH) + torogoz(Math.min(Math.max(techo + 44, H * 0.2), c.sy - 20), W >= 1100 ? 1.45 : W >= 700 ? 1.3 : 1.2) + '<!--v-cielo--></g>';
  // Velo cálido del cielo para las celebraciones: va antes de las montañas, así solo tiñe el cielo.
  s += `<rect class="alba" id="m-alba" x="0" y="0" width="${W}" height="${H}"/>`;
  const sierra = (base, amp, paso, clase) => {
    let d = `M0 ${H}`;
    const cresta = [];
    for (let x = 0; x <= W + paso; x += paso) { const y = base * H - (Math.sin(x / (W / 3.3) + base * 9) * 0.5 + rnd() * 0.6) * amp * H; cresta.push([x, y]); d += `L${f1(x)} ${f1(y)}`; }
    s += `<path class="${clase}" d="${d}L${W} ${H}Z" fill="url(#m-${clase})"/>`;
    return cresta;
  };
  s += '<g class="par par-lejos">';
  const faseLluvia = document.documentElement.dataset.faseLluvia;
  s += arcoDeLaSierra(W, H, yH, faseLluvia);
  // La sierra lejana es la cadena volcánica de Occidente (puntos fijos). Se consumen igual los números de `rnd()` que gastaba
  // la sierra genérica de antes: así la montaña principal, que viene después, conserva su forma.
  for (let x = 0, paso = Math.max(24, W / 18); x <= W + paso; x += paso) rnd();
  s += relampago(sitioRayo(W, H, (c.sy / H + 0.2) * H + H * 0.02, forma)); // (22B) la tormenta lejana: detrás de los volcanes
  s += volcanes(W, H, (c.sy / H + 0.2) * H + H * 0.02, lado);
  // Bancos de vapor a ambos lados de la cordillera, bajo las nubes viajeras.
  const banco = (x, y, k) => `<g class="vapor"><path d="${cumulo(x - 52 * k, y, k * 0.6)}${cumulo(x, y, k)}${cumulo(x + 58 * k, y, k * 0.77)}"/><path d="${cumulo(x + 22 * k, y + 4 * k, k * 0.75)}${cumulo(x - 26 * k, y + 4 * k, k * 0.52)}"/></g>`;
  s += portillos(W, H, H * yH, c.sx);
  s += banco(W * 0.94, H * yH + 47, Math.min(2.3, W / 670)) + banco(W * 0.08, H * yH + 22, Math.min(1.5, W / 600));
  s += clima(W, H, yH, faseLluvia); // la llovizna de la tarde (época lluviosa) y el aire dorado (seca): delante de los volcanes, detrás de la montaña
  s += '</g><g class="par par-medio">';
  const crestaMedia = sierra(c.sy / H + 0.32, 0.09, Math.max(30, W / 14), 'medio');
  s += pinares(W, H, yH * H);
  // (Campamento 22) Las luces del valle van en la sierra media (se mueven con ella); el cantón, en su loma, detrás de la falda de la
  // montaña. Se ponen al final (necesitan la silueta, que se calcula después para no cambiar el orden de `rnd()`).
  s += '<!--via--><!--v-luces--></g>' + niebla(W, H, c.sy / H + 0.3) + '<!--v-fondo-->';

  // Montaña: ladera izquierda larga (el sendero) y cara derecha. La cara que mira al astro recibe la luz (`#m-cara`) y
  // su arista lleva un filo de luz; la otra queda en una sombra suave que se funde con la niebla del valle (`#m-ladera`).
  const piso = H * 0.99;
  const izqX = c.base[0] - W * 0.2;
  const izq = [], der = [];
  for (let k = 0; k <= 10; k++) {
    const f = k / 10, ruido = k && k < 10;
    izq.push([izqX + (c.sx - izqX) * f + (ruido ? (rnd() - 0.5) * W * 0.025 : 0), piso - (piso - c.sy) * f ** 0.92 + (ruido ? (rnd() - 0.5) * H * 0.025 : 0)]);
  }
  const derX = c.sx + (c.sx - izqX) * 0.95;
  for (let k = 1; k <= 8; k++) {
    const f = k / 8, ruido = k < 8;
    der.push([c.sx + (derX - c.sx) * f + (ruido ? (rnd() - 0.5) * W * 0.025 : 0), c.sy + (piso * 0.97 - c.sy) * f ** 0.8 + (ruido ? (rnd() - 0.5) * H * 0.035 : 0)]);
  }
  // La cumbre no es una aguja: el sendero llega a un rellano (la meta) y, a su derecha, el cuerno nevado sube un poco más.
  // Así la bandera de la meta queda por debajo de la cima, dentro de la silueta, y no sobresale contra el cielo.
  // Los campamentos y el detalle de la cumbre crecen con la escena, y encogen si la montaña es baja (teléfono pequeño o acostado).
  // En vertical la parte habitable acaba antes del empedrado. Dar a
  // cada campamento el tamaño del sendero disponible entre ambos.
  const altoCamino = c.base[1] - c.sy;
  const maxEscala = W < 700 && H > W ? Math.min(1.1, altoCamino / 177) : 1.6;
  const ec = Math.max(0.74, Math.min(W >= 1100 ? 1.6 : W >= 700 ? 1.25 : 1.1, maxEscala, (piso - c.sy) / 240)), ecC = ec;
  // El cuerno es la cima: sube en dos tramos desde el rellano (el escalón de la meta, que es parte de la silueta), tiene su pico
  // y baja por la cara derecha en pendiente. Su filo oeste es casi a plomo (ahí la nieve no se sostiene y asoma la roca: ver
  // `cumbre`). Todo son puntos fijos que crecen con la escena (sin `rnd()`).
  const CUERNO = [[-15, 5], [-10.5, 2.6], [-7.5, 1.5], [-5, -9], [3, -18], [8, -24], [19, -30], [28, -39], [35, -20], [41, -4], [46, 7]];
  const enC = ([x, y]) => [c.sx + x * ecC, c.sy + y * ecC];
  const cuerno = CUERNO.map(enC);
  const N_CARA = 5; // desde este punto del cuerno hacia la derecha, la cara que mira al astro
  const picoC = cuerno[7];
  const cimaPts = [...izq.slice(0, 10), ...cuerno, ...der.filter((p) => p[0] > c.sx + 48 * ecC)];
  const contorno = cimaPts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('');
  const silueta = `${contorno}L${f1(derX + W)} ${H}L${f1(izqX - W)} ${H}Z`;
  // Dar paso a la navegación antes de buscar huecos en la silueta.
  yield;
  // (Campamento 46, ideas 180 y 182) Las estrellas, ya con la silueta: la figura del cielo de aquí y el lucero, en el cielo libre.
  s = s.replace('<!--estrellas-->', () => estrellasDelCielo(host, { W, H, c, ec, estrellas, pts: [...cimaPts, [derX + W, H], [izqX - W, H]], dia: hoyC, textos: textosCielo }));
  // La arista central baja quebrada (roca), no en línea recta: así la cara iluminada no parece una cascada.
  const alto = piso - c.sy;
  const quiebre = [[0.012, 0.07], [0.034, 0.13], [0.018, 0.2], [0.046, 0.29], [0.03, 0.38], [0.06, 0.52], [0.05, 0.7], [0.075, 1]]
    .map(([dx, dy]) => [c.sx + W * dx, c.sy + alto * dy]);
  const arista = quiebre.map((p) => `L${f1(p[0])} ${f1(p[1])}`);
  const cara = `M${f1(c.sx)} ${f1(c.sy)}${cuerno.slice(N_CARA).map((p) => `L${f1(p[0])} ${f1(p[1])}`).join('')}${der.filter((p) => p[0] > c.sx + 48 * ecC).map((p) => `L${f1(p[0])} ${f1(p[1])}`).join('')}L${f1(derX + W)} ${H}${[...arista].reverse().join('')}Z`;
  // Lo que queda a la izquierda de la arista central: ahí la nieve está en sombra.
  const izqArista = `M${f1(c.sx)} ${f1(-H)}L${f1(c.sx)} ${f1(c.sy)}${arista.join('')}L${f1(c.sx + W * 0.075)} ${H}L${f1(-W)} ${H}L${f1(-W)} ${f1(-H)}Z`;
  s += `<clipPath id="m-silueta"><path d="${silueta}"/></clipPath><clipPath id="m-izq"><path d="${izqArista}"/></clipPath><path class="monte" d="${silueta}" fill="url(#m-ladera)"/>`;
  s += `<path class="monte-sombra" d="${cara}" fill="url(#m-cara)"/>`;
  // Facetas de roca en lo alto de la cara iluminada: tres planos que reciben un poco más de luz (solo cerca de la cumbre).
  s += `<g class="facetas">${[[0, 1, 2], [1, 3, 4], [3, 5, 6]].map(([a, b, k], i) => {
    const q = quiebre[Math.min(k, quiebre.length - 1)], r1 = der[Math.min(a, der.length - 1)], r2 = der[Math.min(b, der.length - 1)];
    const mx = (r1[0] + q[0]) / 2, my = (r1[1] + q[1]) / 2;
    return `<path class="faceta f${i}" d="M${f1(r1[0])} ${f1(r1[1])}L${f1(r2[0])} ${f1(r2[1])}L${f1(mx + (r2[0] - mx) * 0.3)} ${f1(my + (r2[1] - my) * 0.6)}Z"/>`;
  }).join('')}</g>`;
  const roca = relieve({ sx: c.sx, sy: c.sy, alto, izq, der, quiebre, W, H });
  s += roca.svg;
  s += `<g clip-path="url(#m-silueta)">${sombraViajera(W, H, c.sy, alto)}`;
  const vaho = Math.min(1.55, W / 860);
  s += `<path class="collado-vapor" fill="url(#m-brisa)" d="${cumulo(c.sx * .68, c.sy + alto * .54, vaho)}${cumulo(c.sx * .68 - 66 * vaho, c.sy + alto * .54, vaho * .64)}${cumulo(c.sx + W * .17, c.sy + alto * .39, vaho * .85)}"/></g>`;
  s += `<path class="arista" d="M${f1(cuerno[6][0])} ${f1(cuerno[6][1])}${[...cuerno.slice(7), ...der.filter((p) => p[0] > c.sx + 48 * ecC).slice(0, 4)].map((p) => `L${f1(p[0])} ${f1(p[1])}`).join('')}"/>`;
  // (Campamento 22) Sobre la ladera, detrás de la nieve, del sendero y de los campamentos: la quebrada y el grabado de luna llena
  // (se ponen con los campamentos ya colocados, para esquivarlos).
  s += '<g id="m-v-ladera" clip-path="url(#m-silueta)"></g>';
  // Nieve: una franja irregular mucho más ancha que el pico, recortada por la silueta, para que
  // nunca sobresalga de las laderas.
  // Su profundidad sigue a tu altitud (`colocar` la actualiza), así que la cumbre se va cubriendo a medida que subes.
  const nieveMedidas = { sx: c.sx, sy: c.sy, ancho: Math.max(W * 0.12, 140), nv: H * 0.075 };
  const dNieve = trazoNieve(nieveMedidas, altitud(inicio, esc));
  // La nieve con luz y sombra: el lado de la arista que mira al astro brilla un poco más y el otro queda en sombra (nieve fría y
  // opaca). La cumbre (su cara en sombra, la roca del filo y el rellano) va en `cumbre`.
  s += `<clipPath id="m-der"><path d="${cara}"/></clipPath>`
    + `<path class="nieve" clip-path="url(#m-silueta)" d="${dNieve}"/><g clip-path="url(#m-silueta)"><path class="nieve-sombra" clip-path="url(#m-izq)" d="${dNieve}"/><path class="nieve-luz" clip-path="url(#m-der)" d="${dNieve}"/></g>`;


  const [bx, by] = c.base;
  // Sendero en zigzag: siempre sube, así que la altura recorrida es monótona.
  const pts = [[bx, by]];
  for (let i = 1; i <= c.vueltas; i++) {
    const f = i / c.vueltas;
    const y = by - (by - c.sy - 6) * f;
    const a = (1 - f) * W * c.ancho + 4;
    const x = i === c.vueltas ? c.sx : i % 2 ? c.sx - a * 0.2 + W * 0.03 : c.sx - a * 1.2;
    pts.push([x, y]);
  }
  // (Campamento 22C) El llano del valle, donde vive el pueblo, y en su borde (al pie de la montaña) el bosque de tus compras: el
  // pueblo y el lago van delante; el sendero, por encima de los pinos.
  yield;
  const geoLlano = { W, H, forma, by, bx };
  const borde = bordeLlano(geoLlano);
  s += llano(geoLlano);
  s += '<!--v-campos-->'; // los campos del llano y la milpa (se ponen con el pueblo, que dice hasta dónde llegan)
  s += lago(c, W, H, ventas, escalaValle(W, H, forma));
  s += huellaClima(geoLago(c, W, H));
  if (['12-31','01-01','12-24','12-25'].includes(hoyC.slice(5))) {
    const { cx, cy, rx, ry } = geoLago(c,W,H);
    s += `<g class="agua-cohetes" transform="translate(${f1(cx)} ${f1(cy)}) scale(${rx/65} ${ry/15})" stroke-width="1.7" stroke-linecap="round">
      <path stroke="#ffd170" d="M-44-5h12m-6 4h14m-12 4h8M4-5h4m-6 5h13m-8 4h4"/>
      <path stroke="#ffa4bb" d="M-18-4h9m-6 4h4m-10 4h14M25-3h8m-3 5h11"/>
    </g>`;
  }
  s += luciernagas({ W, H, yH: c.sy }); // ambiente: luciérnagas en el valle al anochecer (campamento 15B) // 15B
  // Los pinos de adorno de antes ya no se dibujan (el primer plano los reemplaza), pero sus números de `rnd()` se siguen gastando en el
  // mismo orden: así la forma de lo que viene después no cambia. Sus x sirven de sitios para las matas del primer plano.
  const sitiosPP = [];
  for (let fila = 0; fila < 2; fila++) {
    const alto = H * (fila ? 0.07 : 0.05);
    for (let x = -10; x < W + 20; x += alto * (0.55 + rnd() * 0.4)) { rnd(); sitiosPP.push(x); }
  }
  // El pie de la escena se funde con el fondo de la página (sin el corte seco de antes); con el pueblo delante, solo el último borde.
  // (Campamento 50, idea 207) El valle por encima del velo: por pestañas (el dock va debajo de la escena, `pie` < 60) y sin franja de
  // valle (los teléfonos bajos y el teléfono acostado), el velo del pie es fino: solo el último borde funde con la página, y la calle
  // del pueblo sube unos píxeles (`sitiosPueblo`, `alza`). La montaña y el sendero no se mueven.
  const veloFino = W < 1100 && !c.valle && pie < 60 && !pelicula; // (la película del ascenso tiene su propio pie: como estaba)
  if (!c.valle && !veloFino) s += `<rect class="suelo suelo-a" x="0" y="${f1(H * 0.95)}" width="${W}" height="${f1(H * 0.05 + 1)}" fill="url(#m-suelo)"/>`;
  // (Campamento 22) El valle vivo: dónde va cada cosa (su propia versión en el teléfono). El camino real y el árbol del primer día van
  // al pie, por delante de la falda y por detrás del sendero; el cantón, su milpa, las piscuchas y las luces, detrás de la montaña.
  const lg = geoLago(c, W, H);
  const valle = sitiosValle({ W, H, forma, techo, columnaTV, izq, der: [[c.sx, c.sy], ...der], cresta: crestaMedia, bx, by, pts, lago: lg, personas, meses: lucesDelValle(meses), anios, primera, astro: c.sol, volcanes: (c.sy / H + 0.2) * H + H * 0.02 - alturaVolcanes(W, H) });
  // Dejar la vía por encima del cantón también en vertical, incluida la
  // reserva de escala del paralaje. La sierra y el SVG comparten coordenadas.
  const vertical = valle.forma === 'tel';
  const horizonteVia = Math.floor(vertical ? Math.min(yH * H, Math.max(c.sy + 8, valle.canton.y - 60)) : yH * H);
  // En horizontal, el extremo alto del llano puede ocultar el convoy
  // antes de que entre en el túnel. Reservar el recorrido de la entrada
  // y del paralaje. El tope se aplica antes de situar la boca en la roca.
  const apaisado = forma === 'acostado' && patio && !columnaTV;
  const topeVia = apaisado ? Math.min(...borde.map(([, y]) => y)) - H * .05 : Infinity;
  const via = trazado(W, H, horizonteVia, izq, techo, valle.canton.y, topeVia);
  // Con el saldo a un lado, el vapor puede pasar por detrás de la
  // franja de la meta. En vertical se reserva el ancho completo al saldo.
  const hayVia = H - horizonteVia >= 72 && (apaisado || via.via - 48 * via.k >= techo) && via.via + 4 < valle.canton.y;
  if (hayVia) s = s.replace('<!--via-->', trenDeLaSierra(via, H));
  host.style.setProperty('--v-peri-d', `${f1(valle.aves.dist)}px`); // (22B) cuánto vuelan los pericos
  const solV = c.sol[0] >= c.sx ? 1 : -1;
  const arbolV = valle.arbol ? alBordeDelPueblo({ ...valle.arbol, ...arbolDelPrimerDia(anios), sol: solV }, valle.forma, bx) : null;
  // (Campamento 22C) El pueblo al pie, donde arranca el sendero: la iglesia con su plaza, las casas, la gente; el camino real llega de
  // la plaza a la salida.
  // (Campamento D) `--pueblo-k` (styles.css): en la pantalla grande a 1080p el pueblo va más grande; el llano, el primer plano y el
  // teleférico siguen a su escala de siempre (`pb.u0`).
  yield;
  const pb = sitiosPueblo({ W, H, forma: valle.forma, by, bx, pts, lago: lg, techo, sol: solV, alza: veloFino, escala: escalaPueblo, linde: arbolV?.linde,
    patio, navidad: Boolean(Cc?.navidad?.(hoyC)) });
  if (pb.plaza) { const pzx = (pb.plaza.xr ?? pb.plaza.x) + 12 * pb.u; valle.camino = { ...valle.camino, ini: [pzx, pb.yg + 1.5 * pb.u], ctrl: [(pzx + bx) / 2, Math.max(by, pb.yg - 4 * pb.u)], ancho: [5 * pb.u, 3 * pb.u] }; }
  // (Pulido del paisaje bajo) En escritorio y acostado la calle del pueblo ya lleva a la salida: el camino real pasaba por debajo de ella
  // y su cerca asomaba entre las casas. Ahí no se pone (sus cajas siguen apartando los árboles de honor y el papel picado).
  const conCamino = !(pb.plaza && (valle.forma === 'esc' || valle.forma === 'acostado') && Math.abs(by - pb.yg) < 8 * pb.u);
  const huecosPP = [[pb.caja[0], pb.caja[2]], [lg.cx - lg.rx, lg.cx + lg.rx]];
  // Los campos del llano, entre el bosque y el pueblo; la milpa es la parcela de delante más ancha (los zompopos salen de ella).
  const ladoV = valle.forma === 'esc' || valle.forma === 'acostado';
  const cm = camposLlano({ borde, yAbajo: ladoV ? Math.min(H - 4, pb.yg + 2 * pb.u) : pb.yg - 1.5 * pb.u, x0: -6, x1: ladoV ? bx + 10 : W + 6, k: Math.max(1, pb.u0 * 0.55), vx: c.sx, evitar: [[pb.caja[0] - 6, pb.caja[2] + 6 * pb.u0], [bx - 30, bx + 30]], ancho: W, techoPueblo: pb.yg - 27 * pb.u0, lago: lg ? [lg.cx - lg.rx, lg.cy - lg.ry, lg.cx + lg.rx, lg.cy + lg.ry] : null });
  const milpaV = cm.milpa ? { ...cm.milpa, k: Math.max(1, pb.u * 0.5), sol: solV } : null;
  s = s.replace('<!--v-campos-->', `<g class="v-campos" aria-hidden="true">${cm.svg}${milpaV ? milpa(milpaV) + zompopos({ milpa: milpaV, k: milpaV.k }) : ''}</g>`);
  // (22C) Las piscuchas vuelan a la izquierda de la montaña y su hilo baja a los niños de la plaza: van delante, con el pueblo.
  const kp = Math.max(1, pb.u * 0.5);
  // (Campamento 35) Los vecinos osos del turno de ahora; sus hilos llevan las piscuchas a la manita de un osezno (o al poste del farol si
  // no hay oseznos en la plaza) y se rehacen con ellos al cambiar de turno (`libro:turno`).
  const pisV = valle.piscuchas.slice(0, piscuchasDelValle(personas)).map((q) => ({ ...q, k: kp, hilo: null }));
  // (Campamento 43, idea 154) La milpa con su gente: dos sitios dentro de la parcela, para los que la trabajan (donde no hay milpa, ninguno).
  const lugV = lugaresPueblo(pb), animales = animalesPlaza(pb);
  lugV.milpa = cm.milpa ? sitiosMilpa(cm.milpa, pb.u * 0.7) : [];
  const C = window.libroCielo, infoV = { lug: conArbol(lugV, arbolV), sol: solV, cometas: C?.piscuchas && !C.piscuchas(C.dia()) ? [] : pisV, turno: turnoDelPueblo(), conCapa: tocable && !pelicula, entrada: !tocable && !pelicula,
    camino: conCamino && pb.plaza ? { ...valle.camino, u: pb.u, pts, arbol: arbolV, caja: [pb.caja[0], pb.yg - 16 * pb.u, pb.caja[2]] } : null };
  // (Campamento 40, idea 146) Las sombras del pueblo se alargan y se acortan desde su base (el suelo de la calle y el de la terraza):
  // el CSS las tuerce y estira según `data-sombra`, sin redibujarlas.
  host.style.setProperty('--v-suelo', `${f1(pb.yg)}px`);
  host.style.setProperty('--v-suelo-atras', `${f1(pb.atras[0]?.y ?? pb.yg)}px`);
  host.style.setProperty('--v-sol', String(solV));
  const aportes = hoyC ? escenaDiciembre(hoyC, horaC)?.aportes?.length ?? 0 : 0;
  // Preparar la fila de vecinos aparte de las casas y la vegetación.
  // Hasta montar() todo el dibujo sigue en memoria.
  const filaPueblo = htmlVecinos(infoV, infoV.turno);
  yield;
  s += `<g id="m-v-pie">${conCamino ? caminoReal(valle.camino) : ''}${pueblo(pb, { aportes, animales, tienda: host.id === 'montana' && lugV.umbrales, ventanas: personas, evitar: arbolV ? [arbolV.x - arbolV.ra, arbolV.x + arbolV.ra] : null, vecinos: filaPueblo, obras: C?.obrasDelPueblo ? C.obrasDelPueblo(C.dia()) : null })}${farolHito ? farolDelPueblo(infoV.lug) : ''}${piscuchas(pisV)}${arbolV ? arbolPrimerDia(arbolV) : ''}${primerPlano({ W, H, sitios: sitiosPP, huecos: huecosPP, k: Math.max(1, pb.u0 * 0.62), forma: valle.forma })}</g>`;
  const { ini: cIni, fin: cFin } = valle.camino; // las cajas [x0, y0, x1, y1] del camino y del árbol: los árboles de honor y el papel picado las esquivan
  const cajasValle = [[Math.min(cIni[0], cFin[0]), Math.min(cIni[1], cFin[1]) - 8, Math.max(cIni[0], cFin[0]), Math.max(cIni[1], cFin[1]) + 4]];
  if (arbolV) cajasValle.push([arbolV.x - arbolV.ra, arbolV.y - arbolV.ra * 1.3, arbolV.x + arbolV.ra, arbolV.y + 4]);
  // (Campamento 22B) El mar de niebla del amanecer: una capa detrás de la loma y otra delante de su falda (todo detrás de la montaña).
  const mar = marDeNiebla({ W, H, canton: valle.canton, milpa: valle.milpa, k: valle.k, cresta: crestaMedia, techo, jirones });
  s = s.replace('<!--v-cielo-->', bandadas(valle.aves)).replace('<!--v-vacas-->', potrero({ vacas: valle.vacas, k: valle.k })).replace('<!--v-luces-->', lucesValle(valle.luces, valle.k, 0)).replace('<!--v-fondo-->', `<g id="m-v-fondo">${mar.atras}${canton({ ...valle.canton, sol: solV, ventanas: personas, H })}${lucesValle(valle.luces, valle.k, 1)}${mar.frente}</g>`);
  // El mismo trazo, entero (para medir la altitud y el tramo recorrido) y por tramos de zigzag (para la tierra del camino,
  // que se estrecha con la altura: más ancho abajo, más fino arriba, como visto en perspectiva).
  let d = `M${f1(bx)} ${f1(by)}`;
  const piezas = [];
  const tramos = []; // los mismos tramos (recta o curva cuadrática) con sus números ya redondeados, para medir el trazo sin el navegador
  const r1 = (n) => Number(f1(n));
  let desde = [bx, by];
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1];
    if (i === pts.length - 1) { d += `L${f1(x)} ${f1(y)}`; tramos.push([r1(x), r1(y)]); piezas.push(`M${f1(desde[0])} ${f1(desde[1])}L${f1(x)} ${f1(y)}`); break; }
    const [nx, ny] = pts[i + 1], k = 0.22;
    const ax = x + (px - x) * k, ay = y + (py - y) * k, sx2 = x + (nx - x) * k, sy2 = y + (ny - y) * k;
    tramos.push([r1(ax), r1(ay)], [r1(x), r1(y), r1(sx2), r1(sy2)]);
    d += `L${f1(ax)} ${f1(ay)}Q${f1(x)} ${f1(y)} ${f1(sx2)} ${f1(sy2)}`;
    piezas.push(`M${f1(desde[0])} ${f1(desde[1])}L${f1(ax)} ${f1(ay)}Q${f1(x)} ${f1(y)} ${f1(sx2)} ${f1(sy2)}`);
    desde = [sx2, sy2];
  }
  const anchoAbajo = Math.min(12, Math.max(7, W / 60)), anchoArriba = anchoAbajo * 0.42;
  const ancho = (i) => anchoAbajo + (anchoArriba - anchoAbajo) * (piezas.length > 1 ? i / (piezas.length - 1) : 0);
  const capa = (clase, extra, dx = 0, dy = 0) => `<g class="${clase}"${dx || dy ? ` transform="translate(${dx} ${dy})"` : ''}>${piezas.map((pz, i) => `<path d="${pz}" stroke-width="${f1(ancho(i) + extra)}"/>`).join('')}</g>`;
  // El camino está tallado en la ladera: por encima queda el corte de roca (en sombra) y por debajo el talud que lo sostiene (recibe
  // la luz). Después, borde, tierra y peldaños/piedras (se ponen al medir el trazo); encima, lo que falta (a trazos) y lo
  // recorrido (cálido, con su luz). Es paisaje: se ve con cualquier nivel de efectos.
  // Sobre la nieve el camino no es de tierra: la máscara la quita ahí y queda una huella hundida en la nieve (`.sendero-nieve`).
  s += '<g id="m-terrazas" clip-path="url(#m-silueta)"></g><g id="m-aleros" clip-path="url(#m-silueta)"></g>';
  s += `<mask id="m-tierra" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><path class="nieve-mascara" d="${dNieve}" fill="#000"/></mask>`
    + `<clipPath id="m-nieve-c"><path class="nieve-clip" d="${dNieve}"/></clipPath>`
    + `<g mask="url(#m-tierra)">${capa('sendero-talud', 5, 0, 3.6)}${capa('sendero-corte', 4, 0, -3.2)}${capa('sendero-borde', 2.6)}${capa('sendero-tierra', 0)}<g class="sendero-detalle" id="m-piedras"></g></g>`
    + `<g clip-path="url(#m-silueta)"><g clip-path="url(#m-nieve-c)">${capa('sendero-nieve', 0)}</g></g>`;
  s += `<path class="sendero" id="m-sendero" d="${d}"/><path class="sendero-luz" id="m-luzhecha" d="${d}"/><path class="sendero-hecho" id="m-hecho" d="${d}"/><use class="m-filamento" href="#m-hecho"/><path class="estela" id="m-estela" d="${d}"/>`;
  if (aniv) s += `<circle class="salida-aniv" cx="${f1(bx)}" cy="${f1(by)}" r="26" fill="url(#m-luz)"/>`;
  s += `<circle class="salida" cx="${f1(bx)}" cy="${f1(by)}" r="5.5"/>`;
  // Farol por cumpleaños (campamento 15B): el día de un familiar, su inicial arde en un farol junto a la marca de salida. // 15B
  { const k = W >= 1100 ? 1.6 : W >= 700 ? 1.25 : 1.1, dir = (pts[1]?.[0] ?? bx) > bx ? -1 : 1, n = Math.min(3, cumples.length), paso = Math.min(21 * k, Math.max(15 * k, ((dir < 0 ? bx : W - bx) - 34 * k) / Math.max(1, n - 1))); cumples.slice(0, 3).forEach((p, i) => { s += farolCumple({ inicial: p.inicial, x: Math.max(10 * k, Math.min(W - 10 * k, bx + dir * (24 * k + paso * i))), y: by + 2 + (i % 2) * 4 * k, k }); }); } // 15B
  // (Campamento 22C) Navidad en la subida: luminarias a los dos lados del camino que se encienden hasta donde llegaste (las de más
  // arriba esperan apagadas) y, en «Tú», una corona de foquitos. Solo del 1 de diciembre al 6 de enero (el CSS las enseña).
  s += '<g class="v-navidad nav-sendero" id="m-nav-sendero"><path class="ns-off"/><path class="ns-glow"/><path class="ns-on ns-0"/><path class="ns-on ns-1"/><path class="ns-on ns-2"/></g>';
  s += `<g id="m-osos"></g><g id="m-etapas"></g><g id="m-campos"></g><g class="efecto-ambiente huellas" id="m-huellas"></g><g class="eco" id="m-eco"></g><g class="yo" id="m-yo"><circle class="efecto-ambiente linterna" r="38" fill="url(#m-luz)"/><ellipse class="yo-halo" rx="13" ry="4.6" cy="0.5"/><g class="v-navidad yo-guirnalda yo-nav"><circle class="yo-nav-0" r="12.8"/><circle class="yo-nav-1" r="12.8"/><circle class="yo-nav-2" r="12.8"/></g>${yoTu(ec, cumples.length > 0, { poses: true, noche: document.documentElement.dataset.nocheTu, ...(tocable && !pelicula ? { ...lleva, banderines: globalThis.window?.libroCielo?.costumbres?.banderines === false ? 0 : lleva.banderines ?? 0 } : {}) })}</g><g id="m-etiquetas"></g><g class="fx" id="m-fx"></g>`;
  // Reloj de sol (16A): sobre los pinos de adorno, pero detrás de los árboles de honor (antes sus piedras quedaban encima de las copas).
  const suelo = W < 1100 ? by - 4 : H * 0.93;
  s += relojDeSol(c.sx, suelo, W, Math.abs(suelo - pb.yg) < 10 * pb.u ? [pb.caja[0] - 6 * pb.u, pb.caja[2] + 6 * pb.u] : null); // 16A (y, desde el pulido, sin pisar la calle del pueblo)
  const bordeHonor = c.valle > 30 ? borde : null;
  const evitarHonor = bordeHonor ? cajasValle : [...cajasValle, pb.caja, [lg.cx - lg.rx, lg.cy - lg.ry * 4, lg.cx + lg.rx, lg.cy + lg.ry]];
  const honor = arbolesHonor(W, H, bx, compras, plantar, pts, c.sol[0], evitarHonor, bordeHonor);
  const fundido = veloFino || vertical && H - pb.yg < H*.056 ? Math.max(7, Math.min(H*.02,(H-pb.yg)*.36)) : H * .035;
  const altoSuelo = patio ? Math.min(fundido,H-pb.yg-pb.fondoCalle+1.6*pb.u) : fundido;
  s += `<rect class="suelo" x="0" y="${f1(H - altoSuelo)}" width="${W}" height="${f1(altoSuelo + 1)}" fill="url(#m-suelo)"/>`;
  s += lindero({ W, H, huecos: huecosPP, calle:lugV.fuente?[pb.xFin,pb.yg+pb.fondoCalle]:null, k: Math.max(1, pb.u0 * .62), forma: valle.forma });
  s += honor.svg; // por delante del suelo que funde el pie de la escena: sus troncos se ven
  // De temporada (el CSS los muestra solo cuando toca): papel picado en las fiestas y cohetes la noche de fin de año.
  const anio = (window.libroCielo?.dia?.() ?? '').slice(0, 4) || String(new Date().getFullYear());
  const sitio = sitioPapel(W, H, by, pts, [...honor.cajas, ...cajasValle.map(([x0, y0, x1]) => [x0, x1, y0])]);
  const sitioPapelV = sitio ? [sitio[0] - 4, sitio[2] - 6, sitio[1] + 4, sitio[2] + 36 * sitio[3]] : null; // (el grabado de luna llena lo esquiva)
  if (sitio) s += papelPicado(sitio[0], sitio[1], sitio[2], anio, sitio[3], sitio[4]); // (acostado y sin sitio libre: mejor sin tira que encima de algo)
  const altoCohete = Math.max(60, suelo - Math.max(techo + 60, c.sy + 30));
  host.style.setProperty('--cohete-alto', `${f1(altoCohete)}px`); // hasta dónde suben los silbadores
  // (Campamento 39, idea 125) Los cohetes, solo en su hora (23:40–0:40): el resto de sus cuatro días, el grupo va vacío y se llena al llegar.
  // (`Cc`: el cielo, ya leído arriba con la luna)
  s += cohetes(W, suelo, W >= 1100 ? 1.6 : 1.25, altoCohete, Cc?.cohetesPuestos ? Cc.cohetesPuestos(Cc.dia(), Cc.hora()) : true);
  yield;
  vigilarNoches();
  // (30, idea 19) Se arma en una plantilla (inerte: sin estilos ni medidas), se le quita lo de otra temporada y entra ya podada.
  const plantilla = document.createElement('template');
  plantilla.innerHTML = s + '</g></svg>';
  podar(plantilla.content);
  // El frente de la subida y los cielos del paralaje entran juntos.
  // Cambiar de padre un <use> conectado vuelve a crear su dibujo interno.
  const separar = !document.documentElement.dataset.sin?.includes('capas');
  if (separar) enCapas(plantilla.content, W, H);
  // La geometría sale del atributo d. Medir el trazo antes de insertar el
  // paisaje evita calcular todos sus estilos a medio montar. Si el navegador
  // necesita que esté en el documento, se mide en su sitio como antes.
  const camino = plantilla.content.querySelector('#m-sendero');
  let largo;
  try { largo = camino.getTotalLength(); } catch { /* Puede requerir un SVG conectado. */ }
  yield;
  // La ladera y los refugios también se pueden preparar fuera del documento.
  // Si el motor exige conectar el camino para medirlo, se monta de una vez.
  function montar() {
    // Hasta aquí se puede cancelar el dibujo. Mantener los vectores de
    // la vista anterior intactos hasta que llegue el relevo completo.
    orientarTinta('m-lejos', 0, (yH - 0.12) * H, 0, (yH + 0.12) * H);
    orientarTinta('m-medio', 0, (yH + 0.02) * H, 0, (yH + 0.26) * H);
    orientarTinta('m-ladera', c.sx, c.sy, c.sx - W * 0.25 * lado, H);
    orientarTinta('m-cara', c.sx, c.sy, c.sx + (derX0 - c.sx) * 0.35 / 0.55, H);
    // El libro y el mirador aíslan los planos en CSS. El agua queda detrás de la pesca.
    if (separar && !host.classList.contains('montana')) host.style.isolation = 'isolate';
    prepararVia(host, hayVia ? via : null);
    host.replaceChildren(plantilla.content);
    colocarReloj(host);
    host.style.setProperty('--luna-ilum', f1(iluminacionLunar(window.libroCielo?.faseLunar() ?? 0.5)));
  }
  const plano = largo > 0 ? plantilla.content : host;
  if (plano === host) montar();
  const L = largo > 0 ? largo : camino.getTotalLength();
  // Rendimiento: `getPointAtLength` del navegador recorre el trazo en cada llamada y aquí se le llamaba más de dos mil veces por
  // dibujo (era, con diferencia, lo más caro de abrir la app en un teléfono). El trazo son rectas y curvas que ya conocemos: se
  // aplana una vez en una tabla y esta función la reemplaza en este elemento (todo lo demás sigue llamando a `camino.getPointAtLength`).
  camino.getPointAtLength = medidor([r1(bx), r1(by)], tramos, L);
  const enAltura = (alt) => {
    const yObj = by - (by - c.sy - 6) * alt;
    let lo = 0, hi = L;
    for (let k = 0; k < 28; k++) { const m = (lo + hi) / 2; if (camino.getPointAtLength(m).y > yObj) lo = m; else hi = m; }
    return lo;
  };
  detalleSendero(plano.querySelector('#m-piedras'), camino, L, by, c.sy, anchoAbajo, anchoArriba);
  if (esc.cima === 1e5 && (tocable || pelicula)) {
    const l = enAltura(altitud(10000, esc)), p = camino.getPointAtLength(l);
    // Abre el porche hacia el tramo llano de la primera curva.
    const q = camino.getPointAtLength(Math.min(L, l + 14));
    const lado = q.x > p.x ? -1 : 1;
    plano.querySelector('#m-campos').insertAdjacentElement('beforebegin', refugioBajo(p, lado, ec));
  }
  // Las luminarias de Navidad: una cada 15 px, alternando de lado, fuera del camino (no se confunden con las marcas de etapa ni con lo
  // que falta), lejos de la salida y de la cumbre. Se guardan con su largo para encender las que ya subiste (`colocar`).
  const navFocos = [];
  for (let l = 16, i = 0; l < L - 26; l += 15, i++) {
    const p = camino.getPointAtLength(l), a = camino.getPointAtLength(Math.max(0, l - 3)), b = camino.getPointAtLength(Math.min(L, l + 3));
    const tx = b.x - a.x, ty = b.y - a.y, m = Math.hypot(tx, ty) || 1, lado = i % 2 ? 1 : -1, off = (anchoAbajo + (anchoArriba - anchoAbajo) * (l / L)) / 2 + 3.6;
    navFocos.push({ x: p.x - (ty / m) * off * lado, y: p.y + (tx / m) * off * lado, l, c: i % 3 });
  }
  // Cada campamento mira hacia el lado donde el sendero no pasa (el refugio queda fuera del camino): se compara por dónde
  // llega y por dónde sigue el trazo a unos pasos de la bandera.
  const campos = esc.campos.map((m) => {
    const l = enAltura(altitud(m, esc));
    const p = camino.getPointAtLength(l);
    // Del lado donde el refugio queda más lejos del camino (se mide contra el trazo de 70 px antes y después).
    const lejania = (lado) => {
      let min = Infinity;
      for (let d = -70; d <= 70; d += 7) {
        const q = camino.getPointAtLength(Math.min(L, Math.max(0, l + d)));
        for (const dx of [DH, DH + 12]) min = Math.min(min, Math.hypot(q.x - (p.x + dx * ec * lado), q.y - (p.y - 6)));
      }
      return min;
    };
    return { m, p, cima: m === esc.cima, corta: p.y - c.sy < 76 * ec, lado: lejania(-1) > lejania(1) + 0.5 ? -1 : 1 };
  });
  plano.querySelector('#m-terrazas').innerHTML = cumbre({ e: ec, sx: c.sx, sy: c.sy, izq, quiebre, pico: picoC, nieve: nieveMedidas }) + terrazas(campos, ec, c.sol[0] >= c.sx ? 1 : -1, [c.sx, c.sy]);
  plano.querySelector('#m-aleros').innerHTML = aristaHelada(c.sx, c.sy, ecC);
  // (Campamento 22) La quebrada y el grabado de luna llena esquivan el sendero y cada campamento con su rótulo (a su lado del sendero).
  const cajasCampos0 = [];
  if (sitioPapelV) cajasCampos0.push(sitioPapelV);
  const cajasCampos = cajasCampos0.concat(campos.map(({ p, lado, cima }) => { const l = cima ? 1 : lado, x1 = p.x + l * (DH + 72) * ec; return [Math.min(p.x, x1) - 6, p.y - 38 * ec, Math.max(p.x, x1) + 6, p.y + 10]; }));
  const ladera = sitiosLadera({ W, H, sx: c.sx, sy: c.sy, izq, der, nv: nieveMedidas.nv, pts, lago: lg, cajas: cajasCampos, grabado: tocable && Boolean(iniciales) && Boolean(primera), k: valle.k });
  // (22C) La ladera baja: claros, bosquecillos y peñas, lejos del sendero y de los campamentos (detrás de la quebrada).
  if (ladera.quebrada) {
    const y = enBorde(borde, lg.cx - lg.rx * 0.18);
    const entrada = c.valle > 30 ? y - 2 : lg.cy - lg.ry * 2;
    plano.querySelector('.lago-nivel').insertAdjacentHTML('beforebegin', pasoDelAgua(ladera.quebrada, entrada, lg));
  }
  // Plantar al conocer la desembocadura. El sendero, el agua del lago y
  // los campos siguen por delante del bosque.
  if (compras > 0) plano.querySelector('.v-llano-g').insertAdjacentHTML('afterend',
    bosque(W, H, bx, compras, plantas, plantar, pts, borde, techo, lg, ladera.quebrada, hayVia ? via : null));
  // Si el motor necesitó conectar el camino para medirlo, terminar
  // en el mismo turno. El libro nunca muestra un relieve a medias.
  if (plano !== host) yield;
  const sitiosRoca = sitiosDeRoca({ W, sx: c.sx, sy: c.sy, by, izq, der, pts,
    cajas: ladera.roca ? [...cajasCampos, [ladera.roca.x - 34 * ec, ladera.roca.y - 15 * ec, ladera.roca.x + 34 * ec, ladera.roca.y + 15 * ec]] : cajasCampos,
    quebrada: ladera.quebrada, k: ec });
  const baja = laderaBaja({ W, sy: c.sy, by, L: [...izq].sort((a, b) => a[1] - b[1]), R: [[c.sx, c.sy], ...der].sort((a, b) => a[1] - b[1]), pts, cajas: cajasCampos, k: ec, sol: solV });
  plano.querySelector('#m-v-ladera').innerHTML = baja + roquedo(sitiosRoca) + (ladera.quebrada ? quebrada(ladera.quebrada) : '') + (ladera.roca ? grabadoLuna({ ...ladera.roca, iniciales: inicialesGrabadas(iniciales), fecha: fechaGrabada(primera) }) : '');
  plano.querySelector('#m-campos').innerHTML = campos.map(({ m, p, cima, lado, corta }, i) => campamento(m, p, cima, i, cima ? 1 : lado, ec, c.sol[0] >= c.sx ? 1 : -1, corta)).join('');
  // Las etapas intermedias (250k, 500k…) que no son campamento van como una marca atravesada en el sendero: así se ve el avance entre
  // un campamento y el siguiente. Solo en la app (la entrada no enseña tus datos).
  // (Campamento 21) Con las etapas más juntas, solo las que caben: `lib.marcasDeEtapa` (la siguiente siempre; sin marcas pegadas
  // entre sí ni a un campamento; tope por tamaño). Las intermedias van más finas (`.menor`).
  // (Campamento 23) La película del ascenso también las dibuja (se encienden al pasarlas), aunque su escena no se toca.
  const etapas = !tocable && !pelicula ? [] : marcasDeEtapa(etapasHasta(esc.cima).filter((m) => m < esc.cima && m > esc.base && !esc.campos.includes(m)).map((m) => {
    const alt = altitud(m, esc), l = enAltura(alt), p = camino.getPointAtLength(l);
    const a = camino.getPointAtLength(Math.max(0, l - 4)), b = camino.getPointAtLength(Math.min(L, l + 4));
    return { m, p, ang: Math.atan2(b.y - a.y, b.x - a.x), mitad: (anchoAbajo * (1 - 0.58 * alt)) / 2 + 4 };
  }), { sats, campos, tope: W < 700 ? 12 : 20 });
  // (Montaña asentada) Las principales cruzan el camino y asoman a los lados; las intermedias son una muesca del ancho del camino.
  plano.querySelector('#m-etapas').innerHTML = etapas.map(({ m, p, ang, mitad }) => {
    const largo = rangoEtapa(m) === 'intermedia' ? mitad - 3.2 : mitad;
    const dx = -Math.sin(ang) * largo, dy = Math.cos(ang) * largo;
    const l = `x1="${f1(p.x - dx)}" y1="${f1(p.y - dy)}" x2="${f1(p.x + dx)}" y2="${f1(p.y + dy)}"`;
    return `<g class="etapa${rangoEtapa(m) === 'intermedia' ? ' menor' : ''}" data-m="${m}"><line class="etapa-tick" ${l}/></g>`;
  }).join('');
  // Tu eco (idea 31): un «Tú» translúcido y quieto donde estabas hace un año. Solo si de ahí hasta hoy hay camino que se vea.
  let ecoP = null, ecoTramo = null;
  if (eco && eco.sats > 0 && eco.sats < sats) {
    const le = enAltura(altitud(eco.sats, esc)), ly = enAltura(altitud(sats, esc));
    if (ly - le > 16) { ecoP = camino.getPointAtLength(le); ecoTramo = [le, ly - le]; }
  }
  // Saldo en cero (idea 50): el camino que ya recorriste queda dibujado, tenue, aunque hoy estés en el campamento base.
  const memoriaL = sats <= 0 && memoria > 0 ? enAltura(altitud(memoria, esc)) : 0;
  if (memoriaL > 4) plano.querySelector('#m-eco').innerHTML = `<path class="sendero-memoria" d="${camino.getAttribute('d')}" stroke-dasharray="${f1(memoriaL)} ${f1(L)}"/>`;
  // El eco deja una estela de luz por el tramo que subiste en este año (de su sitio al tuyo).
  let asientoEco;
  if (ecoP) {
    // La huella y la estela siempre marcan la cifra de hace un año.
    // En una curva cerrada solo se aparta la figura, unida a la huella.
    const llegada = camino.getPointAtLength(enAltura(altitud(sats, esc)));
    asientoEco = sitioEco(ecoP, llegada, campos, ec, W, by);
    const a = asientoEco, c = cajaTu(ec);
    const enlace = a === ecoP ? '' : `<path class="eco-hilo" d="M${f1(ecoP.x)} ${f1(ecoP.y)}L${f1(a.x)} ${f1(a.y)}"/>`;
    plano.querySelector('#m-eco').innerHTML =
      `<path class="eco-estela" d="${camino.getAttribute('d')}" stroke-dasharray="0 ${f1(ecoTramo[0])} ${f1(ecoTramo[1])} ${f1(L)}"/>${enlace}`
      + `<ellipse class="eco-punto" cx="${f1(ecoP.x)}" cy="${f1(ecoP.y)}" rx="5" ry="1.9"/>`
      + `<g class="eco-fantasma" transform="translate(${f1(a.x)} ${f1(a.y)})"><ellipse class="eco-halo" rx="12" ry="4.2" cy="0.5"/>`
      + `<rect class="eco-anillo" rx="${f1(c.w / 2)}" x="${f1(c.x)}" y="${f1(c.y)}" width="${f1(c.w)}" height="${f1(c.h)}"/>`
      + `<g class="tu">${osoTu({ k: kTu(ec) * 0.92 })}</g></g>`;
  }
  if (plano !== host) {
    yield;
    montar();
  }
  // El motor necesita la capa .par-medio conectada. Si se inicializa antes
  // del último yield puede intentar encenderse en la generación anterior.
  montarSierra(host, { W, H, horizonte: horizonteVia, trazado: via, hayVia, sol: c.sol, sx: c.sx, sy: c.sy, izq, der, silueta, quiebre, vetas: roca.vetas, quebrada: ladera.quebrada });
  instalarMoneda(host);
  estado = { host, W, H, escalaTexto, L, camino, enAltura, esc, campos, etapas, sats, meta, c, nieveMedidas, fechas, compras, caja: null, primera, navFocos: navFocos.filter((f) => !campos.some(({ p }) => Math.hypot(p.x - f.x, p.y - f.y) < 13 * ec) && !etapas.some(({ p }) => Math.hypot(p.x - f.x, p.y - f.y) < 9)), navN: -1, navTodas: !tocable, mensajes, puedeEscribir, firmas, techo, ec, libro, rotulo, pelicula, eco: ecoP ? { p: ecoP, asiento: asientoEco, sats: eco.sats } : null, etapaDesc: etapa, silueta: [...cimaPts, [derX + W, H], [izqX - W, H]], valle: tocable ? { luces: lucesDelValle(meses), arbol: arbolV ? { fecha: primera, etapa: arbolV.etapa } : null, milpa: Boolean(cm.milpa), foco: focoDelDia(), turno: infoV.turno, sem: diaSemana() } : null, osos: null };
  estado.papel = sitioPapelV && host.querySelector('.papel-picado') ? sitioPapelV : null;
  estado.franjaTren = hayVia ? { x: 0, y: via.via - 48 * via.k, w: via.tunel + 16 * via.k, h: 56 * via.k } : null;
  estado.sendero = elementosSendero(host, L);
  if (tocable) { banderas(host, campos, W, H); instalarCierre(); }
  const plaza = host.parentElement?.querySelector('#m-pueblo');
  if (plaza && tocable) {
    // Solo la calle, nunca el comienzo del sendero ni las banderas.
    const fin = Math.min(pb.xFin, lg.cx - lg.rx, W - 3);
    const ancho = Math.max(48, fin - pb.x0);
    Object.assign(plaza.style, { left: `${pb.x0}px`, top: `${Math.min(pb.yg - 41, H - 50)}px`, width: `${ancho}px` });
    plaza.hidden = fin <= pb.x0 || !pb.piezas.length;
  }
  // (Campamento 25) Los osos polares de peluche de la familia, en la nieve al sol bajo la cumbre (los tres, la pareja o uno: lo que quepa).
  // Se sientan esquivando los rótulos de «Tú» donde quedará al final de la subida (por eso se pone a «Tú» un momento ahí) y en la nieve
  // que hay al empezar una subida desde un saldo (al guardar una compra: la nieve solo crece al subir, así que no se mueven ni
  // desaparecen mientras «Tú» sube). Al abrir la app («Tú» sube desde la salida) y en la película, en la nieve de hoy: si al empezar
  // no los cubre, esperan escondidos y llegan con ella (`colocar`). Si un rótulo les cae encima, ceden: se esconden (`ocultarOsos`).
  // Ese momento en el estado final no se ve, pero lo medido fija estilos: sin transiciones hasta volver a `inicio` (si no, las marcas de
  // etapa y los faroles se apagarían con su fundido al abrir la app o al empezar una subida). El CSS las quita con `data-colocando`.
  let colocarPueblo;
  host.dataset.colocando = '';
  try {
    // (45, idea 175) La otra orilla de la garza: el doble del centro del lago, como variable (CSSOM: sin estilos en línea en el SVG).
    const lagoG = host.querySelector('.lago[data-gz]');
    if (lagoG) lagoG.style.setProperty('--gz-x', lagoG.dataset.gz);
    if ((tocable || ambiente) && !pelicula) {
      const bordePlaza = Math.max(pb.xFin, pb.x0 + 48);
      const cartel = tocable ? letrero?.(W, H, sitioFauna(W, H, lg, bordePlaza), lg) : null, sitio = cartel ?? sitioFauna(W, H, lg, bordePlaza);
      dibujarLaguna(host, lg, W, Math.min(sitio.alLado ? H : sitio.y - 1, cartel?.agua ?? Infinity), estado.papel);
      estado.cartel = cartel?.caja ?? null;
      visitaFauna(host, sitio);
      // (697) El letrero, y el animal que él manda a la izquierda en el teléfono, no comparten sitio con la zona de la plaza.
      const calle = cartel && plaza ? cartel.calle(Number.parseFloat(plaza.style.top)) - pb.x0 - 1 : Infinity;
      if (cartel && plaza && Number.parseFloat(plaza.style.width) > calle) plaza.style.width = `${Math.max(48, calle)}px`;
      if (tocable) {
        estado.orillas = {
          W, H, sy:c.sy, by, techo, ladoV, acostado:valle.forma === 'acostado',
          via:hayVia ? via.via : Math.min(by-15,c.sy+H*.3), trenK:hayVia ? via.k : 0,
        };
        host.dispatchEvent(new CustomEvent('libro:relieve', { detail: estado.orillas }));
      }
    }
    // Medir juntos el nombre y los asientos. La placa de Tú se reserva
    // en el plano antes de insertarla para no recalcular todo el dibujo.
    const familia = {
      host, W, H, c, ec, esc, etapaInicial: tocable ? inicio : sats,
      inicio: pelicula || inicio <= 0 ? sats : Math.min(inicio, sats), campos, nieveMedidas, camino, L,
      silueta: estado.silueta,
      cara: [[c.sx, c.sy], ...cuerno.slice(N_CARA), ...der.filter((p) => p[0] > c.sx + 48 * ecC), [derX + W, H], ...[...quiebre].reverse()],
      aurora, arriba: Boolean(hoyC && (Cc.geminidas?.(hoyC, 23) || Cc.geminidas?.(hoyC, 1))),
      cumple: cumples.length > 0, hola: tocable && !pelicula && ultimoTramo(sats), tazas: tocable && !pelicula && tazas,
    };
    const medirFrente = () => { if ((tocable || ambiente) && !pelicula) colocarPueblo = medirPueblo(host, animales); };
    colocar(sats, false, { conHuellas: inicio === sats, familia, medirFrente });
    // En la app subir() borra los rótulos y las huellas al empezar.
    // Conservar las repisas finales y evitar otra medición de texto y
    // colisiones. La película sí necesita el fotograma inicial completo.
    if (inicio !== sats) colocar(inicio, false, { rotulos: !tocable });
    podar(host); // (30, idea 19) lo que se puso después (los campamentos, la ladera y los osos) también va podado
  } finally { delete host.dataset.colocando; }
  if ((tocable || ambiente) && !pelicula) telefericoValle(host, W, pb, camino, L); // (32)
  colocarPueblo?.(); // (34), (51, F3) y (49, 25)
  if (tocable || pelicula || ambiente) vigilarTurno(host, infoV); // (35) los vecinos cambian de turno con la página abierta
  if (host === estado?.host || caminando?.host === host) pararCamino(); // (49) una escena nueva no hereda un vecino a medio camino
  if (infoV.conCapa) capaVecino(host, infoV, infoV.turno); // (37) el vecino que se mueve, en su capa
  if (patio) prepararCalle(host,pb,lugV,W,H,infoV,lg,ambiente ? null : primeraRuta(estado));
  if (ambiente) {
    host.querySelector('#m-etiquetas')?.replaceChildren();
    host.querySelector('#m-desc').textContent = 'Los osos en la sierra, el pueblo y el lago.';
  } else describir(sats, etapa);
}

// Tres estratos de roca bajo el asiento de la familia. La capa superior
// se cubre con la misma nieve variable de la cumbre. El conjunto queda
// detrás del camino y siempre dentro de la silueta, aunque el oso salte.
function aleros(lista, k) {
  let muro = '', plano = '', grieta = '';
  for (const { x, y, s } of lista) {
    const e = s * k * K_OSO;
    const d = (pts) => `M${pts.map(([u,v]) => `${f1(x + u*e)} ${f1(y + v*e)}`).join('L')}Z`;
    muro += d([[-7,0],[7,-.3],[5.8,2.6],[2.2,3.1],[1.4,4.6],[-2.8,4],[-5,2.1]]);
    plano += d([[-7,0],[-3,-1.5],[4,-1.1],[7,-.3],[4,1.5],[-3.5,1.2]]);
    grieta += d([[-7,0],[-3.5,1.2],[.7,1.4],[-.7,2.2],[1.4,4.6],[-2.8,4]])
      + d([[3.5,1.1],[3,2.2],[2.2,3.1],[2.6,1.4]]);
  }
  return `<path class="alero-pared" d="${muro}"/><path class="alero-canto" d="${plano}"/><path class="alero-grieta" d="${grieta}"/><path class="alero-nieve" d="${plano}" clip-path="url(#m-nieve-c)"/>`;
}

function aristaHelada(sx, sy, e) {
  return `<g class="cuerno" clip-path="url(#m-nieve-c)">
    <g transform="translate(${f1(sx)} ${f1(sy)}) scale(${e})">
      <path class="cuerno-canto" d="M17-39L16-27L10-22L15-23L16-12L19-6L17-20L20-25ZM24-22L31-12L30-8L35 3L28-8L29-12Z"/>
      <path class="cuerno-hielo" d="M17-39L19-18L22-21L27-2L26-13L23-23L21-22ZM15-33L11-28L10-24L14-29ZM20-12L30 10L27 13L34 24L30 9Z"/>
      <path class="cuerno-destello" d="M18-37L19-33L23-32L19-31L18-26L17-31L13-32L17-33Z"/>
    </g>
  </g>`;
}


/**
 * (Campamento 25) Pone los osos de peluche en `#m-osos` (en el frente) si caben y devuelve { cajas, n, zona, nieve } (`nieve`: la
 * altitud desde la que la nieve dibujada los cubre; 0 si se sentaron en la de siempre o en la roca), o null. La regla es pura
 * (`arte-osos.js: sitioOsos`); aquí se le dan el sendero (cada 3 px), la meta (mojón y bandera, con 8 px de aire) y las cajas de lo que
 * se lee encima de la escena (el saldo, la cabecera, la tarjeta de la entrada, los textos de la película).
 */
function colocarOsos({ host, W, H, c, ec, esc, inicio, campos, nieveMedidas, camino, L, silueta, cara, aurora, arriba = false, cumple, hola = false, tazas = false }, placa, medidas) {
  // (Campamento 46, idea 181) Las noches de las Gemínidas (`arriba`) llevan también la cara que mira al cielo, como con aurora; el CSS la
  // enseña con la pose `estrellas` (cielo.js: CUMBRE). Se colocan como con aurora (la cabeza alzada va dentro de la de siempre).
  const conAurora = aurora;
  aurora = aurora || arriba;
  const cima = campos.find((x) => x.cima), g = host.querySelector('#m-osos');
  if (!cima || !g) return null;
  const sendero = [];
  for (let l = 0; l <= L; l += 3) { const q = camino.getPointAtLength(l); sendero.push([q.x, q.y]); }
  const { x, y } = cima.p;
  // El pie de la repisa sigue al edificio, que queda 6 px por encima
  // del final del sendero. Reservar también su canto de roca (1.7) y un
  // margen mínimo alrededor del último punto, igual en las tres escalas.
  const pie = Math.max(y, y - 6 + (RELLANO_CIMA + 1.7) * ec);
  const meta = [x + 10 * ec - 8, y - 31 * ec - 8, x + 38 * ec + 8, pie + 8];
  const hr = host.getBoundingClientRect(), cont = host.closest('.escena, .pe-escena') ?? host.parentElement;
  const pr = host.querySelector('.v-pueblo')?.getBoundingClientRect(), px = pr?.width ? pr.left + pr.width / 2 - hr.left : -1e9;
  const textos = [...cont.querySelectorAll(':scope > .cima, :scope > .saldo, :scope > .pe-cab, :scope > .pe-cap'), ...document.querySelectorAll('.login-caja')]
    .map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height)
    .map((r) => [r.left - hr.left - 6, r.top - hr.top - 6, r.right - hr.left + 6, r.bottom - hr.top + 6]);
  // Los rótulos que ya están puestos (y «Tú»): los osos los esquivan, con 3 px de aire. El ancho de un rótulo es el que le da `etiquetar`
  // (8.2 px por letra, y algo más), no el medido: si la letra todavía no llegó, el texto mide menos y luego crecería sobre los osos.
  if (placa) textos.push([placa.x - 3, placa.y - 3, placa.x + placa.w + 3, placa.y + placa.h + 3]);
  if (estado.cartel) textos.push(estado.cartel.map((v, i) => v + (i < 2 ? -3 : 3))); // (697) el letrero del prado
  for (const t of host.querySelectorAll('#m-etiquetas > text, #m-yo .yo-anillo')) {
    const q = t.getBBox();
    if (!q.width) continue;
    let [a, b] = [q.x, q.x + q.width];
    if (t.tagName === 'text') medidas.push(q);
    if (t.tagName === 'text') { const w = Math.max(q.width, t.textContent.length * 8.6 + 8), x = Number(t.getAttribute('x')), an = t.getAttribute('text-anchor'); [a, b] = an === 'end' ? [x - w, x] : an === 'middle' ? [x - w / 2, x + w / 2] : [x, x + w]; }
    const [dx, dy] = t.closest('#m-yo') ? host.querySelector('#m-yo').getAttribute('transform').match(/-?[\d.]+/g).map(Number) : [0, 0]; // «Tú» va trasladado
    textos.push([a + dx - 3, q.y + dy - 3, b + dx + 3, q.y + q.height + dy + 3]);
  }
  // (Campamento 47) Y el eco de hace un año (el osito translúcido), que tampoco se tapa.
  for (const r of [...host.querySelectorAll('#m-eco .eco-anillo')].map((el) => el.getBoundingClientRect()).filter((r) => r.width)) textos.push([r.left - hr.left - 3, r.top - hr.top - 3, r.right - hr.left + 3, r.bottom - hr.top + 3]);
  // Cerca de la nieve protegemos techo y banderín por separado. Así
  // queda libre el asiento junto al mástil, nunca detrás de la tela.
  for (const [i,campo] of campos.entries()) if (!campo.cima) {
    const b = cajaCampamento(campo, ec);
    if (!campo.corta) {
      // En la larga el símbolo arranca en −36. La caja de las etiquetas
      // ya reserva dos unidades más por arriba para la separación.
      textos.push([b.x-2, campo.p.y-36*ec-2, b.x+b.w+2, b.y+b.h+2]);
      continue;
    }
    const {x,y} = campo.p, signo = campo.lado;
    const casa = perfil(refugioDeHito(campo.m)), alto = altoFachada(casa,i) * casa.alto * ec;
    const desde = x + 6*signo*ec, hasta = x + 17*signo*ec;
    textos.push([Math.min(desde,hasta)-1, y-28*ec-1, Math.max(desde,hasta)+1, y+1],
      [b.x-1, y-alto-.5, b.x+b.w+1, y+2]);
  }
  // El gorrito ocupa algo más (la cabeza que mira a la aurora va dentro de la de siempre): si con él caben menos osos, se quedan sin
  // él. Antes los osos que el adorno: un cumpleaños no se lleva a dos de la cumbre.
  const geo = { W, H, sx: c.sx, sy: c.sy, ec, silueta, cara, nieveMin: puntosNieve(nieveMedidas, 0), nieveHoy: puntosNieve(nieveMedidas, altitud(inicio, esc)), sendero, meta, textos, aurora };
  let sitio = sitioOsos({ ...geo, cumple });
  if (cumple && (sitio?.lista.length ?? 0) < OSOS.length) {
    const sin = sitioOsos({ ...geo, cumple: false });
    if (sin && sin.lista.length > (sitio?.lista.length ?? 0)) { sitio = sin; cumple = false; }
  }
  if (!sitio) return null;
  host.querySelector('#m-aleros').insertAdjacentHTML('beforeend', aleros(sitio.lista, ec * 1.1));
  g.setAttribute('class', `osos${conAurora ? ' con-aurora' : ''}${arriba ? ' mira-cielo' : ''}`);
  g.setAttribute('aria-hidden', 'true');
  g.dataset.zona = sitio.zona; // dónde se sentaron: «nieve» (la de siempre), «nieveHoy» o «cumbre» (lo leen las pruebas)
  // (Campamento 33) ¿Caben estirados? Las puntas de los brazos alzados, con 2 px de aire, dentro de la montaña; si no, no se estiran.
  const conAire = (X, Y) => [[0, 0], [2, 0], [-2, 0], [0, -2]].every(([dx, dy]) => dentroDe(silueta, X + dx, Y + dy));
  const puntas = (o, lista, salto = 0) => { const e = ec * 1.1 * (o.s ?? 1) * K_OSO; return lista.every(([px, py]) => conAire(o.x + px * e, o.y + py * e - salto)); };
  const caben = sitio.lista.every((o) => puntas(o, PUNTAS_ESTIRA));
  if (!caben) g.dataset.sinEstirar = '1';
  // (Campamento 47) El sombrero de palma (189), en marzo y abril, si su copa cabe con el saltito; el brazo que saluda (188), si caben
  // los brazos; y quién mira hacia el pueblo (229): el que queda de su lado (`data-mira`: i o d, hacia dónde), si inclinado (4°) su
  // cabeza sigue dentro de la montaña (si no, solo baja la mirada: `data-sin-inclinar`).
  const dia = window.libroCielo?.dia?.() ?? '', grande = sitio.lista.find((o) => o.quien === 'grande');
  // (Campamento 56, 267) El baúl de la cumbre: lo que ocupa hoy el único sitio junto a los osos (`cielo.js: baulDeLaCumbre`, uno solo, el
  // más raro). `null`: sin cielo.js o con `COSTUMBRES.baul` en false, la cumbre de antes (lo plantado del día, todo a la vez).
  const Cb = window.libroCielo, baul = Cb?.baulDeLaCumbre && Cb.costumbres?.baul !== false ? Cb.baulDeLaCumbre(dia, { tazas }) : null;
  const sombrero = (baul === null ? ['03', '04'].includes(dia.slice(5, 7)) : baul === 'sombrero') && !cumple && Boolean(grande) && puntas(grande, PUNTAS_SOMBRERO, SALTO_PX);
  const mira = px < (grande?.x ?? 0) ? 'i' : 'd';
  const asoma = [...sitio.lista].sort((a, b) => (mira === 'i' ? a.x - b.x : b.x - a.x))[0];
  const giro = (o, gr) => { const r = (gr * Math.PI) / 180, e = ec * 1.1 * (o.s ?? 1) * K_OSO; return [[-7.3, -12.2], [7.3, -12.2], [0, -17.9], [-5, -16.4], [5, -16.4]].every(([u, v]) => conAire(o.x + (u * Math.cos(r) - v * Math.sin(r)) * e, o.y + (u * Math.sin(r) + v * Math.cos(r)) * e)); };
  g.dataset.mira = mira;
  if (!giro(asoma, mira === 'i' ? -4 : 4)) g.dataset.sinInclinar = '1';
  if (!sitio.lista.filter((o) => o.quien !== 'grande').every((o) => giro(o, o.x > (grande?.x ?? 0) ? -5 : 5))) g.dataset.sinAcomodar = '1';
  // La nieve solo se posa en la zona nevada. Las fechas siguen el mismo
  // calendario que las luces y el papel picado, incluso al cambiar de día.
  const navidad = Boolean(Cb?.navidad?.(dia));
  const gala = cumple || navidad || Boolean(Cb?.fiesta?.(dia));
  const escarcha = navidad && sitio.zona !== 'cumbre';
  situarVigias(g,sitio.lista,ec*1.1);
  g.innerHTML = osos(sitio.lista, { k: ec * 1.1, aurora, cumple, sombrero, gala, escarcha, hola: hola && caben, asoma: asoma.quien });
  // (47, idea 24) Las zetas del sueño, junto a la cabeza del grande (o del que haya), del lado que quepan dentro de la montaña.
  const cab = grande ?? sitio.lista[0], ez = ec * 1.1 * (cab.s ?? 1) * K_OSO;
  let sueno = null;
  for (const [ux, uy] of [[6.6, -15.5], [-12.9, -15.5], [7.6, -9.5], [-13.9, -9.5]]) {
    const X = cab.x + ux * ez, Y = cab.y + uy * ez;
    const zb = [X + CAJA_ZETAS.x0 * ez - 2, Y + CAJA_ZETAS.y0 * ez - 2, X + CAJA_ZETAS.x1 * ez + 2, Y + CAJA_ZETAS.y1 * ez + 2]; // (con su aire: ni rótulos, ni «Tú», ni el eco, ni la meta)
    if ([meta, ...textos].some((q) => zb[0] < q[2] && zb[2] > q[0] && zb[1] < q[3] && zb[3] > q[1])) continue;
    if ([[CAJA_ZETAS.x0, CAJA_ZETAS.y0], [CAJA_ZETAS.x1, CAJA_ZETAS.y0], [CAJA_ZETAS.x0, CAJA_ZETAS.y1], [CAJA_ZETAS.x1, CAJA_ZETAS.y1]].every(([u, v]) => conAire(X + u * ez, Y + v * ez))) { g.insertAdjacentHTML('beforeend', zetas(X, Y, ez)); sueno = { x: X, y: Y, e: ez }; break; }
  }
  // (Campamento 53C, 242) El martes del globo, el globo que se escapó del pueblo está en la cumbre: ocupa el único sitio junto a los osos
  // (ese día no se planta nada más).
  const hc = window.libroCielo?.historiaDelDia?.(dia), globo = hc?.id === 'globo' && hc.cap === 'cumbre';
  const opPl = { e: ec * 1.1 * K_OSO, dia, sendero, textos: [...(meta ? [meta] : []), ...textos], nieve: puntosNieve(nieveMedidas, altitud(inicio, esc)), conAire, telefono: W < 600 };
  // (56, 267) Con el baúl, solo lo de hoy, con el sitio de siempre de cada cosa (el globo delante; lo clavado a un lado, a la altura de
  // sus pies; las tazas delante, como el globo). Si no cabe, ese día no sale nada (no pasa al siguiente de la tabla). Lo de la semana
  // (271; 67b: ya dibujado) va en el sitio de las tazas. `data-baul` en el grupo de los osos dice qué tocaba (lo leen el CSS y las pruebas).
  // (56, 267) Con el baúl, los regalos solo si son lo de hoy (el 25) o el relevo de las doce del 24.
  let cajaRegalos = null;
  if (baul === null || baul === 'regalos' || Cb.relevoDelBaul?.(dia, { tazas }) === 'regalos') cajaRegalos = regalosCumbre(g, sitio.lista, ec * 1.1 * K_OSO, silueta, opPl);
  else for (const x of g.parentNode?.querySelectorAll(':scope > .c-regalo') ?? []) x.remove();
  let puestas;
  if (baul === null) puestas = globo ? globoCumbre(g, sitio, opPl) : plantadosCumbre(g, sitio, opPl);
  else {
    g.dataset.baul = baul || 'libre';
    puestas = baul === 'globo' ? globoCumbre(g, sitio, opPl) : baul === 'tazas' ? tazasCumbre(g, sitio, opPl) : SEMANA_CUMBRE.includes(baul) ? tazasCumbre(g, sitio, opPl, baul) : plantadosCumbre(g, sitio, { ...opPl, solo: baul });
  }
  const cajas = [...sitio.cajas, ...puestas, ...(cajaRegalos ? [cajaRegalos] : [])]; // (67b) los regalos al pie también cuentan: un rótulo que los pise hace ceder a los osos
  // Si se sentaron en la nieve de hoy (no en la que hay siempre), ¿desde qué altitud los cubre? Más abajo (al empezar la película, o
  // al principio de una subida que les trae la nieve) quedarían sobre la roca: esperan escondidos hasta que la nieve llega (`colocar`).
  let nieve = 0;
  if (sitio.zona === 'nieveHoy') {
    const pies = piesOsos(sitio.lista, ec * 1.1), cubre = (a) => { const pol = puntosNieve(nieveMedidas, a); return pies.every(([px, py]) => dentroDe(pol, px, py)); };
    let a = 0, b = altitud(inicio, esc);
    for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (cubre(m)) b = m; else a = m; }
    nieve = b;
  }
  return { cajas, n: sitio.lista.length, zona: sitio.zona, nieve, geo: { lista: sitio.lista, zetas: sueno, conAire, evitar: [[meta[0] + 8, meta[1] + 8, meta[2] - 8, meta[3] - 8], ...textos, ...puestas, ...(cajaRegalos ? [cajaRegalos] : [])] } };
}

// (Campamento 436) Los cuatro osos con el motor: `cumbre-viva.js` los pinta sobre el SVG, al compás de la sierra y solo donde ella pinta.
let monte = null, sinMonte = false;
function ososDelMonte(host) {
  if (monte && (!host || !monte.sirve())) { monte.quitar(); monte = null; }
  if (!host || sinMonte || host !== estado?.host || 'colocando' in host.dataset) return;
  if (!monte) {
    const taller = tallerCalle('cumbre-viva');
    if (!taller.modulo) { taller.pendiente.catch(() => { sinMonte = true; }); return; } // se quedan los del SVG
    monte = taller.modulo.montarOsos({ host, ec: estado.ec || 1, silueta: estado.silueta, familia: estado.osos?.geo, llegada: estado.camino.getPointAtLength(estado.enAltura(altitud(estado.sats, estado.esc))) });
  }
  monte.pintar();
}
acompanar(ososDelMonte);

/** (67b; 56 · 271) Lo de la semana de la cumbre (`cielo.js: BAUL`). */
const SEMANA_CUMBRE = ['libro', 'cartas', 'termo', 'binoculares'];
/** El saltito cuenta 4 px (`arte-osos.js: SALTO`). */
const SALTO_PX = 4;
/**
 * (Campamento 47, ideas 185, 26 y 190) Lo que se clava en la nieve junto a los osos, según el día: el oso de nieve de diciembre (crece
 * con los días; solo sobre la nieve), el paraguas de la lluviosa (lo enseña el CSS por la tarde) y la banderita del 13 al 15 de
 * septiembre. Fuera del grupo de los osos (no gasta su tope), justo después de él (se esconde con ellos), cada uno en el primer sitio
 * donde quepa: a un lado de los osos, dentro de la montaña con aire, lejos del sendero y de los rótulos, sin tocar a los osos ni a lo
 * ya plantado. Si no cabe, no sale. Devuelve sus cajas (se suman a las de los osos: si un rótulo las pisa, ceden con ellos).
 */
function plantadosCumbre(g, sitio, { e, dia, sendero, textos, nieve, conAire, solo = null }) {
  for (const x of g.parentNode?.querySelectorAll(':scope > .c-plantado') ?? []) x.remove();
  const piezas = [];
  const et = etapaOsoNieve(dia);
  // (56, 267) `solo`: lo que el baúl pone hoy (una sola pieza; con otra cosa, ninguna). Sin `solo`, la regla de antes: todo lo del día.
  if (et && (solo === null || solo === 'nieve')) piezas.push(['nieve', et]);
  if (['09-13', '09-14', '09-15'].includes(dia.slice(5)) && (solo === null || solo === 'bandera')) piezas.push(['bandera', 0]); // (la de tres días antes que el de toda la lluviosa)
  if (window.libroCielo?.epoca?.(dia) === 'lluviosa' && (solo === null || solo === 'paraguas')) piezas.push(['paraguas', 0]);
  if (!piezas.length) return [];
  const [x0, , x1] = sitio.caja, pie = Math.max(...sitio.lista.map((o) => o.y));
  const ocupadas = [...sitio.cajas], puestas = []; // (la caja de cada oso, no la de todos: cabe en un hueco a su lado)
  for (const [tipo, etapa] of piezas) {
    // Los sitios, pegados a los osos (a 4 px de su caja) por la derecha y por la izquierda, a la altura de sus pies (nunca más abajo:
    // ahí empiezan los cerros de delante).
    const q = plantado(tipo, 0, 0, e, etapa).pts, u0 = Math.min(...q.map((v) => v[0])), u1 = Math.max(...q.map((v) => v[0]));
    const sitios = [0, 3].flatMap((dy) => [[x1 + 4 - u0, pie + dy * e], [x0 - 4 - u1, pie + dy * e], [x1 + 4 - u0 + 6 * e, pie + dy * e], [x0 - 4 - u1 - 6 * e, pie + dy * e]]);
    for (const c of sitio.cajas) for (const dy of [0, 3]) sitios.push([c[2] + 3 - u0, c[3] + dy * e], [c[0] - 3 - u1, c[3] + dy * e]); // (y junto a cada uno)
    for (const [x, y] of sitios) {
      const p = plantado(tipo, x, y, e, etapa), b = [Math.min(...p.pts.map((q) => q[0])), Math.min(...p.pts.map((q) => q[1])), Math.max(...p.pts.map((q) => q[0])), Math.max(...p.pts.map((q) => q[1]))];
      if (!p.pts.every(([px, py]) => Number.isFinite(px + py))) continue;
      if (ocupadas.some((c) => b[0] < c[2] + 2 && b[2] > c[0] - 2 && b[1] < c[3] + 2 && b[3] > c[1] - 2) || textos.some((c) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1])) continue;
      if (sendero.some(([sx, sy]) => Math.max(b[0] - sx, 0, sx - b[2]) ** 2 + Math.max(b[1] - sy, 0, sy - b[3]) ** 2 < 64)) continue;
      if (![[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]], [x, b[1]]].every(([px, py]) => conAire(px, py))) continue;
      if (tipo === 'nieve' && ![[x, y - e]].every(([px, py]) => dentroDe(nieve, px, py))) continue;
      ocupadas.push(b); puestas.push(b);
      g.insertAdjacentHTML('afterend', p.svg);
      break;
    }
  }
  return puestas;
}

/**
 * (Campamento 53C, idea 242) El globo rojo que subió del pueblo, atado a una piedrita delante de los osos (no a su lado: a 390 px quedaría
 * contra el cielo): tres nodos (la piedra con su hilo, el globo y su brillo), fuera del grupo de los osos, justo después de él (se esconde
 * con ellos). El primer sitio, de delante hacia los lados, con todo dentro de la montaña con aire, lejos del sendero y de los rótulos y,
 * si se puede, sin tapar a ningún oso; si no cabe, no sale. Devuelve su caja.
 */
function globoCumbre(g, sitio, { e, sendero, textos, conAire }) {
  for (const x of g.parentNode?.querySelectorAll(':scope > .c-plantado') ?? []) x.remove();
  const frente = [...sitio.lista].sort((a, b) => b.y - a.y)[0];
  if (!frente) return [];
  const u = e * 1.15, cajaDe = (x, y) => [x - 2.6 * u, y - 14.4 * u, x + 3.2 * u, y + 0.6 * u];
  const libre = (b, conOsos) => (conOsos || !sitio.cajas.some((c) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]))
    && !textos.some((c) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1])
    && !sendero.some(([sx, sy]) => Math.max(b[0] - sx, 0, sx - b[2]) ** 2 + Math.max(b[1] - sy, 0, sy - b[3]) ** 2 < 64)
    && [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].every(([px, py]) => Number.isFinite(px + py) && conAire(px, py));
  for (const conOsos of [false, true]) {
    for (const dx of [0, -6, 6, -10, 10, -14, 14]) {
      for (const dy of [3.4, 1.4, 5.4]) {
        const x = frente.x + dx * u, y = frente.y + dy * u, b = cajaDe(x, y);
        if (!libre(b, conOsos)) continue;
        const piedra = `M${f1(x - 1.6 * u)} ${f1(y + 0.4 * u)}Q${f1(x)} ${f1(y - 1.6 * u)} ${f1(x + 1.6 * u)} ${f1(y + 0.4 * u)}Z`;
        const hilo = `M${f1(x - 0.14 * u)} ${f1(y - 0.6 * u)}L${f1(x + 0.14 * u)} ${f1(y - 0.6 * u)}L${f1(x + 0.7 * u)} ${f1(y - 8.6 * u)}L${f1(x + 0.42 * u)} ${f1(y - 8.6 * u)}Z`;
        const [gx, gy, rx, ry] = [x + 0.56 * u, y - 11.4 * u, 2.5 * u, 3.0 * u];
        g.insertAdjacentHTML('afterend', `<path class="c-plantado c-globo c-globo-hilo" aria-hidden="true" d="${piedra}${hilo}"/>`
          + `<path class="c-plantado c-globo c-globo-rojo" aria-hidden="true" d="M${f1(gx - rx)} ${f1(gy)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z"/>`
          + `<path class="c-plantado c-globo c-globo-brillo" aria-hidden="true" d="M${f1(gx - 1.3 * u)} ${f1(gy - 0.9 * u)}a${f1(0.5 * u)} ${f1(0.7 * u)} 0 1 0 ${f1(1 * u)} 0a${f1(0.5 * u)} ${f1(0.7 * u)} 0 1 0 ${f1(-1 * u)} 0Z"/>`);
        return [b];
      }
    }
  }
  return [];
}

/**
 * (Campamento 56, idea 268) Las tres tacitas de chocolate del día de una etapa, en la nieve junto a los osos: el dibujo de la maqueta de
 * la v5 (`c-tazas`: `scratchpad/vida5/js/cumbre.mjs`, tal cual: su sombra, la taza roja, la azul y la amarilla, la del medio medio
 * paso atrás, y su vapor quieto), en cinco trazos (las sombras en uno, una taza por color y el vapor en uno), fuera del grupo de los
 * osos, justo después de él (se esconden con ellos). Juntas (como pedía la idea: en la maqueta a 390 px la tercera tocaba el borde): en
 * el teléfono delante de los osos, y en pantallas anchas primero a su derecha (donde las puso la maqueta), después a su izquierda y
 * delante. El primer sitio con todo dentro de la montaña con aire, las tres tazas sobre la nieve, lejos del sendero y de los rótulos y
 * sin tapar a ningún oso; si no cabe, no sale. Devuelve su caja.
 */
function tazasCumbre(g, sitio, { e, sendero, textos, nieve, conAire, telefono }, semana = '') {
  for (const x of g.parentNode?.querySelectorAll(':scope > .c-plantado') ?? []) x.remove();
  const frente = [...sitio.lista].sort((a, b) => b.y - a.y)[0];
  if (!frente) return [];
  const E = e * (frente.s ?? 1) * K_TAZA, u = e * (frente.s ?? 1);
  // (67a, Fable) Cada taza, con su base en (x, y): en la maqueta iban en fila y medían 2 a 3 px en el teléfono (tres motitas). Ahora, más
  // grandes (`K_TAZA`), con su asa y en racimo: la roja detrás, en medio, y la azul y la amarilla delante, con el asa hacia fuera.
  const tazas = (ax, ay) => [[0, -1.05], [-1.3, 0], [1.3, 0]].map(([dx, dy]) => [ax + dx * E, ay + dy * E]);
  // La taza trasera sube 1.05 y el vapor otros 4.7, más el trazo.
  const alto = { libro: 2.6, cartas: 3.7, binoculares: 3.6 }[semana] ?? 6; // (67b) lo de la semana es más bajo que las tazas con su vapor: se arrima más
  const cajaDe = (ax, ay) => [ax - 3.8 * E, ay - alto * E, ax + 3.3 * E, ay + 0.7 * E]; // incluye la sombra a la izquierda
  const toca = (b, c, aire = 0) => b[0] < c[2] + aire && b[2] > c[0] - aire && b[1] < c[3] + aire && b[3] > c[1] - aire;
  // El cuerpo de cada oso (su caja sin la sombra de delante: hasta sus pies).
  const cuerpos = sitio.cajas.map((c, i) => [c[0], c[1], c[2], Math.min(c[3], sitio.lista[i]?.y ?? c[3])]);
  const pie = Math.max(...sitio.lista.map((o) => o.y)), [x0, , x1] = sitio.caja, cx = (x0 + x1) / 2;
  const lados = [0, 3].flatMap((dy) => [[x1 + 4 + 3.9 * E, pie + dy * u], [x0 - 4 - 3.9 * E, pie + dy * u]]);
  const delante = [0, -6, 6, -10, 10].flatMap((dx) => [3.4, 1.4, 5.4].map((dy) => [frente.x + dx * u, frente.y + dy * u]));
  // Pegadas a ellos: a la altura de los pies de alguno (o un poco más abajo), lo más cerca posible del centro del grupo (en el teléfono,
  // primero delante); pueden pisar su sombra, pero ni las tazas ni su vapor tocan el cuerpo de ningún oso.
  const pegadas = [];
  // Con la repisa nueva la nieve a veces queda bajo el oso de un
  // extremo. Buscar también justo por debajo de sus pies, dejando
  // sitio para el vapor. Las alturas son las mismas en cada x.
  const alturas = new Set([...sitio.lista.map((o) => o.y),
    ...Array.from({ length: 13 }, (_, k) => pie + k * u),
    pie + alto * E + 2, pie + alto * E + 2 + 2 * u]);
  for (let x = x0 - 8 * E; x <= x1 + 8 * E; x += E) for (const y of alturas) pegadas.push([x, y, true]);
  const lejos = ([x, y]) => Math.abs(x - cx) + (telefono ? 2 : 1) * Math.abs(y - (pie + 1.5 * u)) + (!telefono && x < cx ? 3 * E : 0);
  pegadas.sort((p, q) => lejos(p) - lejos(q));
  // (67a, Fable) Primero al pie de los osos: delante de ellos, sobre la nieve limpia, a un paso de sus sombras (a un lado quedaban lejos,
  // sobre la cara en sombra, y no se leían como «sus» tazas). Si ahí no caben, los sitios de antes.
  const alPie = [1.2, 3.2, 5.2].flatMap((dy) => [0, -5, 5, -9, 9].map((dx) => [cx + dx * u, Math.max(...sitio.cajas.map((c) => c[3])) + 2 + alto * E + dy * u]));
  for (const [ax, ay, pegada] of telefono ? [...alPie, ...delante, ...lados, ...pegadas] : [...alPie, ...lados, ...delante, ...pegadas]) {
    const b = cajaDe(ax, ay);
    if (![b[0], b[1], b[2], b[3]].every(Number.isFinite)) continue;
    if (pegada ? cuerpos.some((c) => toca(b, c, 2)) : sitio.cajas.some((c) => toca(b, c, 2))) continue;
    if (textos.some((c) => toca(b, c))) continue;
    if (sendero.some(([sx, sy]) => Math.max(b[0] - sx, 0, sx - b[2]) ** 2 + Math.max(b[1] - sy, 0, sy - b[3]) ** 2 < 64)) continue;
    if (![[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].every(([px, py]) => conAire(px, py))) continue;
    const ts = tazas(ax, ay);
    if (!(semana ? [[ax - 2 * E, ay], [ax + 2 * E, ay]] : ts).every(([x, y]) => dentroDe(nieve, x, y - 0.3 * E))) continue;
    if (semana) { g.insertAdjacentHTML('afterend', objetoSemana(semana, ax, ay, E)); return [b]; }
    const elip = (cx, cy, rx, ry) => `M${f1(cx - rx)} ${f1(cy)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
    // El tazón (boca ancha, base redondeada) y su asa (`lado`: −1 a la izquierda, 1 a la derecha, 0 sin asa: la de atrás).
    const taza = ([x, y], lado) => `M${f1(x - 1 * E)} ${f1(y - 1.9 * E)}h${f1(2 * E)}l${f1(-0.12 * E)} ${f1(1.5 * E)}q${f1(-0.05 * E)} ${f1(0.4 * E)} ${f1(-0.45 * E)} ${f1(0.4 * E)}h${f1(-0.86 * E)}q${f1(-0.4 * E)} 0 ${f1(-0.45 * E)} ${f1(-0.4 * E)}Z`
      + (lado ? `M${f1(x + lado * 0.9 * E)} ${f1(y - 1.55 * E)}q${f1(lado * 1.05 * E)} ${f1(-0.05 * E)} ${f1(lado * 1.05 * E)} ${f1(0.6 * E)}q0 ${f1(0.6 * E)} ${f1(lado * -1.1 * E)} ${f1(0.5 * E)}l${f1(lado * 0.03 * E)} ${f1(-0.34 * E)}q${f1(lado * 0.7 * E)} ${f1(0.05 * E)} ${f1(lado * 0.7 * E)} ${f1(-0.2 * E)}q0 ${f1(-0.28 * E)} ${f1(lado * -0.68 * E)} ${f1(-0.24 * E)}Z` : '');
    const vapor = ([x, y], i) => `M${f1(x)} ${f1(y - 2.3 * E)}q${f1(0.7 * E)} ${f1(-0.6 * E)} 0 ${f1(-1.2 * E)}q${f1(-0.7 * E)} ${f1(-0.6 * E)} 0 ${f1((i ? -0.9 : -1.2) * E)}`;
    g.insertAdjacentHTML('afterend', `<path class="c-plantado c-tazas c-tazas-sombra" aria-hidden="true" d="${elip(ax - 0.5 * E, ay + 0.15 * E, 3.3 * E, 0.55 * E)}"/>`
      + ['roja', 'azul', 'amarilla'].map((t, i) => `<path class="c-plantado c-tazas c-tazas-${t}" aria-hidden="true" d="${taza(ts[i], [0, -1, 1][i])}"/>`).join('')
      + `<path class="c-plantado c-tazas c-tazas-vapor" aria-hidden="true" stroke-width="${f1(0.36 * E)}" d="${ts.map(vapor).join('')}"/>`);
    g.dataset.tazas = pegada ? 'pegadas' : 'aparte'; // (lo leen las pruebas)
    return [b];
  }
  return [];
}
/**
 * (67b, Fable; 56 · 271) La semana de la cumbre: lo que los osos dejan en la nieve los días libres del baúl (`cielo.js: BAUL`): el lunes
 * un libro abierto, el miércoles unos naipes, el viernes el termo con su taza y el domingo los binoculares (de frente: miran hacia quien
 * mira, nunca a «Tú» ni a la cumbre). Cada uno cabe en la caja de las tazas y va en su mismo sitio (al pie de los osos, sobre la nieve):
 * su sombra y tres trazos de color (cuatro nodos; el termo, cinco con el vapor), fuera del grupo de los osos. `E`: la unidad de las tazas.
 */
function objetoSemana(cual, ax, ay, E) {
  const P = ([x, y]) => `${f1(ax + x * E)} ${f1(ay + y * E)}`;
  const pol = (...pts) => `M${pts.map(P).join('L')}Z`, esp = (pts) => pts.map(([x, y]) => [-x, y]);
  const elip = (cx, cy, rx, ry) => `M${P([cx - rx, cy])}a${f1(rx * E)} ${f1(ry * E)} 0 1 0 ${f1(2 * rx * E)} 0a${f1(rx * E)} ${f1(ry * E)} 0 1 0 ${f1(-2 * rx * E)} 0Z`;
  const gira = (pts, gr, [px, py] = [0, 0.2]) => { const r = (gr * Math.PI) / 180, c = Math.cos(r), n = Math.sin(r); return pts.map(([x, y]) => [px + (x - px) * c - (y - py) * n, py + (x - px) * n + (y - py) * c]); };
  const tr = (color, d) => `<path class="c-plantado c-semana c-sem-${color}" aria-hidden="true" d="${d}"/>`;
  const sombra = (rx) => `<path class="c-plantado c-semana c-tazas-sombra" aria-hidden="true" d="${elip(-0.5, 0.2, rx, 0.5)}"/>`;
  if (cual === 'libro') {
    const hoja = [[-2.55, -0.5], [-0.12, 0.05], [-0.12, -1.65], [-2.55, -2.2]];
    const renglon = (t) => [[-2.2, -0.42 - t], [-0.45, -0.03 - t], [-0.45, -0.25 - t], [-2.2, -0.64 - t]];
    return sombra(3.4) + tr('rojo', pol([-2.9, -0.15], [0, 0.5], [2.9, -0.15], [2.9, -2.3], [0, -1.65], [-2.9, -2.3])) + tr('crema', pol(...hoja) + pol(...esp(hoja)))
      + tr('gris', [0.35, 0.85].map((t) => pol(...renglon(t)) + pol(...esp(renglon(t)))).join(''));
  }
  if (cual === 'cartas') {
    const naipe = [[-0.85, -0.5], [0.85, -0.5], [0.85, -3.1], [-0.85, -3.1]], borde = [[-1.05, -0.3], [1.05, -0.3], [1.05, -3.3], [-1.05, -3.3]];
    return sombra(2.6) + tr('azul', pol(...gira(naipe, -32)) + pol(...gira(naipe, 32)) + pol(...borde)) + tr('crema', pol(...naipe))
      + tr('rojo', pol([0, -2.5], [0.5, -1.8], [0, -1.1], [-0.5, -1.8]));
  }
  if (cual === 'termo') {
    const vapor = `M${P([1.25, -1.6])}q${f1(0.7 * E)} ${f1(-0.6 * E)} 0 ${f1(-1.2 * E)}q${f1(-0.7 * E)} ${f1(-0.6 * E)} 0 ${f1(-1.1 * E)}`;
    return sombra(2.9) + tr('verde', pol([-1.9, 0], [-0.1, 0], [-0.1, -3.2], [-0.4, -3.75], [-1.6, -3.75], [-1.9, -3.2]))
      + tr('gris', pol([-1.65, -3.75], [-0.35, -3.75], [-0.35, -4.6], [-1.65, -4.6]) + pol([0.5, -1.35], [2, -1.35], [1.85, 0], [0.65, 0]))
      + tr('rojo', pol([-1.9, -2.1], [-0.1, -2.1], [-0.1, -1.5], [-1.9, -1.5]))
      + `<path class="c-plantado c-semana c-tazas-vapor" aria-hidden="true" stroke-width="${f1(0.36 * E)}" d="${vapor}"/>`;
  }
  const tubo = [[-1.95, -2.7], [-0.55, -2.7], [-0.2, -0.1], [-2.3, -0.1]], ocular = [[-1.65, -3.25], [-0.85, -3.25], [-0.85, -2.7], [-1.65, -2.7]];
  return sombra(3.3) + tr('oscuro', pol(...tubo) + pol(...esp(tubo)) + pol(...ocular) + pol(...esp(ocular)) + pol([-0.6, -2.2], [0.6, -2.2], [0.6, -1.4], [-0.6, -1.4]))
    + tr('celeste', elip(-1.25, -0.2, 0.85, 0.4) + elip(1.25, -0.2, 0.85, 0.4))
    + tr('rojo', pol([1.95, -2.4], [2.95, -1.3], [3.05, 0.15], [2.3, 0.45], [2.22, 0.18], [2.72, 0], [2.64, -1.2], [1.75, -2.1]));
}
/** (56) La escala de las tazas respecto a la unidad de los osos (la de la maqueta: 1.5 veces la que medía en su cara). */
const K_TAZA = 2.1; // (67a) 1.5 en la maqueta: tres motitas en el teléfono

/**
 * (Campamento 41, ideas 186 y 216) Los regalos de la cumbre: desde la medianoche del 24 y todo el 25, dos cajitas en la nieve delante de
 * los osos (el rojo de su cinta y el verde del pueblo), cada una con su lazo hecho de un hueco: dos nodos, fuera del grupo de los osos
 * (no gastan su tope), justo después de él (se esconden con ellos si un rótulo los pisa o si la nieve todavía no llegó). Solo si caben
 * en la montaña con aire; si no, no salen. El CSS los enseña (`data-festivo="navidad"` o el turno `nb-doce`); el resto del año ni se dibujan.
 */
function regalosCumbre(g, lista, e, silueta, { sendero = [], textos = [], nieve = null, conAire = null } = {}) {
  for (const x of g.parentNode?.querySelectorAll(':scope > .c-regalo') ?? []) x.remove();
  const md = (window.libroCielo?.dia?.() ?? '').slice(5);
  if ((md !== '12-24' && md !== '12-25') || !lista.length) return null;
  const frente = [...lista].sort((a, b) => b.y - a.y)[0], s = frente.s ?? 1, u = e * s, U = u * K_REGALO;
  // Cada caja con su cinta en cruz (dos huecos: donde se cruzan vuelve a llenarse, y queda el nudo) y, encima, su moña (67b).
  const caja = (x0, w, h, y) => {
    const lz = Math.max(0.6, 0.16 * w), lh = Math.max(0.6, 0.16 * h), cx = x0 + w / 2, t = y - h, m = 0.3 * h;
    return `M${f1(x0)} ${f1(y)}h${f1(w)}v${f1(-h)}h${f1(-w)}Z` + `M${f1(cx - lz / 2)} ${f1(y)}v${f1(-h)}h${f1(lz)}v${f1(h)}Z` + `M${f1(x0)} ${f1(y - h * 0.58)}h${f1(w)}v${f1(-lh)}h${f1(-w)}Z`
      + `M${f1(cx)} ${f1(t)}l${f1(-1.15 * m)} ${f1(-m)}v${f1(0.8 * m)}Z` + `M${f1(cx)} ${f1(t)}l${f1(1.15 * m)} ${f1(-m)}v${f1(0.8 * m)}Z`;
  };
  // (67b, Fable) Medían 3 px en el teléfono (dos motas): ahora vez y media más grandes, con su moña, primero al pie de los osos (delante,
  // sobre la nieve limpia, como las tazas) y, si ahí no caben, pisando los pies del oso de delante, como antes. Los mismos dos trazos.
  const bajo = Math.max(...lista.map((o) => o.y));
  for (const [dx, y, alPie] of [...[0, -7, 7].map((d) => [d, bajo + 2 + 5.2 * U, true]), ...[0, -9, 9].map((d) => [d, frente.y + 4.2 * u, false])]) {
    const x = frente.x + dx * u, a = [x - 5.6 * U, 5.4 * U, 4.4 * U], b = [x + 0.4 * U, 4.4 * U, 3.4 * U];
    const esquinas = [[a[0] - 2, y + 2], [a[0] - 2, y - a[2] * 1.3 - 2], [b[0] + b[1] + 2, y + 2], [b[0] + b[1] + 2, y - b[2] * 1.3 - 2]];
    if (!esquinas.every(([px, py]) => Number.isFinite(px + py) && dentroDe(silueta, px, py))) continue;
    // Al pie (el sitio nuevo, más abajo que los osos): como las tazas, sobre la nieve, con aire, lejos del sendero y sin pisar un rótulo
    // ni a «Tú»; si no, el sitio de siempre (pegados a los pies del oso de delante, dentro de la caja de los osos).
    if (alPie) {
      const c = [a[0], y - a[2] * 1.3, b[0] + b[1], y];
      if (textos.some((q) => c[0] < q[2] && c[2] > q[0] && c[1] < q[3] && c[3] > q[1])) continue;
      if (sendero.some(([sx, sy]) => Math.max(c[0] - sx, 0, sx - c[2]) ** 2 + Math.max(c[1] - sy, 0, sy - c[3]) ** 2 < 64)) continue;
      if (conAire && !esquinas.every(([px, py]) => conAire(px, py))) continue;
      if (nieve && ![[a[0], y], [b[0] + b[1], y]].every(([px, py]) => dentroDe(nieve, px, py - 0.3 * U))) continue;
    }
    g.insertAdjacentHTML('afterend', `<path class="c-regalo c-regalo-rojo" fill-rule="evenodd" aria-hidden="true" d="${caja(a[0], a[1], a[2], y)}"/><path class="c-regalo c-regalo-verde" fill-rule="evenodd" aria-hidden="true" d="${caja(b[0], b[1], b[2], y)}"/>`);
    return alPie ? [a[0], y - a[2] * 1.3, b[0] + b[1], y] : null; // (pegados a los pies ya caen en la caja de los osos)
  }
  return null;
}
/** (67b) La escala de los regalos respecto a la unidad del oso de delante. */
const K_REGALO = 1.5;

// 111 y 238 · En la primera repisa hay un puesto de madera con porche,
// tejado verde y una flecha hacia el camino. Aún no tiene bandera.
// El pórtico se enciende al alcanzar el tramo, también al rebobinar.
function refugioBajo(p, lado, ec) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.id = 'm-refugio-bajo';
  g.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)}) scale(${lado * ec} ${ec})`);
  g.innerHTML = '<path fill="#172e3d" d="M2 1L11 -2H40L36 5L29 9L18 5Z"/>'
    + '<path fill="#8a8e74" d="M2 0L14 -3L36 -4L42 0L34 3H11Z"/>'
    + '<path fill="#49303a" d="M15-11H38V0H15ZM31-14v-7h3.5v7Z"/>'
    + '<path fill="#b46b3c" d="M14-11 22-17 30-11V0H14ZM30-9h7v8h-7ZM13-.7h26V1H13Z"/>'
    + '<path fill="#193441" d="M18 0v-7h5v7ZM12-9l10-9 10 9ZM26-8h11v5H26ZM31-22h4.6v1.6H31Z"/>'
    + '<path fill="#126061" d="M11-9l10-9h12l8 9H29L21-15 14-9Z"/>'
    + '<path fill="#69c8a6" d="M10-9l10-10h13l8 9-9-7H21L11-8Zm12-9 7 8h-1.4L20-17ZM31-11l-6-6h1.4l6 6Z"/>'
    + '<path fill="#ffcf77" d="M11-9l10-9 9 8h11v1.6H29l-8-7.5-9 8ZM14-8h1.4v7H14Zm10 0h1.4v7H24Zm13 0h1.5v7H37ZM26-2h10v1H26ZM10-7h1v7h-1ZM6-6l3-2v1h5v2H9v1Z"/>'
    + '<path class="ventanas-refugio" d="M19-6h3v3h-3ZM27-7h3.8v3H27Zm5 0h4v3h-4ZM20-13h2v2h-2Z"/>'
    + '<circle class="lumbre-refugio" cx="22" cy="-4" r="17" fill="url(#m-farol)"/>'
    + '<path class="efecto-ambiente humo-refugio" stroke="#fff6d7" stroke-width="2.4" stroke-linecap="round" opacity=".68" fill="none" d="M33 -22q3 -3 -1 -5t0 -5"/>';
  return g;
}

function altoFachada(casa,i) { return (15+2.2*i)/casa.frente; }

// 238 · La cara iluminada se orienta al astro y el porche mira al
// sendero. La pendiente cambia de lado sin invertir la bandera de la cima.
// El farol anterior se reparte entre los cristales de cada refugio.
function campamento(m, p, cima, i, lado, ec, sol, corta) {
  const tipo=refugioDeHito(m), casa=perfil(tipo);
  const dx=cima?CIMA_X:DH, suelo=cima?RELLANO_CIMA-6/ec:0;
  // En las repisas la cara iluminada va ganando altura con cada parada.
  // Bajo la bandera de la cima debe caber también la punta del telescopio.
  const ky = cima ? Math.min(1.3,18.4/casa.alto) : altoFachada(casa,i);
  const kx = Math.min(1.22,Math.max(1.04,ky));
  const y=casa.farol;
  const luz=`<path class="hito-bano" d="M-1 ${y}H3L6 .4H-2Z" fill="url(#m-bano)"/>
      <circle class="farol-halo" cy="${y}" r="18" fill="url(#m-farol)"/>
      <circle class="efecto-ambiente humo" cy="${y}" r="11" fill="url(#m-farol)"/>
      <path class="farol-lado" d="${casa.lado}"/>
      <path class="farol-cuerpo" d="${casa.vidrio}"/>
      <path class="efecto-ambiente fogata llama" d="M1 ${y+1.1}q-1.6-1 .2-2.7.2 1.3.8 1.5.1 1-.95 1.2Z"/>`;
  // El mástil se planta al lado de la puerta. La misma insignia de la
  // coronación viaja con el edificio hasta su repisa en la nueva escala.
  const bandera=cima?`<ellipse class="brillo-cima" cx="${dx}" cy="${f1(suelo-14)}" rx="24" ry="15" fill="url(#m-luz)"/>
    <g transform="translate(14.1 ${f1(suelo-5)}) scale(1.2)">
      <line class="cima-mastil" x1=".2" x2=".2" y1="3.7" y2="-19"/>
      <g class="banderin cima-banderin">
        <path d="M.2-19C4-20.2 7.2-17.2 11.6-17.9L9.7-15 11.4-12.3C7.2-11.6 4-14 .2-13.2Z"/>
        <path class="banderin-pliegue" d="M.2-15.7C4-16.7 7-14.2 9.7-15L11.4-12.3C7.2-11.6 4-14 .2-13.2Z"/>
        <path class="bordado-cima" d="M1.4-14.6L4.4-18L6.4-15.5 7.6-16.6 9-14 7.9-14.2 7.3-15.1 6.3-14.3 4.3-16.5 2.5-14.5Z"/>
      </g>
    </g>`:corta
    ? '<use class="insignia" href="#i-cima-alcanzada" transform="translate(31) scale(-1 1)" x="13" y="-28" width="12" height="20.2"/>'
    : '<use class="insignia" href="#i-cima-alcanzada" x="14" y="-36" width="19" height="32"/>';
  return `<g class="campo${cima?' es-cima':''}" data-m="${m}" data-refugio="${tipo}" transform="translate(${f1(p.x)} ${f1(p.y)}) scale(${lado*ec} ${ec})">
    ${bandera}
    <g class="fachada farol" transform="translate(${dx} ${f1(suelo)}) scale(${f1(lado*sol*kx)} ${ky.toFixed(3)})">
      <ellipse class="${cima?'cima-brasa':'luz-suelo'}" cx="-1" cy=".3" rx="15" ry="3.5" fill="url(#m-farol)"/>
      ${fachada(casa)}${luz}${corona(...casa.corona)}
    </g>
  </g>`;
}

/**
 * (22C) La corona de Navidad de un hito: un aro de ramas verdes con tres esferas y un lazo rojo, colgada bajo el farol. Solo del 1 de
 * diciembre al 6 de enero (el CSS la enseña). En unidades del hito.
 */
function corona(x, y, r) {
  return `<use class="v-navidad nav-hito" href="#m-corona-comun" transform="translate(${f1(x)} ${f1(y)}) scale(${(r/1.8).toFixed(3)})"/>`;
}
// Cada casa usa la misma corona, a su escala. Un solo dibujo para el
// libro, la película y los cambios de tamaño a lo largo de la sesión.
function coronaComun() {
  const x = 0, y = 0, r = 1.8;
  const bolas = [-2.4, -0.6, 0.9].map((a) => `M${f1(x + Math.cos(a) * r - 0.55)} ${f1(y + Math.sin(a) * r)}a0.55 0.55 0 1 0 1.1 0a0.55 0.55 0 1 0 -1.1 0Z`).join('');
  return `<g id="m-corona-comun"><circle class="nh-corona" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/><path class="nh-bola" d="${bolas}"/>`
    + `<path class="nh-lazo" d="M${f1(x)} ${f1(y + r)}l-1.3 -0.8l0.2 1.6ZM${f1(x)} ${f1(y + r)}l1.3 -0.8l-0.2 1.6ZM${f1(x - 0.3)} ${f1(y + r)}l-0.5 1.9h0.5l0.3 -1.9ZM${f1(x + 0.3)} ${f1(y + r)}l0.5 1.9h-0.5l-0.3 -1.9Z"/></g>`;
}
/** A cuántas unidades del sendero se planta el hito de un campamento (hacia el lado libre) y a qué altura, bajo la cumbre, queda su rellano. */
const DH = 22, CIMA_X = 24, RELLANO_CIMA = 4.2;

/**
 * La cumbre (montaña asentada, tercera ronda): UN pico nevado. Todo en unidades de la cumbre (×`e`) desde el final del sendero.
 * - El rellano de la meta es un escalón de la propia silueta (`CUERNO`): su suelo de nieve (`RELLANO_PLANO`, en `terrazas`) nace en
 *   el filo oeste y se pierde, sin punta, en la cara del cuerno; debajo, su canto de roca (`.cn-canto`), que adelgaza hasta nada.
 * - El cuerno es nieve: su cara que mira al astro, blanca (la de siempre, con su faceta de luz), y la otra, nieve fría y opaca
 *   (`.cn-sombra`, el mismo tono que la nieve en sombra de la ladera), hasta una arista que baja del pico y se une a la arista
 *   central de la montaña. La bandera y el mojón quedan delante de esa nieve en sombra, nunca contra el cielo.
 * - La roca asoma solo donde la nieve no se sostiene: por el filo oeste, casi a plomo, del cuerno (una franja estrecha) y, bajo el
 *   rellano, por la arista oeste hasta la línea de nieve (`.cn-roca`, con el mismo degradado que la ladera: es la misma roca y por
 *   debajo de la nieve se pierde en ella). Va unida al filo de la silueta y nunca cruza la arista central: no hay islas ni torres.
 * - Dos planos en la nieve en sombra le dan volumen: uno algo más oscuro en la ladera, bajo el rellano (`.cn-pliegue`), y otro más
 *   claro bajo el pico, que recibe la luz del cielo (`.cn-bisel`). Todo en tonos planos, como las facetas de la roca.
 * Todo va recortado por la nieve (`#m-nieve-c`), así que sigue a la altitud cuando `colocar` la cambia. Sin `rnd()`.
 */
const RELLANO_PLANO = [[-10.5, 2.6], [-7.5, 1.5], [11, 2.1], [29, .3], [38, 2.4], [32, 6.1], [18, 7.3], [7, 5.4], [-4.5, 7]];
function cumbre({ e, sx, sy, izq, quiebre, pico, nieve }) {
  const P = ([x, y]) => [sx + x * e, sy + y * e];
  const d = (pts) => `M${pts.map((q) => q.map(f1).join(' ')).join('L')}Z`;
  const q0 = quiebre[0], abajo = (q0[1] - sy) / e;
  // La cara en sombra del cuerno, hasta la arista que baja del pico y se une a la central (lo de más abajo ya es `.nieve-sombra`).
  const sombra = d([P([-60, -70]), P([28.3, -70]), P([28, -39]), P([29, -20]), P([27, 2]), P([18, 11]), q0, P([-60, abajo])]);
  // La roca: el filo oeste del cuerno (la franja se pierde en un punto bajo la cima) y la arista oeste, del rellano a la línea de nieve.
  let roca = d([[-40, 2], [-40, -45], [-1, -28], [1.5, -25.5], [-0.5, -20.5], [-1.5, -15], [-3, -11.5], [-2, -6], [-3.5, -2], [-4, 1.5]].map(P));
  const filo = [P([-15, 5]), ...izq.filter((q) => q[1] > sy + 6 * e && q[1] < sy + nieve.nv * 2.2).sort((a, b) => a[1] - b[1])];
  const anchos = [2.5, 3.6, 6.5, 3.6, 7.5, 4.5, 8]; // (nace fina bajo el canto del rellano)
  roca += d([...filo.map(([x, y]) => [x - 60, y]), ...filo.map(([x, y], i) => [x + anchos[i % anchos.length] * e, y]).reverse()]);
  // El canto del escalón: grueso bajo el mojón, adelgaza hasta nada donde el rellano se pierde en la cara del cuerno.
  const canto = d([[-15, 4.6], [-10.5, 2.6], [-4.5, 7], [7, 5.4], [18, 7.3], [32, 6.1], [38, 2.4], [31.4, 8.2], [16, 11.2], [7.5, 8.2], [1, 9.6], [-5, 10.4], [-9.5, 8], [-12.5, 5.6], [-16, 6.4]].map(P));
  // Planos de hielo en ambas caras. El mismo recorte de nieve los destapa
  // a medida que sube la cuenta, incluso en la película de los ascensos.
  const pliegue = d([[-13, 4], [-70, 96], [-34, 88], [-9, 14]].map(P))
    + d([[14, -22], [16, -17], [15, -7], [10, -9], [12, -13], [7, -20], [12, -17]].map(P))
    + d([[7, 8], [-5, 31], [-1, 27], [-14, 62], [-7, 57], [5, 35], [4, 24], [12, 19]].map(P));
  const bisel = d([[28, -39], [19, -30], [23.5, -19.5], [28, -20.5]].map(P))
    + d([[28, -39], [33, -16], [32, -9], [37, -1], [36, 3], [37, 17], [29, 4], [30, -14]].map(P))
    + d([[34, -10], [42, 15], [41, 20], [46, 32], [41, 27], [47, 49], [34, 24], [37, 18], [33, 7]].map(P))
    + d([[20, 16], [27, 26], [24, 31], [33, 53], [25, 49], [17, 32], [20, 33]].map(P));
  const faceta = d([pico, P([32, -20]), P([34, -12]), P([39, -2]), P([36, -17])])
    + d([[29, -9], [35, 12], [32, 14], [43, 42], [30, 30], [25, 11]].map(P));
  return `<g class="cumbre" clip-path="url(#m-nieve-c)"><path class="cn-sombra" d="${sombra}"/><path class="cn-pliegue" d="${pliegue}"/><path class="cn-bisel" d="${bisel}"/><path class="nieve-faceta" d="${faceta}"/>`
    + `<path class="cn-roca" fill="url(#m-ladera)" d="${roca}"/><path class="cn-canto" d="${canto}"/></g>`;
}

/**
 * Los rellanos (Montaña: campamentos asentados). Cada campamento se asienta en una repisa tallada en la ladera: el suelo (el plano que
 * más luz recibe), el corte de roca que queda detrás (en sombra, con una cara que recibe algo de luz), la roca que lo sostiene por
 * debajo y la sombra que echa sobre la ladera. La repisa sigue hacia fuera, cada vez más fina, hasta donde llega el rótulo del
 * campamento, que se apoya en ella. El sendero pasa por encima. La sombra del hito cae en el suelo, al lado contrario del astro.
 * Es terreno, no un dibujo del campamento: va en coordenadas de la escena, recortado por la silueta, con un trazo por tono para
 * todos los campamentos (pocos nodos) y no se apaga con los campamentos pendientes. En la cumbre, el rellano está tallado en la nieve.
 */
function terrazas(campos, e, sol, [sx, sy]) {
  const t = { sombra: '', pie: '', corte: '', corteLuz: '', muro: '', suelo: '', nieve: '' };
  for (const { p, cima, lado } of campos) {
    if (cima) {
      // La cumbre: el suelo de nieve del rellano (nace en la silueta y se pierde en la cara del cuerno) y la sombra del mojón. Su canto
      // de roca, la cara en sombra del cuerno y la roca del filo van en `cumbre`.
      const d = (pts) => `M${pts.map(([x, y]) => `${f1(sx + x * e)} ${f1(sy + y * e)}`).join('L')}Z`, r = RELLANO_CIMA;
      t.nieve += d(RELLANO_PLANO);
      t.pie += d([[CIMA_X-10, r], [CIMA_X+10, r], [CIMA_X+9-sol*9, r+1.7], [CIMA_X-10-sol*9, r+1.7]]);
      continue;
    }
    const d = (pts) => `M${pts.map(([x, y]) => `${f1(p.x + x * lado * e)} ${f1(p.y + y * e)}`).join('L')}Z`;
    const s = sol * lado; // +1: el astro queda hacia +x (hacia fuera del sendero)
    t.corte += d([[-3, -2.8], [1, -10.5], [9, -15.5], [20, -14], [27, -9], [33, -2.8]]);
    t.corteLuz += s > 0 ? d([[-3, -2.8], [1, -10.5], [9, -15.5], [8, -2.8]]) : d([[20, -14], [27, -9], [33, -2.8], [21, -2.8]]);
    t.suelo += losa(d, -8, REPISA)[0];
    t.muro += losa(d, -8, REPISA)[1];
    t.sombra += d([[-9, 3.4], [-4, 6.6], [10, 7], [24, 6.2], [REPISA + 2, 3.4], [REPISA - 1 - s * 3, 9], [20 - s * 4, 12.5], [4 - s * 4, 12], [-7 - s * 2, 8.4]]);
    t.pie += d([[DH - 6.6, 0.1], [DH + 6.6, 0.1], [DH + 6.6 - s * 13, 2], [DH - 6.6 - s * 13, 2]]);
  }
  return `<path class="tz-sombra" d="${t.sombra}"/><path class="tz-corte" d="${t.corte}"/><path class="tz-corte-luz" d="${t.corteLuz}"/><path class="tz-muro" d="${t.muro}"/>`
    + `<path class="tz-muro" id="m-repisa-m"/><path class="tz-suelo" d="${t.suelo}"/><path class="tz-suelo" id="m-repisa"/>`
    + `<path class="tz-nieve cn-rellano" d="${t.nieve}"/><path class="tz-nieve" clip-path="url(#m-nieve-c)" d="${t.suelo}"/><path class="tz-pie" d="${t.pie}"/>`;
}

/**
 * Una losa de la repisa de un campamento, de `x0` a `x1` (unidades del campamento, hacia fuera del sendero): el plano de arriba y su
 * canto de frente (la cara vertical, en sombra, con el borde de abajo quebrado como roca). Acaba roma, sin punta. `d` pasa los puntos
 * a la escena. La usan `terrazas` (la repisa) y `etiquetar` (el tramo que la alarga bajo el rótulo): mismas alturas, así casan.
 */
const REPISA = 37;
function losa(d, x0, x1) {
  const m = (x0 + x1) / 2;
  return [
    d([[x0, -0.2], [x0 + 5, -2.8], [x1, -2.8], [x1 + 2.4, -0.8], [x1 + 0.6, 1.5], [x0 + 4, 1.8]]),
    d([[x0, -0.2], [x0 + 4, 1.8], [x1 + 0.6, 1.5], [x1 + 2.4, -0.8], [x1 + 1.8, 2], [x1 - 2.5, 3.6], [m + 9, 3.2], [m + 4, 5.4], [m - 4, 4.6], [x0 + 12, 7], [x0 + 6, 5.6], [x0 + 2, 6.6], [x0 - 1, 3.2]]),
  ];
}

// Una corriente avanza de izquierda a derecha. Las hojas comienzan en
// la copa, dibujan dos arcos cortos y desaparecen entre las ramas bajas.
function hojasDelBosque(W, borde, copas) {
  let d = '', luz = '';
  for (let i = 0; i < copas.length; i += Math.max(1, Math.ceil(copas.length / 7))) {
    const { x, y, h } = copas[i];
    const y0 = Math.min(enBorde(borde, x) - 2, y + .42 * h);
    const r = Math.min(h * .15, W * .006, 5);
    const p = (u,v) => `${f1(x + u*r)} ${f1(y0 + v*r)}`;
    d += `M${p(0,0)}Q${p(0,-1)} ${p(1.7,-.9)}Q${p(1.2,.2)} ${p(0,0)}Z`;
    luz += `M${p(1,1.8)}Q${p(1.58,1)} ${p(2.6,2.1)}Q${p(1.3,2.6)} ${p(1,1.8)}Z`;
  }
  return `<g class="brisa-hojas"><path class="brisa-verde" d="${d}"/><path class="brisa-oro" d="${luz}"/></g>`;
}


/**
 * El bosque (idea 109): un pino por compra al pie de la montaña, por delante de los pinos de adorno. Con muchas compras cada
 * pino vale por varias (tope de 60). Usa su propio azar: la forma de la montaña no cambia. El último se planta con una
 * animación corta si la compra es de esta sesión (`plantar`).
 */
function bosque(W, H, bx, compras, plantas, plantar, pts, borde, techo, lg, quebrada, puente) {
  const por = Math.ceil(compras / MAX_PINOS), n = Math.ceil(compras / por);
  const rnd = azar(7);
  // (Campamento 22C) El bosque crece en el borde del llano, al pie de la montaña, detrás del pueblo y del lago (antes era una fila de
  // pinos iguales delante de todo). Cada pino mide lo que deja el sendero por encima (nunca lo toca) y nunca sube al saldo.
  const muestras = [];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [qx, qy] = pts[i], m = Math.max(1, Math.ceil(Math.hypot(qx - ax, qy - ay) / 4));
    for (let j = 0; j <= m; j++) muestras.push([ax + ((qx - ax) * j) / m, ay + ((qy - ay) * j) / m]);
  }
  const hueco = Math.min(H * 0.07, 54);
  const cauce = quebrada?.pts.filter(([x,y]) => Math.abs(enBorde(borde,x) - y) < hueco * .7).map(([x]) => x) ?? [];
  const agua = lg.ancho ? lg.cx : cauce.length ? (Math.min(...cauce) + Math.max(...cauce)) / 2 : lg.cx;
  const claro = lg.ancho ? lg.rx * 2.1 : cauce.length ? Math.min(W * .12, Math.max(...cauce) - Math.min(...cauce) + 22) : 0;
  const focos = ['', '', ''];
  const copas = [];
  const franjas = n < 12 ? 1 : Math.min(Math.ceil(n / 6), Math.max(2, Math.round(W / 85)));
  const anchoFranja = (W - 36 - claro) / franjas;
  const paso = (W - 36 - claro) / n;
  let zona = -1;
  let s = '<g class="bosque" id="m-bosque">';
  for (let i = 0; i < n; i++) {
    // Se reparten por todo el ancho salvo la marca de salida (un pino encima la taparía): el hueco se salta, no se pierde ningún pino.
    // (Campamento 50) En pantallas anchas el lago queda en un claro: su ancho también se salta (los pinos se reparten a sus lados).
    // Los grupos se juntan hacia el centro de la franja y dejan un claro
    // entre dos arboledas. En una pantalla pequeña los árboles son más finos.
    const posicion = (i + .5 + (rnd() - .5) * .8) * paso;
    const centro = (Math.floor(posicion / anchoFranja) + .5) * anchoFranja;
    const u = franjas === 1 ? posicion : posicion * .78 + centro * .22;
    const x1 = u < bx - 18 ? u : u + 36, x = claro && x1 > agua - claro / 2 ? x1 + claro : x1;
    const yb = enBorde(borde, x) + 3 + rnd() * 5;
    const { semilla, porte } = plantas[i] ?? { semilla: i, porte: 'adulto' };
    const crecimiento = porte === 'brote' ? .72 : porte === 'joven' ? .88 : 1;
    const densidad = Math.min(1, paso / 21);
    let a = hueco * (.46 + rnd() * .65) * crecimiento * (.64 + .36 * densidad);
    const an0 = a * 0.36;
    for (const [mx, my] of muestras) if (Math.abs(mx - x) < an0 + 5 && my < yb) a = Math.min(a, yb - my - 7);
    // El tablero pertenece al plano medio, que se amplía un 5 % desde
    // el centro. Dejar libre la vía incluso al inclinar el dispositivo.
    if (puente && x < puente.tunel + 32 * puente.k + 16) {
      const riel = puente.via + (puente.via - H / 2) * .05;
      a = Math.min(a, yb - riel - 3 - semilla % 5);
    }
    a = Math.max(6, Math.min(a, yb - techo - 8));
    const an = a * (.21 + .115 * densidad + .024 * Math.sin(semilla));
    const nuevo = plantar && i === n - 1 ? ' pino-nuevo' : '';
    // (Navidad) Uno de cada dos pinos lleva foquitos: tres, en zigzag, de colores que se alternan.
    if (i % 2 === 0 && a > 12) for (const [t, dx] of [[0.32, -0.5], [0.56, 0.42], [0.8, -0.3]]) focos[(i + Math.round(t * 10)) % 3] += `M${f1(x + dx * an * (1 - t * 0.6))} ${f1(yb - a * (1 - t) - 1)}h0.01`;
    // El patrón sigue a la compra al rotar el aparato. Hasta tres grupos
    // contiguos comparten el vaivén, independientemente del tamaño del libro.
    const z = Math.min(2, Math.floor(x * 3 / W));
    if (z !== zona) {
      s += `${zona < 0 ? '' : '</g>'}<g class="pinar-brisa brisa-${z}">`;
      zona = z;
    }
    copas.push({ x, y: yb - a, h: a });
    const ramas = (lado) => {
      const puntos = [], pisos = 4 + semilla % 3;
      for (let j = 0; j < pisos; j++) {
        const t = j / (pisos - 1);
        const r = (0.32 + t * 0.65) * (0.82 + 0.18 * Math.sin(semilla * 13 + j * 3.4 + lado));
        const y = 0.72 - t * 0.63 + lado * 0.018;
        puntos.push([lado * r * 0.71, y + 0.092], [lado * r, y], [lado * r * 0.55, y + 0.04], [lado * r * 0.64, y], [lado * 0.12, y + 0.085]);
      }
      return [...puntos, [lado * 0.083, 0]];
    };
    const copa = [[0, 1], ...ramas(1), ...ramas(-1).reverse()];
    s += `<path class="pino-2 pino-${porte}${semilla % 3 === 1 ? ' pino-2b' : ''}${nuevo}" d="M${copa.map(([dx, dy]) => `${f1(x + dx * an)} ${f1(yb - dy * a)}`).join('L')}Z"/>`;
  }
  return `${s}</g></g>${hojasDelBosque(W, borde, copas)}<g class="v-navidad nav-bosque">${focos.map((d, i) => `<path class="nb-foco nb-${i}" d="${d}"/>`).join('')}</g>`;
}

/** La luna-moneda (idea 45): tres toques seguidos a la luna y por un instante es una moneda ₿ con su fase. Solo de noche, solo con el puntero. */
const tocaLuna = new WeakSet();
function instalarMoneda(host) {
  if (tocaLuna.has(host)) return;
  tocaLuna.add(host);
  let n = 0, t0 = 0;
  host.addEventListener('click', (e) => {
    const luna = e.target.closest?.('.luna');
    if (!luna || document.documentElement.dataset.cielo !== 'noche') return;
    const ahora = Date.now();
    n = ahora - t0 < 1200 ? n + 1 : 1;
    t0 = ahora;
    if (n < 3) return;
    n = 0;
    luna.classList.add('moneda');
    setTimeout(() => luna.classList.remove('moneda'), sinMovimiento() ? 1400 : 2600); // (39b) 2.6 s, como su animación
  });
}

/**
 * Árboles de honor (idea 52): la compra n.º 100 planta un ceibo, la 500 un amate y la 1,000 un maquilishuat, más grandes que los
 * pinos y en sitios fijos entre ellos (sin azar: la forma de la montaña y del bosque no cambia). Formas sencillas, de dos o tres
 * piezas; el color sale del CSS.
 */
function arbolesHonor(W, H, bx, compras, plantar, pts, solX, evitar = [], borde = null) {
  // (22C) Con la franja del valle delante (teléfono y tablet altos), los árboles de honor crecen al pie de la montaña, en el borde del
  // llano, con el bosque (más chicos: están más lejos), y no delante del pueblo ni del lago.
  const ybDe = (x) => (borde ? enBorde(borde, x) + 8 : H * 0.955), escala = borde ? 0.72 : 1;
  // ¿Pasa el sendero por la caja de un árbol de ancho `a` y alto `h` centrado en x? (se mira cada tramo del zigzag a trozos)
  const tapa = (x, a, h) => pts.some(([x1, y1], i) => i && [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].some((k) => {
    const px = pts[i - 1][0] + (x1 - pts[i - 1][0]) * k, py = pts[i - 1][1] + (y1 - pts[i - 1][1]) * k;
    return Math.abs(px - x) < a && py > ybDe(x) - h - 6 && py < ybDe(x) + 4;
  }));
  const usados = [], cajas = [];
  let s = '';
  // Tamaño: por la altura de la escena, sin pasar de lo que cabe a lo ancho (en el teléfono la escena es alta y estrecha).
  // `a` es media copa: el ceibo es una sombrilla ancha, el maquilishuat una copa rala y estrecha.
  const base = Math.min(H, W * 1.3);
  for (const tipo of arbolesDe(compras)) {
    const h = base * escala * (tipo === 'ceibo' ? 0.15 : tipo === 'amate' ? 0.12 : 0.115), a = h * (tipo === 'ceibo' ? 0.75 : tipo === 'amate' ? 0.64 : 0.42);
    // Primero los sitios de siempre (de derecha a izquierda); si ninguno está libre, cualquier otro hueco del pie que no pise el
    // sendero ni otro árbol; y si tampoco, el que quede más lejos de los demás.
    const sitios = [0.88, 0.7, 0.54, 0.38, 0.22, 0.1, 0.94, 0.8, 0.62, 0.46, 0.3, 0.16, 0.05].map((f) => W * f).filter((c) => c > a * 0.6 && c < W - a * 0.6 && Math.abs(c - bx) > a + 12);
    const lejos = (c) => Math.min(Infinity, ...usados.map(([u, au]) => Math.abs(u - c) - (a + au) * 0.9));
    const libreValle = (c) => !evitar.some((b) => b[0] < c + a && b[2] > c - a && b[3] > ybDe(c) - h && b[1] < ybDe(c)); // (campamento 22) ni el camino real ni el árbol del primer día (22C: ni el pueblo ni el lago)
    const x = sitios.find((c) => !tapa(c, a, h) && lejos(c) > 0 && libreValle(c)) ?? sitios.find((c) => !tapa(c, a, h) && lejos(c) > 0) ?? sitios.find((c) => lejos(c) > 0) ?? [...sitios].sort((p, q) => lejos(q) - lejos(p))[0] ?? W * 0.9;
    usados.push([x, a]);
    const yb = ybDe(x);
    cajas.push([x - a, x + a, yb - h]);
    const nuevo = plantar && ((tipo === 'ceibo' && compras === 100) || (tipo === 'amate' && compras === 500) || (tipo === 'maquilishuat' && compras === 1000)) ? ' pino-nuevo' : '';
    s += `<g class="arbol-honor ${tipo}${nuevo}">${arbolHonor(tipo, x, yb, h, solX >= x ? 1 : -1)}</g>`;
  }
  return { svg: s, cajas };
}

/**
 * Dónde cuelga el papel picado: el primer sitio de la lista que no cruza el sendero ni un árbol de honor. Al pie de la escena, por
 * encima del botón «Anotar» en el teléfono y la tablet y lejos de los rótulos (que van más arriba). Devuelve [x1, x2, y, escala, estacas].
 */
function sitioPapel(W, H, by, pts, cajas) {
  const acostado = H <= 520 && W >= H * 1.5 && W < 1100; // teléfono acostado: «Anotar» va abajo a la izquierda, solo cabe a la derecha
  const opciones = acostado ? [[0.74, 0.97, by - 64, 1], [0.56, 0.78, by - 50, 1]] : W < 700 ? [[0.6, 0.96, by - 66, 1], [0.04, 0.36, by - 78, 1]]
    : W < 1100 ? [[0.66, 0.94, by - 84, 1.2], [0.04, 0.3, by - 92, 1.2], [0.45, 0.7, by - 70, 1.2]]
      : [[0.64, 0.8, H * 0.8, 1.5], [0.83, 0.97, H * 0.82, 1.5], [0.02, 0.17, H * 0.87, 1.5]];
  const libre = ([f1x, f2x, y, k]) => {
    const x1 = W * f1x, x2 = W * f2x, y2 = y + 34 * k;
    const camino = pts.some(([px, py], i) => i && [0, 0.25, 0.5, 0.75, 1].some((t) => {
      const qx = pts[i - 1][0] + (px - pts[i - 1][0]) * t, qy = pts[i - 1][1] + (py - pts[i - 1][1]) * t;
      return qx > x1 - 6 && qx < x2 + 6 && qy > y - 14 && qy < y2 + 10;
    }));
    return !camino && cajas.every(([a, b, top]) => b < x1 - 6 || a > x2 + 6 || top > y2);
  };
  // En vertical, por encima del lago y bajo el primer número.
  // Evita que la cinta cruce un rótulo en las subidas cortas.
  if(!acostado&&W<700)opciones.unshift([.71,.98,by-36,.8]);
  const o = opciones.find(libre);
  if (o) return [W * o[0], W * o[1], o[2], o[3], true];
  // Sin un sitio libre (muchos árboles de honor): el cordel va de la copa de un árbol a la del siguiente, sin estacas.
  const [c1, c2] = [...cajas].sort((p, q) => p[0] - q[0]).slice(-2);
  if (c2 && W >= 700 && !acostado) { const xa = (c1[0] + c1[1]) / 2, xb = (c2[0] + c2[1]) / 2; return [Math.min(xa, xb), Math.max(xa, xb), Math.max(c1[2], c2[2]) + 6, opciones[0][3], false]; }
  return acostado ? null : [W * opciones[0][0], W * opciones[0][1], opciones[0][2], opciones[0][3], true];
}

// Tarjeta de cada campamento (idea 72). Los botones son transparentes, de 48 px, y viven FUERA del SVG (que es role="img"):
// dentro de una imagen no podrían tener nombre ni foco. La tarjeta y los botones se rehacen con cada dibujo.
const TOQUE = 48;
let abierta = null;
// La ruta y la luz naranja siguen al saldo actual. La fecha corresponde
// a la primera llegada, incluso si el libro ya bajó de ese campamento.
function detalleCampamento(m, sats, fecha, cima) {
  const t = textoCampamento(m, sats, fecha, cima, estado.libro);
  if (!t.alcanzado && fecha) t.texto = `Primera llegada el ${fechaLarga(fecha)}. ${t.texto}`;
  return t;
}
function banderas(host, campos, W, H) {
  const { sats, fechas } = estado;
  const caja = host.parentElement?.querySelector('#m-banderas');
  if (!caja) return;
  estado.caja = caja;
  // De arriba abajo: el orden de tabulación es el visual.
  const botones = [...campos].sort((a, b) => a.p.y - b.p.y).map(({ m, p, cima, lado }) => {
    const t = detalleCampamento(m, sats, fechas[m] ?? null, cima);
    if (fechas[m]) host.querySelector(`.campo[data-m="${m}"]`)?.classList.add('visitado');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'm-bandera';
    b.dataset.m = String(m);
    b.dataset.refugio = refugioDeHito(m);
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'm-tarjeta');
    b.setAttribute('aria-label', `${t.titulo}. ${nombreRefugio(b.dataset.refugio)}. ${t.texto}`);
    const e = estado.ec || 1;
    b.style.left = `${f1(Math.min(Math.max(p.x + (cima ? CIMA_X : DH * lado) * e - TOQUE / 2, 0), W - TOQUE))}px`;
    b.style.top = `${f1(Math.min(Math.max(p.y - TOQUE / 2 - (cima ? 14 : 15) * e, 0), H - TOQUE))}px`;
    b.addEventListener('click', () => (abierta === m ? cerrarTarjeta() : abrirTarjeta(m)));
    return b;
  });
  // Si cambia el tamaño al volver del mapa, conservar el botón que tiene
  // foco y el diálogo anidado. Recalcular la posición con el nuevo relieve.
  const anterior = caja.querySelector('#m-tarjeta:not([hidden])');
  if (anterior && abierta !== null && campos.some(c => c.m === abierta)) {
    const y = anterior.scrollTop;
    for (const b of caja.querySelectorAll('.m-bandera')) b.remove();
    anterior.before(...botones);
    abrirTarjeta(abierta);
    anterior.scrollTop = y;
    return;
  }
  const tarjeta = document.createElement('div');
  tarjeta.className = 'm-tarjeta';
  tarjeta.id = 'm-tarjeta';
  tarjeta.setAttribute('role', 'group');
  tarjeta.hidden = true;
  // El letrero cercano puede compartir esta caja. Mantener su nodo
  // conserva su listener y permite volver del mapa al cambiar de tamaño.
  for (const viejo of caja.querySelectorAll(':scope > :is(.m-bandera,.m-tarjeta)')) viejo.remove();
  caja.append(...botones, tarjeta);
  abierta = null;
}

// Solo la primera visita crea el refugio y sus botones. Ninguna pieza
// de su paisaje forma parte de la apertura normal de la montaña.
function prepararTarjeta(tarjeta,caja) {
  tarjeta.setAttribute('aria-labelledby','m-tarjeta-t');
  tarjeta.setAttribute('aria-describedby','m-tarjeta-p');
  tarjeta.innerHTML = `<div class="m-ruta">
    <button type="button" id="m-bajar" class="m-salto-hito"></button>
    <span id="m-puesto" aria-live="polite" aria-atomic="true"><strong></strong><span></span></span>
    <button type="button" id="m-subir" class="m-salto-hito"></button>
    <button type="button" class="m-tarjeta-x" aria-label="Cerrar campamento"><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="m4 4 12 12M16 4 4 16"/></svg></button>
  </div>
  <div class="m-refugio" aria-hidden="true"><div class="m-lugar"></div><span class="m-falta"><i></i></span></div>
  <b id="m-tarjeta-t"></b><p id="m-tarjeta-p"></p>
  <button type="button" id="m-interior" aria-haspopup="dialog">
    <i class="ci" aria-hidden="true"></i>
    <span></span>
  </button>
  <button type="button" id="m-revivir" hidden><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M4 2 16 9 4 16Z"/></svg>Revivir la llegada</button>
  <p class="m-mensaje" id="m-mensaje" hidden></p><small class="m-mensaje-nota" id="m-mensaje-nota" hidden></small><button type="button" class="m-firmas" id="m-firmas" hidden><svg class="ico" aria-hidden="true" focusable="false"><use href="#i-libro"/></svg><span class="m-firmas-t"><span class="m-firmas-k">Libro de cumbre</span><span class="m-firmas-r" id="m-firmas-r"></span></span></button><button type="button" class="m-tarjeta-escribir" id="m-escribir" hidden></button>`;
  for (const b of tarjeta.querySelectorAll('.m-salto-hito')) {
    b.addEventListener('click',()=>{
      const m = Number(b.dataset.hito);
      if (!m || abierta===null) return;
      abrirTarjeta(m);
      (b.disabled ? tarjeta.querySelector(b.id==='m-subir'?'#m-bajar':'#m-subir') : b).focus({preventScroll:true});
    });
  }
  tarjeta.querySelector('#m-interior').addEventListener('click', e => {
    if (abierta === null) return;
    e.currentTarget.focus({preventScroll:true});
    document.dispatchEvent(new CustomEvent('libro:refugio', {detail:{ m:abierta, fecha:estado.fechas[abierta] }}));
  });
  tarjeta.querySelector('#m-revivir').addEventListener('click',()=>{
    const m = abierta;
    if (m===null || !estado.fechas[m] || estado.sats<m) return;
    const desde = caja.querySelector(`.m-bandera[data-m="${m}"]`);
    cerrarTarjeta();
    document.dispatchEvent(new CustomEvent('libro:llegada',{detail:{fecha:estado.fechas[m],desde}}));
  });
  tarjeta.querySelector('.m-tarjeta-x').addEventListener('click', () => cerrarTarjeta(true));
  // El dueño escribe o cambia el mensaje de la bandera: la montaña solo avisa (mensajes.js abre el cuadro).
  tarjeta.querySelector('#m-escribir').addEventListener('click', () => { if (abierta !== null) document.dispatchEvent(new CustomEvent('libro:mensaje', { detail: { hito: abierta } })); });
  // El libro de cumbre (campamento 19): leer y firmar es de toda la familia; firmas.js abre el libro (la montaña solo avisa).
  tarjeta.querySelector('#m-firmas').addEventListener('click', () => {
    if (abierta === null) return;
    document.dispatchEvent(new CustomEvent('libro:firmas', { detail: { hito: abierta, alcanzado: estado.sats >= abierta } }));
  });
}

function abrirTarjeta(m) {
  const { caja, campos, sats, fechas, H } = estado;
  const campo = campos.find((x) => x.m === m);
  const tarjeta = caja?.querySelector('#m-tarjeta');
  if (!campo || !tarjeta) return;
  if (!tarjeta.firstElementChild) prepararTarjeta(tarjeta,caja);
  const t = detalleCampamento(m, sats, fechas[m] ?? null, campo.cima);
  const refugio = refugioDeHito(m);
  tarjeta.dataset.refugio = refugio;
  tarjeta.querySelector('#m-interior i').className = `ci ci-${refugio}`;
  tarjeta.querySelector('#m-interior span').textContent = 'Visitar ' + nombreRefugio(refugio).toLowerCase();
  tarjeta.querySelector('#m-tarjeta-t').textContent = t.titulo;
  tarjeta.querySelector('#m-tarjeta-p').textContent = t.texto;
  tarjeta.dataset.estado = t.alcanzado ? 'alcanzado' : fechas[m] ? 'regreso' : 'futuro';
  // (500) El lugar, en foto: el refugio con los tres de la montaña, de día o de noche. Lo que falta para llegar, en su raya.
  const fecha = fechas[m] ?? null, lugar = tarjeta.querySelector('.m-lugar');
  lugar.className = `m-lugar foto-firma-${refugio}-${document.documentElement.dataset.cielo === 'noche' ? 'noche' : 'dia'}`;
  tarjeta.querySelector('.m-falta').hidden = tarjeta.dataset.estado !== 'futuro';
  tarjeta.querySelector('.m-falta i').style.transform = `scaleX(${Math.min(1, Math.max(0, sats / m)).toFixed(4)})`;
  const puestos = campos.map(x=>x.m).sort((a,b)=>a-b);
  const indice = puestos.indexOf(m);
  const vecino = (id,hito,etiqueta)=>{
    const b = tarjeta.querySelector(id);
    b.disabled = !hito;
    b.dataset.hito = hito || '';
    b.textContent = hito ? rotuloHito(hito) : '';
    b.setAttribute('aria-label',hito ? etiqueta+nombreHito(hito) : 'Fin del recorrido');
  };
  vecino('#m-bajar',puestos[indice-1],'Bajar a ');
  vecino('#m-subir',puestos[indice+1],'Subir a ');
  tarjeta.querySelector('#m-puesto strong').textContent = rotuloHito(m);
  tarjeta.querySelector('#m-puesto span').textContent = puestos.length === 1 ? (fecha?'De vuelta':'Primera meta') : `${indice+1} de ${puestos.length}`;
  tarjeta.querySelector('#m-revivir').hidden = !(t.alcanzado && fecha && estado.primera && estado.primera<hoyISO());
  // El mensaje del dueño en esa bandera (15A): lo ven todos cuando el campamento ya se alcanzó; antes llega sellado (sin texto).
  const msg = (estado.mensajes ?? []).find((x) => x.hito === m);
  const pM = tarjeta.querySelector('#m-mensaje'), bE = tarjeta.querySelector('#m-escribir');
  pM.hidden = !msg;
  pM.dataset.sellado = msg?.sellado ? '1' : '';
  pM.textContent = !msg ? '' : msg.sellado ? 'Hay un mensaje esperándote en este campamento.' : msg.texto;
  // El dueño ve el de un campamento por alcanzar: la aclaración va aparte (fuera de la cita).
  const nota = tarjeta.querySelector('#m-mensaje-nota');
  nota.hidden = !(msg && !msg.sellado && !t.alcanzado);
  nota.textContent = nota.hidden ? '' : 'Se revelará a los demás cuando lleguen a este campamento.';
  bE.hidden = !estado.puedeEscribir;
  bE.textContent = msg ? 'Cambiar el mensaje' : 'Escribir un mensaje';
  pintarFirmasTarjeta(m);
  tarjeta.style.setProperty('--cx', `${f1(campo.p.x)}px`);
  tarjeta.hidden = false;
  tarjeta.scrollTop = 0;
  // Sin depender del zoom de entrada. Si la cita es larga el contenido
  // se desliza dentro de la ficha, con la navegación siempre al alcance.
  const alto = tarjeta.offsetHeight, limite = H - 102 - alto;
  const bajo = campo.p.y + 18, sobre = campo.p.y - 46 - alto;
  const y = bajo<=limite || sobre<8 ? bajo : sobre;
  tarjeta.style.top = `${f1(Math.max(8,Math.min(y,limite)))}px`;
  aUnLado(tarjeta);
  caja.querySelectorAll('.m-bandera').forEach((b) => b.setAttribute('aria-expanded', String(Number(b.dataset.m) === m)));
  abierta = m;
  if (caja.querySelector('.m-bandera:focus-visible')) tarjeta.querySelector('.m-tarjeta-x').focus({preventScroll:true});
}

/**
 * (877) En la computadora, la ficha se abre a un lado y deja ver la montaña: a la derecha de las banderas y de «Tú», o a la izquierda si ahí tapa menos. No pisa
 * el saldo, el precio, la meta ni la barra, y al pasar de un campamento a otro se queda en su sitio. En el teléfono y la tablet, donde siempre.
 */
const DE_LADO = matchMedia('(min-width: 1100px) and (min-height: 560px)');
function aUnLado(tarjeta) {
  tarjeta.style.left = tarjeta.style.maxHeight = '';
  if (!DE_LADO.matches) return;
  const escena = tarjeta.closest('.escena'), suelo = tarjeta.parentElement.getBoundingClientRect(), w = tarjeta.offsetWidth, alto = tarjeta.offsetHeight;
  const enEscena = (rs) => rs.filter((b) => b.width && b.height).map((b) => [b.left - suelo.left, b.top - suelo.top, b.right - suelo.left, b.bottom - suelo.top]);
  const cajas = (q) => enEscena([...document.querySelectorAll(q)].map((n) => n.getBoundingClientRect()));
  // Del saldo cuentan sus letras: su caja llega hasta la montaña aunque la cifra sea corta.
  const letras = [], hilo = document.createTreeWalker(escena.querySelector(':scope > .saldo'), NodeFilter.SHOW_TEXT), renglon = document.createRange();
  while (hilo.nextNode()) { renglon.selectNodeContents(hilo.currentNode); letras.push(renglon.getBoundingClientRect()); }
  const subida = cajas('.m-bandera:not([hidden]), .v3-tu:not([hidden]), .escena .yo-txt'), fijas = [...enEscena(letras), ...cajas('.escena > .cima, #cotizacion, #m-parada, #pestanas, #minicab')];
  if (!subida.length) return;
  // Lo que se ve de la escena, por si la página ya se deslizó.
  const vista = [Math.max(0, -suelo.top) + 12, Math.min(suelo.height, innerHeight - suelo.top) - 12], cumbre = Math.min(...subida.map((b) => b[1]));
  const mejor = [Math.max(...subida.map((b) => b[2])) + 30, Math.min(...subida.map((b) => b[0])) - 30 - w].flatMap((quiere) => {
    const x = Math.min(Math.max(quiere, 16), suelo.width - w - 16), cruza = ([x0, , x1]) => x0 < x + w + 8 && x1 > x - 8;
    let [de, a] = vista;
    for (const f of fijas) if (cruza(f)) { if (f[1] + f[3] < vista[0] + vista[1]) de = Math.max(de, f[3] + 12); else a = Math.min(a, f[1] - 12); }
    // A la altura de la cumbre; o, si «Tú» o una bandera están de ese lado, por debajo de ellos.
    const todo = Math.min(alto, a - de), desde = [Math.max(de, Math.min(cumbre, a - todo)), ...subida.filter(cruza).map((b) => Math.max(de, b[3] + 14))];
    return desde.map((y) => {
      const h = Math.min(alto, a - y);
      return { x, y, h, tapa: h < 260 ? 99 : 1 - h / alto + subida.filter((b) => cruza(b) && b[1] < y + h && b[3] > y).length };
    });
  }).reduce((a, b) => (b.tapa < a.tapa - 0.01 ? b : a));
  if (mejor.tapa > 98) return;
  tarjeta.style.left = `${f1(mejor.x)}px`;
  tarjeta.style.top = `${f1(mejor.y)}px`;
  if (mejor.h < alto) tarjeta.style.maxHeight = `${f1(mejor.h)}px`;
}

/**
 * El libro de cumbre en la tarjeta (campamento 19): quién firmó y qué se puede hacer. Sale en un campamento al que el libro ya llegó o, si
 * el saldo bajó después, cuando ya tiene firmas (se pueden leer). La cumbre no tiene libro: nunca se alcanza (al llegar, la montaña sube).
 */
function pintarFirmasTarjeta(m) {
  const b = estado?.caja?.querySelector('#m-firmas');
  if (!b) return;
  const fs = firmasDe(estado.firmas, m), alcanzado = estado.sats >= m;
  b.hidden = !(alcanzado || fs.length);
  if (b.hidden) return;
  b.querySelector('#m-firmas-r').textContent = `${textoFirmantes(fs)} · ${accionFirmas(fs, alcanzado)}`;
}
/** Firmas nuevas (alguien firmó, o llegó la actualización de cada minuto): se pintan en la tarjeta abierta sin redibujar la montaña. */
export function actualizarFirmas(firmas) {
  if (!estado) return;
  estado.firmas = firmas;
  if (abierta !== null) pintarFirmasTarjeta(abierta);
}

function cerrarTarjeta(devolverFoco = false) {
  const caja = estado?.caja;
  if (abierta === null || !caja) return;
  const m = abierta;
  abierta = null;
  const tarjeta = caja.querySelector('#m-tarjeta');
  if (tarjeta) tarjeta.hidden = true;
  caja.querySelectorAll('.m-bandera').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  if (devolverFoco) caja.querySelector(`.m-bandera[data-m="${m}"]`)?.focus();
}

// Se cierra con Esc o tocando en otro sitio. Se instala una sola vez (los botones sí se rehacen con cada dibujo).
let cierreInstalado = false;
function instalarCierre() {
  if (cierreInstalado) return;
  cierreInstalado = true;
  // Con un cuadro abierto encima (escribir el mensaje, el libro de cumbre) la tarjeta se queda: al cerrarlo, el foco vuelve a su botón. Tocar
  // el aviso de abajo («Deshacer» una firma) tampoco la cierra.
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierta !== null && !document.querySelector('dialog[open]')) { e.preventDefault(); cerrarTarjeta(true); } });
  document.addEventListener('pointerdown', (e) => { if (abierta !== null && !e.target.closest?.('.m-bandera, .m-tarjeta, dialog, #aviso')) cerrarTarjeta(); });
}

/**
 * Dos detalles de ambiente por campamento (solo con todos los efectos; el CSS decide cuál se ve):
 * humo en los ya alcanzados y una fogata que parpadea en el siguiente. Pequeños y al pie de la bandera, lejos de la etiqueta.
 */
/**
 * Mide un trazo hecho de rectas y curvas cuadráticas sin preguntar al navegador: lo aplana en una polilínea fina (24 pasos por
 * curva) con su longitud acumulada y devuelve `(l) => { x, y }`, el punto a esa distancia del inicio (búsqueda binaria e
 * interpolación). `largo` es la longitud que da el navegador: la tabla se escala a ella, así las distancias coinciden con las
 * de `stroke-dasharray`. El error frente a `getPointAtLength` es de centésimas de píxel.
 */
function medidor(inicio, tramos, largo) {
  const xs = [inicio[0]], ys = [inicio[1]], ls = [0];
  const hasta = (x, y) => { const i = xs.length - 1; ls.push(ls[i] + Math.hypot(x - xs[i], y - ys[i])); xs.push(x); ys.push(y); };
  for (const t of tramos) {
    if (t.length === 2) { hasta(t[0], t[1]); continue; }
    const x0 = xs[xs.length - 1], y0 = ys[ys.length - 1], [cx, cy, x1, y1] = t;
    for (let k = 1; k <= 24; k++) { const u = k / 24, v = 1 - u; hasta(v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1); }
  }
  const n = xs.length - 1, total = ls[n] || 1, escala = total / (largo || total);
  return (l) => {
    const d = Math.min(total, Math.max(0, (Number(l) || 0) * escala));
    let lo = 0, hi = n;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ls[m] <= d) lo = m; else hi = m; }
    const f = (d - ls[lo]) / ((ls[hi] - ls[lo]) || 1);
    return { x: xs[lo] + (xs[hi] - xs[lo]) * f, y: ys[lo] + (ys[hi] - ys[lo]) * f };
  };
}

/**
 * Peldaños y piedras del sendero (paisaje, sin azar: la posición sale de la distancia recorrida). Un peldaño atraviesa la tierra
 * cada tanto y, alternando a cada lado del borde, una piedra pequeña; el ancho sigue a la perspectiva del camino.
 */
function detalleSendero(caja, camino, L, by, sy, abajo, arriba) {
  if (!caja) return;
  let s = '', peldanos = ''; // (30, idea 20) todos los peldaños en un solo trazo: no se tocan y no se mueven
  for (let d = 22, i = 0; d < L - 10; d += 17, i++) {
    const a = camino.getPointAtLength(d), b = camino.getPointAtLength(Math.min(L, d + 1.5));
    const dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
    const f = Math.min(1, Math.max(0, (by - a.y) / ((by - sy) || 1)));
    const w = (abajo + (arriba - abajo) * f) / 2;
    peldanos += `M${f1(a.x - nx * w * 0.8)} ${f1(a.y - ny * w * 0.8)}L${f1(a.x + nx * w * 0.8)} ${f1(a.y + ny * w * 0.8)}`;
    if (i % 3 === 1) {
      const lado = i % 2 ? 1 : -1, r = 1.2 + (i % 4) * 0.35 + (1 - f) * 0.8;
      s += elipseD(a.x + nx * (w + 2.6) * lado, a.y + ny * (w + 2.6) * lado, r * 1.3, r);
    }
  }
  caja.innerHTML = (peldanos ? `<path class="peldano" d="${peldanos}"/>` : '') + (s ? `<path class="piedra" d="${s}"/>` : '');
}

/**
 * Huellas del tramo recorrido, hasta donde estás. Solo con todos los efectos. (Campamento 31) Son huellas de oso —una almohadilla y
 * tres deditos, alternando a cada lado del sendero cada 20 px— y van todas en un solo trazo (antes, un círculo por huella); `data-n`
 * dice cuántas son.
 */
function huellas(l) {
  const { camino, host } = estado;
  const caja = host.querySelector('#m-huellas');
  if (!caja) return;
  let dd = '', n = 0;
  const circ = (cx, cy, r) => `M${f1(cx - r)} ${f1(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  for (let d = 16, i = 0; d < l - 14; d += 20, i++) {
    const a = camino.getPointAtLength(d), b = camino.getPointAtLength(d + 1.5);
    const dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, lado = i % 2 ? 1 : -1;
    const x = a.x - uy * 2.4 * lado, y = a.y + ux * 2.4 * lado;
    // Los deditos, por delante (hacia donde se sube) y abiertos; la almohadilla, detrás.
    dd += circ(x - ux * 0.5, y - uy * 0.5, 1) + [-0.9, 0, 0.9].map((t) => circ(x + ux * 1.2 - uy * t, y + uy * 1.2 + ux * t, 0.42)).join('');
    n++;
  }
  caja.dataset.desde=String(performance.now());
  caja.innerHTML = n ? `<path class="huellas-oso" data-n="${n}" d="${dd}"/>` : '';
}

// Un tramo largo del sendero puede volver casi al mismo punto. Contar
// el abrigo y la mochila de los dos osos, además de los refugios.
function sitioEco(p, yo, campos, ec, W, base) {
  const c = cajaTu(ec), margen = 9;
  const libres = campos.map(campo => cajaCampamento(campo, ec));
  const cabe = ({x, y}) => {
    if (Math.abs(x - yo.x) < c.w + margen && Math.abs(y - yo.y) < c.h + margen) return false;
    const a = x + c.x - 2, b = y + c.y - 2, d = a + c.w + 4, e = b + c.h + 4;
    return a > 3 && d < W - 3 && e < base + 4 &&
      !libres.some(t => a < t.x + t.w && d > t.x && b < t.y + t.h && e > t.y);
  };
  if (cabe(p)) return p;
  const lado = p.x < yo.x ? -1 : 1;
  for (let d = 6; d <= 54; d += 3) {
    for (const [dx, dy] of [[lado,0],[-lado,0],[.7*lado,.7],[-.7*lado,.7],[0,1]]) {
      const q = {x:p.x+d*dx, y:p.y+d*dy};
      if (cabe(q)) return q;
    }
  }
  return p;
}

function cajaCampamento({ m, p, cima, lado }, e) {
  return cima ? { x: p.x + 8 * e, y: p.y - 33 * e, w: 33 * e, h: 40 * e, m }
    : { x: p.x + (lado < 0 ? -38 : 3) * e, y: p.y - 38 * e, w: 35 * e, h: 42 * e, m };
}

/** Etiquetas sin choques: a la derecha de la bandera; si choca o se sale, a la izquierda; si sigue, se oculta. */
function etiquetar(yo, sats = estado.sats) {
  const { campos, W, host } = estado;
  // (Campamento D) En la pantalla grande a 1080p los rótulos crecen (`--rotulo-k` en styles.css: de 16 a 26 px) y sus cajas con ellos.
  // `kr` es el de los campamentos y las etapas (16 px de base); «Tú» y «Vamos aquí» (14 px en la app) crecen hasta lo mismo (`kyo`).
  const kr = estado.escalaTexto, kyo = kr > 1 ? (kr * 16) / 14 : 1;
  // Cada campamento (mástil, banderín y tienda) y el punto de «Tú» ocupan su sitio: ninguna etiqueta se les encima.
  const e = estado.ec || 1;
  const cajas = campos.map(campo => cajaCampamento(campo, e));
  if (estado.franjaTren) cajas.push({ ...estado.franjaTren, w: estado.franjaTren.w + 3 });
  if (estado.cartel) { const [x, y, x1, y1] = estado.cartel; cajas.push({ x, y, w: x1 - x, h: y1 - y }); } // (697) el letrero del prado
  if (W < 1100 && estado.techo && !estado.c.lago) {
    cajas.push({ x: 0, y: estado.techo, w: 174, h: estado.H < 625 ? 30 : 40 });
  }
  // En horizontal la guirnalda también puede quedar al lado del eco.
  if (estado.papel) {
    const [x, y, x1, y1] = estado.papel;
    cajas.push({ x, y, w: x1 - x, h: y1 - y });
  }
  // (Campamento 31) «Tú» es un osito: ocupa su caja, de la mochila al palito y de las orejas a los pies (más 2 px de aire).
  const tb = cajaTu(estado.ec || 1);
  cajas.push({ x: yo.x + tb.x - 2, y: yo.y + tb.y - 2, w: tb.w + 4, h: tb.h + 4 });
  if (estado.eco) {
    const { p, asiento } = estado.eco;
    cajas.push({ x: asiento.x + tb.x - 1, y: asiento.y + tb.y - 1, w: tb.w + 2, h: tb.h + 2 });
    if (p !== asiento) cajas.push({ x: p.x - 5, y: p.y - 2, w: 10, h: 4 });
  }
  // (Campamento D) En la pantalla grande el saldo (la cifra y su unidad) también ocupa su sitio: ningún rótulo se le acerca a menos de
  // 20 px (los 8 de aire de la regla y los 12 que se corre contra el quemado: tv.js, `derivaTele`).
  if (document.documentElement.dataset.tv === '1') {
    const base = host.getBoundingClientRect(), q = [host.ownerDocument.querySelector('#s-sats .od-num'), host.ownerDocument.getElementById('s-unidad')].map((x) => x?.getBoundingClientRect()).filter((r) => r?.width);
    if (q.length) {
      const raiz = getComputedStyle(document.documentElement), dx = Number.parseFloat(raiz.getPropertyValue('--tv-dx')) || 0, dy = Number.parseFloat(raiz.getPropertyValue('--tv-dy')) || 0; // sin la deriva de ahora
      const l = Math.min(...q.map((r) => r.left)) - dx, t = Math.min(...q.map((r) => r.top)) - dy, r2 = Math.max(...q.map((r) => r.right)) - dx, b2 = Math.max(...q.map((r) => r.bottom)) - dy;
      cajas.push({ x: l - base.left - 20, y: t - base.top - 20, w: r2 - l + 40, h: b2 - t + 40, m: 'saldo' });
    }
  }
  // Las marcas de etapa también ocupan su sitio (solo la siguiente lleva rótulo).
  for (const { m, p } of estado.etapas || []) cajas.push({ x: p.x - 9, y: p.y - 9, w: 18, h: 18, m, fina: rangoEtapa(m) === 'intermedia' });
  // En el teléfono y la tablet el saldo ocupa todo el ancho de arriba: ninguna etiqueta sube por encima de él.
  const techoEt = W < 1100 && !estado.c.lago ? (estado.techo || 0) + 4 : 0;
  // (Campamento 23) En la película «Tú» empieza al pie, junto a la salida: ningún rótulo baja hasta el suelo que funde la escena (no se leería).
  const suelo = estado.pelicula ? estado.H * 0.95 - 2 : Infinity;
  const choca = (b, propio) => b.x < 4 || b.x + b.w > W - 4 || b.y < Math.max(4, techoEt) || b.y + b.h > suelo || cajas.some((o) => (propio == null || o.m !== propio) && b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
  // «Tú» primero: arriba a la izquierda de tu punto y, si ahí hay un campamento, en otro rincón.
  // El rótulo del punto: «Tú» para quien anota y «Vamos aquí» para quien solo mira (no es esa persona la que sube). La caja mide
  // lo que el texto (36 px para «Tú», como siempre) y se aparta lo mismo del punto.
  // (Campamento 23) La película del ascenso pone el suyo («Íbamos aquí» los días de antes, para quien solo mira).
  const rotulo = estado.rotulo ?? (estado.libro ? 'Vamos aquí' : 'Tú');
  const wYo = rotulo !== 'Tú' ? rotulo.length * 7.4 * kyo + 16 * kr : 36 * kyo, hYo = 24 * kr;
  // (Campamento 31) Los rincones se miden desde la caja del osito, no desde el punto: arriba, a media altura y abajo, a cada lado; y
  // encima y debajo. La placa deja aire junto al osito y 6 px entre el texto y sus bordes.
  const margen = W >= 700 ? 8 : 5;
  const izq = yo.x + tb.x - margen, der = yo.x + tb.x + tb.w + margen, arriba = yo.y + tb.y, medio = yo.y + tb.y + tb.h / 2 - hYo / 2;
  const yoOpc = [[izq, arriba - 6, 'end'], [der, arriba - 6, 'start'], [izq, yo.y + 6, 'end'], [der, yo.y + 6, 'start'], [izq - 8, medio, 'end'], [der + 8, medio, 'start'], [yo.x, arriba - 6 - hYo, 'middle'], [yo.x, yo.y + 10, 'middle']]
    .map(([bx, y, a]) => ({ x: a === 'end' ? bx - wYo : a === 'middle' ? bx - wYo / 2 : bx, y, w: wYo, h: hYo, anclaje: a, tx: a === 'end' ? bx - 6 * kr : a === 'middle' ? bx : bx + 6 * kr }));
  // «Vamos aquí» es más largo que «Tú»: además se aparta del propio sendero (unas muestras del trazo a cada lado del punto).
  const senda = [];
  if (rotulo !== 'Tú') {
    const l = estado.enAltura(altitud(sats, estado.esc));
    for (let d = -84; d <= 84; d += 12) {
      if (Math.abs(d) < 12 || l + d < 0 || l + d > estado.L) continue;
      const q = estado.camino.getPointAtLength(l + d);
      senda.push({ x: q.x - 5, y: q.y - 5, w: 10, h: 10 });
    }
  }
  const pisaSenda = (b) => senda.some((o) => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
  // Si el tramo final es corto y la izquierda está ocupada por un
  // refugio, probar su techo antes de poner la placa sobre los osos.
  const sobreGuia = yoOpc[6];
  const cumbre = campos.find(c => c.cima);
  if (cumbre && e < .9 && yo.y > cumbre.p.y && yo.y - cumbre.p.y < 65 * e
      && Math.abs(yo.x - cumbre.p.x) < 30 * e) {
    yoOpc.splice(1, 0, { ...yoOpc[0], y: arriba - 6 - hYo });
  }
  // Entre el vapor del tren y la cumbre puede quedar una sola
  // franja libre. Deslizar la placa por el lateral antes de cambiar de lado.
  if (W < 700 && estado.c.base[1] - estado.c.sy < 215) {
    for (const i of [1, 0]) {
      const o = yoOpc[i];
      yoOpc.splice(i + 1, 0, ...[-12, 12, -21, 21].map(dy => ({ ...o, y: o.y + dy })));
    }
  }
  if (estado.franjaTren && W < 700) {
    const v = estado.franjaTren;
    // Si una marca fina impide centrarla sobre el gorro, queda
    // todavía un poco de cielo por encima de esa marca.
    yoOpc.push({ ...sobreGuia, y: sobreGuia.y - 5 });
    for (const y of [v.y - 23, v.y + v.h]) {
      if (Math.abs(y - medio) <= 42) yoOpc.push({ ...yoOpc[0], x: yoOpc[0].x - 6, tx: yoOpc[0].tx - 6, y, h: 23 });
    }
  }
  const yb = yoOpc.find((o) => !choca(o) && !pisaSenda(o)) ?? yoOpc.find((o) => !choca(o)) ?? yoOpc[0];
  cajas.push(yb);
  const prioridad = (m) => (m === estado.esc.cima ? 0 : m === estado.meta ? 1 : 2);
  const orden = [...campos].sort((a, b) => prioridad(a.m) - prioridad(b.m));
  let repisa = '', repisaM = '';
  let s = `<text class="yo-txt" x="${f1(yb.tx)}" y="${f1(yb.y + 17 * kr)}" text-anchor="${yb.anclaje}">${rotulo}</text>`;
  for (const { m, p, cima, lado } of orden) {
    const txt = rotuloHito(m);
    const unidad = cima && m < 1e8 ? '<tspan> sats</tspan>' : '';
    const w = (txt.length * 8.2 + 6 + (unidad ? 32 : 0)) * kr, h = 20 * kr;
    // Un letrero junto al campamento: por fuera (del lado de la tienda), encima, del otro lado del camino o debajo.
    // El rótulo es texto con un halo suave sobre la roca, junto al hito: por fuera del camino, al otro lado, encima o debajo.
    // El de un campamento se apoya en su repisa (que sigue hasta ahí: ver `terrazas`); el de la cumbre, pegado a la antecima.
    const xc = p.x + (cima ? CIMA_X : DH * lado) * e;
    const yt = (cima ? p.y - 24 * e : p.y - 19 - 2.6 * e) - (h - 20) / 2;
    const dx = (cima ? 20 : 17) * e;
    const fuera = { x: lado > 0 || cima ? xc + dx : xc - dx - w, y: yt, w, h, anclaje: lado > 0 || cima ? 'start' : 'end', tx: lado > 0 || cima ? xc + dx + 3 : xc - dx - 3 };
    const otro = { x: lado > 0 || cima ? xc - dx - w : xc + dx, y: yt, w, h, anclaje: lado > 0 || cima ? 'end' : 'start', tx: lado > 0 || cima ? xc - dx - 3 : xc + dx + 3 };
    const encima = { x: xc - w / 2, y: p.y - (cima ? 52 : 46) * e - (h - 20), w, h, anclaje: 'middle', tx: xc };
    const abajo = { x: xc - w / 2, y: p.y + 6 * e, w, h, anclaje: 'middle', tx: xc };
    // Si la segunda terraza queda cerca de la cima, el letrero
    // debajo del refugio deja libre la cara iluminada de la montaña.
    const cerca = W < 700 && estado.H > W && p.y - estado.c.sy < 76 * e && estado.c.base[1] - estado.c.sy < 215;
    // Si el cartel tiene que ir a la derecha de un refugio alto,
    // dejar entre los dos un asiento en la nieve para los vigías.
    const hueco = cerca && lado > 0 && !cima ? Math.max(0, Math.min(28 * e, W - 6 - fuera.x - w)) : 0;
    const lateral = hueco ? { ...fuera, x: fuera.x + hueco, tx: fuera.tx + hueco } : fuera;
    const opciones = cima ? [otro, encima, fuera] : cerca ? [abajo, otro, lateral, fuera, encima] : [fuera, otro, encima, abajo];
    const b = opciones.find((o) => !choca(o, m));
    if (!b) continue;
    cajas.push(b);
    if ((b === fuera || b === lateral) && !cima) { // el rótulo se apoya en la repisa de su campamento: la losa sigue, igual de gruesa, hasta él
      const fin = (b.w + dx + DH * e + (b === lateral ? hueco : 0)) / e + 1.5, q = (pts) => `M${pts.map(([x, y]) => `${f1(p.x + x * lado * e)} ${f1(p.y + y * e)}`).join('L')}Z`;
      const [arriba, canto] = losa(q, REPISA - 9, fin);
      repisa += arriba; repisaM += canto;
    }
    s += `<text class="campo-txt${cima ? ' campo-cumbre' : ''}" x="${f1(b.tx)}" y="${f1(b.y + 15 * kr)}" text-anchor="${b.anclaje}">${txt}${unidad}</text>`;
  }
  // El rótulo del eco, pequeño y sin placa, donde quepa (si no cabe, el eco queda sin letrero: la descripción de la montaña lo dice).
  if (estado.eco) {
    const { p, asiento: q } = estado.eco;
    const keco = kr > 1 ? (kr * 16) / 12 : 1, w = 62 * keco, h = 18 * keco;
    // Rodear tanto la figura como su marca en la curva, también si están separadas.
    const inicio = Math.min(p.x - 8, q.x + tb.x - 4), fin = Math.max(p.x + 8, q.x + tb.x + tb.w + 4);
    const bajoYo = yo.y + tb.y + tb.h + 4 + h / 2;
    const opc = [p.y, q.y + tb.y + tb.h / 2, q.y + h / 2, q.y + tb.y, ...(Math.abs(bajoYo - p.y) < h ? [bajoYo] : [])].flatMap(cy => [
      { x: fin, y: cy - h / 2, w, h, anclaje: 'start', tx: fin + 2 * keco },
      { x: inicio - w, y: cy - h / 2, w, h, anclaje: 'end', tx: inicio - 2 * keco },
    ]);
    opc.push(
      { x: q.x - w / 2, y: q.y + tb.y - 4 - h, w, h, anclaje: 'middle', tx: q.x },
      { x: q.x - w / 2, y: q.y + 12, w, h, anclaje: 'middle', tx: q.x },
    );
    const libres = opc.filter(o => !choca(o, 'eco'));
    const b = sitioRotuloEco(libres);
    if (b) { cajas.push(b); s += `<text class="eco-txt" x="${f1(b.tx)}" y="${f1(b.y + 13 * keco)}" text-anchor="${b.anclaje}">hace 1 año</text>`; }
  }
  // La siguiente etapa, si no es un campamento: su rótulo junto a la marca (a la derecha, a la izquierda, encima o debajo). (Campamento 21)
  // Con las etapas más juntas la siguiente suele ir pegada a «Tú»: si su rótulo no cabe, lo lleva la siguiente con sello.
  const sigs = [(estado.etapas || []).find((x) => x.m === etapaSiguiente(sats)), (estado.etapas || []).find((x) => x.m > sats && rangoEtapa(x.m) !== 'intermedia')];
  host.querySelectorAll('#m-etapas .etapa[visibility]').forEach((g) => g.removeAttribute('visibility'));
  for (const eSig of sigs.filter((x, i) => x && sigs.indexOf(x) === i)) {
    const txt = rotuloHito(eSig.m), w = (txt.length * 8.2 + 6) * kr, h = 20 * kr, p = eSig.p;
    const opciones = [
      { x: p.x + 12 * e, y: p.y - h / 2, w, h, anclaje: 'start', tx: p.x + 12 * e + 3 },
      { x: p.x - 12 * e - w, y: p.y - h / 2, w, h, anclaje: 'end', tx: p.x - 12 * e - 3 },
      { x: p.x - w / 2, y: p.y - 30 * e - (h - 20), w, h, anclaje: 'middle', tx: p.x },
      { x: p.x - w / 2, y: p.y + 10 * e, w, h, anclaje: 'middle', tx: p.x },
    ];
    // Al salir de la curva bajo el refugio, la etiqueta lateral puede
    // ocupar el único asiento nevado. Probar la esquina inferior junto
    // a la misma marca antes de ceder ese espacio, con idénticos límites.
    if (cumbre && Math.abs(p.x - cumbre.p.x) < 36 * e && p.y > cumbre.p.y && p.y - cumbre.p.y < 52 * e) {
      // En una ladera corta la marca puede caer casi a la altura de
      // la bandera. Dejar la repisa de los osos entre ambas cotas.
      const bajo = e < .85 ? Math.min(cumbre.p.y + 46 * e, p.y + 26) : p.y;
      // Con «Tú» debajo, la opción más baja puede tocar la placa por
      // una fracción de píxel. Antes de subir hasta el asiento, probar
      // también el borde de la marca. Se comprueban ambas cajas completas.
      const borde = p.y + h / 10;
      if (bajo > borde) opciones.unshift({ ...opciones[0], y: borde });
      opciones.unshift({ ...opciones[0], y: Math.max(borde, bajo) });
    }
    // En la primera curva después de cambiar de escala se cruzan las
    // cotas intermedias y el asiento. Probar justo bajo la cornisa y,
    // si toca la placa del guía, deslizar hasta su borde más próximo.
    if (cumbre && W < 700 && e < .85 && Math.abs(p.x - cumbre.p.x) < 36 * e) {
      const y = cumbre.p.y + 54 * e;
      if (Math.abs(p.y - y) < h / 2) {
        const lateral = opciones[0], x = yb.x + yb.w + 3;
        if (x > lateral.x && x - lateral.x < h) opciones.unshift({ ...lateral, x, y, tx: x + 3 });
        opciones.unshift({ ...lateral, y });
      }
    }
    // El rótulo de la etapa puede ir sobre una marca fina (intermedia), que entonces se esconde: el rótulo manda.
    const sinFinas = cajas.filter((o) => !o.fina || o.m === eSig.m);
    const chocaEt = (b) => b.x < 4 || b.x + b.w > W - 4 || b.y < Math.max(4, techoEt) || sinFinas.some((o) => o.m !== eSig.m && b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
    const b = opciones.find((o) => !chocaEt(o));
    if (b) {
      s += `<text class="campo-txt etapa-txt" x="${f1(b.tx)}" y="${f1(b.y + 15 * kr)}" text-anchor="${b.anclaje}">${txt}</text>`;
      for (const o of cajas) if (o.fina && o.m !== eSig.m && b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y) host.querySelector(`#m-etapas .etapa[data-m="${o.m}"]`)?.setAttribute('visibility', 'hidden');
      break;
    }
  }
  const caja = host.querySelector('#m-etiquetas');
  caja.innerHTML = s;
  host.querySelector('#m-repisa')?.setAttribute('d', repisa);
  host.querySelector('#m-repisa-m')?.setAttribute('d', repisaM);
  ocultarOsos(yo);
  const t = caja.querySelector('text.yo-txt');
  const bb = t?.getBBox();
  if (!bb?.width) return null;
  return { t, x: +f1(bb.x - 6), y: +f1(bb.y - 1.5), w: +f1(bb.width + 12), h: +f1(bb.height + 3), radio: f1((bb.height + 3) / 2) };
}

function ponerPlaca({ t, x, y, w, h, radio }) {
  const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  r.setAttribute('class', 'eti-yo');
  r.setAttribute('x', f1(x)); r.setAttribute('y', f1(y));
  r.setAttribute('width', f1(w)); r.setAttribute('height', f1(h));
  r.setAttribute('rx', radio);
  t.before(r);
}

/**
 * (Campamento 25) «El oso cede»: si un rótulo (o la placa de «Tú», o «Tú») cae sobre los osos, se esconden ese rato; un rótulo nunca
 * se pierde por ellos. Se mira cada vez que se ponen los rótulos (al llegar «Tú» a su sitio), no en cada fotograma.
 */
function ocultarOsos(yo, medidas = null) {
  const g = estado.osos && estado.host.querySelector('#m-osos');
  if (!g) return;
  const rotulos = medidas ?? [...estado.host.querySelectorAll('#m-etiquetas > text, #m-etiquetas > rect')].map((t) => t.getBBox()).filter((q) => q.width > 0);
  const tb = cajaTu(estado.ec || 1); // (31) la caja del osito «Tú», la misma con la que se apartan los rótulos
  rotulos.push({ x: yo.x + tb.x, y: yo.y + tb.y, width: tb.w, height: tb.h });
  const pisa = estado.osos.cajas.some(([a, b, c, d]) => rotulos.some((q) => q.x < c && q.x + q.width > a && q.y < d && q.y + q.height > b));
  if (pisa) g.setAttribute('visibility', 'hidden'); else g.removeAttribute('visibility');
}

// Una vez por dibujo. Los nodos del sendero viven lo mismo que la escala,
// incluso al pasar del libro a la película o al cambiar el tamaño del valle.
// 240 · El sendero muestra hasta veinte marcas. Las principales comparten
// un mismo trazo de sombra. La siguiente retiene su propio grosor y sigue
// a su marca cuando un rótulo la oculta. El resto de las menores va sin él.
function prepararEtapas(caja) {
  const marcas=Array.from(caja.querySelectorAll('.etapa'), g=>{
    const l=g.querySelector('.etapa-tick');
    const d=`M${l.getAttribute('x1')} ${l.getAttribute('y1')}L${l.getAttribute('x2')} ${l.getAttribute('y2')}`;
    return {g,m:Number(g.dataset.m),d,menor:g.classList.contains('menor')};
  });
  if (!marcas.length) return null;
  const sombra=()=>{
    const trazo=document.createElementNS(NS,'path');
    trazo.setAttribute('class','etapa-sombra');
    trazo.setAttribute('fill','none');
    return trazo;
  };
  const fondo=sombra(), foco=sombra();
  let anterior;
  return sats=>{
    // Al subir o reproducir la película solo cambian al cruzar una etapa.
    const sig=etapaSiguiente(sats);
    if (anterior===sig) return;
    anterior=sig;
    let comunes='';
    foco.remove();
    for (const {g,m,d,menor} of marcas) {
      g.classList.toggle('alcanzada',m<=sats);
      g.classList.toggle('sig',m===sig);
      if (m===sig) {
        foco.setAttribute('d',d);
        g.prepend(foco);
      } else if (!menor) comunes+=d;
    }
    if (comunes) {
      fondo.setAttribute('d',comunes);
      if (!fondo.parentNode) caja.prepend(fondo);
    } else fondo.remove();
  };
}

function elementosSendero(host, largo) {
  const hecho = host.querySelector('#m-hecho'), luz = host.querySelector('#m-luzhecha');
  const trazo = `${f1(largo)} ${f1(largo)}`;
  hecho.style.strokeDasharray = trazo;
  if (luz) luz.style.strokeDasharray = trazo;
  const marcas = (sel) => Array.from(host.querySelectorAll(sel), (g) => ({ g, m: Number(g.dataset.m) }));
  const nieve = host.querySelectorAll('.nieve, .nieve-sombra, .nieve-luz, .nieve-mascara, .nieve-clip');
  return { hecho, luz, nieve, osos: host.querySelector('#m-osos'), refugio: host.querySelector('#m-refugio-bajo'),
    yo: host.querySelector('#m-yo'), campos: marcas('.campo'), pintarEtapas: prepararEtapas(host.querySelector('#m-etapas')) };
}

function colocar(sats, animado, { conHuellas = true, rotulos = true, familia = null, medirFrente = null } = {}) {
  const { L, camino, enAltura, esc } = estado;
  const altN = altitud(sats, esc);
  const l = enAltura(altN);
  // Leer la geometría antes de escribir estilos evita forzar el recálculo
  // de todo el SVG a mitad de cada paso.
  const p = camino.getPointAtLength(l);
  const { hecho, luz, yo, campos, pintarEtapas } = estado.sendero;
  llegarAlCamino(estado.host);
  estado.sendero.refugio?.classList.toggle('abierto', sats >= 10000);
  const recorrido = f1(L - l);
  hecho.style.strokeDashoffset = recorrido;
  if (luz) luz.style.strokeDashoffset = recorrido;
  yo.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)})`);
  monte?.mover(p.x, p.y); // (436)
  // La fogata y el humo acompañan al primer campamento pendiente.
  const sig = estado.campos.find((x) => x.m > sats)?.m;
  for (const { g, m } of campos) {
    g.classList.toggle('alcanzado', m <= sats);
    g.classList.toggle('sig', m === sig);
  }
  // La lectura inicial fija los rótulos de llegada. Las muescas ya
  // arrancan en su sitio para no hacerlas retroceder con una transición.
  pintarEtapas?.(familia?.etapaInicial ?? sats);
  // Rendimiento: la nieve se usa de máscara y de recorte, así que cada cambio de su trazo obliga a volver a pintar medio monte.
  // Mientras «Tú» sube se actualiza por escalones (16 en toda la montaña, no en cada fotograma) y, si no cambió, no se toca;
  // al llegar (`animado` falso) queda con su valor exacto.
  const dn = trazoNieve(estado.nieveMedidas, animado ? Math.round(altN * 16) / 16 : altN);
  if (dn !== estado.dNieve) {
    estado.dNieve = dn;
    estado.sendero.nieve.forEach((n) => n.setAttribute('d', dn));
  }
  // (Campamento 25) Los osos sentados en la nieve de hoy esperan escondidos mientras la nieve dibujada no los cubre.
  // Con la altitud exacta, no la de los escalones de la nieve (si no, unos osos ya visibles parpadearían al empezar a subir), y con un
  // fundido solo si «Tú» va subiendo (al dibujar, o al saltar con el deslizador de la película, quedan ya como deben).
  const go = estado.osos && estado.sendero.osos;
  if (go) {
    const sin = altN < estado.osos.nieve - 1e-9;
    if (sin !== go.classList.contains('sin-nieve')) {
      go.classList.toggle('sin-nieve', sin);
      // El fundido dura solo esta aparición. Al rebobinar se corta de golpe y, al llegar,
      // la escena queda igual aunque el precio haya hecho redibujar la montaña.
      estado.fundidoOsos?.cancel();
      estado.fundidoOsos = !sin && animado && !sinMovimiento()
        ? go.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' })
        : null;
    }
  }
  luminarias(l);
  if (!animado && rotulos) {
    const placa = etiquetar(p, sats);
    medirFrente?.(placa, p);
    if (familia) {
      const medidas = placa ? [{ x: placa.x, y: placa.y, width: placa.w, height: placa.h }] : [];
      estado.osos = colocarOsos(familia, placa, medidas);
      if (!conHuellas && !estado.pelicula && document.fonts.status === 'loaded') estado.medidasLlegada = medidas;
    }
    if (placa) ponerPlaca(placa);
    if (conHuellas) huellas(l);
  }
  return p;
}

/** (22C) Las luminarias de Navidad del sendero: encendidas hasta `l` (en la entrada, todas: no dicen nada de nadie). */
function luminarias(l) {
  const { navFocos, host, navTodas } = estado;
  if (!navFocos?.length) return;
  const n = navTodas ? navFocos.length : navFocos.filter((f) => f.l <= l + 2).length;
  if (n === estado.navN) return;
  estado.navN = n;
  const d = (lista) => lista.map((f) => `M${f1(f.x)} ${f1(f.y)}h0.01`).join('');
  const on = navFocos.slice(0, n), g = host.querySelector('#m-nav-sendero');
  if (!g) return;
  g.querySelector('.ns-off').setAttribute('d', d(navFocos.slice(n)));
  g.querySelector('.ns-glow').setAttribute('d', d(on));
  for (const c of [0, 1, 2]) g.querySelector(`.ns-${c}`).setAttribute('d', d(on.filter((f) => f.c === c)));
}

/**
 * Sube a "Tú" desde `desde` hasta `hasta` sats. Con movimiento reducido, salta al final.
 * `festejo` ({nivel: 'compra'|'etapa'|'hito', etapa, delta}) solo llega por una compra de esta
 * sesión: el tramo recién subido se enciende y, al llegar, la montaña celebra. `sola`: «Tú» anda por su cuenta (al abrir), con el paso
 * más tranquilo (39b); al anotar, el de siempre.
 */
export function subir(desde, hasta, ms = 2000, festejo = null, sola = false) {
  if (!estado) return;
  terminarSaludo(estado.host.querySelector('#m-osos'));
  const medidas = sola && hasta === estado.sats && !document.documentElement.hasAttribute('data-tv') && estado.medidasLlegada;
  estado.medidasLlegada = null;
  estado.sats = hasta;
  if (tvDormida() || sinMovimiento() || desde === hasta) { colocar(hasta, false); return; }
  // Al abrir se calculó la repisa final para la familia. Guardar los
  // mismos rótulos y sus medidas mientras camina el oso, sin cálculos
  // síncronos de texto en el último cuadro. El giro cambia de escena.
  const caja = estado.host.querySelector('#m-etiquetas');
  const fin = medidas && caja.childElementCount ? [...caja.children] : null;
  caja.replaceChildren();
  const ocultas = estado.host.querySelectorAll('#m-etapas .etapa[visibility]');
  ocultas.forEach((g) => g.removeAttribute('visibility')); // sin rótulos, se ven todas (campamento 21)
  const { esc, enAltura, L, host } = estado;
  host.querySelector('#m-huellas').innerHTML = ''; // se vuelven a poner al llegar
  const a0 = altitud(desde, esc), a1 = altitud(hasta, esc);
  if (festejo && desde < esc.cima / 10 && hasta >= esc.cima / 10) relevoDeCima(ms);
  const estela = festejo && host.querySelector('#m-estela');
  const l0 = estela ? enAltura(a0) : 0;
  if (estela) estela.classList.add('viva');
  const yo = host.querySelector('#m-yo');
  yo.classList.add('anda'); // (31) el osito anda mientras sube; al llegar, quieto
  yo.classList.toggle('sola', sola);
  // (Campamento 48, idea 41) Andando por su cuenta (al abrir), se para un instante en cada campamento que cruza, como para mirar el
  // paisaje, y sigue. La subida dura lo mismo (las paradas salen del tiempo de andar: 0.25 s cada una, como mucho un 30 % del total);
  // al anotar (y en la película) no se para.
  const paradas = sola ? estado.campos.map(({ m }) => altitud(m, esc)).filter((a) => a > a0 + 1e-6 && a < a1 - 1e-6).map((a) => 1 - (1 - (a - a0) / (a1 - a0)) ** (1 / 3)).sort((x, y) => x - y) : [];
  const pausa = paradas.length ? Math.min(250, (ms * 0.3) / paradas.length) / ms : 0, andar = 1 - pausa * paradas.length;
  const virtual = (r) => {
    for (const [i, kc] of paradas.entries()) {
      const s0 = kc * andar + i * pausa;
      if (r < s0) return [(r - i * pausa) / andar, false];
      if (r < s0 + pausa) return [kc, true];
    }
    return [Math.min(1, (r - paradas.length * pausa) / andar), false];
  };
  const t0 = performance.now();
  let parado = false, ultimoPaso = -1;
  const escena = estado;
  const paso = (t) => {
    if (estado !== escena || !host.isConnected || escena.subida !== paso) return;
    const duerme = tvDormida();
    const r = duerme ? 1 : Math.min(1, (t - t0) / ms), [kv, quieto] = r < 1 ? virtual(r) : [1, false], k = r < 1 ? Math.min(kv, 0.9999) : 1, e = 1 - (1 - k) ** 3;
    if (quieto !== parado) { parado = quieto; yo.classList.toggle('para', quieto); } // (41) sigue «anda» (las pruebas esperan a que acabe); solo deja de bambolearse
    // El reloj continúa durante la parada. No hace falta reescribir la
    // nieve ni el sendero mientras el oso mira desde el mismo punto.
    if (quieto && k === ultimoPaso) { requestAnimationFrame(paso); return; }
    ultimoPaso = k;
    const alt = a0 + (a1 - a0) * e;
    const satsAhora = satsEnAltitud(alt, esc);
    const reponer = k === 1 && fin && document.fonts.status === 'loaded' && !document.documentElement.hasAttribute('data-tv');
    const p = colocar(k < 1 ? satsAhora : hasta, k < 1, { rotulos: !reponer });
    if (reponer) {
      caja.replaceChildren(...fin);
      ocultas.forEach((g) => g.setAttribute('visibility', 'hidden'));
      ocultarOsos(p, medidas);
      huellas(enAltura(a1));
    }
    if (estela) estela.style.strokeDasharray = `0 ${f1(l0)} ${f1(Math.max(0, enAltura(alt) - l0))} ${f1(L)}`;
    if (k < 1) requestAnimationFrame(paso);
    else {
      yo.classList.remove('anda', 'sola', 'para');
      escena.subida = null;
      if (duerme) { estela?.classList.remove('viva'); return; }
      if (festejo) llegar(festejo, p, hasta);
      else if (sola && hasta>desde) saludarGuia(host.querySelector('#m-osos.osos'));
    }
  };
  escena.subida = paso;
  requestAnimationFrame(paso);
}

const tvDormida = () => document.documentElement.hasAttribute('data-tv-duerme');

// El fundido puede terminar en plena subida. Con content-visibility:hidden
// el navegador también puede diferir la aplicación de «animation:none».
// Cerrar solo las animaciones del paisaje, en el mismo turno del apagado.
// Al despertar se dibuja la montaña de nuevo, con los datos al día.
export function reposarMontana(host) {
  if (estado?.host === host) estado.subida?.(performance.now());
  terminarSaludo(host.querySelector('#m-osos'));
  for (const a of host.getAnimations({ subtree:true })) a.cancel();
}

// La bandera naranja viaja hasta su repisa en la nueva escala. La nueva
// cima va apareciendo detrás. No se desplazan el mapa ni sus zonas de toque.
function relevoDeCima(ms) {
  const { host, campos, ec, esc } = estado;
  const vieja = campos.find(c => c.m === esc.cima / 10), nueva = campos.find(c => c.cima);
  if (!vieja || !nueva) return;
  const insignia = host.querySelector(`.campo[data-m="${vieja.m}"] .insignia`);
  const cima = host.querySelector('.campo.es-cima');
  if (!insignia || !cima) return;
  const dx = (nueva.p.x + CIMA_X*ec - vieja.p.x) * vieja.lado / ec - DH;
  const dy = (nueva.p.y - vieja.p.y) / ec + 6;
  const opciones = { duration: ms * 0.82, easing: 'cubic-bezier(.35,0,.24,1)' };
  insignia.animate([{ transform: `translate(${dx}px,${dy}px)`, opacity: 1 },
    { transform: 'translate(0px,0px)', opacity: 1 }], opciones);
  cima.animate([{ opacity: 0 }, { opacity: 0, offset: .26 }, { opacity: 1 }], opciones);
}

/** (Campamento 23) La escala de la escena dibujada en `host` (base y cumbre: la película mide la altitud con ella), o null si ya no es la suya. */
export const escalaDe = (host) => (estado?.host === host ? estado.esc : null);
/**
 * (Campamento 23) Un fotograma de la película del ascenso: «Tú» donde estaba el saldo ese día, sobre la montaña de hoy (la escala no
 * cambia). Mientras se mueve (`quieto` falso) va sin su rótulo ni sus huellas, como al subir; quieto, con todo (`rotulo` es el suyo).
 * Los campamentos que pasa al avanzar encienden su farol (`iza`) y el bosque crece con las compras que llevaba (`compras`: los pinos
 * y los árboles de honor que aún no había se esconden). No hace nada si la escena ya no es la de `host` (se redibujó o se cerró).
 */
export function fotograma(host, sats, { compras = null, quieto = false, rotulo = null } = {}) {
  if (!estado || estado.host !== host || !host.isConnected) return;
  estado.rotulo = rotulo;
  if (!quieto && !estado.enMarcha) {
    host.querySelectorAll('#m-etiquetas .yo-txt, #m-etiquetas .eti-yo').forEach((e) => e.remove());
    host.querySelector('#m-huellas').innerHTML = '';
    host.querySelectorAll('#m-etapas .etapa[visibility]').forEach((g) => g.removeAttribute('visibility'));
  }
  estado.enMarcha = !quieto;
  for (const c of ['anda', 'sola']) host.querySelector('#m-yo')?.classList.toggle(c, !quieto); // (31) en la película anda mientras avanza (39b: con su paso tranquilo)
  const antes = estado.satsFoto;
  colocar(sats, !quieto);
  if (antes != null && sats > antes) {
    for (const g of host.querySelectorAll('.campo')) {
      const m = Number(g.dataset.m);
      if (m > antes && m <= sats) { g.classList.add('iza'); setTimeout(() => g.classList.remove('iza'), 2500); }
    }
  }
  estado.satsFoto = sats;
  if (compras == null || !(estado.compras > 0)) return;
  const por = Math.ceil(estado.compras / MAX_PINOS), vis = Math.ceil(compras / por);
  if (vis === estado.pinosVis) return;
  estado.pinosVis = vis;
  host.querySelectorAll('#m-bosque path').forEach((p, i) => p.classList.toggle('pe-fuera', i >= vis));
  for (const [tipo, desde] of [['ceibo', 100], ['amate', 500], ['maquilishuat', 1000]]) host.querySelector(`.arbol-honor.${tipo}`)?.classList.toggle('pe-fuera', compras < desde);
}

// ------------------------------------------------------------------ celebración
const NS = 'http://www.w3.org/2000/svg';
function nodo(tag, attrs, padre) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  padre.appendChild(el);
  return el;
}
const retirar = (el, ms) => setTimeout(() => el.remove(), ms);

/** Pocas brasas que suben desde (x, y) y se apagan: solo transform y opacity. */
function brasas(fx, x, y, n, alcance, retraso = 0) {
  for (let i = 0; i < n; i++) {
    const g = nodo('g', { transform: `translate(${f1(x)} ${f1(y)})` }, fx);
    const c = nodo('circle', { class: 'brasa', r: f1(1.3 + Math.random() * 1.9) }, g);
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
    const dist = alcance * (0.45 + Math.random() * 0.55);
    c.style.setProperty('--dx', `${f1(Math.cos(ang) * dist)}px`);
    c.style.setProperty('--dy', `${f1(Math.sin(ang) * dist)}px`);
    c.style.animationDuration = `${1500 + Math.round(Math.random() * 1200)}ms`; // (39b) el tempo de la celebración: 1.5–2.7 s
    c.style.animationDelay = `${retraso + i * 36}ms`;
    retirar(g, retraso + 3400);
  }
}

// La cifra se coloca una vez, al llegar. Basta medir el texto en el origen
// y buscar el hueco más cercano entre los bordes de los obstáculos. Se
// reservan los 8 px de entrada, los 24 de subida y la tinta de la letra.
function situarCompra(t,p) {
  const {host,W,H,campos,ec,osos,franjaTren}=estado;
  const origen=host.getBoundingClientRect(), texto=t.getBBox();
  const w=texto.width,h=texto.height+34, margen=4;
  const centroX=p.x-w/2,centroY=p.y-h/2-6;
  const limites=[];
  const reservar=(x,y,ancho,alto,peso=1)=>{
    limites.push({izq:x-w-margen,der:x+ancho+margen,arriba:y-h-margen,abajo:y+alto+margen,peso});
  };
  const escena=host.closest('.escena')??host;
  for(const e of escena.querySelectorAll('.saldo,.saldo-d,.cima,#aviso-titular,#m-parada,#m-etiquetas > text,#m-etiquetas > rect,#m-yo .yo-anillo,#m-eco .eco-anillo')) {
    const b=e.getBoundingClientRect();
    if(b.width&&b.height)reservar(b.left-origen.left,b.top-origen.top,b.width,b.height,10);
  }
  // El salto de bienvenida también ocupa espacio encima de la cornisa.
  for(const [a,b,c,d] of osos?.cajas??[]) reservar(a,b-6,c-a,d-b+6,10);
  for(const campo of campos) {
    const b=cajaCampamento(campo,ec);
    reservar(b.x,b.y,b.w,b.h);
  }
  if(franjaTren)reservar(franjaTren.x,franjaTren.y,franjaTren.w,franjaTren.h);
  const derecha=Math.max(margen,W-w-margen), pie=Math.max(margen,H-h-margen);
  const xs=[Math.min(derecha,Math.max(margen,centroX)),margen,derecha];
  const ys=[Math.min(pie,Math.max(margen,centroY)),margen,pie];
  for(const o of limites) {
    xs.push(o.izq,o.der);
    ys.push(o.arriba,o.abajo);
  }
  let mejor=Infinity, izquierda=xs[0], arriba=ys[0];
  for(const x of xs) {
    if(x<margen || x>derecha)continue;
    const columna=limites.filter(o=>x>o.izq && x<o.der);
    for(const y of ys) {
      if(y<margen || y>pie)continue;
      let coste=(centroX-x)**2+(centroY-y)**2;
      if(coste>=mejor)continue;
      for(const o of columna)if(y>o.arriba&&y<o.abajo)coste+=o.peso*(W*W+H*H);
      if(coste<mejor){mejor=coste;izquierda=x;arriba=y}
    }
  }
  t.setAttribute('x',f1(izquierda-texto.x));
  t.setAttribute('y',f1(arriba+26-texto.y));
}

function llegar({ nivel, etapa, delta }, p, hasta) {
  const { host, W, c, campos, enAltura, camino, esc } = estado;
  const fx = host.querySelector('#m-fx');
  const estela = host.querySelector('#m-estela');
  if (!fx) return;
  estela.classList.remove('viva');
  estela.classList.add('apaga');
  setTimeout(() => estela.classList.remove('apaga'), 1600);

  // Cada compra: brasas desde tu punto, la cifra flotando y la siguiente bandera que se agita.
  brasas(fx, p.x, p.y, nivel === 'compra' ? 9 : 14, nivel === 'compra' ? 46 : 64);
  // (Campamento 31) Al cruzar una etapa o un campamento, el osito de «Tú» levanta los brazos un momento (un cambio a saltos, no una animación).
  if (nivel !== 'compra') { const yo = host.querySelector('#m-yo'); yo?.classList.add('festeja'); setTimeout(() => yo?.classList.remove('festeja'), 2000); }
  // (Campamento 25) Y los osos de la cumbre dan un saltito (1.8 s desde el 39b, solo transform; el CSS lo apaga con efectos «ninguno»).
  festejoCumbre(host.querySelector('#m-osos.osos'), true);
  // La cifra completa viaja en un hueco libre incluso al pasar de etapa.
  const t = nodo('text', { class: 'flota' }, fx);
  t.textContent = `+${entero(delta)} sats`;
  situarCompra(t,p);
  retirar(t, 2800);
  const siguiente = host.querySelector(`.campo[data-m="${campos.find((x) => x.m > hasta)?.m}"]`);
  if (siguiente) { siguiente.classList.add('agita'); setTimeout(() => siguiente.classList.remove('agita'), 1700); }
  if (nivel === 'compra') return;

  // Etapa: la bandera de la etapa se iza con un anillo de luz y el cielo respira.
  const alba = host.querySelector('#m-alba');
  alba.classList.remove('respira', 'amanece'); void alba.getBBox();
  const grande = nivel === 'hito' || nivel === 'epico';
  alba.classList.add(grande ? 'amanece' : 'respira');
  setTimeout(() => alba.classList.remove('respira', 'amanece'), 4800);
  let bandera = host.querySelector(`.campo[data-m="${etapa}"]`);
  const pe = bandera ? campos.find((x) => x.m === etapa).p : camino.getPointAtLength(enAltura(altitud(etapa, esc)));
  if (bandera) {
    bandera.classList.add('iza');
    setTimeout(() => bandera.classList.remove('iza'), 2500);
  } else {
    bandera = nodo('g', { class: 'campo alcanzado iza plantada', transform: `translate(${f1(pe.x)} ${f1(pe.y)})` }, fx);
    nodo('line', { y2: '-24' }, bandera);
    nodo('path', { class: 'banderin', d: 'M0 -24L17 -19L0 -14Z' }, bandera);
    retirar(bandera, 5100);
  }
  for (const [i, r] of [[0, 12], [1, 12]]) {
    const a = nodo('circle', { class: 'anillo', cx: f1(pe.x), cy: f1(pe.y - 20), r }, fx);
    a.style.animationDelay = `${i * 450}ms`;
    retirar(a, 3000);
  }
  cometa(fx, estado.H, c);
  if (!grande) return;

  // Hito grande (1M, 10M, 1 BTC): amanecer completo con luz sobre la cumbre.
  const rl = Math.min(W, estado.H) * 0.22;
  const luz = nodo('circle', { class: 'luz-cima', cx: f1(c.sx), cy: f1(c.sy), r: f1(rl), fill: 'url(#m-luz)' }, fx);
  retirar(luz, 4600);
  brasas(fx, c.sx, c.sy + 6, 10, rl * 0.9, 500);
  if (nivel === 'epico') epico(fx, c, W, estado.H);
}

/**
 * Cometa (idea 114): al cruzar una etapa, una raya con estela cruza el cielo de lado a lado (solo transform y opacity,
 * en CSS con la anchura de la escena). Pasa por debajo del saldo, que es HTML y va encima.
 */
function cometa(fx, H, c) {
  const y = Math.max(c.sy * 0.55, H * 0.24);
  const g = nodo('g', { class: 'cometa', transform: `translate(-60 ${f1(y)})` }, fx);
  const mover = nodo('g', { class: 'cometa-mueve' }, g);
  nodo('line', { class: 'cometa-cola', x1: -86, y1: -30, x2: 0, y2: 0 }, mover);
  nodo('circle', { class: 'cometa-cabeza', r: 3.2 }, mover);
  retirar(g, 3400);
}

/**
 * Llegar a 1 BTC (idea 8): sobre un hito grande, una aurora que ilumina todo el cielo y una lluvia de luz sobre la cumbre.
 * Ocurre una sola vez en la vida de la cuenta; todo en transform y opacity y se retira solo.
 */
function epico(fx, c, W, H) {
  const g = nodo('g', { class: 'epico' }, fx);
  [[0.1, 0.05], [0.2, 0.04], [0.3, 0.035]].forEach(([dy, amp], k) => nodo('path', { class: `aurora-epica e${k}`, d: cintaD(W, H * dy, H * amp, H * 0.2) }, g));
  for (let i = 0; i < 34; i++) {
    const gota = nodo('circle', { class: 'luz-gota', cx: f1(c.sx + (Math.random() - 0.5) * W * 0.46), cy: f1(c.sy - H * (0.1 + Math.random() * 0.12)), r: f1(1.2 + Math.random() * 1.8) }, g);
    gota.style.setProperty('--cae', `${f1(H * (0.16 + Math.random() * 0.14))}px`);
    gota.style.animationDelay = `${500 + Math.round(Math.random() * 4300)}ms`;
  }
  retirar(g, 9200);
}

function describir(sats, meta) {
  const lb = estado.libro; // para quien solo mira, el que sube es el libro (campamento 17)
  estado.host.querySelector('#m-desc').textContent = descripcionMontana(sats, meta, estado.esc.campos, estado.esc.cima, lb) + (estado.compras ? ` Al pie crece ${lb ? 'el bosque del libro' : 'tu bosque'}: un pino por compra (${estado.compras}).` : '')
    + (arbolesDe(estado.compras).length ? ` Entre los pinos crecen ${lb ? 'los' : 'tus'} árboles de honor: ${arbolesDe(estado.compras).map((t) => ({ ceibo: 'un ceibo', amate: 'un amate', maquilishuat: 'un maquilishuat' })[t]).join(', ')}.` : '')
    + (estado.eco ? ` ${lb ? 'El eco' : 'Tu eco'}, una sombra quieta en el sendero, marca dónde ${lb ? 'estaba el libro' : 'estabas'} hace un año: ${entero(estado.eco.sats)} sats.` : '')
    + (estado.valle ? ` ${textoValle({ ...estado.valle, animal: vecinosVivos.get(estado.host)?.lista?.find((v) => v.animal)?.t ?? '' })}` : '') // (45) el animal que está dibujado
    + (estado.osos ? ` ${textoOsos(estado.osos.n)}` : '');
}

// ---------------------------------------------------------------- campamento 16A
/** La sombra de la cumbre según la hora de El Salvador (de 6 a 18; fuera de ahí no hay sombra). Cada piedrita es una hora. */
export function colocarReloj(host = document.querySelector('.montana')) {
  const g = host?.querySelector('.reloj');
  const sombra = g?.querySelector('.reloj-sombra');
  if (!g || !sombra) return;
  const h = window.libroCielo?.hora?.() ?? 12;
  if (h < 6 || h > 18) { sombra.setAttribute('d', ''); return; }
  const sx = Number(g.dataset.sx), gy = Number(g.dataset.gy), alcance = Number(g.dataset.alcance);
  const punta = sx + ((h - 12) / 5) * alcance, ancho = 3.2;
  sombra.setAttribute('d', `M${sx.toFixed(1)} ${(gy - ancho).toFixed(1)}L${punta.toFixed(1)} ${gy.toFixed(1)}L${sx.toFixed(1)} ${(gy + ancho).toFixed(1)}Z`);
}
setInterval(() => { if (document.visibilityState === 'visible' && !tvDormida()) colocarReloj(); }, 300_000);
// (Campamento 33) De 7:00 a 8:00, cada cinco minutos, los osos de la cumbre se estiran: la clase `estira` seis segundos (39b; antes 2.6; el CSS
// los enseña uno tras otro, solo con «todos»). Un cambio a saltos, no una animación que corra siempre.
let estirados = -1, gestoHecho = -1, ultimaRonda = -1;
setInterval(() => {
  if (tvDormida() || document.documentElement.hasAttribute('data-am-pausa')) return;
  const C = globalThis.window?.libroCielo, h = C?.hora?.() ?? 0, slot = Math.floor(h * 12);
  // (Campamento 47) De 8:05 a 17:25, cada diez minutos, un gesto a saltos de seis segundos (cielo.js: gestoDeLosOsos): uno mira hacia
  // el pueblo, los otros se recuestan en el grande o el grande se estira. Solo un cambio al empezar y otro al acabar; el CSS lo enseña con «todos».
  const ge = document.visibilityState === 'visible' ? C?.gestoDeLosOsos?.(C.dia(), h) : null, q = Math.floor(h * 6 + 1e-9);
  const ronda = turnoVigias(h);
  pasoDelGuia(estado?.host,h);
  if (ronda !== -1 && ronda !== ultimaRonda && document.visibilityState === 'visible'
      && saludarGuia(estado?.host?.querySelector('#m-osos.osos'))) ultimaRonda = ronda;
  if (ge && q !== gestoHecho) {
    gestoHecho = q;
    const os = estado?.host?.querySelector('#m-osos.osos'), cls = ge === 'estira' ? 'estira-1' : ge;
    if (os) { terminarSaludo(os); os.classList.add(cls); setTimeout(() => os.classList.remove(cls), 6000); }
  }
  if (document.visibilityState !== 'visible' || !estiranLosOsos(h) || slot === estirados) return;
  estirados = slot;
  const os = estado?.host?.querySelector('#m-osos.osos');
  if (!os) return;
  terminarSaludo(os);
  // Uno tras otro: el grande, el chico y el del mameluco, con 0.3 s entre cada uno; a los 2.6 s, todos quietos.
  [1, 2, 3].forEach((i) => setTimeout(() => os.classList.add(`estira-${i}`), (i - 1) * 600));
  setTimeout(() => os.classList.remove('estira-1', 'estira-2', 'estira-3'), 6000); // (39b) se estiran en 6 s, no en 2.6
  // (Campamento 48, idea 194) «Tú» también, un momento después del último (si no va subiendo): los brazos de festejar, a saltos.
  const yo = estado?.host?.querySelector('#m-yo');
  if (yo) { setTimeout(() => { if (!yo.classList.contains('anda')) yo.classList.add('estira'); }, 1800); setTimeout(() => yo.classList.remove('estira'), 5400); }
}, 20_000);

/** Tras una venta (idea 40): la última monedita del lago cae desde arriba y se queda brillando en el fondo. */
export function hundirMoneda() {
  const m = [...document.querySelectorAll('.lago-moneda')].at(-1);
  if (!m) return;
  m.classList.remove('hunde'); void m.getBoundingClientRect(); m.classList.add('hunde');
  setTimeout(() => m.classList.remove('hunde'), 3100);
}
