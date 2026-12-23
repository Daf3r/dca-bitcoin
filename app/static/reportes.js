import { satsConUnidad, avanceEnTexto, usdMovimiento, aFecha, fechasDeMes, caminoParaLeer, semanasDetalle, caidaGrande, trazosResultado, entero, satsCorto, textoMeta, equilibrio, escalaCompras, fechaLarga, hoyISO, movimientosDeWallet, nombreHito, semana, nombreWallet, pct, reposicion, textoMeses, trasladosEfectivos, revisarUbicacion, parteCustodia, ubicacionSats, usd, usd0 } from './lib.js';
import { diaCorto, domingo, rachaTxt } from './cadencia.js';
export { rachaTxt, semanas } from './cadencia.js';
import { cuadrar,enPausa } from './cuentas.js';
import { mapaDeBolsillo } from './arte-constancia.js';
import { foto } from './foto.js';
import { pintarAnillo } from './anillo.js';
import { dual, pegado, pegarHtml } from './cifras.js';
import { $, R, S, esAdmin, vozLibro, rutaCercana } from './estado.js';
import { abrirComprobante } from './comprobante.js';
import { abrirHoja } from './hoja.js';
import { plazo } from './pintar.js';
import { verComprasEntre } from './lista.js';
import { irAPestana } from './pestanas.js';
import { abrirRuta } from './ruta.js';
import { visitarEstrella } from './historia.js';

// --------------------------------------------------------------- reportes
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
export const nombreMeta = (m) => (m >= 1e8 ? nombreHito(m) : `${nombreHito(m)} sats`);
/** 434 · El avance en una frase, hacia la misma parada que enseña el Resumen. Sin paradas, hacia la etapa de la montaña. */
export function avanceCercano() {
  const p = rutaCercana().paradas[0];
  return p ? `Parada de ${textoMeta(p.m)} · ${avanceEnTexto(R.sats, p.m, p.desde)}`
    : `Etapa de ${nombreMeta(R.etapa)} · ${avanceEnTexto(R.sats, R.etapa, R.etapaPrev)}`;
}


function pintarGanancia() {
  const ver = R.nVentas > 0;
  $('rep-ganancia').hidden = !ver;
  if (!ver) return;

  const { total, realizada, gan } = trazosResultado(R);
  $('gan-tipo').textContent = total.tono === 'sube' ? 'Ganancia total' : total.tono === 'baja'
    ? 'Pérdida total' : R.total == null ? 'Total sin cotización' : 'Sin cambio';
  const cifra = (id, texto) => {
    const el = $(id);
    el.textContent = texto;
    // Las cifras de muchas posiciones pueden ocupar todo el ancho, incluso
    // con letra grande y el valor del saldo por encima de siete dígitos.
    el.style.setProperty('--cifra', `${(150 / texto.length).toFixed(2)}cqi`);
    return el;
  };
  const fila = (id, {texto,tono,peso}) => {
    const el = cifra(id,texto);
    el.dataset.tono = tono;
    el.parentElement.dataset.lado = tono || (peso == null ? 'ausente' : 'cero');
    el.parentElement.style.setProperty('--trazo', `${(50 * Math.abs(peso ?? 0)).toFixed(5)}%`);
  };
  cifra('gan-total', total.texto).dataset.tono = total.tono;
  $('rep-ganancia').toggleAttribute('data-largo',total.texto.length > 10);
  fila('gan-real', realizada);
  fila('gan-noreal', gan);
  cifra('gan-inv',usd(R.inv));
  cifra('gan-valor',R.valor == null ? '—' : usd(R.valor));

  const aviso = $('gan-aviso');
  aviso.hidden = R.valor != null && !S.viejo && !S.errorPrecio;
  aviso.textContent = R.valor == null ? 'Falta el precio de BTC para valorar el saldo.' : 'Precio de BTC sin actualizar.';
}

$('hitos').addEventListener('click', (e) => {
  const boton = e.target.closest('[data-explorar]');
  if (boton) abrirRuta(Number(boton.dataset.explorar));
});
// 241 · El importe de una venta no es un aporte. Ambos ejes usan las
// mismas compras y la misma escala para todos los años de cada unidad.
let enSats = false;
let ultimaSerie = '';
const nCompras = n => `${entero(n)} ${n === 1 ? 'compra' : 'compras'}`;
function importesMes(a, i) {
  const dolares = usd(a.meses[i]), sats = `${entero(a.satsMes[i])} sats`;
  return enSats ? [sats, dolares] : [dolares, sats];
}

// Los doce detalles y sus enlaces solo existen mientras se lee el año.
function mesesDelAnio(a) {
  const importes = a.nMes.map((n, i) => {
    if (!n) return `<div><dt>${MESES[i]}</dt><dd>—</dd></div>`;
    const mes = `${a.anio}-${String(i+1).padStart(2,'0')}`;
    const [v, otro] = importesMes(a, i);
    return `<div><dt>${MESES[i]}</dt><dd><button type="button" data-periodo="${mes}"><span class="sr">Ver ${nCompras(n)} de ${MESES[i]} de ${a.anio}, </span>${v} <small>${otro}</small></button></dd></div>`;
  }).join('');
  return `<dl aria-label="Compras por mes de ${a.anio}">${importes}</dl>`;
}

