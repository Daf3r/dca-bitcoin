// El mapa solo consulta el libro. Un ensayo vive en el diálogo y se
// descarta al cerrarlo. Escribir una carta usa el flujo habitual de sellado.
import { $, R, S, esAdmin } from './estado.js';
import { avanceEnTexto, distanciaMeta, entero, etapasFuturas, fechaHablada, fechaLarga, haceCuanto, nombreHito, primerasLlegadas, rangoEtapa, simularAportes, usd } from './lib.js';
import { panoramaRuta } from './arte-ruta.js';
import { escribirCarta } from './capsulas.js';
import { dibujarPostal } from './postal-llegada.js';
import { abrirPelicula, hayPelicula } from './pelicula.js';
import { abrirCumbres, cerrarCumbres, repintarCumbres } from './cumbres.js';

const ventana = $('d-ruta'), destino = $('ru-destino'), escena = $('ru-paisaje');
const aporte = $('ru-aporte'), unidad = $('ru-unidad'), cada = $('ru-cada');
const maximo = 21_000_000 * 1e8;
const textoMeta = (m) => m >= 1e8 ? nombreHito(m) : `${nombreHito(m)} sats`;
let simulando = false, objetivos = [], clave = '';
let personalizada = null;
let jornadas = [], indice = 0, registro = '', movimientos = null;
const enVista = new IntersectionObserver(([e]) => {
  escena.toggleAttribute('data-visible', e.isIntersecting && ventana.open);
}, { root: $('ru-contenido') });

function metas() {
  // Mantener al alcance la cumbre y su primera etapa siguiente. Al cruzar
  // 1 BTC, R.meta salta a la próxima potencia sin reiniciar la escala.
  const cima = Math.max(1e8, R.meta);
  const lista = [...new Set([...etapasFuturas(R.sats, 9), R.meta, cima, cima * 1.25, Number(desdeHito), personalizada?.sats])]
    .filter((m) => m > R.sats && m <= maximo).sort((a, b) => a - b);
  if (lista.join() === objetivos.join()) return;
  const previo = Number(destino.value);
  objetivos = lista;
  destino.replaceChildren(...lista.map((meta) => new Option(meta === personalizada?.sats ? `${entero(meta)} sats` : textoMeta(meta), String(meta))));
  if (lista.includes(previo)) destino.value = String(previo);
}

function dibujar(meta, avance) {
  const nivel = meta >= 1e8 ? 'cima' : meta >= 1e6 ? 'sierra' : 'bosque';
  const emblema = meta === personalizada?.sats ? personalizada.bandera : '';
  const id = `${meta}-${avance}-${emblema}`;
  if (clave === id) return;
  if (escena.dataset.nivel !== nivel || escena.dataset.bandera !== emblema || !escena.firstChild) {
    escena.dataset.nivel = nivel;
    escena.dataset.bandera = emblema;
    escena.innerHTML = panoramaRuta(nivel, emblema);
  }
  clave = id;
  const trazo = escena.querySelector('.ru-trazo');
  trazo.setAttribute('stroke-dasharray', `${avance * 100} 100`);
  const punto = trazo.getPointAtLength(trazo.getTotalLength() * avance);
  escena.querySelector('.ru-pos').setAttribute('transform', `translate(${punto.x} ${punto.y})`);
}

