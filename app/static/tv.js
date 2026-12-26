import { $, R, S } from './estado.js';
import { abrirVisitas } from './privacidad.js';
import { pintarSenales } from './senal-precio.js';
import { encuadrarPauta, osoGaleria, recortePauta } from './arte-historia.js';
import { satsConUnidad, chocan, corrimientoReloj, derivaTele, dibujosListos, fechaCorta, fechaEscrita, hoyISO, medianocheSV, modoTele, muestrasSismo, rejilla, riel, sitioLibre, tarjetaFiesta, textoReloj, usdMovimiento, usd, usd0 } from './lib.js';
import { sismografo } from './arte.js';
import { sinMovimiento } from './movimiento.js';
import { pintarMontana } from './pintar.js';
import { franjaDelTren, reposarMontana } from './montana.js';
import { colgarObra, dibujoDe, detalleDe, leyendaDeSala } from './historia.js';
import { preferenciaCronista } from './anuario.js';
import { paginasSala, laminaSala, escenaDeSala, lucesDeSala } from './sala.js';
import { caminoTV, cargarRed, girarFechaTV, pintarRed } from './red.js';

import { tele } from './tresd.js';
import { CLAVE_DUERME, horaReloj, teleDuermeActiva } from './reloj-tv.js';

export { horaReloj, teleDuermeActiva };

// Modo pantalla grande (idea 59): la montaña, el saldo y el último movimiento a pantalla completa, con letra grande y sin controles,
// para dejar la app en un televisor de casa. Se entra desde «Tu cuenta» o abriendo la dirección con `#tv` (el televisor inicia sesión una
// vez con una cuenta de lector y se queda ahí). Solo lectura: no pide nada nuevo al servidor; se actualiza sola cada minuto, como siempre.
// (Campamento 21B) La tele de la sala: un reloj, ninguna tarjeta sobre el sendero, «Tú» ni los rótulos (cada una se coloca donde cabe).
const raiz = document.documentElement;
export const enTV = () => raiz.dataset.tv === '1';
let bloqueo = null, reposo = null;

// Un punto por precio recibido en esta sesión. Se muestra solo el intervalo
// observado, de hasta seis horas, y se empieza de nuevo a medianoche.
let muestras = [], ultimaMuestra = 0, tiraDesde = 0, nuevoDia = false;
function pintarSismo() {
  const caja = $('tv-sismo');
  const antes = caja.hidden;
  if (!S.precio) { caja.hidden = true; if (!antes) programarColocar(); return; }
  const ahora = Date.now();
  const medianoche = medianocheSV(ahora);
  if (tiraDesde && medianoche > tiraDesde) {
    muestras = [];
    nuevoDia = true;
  }
  tiraDesde = medianoche;
  if (S.precioTs && S.precioTs !== ultimaMuestra) { muestras.push({ t: ahora, p: S.precio }); ultimaMuestra = S.precioTs; if (muestras.length > 2000) muestras.shift(); }
  const m = muestrasSismo(muestras, ahora, { desdeMs: medianoche });
  caja.hidden = m.puntos.length < 2;
  if (caja.hidden !== antes) programarColocar();
  if (caja.hidden) return;
  const minutos = Math.floor(m.ms / 60000);
  const periodo = minutos ? [minutos >= 60 && `${Math.floor(minutos / 60)} h`, minutos % 60 && `${minutos % 60} min`].filter(Boolean).join(' ') : `${m.n} lecturas`;
  const precio = m.max - m.min < 1 ? usd : usd0;
  const rango = m.min === m.max ? precio(m.min) : `${precio(m.min)} – ${precio(m.max)}`;
  pintarSenales(`${usd(m.ultima)}. En ${periodo}, entre ${usd(m.min)} y ${usd(m.max)}.`);
  $('sm-precios').innerHTML = `<div class="sm-datos"><b>BTC · ${periodo}</b><span>${rango}</span></div>` + sismografo(m);
  caja.classList.toggle('arranca', nuevoDia);
  nuevoDia = false;
}

/** La fiesta de la tele (idea 5): al anotarse una compra, una tarjeta grande en la escena unos segundos (la montaña sube con su celebración). */
let fiestaTimer = 0;
function guardarFiesta() {
  clearTimeout(fiestaTimer);
  const caja = $('tv-fiesta');
  caja.hidden = true;
  caja.classList.remove('va');
  delete caja.dataset.sitio;
  // Al regresar de otra pantalla solo importa el último apunte vigente.
  for (const id of ['tvf-k', 'tvf-txt', 'tvf-sub']) $(id).textContent = '';
}

export function fiestaTV(antes, despues, sats) {
  if (cerrarPaseo) return;
  dejarSala();
  ocultarMarco(true); // una compra nueva siempre gana al marco de la historia
  if (letrero) { letrero.entraCompra(antes, sats); return; }
  const t = tarjetaFiesta(antes, despues, sats);
  const caja = $('tv-fiesta');
  caja.dataset.sello = t.sello;
  $('tvf-k').textContent = t.titulo;
  $('tvf-txt').textContent = t.texto;
  $('tvf-sub').textContent = t.sub;
  caja.classList.toggle('grande', t.grande);
  caja.classList.remove('compacta', 'breve');
  delete caja.dataset.sitio; delete caja.dataset.x; delete caja.dataset.y;
  caja.hidden = false;
  colocarTarjetas(); // ya, antes de que se vea: nunca aparece encima del sendero
  caja.classList.remove('va'); void caja.offsetWidth; caja.classList.add('va');
  clearTimeout(fiestaTimer);
  fiestaTimer = setTimeout(() => { guardarFiesta(); programarColocar(); }, t.grande ? 12_000 : 9_000);
}