function pintarAnios() {
  const anios = $('anios');
  const mostrar = R.anios.reduce((t, a) => t + a.nMes.filter(Boolean).length, 0) >= 2;
  $('rep-anios').hidden = !mostrar;
  const serie = mostrar ? JSON.stringify([enSats, R.anios]) : '';
  if (serie === ultimaSerie) return;
  ultimaSerie = serie;
  if (!mostrar) { anios.replaceChildren(); return; }
  const valores = a => enSats ? a.satsMes : a.meses;
  const meses = R.anios.flatMap(valores);
  const maxMes = Math.max(...meses);
  const unico = meses.indexOf(maxMes) === meses.lastIndexOf(maxMes);
  const abiertos = new Set([...anios.querySelectorAll('details[open]')].map(d=>d.dataset.anio));
  const mesActivo = anios.contains(document.activeElement) && document.activeElement.dataset.periodo;
  const foco = anios.contains(document.activeElement) && document.activeElement.closest('details')?.dataset.anio;
  $('an-usd').setAttribute('aria-pressed', String(!enSats));
  $('an-sats').setAttribute('aria-pressed', String(enSats));
  anios.innerHTML = [...R.anios].reverse().map(a => {
    const abierto = abiertos.has(String(a.anio));
    const [total, otra] = enSats ? [`${entero(a.sats)} sats`, usd(a.usd)] : [usd(a.usd), `${entero(a.sats)} sats`];
    const tope = unico ? valores(a).indexOf(maxMes) : -1;
    const destacado = tope >= 0 ? `<span class="sr">Máximo mensual del libro en ${MESES[tope]} de ${a.anio}, ${importesMes(a,tope)[0]}.</span>` : '';
    const barras = valores(a).map((v,i) => {
      const proporcion = maxMes ? v / maxMes : 0;
      const clase = !a.nMes[i] ? 'an-vacio' : i === tope ? 'an-tope' : proporcion < .065 ? 'an-punto' : '';
      const texto = a.nMes[i] ? importesMes(a,i).join(' · ') : 'Sin compras';
      return `<i class="${clase}" data-h="${proporcion}" data-mes="${MESES[i].slice(0,3)}" title="${MESES[i]} · ${texto}">${clase === 'an-tope' ? '<span></span>' : ''}</i>`;
    }).join('');
    return `<div class="anio"><details data-anio="${a.anio}"${abierto?' open':''}>
      <summary>
        <span class="an-y"><span class="sr">Detalle mensual de </span>${a.anio}</span>
        <span class="an-imp"><b>${total}</b><span>${otra}<span class="an-separador"> · </span><span class="an-cuenta">${nCompras(a.n)}</span></span>${destacado}</span>
        <span class="an-barras" aria-hidden="true">
          <svg viewBox="0 0 320 92" preserveAspectRatio="none"><use href="#an-sierra"/></svg>${barras}
        </span>
      </summary>
      ${abierto ? mesesDelAnio(a) : ''}</details></div>`;
  }).join('');
  for (const i of anios.querySelectorAll('[data-h]')) i.style.setProperty('--an-alto', `${Number(i.dataset.h) * 100}%`);
  if (foco) (mesActivo && anios.querySelector(`[data-periodo="${mesActivo}"]`) || anios.querySelector(`details[data-anio="${foco}"] summary`))?.focus({preventScroll:true});
}

$('an-usd').addEventListener('click', () => { enSats = false; pintarAnios(); });
$('an-sats').addEventListener('click', () => { enSats = true; pintarAnios(); });

$('anios').addEventListener('toggle', e => {
  const fila = e.target;
  if (!fila.matches('details[data-anio]')) return;
  const tabla = fila.querySelector('dl');
  if (!fila.open) { tabla?.remove(); return; }
  const a = R.anios.find(a => String(a.anio) === fila.dataset.anio);
  if (a && !tabla) fila.insertAdjacentHTML('beforeend', mesesDelAnio(a));
}, true);

// La portada no necesita las doce barras de cada año ni las dos
// ilustraciones de precios. Mientras estén ocultas solo se invalida la
// vista. Al entrar se usa R, también si se corrigió el libro entretanto.
let graficosPendientes = false;
function pintarDetallePrecios() {
  graficosPendientes = false;
  pintarAnios();
  pintarExtremos();
}
document.addEventListener('libro:mostrar-graficos', () => {
  if (graficosPendientes && R.nCompras >= 3) pintarDetallePrecios();
});

export function pintarReportes() {
  // Con menos de tres compras los reportes serían casi vacíos: su lugar lo ocupa «Siguiente paso».
  $('reportes').hidden = R.nCompras < 3;
  if (R.nCompras < 3) { graficosPendientes = false; $('rep-anios').hidden = true; $('rep-ganancia').hidden = true; return; }
  pintarGanancia();
  const lb = vozLibro(); // a quien solo mira se le habla del libro, no de «ti» (campamento 17; segunda pasada en el 20)
  // Campamentos y etapas principales, más las intermedias del tramo en curso (campamento 21: así la lista no crece sin fin).
  $('hitos').innerHTML = caminoParaLeer(R.camino).camino.map((h) => {
    const estado = h.fecha ? 'hecho' : h.m === R.etapa ? 'siguiente' : 'lejos';
    const detalle = h.fecha ? `${fechaLarga(h.fecha)} · ${textoMeses(h.meses)}`
      : estado === 'siguiente' ? (R.proyeccion ? `faltan ${entero(h.m - R.sats)} sats · ${lb ? 'al ritmo del libro' : 'a tu ritmo'}, en ${plazo(R.proyeccion)}` : `faltan ${entero(h.m - R.sats)} sats`)
        : 'más arriba';
    const ruta = !h.fecha && h.m <= 21_000_000 * 1e8 ? `<button type="button" class="enlace" aria-haspopup="dialog" data-explorar="${h.m}" aria-label="Explorar ${nombreMeta(h.m)}">Explorar</button>` : '';
    return `<li data-estado="${estado}"><b>${nombreMeta(h.m)}</b><span>${pegarHtml(detalle)}</span>${ruta}</li>`;
  }).join('');

  const vista = $('principal').dataset.pestana;
  graficosPendientes = Boolean(vista && vista !== 'graficos');
  if (!graficosPendientes) pintarDetallePrecios();
  pintarConstancia(R, lb);

  // Cifras curiosas: pocas y bien elegidas.
  const dias = Math.max(1, Math.round((aFecha(hoyISO()) - aFecha(R.items[0].fecha)) / 864e5));
  $('curiosas').innerHTML = pegarHtml(`<li><b>${entero(dias)} días</b> desde ${lb ? 'la primera compra del libro' : 'tu primera compra'}.</li>` +
    (R.sats > 0 ? `<li>${lb ? 'El saldo del libro' : 'Tu saldo'} suma en promedio <b>${entero(R.sats / dias)} sats</b> por día.</li>` : ''));
}

