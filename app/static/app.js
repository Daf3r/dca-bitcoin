// Entrada de la app: carga los módulos (cada uno engancha sus propios eventos) y arranca. Ver CLAUDE.md, «Módulos».
import { $, S, esAdmin, api } from './estado.js';
import { actualizarSuave, cargarCompras, cargarHistorico, consultarPrecio } from './datos.js';
import { hoyISO } from './lib.js';
import { ilustrarAvisos } from './avisar.js';
import { osito } from './arte-osos-poses.js';
import './cuaderno.js';
import { prepararVisitas } from './puertas.js';
import './privacidad.js';
import { actualizarPlan } from './plan.js';
import { pintarMontana, pintarPrecio } from './pintar.js';
import { visitarCosto } from './mercado.js';
import { pintarSenales } from './senal-precio.js';
import { pintarLista, verComprasEntre } from './lista.js';
import { abrirHoja, hoja } from './hoja.js';
import './reportes.js';
import './celebracion.js';
import './novedades.js';
import './csv.js';
import { cargarYo } from './cuenta.js';
import { instalarParallax } from './parallax.js';
import './refrescar.js';
import './copiar.js';
import './minicab.js';
import './atajos.js';
import './paleta.js';
import './indice.js';
import { irAPestana } from './pestanas.js';
import './mensajes.js';
import './firmas.js';
import './bautizo.js';
import './cumple.js';
import './anotar.js';
import { midiendo } from './medir.js';
import { reproduciendo } from './pelicula.js';
import { cargarRed } from './red.js';
import { enTV } from './tv.js';

