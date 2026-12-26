import { dejarPintar } from './movimiento.js';
import { pintarToca } from './cadencia.js';
import { pintarTitulo } from './privacidad.js';
export { tituloConSaldo, fijarTituloConSaldo, pintarTitulo } from './privacidad.js';
import { pintarSaldo, pintarMinicab, pintarPrecio, pintarTextos } from './saldo.js';
export { pintarLinea, pintarMinicab, pintarPrecio, anchoCifra } from './saldo.js';
import { avanceEnTexto, escalaFiesta, MS_FIESTA, acentoDe, aniversario, cumpleHoy, efemeride, lluviaEstrellas, cruzo1Btc, entero, etapaCelebrada, nombreHito, rangoEtapa, numCorto, tramoEtapas, satsCorto, textoMeta } from './lib.js';
import { actualizarRuta } from './ruta.js';
import { fotoParada, lugarDeParada } from './arte-paradas.js';
import { alumbrarSendero, panoramaRuta } from './arte-ruta.js';
import { explicarRitmo, plazoCercano, TOPE_SATS } from './rumbo.js';
import { conFoto } from './orilla.js';
import { irALaOrilla } from './tresd.js';
import { avisar } from './avisar.js';
import { pintarFavicon } from './favicon.js';
import { pintarInsignia } from './insignia.js';
import { enMedir } from './medir.js';
import { peliculaAbierta } from './pelicula.js';
import { pintarTV } from './tv.js';
import { dual, pegado } from './cifras.js';
import { abrirMontana, dibujarMontana, subir } from './montana.js';
import { trajeActual, vestirViajero } from './equipo.js';
import { bajoSaldo, diaVista, medidasValle, MS_ENTRADA, opcionesValle, recibirValle } from './valle-inicial.js';
import { paradaTramo, pintarRefugio } from './arte-refugio.js';
import { enFiesta, terminarFiesta } from './fiesta.js';
import { ofrecerAvisos, pintarSaludo } from './cuenta.js';
import { $, R, S, esAdmin, actualizarResumen, reducido, vozLibro, rutaCercana } from './estado.js';
import { actualizarIndice } from './indice.js';
import { pintarLista, pintarRecibo, pintarUltimaPiedrita } from './lista.js';
import { actualizarGraficos } from './mercado.js';
import { pintarNovedades } from './novedades.js';
import { pintarMedallaNueva, refrescarHistoria } from './historia.js';
import { pintarDiario } from './diario.js';
import { pintarCapsulas } from './capsulas.js';
import { historiaVisible, invitarAnotar, irAPestana } from './pestanas.js';
import { pintarBalance } from './balance-mes.js';
import { pintarCaida, pintarComienzo, pintarEquilibrio, pintarReportes, pintarUbicacion } from './reportes.js';

// ---------------------------------------------------------------- pintar
let abriendo = false, revisionEntrada = 0;
export async function pintarEntrada() {
  abriendo = true;
  try {
    pintar();
    await dejarPintar();
    if (!abriendo) return;
    await pintarMontana(true);
    await dejarPintar();
    if (!abriendo) return;
    let revision=revisionEntrada;
    const serieAlEmpezar = S.historico;
    pintarResumen();
    // Entre dos turnos pueden llegar la cuenta, su plan o una cotización.
    // En ese caso hay que renovar también lo que ya llegó a pantalla.
    // Una edición manda sobre esta apertura y ya ha pintado todo el libro.
    for(let i=0;i<resto.length;){
      if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
      else await new Promise(fin=>setTimeout(fin,0));
      if(!abriendo)return;
      if(revision!==revisionEntrada){
        revision=revisionEntrada;
        pintarResumen();
        i=0;
      }else resto[i++]();
    }
    return serieAlEmpezar;
  } finally {
    abriendo = false;
  }
}