// 242 · El cambio es del precio de BTC, incluso si esos sats ya se
// vendieron. La selección abre la misma operación que en Movimientos.
// Dos postales de la misma sierra. El lago y la cima distinguen las
// compras incluso con el color de la ganancia desactivado.
function postalPrecio(cima) {
  const arte = cima ? `<path fill="#ed967a" d="M0 0h180v60H0z"/>
    <circle fill="#ffe299" cx="54" cy="23" r="17"/>
    <path fill="#bd7376" d="m0 32 28-13 32 17 19-11 13 8 48-10 18-8 22 12v33H0Z"/>
    <path fill="#495473" d="m0 55 38-24 14 5 17-9 10 4 15-7 22-10 17 10 13 4 18 14 16-3v21H0Z"/>
    <path fill="#8581a3" d="m57 58 29-24 30-20-11 22 2 4-15 19Z"/>
    <path fill="#fff1c8" d="m82 37 13-13 21-10 17 10 12 4 10 9-24-9-4 1-9-8-8 9 2-7-7 4-3-1-8 7 2-5Z"/>
    <path fill="#d8846e" d="m86 34 12-4-12 10-13 6Zm19-2-2 9-23 13Z"/>
    <path stroke="#402f3e" stroke-width="1.6" d="M116 16V4"/>
    <path fill="#ac3025" d="M116 4q4-2 9 0l6-1-4 4 3 3q-5 2-8 0l-6 .5Z"/>
    <path fill="#293e57" d="m0 39 50 11 28-2 27 5 11-2 31-11 33 13v7H0Z"/>
    <path fill="#142f45" d="m0 35 18 7 7-15 7 18 2-5 5 8 18 7 49 4 32-8 8-18 7 15 7-19 6 17 8-9 6 2v21H0Z"/>`
    : `<path fill="#ffc675" d="M0 0h180v60H0z"/>
    <circle fill="#fff5be" cx="115" cy="23" r="14"/>
    <path fill="#cf8654" d="M0 10 20 4 42 19 68 15 83 19 109 25 136 17 165 10 180 13v47H0Z"/>
    <path fill="#39756b" d="m0 0 29 16 18-1 25 10 24 3 23-2 32-11 17 1 12-7v30H0Z"/>
    <path fill="#16575a" d="m0 9 18 9 5-10 8 14 33 7 30 1v7H0ZM180 12l-11 4-6-9-6 11-6-6-9 11-29 7v11h67Z"/>
    <path fill="#67b6a8" d="M0 30h180v30H0z"/>
    <path fill="#ffe29c" d="m90 30 44 1-42 2 33 1-18 2 16 1-20 2 23 1-24 2-3-1 6-4-12-1 15-2-27-2Z"/>
    <path fill="#296668" d="m0 31 72 2-38 2 19 3-53 5zm180-1-42 3 14 1-26 2 54 5Z"/>
    <g class="ext-barca"><path fill="#f06836" d="M54 43q21-2 34 0l-7 5H60Z"/>
      <path fill="#fff5d1" d="m70 23 1 18H55Zm3 4 10 14H73Z"/>
      <path stroke="#13515c" d="M53 48h35m-25 3h18"/>
    </g>
    <path fill="#103e43" d="M0 15 6 26 12 9 20 29 16 28 23 40 25 35 33 46 49 51 68 55 108 58 136 52 153 44 159 32 164 42 170 23 180 34V60H0Z"/>`;
  return `<svg class="ext-postal" aria-hidden="true" viewBox="0 0 180 60" preserveAspectRatio="xMidYMid slice">${arte}</svg>`;
}

let ultimosExtremos = '';
function pintarExtremos() {
  const min = R.mejor, max = R.peor;
  const unPrecio = min.precio === max.precio;
  const lista = unPrecio ? [min] : [min,max];
  const ext = $('extremos');
  const serie = JSON.stringify(lista.map(c=>[c.id,c.fecha,c.precio,c.sats]));
  if (serie !== ultimosExtremos) {
    ultimosExtremos = serie;
    const foco = ext.contains(document.activeElement) && document.activeElement.dataset.recibo;
    ext.innerHTML = lista.map((c,i) => {
      const titulo = unPrecio ? 'Mismo precio en todas' : i ? 'Más alto' : 'Más bajo';
      const cifra = Number.isInteger(c.precio) ? usd0(c.precio) : usd(c.precio);
      return `<button class="ext" type="button" aria-haspopup="dialog" data-recibo="${c.id}">
        <small>${titulo}</small>
        <b>${cifra}</b>
        <span>${unPrecio ? 'Primera compra · ' : ''}${fechaLarga(c.fecha)}</span>
        <span>${satsConUnidad(c.sats)}</span>
        <span class="ext-cambio"></span>
        ${unPrecio ? '' : postalPrecio(i === 1)}
        <span class="ext-ver">Comprobante</span>
      </button>`;
    }).join('');
    if (foco) (ext.querySelector(`[data-recibo="${foco}"]`) ?? ext.firstElementChild).focus({preventScroll:true});
  }

  const posiciones = escalaCompras(min.precio, max.precio, S.precio);
  const rango = $('ext-escala');
  rango.hidden = !posiciones;
  const viejo = S.viejo || S.errorPrecio;
  ext.querySelectorAll('.ext-cambio').forEach((el,i)=>{
    el.hidden = !posiciones;
    if (!posiciones) { el.textContent = ''; return; }
    const cambio = (S.precio / lista[i].precio - 1) * 100;
    el.dataset.tono = cambio > 0 ? 'sube' : cambio < 0 ? 'baja' : '';
    el.textContent = `BTC ${pct(Math.abs(cambio) < .05 ? 0 : cambio)}`;
  });
  if (!posiciones) return;
  const [desde,hasta,hoy] = posiciones;
  rango.style.setProperty('--bajo', `${100*desde}%`);
  rango.style.setProperty('--alto', `${100*hasta}%`);
  rango.style.setProperty('--precio', `${100*hoy}%`);
  const frase = S.precio < min.precio ? 'Por debajo del mínimo' : S.precio > max.precio ? 'Por encima del máximo'
    : S.precio === min.precio || S.precio === max.precio ? 'Coincide con una compra' : 'Entre ambos precios';
  $('ext-lugar').textContent = frase;
  $('ext-cotizacion').textContent = `${viejo ? 'Sin actualizar' : 'Hoy'} · ${usd(S.precio)}`;
}

$('extremos').addEventListener('click', e=>{
  const boton = e.target.closest('[data-recibo]');
  if (boton) abrirComprobante(`c${boton.dataset.recibo}`, boton);
});

// ------------------------------------------------------- sendero de Constancia
let detalleSemanas = [];
let semSel = null;
let semanaElegida = false;
// La ilustración y las pisadas se preparan cuando la tarjeta se acerca.
// Sus medidas y sus datos están desde el primer dibujo, incluso al imprimir.
function prepararMirador(tira) {
  const vista = $('const-mirador');
  if (vista.firstElementChild) return;
  // El SVG vacío ya tiene las medidas definitivas. No desplaza la cifra al poblarse.
  const marco = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  vista.append(marco);
  let ventana;
  const dibujar = () => {
    if (marco.parentElement !== vista) return;
    // La marca invisible dice dónde está la cara en la foto: la cámara y el lucero no la tapan (y las pruebas lo miran).
    vista.innerHTML = foto('constancia', [256, 128], 'cs-foto', '', '<path class="cs-cara" fill="none" d="M113 22h59v45h-59Z"/>', 'xMaxYMid slice');
    tira.classList.add('entra');
    ventana?.disconnect();
    window.removeEventListener('beforeprint', dibujar);
  };
  if (typeof IntersectionObserver !== 'function') { dibujar(); return; }
  ventana = new IntersectionObserver((avisos) => {
    if (avisos.at(-1).isIntersecting) dibujar();
  }, {rootMargin:'320px 0px'});
  ventana.observe(tira.closest('.rep-const'));
  window.addEventListener('beforeprint', dibujar);
  new IntersectionObserver((avisos) => vista.classList.toggle('activo', avisos.at(-1).isIntersecting)).observe(vista);
}

