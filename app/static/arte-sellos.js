// El sello de lacre, el certificado de altitud, el sello de la semana y las cartas. Funciones puras: reciben datos de `lib.js` (`sellos`,
// `datosCertificado`) y devuelven un `<svg>` como texto; no tocan el DOM ni usan azar.
//
// (Campamento 498) El objeto es una foto del taller (`valle3d/sellos.json` y `fotos-sellos.py`): la pone la hoja de estilos («Campamento 498»),
// que elige su celda por clase. Encima, en SVG, solo lo que cambia con el libro: la cifra, el nombre y el número de la semana, y el punto de altura.
//
// CONTRATO (lo usan `historia.js` y `celebracion.js`):
//  · `lacre(m, { grande })` → `<svg class="lacre" viewBox="-53 -53 106 106" aria-hidden="true" focusable="false">`, con la cifra de la etapa (`m` en
//    sats: `nombreHito(m)`) en relieve sobre la cera.
//  · `certificado(d)` → `<svg viewBox="0 0 480 340" aria-hidden="true" focusable="false">` con los datos de `lib.datosCertificado` (`d.nombre`
//    puede ser null, `d.letras`, `d.fecha`, `d.btc`, `d.lobulos`, `d.altitud`, `d.trenzas`…). **Todo texto del usuario (el nombre) va con `esc()`**.
//  · Sin estilos en línea (la CSP los bloquea); animaciones solo con transform/opacity.
import { frisoDiploma } from './arte-editorial.js';
import { entero, etapaConSelloAnterior, nombreHito } from './lib.js';

/** Escapa un texto para meterlo dentro del SVG como texto. */
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const f1 = (n) => n.toFixed(1);
const TAU = Math.PI * 2;
/** Un número fijo entre 0 y 1 para (i, k): el giro propio de cada sello, siempre el mismo (no es azar). */
const fijo = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
const lin = (pts, cerrar = false) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('') + (cerrar ? 'Z' : '');
/** Una celda de una lámina como parte del dibujo (no como fondo): así también sale en el papel. */
const celda = (lamina, n, cuantas, lado, x, y, ancho, clase = '') => {
  const url = new URL(`./${lamina}.webp`, import.meta.url);
  url.search = new URL(import.meta.url).search;
  return `<svg${clase && ` class="${clase}"`} x="${x}" y="${y}" width="${ancho}" height="${ancho}" viewBox="${n * lado} 0 ${lado} ${lado}"><image href="${url.pathname}${url.search}" width="${cuantas * lado}" height="${lado}"/></svg>`;
};

// ================================================================ el sello de lacre

/** La cifra en relieve: cada letra tres veces (la sombra que deja, el filo que da a la luz y la cara). Mide en las unidades de la foto. */
function cifra(texto) {
  const btc = / BTC$/.test(texto), n = btc ? texto.replace(/ BTC$/, '') : texto, fs = Math.min(btc ? 25 : 23, 52 / (n.length * 0.56));
  const fig = `<text class="lc-cifra" y="${f1(btc ? 9 : 4 + fs * 0.36)}" text-anchor="middle" font-size="${f1(fs)}">${esc(n)}</text>${btc ? '<text class="lc-unidad" y="21" text-anchor="middle">BTC</text>' : ''}`;
  return `<g class="lc-rel-osc" transform="translate(0.5 1.1)">${fig}</g><g class="lc-rel-luz" transform="translate(-0.4 -0.7)">${fig}</g><g class="lc-rel">${fig}</g>`;
}
/** El de 1 BTC lleva un oso en vez de la montañita (campamento 25). */
const conOso = (m) => Math.round(m) === 1e8;

/** El sello de lacre de una etapa (`m` en sats). */
export function lacre(m, { grande = false } = {}) {
  return `<svg class="lacre${conOso(m) ? ' con-oso' : ''}${grande ? ' grande' : ''}" viewBox="-53 -53 106 106" aria-hidden="true" focusable="false">${cifra(nombreHito(m))}`
    // El destello al caer (solo lo enciende la tarjeta de celebración).
    + '<circle class="lc-destello" r="46"/></svg>';
}

// ================================================================ el certificado de altitud

const ANCHO = 480, ALTO = 340;