function ritmo(falta) {
  const salida = (llegada, razon, supuesto) => {
    if ($('ru-llegada').textContent !== llegada) $('ru-llegada').textContent = llegada;
    if ($('ru-razon').textContent !== razon) $('ru-razon').textContent = razon;
    $('ru-supuesto').textContent = supuesto;
  };
  if (!simulando) {
    const base = 'El ritmo usa los últimos 182 días. Resta ventas y gastos y excluye compras extra.';
    if (!R.satsMes) {
      salida('Aún sin ritmo estable', 'El cálculo necesita al menos tres compras habituales y un saldo neto positivo en ese periodo.', base);
      return;
    }
    const t = falta / R.satsMes;
    const plazo = t < 1 ? 'Menos de un mes' : t > 60 ? 'Más de cinco años' : `Unos ${Math.round(t)} meses`;
    salida(t >= 1 && Math.round(t) === 1 ? 'Alrededor de un mes' : plazo, `Si se mantienen ${entero(R.satsMes)} sats netos al mes.`, base);
    return;
  }
  const dolares = unidad.value === 'usd';
  const supuesto = `Primer aporte dentro de un periodo. ${dolares ? 'Precio fijo de BTC y sats redondeados hacia abajo. ' : ''}Sin ventas ni comisiones. La simulación no se guarda.`;
  if (dolares && !S.precio) {
    salida('Dólares sin cotización', 'Para simular sin precio, elige sats.', supuesto);
    return;
  }
  const plan = simularAportes(falta, aporte.valueAsNumber, unidad.value, S.precio, cada.value);
  if (!plan) {
    salida('Elige un aporte', dolares ? 'Usa como máximo dos decimales y el equivalente de al menos un sat.' : 'El aporte debe ser un número entero de sats mayor que cero.', supuesto);
    return;
  }
  const cuando = plan.fecha ? `Hacia el ${fechaHablada(plan.fecha)}` : 'Más de cinco años';
  const veces = plan.n === 1 ? '1 aporte' : `${entero(plan.n)} aportes`;
  const frecuencia = { 'dos-semanas': 'cada 14 días', mes: 'al mes', semana: 'por semana' }[cada.value];
  salida(cuando, `${entero(plan.aporte)} sats ${frecuencia} · ${veces} en total.`, supuesto);
}

export function actualizarRuta() {
  if (!ventana.open) return;
  repintarCumbres();
  actualizarLlegadas();
  metas();
  if (!objetivos.length) { ventana.close(); return; }
  const m = Number(destino.value);
  const d = distanciaMeta(R.sats, m, S.precio);
  $('ru-prev').disabled = destino.selectedIndex === 0;
  $('ru-sig').disabled = destino.selectedIndex === objetivos.length - 1;
  $('ru-rango').textContent = m === personalizada?.sats ? personalizada.nombre : m === R.etapa ? 'Próxima etapa' : rangoEtapa(m) === 'campamento' ? 'Cumbre' : 'Etapa futura';
  $('ru-saldo').textContent = `${entero(R.sats)} de ${entero(m)} sats`;
  $('ru-pct').textContent = `${avanceEnTexto(R.sats, m)} de la meta`;
  $('ru-cantidad').textContent = d.falta === 1 ? 'Falta 1 sat' : `Faltan ${entero(d.falta)} sats`;
  $('ru-btc').textContent = `${d.btc} BTC`;
  $('ru-usd').textContent = d.dolares == null ? 'Sin precio en USD' : d.dolares > 0 && d.dolares < .01 ? '< $0.01' : `≈ ${usd(d.dolares)}`;
  const aviso = S.viejo || S.errorPrecio ? 'Cotización sin actualizar · ' : '';
  const edad = haceCuanto(S.precioTs).replace(/(\d) (\S+)$/, '$1\u00a0$2');
  $('ru-precio').textContent = d.dolares == null ? 'La ruta en sats sigue disponible sin cotización.' : `${aviso}1 BTC ≈ ${usd(S.precio)} · ${S.fuente} · ${edad}`;
  $('ru-carta').hidden = !esAdmin() || m === personalizada?.sats;
  dibujar(m, d.avance);
  ritmo(d.falta);
}

function modo(simular) {
  simulando = simular;
  $('ru-ajustes').hidden = !simular;
  $('ru-probar').setAttribute('aria-pressed', String(simular));
  $('ru-real').setAttribute('aria-pressed', String(!simular));
  actualizarRuta();
}

function prepararAporte() {
  const dolares = unidad.value === 'usd';
  aporte.min = aporte.step = dolares ? '0.01' : '1';
  aporte.inputMode = dolares ? 'decimal' : 'numeric';
  aporte.value = '';
  aporte.placeholder = dolares ? '0.00' : '0';
}