// La racha sigue el ritmo habitual. Las compras extra también se pueden visitar,
// incluso si son lo único que se ha anotado en la semana en curso.
function pintarConstancia(r, lb) {
  const elegida = semanaElegida && detalleSemanas[semSel]?.desde;
  const actualExtra = !r.semanaEnCurso && r.items.some(c => c.tipo !== 'venta' && semana(c.fecha) > r.semanaRef);
  const n = Math.min(52, Math.max(r.semanasDesdePrimera - (r.semanaEnCurso || actualExtra ? 0 : 1), 1));
  detalleSemanas = semanasDetalle(r.items, r.semanaRef + Number(actualExtra), n);
  const clases = detalleSemanas.map(s => s.compras.some(c => !c.extra) ? 'con' : s.compras.length ? 'extra' : '');
  const con = clases.filter(c => c === 'con').length;
  const tira = $('semanas');
  // Reusar el sendero mientras sigan en su sitio las mismas marcas.
  const clave = clases.join('|');
  if (tira.dataset.marcas !== clave) {
    tira.classList.remove('entra');
    tira.dataset.marcas = clave;
    tira.innerHTML = clases.map(c => `<i class="${c}" aria-hidden="true"></i>`).join('');
    [...tira.children].forEach((h, i) => h.style.setProperty('--i', String(i)));
  }
  // Repartir filas completas antes de añadir otra. En libros cortos las
  // huellas mantienen su tamaño y solo cambia el espacio entre ellas.
  const filas = Math.ceil(n / 13), columnas = Math.ceil(n / filas);
  tira.style.setProperty('--semanas-filas', String(filas));
  tira.style.setProperty('--n', String(columnas));
  tira.classList.toggle('larga', columnas > 8);
  tira.setAttribute('aria-valuemax', String(n));

  const primera = detalleSemanas[0].desde, ultima = detalleSemanas.at(-1).hasta;
  const mes = f => diaCorto(f).split(' ').at(-1);
  const rango = primera.slice(0,4) !== ultima.slice(0,4)
    ? `${mes(primera)} ${primera.slice(0,4)} – ${mes(ultima)} ${ultima.slice(0,4)}`
    : `${mes(primera) === mes(ultima) ? '' : mes(primera)+' – '}${mes(ultima)} ${ultima.slice(0,4)}`;
  $('const-rango').textContent = rango;
  $('const-cuenta').textContent = con === n ? 'Sin pausas' : `${con} de ${n} semanas`;
  tira.setAttribute('aria-label', `Semana. ${con} de ${n} con compra habitual`);
  $('const-racha').textContent = r.racha;
  $('const-racha').toggleAttribute('data-larga',r.racha >= 100);
  $('const-unidad').textContent = r.paso === 2 ? (r.racha === 1 ? 'quincena seguida' : 'quincenas seguidas') : r.racha === 1 ? 'semana seguida' : 'semanas seguidas';
  const mejor = r.mejorRacha > r.racha ? `${lb ? 'Mejor racha del libro' : 'Mejor racha'} · ${rachaTxt(r.mejorRacha)}` : '';
  $('const-txt').hidden = !mejor;
  $('const-txt').textContent = mejor;
  prepararMirador(tira);
  const hc = r.constancia;
  $('const-hito').innerHTML = avanceConstancia('compras', hc.n, hc.compras) + avanceConstancia('meses', hc.meses, hc.tiempo);
  // Al repintar un libro que acaba de pasar de semana, preservar la fecha
  // seleccionada, aunque su índice dentro de la ventana ya sea otro.
  const previo = detalleSemanas.findIndex(s => s.desde === elegida);
  marcarSemana(previo >= 0 ? previo : n - 1, false, previo >= 0);
}

function avanceConstancia(unidad, valor, proximo) {
  const falta = proximo?.faltan;
  const etiqueta = `${entero(valor)}${proximo ? ' de ' + entero(proximo.valor) : ''} ${unidad}`;
  const pista = proximo ? `${falta === 1 ? 'Falta' : 'Faltan'} ${falta} ${falta === 1 ? unidad === 'meses' ? 'mes' : 'compra' : unidad}` : 'Todas las medallas';
  const marca = unidad === 'compras' ? '<path fill="#f3853d" d="M3 2h6l3 7H6zm18 0h-6l-3 7h6Z"/><circle fill="#ffcb67" cx="12" cy="14" r="8"/><path fill="#a95521" d="m12 8 1.8 3.7 4.2.5-3 2.9.6 4-3.6-2-3.6 2 .6-4-3-2.9 4.2-.5Z"/>' :
    '<rect fill="#51bdaa" x="2" y="4" width="20" height="18" rx="4"/><path fill="#ffdb86" d="M2 9V8q0-4 4-4h12q4 0 4 4v1Z"/><path fill="none" stroke="#184e5d" stroke-linecap="round" stroke-width="2" d="M7 3v3m10-3v3M8 15l3 3 5-6"/>';
  return `<div class="const-meta" title="${pista}"><span><svg aria-hidden="true" viewBox="0 0 24 24">${marca}</svg><b>${etiqueta}</b></span>
    <progress aria-label="${etiqueta}. ${pista}" max="${proximo?.valor ?? valor}" value="${valor}"></progress></div>`;
}