/** Un punto de una curva de guilloché: un rosetón de `n` lóbulos (epitrocoide) de radio `R`, con lazo `d` y giro `fase`. */
function epitrocoide(cx, cy, R, n, d, fase, pasos) {
  // Un círculo pequeño (radio b) rueda por fuera de uno grande (radio a = n·b): la curva se cierra en una vuelta con n lóbulos.
  const b = R / (n + 1 + d), a = n * b, pts = [];
  for (let k = 0; k <= pasos; k++) {
    const t = (k / pasos) * TAU;
    const x = (a + b) * Math.cos(t) - d * b * Math.cos(((a + b) / b) * t);
    const y = (a + b) * Math.sin(t) - d * b * Math.sin(((a + b) / b) * t);
    pts.push([cx + x * Math.cos(fase) - y * Math.sin(fase), cy + x * Math.sin(fase) + y * Math.cos(fase)]);
  }
  return lin(pts);
}
/** Un anillo ondulado: radio `r` que sube y baja `amp` con `n` ondas; varias fases juntas forman una trenza. */
function onda(cx, cy, r, amp, n, fase, pasos) {
  const pts = [];
  for (let k = 0; k <= pasos; k++) { const t = (k / pasos) * TAU, rr = r + amp * Math.sin(n * t + fase); pts.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]); }
  return lin(pts);
}

/** El marco: una banda de ondas trenzadas a lo largo de cada lado (tantas hebras como diga tu racha), con rosetas en las esquinas. */
function marco(hebras) {
  const m = 11, amp = 2.2; // el centro de la banda y su media anchura
  const lados = [[[m + 13, m], [ANCHO - m - 13, m]], [[ANCHO - m, m + 13], [ANCHO - m, ALTO - m - 13]], [[ANCHO - m - 13, ALTO - m], [m + 13, ALTO - m]], [[m, ALTO - m - 13], [m, m + 13]]];
  let d = '', d2 = '';
  for (const [[ax, ay], [bx, by]] of lados) {
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, ondas = Math.round(L / 13), pasos = Math.min(380, ondas * 12);
    for (let h = 0; h < hebras; h++) {
      const pts = [];
      for (let k = 0; k <= pasos; k++) {
        const s = k / pasos, o = amp * Math.sin(s * ondas * TAU + (h / hebras) * TAU) * Math.sin(Math.PI * Math.min(1, s * 12, (1 - s) * 12) / 2);
        pts.push([ax + ux * L * s - uy * o, ay + uy * L * s + ux * o]);
      }
      if (h % 2) d2 += lin(pts); else d += lin(pts);
    }
  }
  let rosas = '';
  for (const [x, y] of [[m, m], [ANCHO - m, m], [ANCHO - m, ALTO - m], [m, ALTO - m]]) {
    rosas += epitrocoide(x, y, 6, 6, 0.9, 0, 120) + epitrocoide(x, y, 6, 6, 0.9, Math.PI / 6, 120);
  }
  return `<path class="c-hebra" d="${d}"/><path class="c-hebra c-hebra-b" d="${d2}"/><path class="c-rosa" d="${rosas}"/>`
    + `<rect class="c-filete" x="${m - 5}" y="${m - 5}" width="${ANCHO - 2 * (m - 5)}" height="${ALTO - 2 * (m - 5)}" rx="4"/>`
    + `<rect class="c-filete" x="${m + 5}" y="${m + 5}" width="${ANCHO - 2 * (m + 5)}" height="${ALTO - 2 * (m + 5)}" rx="2"/>`;
}

/** Parte un texto largo en dos líneas por el espacio más cercano a la mitad. */
function partir(t) {
  const mitad = t.length / 2;
  let mejor = -1;
  for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (mejor < 0 || Math.abs(i - mitad) < Math.abs(mejor - mitad))) mejor = i;
  return mejor < 0 ? [t] : [t.slice(0, mejor), t.slice(mejor + 1)];
}