export function abrirRuta(meta = null) {
  desdeHito = meta == null ? '' : String(meta);
  unidad.value = 'sats';
  cada.value = 'mes';
  prepararAporte();
  if (R.satsMes) aporte.value = String(Math.max(1, Math.round(R.satsMes)));
  ventana.showModal();
  modo(false);
  if (objetivos.includes(meta)) {
    destino.value = String(meta);
    actualizarRuta();
  }
  $('ru-contenido').scrollTop = 0;
  enVista.observe(escena);
}
$('t-ruta').addEventListener('click', () => abrirRuta());
$('ru-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  personalizada = null;
  vaciarLlegadas();
  enVista.disconnect();
  escena.removeAttribute('data-visible');
  escena.replaceChildren();
  destino.replaceChildren();
  objetivos = [];
  clave = '';
  aporte.value = '';
  for (const id of ['ru-llegada', 'ru-razon', 'ru-precio', 'ru-saldo', 'ru-pct', 'ru-cantidad', 'ru-btc', 'ru-usd']) $(id).textContent = '';
});
destino.addEventListener('change', actualizarRuta);
for (const [id, paso] of [['ru-prev', -1], ['ru-sig', 1]]) {
  $(id).addEventListener('click', () => {
    destino.selectedIndex += paso;
    actualizarRuta();
    if ($(id).disabled) destino.focus({ preventScroll: true });
  });
}
$('ru-real').addEventListener('click', () => modo(false));
$('ru-probar').addEventListener('click', () => modo(true));
const recalcular = () => ritmo(Math.max(0, Number(destino.value) - R.sats));
unidad.addEventListener('change', () => { prepararAporte(); recalcular(); });
cada.addEventListener('change', recalcular);
aporte.addEventListener('input', recalcular);
$('ru-carta').addEventListener('click', () => {
  if (esAdmin() && Number(destino.value) > R.sats) escribirCarta(Number(destino.value));
});

// Un registro pequeño por fecha con primeras llegadas. La película y la
// postal parten del mismo día aunque una venta haya reducido el saldo.
const memoria = $('ru-memoria'), huellas = $('ru-huellas'), lamina = $('ru-lamina');
const incluir = $('ru-incluir'), recuerdos = $('ru-recuerdos'), contenido = $('ru-contenido');
const metaDelDia = (dia) => textoMeta(dia.etapas.at(-1));
let desdeHito = '';
function actualizarLlegadas() {
  if (movimientos === R.items) return;
  movimientos = R.items;
  const dias = primerasLlegadas(R.items);
  const marca = JSON.stringify(dias);
  if (marca === registro) return;
  registro = marca;
  const previa = jornadas[indice]?.fecha;
  jornadas = dias;
  memoria.hidden = !dias.length;
  huellas.replaceChildren();
  if (!dias.length) {
    if (!recuerdos.hidden) mostrarRecuerdos(false);
    return;
  }
  const j = dias.findIndex((dia) => dia.fecha === previa);
  indice = j < 0 ? dias.length - 1 : j;
  if (!recuerdos.hidden) cargarRecuerdos();
}

function cargarRecuerdos() {
  huellas.replaceChildren(...jornadas.map((dia, i) => {
    const li = document.createElement('li');
    const boton = document.createElement('button');
    boton.type = 'button';
    const nombre = document.createElement('b'), fecha = document.createElement('span');
    nombre.textContent = metaDelDia(dia);
    fecha.textContent = fechaLarga(dia.fecha);
    boton.append(nombre, fecha);
    boton.addEventListener('click', () => {
      verPostal(i);
      $('ru-jornada').focus({ preventScroll: true });
      contenido.scrollTop = 0;
    });
    li.append(boton);
    return li;
  }));
  $('ru-ver').hidden = !hayPelicula();
  verPostal(indice);
}

function mostrarRecuerdos(si) {
  cerrarCumbres();
  recuerdos.hidden = !si;
  $('ru-plan').hidden = si;
  memoria.setAttribute('aria-pressed', String(si));
  $('ru-ruta').setAttribute('aria-pressed', String(!si));
  $('ru-cumbres').setAttribute('aria-pressed', 'false');
  if (si) cargarRecuerdos();
  else {
    lamina.replaceChildren();
    huellas.replaceChildren();
    incluir.checked = false;
  }
  contenido.scrollTop = 0;
}