function marcarSemana(i, anunciar, elegida = true) {
  const s = detalleSemanas[i];
  if (!s) return;
  const tira = $('semanas');
  tira.querySelector('.sel')?.classList.remove('sel');
  semSel = i;
  semanaElegida = elegida;
  const paso = tira.children[i];
  paso.classList.add('sel');
  const rango = `${diaCorto(s.desde)} al ${diaCorto(s.hasta)}`;
  const n = s.compras.length;
  const tipo = paso.classList.contains('extra') ? ' extra' : '';
  const dato = n ? `${n} ${n === 1 ? 'compra' : 'compras'}${tipo} · +${satsConUnidad(s.sats)}` : 'Sin compras';
  tira.setAttribute('aria-valuenow', String(i + 1));
  tira.setAttribute('aria-valuetext', `Semana del ${rango}. ${dato}${n ? ', ' + usdMovimiento(s.monto) : ''}`);
  // Las flechas permanecen enfocables en los extremos para conservar el
  // foco del mando. El propio control deslizante anuncia su valor al moverlo.
  $('sem-ant').setAttribute('aria-disabled', String(!i));
  $('sem-sig').setAttribute('aria-disabled', String(i === detalleSemanas.length - 1));
  $('sem-abrir').hidden = !n;
  const lucero = $('const-estrella');
  lucero.title = n ? 'Ver esta semana en Constelación' : 'Ver la última compra en Constelación';
  lucero.setAttribute('aria-label', lucero.title);
  const det = $('sem-det');
  det.setAttribute('aria-live', anunciar && document.activeElement !== tira ? 'polite' : 'off');
  const separador = '<i aria-hidden="true">· </i>';
  const importe = n ? ` <span class="cs-unidad">${separador}${usdMovimiento(s.monto)}</span>` : '';
  const total = n ? `${n} ${n === 1 ? 'compra' : 'compras'}${tipo} <span class="cs-unidad">${separador}+${satsConUnidad(s.sats)}</span>` : dato;
  det.innerHTML = `<b><span class="cs-unidad">${rango}</span>${importe}</b> <span>${total}</span>`;
}

$('sem-ant').addEventListener('click', () => marcarSemana(semSel - 1, true));
$('sem-sig').addEventListener('click', () => marcarSemana(semSel + 1, true));
$('semanas').addEventListener('click', e => {
  const hijos = [...$('semanas').children];
  const indice = hijos.indexOf(e.target);
  if (indice >= 0) { marcarSemana(indice, false); return; }
  // Si se toca entre dos marcas, elegir la más cercana.
  let mejor = 0, d2 = Number.POSITIVE_INFINITY;
  hijos.forEach((h, i) => {
    const r = h.getBoundingClientRect();
    const d = (r.left + r.width / 2 - e.clientX) ** 2 + (r.top + r.height / 2 - e.clientY) ** 2;
    if (d < d2) { d2 = d; mejor = i; }
  });
  marcarSemana(mejor, false);
});
$('semanas').addEventListener('keydown', e => {
  const ult = detalleSemanas.length - 1;
  const sig = { ArrowLeft: semSel - 1, ArrowRight: semSel + 1, ArrowDown: semSel - 1, ArrowUp: semSel + 1, Home: 0, End: ult }[e.key];
  if (sig == null || ult < 0) return;
  e.preventDefault();
  marcarSemana(Math.max(0, Math.min(ult, sig)), true);
});

// 202 y 207 · Visitar los movimientos con los mismos filtros temporales
// que usa Historia. Guardamos el selector porque el precio puede redibujar el año.
let visitaPeriodo;
const volverPeriodo = $('periodo-volver');
function terminarPeriodo() {
  const v = visitaPeriodo;
  visitaPeriodo = null;
  volverPeriodo.hidden = true;
  v?.restaurar();
  return v;
}
function abrirPeriodo({desde,hasta}, mes) {
  document.dispatchEvent(new Event('libro:otro-periodo'));
  const v = { mes, usuario:S.usuario, rol:S.rol, y:scrollY, restaurar:verComprasEntre(desde,hasta) };
  visitaPeriodo = v;
  volverPeriodo.textContent = mes ? '← Volver a Gráficos' : '← Volver a Constancia';
  volverPeriodo.hidden = false;
  irAPestana('movimientos',{desplazar:false});
  requestAnimationFrame(()=>{
    if (visitaPeriodo !== v) return;
    volverPeriodo.scrollIntoView({block:'center',behavior:'instant'});
    volverPeriodo.focus({preventScroll:true});
  });
}
document.addEventListener('libro:otro-periodo', terminarPeriodo);
document.addEventListener('libro:pestana', e=>{
  if(e.detail.pestana !== 'movimientos' && visitaPeriodo) terminarPeriodo();
});
volverPeriodo.addEventListener('click',()=>{
  const v=terminarPeriodo();
  if (!v || v.usuario!==S.usuario || v.rol!==S.rol) return;
  irAPestana(v.mes?'graficos':'resumen',{desplazar:false});
  requestAnimationFrame(()=>{
    const destino=v.mes ? $('anios').querySelector(`[data-periodo="${v.mes}"]`) ?? $('anios').querySelector('summary')
      : $('sem-abrir').hidden ? $('semanas') : $('sem-abrir');
    const anio=destino?.closest('details');
    if (anio) anio.open=true;
    scrollTo({top:v.y,behavior:'instant'});
    destino?.focus({preventScroll:true});
  });
});
$('const-estrella').addEventListener('click', () => {
  if (!document.documentElement.matches('[data-cielo=noche]:not([data-discreto],[data-tv])')) return;
  const compra = detalleSemanas[semSel]?.compras.at(-1) ?? R.items.findLast(c => c.tipo !== 'venta');
  if (compra) visitarEstrella(compra.fecha);
});
$('sem-abrir').addEventListener('click',()=>{
  const s=detalleSemanas[semSel];
  if (s?.compras.length) abrirPeriodo(s,null);
});
$('anios').addEventListener('click',e=>{
  const mes=e.target.closest('button[data-periodo]')?.dataset.periodo;
  if (mes) abrirPeriodo(fechasDeMes(mes),mes);
});

// ------------------------------------------------------ dónde están tus sats
/** Wallet frente a exchange, según los traslados. Todos la ven cuando hay traslados; el admin ve además la pista inicial.
 * (Campamento 64) Sin traslados, la tarjeta es un renglón (`.vacia`): la pregunta y «Anotar un traslado»; el título se queda para el
 * índice de títulos, escondido a la vista. Con el primer traslado vuelve la tarjeta con su rueda. */
