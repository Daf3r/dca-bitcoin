// (Campamento 60) El nodo de la casa: «Pulso de la red» (la tarjeta, la última de «Gráficos»), el toque de la campana del pueblo con cada
// bloque, lo raro de la red (el múltiplo de 1,000 al abrir ese día) y lo de la pantalla grande (la altura escrita en el cielo y el camino
// de los bloques por el suelo). Todo sale de `/api/red`: el navegador nunca le habla al nodo (cero llamadas a terceros). Sin nodo
// (`configurado: false`) no existe nada de esto. Lo ve toda la familia igual: solo cambia la voz («tu nodo» / «el nodo del libro»).
// Informa y no opina: ningún adjetivo ni color sobre las comisiones o el ritmo; las fechas, siempre «aprox.».
import { $, S, api, vozLibro } from './estado.js';
import { HALVING_CADA, ZONA, ecoAlAbrir, emisionRed, entero, fechaAprox, haceRato, hitosDeRed, latidoUltimaHora, lineaHoyRed, marcasDeBloques, puntosUltimaHora, redPorVer, redVigente, textoComision, textoRecompensa, textoUltimaHora, toqueDeBloque } from './lib.js';
import { conAmbiente, nivelEfectos } from './movimiento.js';
import { fiestasConfirmadas } from './dias-del-valle.js';
import { abrirPueblo } from './puertas.js';
import { explicacionRed, laminaRed } from './arte-almanaque.js';
import { caminoDeBloques, farolitos, luzDelArco, toqueBloque } from './arte-fiesta.js';
import { dibujarLunaDelValle, ponerFarolHito, sitiosFiesta } from './montana.js';
import { enTV, teleDormida, teleEnSilencio } from './tv.js';
import { enFiesta } from './fiesta.js';
import { reproduciendo } from './pelicula.js';
import { farolDeLaRedEncendido, fiestaVista, marcasVistas, revisarFiesta } from './celebracion.js';
import { enPestanas, graficosVisible, puertaAbierta } from './pestanas.js';

const NS = 'http://www.w3.org/2000/svg';
const raiz = document.documentElement;
const CADA_MS = 60_000; // cada minuto con la página a la vista (como las compras)
let previa = null; // la respuesta anterior de este aparato: { estado, altura, ms }
let ultimoToque = 0;
let sinNodo = false, sinRespuesta = false;
let reintentos = 0; // tras un «cargando», se vuelve a preguntar a los 3 s, dos veces como mucho
let primera = true;
let alturaPintada = 0;
let sonando = null; // { capas, timer, cam }
const t0 = performance.now();

/** El reloj del servidor ahora (segundos): el de la última respuesta más lo que pasó desde que llegó. */
const ahoraRed = () => (S.red?.ahora ?? Math.round(Date.now() / 1000)) + Math.max(0, (Date.now() - S.redRecibida) / 1000);

// Un corte del navegador también puede dejar en pantalla una respuesta
// que el nodo había marcado «al día». Caduca igual que en el servidor.
const interrumpida = r => sinRespuesta || !navigator.onLine || r.estado === 'sin-conexion';
const edadDato = r => r.edad == null ? null
  : r.edad + (S.redRecibida ? Math.max(0, Date.now() - S.redRecibida) / 1000 : 0);
const datoVencido = r => interrumpida(r) && (r.edad == null || edadDato(r) > 180);
function perderConexion() {
  sinRespuesta = true;
  if (!$('pr-paisaje') && S.red?.configurado && S.red.bloque) pintarRed();
}

/** Pide `/api/red` y pinta. Lectura (`api` la reintenta sola). Nunca con la tele dormida: de 23:00 a 5:00 no se pregunta. */
export async function cargarRed() {
  if (sinNodo || $('pr-paisaje') || (enTV() && teleDormida())) return;
  let r;
  try { r = await api('/api/red'); } catch { perderConexion(); return; }
  const ms = Date.now();
  if (!r?.configurado) { sinNodo = true; S.red = { configurado: false }; pintarRed(); return; }
  // Dos procesos del servidor pueden traer alturas distintas: lo que se enseña nunca va hacia atrás (y esa respuesta no cuenta).
  if (redVigente(S.red?.configurado ? S.red : null, r) !== r) return;
  const actual = { estado: r.estado, altura: r.bloque?.altura ?? 0, ms };
  const toque = toqueDeBloque({ previa, actual, ultimoToque, puede: puedeTocar() });
  // (551) El faro del valle da un destello con cada bloque que llega mientras se mira: es la misma cuenta, sin la espera de la campana.
  if (toqueDeBloque({ previa, actual })) document.dispatchEvent(new Event('libro:bloque'));
  previa = actual;
  S.red = r;
  sinRespuesta = false;
  S.redRecibida = ms;
  pintarRed();
  if (r.estado === 'cargando' && reintentos < 2) { reintentos++; setTimeout(cargarRed, 3000); } else if (r.estado !== 'cargando') reintentos = 0;
  if (toque === 'fiesta') revisarFiesta(); // el halving o el millón que llegan con la escena a la vista: la fiesta del pueblo
  else if (toque) {
    tocar(toque);
    // La misma llegada comprobada que abre la campana, nunca el eco
    // de una primera lectura. El tren no necesita conocer la altura.
    document.dispatchEvent(new Event('libro:salida-tren'));
  }
  if (r.estado === 'al-dia' && primera) {
    primera = false;
    // Al abrir: lo raro que aún no se vio hoy (el mil) o, si el último bloque acaba de llegar (menos de 90 s), el eco de la campana.
    if (!revisarRed() && ecoAlAbrir(r)) cuandoEscena(() => { if (puedeTocar() && !sonando) tocar('comun'); });
  } else revisarRed();
  if (!enFiesta() && !raiz.dataset.fiestaHito && farolDeLaRedEncendido() && !document.querySelector('#montana .v-farol-hito')) ponerFarolHito(); // el halving o el millón ya vistos hoy
}

/** ¿Puede tocar la campana ahora? Solo con «todos», a la vista, con la escena en pantalla, a una hora y un día que lo dejan (cielo.js:
 * `tocaElBloque`), sin fiesta, sin nadie caminando, sin la película, sin medir y con la tele despierta. */
function puedeTocar() {
  const C = window.libroCielo;
  return nivelEfectos() === 'todos' && document.visibilityState === 'visible' && !raiz.hasAttribute('data-escena-fuera') && !enFiesta() && !reproduciendo()
    && !raiz.hasAttribute('data-midiendo') && !$('montana')?.hasAttribute('data-camina') && !(enTV() && teleEnSilencio())
    && Boolean(C?.tocaElBloque?.(C.dia(), C.hora())) && Boolean($('montana')?.querySelector(':scope > svg.v-capa-campana'));
}
/** Espera a que la escena esté pintada y «Tú» haya llegado (2.6 s desde que se abrió la página), sin diálogos abiertos. */
function cuandoEscena(fn, intentos = 20) {
  const falta = 2800 - (performance.now() - t0);
  if (S.cargado && falta <= 0 && !document.querySelector('dialog[open]') && !enFiesta()) { fn(); return; }
  if (intentos > 0) setTimeout(() => cuandoEscena(fn, intentos - 1), Math.max(400, falta));
}
/**
 * Lo raro que este aparato aún no vio hoy y que va aparte de la fiesta: el múltiplo de 1,000 (dos toques y tres farolitos), para toda la
 * familia la primera vez que abre ese día (de 5:00 a 22:00, solo con «todos»: con menos efectos, la línea de la tarjeta basta). El halving
 * y el millón son la fiesta del pueblo (celebracion.js). Devuelve si hay uno por ver.
 */