ilustrarAvisos(osito);
instalarParallax();
pintarLista(); // Una sola vez en carga, para que el farolero acompañe incluso si la cuenta tarda.
$('principal').inert = false; // Los controles del libro ya tienen sus manejadores.
// 221 · Visitas desde el saldo. El regreso guarda la posición y el botón
// concreto, no los importes. Una semana o un mes pueden anidar otra visita.
let visitaSaldo;
function dejarSaldo() {
  const v = visitaSaldo;
  visitaSaldo = null;
  v?.volver.remove();
  v?.restaurar?.();
}
function regresarAlSaldo() {
  const v = visitaSaldo;
  if (!v || S.usuario !== v.usuario || S.rol !== v.rol) { dejarSaldo(); return; }
  // Al volver a Resumen, salir antes de restaurar Precio para no dibujarlo a escondidas.
  if (v.origen && v.origen !== v.pestana) irAPestana(v.origen, {desplazar:false});
  if (visitaSaldo === v) dejarSaldo();
  const destino = v.boton.offsetWidth ? v.boton : $('s-saldo-v');
  destino.focus({preventScroll:true});
  const y = destino === v.boton ? v.y : 0;
  window.scrollTo({top:y, behavior:'instant'});
  // Una pestaña o filtro saliente aún puede mover el documento un cuadro.
  // Si el usuario ya cambió de control, no le quitamos el desplazamiento.
  requestAnimationFrame(() => {
    if (!visitaSaldo && document.activeElement === destino && Math.abs(scrollY - y) > 1 &&
        S.usuario === v.usuario && S.rol === v.rol) window.scrollTo({top:y, behavior:'instant'});
  });
}
document.addEventListener('libro:pestana', ({detail}) => {
  if (!visitaSaldo || detail.pestana === visitaSaldo.pestana) return;
  if (detail.pestana === 'movimientos' && !$('periodo-volver').hidden) return;
  if (visitaSaldo.boton.dataset.salto === 'racha' && !$('dh-volver-constancia').hidden &&
    (detail.pestana === 'historia' || (detail.pestana === 'movimientos' && !$('db-volver').hidden))) return;
  dejarSaldo();
});
document.addEventListener('libro:otro-periodo', () => {
  if (visitaSaldo?.pestana === 'movimientos') dejarSaldo();
});
$('esc-datos').addEventListener('click', e => {
  const boton = e.target.closest('button[data-salto]');
  if (!boton) return;
  const atajo = boton.dataset.salto;
  const [pestana, destino] = {
    costo:['graficos','c-lienzo'], racha:['resumen','t-constancia'], compras:['movimientos','t-compras'],
  }[atajo];
  const origen = $('principal').dataset.pestana, y = scrollY;
  dejarSaldo();
  document.dispatchEvent(new Event('libro:otro-periodo'));
  const volver = document.createElement('button');
  volver.type = 'button';
  volver.id = 'salto-volver';
  volver.className = 'secundario';
  volver.dataset.p = pestana;
  volver.innerHTML = '<svg viewBox="0 0 30 24" width="30" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 20 7-9 3 4 7-11 9 16Z"/><path d="m16 10 3 2 3-2M9 7V2M6 5l3-3 3 3"/></svg>Volver al saldo';
  volver.addEventListener('click', regresarAlSaldo);
  const restaurar = atajo === 'costo' ? visitarCosto()
    : atajo === 'compras' ? verComprasEntre('', '') : null;
  visitaSaldo = {origen, pestana, boton, y, volver, restaurar, usuario:S.usuario, rol:S.rol};
  if (atajo === 'costo') $('vistas').before(volver);
  else if (atajo === 'racha') $('t-constancia').before(volver);
  else $('compras').prepend(volver);
  irAPestana(pestana, {desplazar:false});
  const foco = $(destino);
  foco.focus({preventScroll:true});
  // La cabecera compacta aparece después de bajar. La última actualización
  // de un desplazamiento anterior puede llegar incluso tras scrollTo instant.
  // Comprobar una vez antes de pintar, solo si seguimos en este atajo.
  const colocar = (inicial) => {
    const margen = $('minicab').offsetHeight + $('barra').offsetHeight + 18;
    const r = volver.getBoundingClientRect();
    if (inicial || r.top < margen - 1 || r.bottom > innerHeight) {
      window.scrollTo({top:scrollY + r.top - margen, behavior:'instant'});
    }
  };
  colocar(true);
  requestAnimationFrame(() => {
    if (visitaSaldo?.volver === volver && document.activeElement === foco) colocar(false);
  });
});
$('esc-datos').inert = false;
requestAnimationFrame(() => setTimeout(prepararVisitas, 0));
cargarYo();
consultarPrecio();
// (Campamento 60) El nodo, cuando la escena ya está quieta: tras el primer pintado, la subida de «Tú» (2.6 s desde que se abre) y un
// momento libre del hilo principal (va al final de «Gráficos» y en la escena: nunca retrasa ni compite con el saldo).
const t0 = performance.now();
const cuandoQuieta = (fn) => setTimeout(() => (window.requestIdleCallback ?? ((f) => setTimeout(f, 0)))(fn, { timeout: 2000 }), Math.max(0, 2800 - (performance.now() - t0)));
// (Campamento 69 · 37) Los atajos del icono (`shortcuts` del manifiesto: mantener pulsado el icono de la app instalada) abren con
// `?ir=`: «anotar» abre la hoja (solo a quien anota: a quien solo mira, la app de siempre), «historia» su pestaña y «red» baja hasta
// «Pulso de la red» (sin nodo, se queda en «Gráficos»). La dirección se limpia enseguida: recargar no repite el atajo.
const atajo = new URLSearchParams(location.search).get('ir');
if (atajo) {
  try { history.replaceState(null, '', location.pathname); } catch { /* sin historial: da igual */ }
  if (atajo === 'historia') irAPestana('historia', { desplazar: false });
  if (atajo === 'red') {
    irAPestana('graficos', { desplazar: false });
    let n = 0;
    const baja = setInterval(() => {
      if (!$('red').hidden) { clearInterval(baja); $('red').scrollIntoView({ block: 'start' }); } else if (++n > 40) clearInterval(baja);
    }, 250);
  }
}
cargarCompras().finally(() => {
  if (atajo === 'anotar') { // cuando ya se sabe quién eres y están las compras (lo que llegue antes espera a lo otro)
    let n = 0;
    const abre = setInterval(() => {
      if (S.cargado && S.rol) { clearInterval(abre); if (esAdmin() && hoja.hidden && !document.querySelector('dialog[open]')) abrirHoja(); } else if (++n > 30) clearInterval(abre);
    }, 200);
  }
  // En la tele el camino de bloques forma parte de la primera escena. El
  // libro ya se ha pintado y cargarRed sigue respetando la noche de la sala.
  if (enTV()) cargarRed();
  else cuandoQuieta(() => cargarRed());
});
// (Durante la prueba de «Medir este aparato», unos segundos, no se refresca nada: un repintado a mitad sería ruido en la medida. Tampoco
// mientras corre la película del ascenso, 15 s como mucho: un repintado de toda la página a mitad se notaría.)
const aLaVista = () => document.visibilityState === 'visible' && !document.getElementById('pr-paisaje') && !midiendo() && !reproduciendo();
setInterval(() => aLaVista() && retomarPrecio(), 30_000);
// Compras nuevas de otros dispositivos o personas: cada minuto, solo con la app a la vista y sin hoja ni diálogo abiertos.
setInterval(() => aLaVista() && hoja.hidden && !document.querySelector('dialog[open]') && actualizarSuave(), 60_000);
// El «hace X s» del precio avanza solo, sin volver a consultar.
setInterval(() => {
  if (!aLaVista() || !S.precio) return;
  pintarPrecio();
  pintarSenales();
}, 5_000);
function cambioDeRed() {
  S.reconectandoPrecio = true;
  if (!aLaVista()) return;
  pintarPrecio();
  pintarSenales();
  if (navigator.onLine) retomarPrecio();
}
window.addEventListener('offline', cambioDeRed);
window.addEventListener('online', cambioDeRed);
// (Campamento 30) Al cambiar de día con la app abierta, la escena se vuelve a dibujar con lo de la temporada nueva (cielo.js avisa).
window.addEventListener('libro:clima', () => {
  if (S.cargado && !reproduciendo()) pintarMontana(false);
});
window.addEventListener('libro:dia', () => {
  if (S.cargado && !reproduciendo()) pintarMontana(false);
  // (Campamento E) Con la página abierta de un día para otro (la tele), el cierre de ayer llega con el histórico de hoy: el ánimo del valle.
  if (S.cargado && S.animoDia && S.animoDia !== hoyISO()) cargarHistorico();
});
// 136 · Al desbloquear pueden llegar juntos pageshow y visibilitychange.
// Se comprueba la cuenta antes de pintar, sin reabrir la app ni sus relojes.
let regreso = null, precioAlVolver = null, leyendoLibro = false, otroRegreso = false;
function retomarPrecio() {
  if (!precioAlVolver) precioAlVolver = consultarPrecio().finally(() => { precioAlVolver = null; });
}
function alVolver() {
  if (!aLaVista()) return;
  if (regreso) {
    // Las señales simultáneas comparten /yo. Si las lecturas ya salieron,
    // conservar una vuelta posterior sin solapar dos copias del libro.
    if (leyendoLibro) otroRegreso = true;
    return;
  }
  regreso = refrescarAlVolver().finally(() => {
    regreso = null;
    leyendoLibro = false;
    if (otroRegreso) { otroRegreso = false; alVolver(); }
  });
}
async function refrescarAlVolver() {
  if (S.usuario) {
    let yo;
    const revision=S.plan?.revision;
    try { yo = await api('/api/yo'); } catch { return; }
    if (!aLaVista()) return;
    if (yo.usuario !== S.usuario || yo.rol !== S.rol || Boolean(yo.mantenimiento) !== (document.body.dataset.mant === '1')) {
      location.reload();
      return;
    }
    if(revision===S.plan?.revision&&revision!==yo.plan?.revision)actualizarPlan(yo.plan??null);
  }
  // Una cotización en reintento no debe retener la siguiente validación
  // del libro. La misma respuesta sirve a los regresos que coincidan.
  retomarPrecio();
  if (hoja.hidden && S.cargado) {
    leyendoLibro = true;
    await (S.errorCarga ? cargarCompras() : actualizarSuave({ regreso:true }));
  }
}
document.addEventListener('visibilitychange', alVolver);
window.addEventListener('pageshow', e => { if (e.persisted) alVolver(); });

// (438) El valle en tres dimensiones: por ahora solo si se pide (`?valle=3d`, o `libro.valle` en este aparato). Va después de la portada.
function quiere3d() {
  const pedido = new URLSearchParams(location.search).get('valle');
  try { return (pedido ?? localStorage.getItem('libro.valle')) === '3d'; } catch { return pedido === '3d'; }
}
if (quiere3d()) {
  const url = new URL('./paisaje-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href);
}