export function pintarUbicacion() {
  if(dlgW.open&&walletAbierta!=null&&!detalleVigente())pintarDetalleWallet(walletAbierta,true);
  const parcial=S.cargado&&!S.errorCarga&&R.n>0&&!S.lecturaIntegra;
  $('ub-incompleta').hidden=!parcial;
  if(!S.lecturaIntegra||S.errorCarga){
    // Una compra anotada directamente en la wallet no dice lo que se
    // movió después. Sin el historial completo, ni rueda ni conciliación.
    $('ubicacion').hidden=!parcial;
    $('ubicacion').classList.remove('vacia');
    $('ub-datos').hidden=$('ub-pista').hidden=$('ub-anotar').hidden=true;
    mostrarDiferencias([]);
    return;
  }
  // (Método de compra) Las compras anotadas en una wallet cuentan en ella desde su fecha, como un traslado que no se anota; las ventas
  // que salieron de una wallet (23), igual pero restando.
  const { ubicacion:u, diferencias } = revisarUbicacion(trasladosEfectivos(S.traslados, S.compras), R.sats, S.wallets);
  const enBilletera = S.compras.some((c) => !c.anulada_ts && c.destino === 'billetera');
  const ventasW = S.compras.some((c) => !c.anulada_ts && c.tipo === 'venta' && c.destino === 'billetera');
  const ver = S.cargado && R.n > 0 && (u.hay || esAdmin());
  $('ubicacion').hidden = !ver;
  mostrarDiferencias(ver ? diferencias : []);
  if (!ver) return;
  $('ub-datos').hidden = !u.hay;
  $('ubicacion').classList.toggle('vacia', !u.hay);
  $('ub-pista').hidden = u.hay;
  $('ub-anotar').hidden = u.hay;
  // La pista y el botón son para quien anota; un lector sin traslados no ve la tarjeta.
  // Una wallet: como siempre. Varias: un arco por wallet (los de las demás con otro tono) y una fila por cada una en la leyenda.
  const varias = u.partes.length > 1 || S.wallets.some((w) => !w.archivada);
  const porc = (sats) => (R.sats > 0 ? (sats / R.sats) * 100 : 0);
  let desde = 0;
  const arcos = u.partes.map((p, i) => {
    const hasta = Math.min(1, desde + porc(p.sats) / 100);
    const a = { clase: i === 0 ? 'an-naranja' : `an-w${Math.min(i, 5)}`, desde, hasta };
    desde = hasta;
    return a;
  });
  pintarAnillo($('ub-dona-svg'), arcos.length ? arcos : [{ clase: 'an-naranja', desde: 0, hasta: 0 }]);
  const parte = (sats, voz = false) => parteCustodia(sats, R.sats, voz);
  $('ub-pct').textContent = parte(u.wallet) || '—';
  const detalle = varias ? u.partes.filter((p) => p.sats > 0).map((p) => `${parte(p.sats, true)} en ${p.nombre}`).join(', ') : '';
  const lb = vozLibro();
  const donde = varias ? (lb ? 'los sats en las wallets' : 'tus sats en tus wallets') : (lb ? 'los sats en la wallet' : 'tus sats en tu wallet');
  $('ub-dona').setAttribute('aria-label', R.sats > 0
    ? `${parte(u.wallet, true)} de ${donde}${detalle ? ` (${detalle})` : ''} y ${parte(u.exchange, true)} en el exchange`
      + (enBilletera ? `, contando las ${ventasW ? 'compras y ventas' : 'compras'} ${lb ? 'anotadas' : 'que anotaste'} en la billetera` : '')
    : 'Sin saldo para repartir');
  const lleno = (el, sats) => {
    el.textContent = '';
    if (sats === 1) el.append('1 sat');
    else dual(el, `${entero(sats)} sats`, satsCorto(sats));
    if (R.sats > 0) el.append(` · ${parte(sats)}`);
  };
  const principal = u.partes.find((p) => p.id === 0);
  $('ub-w-t').textContent = varias ? 'Mi wallet' : lb ? 'En la wallet' : 'En tu wallet';
  lleno($('ub-w'), varias ? (principal?.sats ?? 0) : u.wallet);
  // (70) Cada wallet es un botón que abre su detalle: todo lo que entró y salió, con el saldo corrido.
  $('ub-w-b').setAttribute('aria-label', `${$('ub-w-t').textContent}: ver lo que entró y salió`);
  const filaE = $('ub-e').closest('div');
  filaE.parentNode.querySelectorAll('.ub-extra').forEach((f) => f.remove());
  if (varias) {
    u.partes.forEach((p, i) => {
      if (p.id === 0) return;
      const fila = document.createElement('div');
      fila.className = 'ub-extra';
      const dt = document.createElement('dt');
      const ver = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace ub-ver' });
      ver.dataset.wallet = String(p.id);
      ver.setAttribute('aria-label', `${p.nombre}: ver lo que entró y salió`);
      const marca = document.createElement('i');
      marca.className = `ub-c${Math.min(i, 5)}`;
      marca.setAttribute('aria-hidden', 'true');
      const nombre = document.createElement('span');
      nombre.textContent = p.nombre; // el nombre entra siempre como texto
      ver.append(marca, nombre);
      dt.append(ver);
      const dd = document.createElement('dd');
      lleno(dd, p.sats);
      fila.append(dt, dd);
      filaE.before(fila);
    });
  }
  lleno($('ub-e'), u.exchange);
}
$('ub-anotar').addEventListener('click', () => abrirHoja(null, 'traslado'));

// El precio se actualiza aunque las billeteras no cambien. Conservar los
// botones y su foco mientras las cantidades sigan siendo las mismas.
let revisionAnterior = '', desdeRevision = false;
function mostrarDiferencias(diferencias) {
  const firma = diferencias.length ? JSON.stringify(diferencias) : '';
  if (firma === revisionAnterior) return;
  revisionAnterior = firma;
  $('ub-revision').hidden = !diferencias.length;
  const filas = $('ub-diferencias');
  filas.replaceChildren(...diferencias.map(({id, nombre, neto, mostrado}) => {
    const boton = nodoW('button','ub-revisar');
    boton.type = 'button';
    boton.dataset.wallet = String(id);
    boton.setAttribute('aria-haspopup','dialog');
    boton.append(nodoW('strong','',`Ver movimientos · ${nombre}`),
      nodoW('span','',`${entero(neto)} sats anotados · ${entero(mostrado)} en la rueda`));
    return boton;
  }));
}