// ------------------------------------------------------------------------- el reloj (campamento 21B, idea 15)
let relojPintado = '';
function pintarReloj(ms = Date.now()) {
  const { h, m } = horaReloj(ms);
  const dia = window.libroCielo?.dia() ?? new Date(ms).toISOString().slice(0, 10);
  const clave = `${dia} ${h}:${m}`;
  if (clave === relojPintado) return;
  relojPintado = clave;
  const t = textoReloj(h, m);
  $('tvr-h').textContent = t.hora;
  $('tvr-ap').textContent = t.sufijo;
  $('tvr-hora').setAttribute('transform', `rotate(${(h % 12) * 30 + m / 2} 24 24)`);
  $('tvr-min').setAttribute('transform', `rotate(${m * 6} 24 24)`);
  $('tvr-f').textContent = fechaEscrita(dia, dia);
  $('tvr-t').setAttribute('datetime', `${dia}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
}

export function pintarTV() {
  if (!enTV()) return;
  if (sala && sala.compras !== S.compras) {
    // También una edición, una venta o una anulación puede cambiar el año
    // expuesto. Retirar las cifras antiguas incluso con el mando en pausa.
    if (cerrarPaseo) {
      // Reemplazar la página caducada bajo la proyección opaca. Al volver
      // se verá el mirador y no el saldo anterior ni la nueva compra.
      sala.compras = S.compras;
      sala.paginas = paginasSala(R.items,listosTele());
      sala.indice = sala.paginas.findIndex(p=>p.escena==='lago');
      sala.resta = sala.paso;
      pintarLamina();
    } else dejarSala();
  }
  pintarSismo();
  pintarReloj();
  letrero?.pintaLetrero();
  // El nombre de la montaña (campamento 19), bajo la marca: lo que la familia ve en la sala.
  const nom = $('tv-nombre');
  nom.hidden = !S.montana;
  nom.textContent = S.montana ? `Montaña «${S.montana}»` : '';
  // El último movimiento: una etiqueta pequeña y el dato. El texto se lee igual que antes («Último movimiento: 13 nov · +31,795 sats…»).
  const u = R.items?.at(-1);
  $('tvu-k').textContent = u ? 'Último movimiento' : 'Todavía no hay movimientos.';
  if (u) $('tvu-k').append(Object.assign(document.createElement('span'), { className: 'sr', textContent: ': ' }));
  $('tvu-v').textContent = u ? `${fechaCorta(u.fecha)} · ${u.tipo === 'venta' ? '−' : '+'}${satsConUnidad(u.sats)} (${usdMovimiento(u.monto)})${u.tipo === 'venta' ? ' · venta' : ''}` : '';
  $('tvu-v').hidden = !u;
  programarColocar();
}

// ------------------------------------------------------------------------- dónde va cada tarjeta (campamento 21B, idea 15)
// La escena se compone sola (la montaña, el saldo, el precio) y las tarjetas de la tele van encima, así que no pueden ir en un sitio fijo:
// en una pantalla 16:9 el pie es el arranque del sendero; en una vertical, la falda; con otra letra, «Vamos aquí» cambia de lado. Se mide lo
// dibujado (el trazo del sendero, «Tú», los rótulos, los hitos, el saldo y el precio) y cada tarjeta va al primer sitio libre de su lista
// de preferencias, dejando un margen. Si sigue libre donde estaba, no se mueve (nada salta). Si no cabe en ninguno, no sale: nunca tapa un dato.
const MARGEN = 16; // la separación mínima con lo que no se puede tapar
const R_SENDERO = 14; // medio ancho del camino con su talud (el ancho llega a 12 px abajo en escritorio)
const TARJETAS = ['tv-fiesta', 'tv-ultimo', 'tv-reloj', 'tv-sismo', 'tv-red'];

const cajaDe = (el, base) => { const b = el.getBoundingClientRect(); return { x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height }; };

/** Lo que una tarjeta no puede tapar (`duros`) y lo que mejor no tapa si hay sitio en otra parte (`suaves`: el sol o la luna). */
export function obstaculosTV(base = document.querySelector('.escena').getBoundingClientRect()) {
  // (495) Con el valle en 3D, lo que se esquiva es lo suyo, medido desde su cámara.
  const tres = tele.estorbos?.(base);
  if (tres) {
    for (const el of document.querySelectorAll('.escena .marca, #tv-nombre:not([hidden]), #cotizacion, #t-saldo, #s-saldo-v, #s-valor, .tv-salir')) tres.duros.push(cajaDe(el, base));
    return { ...tres, duros: tres.duros.filter((o) => o.w > 0 && o.h > 0) };
  }
  const duros = [], suaves = [];
  const svg = $('montana').querySelector('svg');
  const camino = svg?.querySelector('#m-sendero');
  if (camino) {
    // El sendero: muestras del trazo cada 10 px (`getPointAtLength` del sendero usa la tabla de montana.js: es barato).
    const m = camino.getScreenCTM(), L = camino.getTotalLength();
    if (m && L) {
      for (let l = 0; l <= L + 9; l += 10) {
        const p = camino.getPointAtLength(Math.min(l, L));
        const x = m.a * p.x + m.c * p.y + m.e - base.left, y = m.b * p.x + m.d * p.y + m.f - base.top;
        duros.push({ x: x - R_SENDERO, y: y - R_SENDERO, w: 2 * R_SENDERO, h: 2 * R_SENDERO });
      }
    }
    // «Tú», los rótulos (campamentos, cumbre, etapa, «hace 1 año», la placa de «Tú»), los hitos, la bandera de la meta y los osos de la
    // cumbre si se ven (campamento 25). (Van en el frente, otro <svg> sobre el principal: montana.js, `enCapas`; por eso se buscan en todo #montana.)
    for (const el of $('montana').querySelectorAll('#m-etiquetas > *, #m-yo .yo-anillo, #m-yo .oso-tu, #m-eco .eco-fantasma, .campo .campo-ico, .campo .banderin, #m-osos.osos:not([visibility="hidden"], .sin-nieve) > .oso')) duros.push(cajaDe(el, base));
    // (El sol y la luna van en la capa del cielo, un <svg> aparte del principal: montana.js, `enCapas`.)
    for (const el of $('montana').querySelectorAll('.sol .sol-disco, .luna .luna-sombra')) suaves.push(cajaDe(el, base)); // el disco, no su halo
  }
  // También el reloj y el último movimiento dejan libre la orilla y la plaza.
  const cajaEl = s => { const e = $('montana').querySelector(s); return e && cajaDe(e, base); };
  // (Campamento 68) El pueblo, sin sus piscuchas: la caja de `.v-pueblo` llega hasta la piscucha más alta (media pantalla) y, con ellas
  // en el cielo, la altura no encontraba sitio nunca. El techo del pueblo es la cruz de la torre (tres campanas sobre la campana); las
  // piscuchas se esquivan una a una.
  const todo = cajaEl('.v-pueblo'), torre = cajaEl('.v-ig-campana'), lago = cajaEl('.lago');
  const techo = todo && torre ? Math.max(todo.y, torre.y - 3 * torre.h) : todo?.y;
  const pueblo = todo ? { x: todo.x, y: techo, w: todo.w, h: todo.y + todo.h - techo } : null;
  if (pueblo) duros.push(pueblo);
  if (lago) duros.push(lago);
  // Lo que se lee arriba: la marca, el nombre de la montaña, el precio y el saldo.
  // «Salir de pantalla grande» solo se ve unos segundos tras mover el ratón, pero su sitio es siempre el mismo: ninguna tarjeta se pone debajo.
  for (const el of document.querySelectorAll('.escena .marca, #tv-nombre:not([hidden]), #cotizacion, #t-saldo, #s-saldo-v, #s-valor, .tv-salir')) duros.push(cajaDe(el, base));
  const vale = (o) => o.w > 0 && o.h > 0;
  return { duros: duros.filter(vale), suaves: suaves.filter(vale), pueblo, lago };
}

// También se aplica al conservar una posición mientras sube el oso y al
// aprovechar el hueco estrecho que queda bajo el saldo en vertical.
function cabeTV({ W, H, area }, { x, y, w, h }, borde) {
  return x >= Math.max(borde, area.x1) && y >= Math.max(borde, area.y1)
    && x + w <= Math.min(W - borde, area.x2) && y + h <= Math.min(H - borde, area.y2);
}

/** Los sitios que prueba cada tarjeta, en orden: primero los que siguen la composición (bajo el saldo, junto al precio), luego cualquiera. */
function candidatos(id, caja, g) {
  const { W, H, borde, saldoB, cot, gap } = g;
  const L = Math.max(g.area.x1, Math.round(borde / 2), g.L - caja.pad); // el texto de la tarjeta, alineado con el del saldo
  const Rr = Math.min(g.area.x2, cot.x + cot.w);
  const x1 = Math.max(borde, g.area.x1), y1 = Math.max(borde, g.area.y1);
  const xMax = Math.min(W - borde, g.area.x2) - caja.w, yMax = Math.min(H - borde, g.area.y2) - caja.h;
  const bajoSaldo = riel(L, saldoB + gap, 0, 12, { y2: yMax });
  const bajoPrecio = riel(Rr - caja.w, cot.y + cot.h + gap, 0, 12, { y2: yMax });
  const paso = Math.max(24, Math.round(Math.min(W, H) / 40));
  const todo = (ax, ay) => rejilla(ax, ay, { x1, x2: xMax, y1, y2: yMax, paso, ky: 0.6 });
  if (id === 'tv-reloj') {
    // Junto al precio, en la misma fila (la barra de arriba: marca … reloj · precio) y con su mismo fondo de cielo; si ahí no cabe (la
    // cumbre sube hasta esa fila), en la esquina de abajo a la derecha, como el reloj de un canal; si tampoco, bajo el precio o donde quepa.
    const x0 = cot.x - Math.max(MARGEN + 2, Math.round(gap * 0.6)) - caja.w;
    return [...riel(x0, Math.max(8, g.area.y1, cot.y + (cot.h - caja.h) / 2), -16, 0, { x1 }).map((c) => ({ ...c, donde: 'cielo' })),
      ...riel(Rr - caja.w, yMax, -16, 0, { x1: Math.max(x1, Rr - 2 * caja.w) }), ...bajoPrecio, ...todo(Rr - caja.w, yMax)];
  }
  if (id === 'tv-sismo') return [...bajoPrecio, ...bajoSaldo, ...todo(Rr - caja.w, H / 2)];
  // El último movimiento va con el saldo: debajo, alineado con él; si no, abajo a la izquierda o donde quepa. La fiesta ocupa su sitio
  // mientras dura (dice lo mismo, en grande) y, si no cabe ahí, el más cercano.
  return [...bajoSaldo, ...riel(L, yMax, 16, 0, { x2: xMax }), ...todo(L, saldoB + gap)];
}

let colocando = 0;
/**
 * Coloca las tarjetas visibles. Cada una va al mejor sitio libre de su lista; mientras «Tú» sube (los rótulos se quitan y se vuelven a
 * poner al llegar) las que ya tienen sitio no se mueven si siguen libres, para no ir y venir. Se llama sola cuando cambia algo.
 */
export function colocarTarjetas() {
  if (!enTV() || !S.cargado || dormida) return; // dormida, la escena no se dibuja: se coloca al despertar
  if (raiz.hasAttribute('data-tv-pasea') && $('tv-fiesta').hidden) return; // (495) la cámara anda de paseo: se coloca al volver
  const escena = document.querySelector('.escena'), base = escena.getBoundingClientRect();
  const W = base.width, H = base.height;
  if (!W || !H) return;
  const host = $('montana');
  const plano = host.querySelector(':scope > svg[role="img"]')?.viewBox.baseVal;
  // Al entrar desde Resumen o al girar, la caja puede haber crecido un
  // fotograma antes que el relieve. Con las dos alturas mezcladas el
  // andén se iría encima del sol. El observador del dibujo vuelve a
  // colocar al cambiar el SVG. Misma tolerancia de altura que pintar.js.
  if (plano && (plano.width !== host.clientWidth || Math.abs(plano.height - host.clientHeight) > 2)) {
    for (const id of TARJETAS) {
      const el = $(id);
      el.dataset.sitio = '0';
      delete el.dataset.x;
      delete el.dataset.y;
    }
    caminoTV(host, null);
    return;
  }
  if (plano && apertura) revelarTele();
  const subiendo = !host.querySelector('#m-etiquetas > *');
  // La fiesta ocupa el sitio del último movimiento mientras dura (dice lo mismo, en grande); al acabar, vuelve la tarjeta con el dato nuevo.
  const fiesta = !$('tv-fiesta').hidden;
  const ultimo = $('tv-ultimo');
  if (fiesta) {
    ultimo.dataset.sitio = '0'; delete ultimo.dataset.x; delete ultimo.dataset.y;
    // Al girar, volver a probar con el sello completo. En los demás
    // fotogramas conservar la composición para evitar medir tres veces.
    const aviso = $('tv-fiesta');
    const espacio = W + 'x' + H;
    if (aviso.dataset.espacio !== espacio) {
      aviso.dataset.espacio = espacio;
      aviso.classList.remove('compacta', 'breve');
    }
  }
  const r = (id) => { const e = $(id); return e && !e.hidden && e.getClientRects().length ? cajaDe(e, base) : null; };
  const saldo = ['t-saldo', 's-saldo-v', 's-valor'].map(r).filter(Boolean);
  const cot = r('cotizacion') ?? { x: W - 24, y: 16, w: 0, h: 0 };
  const borde = Math.max(14, Math.round(Math.min(W, H) * 0.025));
  // `L`: donde empieza el texto del saldo («Saldo del libro»; la cifra grande asoma un poco a la izquierda por el dibujo de sus dígitos).
  // La cámara y la franja de gestos pueden cambiar de lado al girar.
  // Leer las cuatro distancias juntas, antes de mover las tarjetas.
  const margenes = getComputedStyle(escena).getPropertyValue('--tv-area').trim();
  const [arriba, derecha, abajo, izquierda] = (margenes || '0 0 0 0').split(/\s+/).map(Number.parseFloat);
  const area = { x1: izquierda, y1: arriba, x2: W - derecha, y2: H - abajo };
  const g = { W, H, borde, area, gap: Math.max(MARGEN + 2, Math.round(borde * 1.1)), cot, L: saldo[0]?.x ?? borde, saldoB: saldo.length ? Math.max(...saldo.map((b) => b.y + b.h)) : H / 3 };
  const { duros, suaves, pueblo, lago, sobre, ancha } = obstaculosTV(base);
  const opts = { W, H, margen: MARGEN, borde: 6 }; // del borde de la pantalla basta con no salirse; los rieles ya dejan su margen
  const puestas = new Map();
  const vertical = W < 900 && H >= W;
  const via = !sobre && franjaDelTren(host);
  const colocar = (id) => {
    const el = $(id);
    if (el.hidden) { delete el.dataset.sitio; return true; }
    const caja = { w: el.offsetWidth, h: el.offsetHeight, pad: Number.parseFloat(getComputedStyle(el).paddingLeft) || 0 };
    const otras = [...puestas.values()];
    // Reservar la vía incluso durante la espera dentro del túnel.
    if (via) otras.push(via);
    let lista = candidatos(id, caja, g);
    if (area.x1 || area.y1 || area.x2 < W || area.y2 < H) {
      lista = lista.filter(c => cabeTV(g, { ...c, ...caja }, opts.borde));
    }
    if (subiendo && el.dataset.x != null) {
      const actual = { x: Number(el.dataset.x), y: Number(el.dataset.y), donde: el.dataset.donde };
      if (cabeTV(g, { ...actual, ...caja }, opts.borde)) lista.unshift(actual);
    }
    let s = sitioLibre(caja, lista, [...duros, ...suaves, ...otras], opts) ?? sitioLibre(caja, lista, [...duros, ...otras], opts);
    if (!s && (W < 1100 || H < 600)) {
      s = sitioLibre(caja, lista, [...duros, ...otras], { ...opts, margen: 7 });
    }
    if (!s && vertical && id === 'tv-ultimo') s = huecoVertical(g, caja, [...duros, ...otras], sobre ?? probarMontana(host, base));
    if (!s) { el.dataset.sitio = '0'; delete el.dataset.x; delete el.dataset.y; puestas.delete(id); return false; }
    puestas.set(id, { ...s, x: Math.round(s.x), y: Math.round(s.y), ...caja });
    return true;
  };
  // La fiesta va primero (es lo que importa en ese momento; el reloj y el sismógrafo se apartan) y, si no cabe entera, en su versión compacta.
  // En vertical la vía cabe dentro de la estación y comparte el cielo
  // con el apunte. Al recibir una compra, el aviso conserva la prioridad.
  // Cuando solo hay un hueco, cada quinto turno de la estación
  // conserva veinte segundos para consultar el último movimiento.
  const turnoApunte = (vueltaRed - inicioRed) % 5 === 4;
  const bajo = W < 1100 && (H < 540 || (H <= 700 && !$('tv-sismo').hidden));
  const estacionPrimero = (vertical || bajo) && !fiesta && !turnoApunte;
  if (estacionPrimero) colocarRed(g, base, duros, puestas, suaves, vertical, pueblo, lago, sobre);
  // (652) Con una montaña ancha arriba, bajo el precio no cabe nada: su traza y el último bloque se turnan el sitio que queda, cuarenta segundos cada uno.
  const turnos = Boolean(ancha) && !vertical && !bajo && !fiesta && !$('tv-red').hidden && !$('tv-sismo').hidden;
  for (const id of ['tv-red', 'tv-sismo']) $(id).classList.toggle('por-turnos', turnos);
  const tocaRed = turnos && (vueltaRed - inicioRed) % 4 > 1;
  for (const id of fiesta ? ['tv-fiesta', 'tv-reloj', 'tv-sismo'] : ['tv-ultimo', 'tv-reloj', ...(tocaRed ? [] : ['tv-sismo'])]) {
    if (colocar(id) || id !== 'tv-fiesta') continue;
    // En un hueco muy estrecho el texto exacto se conserva sin el dibujo.
    const caja = $(id);
    if (!caja.classList.contains('compacta')) {
      caja.classList.add('compacta');
      if (colocar(id)) continue;
    }
    if (!caja.classList.contains('breve')) {
      caja.classList.add('breve');
      colocar(id);
    }
  }
  if (!estacionPrimero) colocarRed(g, base, duros, puestas, suaves, vertical, pueblo, lago, sobre);
  if (tocaRed) {
    if (puestas.has('tv-red')) $('tv-sismo').dataset.sitio = '0'; else colocar('tv-sismo');
  }
  moverTarjetas(puestas, base, duros);
}

// Antes de mover nada, medir el recorrido completo de todas las tarjetas.
// Si llega el bloque mientras el apunte aún se desliza hacia arriba, su
// destino puede estar libre pero el camino pasa por la estación.
function moverTarjetas(puestas, base, duros) {
  const pasos = Array.from(puestas, ([id, s]) => {
    const el = $(id);
    const anterior = el.dataset.sitio === '1' ? cajaDe(el, base) : null;
    const recorrido = anterior ? {
      x: Math.min(anterior.x, s.x), y: Math.min(anterior.y, s.y),
      w: s.w + Math.abs(anterior.x - s.x), h: s.h + Math.abs(anterior.y - s.y)
    } : s;
    return { el, s, recorrido, entrada: !anterior };
  });
  const directas = [];
  for (const paso of pasos) {
    const { el, s, recorrido, entrada } = paso;
    if (entrada || duros.some(o => chocan(recorrido, o, 2))
        || pasos.some(otro => otro !== paso && chocan(recorrido, otro.recorrido, 2))) {
      delete el.dataset.asentada;
      directas.push(el);
    }
    el.style.translate = `${s.x}px ${s.y}px`;
    el.dataset.x = String(s.x); el.dataset.y = String(s.y); el.dataset.sitio = '1';
    if (s.donde) el.dataset.donde = s.donde; else delete el.dataset.donde;
  }
  if (directas.length) {
    // Aplicar de una vez antes de devolver la transición en teles lentas.
    void directas[0].offsetWidth;
    for (const el of directas) el.dataset.asentada = '1';
  }
}

// ------------------------------------------------------------------------- el nodo en la escena (campamento 60)
// La estación busca hueco bajo el último apunte o en el cielo libre. La
// vía se comprueba aparte, entre el pueblo y la orilla del lago.
const MARGEN_RED = 20;
// La silueta y sus coordenadas no cambian entre candidatos. Una sola
// consulta al SVG, incluso si una pantalla estrecha requiere muchos intentos.
function probarMontana(host, base) {
  const monte = host.querySelector(':scope > svg .monte'), m = monte?.getScreenCTM?.();
  if (!monte || !m) return () => false;
  const inv = m.inverse(), p = monte.ownerSVGElement.createSVGPoint();
  return r => {
    for (const fx of [0, 0.5, 1]) for (const fy of [0, 0.5, 1]) {
      const px = base.left + r.x + r.w * fx, py = base.top + r.y + r.h * fy;
      p.x = inv.a * px + inv.c * py + inv.e;
      p.y = inv.b * px + inv.d * py + inv.f;
      try { if (monte.isPointInFill(p)) return true; } catch { return false; }
    }
    return false;
  };
}
// La deriva de la TV mueve el saldo hasta 12 px. En un retrato corto
// queda un hueco entre la ganancia y «Vamos aquí». Probarlo solo si
// fallaron los sitios normales, sin encoger el dato ni tapar el sendero.
function huecoVertical(g, caja, evitar, sobreMontana) {
  // En 320 px el rótulo «10M sats» deja 147 px a su izquierda.
  // Reservar seis al borde y al menos cinco al halo sin apretar las cifras.
  for (const margen of [10, 8, 6, 5]) {
    const y = Math.ceil(g.saldoB + margen);
    for (const x of [g.borde, 8, 6]) {
      const r = { x, y, w:caja.w, h:caja.h };
      if (!cabeTV(g, r, 6)) continue;
      if (!evitar.some(o => chocan(r, o, margen)) && !sobreMontana(r)) return { x, y };
    }
  }
  return null;
}

// La vía baja del pueblo al lago si queda suelo libre. Elegir su
// posición antes de medir la tarjeta evita que la miniatura cambie
// el alto del cartel después de colocarlo.
function sitioViaducto(g, pueblo, libre) {
  const t = Math.round(26 * Math.min(1.8, Math.max(0.6, Math.min(g.W / 1920, g.H / 1080))));
  const largo = Math.round(Math.min(1210, 28 * t, Math.max(300, g.W * 0.36)));
  const inicio = pueblo ? pueblo.x + pueblo.w + t : g.W * 0.33;
  for (let y = g.H - Math.round(t * 1.6); y > g.H * 0.7; y -= Math.round(t * 0.5)) {
    for (let x0 = inicio; x0 + largo < g.W - g.borde - t; x0 += 16) {
      const franja = { x: x0 - t, y: y - t * 1.5, w: largo + 2 * t, h: t * 2.6 };
      if (libre(franja, 6)) return { x0, x1: x0 + largo, y, t, franja };
    }
  }
  return null;
}

function colocarRed(g, base, duros, puestas, suaves, vertical, pueblo, lago, sobre) {
  const host = $('montana'), el = $('tv-red'), cajaEl = (s) => { const e = host.querySelector(s); return e ? cajaDe(e, base) : null; };
  const otras = [...puestas.values()];
  const piscuchas = sobre ? [] : [...host.querySelectorAll('.v-pis-a')].map((e) => cajaDe(e, base)).filter((c) => c.w > 0);
  const evitar = [...duros, ...otras];
  const apunte = puestas.get('tv-ultimo');
  const separacion = g.H < 980 ? 10 : MARGEN_RED;
  const libre = (r, m) => cabeTV(g, r, 4)
    && !evitar.some(o => chocan(r, o, o === apunte ? Math.min(m, separacion) : m));
  // La guirnalda de las fiestas cuelga sobre el mismo prado. Reservar
  // el ancho de los banderines incluso si los vagones quedan en un extremo.
  const papel = !sobre && !vertical && cajaEl('.papel-picado');
  if (papel?.w && papel.h) evitar.push(papel);
  // (495) En el 3D el tren ya cruza el valle: la última hora se lee en la tarjeta.
  const sitio = vertical || sobre ? null : sitioViaducto(g, pueblo, libre);
  if (!sitio) caminoTV(host, null, !sobre);
  else $('tvred-via').toggleAttribute('hidden', true);
  // Primero se intenta mantener la columna de lectura de la portada.
  if (el.hidden || !pueblo) { el.dataset.sitio = '0'; } else {
    const caja = { w: el.offsetWidth, h: el.offsetHeight };
    const lista = [];
    if (vertical) {
      const y = Math.ceil(g.saldoB + 10);
      for (const x of [g.borde, 8]) lista.push({ x, y });
    }
    if (apunte) {
      const y = Math.ceil(apunte.y + apunte.h + separacion + 1);
      for (let x = apunte.x; x >= 4; x -= 8) lista.push({ x, y });
    }
    // En horizontal baja queda un hueco entre la marca y el reloj.
    if (g.H < 540 && g.W > g.H) {
      const marca = document.querySelector('.escena .marca');
      if (marca) {
        const m = cajaDe(marca, base);
        lista.push({ x: Math.ceil(m.x + m.w + MARGEN_RED + 1), y: 8 });
      }
    }
    for (let y = pueblo.y - Math.round(g.H * 0.075) - caja.h; y >= g.saldoB + g.gap; y -= 12) for (const x of [g.borde * 1.4, g.borde * 2.6, g.borde * 4, g.borde * 6, g.borde * 8, g.borde * 10, g.borde * 12]) lista.push({ x: Math.round(x), y });
    // (68) Y, por si el cielo del pueblo está tomado por las piscuchas y sus hilos, el cielo del otro lado de la montaña (sobre el lago,
    // bajo el astro), desde el borde derecho: van después en la lista (solo si a la izquierda no hay sitio limpio).
    for (let y = (lago ? lago.y : g.H * 0.85) - Math.round(g.H * 0.075) - caja.h; y >= g.saldoB + g.gap; y -= 12) for (const k of [1.4, 3, 5, 7]) lista.push({ x: Math.round(g.W - g.borde * k - caja.w), y });
    // En una pantalla baja puede quedar libre un extremo del cielo
    // incluso a la altura del saldo. Se mide el texto, no la fila entera.
    const extremos = [g.cot.x + g.cot.w - caja.w, g.W - g.borde - caja.w, g.borde];
    // Si el astro está bajo el precio, dejarle libre el disco completo.
    if (!sitio && !vertical) for (const o of suaves) extremos.push(o.x - caja.w - 8);
    for (let y = Math.ceil(g.cot.y + g.cot.h + MARGEN_RED + 1); y + caja.h < g.H * .76; y += 12) {
      for (const x of extremos) lista.push({ x: Math.round(x), y });
    }
    // Primero, sin tocar ninguna piscucha ni su hilo; si no hay ningún sitio así, se le permite pasar junto a una (son pequeñas y se mueven).
    // …ni sus hilos (un trazo largo en diagonal: su caja no sirve; se miran puntos a lo largo, cada 14 px, en píxeles de la escena).
    const hilos = [];
    if (!sobre) for (const h of host.querySelectorAll('.v-pis-hilo')) {
      const m = h.getScreenCTM?.(), largo = h.getTotalLength?.() ?? 0;
      if (!m || !largo) continue;
      const paso = Math.max(14 / Math.max(0.01, Math.hypot(m.a, m.b)), largo / 400);
      for (let l = 0; l <= largo; l += paso) { const q = h.getPointAtLength(l); hilos.push({ x: m.a * q.x + m.c * q.y + m.e - base.left, y: m.b * q.x + m.d * q.y + m.f - base.top }); }
    }
    const toca = (r) => piscuchas.some((o) => r.x < o.x + o.w + 8 && o.x < r.x + r.w + 8 && r.y < o.y + o.h + 8 && o.y < r.y + r.h + 8)
      || hilos.some((q) => q.x > r.x - 6 && q.x < r.x + r.w + 6 && q.y > r.y - 6 && q.y < r.y + r.h + 6);
    // Reservar la vía aunque el tren esté dentro del túnel. En una
    // pantalla baja se conserva el dato si queda un solo hueco.
    const tren = !sobre && franjaDelTren(host);
    const sobreMontana = sobre ?? probarMontana(host, base);
    let s, mejor = Infinity;
    for (const c of lista) {
      const r = { ...c, ...caja };
      if (!libre(r, vertical || g.H < 540 ? 9 : MARGEN_RED) || (sitio && chocan(r, sitio.franja, 6)) || sobreMontana(r)) continue;
      // Preferir una piscucha en segundo plano a cubrir el tren o el astro.
      if (tren && chocan(r, tren, 5)) continue;
      const cruces = (suaves.some(o => chocan(r, o, 5)) ? 2 : 0) + (toca(r) ? 1 : 0);
      if (cruces < mejor) { s = c; mejor = cruces; }
      if (!cruces) break;
    }
    if (!s && vertical) s = huecoVertical(g, caja, evitar, sobreMontana);
    if (!s) el.dataset.sitio = '0';
    else {
      const estacion = { x: Math.round(s.x), y: Math.round(s.y), ...caja };
      puestas.set('tv-red', estacion);
      evitar.push(estacion);
    }
  }
  if (!sitio) return;
  const { t } = sitio;
  // (Campamento 68) El rótulo dice cuántos bloques y no se monta en los árboles de delante: se prueba sobre el extremo del lago y, si
  // ahí hay un árbol, sobre el del pueblo; si tampoco, no sale.
  const arboles = [...host.querySelectorAll(':scope > svg.frente :is(path, polygon)')].map((e) => cajaDe(e, base)).filter((c) => c.w > 0 && c.w < g.W * 0.4); // lo que se pinta por delante del camino
  const cabe = (x, ancho = 11.4) => { const r = { x, y: sitio.y - t * 3.1, w: t * ancho, h: t * 1.45 }; return libre(r, 6) && !arboles.some((o) => r.x < o.x + o.w + 6 && o.x < r.x + r.w + 6 && r.y < o.y + o.h && o.y < r.y + r.h); };
  if (cabe(sitio.x1 - t * 11.4)) sitio.rotulo = cabe(sitio.x0, 4) ? 'ambos' : 'fin';
  else sitio.rotulo = cabe(sitio.x0) ? 'inicio' : false;
  caminoTV(host, sitio); // (solo lo rehace si cambió: si no, cada cambio en #montana volvería a colocar)
}
/** Junta los avisos de «algo cambió» de un mismo momento en una sola colocación. */
function programarColocar() {
  if (!enTV() || colocando) return;
  colocando = setTimeout(() => requestAnimationFrame(() => { colocando = 0; colocarTarjetas(); }), 60);
}
// La montaña se redibuja por su cuenta (cambio de tamaño, subida de «Tú» que quita y vuelve a poner los rótulos): se vuelve a mirar.
// Los vigías solo se conectan mientras se ve la tele (`arrancar`) y se sueltan al salir: fuera de ella no cuestan nada.
let vigias = null;
function vigilar(si) {
  if (!si) { for (const v of vigias ?? []) v.disconnect(); vigias = null; return; }
  if (vigias) return;
  const mo = new MutationObserver(cambios => {
    // Durante la subida el reloj puede aprovechar el sitio de la cumbre.
    // Al volver los rótulos, resolver el cruce en el mismo fotograma.
    if (cambios.some(c => c.target.id === 'm-etiquetas' && c.addedNodes.length && c.target.isConnected && c.target.childElementCount)) {
      colocarTarjetas();
    } else programarColocar();
  });
  mo.observe($('montana'), { childList: true, subtree: true });
  const ro = new ResizeObserver(() => programarColocar());
  ro.observe(document.querySelector('.escena'));
  for (const id of TARJETAS) ro.observe($(id));
  // Si el precio o la fuente llegan tarde, los 60 ms de agrupación pueden dejar
  // al reloj encima de la nueva cifra. Resolver ese cruce antes de pintar.
  const cabecera = new ResizeObserver(() => {
    const reloj = $('tv-reloj');
    if (reloj.dataset.sitio === '1') {
      const base = document.querySelector('.escena').getBoundingClientRect();
      if (chocan(cajaDe(reloj, base), cajaDe($('cotizacion'), base), MARGEN)) {
        colocarTarjetas();
        return;
      }
    }
    programarColocar();
  });
  for (const id of ['cotizacion', 's-saldo-v', 's-valor', 'tv-nombre']) cabecera.observe($(id));
  vigias = [mo, ro, cabecera];
}
tele.colocar = programarColocar;
document.fonts?.ready.then(() => programarColocar());
// (60) Cuando llega el dato de la red (la altura, la última hora, la fecha que gira), se vuelve a colocar lo del nodo.
document.addEventListener('libro:nodo', () => programarColocar());

// ------------------------------------------------------------------------- la tele duerme (campamento 21B, idea 42)
// De 23:00 a 5:00 (hora de El Salvador) la tele se queda en reposo: casi negra, con la hora tenue y la luna de hoy, sin brillo fuerte
// (es una sala). La hora se corre unos píxeles cada 5 minutos para no marcar la pantalla. Despierta sola a las 5:00; un toque o una tecla
// la despiertan un minuto. «La tele duerme de noche: no» (en «Tu cuenta», por dispositivo) la deja despierta toda la noche.
// Mientras duerme la pantalla sigue encendida (`wakeLock`): si se soltara, el aparato apagaría la pantalla y a las 5:00 no podría
// encenderla solo. Casi negro gasta poco. Una compra de noche no la despierta (la montaña se pone al día sin fiesta).
export function fijarTeleDuerme(si) {
  try { if (si) localStorage.removeItem(CLAVE_DUERME); else localStorage.setItem(CLAVE_DUERME, '0'); } catch { /* vale para esta visita */ }
  latir();
}
const DESPIERTA_UN_RATO = 60_000;
let dormida = false, despiertaHasta = 0, fundidoNoche = 0;
/** ¿Está dormida ahora la tele? (La fiesta de una compra de noche no la despierta: datos.js lo mira.) */
export const teleDormida = () => dormida;

/** La luna de hoy, pequeña y tenue: el disco apagado y la parte iluminada (semicírculo y media elipse, como en la escena; sin ids). */
function lunaReposo(fase) {
  const r = 10, k = Math.cos(2 * Math.PI * fase), rx = Math.abs(k) * r, barrido = k > 0 ? 0 : 1;
  const luz = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${barrido} 0 ${-r}Z`;
  return `<svg viewBox="-13 -13 26 26" aria-hidden="true" focusable="false"><circle class="tvn-disco" r="${r}"/><path class="tvn-luz" d="${luz}"${fase > 0.5 ? ' transform="scale(-1 1)"' : ''}/></svg>`;
}
function pintarNoche(h, m) {
  const t = textoReloj(h, m);
  $('tvn-h').textContent = t.hora;
  $('tvn-ap').textContent = t.sufijo;
  const c = corrimientoReloj(h * 60 + m);
  $('tvn-caja').style.translate = `${c.x}px ${c.y}px`;
  const fase = window.libroCielo?.faseLunar?.() ?? 0.5;
  const luna = $('tvn-luna');
  if (luna.dataset.fase !== fase.toFixed(2)) { luna.dataset.fase = fase.toFixed(2); luna.innerHTML = lunaReposo(fase); }
}
function dormir(si) {
  const noche = $('tv-noche');
  if (si === dormida) return;
  clearTimeout(fundidoNoche);
  dormida = si;
  if (si) {
    // Se apaga: la pantalla se funde a negro y, ya a oscuras, la escena deja de dibujarse (no gasta nada mientras duerme).
    guardarFiesta();
    noche.hidden = false;
    void noche.offsetWidth;
    noche.classList.add('vis');
    fundidoNoche = setTimeout(() => { raiz.dataset.tvDuerme = '1'; reposarMontana($('montana')); }, sinMovimiento() ? 0 : 2600);
  } else {
    // Despierta: la escena vuelve a dibujarse (con la montaña al día: lo que llegó de noche, sin fiesta) y la noche se funde.
    delete raiz.dataset.tvDuerme;
    noche.classList.remove('vis');
    fundidoNoche = setTimeout(() => { if (!dormida) noche.hidden = true; }, sinMovimiento() ? 0 : 2600);
    if (S.cargado) pintarMontana(false);
    pintarTV();
    cargarRed(); // (60) mientras dormía no se preguntó: al despertar, una consulta (el salto de la noche no toca la campana)
  }
}

// ------------------------------------------------------------------------- el marco de la historia (campamento 21B, idea 32)
// Cada 10 minutos (a las :05, :15, …; `lib.marcoTele`), durante 40 s, la tele enseña a toda la pantalla uno de los dibujos de «Tu historia»
// que ya se ven bien con los datos (`lib.dibujosListos`), con su nombre y su texto, siempre en la voz del libro (es la pantalla de la
// sala). Cuál, por el número de la vuelta: siempre el mismo a la misma hora. Entra y sale con un fundido (sin él con efectos «ninguno»).
// La fiesta de una compra nueva siempre le gana. Los dibujos usan ids `h-…` que la hoja de estilos nombra (`url(#h-…)`): el marco va en la
// escena, antes que «Tu historia» en la página, así que sus definiciones son las que valen mientras se ve; al irse se vacía.
let marcoVuelta = null, fundidoMarco = 0, finMarco = 0, listosFirma = '', listosCache = [], comprasTele;
function listosTele() {
  if (!S.cargado || !R.nCompras) return [];
  const hoy = hoyISO(), firma = `${hoy}:${R.items.length}:${R.items.at(-1)?.id ?? 0}`;
  if (firma !== listosFirma || comprasTele !== S.compras) {
    comprasTele = S.compras;
    listosFirma = firma;
    listosCache = dibujosListos(R.items, hoy);
    marcoVuelta = null;
  }
  return listosCache;
}
// Mando del álbum. Solo se dibuja la página a la vista.
// El reposo y la llegada de una compra conservan la prioridad.
const PASO = 18000;
const duraciones = [10000, PASO, 30000, 60000];
const claveDuracion = 'libro.sala.duracion';
let preferida = PASO;
try {
  const ms = Number(localStorage.getItem(claveDuracion));
  if (duraciones.includes(ms)) preferida = ms;
} catch { /* El álbum funciona también sin guardar preferencias. */ }
let cerrarPaseo;
export const teleEnSilencio = () => dormida || Boolean(cerrarPaseo);
let sala = null, silencioHasta = 0, cierreVisto = '';
function dejarSala() {
  if (!sala) return;
  sala = null;
  cerrarPaseo?.();
  controlesObra(false);
  delete raiz.dataset.sala;
  delete raiz.dataset.salaPausa;
  delete raiz.dataset.salaArte;
  $('tv-mando').hidden = true;
  for (const id of ['tvm-t','tvm-desc','tvm-cuenta']) $(id).textContent = '';
  $('tvm-lienzo').classList.remove('dh-postal');
  delete $('tvm-lienzo').dataset.visible;
  delete $('tvm-lienzo').dataset.panuelo;
  $('tv-marco').querySelector('.tvm-k').textContent = 'De la historia del libro';
  ocultarMarco(true);
}
function salirDelAlbum() {
  dejarSala();
  silencioHasta = Date.now() + 40000;
  mostrarControles();
  $('tv-album').focus({ preventScroll:true });
  programarColocar();
}
function filaMando() {
  return ['tvm-explorar','tvm-pausa','tvm-paseo','tvm-contraste','tvm-ritmo','tvm-volver'].filter(id=>!$(id).hidden);
}
function ayudaIntro() {
  if (!sala || sala.automatica || sala.pieza != null) return;
  // Intro activa el control enfocado. P siempre pausa o continúa, sin mover el foco.
  const control = document.activeElement || document.body;
  const nombre = { 'tvm-prev':'Anterior', 'tvm-next':'Siguiente', 'tvm-ritmo':'Duración' };
  $('tvm-intro').textContent = nombre[control.id] || (control.closest('#tv-mando button, .tv-salir')
    ? control.textContent.trim() : $('tvm-pausa').textContent);
  const mismaAccion = $('tvm-intro').textContent === $('tvm-pausa').textContent;
  $('tvm-tecla-p').hidden = mismaAccion;
  $('tvm-o').hidden = !mismaAccion;
  const orden = filaMando();
  const i = orden.indexOf(orden.includes(control.id) ? control.id : 'tvm-pausa');
  for (const [salto, grupo, rotulo] of [[-1,'tvm-elegir','tvm-arriba'],[1,'tvm-bajar','tvm-abajo']]) {
    const id = orden[i+salto];
    $(grupo).hidden = !id;
    if (id) $(rotulo).textContent = nombre[id] || $(id).textContent;
  }
}

function indicarPaso() {
  const segundos = sala.paso / 1000;
  const proximo = duraciones[(duraciones.indexOf(sala.paso)+1)%duraciones.length]/1000;
  $('tvm-segundos').textContent = segundos + ' s';
  const boton = $('tvm-ritmo');
  boton.title = `Duración por página · Cambiar a ${proximo} s`;
  boton.setAttribute('aria-label', `${segundos} s por página. Cambiar a ${proximo} segundos`);
  const caja = $('tv-marco');
  caja.style.setProperty('--tvm-ms',`${sala.paso}ms`);
  // La barra es un pseudoelemento. Reiniciarla incluso con el álbum en pausa.
  caja.querySelector('.tvm-tiempo').getAnimations({subtree:true}).forEach(a=>{ a.currentTime=0; });
}

function tomarMando() {
  if (!sala.automatica) return;
  sala.automatica = false;
  raiz.dataset.sala = 'album';
  $('tv-mando').hidden = false;
  sala.paso = preferida;
  sala.fin = Date.now()+sala.paso;
  indicarPaso();
}

function estadoMando() {
  const pausa = sala.pausa;
  raiz.toggleAttribute('data-sala-pausa',pausa);
  $('tvm-tecla-p').textContent = $('tvm-pausa').textContent = pausa ? 'Continuar' : 'Pausa';
  ayudaIntro();
  $('tvm-cuenta').textContent = `${sala.indice+1} / ${sala.paginas.length}`;
}
function rotularObra(obra) {
  const lienzo = $('tvm-lienzo');
  if (obra && obra.tipo !== 'lago') {
    lienzo.setAttribute('role','img');
    lienzo.setAttribute('aria-label',obra.desc);
    $('tvm-desc').textContent = leyendaDeSala(obra);
  } else {
    lienzo.removeAttribute('role');
    lienzo.removeAttribute('aria-label');
    if (obra) $('tvm-desc').textContent = obra.desc;
  }
}
function pintarLamina() {
  const { indice, paginas } = sala;
  const base = paginas[indice], lienzo = $('tvm-lienzo');
  const pagina = base.escena ? escenaDeSala(base.escena) : base;
  sala.dia = window.libroCielo.dia();
  const caja = $('tv-marco');
  const ilustrada = !pagina.vh;
  raiz.toggleAttribute('data-sala-arte',ilustrada);
  lienzo.classList.toggle('dh-postal',ilustrada);
  lienzo.toggleAttribute('data-visible',ilustrada);
  lienzo.dataset.vh = pagina.vh || 'postal';
  sala.obra = null;
  sala.pieza = null;
  if (ilustrada) {
    const { quien,color } = preferenciaCronista();
    lienzo.dataset.panuelo = color;
    if (pagina.franja) sala.obra = lucesDeSala(pagina,sala.dia);
    lienzo.innerHTML = sala.obra?.svg ?? laminaSala(pagina,quien);
    rotularObra(null);
    $('tvm-desc').textContent = pagina.texto;
  } else {
    const d = dibujoDe(pagina.vh,null,{ libro:true,anio:null,tele:true });
    sala.obra = d;
    colgarObra(lienzo,d);
    rotularObra(d);
  }
  controlesObra(false);
  caja.querySelector('.tvm-k').textContent = pagina.rotulo || (pagina.kiosco ? 'La plaza del valle' : pagina.vh ? 'Historia del libro' : 'Álbum del valle');
  $('tvm-t').textContent = pagina.nombre;
  $('tv-mando').hidden = sala.automatica;
  caja.hidden = false;
  caja.classList.add('vis');
  estadoMando();
  indicarPaso();
}
// Se lee al abrir la sala, sin cambiar el tema general ni los colores de la obra.
const contrasteSala = 'libro.sala.contraste';
function aplicarContraste(alto) {
  raiz.toggleAttribute('data-sala-contraste',alto);
  $('tvm-contraste').setAttribute('aria-pressed',String(alto));
}
$('tvm-contraste').addEventListener('click',()=>{
  const alto=!raiz.hasAttribute('data-sala-contraste');
  aplicarContraste(alto);
  try { localStorage.setItem(contrasteSala,alto?'1':'0'); } catch { /* solo esta sesión */ }
});
function abrirSala(sentido,automatica=false) {
  if (dormida || hayFiesta() || !enTV() || ritualEnCurso) return;
  if (sala || !S.cargado) return;
  const paginas = paginasSala(R.items,listosTele());
  const activa = $('tv-marco').hidden ? -1 : paginas.findIndex(a=>a.vh===$('tvm-lienzo').dataset.vh);
  ocultarMarco(true);
  const indice = automatica ? paginas.length-1 : activa<0 ? (sentido<0 ? paginas.length-1 : 0) :
    (activa + sentido + paginas.length) % paginas.length;
  const paso = automatica ? PASO : preferida;
  sala = { paginas, indice, automatica, compras:S.compras, paso, pausa:false, resta:paso, fin:Date.now()+paso };
  raiz.dataset.sala = automatica ? 'plaza' : 'album';
  let alto=raiz.dataset.contraste==='alto';
  try {
    const guardado=localStorage.getItem(contrasteSala);
    if(guardado!==null) alto=guardado==='1';
  } catch { alto ||= raiz.hasAttribute('data-sala-contraste'); }
  aplicarContraste(alto);
  pintarLamina();
  if (!automatica) $('tvm-pausa').focus({ preventScroll:true });
  programarPaso();
}
function programarPaso() {
  clearTimeout(finMarco);
  if (!sala || sala.pausa || document.hidden) return;
  finMarco = setTimeout(()=>{
    if (sala?.automatica) dejarSala();
    else if (sala) avanzar(1);
  },Math.max(0,sala.fin-Date.now()));
}
function avanzar(sentido) {
  if (!sala) { abrirSala(sentido); return; }
  tomarMando();
  const enExplorar = document.activeElement === $('tvm-explorar');
  sala.indice = (sala.indice+sentido+sala.paginas.length)%sala.paginas.length;
  sala.resta = sala.paso;
  sala.fin = Date.now()+sala.paso;
  pintarLamina();
  if (enExplorar && $('tvm-explorar').hidden) $('tvm-pausa').focus({preventScroll:true});
  programarPaso();
}
function pausarSala() {
  if (!sala) abrirSala(0);
  if (!sala) return;
  tomarMando();
  sala.pausa = !sala.pausa;
  if (sala.pausa) sala.resta = Math.max(0,sala.fin-Date.now());
  else sala.fin = Date.now()+sala.resta;
  estadoMando();
  programarPaso();
}
// 140 · En las obras del álbum, ↑ da el foco a Explorar. Intro en
// Pausa sigue funcionando igual. Al salir se conserva la pausa anterior.
function recorrerObra(paso) {
  const obra = sala?.obra;
  if (!obra || sala.pieza == null) return;
  const n = obra.lista.length;
  sala.pieza = (sala.pieza + paso + n) % n;
  const i = sala.pieza;
  colgarObra($('tvm-lienzo'),obra,i);
  if (obra.tipo==='partitura') {
    const p = recortePauta(obra.fig,i);
    const hoja = $('tvm-lienzo').firstElementChild;
    encuadrarPauta(hoja,p);
    hoja.classList.add('pauta');
    $('tv-marco').querySelector('.tvm-k').textContent = `Pauta ${p.j+1} de ${p.n}`;
  }
  if (obra.tipo==='lago') {
    $('tv-marco').querySelector('.tvm-k').textContent = 'Luces del lago';
    $('tvm-t').textContent = obra.lista[i].nombre;
    $('tvm-desc').textContent = obra.lista[i].texto;
  } else $('tvm-desc').textContent = detalleDe(obra,i,true);
  $('tvm-cuenta').textContent = `${i+1} / ${n}`;
}

function controlesObra(dentro) {
  const marco = $('tv-marco');
  if (dentro && sala.obra.tipo==='partitura') {
    marco.insertAdjacentHTML('beforeend','<div class="tvm-oso" aria-hidden="true">'+osoGaleria('partitura')+'</div>');
  } else {
    if (marco.querySelector('.tvm-oso')) marco.querySelector('.tvm-k').textContent = 'Historia del libro';
    marco.querySelector('.tvm-oso')?.remove();
  }
  if (dentro) rotularObra(null);
  raiz.toggleAttribute('data-sala-pieza',dentro);
  $('tvm-explorar').textContent = sala?.obra?.tipo==='lago' ? 'Cambiar luz' : 'Explorar';
  $('tvm-explorar').hidden = dentro || !sala?.obra?.lista.length;
  $('tvm-ritmo').hidden = $('tvm-pausa').hidden = $('tvm-paseo').hidden = $('tvm-contraste').hidden = dentro;
  $('tvm-volver').textContent = dentro ? 'Álbum' : 'Valle';
  $('tvm-volver').setAttribute('aria-keyshortcuts',dentro ? 'Escape' : 'V');
  $('tvm-prev').setAttribute('aria-label', dentro ? 'Elemento anterior' : 'Página anterior');
  $('tvm-next').setAttribute('aria-label', dentro ? 'Elemento siguiente' : 'Página siguiente');
  $('tvm-ayuda').hidden = dentro;
  $('tvm-ayuda-obra').hidden = !dentro;
}
function explorarSala() {
  if (!sala?.obra?.lista.length || sala.pieza != null || raiz.hasAttribute('data-discreto')) return;
  sala.continuar = !sala.pausa;
  if (!sala.pausa) pausarSala();
  sala.pieza = sala.obra.inicio ?? sala.obra.lista.length-1;
  controlesObra(true);
  recorrerObra(0);
  $('tvm-volver').focus({preventScroll:true});
}
function retrocederSala() {
  if (sala?.pieza == null) { salirDelAlbum(); return; }
  sala.pieza = null;
  controlesObra(false);
  if (sala.obra.origen) {
    $('tvm-t').textContent = sala.obra.origen.nombre;
    $('tv-marco').querySelector('.tvm-k').textContent = sala.obra.origen.rotulo;
  }
  colgarObra($('tvm-lienzo'),sala.obra);
  rotularObra(sala.obra);
  if (sala.continuar) pausarSala(); else estadoMando();
  $('tvm-explorar').focus({preventScroll:true});
}
function moverMando(paso) {
  if (sala?.pieza != null) recorrerObra(paso);
  else avanzar(paso);
}
function mando(e) {
  if (!enTV() || dormida || raiz.hasAttribute('data-discreto') || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (sala && !cerrarPaseo && sala.pieza == null && ['p','P'].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) pausarSala();
    return;
  }
  if (sala && !cerrarPaseo && ['v','V'].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) salirDelAlbum();
    return;
  }
  if (['Escape','BrowserBack','GoBack'].includes(e.key) && sala) {
    e.preventDefault();
    if (!e.repeat) retrocederSala();
    return;
  }
  if (sala && !sala.automatica && sala.pieza == null && ['ArrowUp','ArrowDown'].includes(e.key)) {
    e.preventDefault();
    const orden=filaMando();
    const actual=orden.indexOf(e.target.id);
    const i=actual<0?orden.indexOf('tvm-pausa'):actual;
    $(orden[Math.max(0,Math.min(orden.length-1,i+(e.key==='ArrowUp'?-1:1)))]).focus({preventScroll:true});
    return;
  }
  if (e.key==='Enter' && e.target.closest?.('button,a,input,select,textarea')) return;
  if (!['ArrowRight','ArrowLeft','Enter'].includes(e.key)) return;
  e.preventDefault();
  if (e.repeat) return;
  if (e.key==='Enter') {
    if (sala?.pieza != null) retrocederSala();
    else pausarSala();
  } else {
    moverMando(e.key==='ArrowRight' ? 1 : -1);
    if (sala && sala.pieza == null) $('tvm-pausa').focus({ preventScroll:true });
  }
}
document.addEventListener('keydown',mando);
$('tvm-prev').addEventListener('click',()=>moverMando(-1));
$('tvm-next').addEventListener('click',()=>moverMando(1));
$('tvm-pausa').addEventListener('click',pausarSala);
document.addEventListener('focusin',ayudaIntro);
document.addEventListener('focusout',ayudaIntro);
$('tvm-ritmo').addEventListener('click',()=>{
  if (!sala || sala.pieza != null || sala.automatica || cerrarPaseo) return;
  preferida = duraciones[(duraciones.indexOf(sala.paso)+1)%duraciones.length];
  try { localStorage.setItem(claveDuracion,String(preferida)); } catch { /* solo esta sesión */ }
  sala.paso = sala.resta = preferida;
  sala.fin = Date.now()+sala.paso;
  indicarPaso();
  programarPaso();
});
$('tvm-explorar').addEventListener('click',explorarSala);
$('tvm-volver').addEventListener('click',retrocederSala);
// El paseo toma prestado el mando del álbum. Su único avance automático
// sustituye al del álbum hasta que se cierra la proyección.
$('tvm-paseo').addEventListener('click',async()=>{
  const boton=$('tvm-paseo');
  if (!sala || sala.pieza!=null || cerrarPaseo || boton.hasAttribute('aria-busy')) return;
  const origen=sala, continuar=!sala.pausa;
  if (continuar) pausarSala();
  const volver=()=>{
    cerrarPaseo=undefined;
    if (sala!==origen || sala.pieza!=null) return;
    if (continuar && sala.pausa) pausarSala();
    boton.focus({preventScroll:true});
  };
  boton.setAttribute('aria-busy','true');
  const url=new URL('./viaje-tv.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  try {
    const { pasear }=await import(url.href);
    if (sala!==origen || !sala.pausa || sala.pieza!=null || document.hidden) { volver(); return; }
    cerrarPaseo=pasear($('montana').hasAttribute('data-incursion'),volver);
    if (!cerrarPaseo) volver();
    boton.textContent='Paseo';
  } catch {
    volver();
    boton.textContent='Reintentar paseo';
  } finally { boton.removeAttribute('aria-busy'); }
});
new MutationObserver(()=>{
  if (sala && raiz.hasAttribute('data-discreto')) dejarSala();
}).observe(raiz,{attributes:true,attributeFilter:['data-discreto']});
$('tv-album').addEventListener('click',()=>abrirSala(0));
document.addEventListener('visibilitychange',()=>{
  if (!sala || sala.pausa) return;
  if (document.hidden) {
    sala.resta=Math.max(0,sala.fin-Date.now());
    clearTimeout(finMarco);
  } else {
    sala.fin=Date.now()+sala.resta;
    programarPaso();
  }
});