export function pintar({ montana = false, desde = null, festejo = null } = {}) {
  // La cuenta y el precio pueden llegar antes que los movimientos. En ese
  // intervalo solo cambia la cabecera. Las tarjetas siguen en carga y se
  // construyen una sola vez con el saldo real, también si el libro está vacío.
  if (!S.cargado) {
    pintarVoz();
    pintarPrecio();
    return;
  }
  actualizarResumen(S.compras, S.precio);
  pintarVoz();
  revisarValle();
  pintarPrecio();
  invitarAnotar(!S.errorCarga && !R.n && esAdmin());
  pintarSaldo(desde);
  if (montana) {
    // Una compra o una corrección tiene prioridad sobre la animación de entrada.
    abriendo = false;
    pintarMontana(false, desde, festejo);
  }
  if (!acentoRetenido) pintarAcento();
  if(abriendo)revisionEntrada++;
  else {
    pintarResumen();
    for (const paso of resto) paso();
  }
}

function pintarResumen() {
  $('sk-cards').hidden = true;
  pintarFavicon(R?.sats ?? 0);
  pintarToca();
  pintarCaida();
  pintarTramo();
}

// El orden es idéntico tras editar. Solo la primera apertura cede
// turnos de ejecución entre las partes que pueden leerse por separado.
// El informe anual y las medallas tienen cada uno sus dibujos. En la
// primera entrada dejamos atender gestos entre ellos. Las actualizaciones
// posteriores recorren los mismos pasos sin ceder el turno.
const resto = [pintarMovimientos, pintarUbicacion, pintarReportes, pintarTarjetas, pintarRecuerdos, pintarCierre];
function pintarMovimientos() {
  actualizarGraficos();
  pintarEquilibrio();
  pintarLista();
  pintarRecibo();
  pintarUltimaPiedrita();
}
function pintarTarjetas() {
  pintarComienzo();
  pintarBalance();
}
function pintarRecuerdos() {
  pintarMedallaNueva();
  pintarDiario();
  pintarCapsulas();
  if (historiaVisible()) refrescarHistoria();
  pintarNovedades();
}
function pintarCierre() {
  pintarSaludo(undefined, { forzar: false }); // (campamento 23) un día como hoy, el saludo lo recuerda: solo mide si cambió
  pintarDelDia();
  ofrecerAvisos();
  pintarMinicab();
  pintarTitulo();
  pintarInsignia();
  actualizarIndice();
  pintarTV();
}

/**
 * Lo del día, una sola vez por día y por dispositivo (ideas 6, 42 y 43): el aniversario de tu primera compra, o una efeméride
 * bitcoiner, o una lluvia de estrellas real. Es un aviso temporal; nunca recomienda nada. Para probar otro día:
 * `localStorage` `libro.dia` = AAAA-MM-DD (como `libro.hora` con el cielo).
 */
let delDiaHecho = false;
const almanaqueActivo = () => { try { return localStorage.getItem('libro.almanaque') === '1'; } catch { return false; } };
export { diaVista };
/** (Campamento 28) Si hoy cumple años alguien de la familia: el grande de los dibujos de la interfaz estrena su gorrito (no dice de quién). */
export const cumpleDeHoy = () => cumpleHoy(S.cumples ?? [], diaVista()).length > 0;
function pintarDelDia() {
  if (delDiaHecho || !S.cargado || S.errorCarga || document.documentElement.hasAttribute('data-tv') || enMedir()) return;
  delDiaHecho = true;
  const hoy = diaVista();
  let txt = null, titular = null;
  const an = aniversario(S.compras, hoy);
  if (an) {
    const cuanto = an.anios === 1 ? '1 año' : `${an.anios} años`;
    titular = `${cuanto} de ruta`;
    txt = esAdmin() ? `Hoy hace ${cuanto} que empezaste a subir.` : `Hoy se cumple ${an.anios === 1 ? 'un año' : `${an.anios} años`} de la primera compra del libro.`;
  } else {
    const lluvia = lluviaEstrellas(hoy);
    const especial = efemeride(hoy);
    txt = especial?.texto ?? (lluvia ? `Noche de ${lluvia.nombre}` : null);
    titular = especial?.titular ?? lluvia?.nombre;
  }
  // El titular del valle comparte la prioridad del calendario. Una vez
  // leído el almanaque se omite este segundo aviso.
  if (!txt && !almanaqueActivo()) {
    const aviso = window.libroCielo?.avisoValle?.(hoy);
    txt = aviso?.texto;
    titular = aviso?.titular;
  }
  if (!txt) return;
  try { if (localStorage.getItem('libro.delDia') === hoy) return; localStorage.setItem('libro.delDia', hoy); } catch { /* sin almacenamiento: sale en cada visita */ }
  avisar(txt, null, true, { ms: 6000, efemeride: true, titular });
}


