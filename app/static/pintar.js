import { pintarToca } from './cadencia.js';
import { pintarTitulo } from './privacidad.js';
export { tituloConSaldo, fijarTituloConSaldo, pintarTitulo } from './privacidad.js';
import { pintarSaldo, pintarMinicab, pintarPrecio, pintarTextos } from './saldo.js';
export { pintarLinea, pintarMinicab, pintarPrecio, anchoCifra } from './saldo.js';
import { avanceEnTexto, bosqueFamiliar, escalaFiesta, MS_FIESTA, acentoDe, aniosDelLibro, aniversario, cumpleHoy, eco, efemeride, lluviaEstrellas, cruzo1Btc, entero, etapaCelebrada, hayAurora, hoyISO, llevaTu, mesesDelLibro, nombreHito, primeraCompra, rangoEtapa, resumen, numCorto, tramoEtapas, satsCorto, textoMeta } from './lib.js';
import { pintarAnillo } from './anillo.js';
import { actualizarRuta, abrirRuta } from './ruta.js';
import { lugarDeParada, ponerPoste, postalParada } from './arte-paradas.js';
import { plazoCercano } from './rumbo.js';
import { avisar } from './avisar.js';
import { pintarFavicon } from './favicon.js';
import { pintarInsignia } from './insignia.js';
import { enMedir } from './medir.js';
import { peliculaAbierta } from './pelicula.js';
import { pintarTV } from './tv.js';
import { dual, pegado } from './cifras.js';
import { abrirMontana, dibujarMontana, subir } from './montana.js';
import { trajeActual, vestirViajero } from './equipo.js';
import { guiaDeAltura as dibujarGuia } from './arte-osos-poses.js';
import { paradaTramo, pintarRefugio } from './arte-refugio.js';
import { enFiesta, terminarFiesta } from './fiesta.js';
import { chocolateHoy, farolEncendido } from './celebracion.js';
import { ofrecerAvisos, pintarSaludo } from './cuenta.js';
import { $, R, S, esAdmin, fijarR, reducido, vozLibro, rutaCercana } from './estado.js';
import { actualizarIndice } from './indice.js';
import { pintarLista, pintarRecibo, pintarUltimaPiedrita } from './lista.js';
import { actualizarGraficos } from './mercado.js';
import { pintarNovedades } from './novedades.js';
import { pintarMedallasResumen, refrescarHistoria } from './historia.js';
import { pintarDiario } from './diario.js';
import { pintarCapsulas } from './capsulas.js';
import { colocarMedallas, historiaVisible, invitarAnotar } from './pestanas.js';
import { pintarBalance } from './balance-mes.js';
import { pintarCaida, pintarComienzo, pintarEquilibrio, pintarReportes, pintarUbicacion } from './reportes.js';