function verPostal(i) {
  const dia = jornadas[i];
  if (!dia) return;
  indice = i;
  $('ru-dia').textContent = metaDelDia(dia);
  $('ru-fecha').textContent = fechaHablada(dia.fecha);
  $('ru-ant-dia').disabled = !i;
  $('ru-sig-dia').disabled = i === jornadas.length - 1;
  const metas = dia.etapas.map(textoMeta);
  const detalle = metas.length === 1 ? 'Una etapa nueva.' : `${metas.length} etapas nuevas · ${metas.join(' · ')}.`;
  $('ru-cruces').textContent = `${detalle} Saldo al cierre de ese día · ${entero(dia.cierre)} sats.`;
  $('ru-volver').textContent = `Ver cuánto falta para ${textoMeta(R.etapa)}`;
  for (const [k, li] of [...huellas.children].entries()) {
    if (k === i) li.firstChild.setAttribute('aria-current', 'step');
    else li.firstChild.removeAttribute('aria-current');
  }
  pintarEstampa();
}

function pintarEstampa() {
  const dia = jornadas[indice];
  if (!dia || recuerdos.hidden) return;
  const lienzo = lamina.querySelector('canvas') ?? document.createElement('canvas');
  const etiqueta = incluir.checked ? metaDelDia(dia) : '';
  const fecha = incluir.checked ? fechaHablada(dia.fecha) : '';
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', `Postal con los tres osos saludando desde el lago de la sierra. ${etiqueta} ${fecha}`.trim());
  dibujarPostal(lienzo, indice, etiqueta, fecha);
  if (!lienzo.isConnected) lamina.append(lienzo);
  $('ru-error').hidden = true;
}

function vaciarLlegadas() {
  mostrarRecuerdos(false);
  movimientos = null;
  jornadas = [];
  indice = 0;
  registro = '';
  for (const id of ['ru-fecha', 'ru-dia', 'ru-cruces', 'ru-volver']) $(id).textContent = '';
  // El refresco del precio puede haber sustituido el botón en los reportes.
  if (desdeHito) {
    const origen = [...$('hitos').querySelectorAll('button')].find((b) => b.dataset.explorar === desdeHito);
    (origen ?? $('t-ruta')).focus({ preventScroll: true });
    desdeHito = '';
  }
}

memoria.addEventListener('click', () => mostrarRecuerdos(true));
$('ru-ruta').addEventListener('click', () => mostrarRecuerdos(false));
$('ru-cumbres').addEventListener('click', () => {
  if (!$('cm-cumbres').hidden) return;
  if (personalizada) {
    personalizada = null;
    objetivos = [];
    actualizarRuta();
  }
  mostrarRecuerdos(false);
  $('ru-plan').hidden = true;
  $('ru-ruta').setAttribute('aria-pressed', 'false');
  $('ru-cumbres').setAttribute('aria-pressed', 'true');
  abrirCumbres((meta) => {
    personalizada = meta;
    objetivos = [];
    mostrarRecuerdos(false);
    modo(false);
    destino.value = String(meta.sats);
    actualizarRuta();
    destino.focus({ preventScroll: true });
  });
});
incluir.addEventListener('change', pintarEstampa);
$('ru-ant-dia').addEventListener('click', () => verPostal(indice - 1));
$('ru-sig-dia').addEventListener('click', () => verPostal(indice + 1));
$('ru-ver').addEventListener('click', () => abrirPelicula({ fecha: jornadas[indice].fecha, desde: $('ru-ver') }));
$('ru-volver').addEventListener('click', () => {
  mostrarRecuerdos(false);
  destino.selectedIndex = 0;
  actualizarRuta();
  destino.focus({ preventScroll: true });
});
$('ru-guardar').addEventListener('click', async () => {
  const lienzo = lamina.querySelector('canvas');
  if (!lienzo || recuerdos.hidden) return;
  const dia = jornadas[indice], detalle = incluir.checked;
  try {
    const png = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
    if (!lienzo.isConnected || !ventana.open || jornadas[indice] !== dia || detalle !== incluir.checked) return;
    if (!png) throw new Error();
    const a = document.createElement('a');
    a.download = 'postal-del-valle.png';
    a.href = URL.createObjectURL(png);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } catch {
    $('ru-error').textContent = 'No se pudo guardar la postal. Intenta de nuevo.';
    $('ru-error').hidden = false;
  }
});