let anchoMontana = 0, altoMontana = 0;
let vozMontana = false; // con qué voz se dibujó la montaña («Tú» o «Vamos aquí»)
// (Campamento 22) Con qué familia se dibujó el valle (ventanas, piscuchas, iniciales): si la cuenta llega después que las compras, se rehace.
let familiaMontana = '';
const firmaFamilia = () => `${S.familia?.personas ?? 0}:${S.familia?.iniciales ?? ''}`;
let revisionValle = 0;
function revisarValle() {
  if (!S.cargado || !anchoMontana || familiaMontana === firmaFamilia()) return;
  // Si «Tú» está subiendo (o hay celebración), se espera a que acabe: rehacer la escena a medias cortaría la animación.
  clearTimeout(revisionValle);
  revisionValle = setTimeout(() => { if (familiaMontana !== firmaFamilia()) pintarMontana(false); }, Math.max(0, ocupadaHasta - performance.now()));
}
export function pintarVoz() {
  const libro = vozLibro();
  if (!pintarTextos(libro)) return;
  // Si la montaña ya estaba dibujada con la otra voz (la cuenta llegó después que las compras), se rehace el rótulo del punto.
  if (S.cargado && vozMontana !== libro && anchoMontana) { clearTimeout(redibujo); redibujo = setTimeout(() => pintarMontana(false), Math.max(0, ocupadaHasta - performance.now())); } // (59) tras la subida o la fiesta
}
pintarVoz(); // con la pista del dispositivo, antes de que llegue la cuenta

// Idea 32: desde 1 BTC el acento de la app es dorado (variables de color en el CSS, `html[data-acento="oro"]`). Con la celebración
// de 1 BTC en marcha se retiene el cambio hasta que acabe.
let acentoRetenido = false;
export function pintarAcento() {
  document.documentElement.dataset.acento = acentoDe(R.sats);
}
// Una etapa que sea potencia de 10 desde 1M (1M, 10M, 1 BTC…) es un hito grande.
export const esHito = (m) => m >= 1e6 && Math.abs(Math.log10(m) - Math.round(Math.log10(m))) < 1e-9;
// (39b · El tempo) La subida al anotar responde a tu dedo: sigue en 1.4 s (decidido con el dueño, no 2.4); lo que la acompaña se alargó.
export const MS_SUBIDA = 1400;

// La página de entrada y el mirador comparten la montaña sin abrir fichas.

export function pintarMontana(animar, desde, festejo = null) {
  // (Campamento 23) Con la película del ascenso abierta, la escena de la página está vacía (una sola escena en el documento: ver
  // pelicula.js) y no se dibuja; al cerrarla, la película la vuelve a dibujar a la medida de ahora.
  if (peliculaAbierta()) return;
  // Un giro también actualiza la voz y el espacio del saldo. Si el saldo
  // había pedido esperar a la subida, ese segundo dibujo ya sobra.
  clearTimeout(redibujo);
  redibujo = 0;
  if (enFiesta()) terminarFiesta(); // (59) redibujar lleva la fiesta en marcha a su estado final (no se corta a medias)
  const host = $('montana');
  const medidas = medidasValle(host);
  anchoMontana = medidas.ancho;
  altoMontana = medidas.alto;
  techoDibujado = medidas.techo;
  vozMontana = vozLibro();
  familiaMontana = firmaFamilia();
  const previo = recibirValle(medidas, animar);
  if (previo) {
    return previo.then(hasta => {
      if (!abriendo || hasta === null) return; // Otro dibujo tomó el relevo.
      if (hasta === false) return pintarMontana(true);
      ocuparEscena(hasta - performance.now());
      // El valle ya estaba dibujado y subiendo desde antes de tener el libro entero: también se avisa, o el 3D y la foto del reino se quedan esperando.
      document.dispatchEvent(new CustomEvent('libro:montana', { detail: 0 }));
    });
  }
  const inicio = animar ? 0 : desde ?? R.sats;
  const opciones = opcionesValle(medidas, inicio, Boolean(festejo), trajeActual);
  if (animar) {
    return abrirMontana(host, opciones).then(vigente => {
      if (vigente && abriendo) iniciarSubida(inicio, true, festejo);
    });
  }
  dibujarMontana(host, opciones);
  iniciarSubida(inicio, false, festejo);
}