/** Certificado de altitud: `d` es `lib.datosCertificado`. Un grabado como el de un diploma, con un guilloché hecho de tus datos. */
export function certificado(d, { reservado = false } = {}) {
  // El marco, el sello y la roseta también cuentan cosas del libro.
  // La copia privada parte de un dibujo fijo, sin racha ni hito disfrazados.
  if (reservado) d = {
    nombre: d.nombre, montana: d.montana, fecha: d.fecha, lobulos: 9, trenzas: 5,
    letras: 'El valle de los osos',
  };
  const lob = Math.max(3, Math.min(48, Math.round(d.lobulos || 3)));
  const alt = Math.max(0, Math.min(1, d.altitud || 0));
  const trenzas = Math.max(1, Math.min(12, Math.round(d.trenzas || 1)));
  const hebras = 2 + Math.min(4, Math.floor(trenzas / 3)); // 2 a 6 hebras en el marco
  const cx = 240, cy = 295, R = 23 + 3 * alt; // el rosetón crece con tu altitud
  const pasos = Math.min(400, Math.max(180, lob * 8));
  let s = `<svg class="certificado" viewBox="0 0 ${ANCHO} ${ALTO}" aria-hidden="true" focusable="false"><defs>`
    + '<radialGradient id="c-papel" cx="0.5" cy="0.45" r="0.72"><stop class="c-p0" offset="0"/><stop class="c-p1" offset="0.7"/><stop class="c-p2" offset="1"/></radialGradient>'
    + '<clipPath id="c-cielo"><rect x="20" y="20" width="440" height="82" rx="6"/></clipPath></defs>';
  s += `<rect class="c-papel" width="${ANCHO}" height="${ALTO}" rx="10"/>`;
  s += marco(hebras) + frisoDiploma();
  s += '<path fill="#ffc85d" d="M211 94h58l7 8-7 8h-58l-7-8Z"/><text x="240" y="105" class="c-micro" text-anchor="middle">LIBRO DCA</text>';
  // El rosetón: tantos lóbulos como compras (de 3 a 48), su tamaño por tu altitud y una trenza por cada tramo de tu racha.
  let rosa = '', rosaB = '', trenza = '';
  for (let k = 0; k < 3; k++) rosa += epitrocoide(cx, cy, R * 0.98, lob, 1.25, (k / 3) * (TAU / lob), pasos);
  for (let k = 0; k < 2; k++) rosaB += epitrocoide(cx, cy, R * 0.6, lob, 0.85, (k + 0.5) / 2 * (TAU / lob), pasos);
  const nt = Math.min(6, 1 + Math.ceil(trenzas / 2));
  for (let k = 0; k < nt; k++) trenza += onda(cx, cy, R * 1.12, R * 0.045, lob * 2, (k / nt) * TAU, Math.min(400, lob * 16));
  s += `<g class="c-guilloche"><path class="c-rosa-a" d="${rosa}"/><path class="c-rosa-b" d="${rosaB}"/><path class="c-trenza" d="${trenza}"/>`
    + `<circle class="c-rosa-c" cx="${cx}" cy="${cy}" r="${f1(R * 0.22)}"/></g>`;

  // Los textos: el título, a quién, el saldo en letras (una o dos líneas, el tamaño baja con el largo) y la cifra.
  const nombre = esc(d.nombre ?? 'Libro DCA');
  // El nombre de la montaña (campamento 19) abre la primera línea: «En la montaña «La Ceiba», se hace constar que…». Si no cabe (un nombre
  // largo, emojis), va en su propia línea, encima.
  const pre = d.nombre ? 'Se hace constar que' : 'Se hace constar que el';
  const unidades = (t) => [...t].reduce((a, ch) => a + (ch.codePointAt(0) > 0x2fff ? 2 : 1), 0); // un emoji mide como dos letras
  const enMontana = d.montana ? `En la montaña «${d.montana}»` : '';
  const juntos = enMontana && unidades(`${enMontana}, ${pre}`) * 10.5 * 0.46 <= 380;
  s += '<text class="c-titulo" x="240" y="138" text-anchor="middle">Certificado de altitud</text>'
    + '<path class="c-regla" d="M47 129H84M396 129H433M58 125l4 4-4 4-4-4Zm364 0 4 4-4 4-4-4Z"/>'
    + (enMontana && !juntos ? `<text class="c-pre c-montana" data-ancho="412" x="240" y="151" text-anchor="middle">${esc(enMontana)},</text>` : '')
    + `<text class="c-pre" data-ancho="412" x="240" y="${enMontana && !juntos ? 164 : 156}" text-anchor="middle">${esc(juntos ? `${enMontana}, ${pre.charAt(0).toLowerCase()}${pre.slice(1)}` : enMontana ? pre.charAt(0).toLowerCase() + pre.slice(1) : pre)}</text>`
    + `<text class="c-nombre" data-ancho="388" x="240" y="185" text-anchor="middle">${nombre}</text>`
    + `<text class="c-pre" x="240" y="201" text-anchor="middle">${reservado ? 'ha dejado su huella en' : 'ha alcanzado una altitud de'}</text>`;
  const letras = String(d.letras ?? '');
  const ancho = (t, fs) => t.length * fs * 0.5; // Fraunces mide unos 0.5 em por letra
  let lineas = [letras], fs = 16;
  if (ancho(letras, fs) > 360) { lineas = partir(letras); fs = Math.max(10, Math.min(14, 360 / (Math.max(...lineas.map((l) => l.length)) * 0.5))); }
  const y0 = lineas.length === 1 ? 227 : 219;
  lineas.forEach((l, k) => { s += `<text class="c-letras" data-ancho="392" x="240" y="${f1(y0 + k * fs * 1.2)}" text-anchor="middle" font-size="${f1(fs)}">${esc(l)}</text>`; });
  const yC = 260;
  if (reservado) {
    s += '<path class="c-regla" d="M178 253H217M263 253H302M221 258l10-11 6 6 9-13 14 18Zm-12-5 3-3 3 3-3 3Zm56 0 3-3 3 3-3 3Z"/>';
  } else s += `<text class="c-cifra" data-ancho="382" x="240" y="${f1(yC)}" text-anchor="middle">${esc(entero(d.sats ?? 0))} sats · ${esc(d.btc)} BTC</text>`;

  // Abajo: la fecha a la izquierda, la constancia a la derecha y, al centro, el sello de lacre de tu última etapa.
  const pie = 293;
  const actividad = reservado ? 'Libro DCA' : `${entero(d.nCompras ?? 0)} ${d.nCompras === 1 ? 'compra' : 'compras'}${d.racha > 1 ? ` · racha de ${d.racha}` : ''}`;
  s += `<path class="c-linea" d="M42 ${pie}H182M298 ${pie}H438"/>`
    + `<text class="c-dato" x="112" y="${pie - 6}" text-anchor="middle">${esc(d.fecha)}</text>`
    + `<text class="c-rotulo" x="112" y="${pie + 12}" text-anchor="middle">FECHA</text>`
    + `<text class="c-dato" data-ancho="162" x="368" y="${pie - 6}" text-anchor="middle">${esc(actividad)}</text>`
    + `<text class="c-rotulo" x="368" y="${pie + 12}" text-anchor="middle">${reservado ? 'EXPEDICIÓN' : 'CONSTANCIA'}</text>`;
  const etapa = etapaConSelloAnterior(d.sats ?? 0); // el lacre de la última etapa con sello (las intermedias no llevan: campamento 21)
  const oro = (d.sats ?? 0) >= 1e8; // desde 1 BTC, la cera es dorada
  s += `<g class="c-sello${oro ? ' oro' : ''}" transform="translate(240 295) rotate(-8) scale(0.52)">${celda('lacres', !etapa ? 3 : conOso(etapa) ? 2 : oro ? 1 : 0, 4, 224, -53, -53, 106)}${etapa ? cifra(nombreHito(etapa)) : ''}</g>`;
  return `${s}</svg>`;
}