// ---------------------------------------------------------------- pintar
// En la primera carga, dejar que el navegador presente el saldo antes
// de dibujar el paisaje y las tarjetas. El límite también cubre una
// pestaña que se oculta antes de llegar al próximo fotograma.
function dejarPintar() {
  return new Promise((fin) => {
    const cuadro = requestAnimationFrame(() => {
      clearTimeout(limite);
      setTimeout(fin, 0);
    });
    const limite = setTimeout(() => { cancelAnimationFrame(cuadro); fin(); }, 100);
  });
}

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
  fijarR(resumen(S.compras, S.precio));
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
  pintarMedallasResumen();
  colocarMedallas();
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
export const diaVista = () => { try { return localStorage.getItem('libro.dia') || hoyISO(); } catch { return hoyISO(); } };
/** (Campamento 28) Si hoy cumple años alguien de la familia: el grande de los dibujos de la interfaz estrena su gorrito (no dice de quién). */
export const cumpleDeHoy = () => cumpleHoy(S.cumples ?? [], diaVista()).length > 0;
function pintarDelDia() {
  if (delDiaHecho || !S.cargado || S.errorCarga || document.documentElement.hasAttribute('data-tv') || enMedir()) return;
  delDiaHecho = true;
  const hoy = diaVista();
  let txt = null;
  const an = aniversario(S.compras, hoy);
  if (an) {
    const cuanto = an.anios === 1 ? '1 año' : `${an.anios} años`;
    txt = esAdmin() ? `Hoy hace ${cuanto} que empezaste a subir.` : `Hoy se cumple ${an.anios === 1 ? 'un año' : `${an.anios} años`} de la primera compra del libro.`;
  } else {
    const lluvia = lluviaEstrellas(hoy);
    txt = efemeride(hoy)?.texto ?? (lluvia ? `Noche de ${lluvia.nombre}` : null);
  }
  // (Campamento 51, idea 228) Si lo del día no tiene nada que decir, puede contar el foco del valle, solo si es raro (cielo.js:
  // `fraseDelFoco`: una fiesta, el primer día de los zompopos o de los azacuanes, la luna llena). Los días de rutina, nada: lo común es
  // callado. Tampoco si se entró desde el almanaque de la guía (ya lo dice su aviso). Nunca en la entrada ni en un aviso push.
  if (!txt && !almanaqueActivo()) txt = window.libroCielo?.fraseDelFoco?.(hoy) ?? null;
  // (Campamento 69, idea 18) Y si el valle calla, el cielo: el día del solsticio o del equinoccio (calculado: cielo.js, `estacionDelDia`).
  if (!txt && !almanaqueActivo()) txt = window.libroCielo?.fraseDelCielo?.(hoy) ?? null;
  if (!txt) return;
  try { if (localStorage.getItem('libro.delDia') === hoy) return; localStorage.setItem('libro.delDia', hoy); } catch { /* sin almacenamiento: sale en cada visita */ }
  avisar(txt, null, true, { ms: 6000, efemeride: true });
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
  if (enFiesta()) terminarFiesta(); // (59) redibujar lleva la fiesta en marcha a su estado final (no se corta a medias)
  const host = $('montana');
  anchoMontana = host.clientWidth;
  altoMontana = host.clientHeight;
  const inicio = animar ? 0 : desde ?? R.sats;
  const techo = bajoSaldo() - host.getBoundingClientRect().top;
  techoDibujado = techo;
  const fechas = Object.fromEntries(R.camino.map((h) => [h.m, h.fecha]));
  // Cuánto se reserva al pie para el botón flotante: lo dice el CSS (`--pie` en `.escena`; menos cuando la escena deja la franja
  // de abajo a las pestañas y el botón ya no flota sobre ella). Una lectura de estilo por dibujo.
  const pie = Number.parseFloat(getComputedStyle(host).getPropertyValue('--pie')) || 104;
  vozMontana = vozLibro();
  familiaMontana = firmaFamilia();
  const ruta=rutaCercana();
  const cercana=ruta.paradas[0];
  const parada=cercana?{datos:cercana,dibujar:ponerPoste}:null;
  const opciones = { pie, parada, libro: vozMontana, sats: R.sats, meta: R.meta, etapa: R.etapa, inicio, techo, fechas, compras: R.nCompras, plantas: bosqueFamiliar(R.items, R.nCompras), ventas: R.nVentas, plantar: Boolean(festejo), tocable: true, dibujarGuia, mensajes: S.mensajes, puedeEscribir: esAdmin(), firmas: S.firmas, cumples: cumpleHoy(S.cumples, diaVista()), aurora: hayAurora(R.racha), eco: eco(S.compras, R.sats), aniv: Boolean(aniversario(S.compras, diaVista())), lluvia: lluviaEstrellas(diaVista())?.fuerza ?? 0, memoria: R.sats <= 0 ? Math.max(0, ...R.items.map((c) => c.satsAcum ?? 0)) : 0, personas: S.familia?.personas ?? 0, iniciales: S.familia?.iniciales ?? '', primera: primeraCompra(S.compras), meses: mesesDelLibro(S.compras, diaVista()), anios: aniosDelLibro(S.compras, diaVista()), farolHito: farolEncendido(), tazas: chocolateHoy(), lleva: { ...llevaTu(R, diaVista(), { libro: vozMontana }), traje:trajeActual(ruta) } };
  if (animar) {
    return abrirMontana(host, opciones).then(vigente => {
      if (vigente && abriendo) iniciarSubida(inicio, true, festejo);
    });
  }
  dibujarMontana(host, opciones);
  iniciarSubida(inicio, false, festejo);
}