function mostrarMarco(m) {
  const caja = $('tv-marco');
  clearTimeout(finMarco);
  finMarco = setTimeout(() => latir(), m.faltaMs + 50); // se va a su hora (el pulso es cada 5 s)
  if (marcoVuelta === m.vuelta) return;
  marcoVuelta = m.vuelta;
  const d = dibujoDe(m.dibujo.vh, null, { libro: true, anio: null, tele:true });
  // La primera descarga de la cámara o el río se hace con el valle a la vista.
  // Al llegar se vuelve a consultar el reloj y el libro, sin guardar la obra.
  if (d.preparar) {
    d.preparar().then(() => {
      if (marcoVuelta !== m.vuelta) return;
      marcoVuelta = null;
      latir();
    }, () => { /* Si falla, el valle sigue en pantalla durante este turno. */ });
    return;
  }
  clearTimeout(fundidoMarco);
  const lienzo = $('tvm-lienzo');
  colgarObra(lienzo,d);
  lienzo.dataset.vh = m.dibujo.vh;
  $('tvm-t').textContent = m.dibujo.nombre;
  rotularObra(d);
  caja.style.setProperty('--tvm-ms', `${Math.max(1000, Math.round(m.faltaMs))}ms`); // la rayita del tiempo dura lo que le queda
  caja.hidden = false;
  void caja.offsetWidth;
  caja.classList.add('vis');
}
function ocultarMarco(ya = false) {
  const caja = $('tv-marco');
  clearTimeout(finMarco);
  marcoVuelta = null; // también cancela una obra que aún se está preparando
  if (caja.hidden) return;
  caja.classList.remove('vis');
  clearTimeout(fundidoMarco);
  const quitar = () => { caja.hidden = true; rotularObra(null); $('tvm-lienzo').textContent = ''; }; // vacío: sus ids h-… no se quedan en la página
  if (ya || sinMovimiento()) quitar(); else fundidoMarco = setTimeout(quitar, 1300);
}

