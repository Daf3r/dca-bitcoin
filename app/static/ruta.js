// El mapa solo consulta el libro. Un ensayo vive en el diálogo y se
// descarta al cerrarlo. Escribir una carta usa el flujo habitual de sellado.
import { compararAportes } from './rumbo.js';
import { $, R, S, esAdmin, rutaCercana } from './estado.js';
import { avanceEnTexto, distanciaMeta, entero, etapasFuturas, fechaHablada, fechaLarga, haceCuanto, nombreHito, primerasLlegadas, rangoEtapa, usd } from './lib.js';
import { panoramaRuta } from './arte-ruta.js';
import { escribirCarta } from './capsulas.js';
import { dibujarPostal } from './postal-llegada.js';
import { abrirPelicula, hayPelicula } from './pelicula.js';
import { abrirCumbres, cerrarCumbres, repintarCumbres } from './cumbres.js';

const ventana = $('d-ruta'), destino = $('ru-destino'), escena = $('ru-paisaje');
const extra = $('ru-extra'), aporte = $('ru-aporte'), unidad = $('ru-unidad'), cada = $('ru-cada');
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
  const antigua = S.viejo || S.errorPrecio;
  const base = dolares ? `Precio fijo${antigua ? ' sin actualizar' : ''}, sats redondeados hacia abajo. ` : '';
  const supuesto=`${base}Primer aporte dentro de un periodo. Sin ventas ni comisiones. No se guarda.`;
  const x=valorExtra();
  atajos(x);
  if (dolares && !S.precio) {
    salida('Dólares sin cotización', 'Para simular sin precio, elige sats.', 'La simulación no se guarda.');
    return;
  }
  const datos={importe:aporte.valueAsNumber, unidad:unidad.value, cada:cada.value};
  const plan = compararAportes(falta,{...datos,adicional:x},S.precio);
  if (!plan) {
    const revisarExtra = x!==0 && compararAportes(falta,datos,S.precio);
    const detalle = dolares ? 'Usa como máximo dos decimales y el equivalente de al menos un sat.' : 'El aporte debe ser un número entero de sats mayor que cero.';
    salida(revisarExtra ? 'Revisa la extra' : 'Elige un aporte', revisarExtra ? (dolares ? 'Usa un importe positivo con hasta dos decimales o deja el campo vacío.' : 'Usa sats enteros o deja el campo vacío.') : detalle, supuesto);
    return;
  }
  const {n,fecha,aporte:porVez}=plan.conExtra;
  const cuando = n===0 ? 'La extra de hoy bastaría' : fecha ? `Hacia el ${fechaHablada(fecha)}` : 'Más de cinco años';
  const veces = n===1 ? '1 aporte' : `${entero(n)} aportes`;
  const frecuencia = { 'dos-semanas': 'cada 14 días', mes: 'al mes', semana: 'por semana' }[cada.value];
  const habitual=`${entero(porVez)} sats ${frecuencia}`;
  const razon = !plan.extra ? `${habitual} · ${veces} en total.`
    : n===0 ? `${entero(plan.extra)} sats en un solo aporte.`
    : `${entero(plan.extra)} sats hoy y ${veces} de ${habitual}.`;
  salida(cuando,razon,supuesto);
}

const valorExtra=()=>extra.value==='' && !extra.validity.badInput ? 0 : extra.valueAsNumber;
function atajos(x) {
  const usdActiva=unidad.value==='usd';
  const monto=aporte.valueAsNumber;
  const paso = usdActiva ? 100 : 1;
  const valido=Number.isFinite(monto) && monto>0 && aporte.validity.valid;
  for (const [i,id] of ['ru-sin-extra','ru-igual','ru-doble'].entries()) {
    const boton=$(id);
    const valor=i===0 ? 0 : Math.round(monto*paso)*i/paso;
    boton.disabled=!!i && (!valido || !Number.isSafeInteger(Math.round(valor*paso)));
    const texto=boton.disabled ? '' : usdActiva ? usd(valor).replace(/\.00$/,'') : `${entero(valor)} sats`;
    boton.setAttribute('aria-pressed',String(!boton.disabled && valor===x));
    if (i) boton.textContent=boton.disabled ? (i===1 ? 'Igual' : 'Doble') : texto;
    boton.value=boton.disabled ? '' : String(valor);
  }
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
  $('ru-plan').toggleAttribute('data-simula',simular);
  $('ru-ajustes').hidden = !simular;
  $('ru-probar').setAttribute('aria-pressed', String(simular));
  $('ru-real').setAttribute('aria-pressed', String(!simular));
  actualizarRuta();
}

function prepararAporte() {
  const dolares = unidad.value === 'usd';
  extra.step = aporte.min = aporte.step = dolares ? '0.01' : '1';
  extra.inputMode = aporte.inputMode = dolares ? 'decimal' : 'numeric';
  extra.value = aporte.value = '';
  aporte.placeholder = dolares ? '0.00' : '0';
}

export function abrirRuta(meta = null) {
  desdeHito = meta == null ? '' : String(meta);
  const {ritmo}=rutaCercana();
  const enDolares=ritmo?.aporteUSD>0 && S.precio && !S.viejo && !S.errorPrecio;
  unidad.value=enDolares ? 'usd' : 'sats';
  cada.value=ritmo?.frecuencia ?? 'semana';
  prepararAporte();
  if (ritmo) aporte.value=String(enDolares ? ritmo.aporteUSD : ritmo.aporteSats);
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
  aporte.value = extra.value = '';
  atajos(0);
  for (const id of ['ru-supuesto','ru-llegada', 'ru-razon', 'ru-precio', 'ru-saldo', 'ru-pct', 'ru-cantidad', 'ru-btc', 'ru-usd']) $(id).textContent = '';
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
$('ru-probar').addEventListener('click', () => {
  modo(true);
  // Acercar el resultado sin perder el selector de modo ni desplazar la página.
  const vista=contenido.getBoundingClientRect();
  const inicio=$('ru-modos').getBoundingClientRect().top-vista.top-8;
  const fin=$('ru-supuesto').getBoundingClientRect().bottom-vista.bottom+8;
  contenido.scrollTop+=Math.max(0,Math.min(inicio,fin));
});
const recalcular = () => ritmo(Math.max(0, Number(destino.value) - R.sats));
unidad.addEventListener('change', () => { prepararAporte(); recalcular(); });
cada.addEventListener('change', recalcular);
aporte.addEventListener('input', recalcular);
extra.addEventListener('input', recalcular);
$('ru-atajos').addEventListener('click',e=>{
  const boton=e.target.closest('button');
  if(!boton || boton.disabled) return;
  extra.value=boton.id==='ru-sin-extra' ? '' : boton.value;
  recalcular();
});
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
