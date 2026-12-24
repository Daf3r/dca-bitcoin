// «Tus metas»: las cumbres que se escriben (cumbres.js) y, debajo, las etapas de la montaña, para mirar lejos. Solo consulta el libro. (522) Lo demás que
// vivía aquí está donde pasa: las paradas, en la orilla (orilla-viva.js); simular aportes, en Gráficos (aportes.js); las llegadas, en Historia (llegada.js).
import { explicarRitmo, plazoHablado, TOPE_SATS } from './rumbo.js';
import { $, R, S, esAdmin, rutaCercana, traer } from './estado.js';
import { avanceEnTexto, distanciaMeta, entero, etapasFuturas, haceCuanto, rangoEtapa, textoMeta, usd } from './lib.js';
import { alumbrarSendero, panoramaRuta } from './arte-ruta.js';
import { avisar } from './avisar.js';
import { escribirCarta } from './capsulas.js';
import { irALaOrilla } from './tresd.js';
import { abrirCumbres, cerrarCumbres, repintarCumbres } from './cumbres.js';
import { abrirPuerta, irAPestana } from './pestanas.js';

const ventana = $('d-ruta'), destino = $('ru-destino'), escena = $('ru-paisaje'), contenido = $('ru-contenido');
let objetivos = [], clave = '', personalizada = null, pedida = 0;
/** Quién la abrió: ahí vuelve el foco. @type {HTMLElement | null} */
let origen = null;
const enVista = new IntersectionObserver((avisos) => {
  escena.toggleAttribute('data-visible', avisos.at(-1).isIntersecting && ventana.open);
}, { root: contenido });

/** Las metas que se pueden elegir, de menor a mayor. Al cruzar 1 BTC, `R.meta` salta a la próxima potencia sin reiniciar la escala.
 * @param {number[]} otras */
export function metasDeMontana(otras = []) {
  const cima = Math.max(1e8, R.meta);
  return [...new Set([...otras, ...etapasFuturas(R.sats, 9), R.meta, cima, cima * 1.25])].filter((m) => m > R.sats && m <= TOPE_SATS).sort((a, b) => a - b);
}
/** Pone las metas en su lista sin perder la elegida. @param {HTMLSelectElement} lista @param {number[]} cuales @param {number} [propia] la que se escribe entera */
export function ponerMetas(lista, cuales, propia) {
  const previo = Number(lista.value);
  lista.replaceChildren(...cuales.map((m) => new Option(m === propia ? `${entero(m)} sats` : textoMeta(m), String(m))));
  if (cuales.includes(previo)) lista.value = String(previo);
}

function dibujar(meta, avance) {
  const nivel = meta >= 1e8 ? 'cima' : meta >= 1e6 ? 'sierra' : 'bosque', emblema = meta === personalizada?.sats ? personalizada.bandera : '';
  const id = `${meta}-${avance}-${emblema}`;
  if (clave === id) return;
  if (escena.dataset.nivel !== nivel || escena.dataset.bandera !== emblema || !escena.firstChild) {
    escena.dataset.nivel = nivel;
    escena.dataset.bandera = emblema;
    escena.innerHTML = panoramaRuta(nivel, emblema);
  }
  clave = id;
  $('ru-plan').style.setProperty('--recorrido', `${avance * 100}%`);
  alumbrarSendero(escena, avance);
}

export function actualizarRuta() {
  if (!ventana.open) return;
  repintarCumbres();
  const lista = metasDeMontana([pedida, personalizada?.sats ?? 0]);
  if (!lista.length) { ventana.close(); return; }
  if (lista.join() !== objetivos.join()) ponerMetas(destino, lista, personalizada?.sats);
  objetivos = lista;
  const m = Number(destino.value), d = distanciaMeta(R.sats, m, S.precio), propia = m === personalizada?.sats, ruta = rutaCercana();
  destino.toggleAttribute('data-largo', destino.selectedOptions[0].textContent.length > 13);
  $('ru-prev').disabled = destino.selectedIndex === 0;
  $('ru-sig').disabled = destino.selectedIndex === objetivos.length - 1;
  $('ru-rango').textContent = propia ? personalizada.nombre : m === R.etapa ? 'Próxima etapa' : rangoEtapa(m) === 'campamento' ? 'Cumbre' : 'Etapa futura';
  $('ru-saldo').textContent = `${entero(R.sats)} de ${entero(m)} sats`;
  $('ru-pct').textContent = `${avanceEnTexto(R.sats, m)} de la meta`;
  $('ru-cantidad').textContent = d.falta === 1 ? 'Falta 1 sat' : `Faltan ${entero(d.falta)} sats`;
  $('ru-btc').textContent = `${d.btc} BTC`;
  $('ru-usd').textContent = d.dolares == null ? 'Sin precio en USD' : d.dolares > 0 && d.dolares < 0.01 ? '< $0.01' : `≈ ${usd(d.dolares)}`;
  const aviso = S.viejo || S.errorPrecio ? 'Cotización sin actualizar · ' : '', edad = haceCuanto(S.precioTs).replace(/(\d) (\S+)$/, '$1\u00a0$2');
  $('ru-precio').textContent = d.dolares == null ? 'La distancia en sats sigue disponible sin cotización.' : `${aviso}1 BTC ≈ ${usd(S.precio)} · ${S.fuente} · ${edad}`;
  const { titulo, detalle } = explicarRitmo(ruta), llegada = titulo || plazoHablado(d.falta, ruta.ritmo);
  // Es una región que se lee al cambiar: solo se toca si dice otra cosa.
  for (const [id, texto] of [['ru-llegada', llegada], ['ru-razon', titulo ? detalle : 'Al ritmo actual del libro.']]) if ($(id).textContent !== texto) $(id).textContent = texto;
  $('ru-carta').hidden = !esAdmin() || propia;
  dibujar(m, R.sats / m);
}
/** Elige una meta y la deja a la vista: en el teléfono queda debajo de las cumbres. */
function elegir(m) {
  destino.value = String(m);
  actualizarRuta();
  contenido.scrollTop += $('ru-plan').getBoundingClientRect().top - contenido.getBoundingClientRect().top - 12;
}