function iniciarSubida(inicio, animar, festejo) {
  document.dispatchEvent(new CustomEvent('libro:montana', { detail: inicio })); // (438) el valle en 3D sigue al mismo saldo
  let f = null;
  if (festejo && R.sats > festejo.antes) {
    // La celebración va en proporción (campamento 21): una etapa intermedia sube como una compra (su marca se enciende al pasar y la
    // tarjeta es breve); una principal planta su bandera con cometa; un campamento desde 1M trae el amanecer; 1 BTC, lo épico.
    const m = etapaCelebrada(festejo.antes, R.sats);
    f = { delta: festejo.delta, etapa: m, nivel: cruzo1Btc(festejo.antes, R.sats) ? 'epico' : !m || rangoEtapa(m) === 'intermedia' ? 'compra' : esHito(m) ? 'hito' : 'etapa' };
    // El acento dorado llega cuando acaba la celebración de 1 BTC, no antes.
    if (f.nivel === 'epico') { acentoRetenido = true; setTimeout(() => { acentoRetenido = false; pintarAcento(); }, reducido() ? 0 : MS_SUBIDA + 3000); }
  }
  const ms = animar ? MS_ENTRADA : f ? MS_SUBIDA : 1600;
  // La subida y su celebración no se cortan (39b: la de 1 BTC dura unos 9 s después de llegar).
  // (59) Y la fiesta del hito, si la hay (hasta 24 s después de llegar).
  const fiestaMs = festejo?.fiesta && f?.etapa === festejo.fiesta.meta ? MS_FIESTA[escalaFiesta(f.etapa)] : 0;
  // Con movimiento reducido subir() coloca el saldo de inmediato. Si el
  // precio llega después, la cumbre ya puede ceder sitio al nuevo renglón.
  ocupadaHasta = performance.now() + (inicio !== R.sats && !reducido() ? ms : 0) + Math.max(f?.nivel === 'epico' ? 11_000 : f ? 7000 : 0, fiestaMs);
  if (inicio !== R.sats) subir(inicio, R.sats, ms, f, animar);
}
// (Campamento 20) Cuando llegan el precio o la fuente el saldo puede crecer
// o encoger 4 px. El sendero debe acabar en el mismo sitio aunque lleguen
// en otro orden. Se tolera el redondeo y se respeta la subida en curso.
let techoDibujado = 0, ocupadaHasta = 0, redibujo = 0;
/** (59) La fiesta del hito ocupa la escena `ms` más: los redibujos que esperan (el saldo que crece, la familia, la voz) esperan también. */
export function ocuparEscena(ms) { ocupadaHasta = Math.max(ocupadaHasta, performance.now() + ms); }
/** Vuelve a dibujar en cuanto la escena se desocupe. Al llegar la hora se mira otra vez: la fiesta de una meta puede haber empezado después de pedirlo, y se cortaba. (687) */
function redibujar() {
  clearTimeout(redibujo);
  redibujo = setTimeout(() => { if (ocupadaHasta > performance.now() + 1) redibujar(); else pintarMontana(false); }, Math.max(0, ocupadaHasta - performance.now()));
}
new ResizeObserver(() => {
  if (!S.cargado || !anchoMontana) return;
  const techo = bajoSaldo() - $('montana').getBoundingClientRect().top;
  if (Math.abs(techo - techoDibujado) <= 2) return;
  redibujar();
}).observe(document.querySelector('.saldo'), { box: 'border-box' });
new ResizeObserver(() => {
  // Se redibuja si cambia el ancho **o el alto** (una barra del navegador que aparece, las herramientas de desarrollo, un cambio de
  // ventana): el SVG se dibuja a la medida de la caja y, si solo cambiara el alto, se vería cortado y con una franja de cielo.
  const m = $('montana');
  if (S.cargado && (!abriendo || anchoMontana) && (m.clientWidth !== anchoMontana || Math.abs(m.clientHeight - altoMontana) > 2)) pintarMontana(false);
}).observe($('montana'));