function iniciarSubida(inicio, animar, festejo) {
  let f = null;
  if (festejo && R.sats > festejo.antes) {
    // La celebración va en proporción (campamento 21): una etapa intermedia sube como una compra (su marca se enciende al pasar y la
    // tarjeta es breve); una principal planta su bandera con cometa; un campamento desde 1M trae el amanecer; 1 BTC, lo épico.
    const m = etapaCelebrada(festejo.antes, R.sats);
    f = { delta: festejo.delta, etapa: m, nivel: cruzo1Btc(festejo.antes, R.sats) ? 'epico' : !m || rangoEtapa(m) === 'intermedia' ? 'compra' : esHito(m) ? 'hito' : 'etapa' };
    // El acento dorado llega cuando acaba la celebración de 1 BTC, no antes.
    if (f.nivel === 'epico') { acentoRetenido = true; setTimeout(() => { acentoRetenido = false; pintarAcento(); }, reducido() ? 0 : MS_SUBIDA + 3000); }
  }
  const ms = animar ? 2400 : f ? MS_SUBIDA : 1600;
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
/** Dónde acaba el bloque del saldo, sin la deriva de la tele (campamento D: se corre ±12 px y eso no debe redibujar la montaña). */
function bajoSaldo() {
  return document.querySelector('.saldo').getBoundingClientRect().bottom - (Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tv-dy')) || 0);
}
/** (59) La fiesta del hito ocupa la escena `ms` más: los redibujos que esperan (el saldo que crece, la familia, la voz) esperan también. */
export function ocuparEscena(ms) { ocupadaHasta = Math.max(ocupadaHasta, performance.now() + ms); }
new ResizeObserver(() => {
  if (!S.cargado || !anchoMontana) return;
  const techo = bajoSaldo() - $('montana').getBoundingClientRect().top;
  if (Math.abs(techo - techoDibujado) <= 2) return;
  clearTimeout(redibujo);
  redibujo = setTimeout(() => pintarMontana(false), Math.max(0, ocupadaHasta - performance.now()));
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
new IntersectionObserver(([entrada]) => {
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
$('t-intercambiar').addEventListener('click',()=>{
  etapasGrandes=!etapasGrandes;
  pintarTramo();
});
$('t-paradas').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (!b || b.closest('[hidden]')) return;
  abrirRuta(Number(b.value),b);
});

function prepararPueblos(lista,lectura) {
  const zona=$('t-paradas'), dibujo=$('t-pueblos');
  dibujo.hidden=zona.hidden=!lista.length;
  refugio.hidden=!!lista.length;
  const clave=lista.map(p=>p.m+'/'+p.orden).join();
  if (vistaDePueblos!==clave) {
    vistaDePueblos=clave;
    const foco=zona.contains(document.activeElement) && document.activeElement.value;
    dibujo.innerHTML=lista.map(p=>postalParada(p)).join('');
    zona.replaceChildren(...lista.map(p=>{
      const b=document.createElement('button');
      b.type='button';
      b.setAttribute('aria-haspopup','dialog');
      b.value=String(p.m);
      b.textContent=textoMeta(p.m,false);
      b.title=lugarDeParada(p).nombre;
      return b;
    }));
    if (foco) ([...zona.children].find(b=>b.value===foco)??zona.firstChild??$('t-ruta')).focus({preventScroll:true});
  }
  for (const [i,p] of lista.entries()) {
    const b=zona.children[i];
    const plazo=plazoCercano(p.m-R.sats,lectura.ritmo).replace('≈','Aproximadamente');
    const distancia=p.m-R.sats;
    const resto=distancia===1?'Falta 1 sat':`Faltan ${entero(distancia)} sats`;
    b.setAttribute('aria-label',`${b.textContent}. ${b.title}. ${entero(p.m)} sats. ${resto}. ${plazo}`.trim());
  }
}

function pintarTramo() {
  actualizarRuta();
  $('t-anuario').hidden = !R.nCompras;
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
  $('t-intercambiar').textContent=cerca?'Ver montaña':'Ver paradas';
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
  requestAnimationFrame(() => pintarAnillo($('t-anillo-svg'), [{ clase: 'an-naranja', desde: 0, hasta: p }]));
  const etapa=avanceEnTexto(R.sats,hasta,desde);
  $('t-pct').textContent=etapa;
  $('t-anillo').title=`Avance desde ${entero(desde)} sats hasta ${meta}`;
  $('t-anillo').setAttribute('aria-label', `${vozLibro()?'El libro va':'Vas'} en ${etapa.replace('<','menos del ')} de la etapa de ${entero(desde)} sats a ${meta}`);
  const tr=cerca ? {pasos:paradas.map(p=>p.m),hechas:0} : tramoEtapas(R.sats);
  const mapa=!!R.n && (cerca || tr.pasos.length>=2);
  $('t-pasos').hidden=!mapa&&!paradas.length;
  valle.hidden=$('t-esc').hidden=!mapa;
  const esc=$('t-esc');
  tramoVisible=mapa && !cerca ? tr : null;
  prepararPueblos(cerca?paradas:[],lectura);
  if (mapa) {
    if(esc.children.length!==tr.pasos.length) esc.replaceChildren(...tr.pasos.map(()=>document.createElement('i')));
    $('t-pasos').style.setProperty('--n',String(tr.pasos.length));
    const viajero=$('t-viajero');
    vestirViajero(lectura);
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
    'El sendero empieza en 10,000 sats. El anillo cuenta desde el primer sat.' :
    `Cumbre de ${textoMeta(R.meta)}. Al alcanzarla, la montaña se amplía hasta la siguiente bandera.`;
  const ritmo=lectura.ritmo;
  $('t-media').hidden=!ritmo;
  $('t-media').textContent=ritmo ?
    `${ritmo.porSemana<1?'<1':entero(ritmo.porSemana)} sats netos por semana, sin contar extras.` : '';
}
export const plazo = (m) => (m < 1 ? 'menos de un mes' : `${Math.round(m)} ${Math.round(m) === 1 ? 'mes' : 'meses'}`);