// ------------------------------------------------------- (70) detalle de cada wallet
// Todo lo que entró y salió de una wallet, de lo más antiguo a lo más reciente, con lo que quedaba tras cada línea: para encontrar la que
// no cuadra. Cada línea abre su comprobante encima (al cerrarlo se vuelve aquí) y, desde él, quien anota la edita (una compra) o la anula
// (un traslado). Los nombres de las wallets entran como texto. Las salidas van en tinta con su «−»: la app informa, no alarma.
const dlgW = $('d-wallet');
let walletAbierta = null; // el id de la wallet a la vista
const QUE = {
  compra: () => 'Compra en la billetera',
  venta: () => 'Venta o gasto desde la billetera',
  a_wallet: () => 'Traslado desde el exchange',
  a_exchange: () => 'Traslado al exchange',
  sale: (l) => `Entre wallets, a ${nombreWallet(S.wallets, l.otra)}`,
  llega: (l) => `Entre wallets, de ${nombreWallet(S.wallets, l.otra)}`,
};
const conSigno = (n) => `${n < 0 ? '−' : '+'}${entero(Math.abs(n))}`;
const nodoW = (etiqueta, clase, texto) => Object.assign(document.createElement(etiqueta), clase ? { className: clase } : {}, texto != null ? { textContent: texto } : {});
// Se compara con el saldo crudo del historial. El gráfico de reparto
// recorta saldos negativos, por lo que su total no sirve para cuadrar.
let totalDeLaLista=0,fuenteDetalle=null;
function detalleVigente(){
  return fuenteDetalle&&S.lecturaIntegra&&!S.errorCarga&&fuenteDetalle.compras===S.compras&&
    fuenteDetalle.traslados===S.traslados&&fuenteDetalle.wallets===S.wallets;
}
function cotejar(){
  const campo=$('dw-conteo'),resultado=$('dw-resta');
  const texto=detalleVigente()?campo.value.trim():'';
  const diferencia=cuadrar(totalDeLaLista,texto);
  if(texto&&diferencia==null)campo.setAttribute('aria-invalid','true');
  else campo.removeAttribute('aria-invalid');
  resultado.toggleAttribute('data-coincide',diferencia===0);
  if(!texto){resultado.textContent='';return;}
  if(diferencia==null){
    resultado.textContent='Solo cantidades enteras de sats, desde cero.';
    return;
  }
  if(diferencia===0){
    resultado.textContent='Coincide con el libro.';
    return;
  }
  const d=Math.abs(diferencia);
  const cifra=(diferencia>0?'+':'−')+entero(d)+(d===1?' sat':' sats');
  resultado.textContent=cifra+' frente al libro. Revisa las entradas, salidas y comisiones de esta lista.';
}
function borrarConteo(){
  $('dw-conteo').value='';
  cotejar();
}
$('dw-conteo').addEventListener('input',cotejar);
window.addEventListener('pagehide',borrarConteo);

function pintarDetalleWallet(id,actualizando=false) {
  const foco=dlgW.querySelector('.dw-linea:focus')?.dataset.clave;
  if(!S.lecturaIntegra||S.errorCarga){
    fuenteDetalle=null;
    $('dw-res').textContent=$('ub-incompleta').textContent;
    $('dw-t').textContent=nombreWallet(S.wallets,id);
    $('dw-lista').replaceChildren();
    $('dw-total').hidden=$('dw-cotejo').hidden=true;
    borrarConteo();
    if(dlgW.open)$('dw-cerrar').focus({preventScroll:true});
    return;
  }
  fuenteDetalle={compras:S.compras,traslados:S.traslados,wallets:S.wallets};
  const { lineas, total, primeraBajoCero } = movimientosDeWallet(S.traslados, S.compras, id);
  const enTarjeta = ubicacionSats(trasladosEfectivos(S.traslados, S.compras), R.sats, S.wallets).partes.find((p) => p.id === id)?.sats ?? 0;
  $('dw-t').textContent = nombreWallet(S.wallets, id);
  const n = lineas.length;
  $('dw-res').textContent = !n ? 'Todavía no hay movimientos en esta wallet.'
    : `${n === 1 ? 'Un movimiento' : `${entero(n)} movimientos`}, del más antiguo al más reciente. Toca uno para ver su comprobante${esAdmin() ? ' y editarlo o anularlo' : ''}.`;
  $('dw-lista').replaceChildren(...lineas.map((l, i) => {
    const li = document.createElement('li');
    const b = nodoW('button', 'dw-linea');
    b.type = 'button';
    b.dataset.clave = l.clave;
    if (l.saldo < 0) b.dataset.bajo = '';
    const arriba = nodoW('span', 'dw-arriba');
    arriba.append(nodoW('span', 'dw-que', QUE[l.que](l)), nodoW('b', 'dw-sats', `${conSigno(l.sats)} sats`));
    const detalle = [fechaLarga(l.fecha)];
    if (l.que === 'sale') detalle.push(l.comision ? `llegaron ${entero(l.llegan)} y ${entero(l.comision)} de comisión de red` : `llegaron ${entero(l.llegan)}, sin comisión`);
    const abajo = nodoW('span', 'dw-abajo');
    abajo.append(nodoW('span', 'dw-det', detalle.join(' · ')), nodoW('span', 'dw-queda', `quedan ${l.saldo < 0 ? '−' : ''}${entero(Math.abs(l.saldo))}`));
    b.append(arriba, abajo);
    if (i === primeraBajoCero) b.append(nodoW('span', 'dw-nota', 'Aquí lo que queda en esta wallet baja de cero: esta línea, o alguna anterior, no cuadra.'));
    li.append(b);
    return li;
  }));
  const tot = $('dw-total');
  tot.replaceChildren(nodoW('span', '', 'Total'), nodoW('b', '', `${total < 0 ? '−' : ''}${entero(Math.abs(total))} sats`));
  tot.hidden = !n;
  totalDeLaLista=total;
  $('dw-cotejo').hidden=!n;
  if(actualizando&&n)cotejar();else borrarConteo();
  if(actualizando&&(foco||!n)){
    const destino=foco&&Array.from($('dw-lista').querySelectorAll('button')).find(b=>b.dataset.clave===foco);
    (destino||$('dw-cerrar')).focus({preventScroll:true});
  }
  // La tarjeta recorta (ninguna wallet bajo cero y, entre todas, no más que el saldo): si su cifra es otra, se dice por qué.
  if (n && enTarjeta !== total) {
    tot.append(nodoW('small', 'dw-recorte', `La tarjeta enseña ${entero(enTarjeta)} sats: ahí ninguna wallet baja de cero y, entre todas, no pasan del saldo del libro.`));
  }
}
/** Abre el detalle de una wallet (0 = «Mi wallet»). */
export function abrirDetalleWallet(id) {
  walletAbierta = id;
  pintarDetalleWallet(id);
  if (!dlgW.open) dlgW.showModal();
  $('dw-lista').scrollTop = 0;
}
$('ubicacion').addEventListener('click', (e) => {
  const b = e.target.closest('.ub-ver, .ub-revisar');
  if (b) {
    desdeRevision = b.classList.contains('ub-revisar');
    abrirDetalleWallet(Number(b.dataset.wallet));
  }
});
$('dw-lista').addEventListener('click', (e) => {
  const b = e.target.closest('.dw-linea');
  if (b) abrirComprobante(b.dataset.clave); // encima: al cerrarlo, el foco vuelve a esta línea
});
$('dw-cerrar').addEventListener('click', () => dlgW.close());
dlgW.addEventListener('click', (e) => {
  if (e.target !== dlgW) return;
  const r = dlgW.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlgW.close();
});
// Al cerrar, el foco vuelve a la wallet de la tarjeta (se busca otra vez: la tarjeta se repinta con cada precio); no si al cerrar se abre la
// hoja o otro diálogo (el «Editar» del comprobante).
dlgW.addEventListener('close', () => {
  const id = walletAbierta;
  totalDeLaLista=0;
  fuenteDetalle=null;
  borrarConteo();
  walletAbierta = null;
  const fila = desdeRevision && document.querySelector(`.ub-revisar[data-wallet="${id}"]`);
  desdeRevision = false;
  if (id != null && !document.querySelector('dialog[open]') && $('hoja').hidden) {
    (fila || document.querySelector(`#ubicacion .ub-ver[data-wallet="${id}"]`))?.focus({ preventScroll: true });
  }
});