/** @param {number | null} [meta] la que se quiere ver, si es una @param {HTMLElement | null} [desde] quien la abrió */
export function abrirRuta(meta = null, desde = null) {
  if (ventana.open) return;
  origen = desde;
  pedida = meta ?? 0;
  ventana.showModal();
  actualizarRuta();
  contenido.scrollTop = 0;
  enVista.observe(escena);
  const turno = abrirCumbres((cumbre) => {
    personalizada = cumbre;
    objetivos = [];
    actualizarRuta();
    elegir(cumbre.sats);
    destino.focus({ preventScroll: true });
  });
  if (!objetivos.includes(pedida)) return;
  elegir(pedida);
  // Las cumbres llegan un momento después y empujan lo de abajo.
  const aqui = contenido.scrollTop;
  turno.then(() => { if (ventana.open && contenido.scrollTop === aqui && Number(destino.value) === pedida) elegir(pedida); });
}
// (520) El letrero del prado no abre esta ventana: cruza el lago.
$('m-parada').addEventListener('click', (e) => { irALaOrilla(e.currentTarget).catch(() => avisar('No se pudo ir a la orilla. Revisa tu conexión.')); });
$('t-ruta').addEventListener('click', (e) => abrirRuta(null, e.currentTarget));
$('ru-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  cerrarCumbres();
  enVista.disconnect();
  escena.removeAttribute('data-visible');
  escena.replaceChildren();
  destino.replaceChildren();
  $('ru-plan').style.removeProperty('--recorrido');
  // El navegador ya devolvió el foco al cerrar, y este aviso llega un poco después: si entretanto se pasó a otro botón, no se le quita.
  const foco = document.activeElement;
  if (!foco || foco === document.body || ventana.contains(foco)) {
    // El refresco del precio puede haber sustituido el botón en los reportes.
    const otro = $('hitos').querySelector(`button[data-explorar="${pedida}"]`) ?? $('t-ruta');
    (origen?.isConnected && !origen.closest('[hidden]') ? origen : otro).focus({ preventScroll: true });
  }
  origen = personalizada = null;
  objetivos = [];
  clave = '';
  pedida = 0;
  for (const id of ['ru-rango', 'ru-llegada', 'ru-razon', 'ru-precio', 'ru-saldo', 'ru-pct', 'ru-cantidad', 'ru-btc', 'ru-usd']) $(id).textContent = '';
});
destino.addEventListener('change', actualizarRuta);
for (const [id, paso] of /** @type {[string, number][]} */ ([['ru-prev', -1], ['ru-sig', 1]])) {
  $(id).addEventListener('click', () => {
    destino.selectedIndex += paso;
    actualizarRuta();
    if ($(id).disabled) destino.focus({ preventScroll: true });
  });
}
$('ru-carta').addEventListener('click', () => {
  if (esAdmin() && Number(destino.value) > R.sats) escribirCarta(Number(destino.value));
});

// (522) «Simular aportes» está detrás de su puerta en Gráficos. Su módulo se pide al abrirla.
let hacia = 0;
document.addEventListener('libro:puerta', (e) => {
  if (/** @type {CustomEvent} */ (e).detail !== 'aportes') return;
  const m = hacia;
  hacia = 0;
  traer('aportes').then((a) => a.abrir(m), () => { abrirPuerta('aportes', false); avisar('No se pudo abrir. Revisa tu conexión.'); });
});
$('ru-simular').addEventListener('click', () => {
  hacia = Number(destino.value);
  origen = $('aportes');
  ventana.close();
  irAPestana('graficos', { desplazar: false });
  abrirPuerta('aportes', true, true);
});