// ------------------------------------------------------------------------- la deriva contra el quemado (campamento D)
// El saldo y la cabecera se corren hasta 12 px, un sitio cada 10 minutos (`lib.derivaTele`, a mitad del marco de la historia). Las
// tarjetas se recolocan solas (miden el saldo). Solo `translate` de dos elementos HTML (styles.css: `--tv-dx`, `--tv-dy`).
let deriva = '';
function derivar(ahoraMs) {
  const [dx, dy] = derivaTele(ahoraMs), clave = `${dx},${dy}`;
  if (clave === deriva) return;
  deriva = clave;
  raiz.style.setProperty('--tv-dx', `${dx}px`);
  raiz.style.setProperty('--tv-dy', `${dy}px`);
  programarColocar();
}

// ------------------------------------------------------------------------- el pulso de la tele (cada 5 s, solo en la tele)
let pulso = 0;
let vueltaRed = 0, inicioRed = 0;
/** Mira la hora y decide qué enseña la tele (escena, marco o reposo). `ahoraMs` se puede pasar para probar. */
export function latir(ahoraMs = Date.now()) {
  if (!enTV() || document.visibilityState !== 'visible') return;
  pintarReloj(ahoraMs);
  derivar(ahoraMs);
  letrero?.pintaLetrero(ahoraMs);
  const { h, m } = horaReloj(ahoraMs);
  if (despiertaHasta && ahoraMs >= despiertaHasta) despiertaHasta = 0; // el rato despierta ya pasó
  if (Math.floor(ahoraMs / 20_000) !== vueltaRed) { vueltaRed = Math.floor(ahoraMs / 20_000); girarFechaTV(); programarColocar(); } // (60) la fecha de la red, cada 20 s
  const estado = modoTele({ hora: h + m / 60, ahoraMs, duerme: teleDuermeActiva(), despiertaHasta, fiesta: hayFiesta(), ritual: ritualEnCurso, listos: listosTele() });
  dormir(estado.modo === 'duerme');
  if (dormida || hayFiesta() || ritualEnCurso) dejarSala();
  if (dormida) pintarNoche(h, m);
  if (sala) {
    if (!sala.pausa && sala.paginas[sala.indice].escena && sala.dia !== window.libroCielo.dia()) pintarLamina();
    return;
  }
  if (estado.modo === 'marco' && ahoraMs >= silencioHasta) mostrarMarco(estado.marco);
  else if (S.cargado && h === 18 && m === 1 && !ritualEnCurso && !hayFiesta() &&
           cierreVisto !== hoyISO() && ahoraMs >= silencioHasta) {
    cierreVisto = hoyISO();
    abrirSala(0, true);
  } else ocultarMarco();
}
/** Un toque o una tecla con la tele dormida la despiertan un minuto (mover el ratón no: un gato o un ratón que tiembla la encenderían). */
function despertarUnRato() {
  if (!enTV() || !dormida) return;
  despiertaHasta = Date.now() + DESPIERTA_UN_RATO;
  latir();
}