// ------------------------------------------------------- precio de equilibrio
/** Con qué precio de BTC tu ganancia total sería cero (sin ventas, tu costo promedio) y cuánto falta desde hoy. */
export function pintarEquilibrio() {
  const e = S.precio ? equilibrio(R, S.precio) : null;
  const el = $('g-equilibrio');
  el.hidden = !e;
  pintarIndicador();
  if (!e) return;
  el.textContent = e.enGanancia
    ? `${vozLibro() ? 'El libro estaría' : 'Estarías'} en cero si BTC bajara ${Math.abs(e.cambio).toFixed(1)}% hasta ${usd0(e.precio)}.`
    : `Para estar en cero, BTC debe subir ${e.cambio.toFixed(1)}% hasta ${usd0(e.precio)}.`;
}

/** Una barra serena: la marca del centro es tu costo promedio y el punto, el precio de hoy (entre −30 % y +30 %). Sin colores de alarma. */
function pintarIndicador() {
  const ver = S.precio && R.sats > 0 && R.promedio > 0 && R.nCompras >= 2;
  $('g-indicador').hidden = !ver;
  if (!ver) return;
  const dif = (S.precio / R.promedio - 1) * 100;
  const x = 50 + (Math.max(-30, Math.min(30, dif)) / 30) * 46;
  $('ind-hoy').style.left = `${x.toFixed(1)}%`;
  const lb = vozLibro();
  $('ind-costo-t').textContent = `${lb ? 'Costo promedio' : 'Tu costo promedio'} · ${usd0(R.promedio)}`;
  $('ind-hoy-t').textContent = `Hoy · ${usd0(S.precio)} (${pct(dif)})`;
  $('g-indicador').setAttribute('aria-label', `El precio de hoy, ${usd0(S.precio)}, está ${Math.abs(dif).toFixed(1)}% ${dif < 0 ? 'por debajo de' : 'por encima de'} ${lb ? 'el costo promedio del libro' : 'tu costo promedio'}, ${usd0(R.promedio)}`);
}

// ------------------------------------------------------------ gran caída (opcional)
// Si el precio cae mucho frente a su máximo de 30 días, una tarjeta lo dice y enseña qué haría reponer con una
// compra como las tuyas. Es solo información y opcional: «Ocultar hoy» la quita hasta mañana (por dispositivo).
const CLAVE_CAIDA = 'libro.caida.oculta';
const caidaOculta = () => { try { return localStorage.getItem(CLAVE_CAIDA); } catch { return null; } };
/** La gran caída que la tarjeta enseña hoy (solo admin, con 3 compras y si no la ocultó): la usa también el gráfico para marcar el máximo. */
export const caidaVisible = () => (esAdmin() && R.nCompras >= 3 && S.precio && caidaOculta() !== hoyISO() ? caidaGrande(S.historico, S.precio) : null);
export function pintarCaida() {
  const c = caidaVisible();
  $('caida').hidden = !c;
  if (!c) return;
  const r = enPausa(S.plan?.plan,hoyISO()) ? null : reposicion(R, S.precio);
  pegado($('caida-txt'), `BTC está un ${Math.round(c.caida)}% por debajo del máximo de ${c.dias} días.`);
  const ejemplo=$('caida-ejemplo');
  ejemplo.hidden=!r;
  ejemplo.textContent=r?`Ejemplo con ${usd(r.monto)} · Costo medio de ${usd0(r.antes)} a ${usd0(r.despues)}.`:'';
}
$('caida-ocultar').addEventListener('click', () => {
  try { localStorage.setItem(CLAVE_CAIDA, hoyISO()); } catch { /* sin almacenamiento: se oculta solo ahora */ }
  $('caida').hidden = true;
});

// ------------------------------------------------------------ siguiente paso
export function pintarComienzo() {
  const ver = R.nCompras > 0 && R.nCompras < 3;
  $('comienzo').hidden = !ver;
  if (!ver) return;
  const meta = rutaCercana().paradas[0]?.m ?? R.etapa;
  const falta = meta - R.sats;
  if (!$('com-mapa').firstChild) $('com-mapa').innerHTML = mapaDeBolsillo();
  $('t-comienzo').textContent = `Rumbo a ${textoMeta(meta)}`;
  pegado($('com-txt'), `${falta === 1 ? 'Falta' : 'Faltan'} ${satsConUnidad(falta)}`);

  // Un extra puede adelantar la parada, pero no fija el importe de la
  // siguiente compra. La cuenta usa exactamente los sats que se muestran.
  const habitual = R.nHabituales ? Math.round(R.satsHabituales / R.nHabituales) : 0;
  const compras = habitual ? Math.ceil(falta / habitual) : 0;
  $('com-aporte').textContent = !habitual ? 'Solo extras' :
    R.nHabituales > 1 ? 'Media habitual' : R.nCompras === 1 ? 'Primera compra' : 'Compra habitual';
  $('com-cantidad').textContent = satsConUnidad(habitual || R.satsComprados);
  pegado($('com-estimacion'), !habitual ? 'El ritmo se calcula con las compras habituales.' :
    compras === 1 ? 'Una compra igual cubriría lo que falta.' : `A ese paso faltarían ${entero(compras)} compras.`);

  $('com-racha').textContent = R.racha ? rachaTxt(R.racha) : 'Sin racha';
  $('com-racha-sub').textContent = !vozLibro() && enPausa(S.plan?.plan,hoyISO()) ? 'Recordatorios en pausa' : R.racha
    ? `Hasta el ${domingo(R.venceSemanas)} para mantenerla.`
    : 'Empieza con la próxima compra habitual.';
}
$('com-anotar').addEventListener('click', () => abrirHoja());