/** Avance de 0 a 1 entre la etapa anterior y la siguiente. */
export const progresoEtapa = () => (R.sats - R.etapaPrev) / (R.etapa - R.etapaPrev);

// La miniatura suele quedar fuera del primer pliegue. Reutiliza los
// cambios de luz del cielo del libro sin instalar otro reloj.
const valle = document.querySelector('.tr-valle');
const refugio = $('t-refugio');
let tramoVisible;
function actualizarParada() {
  if (!tramoVisible || !valle.hasAttribute('data-visible')) return;
  const { desde, hechas } = tramoVisible;
  const raiz = document.documentElement;
  const escena = paradaTramo(desde, hechas, raiz.dataset.cielo, raiz.dataset.faseLluvia === 'lluvia', raiz.dataset.fiesta, diaVista());
  if (refugio.dataset.actividad === escena.actividad && refugio.dataset.casa === escena.refugio) return;
  refugio.dataset.actividad = escena.actividad;
  refugio.dataset.casa = escena.refugio;
  refugio.innerHTML = pintarRefugio(escena);
}
const tiempoValle = new MutationObserver(actualizarParada);
window.addEventListener('libro:dia', actualizarParada);
new IntersectionObserver((avisos) => {
  const entrada = avisos.at(-1);
  valle.toggleAttribute('data-visible', entrada.isIntersecting);
  if (entrada.isIntersecting) {
    tiempoValle.observe(document.documentElement, { attributeFilter: ['data-cielo', 'data-fase-lluvia', 'data-fiesta'] });
    actualizarParada();
  } else tiempoValle.disconnect();
}).observe(valle);

// 261 · El sendero cercano y la escalera permanente comparten el valle.
// Cambiar la vista no modifica el libro ni la meta de otra cuenta.
let etapasGrandes=false;
let vistaDePueblos='';
// El saldo puede pedir la meta antes de que se descargue el resto del
// libro. La pestaña se elige aquí, cuando ya se conocen las paradas.
$('tramo').addEventListener('libro:abrir-meta', () => {
  const activa = $('principal').dataset.pestana;
  if (activa && activa !== 'resumen') irAPestana('resumen', { desplazar:false });
  if (etapasGrandes) { etapasGrandes = false; pintarTramo(); }
  $('t-progreso').open = true;
  const ritmo = $('t-ritmo'), tramo = $('tramo');
  ritmo.focus({preventScroll:true});
  // Con letra grande o en horizontal el centro de la tarjeta puede
  // dejar el control enfocado detrás de la cabecera.
  const destino = tramo.offsetHeight > innerHeight ? ritmo : tramo;
  destino.scrollIntoView({block:'center',behavior:'instant'});
});
$('t-intercambiar').addEventListener('click',()=>{
  etapasGrandes=!etapasGrandes;
  pintarTramo();
});
$('t-paradas').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (!b || b.closest('[hidden]')) return;
  irALaOrilla(b,{ m:Number(b.value) }).catch(()=>avisar('No se pudo ir a la orilla. Revisa tu conexión.'));
});