// ================================================================ el sello de la semana (campamento 13C)
// Una insignia de esmalte, como las de un pasaporte de senderista: el aro lleva la semana, y dentro está la montaña con tu punto a la altura
// que tenías y el número del sello. Va un poco girada y su tono cambia con la estación: añil (dic–feb), verde (mar–may), cobre (jun–ago) y
// burdeos (sep–nov).

const ESTACION = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0]; // por mes (enero = 0)
/** El sendero en zigzag por el que sube el punto dentro de la montañita del sello (de la base a la cumbre). */
const SENDA = [[32.2, 42.6], [24.6, 38.3], [32.5, 33.9], [26.4, 29.5], [28.4, 24.4]];
function enSenda(t) {
  const tramos = SENDA.slice(1).map((p, k) => Math.hypot(p[0] - SENDA[k][0], p[1] - SENDA[k][1]));
  let resto = Math.max(0, Math.min(1, t)) * tramos.reduce((a, b) => a + b, 0);
  for (let k = 0; k < tramos.length; k++) {
    if (resto <= tramos[k] || k === tramos.length - 1) { const u = Math.min(1, resto / tramos[k]), [a, b] = [SENDA[k], SENDA[k + 1]]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
    resto -= tramos[k];
  }
  return SENDA.at(-1);
}

/** Sello de una semana con compras (`lib.sellosSemana`): `grande` para la tarjeta de celebración, `nuevo` si acaba de nacer (se estampa). */
export function selloSemana(s, { grande = false, nuevo = false } = {}) {
  const k = `ss-${s.idx}${grande ? 'g' : 'p'}`, num = s.numero ?? 1;
  const tono = ESTACION[(Number(String(s.desde ?? '').slice(5, 7)) || 1) - 1], giro = Math.floor(fijo(num, 1) * 5);
  const [px, py] = enSenda(s.altitud ?? 0);
  return `<svg class="sello-sem-ico ss-t${tono} ss-g${giro}${grande ? ' grande' : ''}${nuevo ? ' nuevo' : ''}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">`
    + `<defs><path id="${k}" d="M7.7 32a24.3 24.3 0 1 1 48.6 0a24.3 24.3 0 1 1 -48.6 0"/></defs>`
    + `<text class="ss-micro"><textPath href="#${k}" textLength="150" lengthAdjust="spacing">SEMANA · ${esc(String(s.nombre ?? '').toUpperCase())} · LIBRO DCA ·</textPath></text>`
    + `<circle class="ss-yo-luz" cx="${f1(px)}" cy="${f1(py)}" r="3.6"/><circle class="ss-yo" cx="${f1(px)}" cy="${f1(py)}" r="2.1"/>`
    + `<text class="ss-num" x="32" y="50.4" text-anchor="middle">N.º ${esc(num)}</text>`
    + (s.extra ? celda('semanas', 4, 5, 208, 43, -3, 21, 'ss-extra') : '')
    // El golpe al estamparse (solo se ve en la tarjeta del sello nuevo).
    + `${nuevo ? '<circle class="ss-golpe" cx="32" cy="32" r="30"/>' : ''}</svg>`;
}

// ---------------------------------------------------------------------------------------------
// Campamento 15A · cartas para el futuro: el sobre con su lacre. El texto de la carta no existe aquí.
// ---------------------------------------------------------------------------------------------

/** El sobre cerrado. La cera lleva una montañita si se abre con una etapa y una estrella de cuatro puntas si se abre en una fecha. */
export const cartaSellada = (c) => `<svg class="carta-ico sellada${c.abre_sats != null && !c.abre_fecha ? '' : ' de-fecha'}" viewBox="0 0 112 98" aria-hidden="true" focusable="false"></svg>`;

/** La carta abierta, con el lacre partido. `abriendo` (solo la primera lectura) la monta por capas: la hoja sube del sobre y la cera se parte. */
export const cartaAbierta = ({ abriendo = false } = {}) => (abriendo
  ? '<span class="carta-ico abriendo" aria-hidden="true"><i class="ca-fondo"></i><i class="ca-carta"></i><i class="ca-frente"></i><i class="ca-mitad ca-mitad-i"></i><i class="ca-mitad ca-mitad-d"></i><i class="ca-destello"></i></span>'
  : '<svg class="carta-ico abierta" viewBox="0 0 112 98" aria-hidden="true" focusable="false"></svg>');

// 91 · Dos recuerdos para las páginas de familia: la cumbre con su bandera y las piedritas.
export const insigniaCumbre = () => '<svg class="recuerdo de-cumbre" viewBox="0 0 80 80" aria-hidden="true" focusable="false"></svg>';
export const insigniaPiedra = () => '<svg class="piedras de-3" viewBox="0 0 80 80" aria-hidden="true" focusable="false"></svg>';