/** Los controles (salir) se ven unos segundos cuando alguien toca, mueve el ratón o usa el teclado. */
function mostrarControles() {
  raiz.dataset.tvActivo = '1';
  clearTimeout(reposo);
  reposo = setTimeout(() => { delete raiz.dataset.tvActivo; }, 4000);
}
async function mantenerDespierta() {
  try { bloqueo = await navigator.wakeLock?.request('screen'); } catch { /* sin soporte o sin permiso: la pantalla seguirá su ajuste */ }
}
// Una sola descarga por pestaña. La hora, la altura y las marcas de la
// vía se pueden consultar aunque no se hayan recibido las ilustraciones.
let ilustraciones;
function vestirEstacion() {
  if (ilustraciones) return;
  const url = new URL('./arte-estacion-tv.js', import.meta.url), avisos = new URL('./avisos-tv.webp', url);
  url.search = avisos.search = new URL(import.meta.url).search;
  new Image().src = avisos.href; // (498) la lámina de los avisos, lista antes de la primera compra
  ilustraciones = import(url.href).then(({ grabados }) => {
    $('tv-grabados').innerHTML = grabados;
    raiz.dataset.tvGrabados = '1';
  }).catch(() => { ilustraciones = null; });
}

/** (681) ¿Está la cámara con «Tú» por una compra? */
const hayFiesta = () => !$('tv-fiesta').hidden || raiz.hasAttribute('data-tv-vuela');
/** (680) Lo que se lee en la tele y dónde (tv-letrero.js). Se baja al entrar en ella. @type {typeof import('./tv-letrero.js') | null} */
let letrero = null;
function pideLetrero() {
  const url = new URL('./tv-letrero.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href).then((m) => { letrero = m; if (enTV()) m.abreLetrero(); }, () => { /* sigue el saldo; al volver a entrar se pide otra vez */ });
}
/** Lo que corre solo mientras se ve la tele: el pulso del reloj, la pantalla despierta y la primera colocación. */
function arrancar() {
  pideLetrero();
  vestirEstacion();
  if (!pulso) {
    inicioRed = Math.floor(Date.now() / 20_000);
    pulso = setInterval(latir, 5000);
  }
  vigilar(true);
  latir();
  mantenerDespierta();
  programarColocar();
}
// El cambio de tamaño y el paso de WebGL a SVG no siempre ocurren
// juntos. La luz de la portada cubre el relevo hasta que hay un plano
// de estas dimensiones. Las cifras y los botones siguen disponibles.
let apertura, limiteApertura, cuadroApertura;
function quitarApertura() {
  clearTimeout(limiteApertura);
  cancelAnimationFrame(cuadroApertura);
  cuadroApertura = 0;
  apertura?.remove();
  apertura = null;
}
function prepararTele() {
  quitarApertura();
  vestirEstacion();
  // (495) Con el valle en 3D no hay relevo que tapar: su lienzo, o su foto mientras llega, ya está puesto.
  if (raiz.hasAttribute('data-tresd') || raiz.hasAttribute('data-espera3d')) return;
  apertura = document.createElement('div');
  apertura.className = 'tv-apertura';
  apertura.innerHTML = '<svg viewBox="-300 0 600 360" focusable="false"><use href="#alb-valle"/></svg>';
  apertura.setAttribute('aria-hidden','true');
  $('montana').after(apertura);
  limiteApertura = setTimeout(quitarApertura,2500);
}
function revelarTele() {
  if (cuadroApertura || !apertura) return;
  cuadroApertura = requestAnimationFrame(()=>{
    const host = $('montana');
    const plano = host.querySelector(':scope > svg[role="img"]')?.viewBox.baseVal;
    if (!plano || plano.width !== host.clientWidth || Math.abs(plano.height - host.clientHeight)>2) {
      cuadroApertura = 0;
      return;
    }
    if (sinMovimiento() || !apertura.animate) { quitarApertura(); return; }
    const fondo = apertura;
    const listo = fondo.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'both'});
    listo.onfinish = () => { if (fondo === apertura) quitarApertura(); };
  });
}
export async function entrarTV({ pantallaCompleta = true } = {}) {
  if (raiz.hasAttribute('data-discreto') || enTV()) return;
  prepararTele();
  raiz.dataset.tv = '1';
  pintarRed(); // (60) la altura y el camino de la red, si hay nodo
  document.dispatchEvent(new CustomEvent('libro:tv')); // en la tele no hay Diario a la vista: si se estaba leyendo, se calla
  if (location.hash !== '#tv') history.replaceState(null, '', `${location.pathname}${location.search}#tv`);
  window.scrollTo(0, 0);
  pintarTV();
  mostrarControles();
  if (pantallaCompleta) { try { await raiz.requestFullscreen?.(); } catch { /* el navegador no la deja: queda en la ventana */ } }
  if (enTV()) arrancar();
}
export function salirTV({ mantenerPantalla = false } = {}) {
  quitarApertura();
  letrero?.cierraLetrero();
  guardarFiesta();
  dejarSala();
  comprasTele = undefined;
  listosCache = [];
  silencioHasta = 0;
  ocultarMarco(true);
  delete raiz.dataset.tv;
  delete raiz.dataset.tvActivo;
  clearInterval(pulso); pulso = 0;
  vigilar(false);
  clearTimeout(fundidoNoche); dormida = false; despiertaHasta = 0;
  delete raiz.dataset.tvDuerme;
  deriva = ''; raiz.style.removeProperty('--tv-dx'); raiz.style.removeProperty('--tv-dy');
  $('tv-noche').classList.remove('vis'); $('tv-noche').hidden = true;
  $('montana').querySelector(':scope > svg.tv-camino')?.remove(); // (60) el camino de los bloques es solo de la tele
  if (location.hash === '#tv') history.replaceState(null, '', `${location.pathname}${location.search}`);
  if (!mantenerPantalla && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  try { bloqueo?.release(); } catch { /* ya liberado */ }
  bloqueo = null;
}

// --------------------------------------------------- el atardecer acelerado (campamento 15B, idea 60)
// A las 18:00 de El Salvador la tele hace un atardecer de 20 segundos como ritual de cierre del día: el cielo pasa de la tarde a la noche
// y vuelve a la hora real. Una vez por día; solo en modo pantalla grande, con efectos «todos» o «esenciales» y sin forzar la hora a mano.
const CLAVE_RITUAL = 'libro.tv.atardecer';
const DURACION_RITUAL = 20_000;
let ritualEnCurso = false;
/** Corre el atardecer acelerado: de las 17:00 a las 19:30 en 17 s y de vuelta a la hora real en 3 s (a unos 12 cuadros por segundo). */
export function atardecerAcelerado() {
  const cielo = window.libroCielo;
  if (!cielo || ritualEnCurso) return false;
  ritualEnCurso = true;
  const real = cielo.hora();
  const t0 = performance.now();
  const paso = () => {
    const t = performance.now() - t0;
    if (!enTV() || t >= DURACION_RITUAL) { cielo.fijarHora(null); ritualEnCurso = false; return; }
    const ida = Math.min(1, t / 17_000);
    const vuelta = t > 17_000 ? (t - 17_000) / 3_000 : 0;
    const base = 17 + 2.5 * (ida < 1 ? ida * ida * (3 - 2 * ida) : 1); // 17:00 → 19:30, con arranque y frenado suaves
    cielo.fijarHora(base + (real - base) * (vuelta * vuelta * (3 - 2 * vuelta)));
    setTimeout(paso, 80);
  };
  paso();
  return true;
}
function vigilarAtardecer() {
  if (!enTV() || ritualEnCurso || cerrarPaseo || document.visibilityState !== 'visible') return;
  const nivel = raiz.dataset.efectos;
  if (nivel === 'ninguno') return;
  const h = window.libroCielo?.hora();
  let hoy = null;
  try { hoy = localStorage.getItem(CLAVE_RITUAL); } catch { /* sin almacenamiento */ }
  const dia = window.libroCielo?.dia();
  if (h >= 18 && h < 18.05 && hoy !== dia) {
    try { localStorage.setItem(CLAVE_RITUAL, dia); } catch { /* vale esta vez */ }
    atardecerAcelerado();
  }
}
setInterval(vigilarAtardecer, 20_000);

function estadoPantalla() {
  const completa=Boolean(document.fullscreenElement);
  const salir=$('tv-salir');
  salir.setAttribute('aria-label',completa?'Salir de TV y de pantalla completa':'Salir de TV');
  salir.querySelector('span').textContent=completa?' de pantalla completa':' de TV';
  if (enTV()) { mostrarControles(); programarColocar(); }
}
document.addEventListener('fullscreenchange',estadoPantalla);
estadoPantalla();
$('tv-visitas').addEventListener('click',e=>{
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  salirTV({mantenerPantalla:true});
  abrirVisitas();
});
$('tv-salir').addEventListener('click', () => salirTV());
for (const ev of ['pointermove', 'pointerdown', 'keydown', 'touchstart']) document.addEventListener(ev, () => enTV() && mostrarControles(), { passive: true });
for (const ev of ['pointerdown', 'keydown', 'touchstart']) document.addEventListener(ev, despertarUnRato, { passive: true });
document.addEventListener('keydown', (e) => { if (!e.defaultPrevented && e.key === 'Escape' && enTV() && !document.fullscreenElement) salirTV(); });
document.addEventListener('visibilitychange', () => { if (enTV() && document.visibilityState === 'visible') { mantenerDespierta(); latir(); programarColocar(); } });
window.addEventListener('hashchange', () => { if (location.hash === '#tv' && !enTV()) entrarTV({ pantallaCompleta: false }); else if (location.hash !== '#tv' && enTV()) salirTV(); });
// Abrir la dirección con #tv entra directo (sin pantalla completa: el navegador la pide siempre tras un toque). efectos.js ya dejó
// `data-tv` antes de pintar (sin un instante de la página normal); aquí arranca lo que corre en la tele.
if (location.hash === '#tv') { raiz.dataset.tv = '1'; prepararTele(); arrancar(); }