// (502) Las que siguen, detrás de la que está en la foto. (522) Cada una lleva a su lugar en la orilla.
function prepararPueblos(lista,lectura) {
  const zona=$('t-paradas');
  zona.hidden=!lista.length;
  const clave=lista.map(p=>p.m+'/'+p.orden).join();
  if (vistaDePueblos!==clave) {
    vistaDePueblos=clave;
    const foco=zona.contains(document.activeElement) && document.activeElement.value;
    const rotulo=document.createElement('span');
    rotulo.textContent='Después';
    // Los botones se reaprovechan: si la lista cambia con la orilla abierta, al salir el foco todavía tiene a dónde volver.
    const estaban=[...zona.querySelectorAll('button')];
    zona.replaceChildren(...lista.map((p,i)=>{
      const b=estaban[i]??document.createElement('button');
      b.type='button';
      b.setAttribute('aria-haspopup','dialog');
      b.value=String(p.m);
      b.innerHTML=fotoParada(p)+'<b></b>';
      b.lastChild.textContent=textoMeta(p.m,false);
      b.title=lugarDeParada(p).nombre;
      return b;
    }));
    zona.prepend(rotulo);
    zona.toggleAttribute('data-largas',lista.some(p=>textoMeta(p.m,false).length>9));
    if (foco) ([...zona.querySelectorAll('button')].find(b=>b.value===foco)??zona.querySelector('button')??$('t-ruta')).focus({preventScroll:true});
  }
  const botones=zona.querySelectorAll('button');
  for (const [i,p] of lista.entries()) {
    const b=botones[i];
    const plazo=plazoCercano(p.m-R.sats,lectura.ritmo).replace('≈','Aproximadamente');
    const distancia=p.m-R.sats;
    const resto=distancia===1?'Falta 1 sat':`Faltan ${entero(distancia)} sats`;
    b.setAttribute('aria-label',`${b.textContent}. ${b.title}. ${entero(p.m)} sats. ${resto}. ${plazo}`.trim());
  }
}

// (502) La montaña de la parada: la foto del valle con el sendero encendido hasta donde va el tramo. Su hora la pone el cielo, en
// el CSS (`foto-ruta-cielo`): al anochecer no se redibuja nada.
const panorama=$('t-montana');
let panoramaDe='';
new IntersectionObserver((avisos) => panorama.toggleAttribute('data-visible',avisos.at(-1).isIntersecting)).observe(panorama);
function pintarPanorama(parada,p) {
  panorama.hidden=!parada;
  if (!parada) return;
  const clave=`${parada.m}/${parada.orden}`;
  if (panoramaDe!==clave) {
    panoramaDe=clave;
    const lienzo=document.createElement('div');
    lienzo.className='ruta-lienzo';
    lienzo.innerHTML=panoramaRuta('cielo','',parada);
    panorama.replaceChildren(lienzo);
  }
  alumbrarSendero(panorama,p);
}