function revisarRed() {
  const C = window.libroCielo, r = redPorVer(S.red, marcasVistas(), C?.hora?.() ?? 12);
  if (!r) return false;
  if (r.tipo !== 'mil') { revisarFiesta(); return true; }
  if (nivelEfectos() !== 'todos') return false;
  cuandoEscena(() => { if (puedeTocar() && !sonando && tocar('mil')) fiestaVista(r.marca); });
  return true;
}

// ------------------------------------------------------------------------------------------- la tarjeta
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };

let fechasRed = '';
/** Pinta la tarjeta, el renglón sin conexión y lo de la tele con lo que hay (`S.red`). */
export function pintarRed() {
  const hitos = fiestasConfirmadas(S.red);
  // En «Todo junto» el nodo puede responder cuando ya se está leyendo la
  // lista. Corregir solo el salto que el propio navegador no haya compensado.
  const lista = !enPestanas() && !enTV() && window.scrollY > 0 ? $('compras') : null;
  const antes = lista && !document.activeElement?.closest('#red, #red-vacia') ? lista.getBoundingClientRect() : null;
  pintarTarjeta(hitos);
  if (antes?.height && antes.top < innerHeight &&
      (antes.top < innerHeight / 2 || lista.contains(document.activeElement))) {
    // Redondear los dos bordes evita que WebKit acumule un píxel en cada reconexión.
    const salto = Math.round(lista.getBoundingClientRect().top) - Math.round(antes.top);
    if (salto) window.scrollBy({top:salto, behavior:'instant'});
  }
  pintarTV();
  const clave = hitos.map(e => e.id + e.dia + e.altura).join('|');
  if (clave !== fechasRed) {
    fechasRed = clave;
    document.dispatchEvent(new Event('libro:fiesta-red'));
  }
}
let tarjetaPendiente = false;
let andenPreparado = false, ilustrando = false;
let dibujarPuente, pintaFotos = () => {}, puntos = [];
let horario = [], indice = 0;

// 464 · El tren de los bloques. Junto a la locomotora va el más viejo y al final, en bronce, el último. Caben cinco (en pantallas
// angostas el CSS guarda los primeros). La placa lleva la altura que dio el nodo; si no la dio, la hora en que llegó ese bloque.
const CABEN = 5;
let placas = [], enganchadas = '', viajando = false;
function enganchar() {
  const convoy = $('red-convoy'), clave = placas.join('|');
  if (clave === enganchadas) return;
  enganchadas = clave;
  while (convoy.children.length > 1) convoy.lastElementChild.remove();
  for (const [i, texto] of placas.entries()) {
    const carro = Object.assign(document.createElement('i'), { className: i === placas.length - 1 ? 'red-carro ultimo' : 'red-carro' });
    carro.append(Object.assign(document.createElement('b'), { textContent: texto }));
    convoy.append(carro);
  }
}
/** El tren sigue su camino y vuelve a pasar con un vagón más: se detiene y, con calma, el último llega y se engancha. */
async function traerBloque() {
  viajando = true;
  const convoy = $('red-convoy'), ancho = Math.ceil(convoy.parentElement.clientWidth * 1.05), lejos = `translateX(${ancho}px)`;
  const mueve = (el, cuadros, duration, easing) => el.animate(cuadros, { duration, easing, fill: 'both' });
  const sale = mueve(convoy, [{ transform: 'none' }, { transform: `translateX(${-ancho}px)` }], 3200, 'cubic-bezier(.5,0,.8,.55)');
  try {
    await sale.finished;
    enganchar();
    const vuelve = mueve(convoy, [{ transform: lejos }, { transform: 'none' }], 4600, 'cubic-bezier(.16,.6,.3,1)');
    sale.cancel();
    const ultimo = mueve(convoy.lastElementChild, [{ transform: lejos }, { transform: lejos, offset: 0.6, easing: 'cubic-bezier(.2,.65,.35,1)' }, { transform: 'none' }], 7200, 'linear');
    await Promise.all([vuelve.finished, ultimo.finished]);
    vuelve.cancel(); ultimo.cancel();
    await convoy.animate([{ transform: 'none' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }).finished;
  } catch { /* se canceló a medio camino: queda formado igual */ } finally { viajando = false; enganchar(); }
}
function formarTren(marcas, b, llega) {
  const hora = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  placas = (marcas.length ? marcas : [b]).slice(0, CABEN).map((m) => {
    const altura = m.altura ?? (m === marcas[0] && m.ts === b.ts ? b.altura : null);
    return altura == null ? hora.format(m.ts * 1000) : entero(altura);
  }).reverse();
  $('red-convoy').toggleAttribute('data-largas', placas.some((t) => t.length > 7));
  if (viajando) return;
  if (llega && enganchadas && $('red').hasAttribute('data-anden') && conAmbiente() && !raiz.hasAttribute('data-discreto')) traerBloque();
  else enganchar();
}
function actualizarPuente() {
  const svg = $('red-hora');
  if (dibujarPuente) {
    svg.innerHTML = dibujarPuente(puntos, latidoUltimaHora(puntos,324,12));
  } else {
    // La regla y su horario siguen funcionando sin el módulo de ilustración.
    svg.replaceChildren(svgEl('path', {d:'M18 45H342',stroke:'currentColor'}),
      ...puntos.map((p,i) => svgEl('use', {href:'#red-cubo','data-i':i,class:p.ultimo?'rh-ultimo':'',x:10+324*p.x,y:26,width:16,height:18})));
  }
  if ($('red-ultima').open) marcarVia();
}
function marcarVia() {
  const svg = $('red-hora'), punto = puntos[indice];
  if (!punto) return;
  // Un vagón puede llevar varios bloques. El indicador sigue la muesca del
  // segundo exacto, incluso cuando no es el centro del vagón que lo lleva.
  svg.querySelector('[data-billete]')?.removeAttribute('data-billete');
  svg.querySelector(`use[data-i="${indice}"]`)?.setAttribute('data-billete', '');
  let aguja = $('red-aguja');
  if (!aguja) {
    aguja = svgEl('path', {id:'red-aguja',d:'M0 47l-8 11h16Z'});
    svg.append(aguja);
  }
  aguja.setAttribute('transform', `translate(${18+324*punto.x} 0)`);
}
function elegirBloque(i, enfocar = false) {
  const b = horario[i];
  if (!b) return;
  indice = i;
  const lista = $('red-times');
  for (const [j, li] of [...lista.children].entries()) {
    const boton = li.firstElementChild;
    boton.tabIndex = j === i ? 0 : -1;
    boton.setAttribute('aria-checked', String(j === i));
  }
  $('bl-altura').textContent = b.nombre;
  $('bl-hora').textContent = b.cuando;
  $('bl-adelanto').hidden = !b.adelantada;
  $('bl-cuenta').textContent = `${i+1} de ${horario.length}`;
  marcarVia();
  if (enfocar) lista.children[i].firstElementChild.focus();
}
function abrirHorario() {
  const lista = $('red-times');
  if (!horario.length || lista.childElementCount) return;
  const fecha = new Intl.DateTimeFormat('es', {day:'numeric',month:'short',year:'numeric'});
  for (const [i,b] of horario.entries()) {
    const d = new Date(b.ts * 1000);
    const item = document.createElement('li'), boton = document.createElement('button'), tiempo = document.createElement('time');
    tiempo.dateTime = d.toISOString();
    tiempo.textContent = [d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':');
    b.nombre = b.altura == null ? 'Altura sin datos' : `Bloque ${entero(b.altura)}`;
    b.cuando = `${fecha.format(d)} · ${tiempo.textContent}`;
    item.setAttribute('role','none');
    boton.type = 'button';
    boton.setAttribute('role','radio');
    boton.setAttribute('aria-label', `${b.altura == null ? `Marca ${i+1}, ` : ''}${b.nombre}, ${b.cuando}${b.adelantada ? ', hora adelantada' : ''}`);
    boton.append(tiempo);
    item.append(boton);
    lista.append(item);
  }
  elegirBloque(indice);
}
function mostrarMarcas(marcas, ahora) {
  const panel = $('red-ultima'), lista = $('red-times');
  const foco = lista.contains(document.activeElement);
  if (horario.length === marcas.length && marcas.every(({ts,altura},i) =>
    horario[i].ts === ts && horario[i].altura === altura && horario[i].adelantada === (ts > ahora))) return;
  const previo = horario[indice];
  horario = marcas.map(b => ({...b, adelantada:b.ts > ahora}));
  // Si el bloque sigue en el puente mantenemos su billete, también cuando
  // llega otro. Sin alturas la posición del botón no prueba la identidad.
  const id = panel.open ? previo?.altura : null;
  indice = id ? Math.max(0, horario.findIndex(b => b.altura === id)) : 0;
  lista.replaceChildren();
  lista.hidden = $('red-marcas').hidden = $('red-billete').hidden = !marcas.length;
  if (panel.open) abrirHorario();
  if (foco) (lista.children[indice]?.firstElementChild ?? panel.querySelector('summary')).focus();
}
function prepararHorario() {
  const panel = $('red-ultima'), resumen = panel.querySelector('summary'), lista = $('red-times');
  resumen.addEventListener('click', () => { if (!panel.open) abrirHorario(); });
  panel.addEventListener('toggle', () => { if (panel.open) { abrirHorario(); marcarVia(); } });
  lista.addEventListener('click', e => {
    const li = e.target.closest('li');
    if (li) elegirBloque(Array.prototype.indexOf.call(lista.children, li), true);
  });
  panel.addEventListener('keydown', e => {
    if (!panel.open || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (['Escape','BrowserBack','GoBack'].includes(e.key)) {
      e.preventDefault(); panel.open = false; resumen.focus(); return;
    }
    if (!lista.contains(e.target) || !['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const n = horario.length, cols = getComputedStyle(lista).gridTemplateColumns.split(' ').length;
    const salto = cols >= n ? 1 : cols;
    const destino = {Home:0, End:n-1, ArrowLeft:(indice+n-1)%n, ArrowRight:(indice+1)%n,
      ArrowUp:Math.max(0,indice-salto), ArrowDown:Math.min(n-1,indice+salto)};
    elegirBloque(destino[e.key], true);
  });
}

// 216 · Una sola conexión con el reloj de la escena. El dibujo viaja aparte y el
// aro y la lectura del nodo siguen disponibles si no se puede descargar el arte.
// El tren comparte la luna de la montaña y su reloj.
function luzDelAnden(sec) {
  const franja = document.documentElement.dataset.cielo ?? 'dia';
  const luz = franja === 'amanecer' || franja === 'atardecer' ? 'ocre' : franja;
  if (sec.dataset.luz !== luz) sec.dataset.luz = luz;
  if (luz === 'noche') dibujarLunaDelValle($('re-fase'));
}

function prepararAnden(sec) {
  if (!andenPreparado) {
    andenPreparado = true;
    const ajustarLuz = () => {
      if (sec.hidden) return;
      if (graficosVisible()) luzDelAnden(sec);
      else tarjetaPendiente = true;
    };
    new MutationObserver(ajustarLuz).observe(document.documentElement, { attributeFilter:['data-media-hora'] });
    // Al volver otro día a la misma hora puede que el reloj no haya cambiado.
    window.addEventListener('libro:dia', ajustarLuz);
    prepararHorario();
    prepararCarga();
    $('red-mitad').textContent = 'El subsidio por bloque se reduce a la mitad en cada era.';
    $('red-eras').addEventListener('toggle', historialDeEras);
    $('red-ciclos').open = matchMedia('(min-width:720px)').matches;
    $('red-vb').addEventListener('input', calcularCoste);
    // Las fotos del puente y del tren se piden al acercarse, una sola vez (styles.css: `#red[data-cerca]`).
    if (!('IntersectionObserver' in window)) sec.toggleAttribute('data-cerca', true);
    else {
      const cerca = new IntersectionObserver((e) => {
        if (e.some((x) => x.isIntersecting)) { sec.toggleAttribute('data-cerca', true); cerca.disconnect(); }
      }, { rootMargin: '500px' });
      cerca.observe(sec);
      let enVista = false;
      const mostrar = () => sec.toggleAttribute('data-anden', enVista && !document.hidden);
      const vista = new IntersectionObserver(entradas => {
        for (const e of entradas) {
          if (e.target === sec) { enVista = e.isIntersecting; mostrar(); }
          else e.target.toggleAttribute('data-vista', e.isIntersecting);
        }
      });
      vista.observe(sec);
      vista.observe($('red-emi'));
      vista.observe($('red-muelle'));
      vista.observe($('red-lista'));
      document.addEventListener('visibilitychange', mostrar);
    }
  }
  luzDelAnden(sec);
  if (ilustrando || $('red-motor').hasChildNodes()) return;
  ilustrando = true;
  const url = new URL('./arte-red.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href).then(({sierra,locomotora,viaducto,observatorio,encender}) => {
    dibujarPuente = viaducto;
    actualizarPuente();
    $('red-sierra').innerHTML = sierra;
    luzDelAnden(sec);
    $('red-fondo').innerHTML = observatorio;
    $('red-motor').innerHTML = locomotora;
    pintaFotos = encender(sec);
  }).catch(() => { ilustrando = false; });
}

// 228 · La carga es una instantánea de la cola. El orden indica la
// posición propuesta, no una promesa sobre el próximo bloque.
let vagonElegido = 0, ultimaCarga;
const posicionCarga = i => i === 0 ? 'Próximo bloque' : 'Bloque ' + entero(i + 1);
const ocupacion = b => entero(Math.round(b.lleno * 100)) + ' %';
const operaciones = b => entero(b.tx) + (b.tx === 1 ? ' transacción' : ' transacciones');

function describirCarga(cola) {
  const b = cola?.bloques[vagonElegido];
  const detalle = $('red-cola-t');
  if (!b) { detalle.textContent = cola ? 'Sin transacciones pendientes.' : ''; return; }
  const nombre = Object.assign(document.createElement('b'), {textContent: posicionCarga(vagonElegido)});
  const lleno = Object.assign(document.createElement('span'), {textContent: ocupacion(b) + ' lleno'});
  const tx = Object.assign(document.createElement('span'), {textContent: operaciones(b)});
  detalle.replaceChildren(nombre, lleno, tx);
}
function hacerVagon(i) {
  const li = document.createElement('li'), etiqueta = document.createElement('label');
  const opcion = Object.assign(document.createElement('input'), {type:'radio',name:'red-posicion',value:String(i)});
  const caja = Object.assign(document.createElement('i'), {className:'red-cubo-p'});
  caja.setAttribute('aria-hidden','true');
  etiqueta.append(opcion,caja,document.createElement('small'));
  li.append(etiqueta);
  return li;
}
function pintarCola(q) {
  const clave = JSON.stringify(q);
  if (ultimaCarga === clave) return;
  ultimaCarga = clave;
  const lista = $('red-cubos'), bloques = q?.bloques ?? [];
  const n = bloques.length, hay = n > 0;
  lista.toggleAttribute('data-largas',bloques.some(b => textoComision(b.mediana).length > 5));
  $('red-muelle').style.setProperty('--n', String(Math.max(3, n)));
  vagonElegido = Math.max(0,Math.min(vagonElegido,n-1));
  $('red-cola').hidden = !q;
  $('red-muelle').hidden = lista.hidden = $('red-mediana').hidden = !hay;
  const total = q?.total;
  $('red-cola-n').textContent = hay ? entero(total) + (total === 1 ? ' bloque en espera' : ' bloques en espera') : 'Cola vacía';
  // Reutilizar los radios conserva el foco al refrescar las medianas.
  while (lista.children.length > n) lista.lastElementChild.remove();
  bloques.forEach((b,i) => {
    if (!lista.children[i]) lista.append(hacerVagon(i));
    const li = lista.children[i], radio = li.querySelector('input'), mediana = textoComision(b.mediana);
    radio.checked = i === vagonElegido;
    radio.setAttribute('aria-label', `${posicionCarga(i)}, ${ocupacion(b)} lleno, ${operaciones(b)}. Comisión mediana de ${mediana} sat/vB.`);
    li.querySelector('small').textContent = mediana;
    li.querySelector('i').style.setProperty('--lleno', String(b.lleno));
  });
  describirCarga(q);
}
function prepararCarga() {
  $('red-cubos').addEventListener('change', e => {
    vagonElegido = Number(e.target.value);
    describirCarga(S.red?.cola);
  });
  // Los tamaños son ejemplos. El dato escrito a mano siempre tiene prioridad.
  const calculo = $('red-calculo');
  calculo.addEventListener('toggle', () => {
    if (!calculo.open || $('red-pesos').childElementCount) return;
    for (const vb of [110,140,250]) {
      const boton = Object.assign(document.createElement('button'),{type:'button',textContent:vb+' vB'});
      boton.dataset.vb = String(vb);
      boton.setAttribute('aria-pressed',String($('red-vb').value === String(vb)));
      boton.addEventListener('click', () => {
        $('red-vb').value = String(vb);
        calcularCoste();
      });
      $('red-pesos').append(boton);
    }
  });
}

// El tamaño virtual solo se usa aquí. No presupone cuántas entradas tiene el monedero.
let ultimoCalculo;
function calcularCoste() {
  const campo = $('red-vb'), salida = $('red-total'), c = S.red?.comisiones;
  const texto = campo.value.trim(), vb = Number(texto);
  // Evitar que el lector anuncie el mismo importe en cada refresco de la hora.
  const clave = JSON.stringify([texto,c?.pronto,c?.media,c?.hora]);
  if (clave === ultimoCalculo) return;
  ultimoCalculo = clave;
  for (const b of $('red-pesos').children) b.setAttribute('aria-pressed',String(b.dataset.vb === texto));
  salida.replaceChildren();
  campo.removeAttribute('aria-invalid');
  if (!texto || !c) return;
  if (!/^\d+$/.test(texto) || vb < 1 || vb > 1000000) {
    campo.setAttribute('aria-invalid', 'true');
    salida.textContent = 'Escribe un número entero de 1 a 1,000,000 vB.';
    return;
  }
  for (const [k, plazo] of [['pronto','Próximo bloque'],['media','Unos 30 min'],['hora','1 h o más']]) {
    const fila = document.createElement('span'), coste = document.createElement('b');
    const sats = Math.ceil(Number((vb * c[k]).toFixed(8)));
    coste.textContent = entero(sats) + (sats === 1 ? ' sat' : ' sats');
    fila.append(plazo, coste);
    salida.append(fila);
  }
}
// 227 · La tabla se monta solo al pedirla. Consultar las emisiones del
// protocolo no lee ninguna compra ni necesita otro viaje al nodo.
function historialDeEras() {
  if (!$('red-eras').open || !S.red?.bloque) return;
  const lista = $('red-historial'), actual = emisionRed(S.red.bloque.altura);
  if (lista.dataset.era === String(actual.era)) return;
  const filas = [];
  for (let era = 1; era <= actual.era + Number(actual.recompensa > 0); era++) {
    const altura = (era - 1) * HALVING_CADA;
    const tr = document.createElement('tr');
    const nombre = Object.assign(document.createElement('th'), {scope:'row',textContent:entero(era)});
    if (era === actual.era) tr.setAttribute('aria-current', 'true');
    if (era > actual.era) nombre.append(Object.assign(document.createElement('span'), {className:'sr',textContent:' (próxima)'}));
    tr.append(nombre,
      Object.assign(document.createElement('td'), {textContent:entero(altura)}),
      Object.assign(document.createElement('td'), {textContent:textoRecompensa(emisionRed(altura).recompensa)}));
    filas.push(tr);
  }
  lista.replaceChildren(...filas);
  lista.dataset.era = String(actual.era);
}

// Cada postal es una explicación local. Abrirla no activa la fiesta real,
// no escribe en el calendario y no marca nada como visto.
function nuevaFecha(nombre) {
  const li = document.createElement('li'), ficha = document.createElement('details');
  li.dataset.hito = nombre;
  ficha.setAttribute('name','cita-red');
  const postal = Object.assign(document.createElement('div'), {className:'re-postal'});
  ficha.append(document.createElement('summary'), postal);
  ficha.addEventListener('toggle', () => {
    if (!ficha.open) { postal.replaceChildren(); return; }
    // También en navegadores que todavía no entienden details[name].
    for (const otra of $('red-lista').querySelectorAll('details[open]')) {
      if (otra !== ficha) otra.open = false;
    }
    postal.innerHTML = laminaRed(nombre);
    postal.append(Object.assign(document.createElement('p'),{textContent:explicacionRed[nombre]}));
    // Al cerrarse una postal anterior, la nueva puede quedar por encima
    // de la cabecera. Respetar el espacio que la página reserva al menú.
    const estilo = getComputedStyle(document.documentElement);
    const libre = innerHeight - (parseFloat(estilo.scrollPaddingTop)||0) - (parseFloat(estilo.scrollPaddingBottom)||0);
    ficha.scrollIntoView({block:ficha.offsetHeight > libre ? 'start' : 'nearest',behavior:'instant'});
  });
  li.append(ficha);
  return li;
}

let ultimasFechas;
function pintarFechas(r, ahora, em) {
  const a = r.ajuste, m = r.millon, h = em.recompensa ? r.halving : null;
  const fecha = evento => evento && fechaAprox(evento.ts, ahora, evento.faltan);
  // La altura ya puede haberse alcanzado aunque el sello del bloque esté
  // adelantado. La hora y el día esperan al reloj que envía el nodo.
  const anticipado = m?.faltan === 0 && m.ts > r.ahora;
  const fechas = [fecha(a),anticipado ? '' : fecha(m),fecha(h)];
  // El reloj del bloque cambia más a menudo que estas fechas.
  const clave = JSON.stringify([a?.altura,a?.faltan,m?.faltan,m?.faltan===0 ? m.ts : null,h?.altura,h?.faltan,...fechas]);
  if (clave === ultimasFechas) return;
  ultimasFechas = clave;
  const lista = $('red-lista'), filas = [];
  const fila = (nombre, titulo, cuando, evento, largo, de, cambio = '') => {
    const item = lista.querySelector('[data-hito="'+nombre+'"]') ?? nuevaFecha(nombre);
    const d = item.querySelector('summary');
    const dt = Object.assign(document.createElement('b'), { className: 'red-ft', textContent: titulo });
    const dd = Object.assign(document.createElement('span'), { className: 'red-fw', textContent: cuando });
    const icono = Object.assign(document.createElement('i'), { className: 're-senal re-objeto' });
    icono.dataset.objeto = nombre;
    icono.setAttribute('aria-hidden', 'true');
    // «tramo» llega redondeado a cuatro decimales. Si todavía falta un
    // bloque, ni el anillo ni la cifra deben anunciar el 100 %.
    const hechos = Math.max(0, Math.min(largo, largo - evento.faltan));
    const porcentaje = hechos * 100 / largo;
    const avance = Math.floor(hechos * 1000 / largo) / 10;
    const an = Object.assign(document.createElement('span'), { className: 'red-anillo' });
    const sv = svgEl('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true', focusable: 'false' });
    sv.append(svgEl('circle', { class: 'ran-pista', cx: 24, cy: 24, r: 20 }), svgEl('circle', { class: 'ran-va', cx: 24, cy: 24, r: 20, pathLength: 100, 'stroke-dasharray': `${avance.toFixed(1)} 100`, transform: 'rotate(-90 24 24)' }));
    an.append(sv, Object.assign(document.createElement('span'), { className: 'red-pct', textContent: `${Math.floor(porcentaje)} %` }));
    const n = evento.faltan;
    const faltan = n === 0 ? `llegó ${cuando}` : n === 1 ? 'falta 1 bloque' : `faltan ${entero(n)}`;
    const nota = nombre === 'millon' ? faltan + (n > 1 ? ' bloques' : '') : `bloque ${entero(evento.altura)} · ${faltan}`;
    const pie = Object.assign(document.createElement('small'), { className: 'red-nota', textContent: nota });
    if (nombre === 'millon' && !n) {
      dd.textContent = anticipado ? 'Alcanzado' : faltan;
      if (!anticipado && Number.isSafeInteger(evento.ts) && evento.ts > 0 && evento.ts <= ahora) {
        const hora = new Intl.DateTimeFormat('es', {timeZone:ZONA,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
        pie.textContent = `${hora.format(evento.ts * 1000)} · El Salvador`;
      } else pie.hidden = true;
    }
    d.replaceChildren(icono, dt, dd, pie, an, Object.assign(document.createElement('small'), { className: 'red-de sr', textContent: `El aro: ${de}.` }));
    if (cambio) {
      const efecto = Object.assign(document.createElement('span'), { className: 'red-subsidio' });
      efecto.append('Subsidio por bloque ', Object.assign(document.createElement('b'), { textContent: cambio }));
      d.append(efecto);
    }
    filas.push(item);
  };
  if (a) fila('ajuste','Ajuste de dificultad',fechas[0],a,2016,'el tramo entre dos ajustes');
  if (m) fila('millon','Bloque 1,000,000',fechas[1],m,1_000_000,'el camino al bloque 1,000,000');
  if (h) {
    const subsidio = altura => textoRecompensa(emisionRed(altura).recompensa);
    fila('halving','Halving',fechas[2],h,HALVING_CADA,'esta era, hasta el halving',
      `${subsidio(h.altura-1)} → ${subsidio(h.altura)} BTC`);
  }
  // No desmontar la postal ni el control enfocado cuando cambia una fecha.
  for (const item of [...lista.children]) {
    if (filas.includes(item)) continue;
    if (item.contains(document.activeElement)) $('red-ciclos').querySelector('summary').focus();
    item.remove();
  }
  filas.forEach((item,i) => {
    if (lista.children[i] !== item) lista.insertBefore(item,lista.children[i] ?? null);
  });
  $('red-fechas').hidden = !filas.length;
}

/** (503) La puerta «La red»: el último bloque y la fecha más cercana del halving; si hoy es un día raro, eso. Sin nodo o sin conexión no sale. */
function pintarPuerta(r) {
  const hay = Boolean(r?.configurado && r.bloque && !datoVencido(r));
  $('pu-red').hidden = !hay;
  if (!hay || !graficosVisible()) return;
  const ahora = ahoraRed(), raro = hitosDeRed(r)[0], hace = r.bloque.ts && r.bloque.ts <= ahora ? `, ${haceRato(ahora - r.bloque.ts)}` : '';
  const bloque = `Bloque ${entero(r.bloque.altura)}${hace}`;
  $('pu-red-t').textContent = raro ? lineaHoyRed(raro, ahora).join('')
    : r.halving ? `${bloque}. Próximo halving, ${fechaAprox(r.halving.ts, ahora, r.halving.faltan)}` : bloque;
}
function pintarTarjeta(hitos = fiestasConfirmadas(S.red)) {
  const r = S.red, sec = $('red'), vac = $('red-vacia');
  if (!sec || !vac) return;
  pintarPuerta(r);
  document.dispatchEvent(new Event('libro:bloques')); // (590) la luna del halving
  const libro = vozLibro(), nodo = libro ? 'el nodo del libro' : 'tu nodo';
  // Sin nodo o durante la primera consulta, dejar libre el sitio del andén.
  const enRed = sec.contains(document.activeElement);
  if (!r?.configurado || !r.bloque) {
    sec.hidden = true;
    vac.hidden = !(r?.configurado && r.estado === 'sin-conexion');
    $('red-vacia-t').textContent = `Sin conexión con ${nodo}.`;
    if (enRed) (vac.hidden ? $('vistas').querySelector('[aria-pressed="true"]') : vac)?.focus();
    return;
  }
  // Sin conexión: un renglón en voz baja, con el último dato y su edad. Un fallo suelto con un dato de menos de 3 minutos no cambia la
  // tarjeta (el servidor vuelve a intentar a los 20 s): así no parpadea.
  if (datoVencido(r)) {
    sec.hidden = true;
    vac.hidden = false;
    $('red-vacia-t').textContent = `Sin conexión con ${nodo}. Último dato: bloque ${entero(r.bloque.altura)}${r.edad != null ? `, ${haceRato(edadDato(r))}` : ''}.`;
    if (enRed) vac.focus();
    return;
  }
  sec.hidden = false;
  if (document.activeElement === vac) sec.focus();
  vac.hidden = true;
  // (Lighthouse) La tarjeta vive al final de «Gráficos»: con otra pestaña a la vista no se arma (nada de trabajo en el arranque); se
  // arma al abrir «Gráficos» (`libro:pestana`) con lo último que llegó.
  if (!graficosVisible() || !puertaAbierta('red')) { tarjetaPendiente = true; return; }
  tarjetaPendiente = false;
  prepararAnden(sec);
  const ahora = ahoraRed(), b = r.bloque;
  const llega = alturaPintada && b.altura > alturaPintada;
  alturaPintada = b.altura;
  $('red-v').textContent = entero(b.altura);
  $('red-v').toggleAttribute('data-largo', b.altura >= 1000000);
  const hace = b.ts ? haceRato(ahora - b.ts) : '';
  $('red-t').textContent = b.ts > ahora ? 'Hora adelantada' : hace ? `llegó ${hace}` : '';
  $('red-t').hidden = !hace;
  // (Pulido del nodo) El minutero: una cuenta de bronce por minuto desde el último bloque (diez como mucho).
  const mins = b.ts ? Math.max(0, Math.floor((ahora - b.ts) / 60)) : -1;
  $('red-min').hidden = mins < 0;
  // (Campamento 68) El reloj del bloque: los tramos del aro que ya pasaron (diez como mucho), de bronce.
  $('red-va').setAttribute('stroke-dasharray', `${'8.6 1.4 '.repeat(Math.min(10, Math.max(0, mins)))}0 100`);
  $('red-reloj').classList.toggle('sin-hora', mins < 0);
  // El segundero: una cuenta que da la vuelta al aro cada minuto y pasa por arriba justo cuando se enciende otro tramo (solo con «todos»).
  if (b.ts) $('red-orbita').style.animationDelay = `-${(Math.max(0, ahora - b.ts) % 60).toFixed(1)}s`;
  formarTren(marcasDeBloques(r.hora, ahora, r.alturas_hora), b, llega);
  // El estado, tal cual lo dice el servidor (sin adjetivos).
  const conexion = interrumpida(r) ? 'sin-conexion' : r.estado;
  $('red-estado').textContent = conexion === 'al-dia' ? 'al día' : conexion === 'cargando' ? 'poniéndose al día' : 'último dato';
  $('red-estado').dataset.estado = conexion;
  $('red-estado').hidden = false;
  // En el puente, los vagones agrupan los bloques vecinos. Las muescas y
  // el horario conservan las marcas del nodo, que pueden venir adelantadas.
  if (!Array.isArray(r.hora) && $('red-ultima').contains(document.activeElement)) sec.focus();
  $('red-ultima').hidden = !Array.isArray(r.hora);
  if (Array.isArray(r.hora)) {
    const svg = $('red-hora'), pts = puntosUltimaHora(r.hora, ahora);
    puntos = pts;
    actualizarPuente();
    mostrarMarcas(marcasDeBloques(r.hora, ahora, r.alturas_hora), ahora);
    const cuando = (r.hora[0] === b.ts && b.ts && b.ts <= ahora) ? `; el último, ${hace}` : '';
    svg.setAttribute('aria-label', pts.length ? `En la última hora ${pts.length === 1 ? 'llegó 1 bloque' : `llegaron ${entero(pts.length)} bloques`}${cuando}.` : 'En la última hora no llegó ningún bloque.');
    $('red-n').textContent = textoUltimaHora(pts.length);
  }
  // Las tarifas por plazo y las medianas de cada bloque pueden llegar
  // por separado. Un refresco no debe mandar al principio de la página.
  const c = r.comisiones, q = r.cola, tarifas = $('red-tarifas'), vagones = $('red-cubos');
  const enTarifas = tarifas.contains(document.activeElement), enCola = vagones.contains(document.activeElement);
  $('red-com').hidden = !c && !q;
  tarifas.hidden = !c;
  calcularCoste();
  if (c) {
    const tope = Math.max(c.pronto, c.media, c.hora);
    tarifas.toggleAttribute('data-largas', [c.pronto,c.media,c.hora].some(v => textoComision(v).length > 4));
    for (const [i, k] of ['pronto', 'media', 'hora'].entries()) {
      $(`red-c${i}`).textContent = textoComision(c[k]);
      $(`red-c${i}`).nextElementSibling.style.setProperty('--f', String(c[k] / (tope || 1)));
    }
    $('red-escala').textContent = `Las varas van a escala: la entera son ${textoComision(tope)} sat/vB.`;
  }
  pintarCola(q);
  if ((enTarifas && !c) || (enCola && !vagones.contains(document.activeElement))) {
    const destino = vagones.querySelector('input:checked') ?? (c && $('red-calculo').querySelector('summary'));
    (destino || sec).focus();
  }
  // (Pulido del nodo) La emisión, de la altura: las monedas que ya existen, el tramo emitido y la recompensa de cada bloque.
  const em = emisionRed(b.altura);
  $('red-e-n').textContent = entero(Math.floor(em.emitidas / 1e8));
  $('red-e-i').setAttribute('stroke-dasharray', `${(em.fraccion * 100).toFixed(2)} 100`);
  // El arco se lee de un vistazo: las eras pasadas, la de ahora (más clara) y el punto de hoy donde acaba lo emitido.
  const era0 = 1 - 0.5 ** (em.era - 1), ang = Math.PI * em.fraccion;
  $('red-e-a').setAttribute('stroke-dasharray', `${(Math.max(0, em.fraccion - era0) * 100).toFixed(2)} 100`);
  $('red-e-a').setAttribute('stroke-dashoffset', (-era0 * 100).toFixed(2));
  $('red-e-hoy').setAttribute('cx', (100 - 84 * Math.cos(ang)).toFixed(1));
  $('red-e-hoy').setAttribute('cy', (100 - 84 * Math.sin(ang)).toFixed(1));
  pintaFotos();
  $('red-e-p').textContent = `${(Math.floor(em.fraccion * 1000) / 10).toFixed(1)} % emitido`;
  $('red-e-r').textContent = `${textoRecompensa(em.recompensa)} BTC nuevos por bloque`;
  $('red-e-era').textContent = `Era ${entero(em.era)} · ${entero(em.enEra)} de ${entero(HALVING_CADA)} bloques`;
  historialDeEras();
  pintarFechas(r, ahora, em);
  // La línea del día raro (solo ese día): lo más raro de hoy.
  const raro = hitosDeRed(r)[0];
  const acceso = $('red-plaza');
  const enPlaza = hitos.some(h => h.dia === window.libroCielo.dia());
  if (enPlaza && !acceso) {
    const ir = Object.assign(document.createElement('button'), {
      id:'red-plaza', type:'button', className:'secundario', textContent:'Ir a la plaza',
    });
    ir.setAttribute('aria-haspopup','dialog');
    ir.setAttribute('aria-controls','d-pueblo');
    ir.addEventListener('click', abrirPueblo);
    $('red-hoy').append(ir);
  } else if (!enPlaza && acceso) {
    if (acceso === document.activeElement) sec.focus();
    acceso.remove();
  }
  $('red-hoy').hidden = !raro;
  if (raro) {
    const [antes, negrita, despues] = lineaHoyRed(raro,ahora);
    $('red-hoy-t').replaceChildren(antes, Object.assign(document.createElement('b'), { textContent: negrita }), despues);
  }
  sec.classList.toggle('sin-com', !c && !r.cola);
  // Un bloque que llega con la tarjeta a la vista: la campana del emblema se mece y el bloque de bronce cae en su sitio (una vez).
  if (llega && nivelEfectos() !== 'ninguno') {
    const caja = sec.getBoundingClientRect();
    if (caja.bottom > 0 && caja.top < innerHeight) { sec.classList.remove('llega'); void sec.offsetWidth; sec.classList.add('llega'); setTimeout(() => sec.classList.remove('llega'), 1200); }
  }
}

// ------------------------------------------------------------------------------------------- la tele
// El andén y el viaducto comparten las llegadas del nodo. La luz del farol
// se enciende una vez por altura nueva, nunca al cambiar de fecha o de vista.
let alturaAnden = 0;
let vueltaFecha = 0;
/** Las fechas de la tele: la de hoy si es un día raro; si no, el ajuste, el bloque 1,000,000 y el halving, una cada 20 s. */
function fechasTV(r, ahora) {
  const raro = hitosDeRed(r)[0];
  if (raro) return [[lineaHoyRed(raro,ahora).join('').replace(/\.$/, '')]];
  const f = [];
  if (r.ajuste) f.push(['Ajuste', fechaAprox(r.ajuste.ts, ahora, r.ajuste.faltan)]);
  if (r.millon?.faltan) f.push(['Bloque 1M', fechaAprox(r.millon.ts, ahora, r.millon.faltan)]);
  if (r.halving) f.push(['Halving', fechaAprox(r.halving.ts, ahora, r.halving.faltan)]);
  return f;
}
/** (680) Lo que el letrero de la tele cuenta del nodo, o null si no hay: la altura, hace cuánto llegó, cuántos en la última hora y las fechas que vienen. */
export function redParaTele() {
  const r = S.red;
  if (!redEnTV()) return null;
  const ahora = ahoraRed(), corte = interrumpida(r), hace = r.bloque.ts && r.bloque.ts <= ahora && !corte ? haceRato(ahora - r.bloque.ts) : '';
  return { altura: r.bloque.altura, corte, hace, hora: Array.isArray(r.hora) && !corte ? puntosUltimaHora(r.hora, ahora).length : null, fechas: fechasTV(r, ahora) };
}
/** ¿Se ve el nodo en la tele? Con nodo, dato (al día o cargando: un dato viejo no es una caída) y sin el renglón de «sin conexión». */
export const redEnTV = () => Boolean(S.red?.configurado && S.red.bloque && !datoVencido(S.red));
function pintarTV() {
  if (!enTV()) return;
  const caja = $('tv-red');
  if (!caja) return;
  const r = S.red, vale = redEnTV();
  if (!vale) { if (!caja.hidden) { caja.hidden = true; document.dispatchEvent(new Event('libro:nodo')); } return; }
  const ahora = ahoraRed();
  if (alturaAnden && r.bloque.altura > alturaAnden && caja.dataset.sitio === '1' && !caja.hidden &&
      nivelEfectos() === 'todos' && !document.hidden && $('tv-marco').hidden && !raiz.hasAttribute('data-tv-duerme')) {
    $('tvred-luz').animate?.([{opacity:0}, {opacity:1,offset:.2}, {opacity:0}], {duration:1300,easing:'ease-out'});
  }
  alturaAnden = r.bloque.altura;
  $('tvred-v').textContent = entero(r.bloque.altura);
  const hace = r.bloque.ts ? haceRato(ahora - r.bloque.ts) : '';
  $('tvred-t').textContent = interrumpida(r) ? 'Sin conexión' : r.bloque.ts > ahora ? 'Hora adelantada' : hace ? `llegó ${hace}` : '';
  $('tvred-breve').textContent = interrumpida(r) ? 'Sin red' : r.bloque.ts > ahora ? 'Hora futura' :
    hace && ahora - r.bloque.ts < 60 ? 'ahora' : hace;
  // Los diez pilotos muestran el tiempo ya transcurrido, sin predecir la siguiente llegada.
  $('tvred-va').setAttribute('stroke-dasharray', `${'7.6 2.4 '.repeat(r.bloque.ts ? Math.min(10, Math.max(0, Math.floor((ahora - r.bloque.ts) / 60))) : 0)}0 100`);
  const f = fechasTV(r, ahora).map((q) => q.join(' · '));
  // Si el puente o su rótulo no caben, el total pasa por el tablero.
  if (Array.isArray(r.hora) && !$('montana').querySelector('.tv-camino .tc-rotulo')) {
    f.push(textoUltimaHora(puntosUltimaHora(r.hora, ahora).length));
  }
  $('tvred-f').textContent = f.length ? f[vueltaFecha % f.length] : '';
  caja.hidden = false;
  document.dispatchEvent(new Event('libro:nodo')); // tv.js vuelve a colocar la altura y el camino (con lo nuevo)
}
/** El turno de la fecha de la tele (tv.js lo llama cada 20 s). */
export function girarFechaTV() { vueltaFecha++; pintarTV(); }
/** Los bloques del camino de la tele (de 0, hace 1 h, a 1, ahora). */
export const puntosTV = () => (redEnTV() ? puntosUltimaHora(S.red.hora, ahoraRed()) : []);
/**
 * Dibuja (o quita) el camino de los bloques en la escena de la tele, en su caja (x0 «ahora», x1 «hace 1 h», y el suelo). Solo lo rehace
 * si cambió algo (el sitio o los bloques): así no hay nada que se redibuje cada vez que tv.js vuelve a colocar las tarjetas. Cuando llega
 * un bloque, la locomotora encabeza la nueva serie. La marca de cada bloque conserva su hora.
 */
let alturaCamino = 0;
export function caminoTV(host, sitio, compacta = false) {
  const viejo = host.querySelector(':scope > svg.tv-camino');
  const via = $('tvred-via');
  const activa = redEnTV() && Array.isArray(S.red?.hora) && !$('tv-red')?.hidden;
  const pts = activa && (sitio || compacta) ? puntosTV() : [];
  const firma = pts.map(p => p.x.toFixed(3)).join(' ');
  // Dos escalas del mismo recorrido. Montar la miniatura antes de medir
  // el andén y cambiarla solo si se movieron las llegadas o cambió la hora.
  via.toggleAttribute('hidden', !compacta || !activa);
  if (compacta && activa) {
    if (via.dataset.via !== firma) {
      via.innerHTML = caminoDeBloques(12,168,18,12,pts,false).svg;
      via.setAttribute('aria-label', textoUltimaHora(pts.length));
      $('tvred-cuenta').textContent = `${entero(pts.length)} en 60 min`;
      via.dataset.via = firma;
    }
  }
  if (!sitio || !activa) { viejo?.remove(); return null; }
  const clave = `${S.red.bloque.altura}|${sitio.x0.toFixed(0)},${sitio.x1.toFixed(0)},${sitio.y.toFixed(0)},${sitio.t},${sitio.rotulo || 0}|${firma}`;
  if (viejo?.dataset.clave === clave) return viejo;
  viejo?.remove();
  const d = caminoDeBloques(sitio.x0, sitio.x1, sitio.y, sitio.t, pts, sitio.rotulo ?? 'fin');
  const s = document.createElementNS(NS, 'svg');
  s.dataset.clave = clave;
  if (alturaCamino && S.red.bloque.altura > alturaCamino) s.classList.add('llega');
  alturaCamino = S.red.bloque.altura;
  for (const [k, v] of [['viewBox', d.caja.map((n) => n.toFixed(1)).join(' ')], ['role','img'], ['aria-label',textoUltimaHora(pts.length)], ['focusable', 'false']]) s.setAttribute(k, v);
  s.setAttribute('aria-description', 'El conteo abarca los últimos 60 minutos. Un vagón puede agrupar varios bloques.');
  s.classList.add('tv-camino');
  Object.assign(s.style, { left: `${d.caja[0].toFixed(1)}px`, top: `${d.caja[1].toFixed(1)}px`, width: `${d.caja[2].toFixed(1)}px`, height: `${d.caja[3].toFixed(1)}px` });
  s.innerHTML = d.svg;
  const frente = host.querySelector(':scope > svg.frente');
  if (frente) frente.before(s); else host.append(s);
  return s;
}

// ------------------------------------------------------------------------------------------- el toque de la campana
/** Lo que dura cada toque (ms): el de la capa más larga (cielo.js: `PESO_TOQUE`). El temporizador que retira las capas dura lo mismo. */
const MS_TOQUE = { comun: 2600, ajuste: 7400, mil: 11_500 };
const TOQUES = { comun: 1, ajuste: 3, mil: 2 };
/** Una capa pequeña del toque: un <svg> con su caja en píxeles de la escena, entre el principal y el frente (como las de la fiesta). */
function capa(host, clase, [x, y, w, h], html, debajoDe = null) {
  const s = document.createElementNS(NS, 'svg');
  for (const [a, v] of [['class', `red-capa efecto-ambiente ${clase}`], ['viewBox', `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`], ['aria-hidden', 'true'], ['focusable', 'false']]) s.setAttribute(a, v);
  Object.assign(s.style, { left: `${x.toFixed(1)}px`, top: `${y.toFixed(1)}px`, width: `${w.toFixed(1)}px`, height: `${h.toFixed(1)}px` });
  s.innerHTML = html;
  // Las ondas quedan en el plano del campanario, antes de la capa móvil del teleférico.
  const antes = (debajoDe && host.querySelector(`:scope > ${debajoDe}`)) || host.querySelector(':scope > svg.frente');
  if (antes) antes.before(s); else host.append(s);
  return s;
}
/**
 * El toque: la campana de la torre se mece (su capa del 49), el arco del campanario se enciende un instante (sin la luz en la tele) y un
 * par de arcos se abren a los lados; el ajuste, tres toques pausados; el mil, dos toques y tres farolitos que suben de la plaza. Solo
 * `transform` y `opacity`, una animación por capa; las capas se quitan al acabar. `tipo`: 'comun', 'ajuste' o 'mil'. Devuelve si sonó.
 * No mira si se puede (eso lo decide quien llama): «Probar el toque» lo usa tal cual.
 */
export function tocar(tipo = 'comun') {
  const host = $('montana'), cam = host?.querySelector(':scope > svg.v-capa-campana');
  if (!cam || !TOQUES[tipo]) return false;
  callarCampana();
  const vb = cam.viewBox.baseVal, bw = vb.width / 3; // la capa de la campana: su caja con un ancho de campana de aire a cada lado
  const x = vb.x + vb.width / 2, y = vb.y + 0.5 + (vb.height - bw) / 2, k = bw / 1.8;
  if (!(Number.isFinite(x + y + k) && k > 0)) return false;
  const n = TOQUES[tipo], capas = [];
  ultimoToque = Date.now();
  if (!enTV()) capas.push(capa(host, 'red-luz-capa', ...Object.values(luzDelArco(x, y, k))));
  const ondas = toqueBloque(x, y, k, tipo === 'comun' ? 1 : 2);
  capas.push(capa(host, 'red-ondas', ondas.caja, ondas.svg, 'svg.tele-cabina'));
  if (tipo === 'mil') {
    // Tres farolitos que suben juntos de la plaza y se pierden sobre los tejados (sin farolitos con lluvia: los dos toques).
    const lluvia = (raiz.dataset.cielo === 'noche' ? raiz.dataset.epoca === 'lluviosa' : raiz.hasAttribute('data-lluvia')) && raiz.dataset.cielo !== 'amanecer';
    const sit = sitiosFiesta();
    if (sit && !lluvia) {
      const f = farolitos(3, sit.plaza.x, sit.plaza.alto - 3 * sit.k, sit.k, 60);
      const s = capa(host, 'red-faroles', f.caja, f.svg);
      const techo = sit.host.clientWidth >= 1100 ? 0 : (sit.techo || 0);
      const destinoY = Math.max(techo + 24, sit.plaza.alto - 70 * sit.k);
      s.style.setProperty('--dx', `${(14 * sit.k).toFixed(1)}px`);
      s.style.setProperty('--dy', `${(destinoY - sit.plaza.alto).toFixed(1)}px`);
      capas.push(s);
    }
  }
  for (const s of capas) if (!s.classList.contains('red-faroles')) s.style.animationIterationCount = String(n);
  cam.style.animationIterationCount = String(n);
  cam.classList.add('suena');
  raiz.dataset.toque = tipo; // en la tele, los ambientales esperan mientras suena (su tope de 24)
  const fin = setTimeout(callarCampana, MS_TOQUE[tipo]);
  sonando = { capas, fin, cam };
  return true;
}
/** Acaba el toque en marcha (si lo hay): quita sus capas y la campana vuelve a su sitio. */
export function callarCampana() {
  const t = sonando;
  if (!t) return;
  sonando = null;
  clearTimeout(t.fin);
  for (const s of t.capas) s.remove();
  t.cam.classList.remove('suena');
  t.cam.style.removeProperty('animation-iteration-count');
  delete raiz.dataset.toque;
}
/** Si suena la campana ahora (para las pruebas y la guía). */
export const suena = () => Boolean(sonando);

// «Probar el toque del bloque» (la guía, junto al almanaque): la guía deja `libro.toque` (común, mil o ajuste) y abre la app; aquí, con
// la escena pintada, suena una vez (sin red y sin mirar la hora: es para verlo). El banco de rendimiento lo usa igual.
function probarDesdeLaGuia() {
  let t = '';
  try { t = localStorage.getItem('libro.toque') ?? ''; localStorage.removeItem('libro.toque'); } catch { /* sin almacenamiento */ }
  if (!TOQUES[t]) return;
  cuandoEscena(() => tocar(t));
}
probarDesdeLaGuia();

// Cada minuto con la página a la vista (y sin la película ni la medida: un repintado a mitad sería ruido); al volver a la pestaña, ya.
setInterval(() => { if (document.visibilityState === 'visible' && !reproduciendo() && !raiz.hasAttribute('data-midiendo')) cargarRed(); }, CADA_MS);
// «hace N min» avanza solo con el reloj del servidor, sin volver a preguntar (cada 30 s).
setInterval(() => { if (document.visibilityState === 'visible' && !$('pr-paisaje') && S.red?.bloque) pintarRed(); }, 30_000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') cargarRed(); });
window.addEventListener('libro:dia', () => { if (S.red?.hoy?.length) pintarRed(); });
for (const cambio of ['libro:pestana', 'libro:puerta']) document.addEventListener(cambio, () => { if (tarjetaPendiente && graficosVisible()) pintarTarjeta(); });
// Preguntar ya, sin esperar el minuto (las pruebas lo usan: un cambio de pestaña, además, redibuja la escena con las compras).
window.addEventListener('libro:nodo-ya', () => cargarRed());
window.addEventListener('offline', perderConexion);
window.addEventListener('online', () => {
  if (sinRespuesta && document.visibilityState === 'visible') cargarRed();
});