function pintarTramo() {
  actualizarRuta();
  $('tramo').hidden = !S.cargado || (S.errorCarga && !R.n);
  const lectura=rutaCercana();
  const paradas=lectura.paradas;
  if (!paradas.length) etapasGrandes=false;
  const parada=etapasGrandes ? null : paradas[0];
  const cerca=!!parada;
  const desde=parada?.desde ?? R.etapaPrev;
  const hasta=parada?.m ?? R.etapa;
  const restante=hasta-R.sats;
  $('t-tramo').textContent=cerca?'Próxima parada':'Próxima etapa';
  $('tramo').toggleAttribute('data-paradas',cerca);
  $('t-intercambiar').hidden=!paradas.length;
  $('t-intercambiar').textContent=cerca?'Ver etapa':'Ver parada';
  const meta=textoMeta(hasta);
  $('t-meta').textContent = meta;
  $('t-meta').style.setProperty('--n', String(meta.length));
  $('t-meta').toggleAttribute('data-largo',meta.length>11);
  const falta = $('t-falta');
  falta.textContent = restante===1?'falta ':'faltan ';
  // Si la meta está en BTC, el número que falta puede ser menor que un
  // bitcoin. Conservar la unidad al cambiar de escala, también a 320 px.
  const unidad=hasta>=1e8?(restante===1?' sat':' sats'):'';
  dual(falta, entero(restante)+unidad, restante>=1e8 ? satsCorto(restante) : numCorto(restante)+unidad);
  const p = Math.max(0,Math.min(1,(R.sats-desde)/(hasta-desde)));
  requestAnimationFrame(() => { $('t-barra').style.transform = `scaleX(${p.toFixed(4)})`; });
  pintarPanorama(cerca ? parada : null, p);
  const etapa=avanceEnTexto(R.sats,hasta,desde);
  $('t-pct').textContent=etapa;
  $('t-anillo').title=`Avance desde ${entero(desde)} sats hasta ${meta}`;
  $('t-anillo').setAttribute('aria-label', `${vozLibro()?'El libro va':'Vas'} en ${etapa.replace('<','menos del ')} de la etapa de ${entero(desde)} sats a ${meta}`);
  const tr=cerca ? {pasos:paradas.map(p=>p.m),hechas:0} : tramoEtapas(R.sats);
  const mapa=!!R.n && (cerca || tr.pasos.length>=2);
  $('t-pasos').hidden=!mapa&&!paradas.length;
  valle.hidden=$('t-esc').hidden=!mapa || cerca;
  const esc=$('t-esc');
  tramoVisible=mapa && !cerca ? tr : null;
  prepararPueblos(cerca?paradas.slice(1):[],lectura);
  vestirViajero(lectura);
  if (mapa && !cerca) {
    if(esc.children.length!==tr.pasos.length) esc.replaceChildren(...tr.pasos.map(()=>document.createElement('i')));
    $('t-pasos').style.setProperty('--n',String(tr.pasos.length));
    const viajero=$('t-viajero');
    // El hueco entre segmentos solo cuenta al terminar una etapa.
    const posicion=(tr.hechas+p)/tr.pasos.length;
    viajero.style.setProperty('--pos',String(posicion));
    valle.toggleAttribute('data-izquierda',posicion>.5);
    actualizarParada();
    viajero.style.setProperty('--fraccion',String(p));
    [...esc.children].forEach((el,i)=>{
      el.className=i<tr.hechas?'hecha':i===tr.hechas?'sig':'';
      el.style.setProperty('--p',i===tr.hechas?p.toFixed(3):'0');
    });
  }
  const actual=cerca ? lugarDeParada(parada).nombre :
    mapa ? `Etapa ${tr.hechas+1} de ${tr.pasos.length} · ${nombreHito(tr.desde)} a ${textoMeta(tr.hasta)}` : 'Primera etapa';
  pegado($('t-pasos-t'),actual);
  const plazoActual=plazoCercano(restante,lectura.ritmo);
  $('t-ritmo').textContent=plazoActual ? `A este ritmo · ${plazoActual}` : 'Ver avance en la montaña';
  $('t-parcial').hidden=!desde;
  $('t-desde').textContent=`Desde ${entero(desde)} sats`;
  $('t-pct-etapa').textContent=etapa;
  $('t-parcial').querySelector('progress').value=p;
  $('t-hasta').textContent=`Total hacia ${entero(hasta)} sats`;
  $('t-pct-total').textContent=avanceEnTexto(R.sats,hasta);
  $('t-total').querySelector('progress').value=R.sats/hasta;
  $('t-altura').textContent=cerca && !parada.permanente ?
    `Siguiente etapa de la montaña · ${textoMeta(R.etapa)}` : R.sats<10000 ?
    'El sendero empieza en 10,000 sats. La barra cuenta desde el primer sat.' :
    `Cumbre de ${textoMeta(R.meta)}. Al alcanzarla, la montaña se amplía hasta la siguiente bandera.`;
  // (522) El ritmo y cómo se calcula, junto a la parada que se mide con él.
  const {titulo,detalle,base}=explicarRitmo(lectura);
  $('t-media').textContent=titulo ? `${titulo}. ${detalle}` : detalle;
  $('t-calculo').textContent=base;
  // La puerta de «Simular aportes», en Gráficos, enseña el lugar que sigue.
  $('pu-aportes').hidden=$('aportes').hidden=$('tramo').hidden || R.sats>=TOPE_SATS;
  const sigue=paradas[0] && lugarDeParada(paradas[0]).id;
  $('pu-aportes-f').className=`pu-foto foto foto-lugar-${conFoto(sigue) ? sigue : 'prado'}`;
  document.dispatchEvent(new Event('libro:tramo'));
}
export const plazo = (m) => (m < 1 ? 'menos de un mes' : `${Math.round(m)} ${Math.round(m) === 1 ? 'mes' : 'meses'}`);
