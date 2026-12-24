import { $, reducido } from './estado.js';
import { refrescarHistoria, verMedallas } from './historia.js';

// Pestañas (campamento 14): Resumen · Gráficos · Historia · Movimientos. Una sola vista a la vez, sin el scroll largo.
// No se mueve nada de sitio: cada bloque de la página lleva `data-p` con la pestaña a la que pertenece y el CSS esconde los demás
// (`.cuerpo[data-pestana="…"]`). En «Todo junto» (Tu cuenta → Pantalla) `.cuerpo` pierde `data-pestana`, la barra se esconde y todo
// vuelve a ser una sola página larga, como antes. Se recuerda la pestaña y el modo por dispositivo (con try/catch).
const PESTANAS = ['resumen', 'graficos', 'historia', 'movimientos'];
const CLAVE_PESTANA = 'libro.pestana', CLAVE_MODO = 'libro.pestanas';
const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* sin almacenamiento: vale esta visita */ } };

let actual = PESTANAS.includes(leer(CLAVE_PESTANA)) ? leer(CLAVE_PESTANA) : 'resumen';
let porPestanas = leer(CLAVE_MODO) !== 'todo';

export const enPestanas = () => porPestanas;
/** (Campamento 60) ¿Se ve ahora la pestaña «Gráficos»? (en «Todo junto», siempre). Lo que solo vive ahí se pinta cuando se ve. */
export const graficosVisible = () => !porPestanas || actual === 'graficos';
/** ¿Se ve ahora la pestaña de la historia? (en «Todo junto» siempre) */
export const historiaVisible = () => (porPestanas ? actual === 'historia' : historiaPedida);
// En «Todo junto» la historia no se pinta (son cientos de nodos que casi nadie mira ahí): sale, al final de la página, cuando se pide
// desde «Tu cuenta → Tu historia y medallas».
let historiaPedida = false;

/** ¿La barra flota abajo? (por pestañas; campamento 20 en el teléfono y la tablet). */
const DOCK = window.matchMedia('(max-width: 1099px)');
/** (439) En el monitor también va abajo, salvo en una ventana muy baja. */
const ISLA = window.matchMedia('(min-width: 1100px) and (min-height: 560px)');
export const enDock = () => porPestanas && (DOCK.matches || ISLA.matches);

/**
 * (Campamento 62 · 304) En escritorio, por pestañas, «Anotar compra» va al final de la barra (`#barra`, después de `<nav>`: el orden de
 * tabulación es pestañas y enseguida la acción). Antes iba en la columna derecha y cambiaba de sitio según la pestaña (y, al bajar
 * por la lista, tapaba una fila). En el teléfono, la tablet y «todo junto», en su sitio de siempre (antes de la lista). Si tenía el
 * foco, lo conserva.
 */
function colocarAnotar() {
  const a = $('anotar'), barra = $('barra'), lista = $('compras');
  const enBarra = porPestanas && !DOCK.matches;
  if (enBarra ? a.parentElement === barra : a.nextElementSibling === lista) return;
  const conFoco = document.activeElement === a;
  if (enBarra) barra.append(a); else lista.before(a);
  if (conFoco) a.focus({ preventScroll: true });
}

/**
 * (Campamento 69, pase de rareza R4) En escritorio estrecho (1100–1599 px) y por pestañas, «Pulso de la red» baja a la columna de la
 * derecha: antes era una tarjeta larga en la columna ancha junto a media página vacía. Se muda el nodo (como «Anotar»): su sitio de
 * siempre lo guarda una marca. Desde 1600 px y en «todo junto», donde siempre. Cuando aparece en la columna lateral,
 * abre la columna por encima del Mercado. «Año por año» pasa a la columna de los gráficos (ver colocarTarjetas).
 */
const MEDIA_RED = window.matchMedia('(min-width: 1100px) and (max-width: 1599px)');
let marcaRed = null;
function colocarRed() {
  const red = $('red'), vacia = $('red-vacia'), lateral = document.querySelector('.col-lateral');
  if (!red || !vacia || !lateral) return;
  const alLado = porPestanas && MEDIA_RED.matches;
  if (alLado === (red.parentElement === lateral)) return;
  const foco = document.activeElement;
  const restaurar = foco instanceof HTMLElement && red.contains(foco);
  if (alLado) {
    marcaRed ??= document.createComment('red');
    red.before(marcaRed);
    const puesto = lateral.querySelector('#mercado-valle');
    if (puesto) puesto.before(red, vacia);
    else lateral.append(red, vacia);
  } else if (marcaRed?.parentNode) marcaRed.after(red, vacia);
  document.documentElement.toggleAttribute('data-red-lado', alLado);
  if (restaurar && document.activeElement !== foco) foco.focus();
}

/**
 * (Campamento 71) Dos tarjetas cambian de columna para que ninguna pestaña quede junto a media página vacía; como «Anotar» y el nodo,
 * se mudan (el orden del documento sigue siendo el que se ve y el del teclado) y una marca les guarda su sitio de siempre:
 * - «Constancia», en escritorio, sube a la columna derecha del Resumen, bajo «Dónde están tus sats»: la izquierda era 900 px más larga
 *   que la derecha, y así las medallas ocupan su ancho entero (`html[data-const-lado]`).
 * - «Año por año», por debajo de 1600 px, va al final de la columna de los gráficos: en el teléfono quedaba detrás de «Pulso de la red»
 *   (lo tuyo, después de lo de la red) y de 1100 a 1599 px la columna derecha (años y nodo) doblaba a la izquierda. En escritorio solo
 *   se muda **si la tarjeta del nodo se ve**: sin nodo (o sin conexión con él) se queda a la derecha, que si no quedaría vacía; por eso
 *   se vuelve a mirar cada vez que la tarjeta aparece o se esconde.
 * En «todo junto», cada una en su sitio.
 */
const MEDIA_ESCRITORIO = window.matchMedia('(min-width: 1100px)'), MEDIA_ANCHA = window.matchMedia('(min-width: 1600px)');
const marcas = new Map();
function mudar(el, si, poner) {
  if (!el) return;
  const mudado = marcas.get(el)?.parentNode != null;
  if (si === mudado) return;
  // Al responder el nodo, «Año por año» puede cambiar de columna entre
  // enfocar un mes y pulsar Intro. Mover un nodo con after() le quita el foco.
  const foco = document.activeElement;
  const restaurar = foco instanceof HTMLElement && el.contains(foco);
  if (si) {
    if (!marcas.has(el)) marcas.set(el, document.createComment('71'));
    el.before(marcas.get(el));
    poner(el);
  } else { const m = marcas.get(el); m.after(el); m.remove(); }
  if (restaurar && document.activeElement !== foco) foco.focus({preventScroll:el.id !== 'rep-anios' && el.id !== 'mercado-valle'});
}
// 184 · En Resumen, cuando faltan las tarjetas de ganancia y distribución,
// el último tramo de la columna derecha queda libre junto al Diario.
// Aprovecharlo sin medir la página ni duplicar las medallas o su botón.
export function colocarMedallas() {
  const medallas = $('res-medallas'), ubicacion = $('ubicacion');
  const alLado = porPestanas && MEDIA_ESCRITORIO.matches && !$('reportes').hidden &&
    $('rep-ganancia').hidden && (ubicacion.hidden || ubicacion.classList.contains('vacia'));
  // (459) El mes va con ellas, bajo «Constancia» (las semanas y su mes): las dos columnas terminan casi a la vez.
  mudar($('balance-mes'), alLado, el => document.querySelector('.rep-const').after(el));
  if (alLado === medallas.parentElement.classList.contains('col-lateral')) return;
  mudar(medallas, alLado, el => $('capsulas').after(el));
}
/**
 * (Campamento 443) En el monitor (desde 1600 px) «Gráficos» abre con el gráfico a todo el ancho y, bajo él, «Precio de BTC al comprar»
 * junto al Observatorio; lo demás queda en dos columnas parejas. Antes el gráfico ocupaba un tercio de la pantalla y la columna derecha
 * se acababa a media página. Se mudan de verdad (el orden que se ve es el del teclado), con su marca para volver.
 */
const A_LO_ANCHO = ['vistas', 'vz-abrir', 'mercado', 'valor', 'costo-prom', 'sats-acum', 'reportes', 'ob-abrir'];
function colocarAncha() {
  const si = porPestanas && MEDIA_ANCHA.matches;
  for (const id of A_LO_ANCHO) mudar($(id), si, (el) => $('col-ancha').append(el));
  document.documentElement.toggleAttribute('data-ancha', si);
}
function colocarTarjetas() {
  const constLado = porPestanas && MEDIA_ESCRITORIO.matches;
  mudar(document.querySelector('.rep-const'), constLado, (el) => $('ubicacion').after(el));
  document.documentElement.toggleAttribute('data-const-lado', constLado);
  colocarMedallas();
  const red = $('red'), conNodo = Boolean(red && !red.hidden);
  // 372 · En escritorio el puesto aprovecha el espacio libre bajo el nodo
  // o los años. Las dos columnas conservan sus cabeceras y el mismo
  // selector mantiene el mes, el presupuesto y el foco al girar la pantalla.
  // (443) A todo el ancho, el nodo llena una columna y «Sats por dólar» encabeza la otra; sin nodo, el puesto se queda a la izquierda.
  const ancha = porPestanas && MEDIA_ANCHA.matches;
  mudar($('spd'), ancha && conNodo, (el) => document.querySelector('.col-lateral').prepend(el));
  mudar($('mercado-valle'), porPestanas && MEDIA_ESCRITORIO.matches && (!ancha || conNodo), el => document.querySelector('.col-lateral').append(el));
  colocarAncha();
  mudar($('rep-anios'), porPestanas && !MEDIA_ANCHA.matches && (conNodo || !MEDIA_ESCRITORIO.matches), (el) => $('reportes').after(el));
}
if ($('red')) new MutationObserver(colocarTarjetas).observe($('red'), { attributes: true, attributeFilter: ['hidden'] });

/**
 * (Campamento 68) El farol del dock: la píldora encendida detrás del dibujo de la pestaña activa. Se mide el centro del dibujo (vale con
 * columnas desiguales: el hueco de «Anotar», el modo compacto, quien solo mira) y se deja en `--ind-x`; el CSS lo mueve con `transform`.
 * La primera vez se coloca sin transición (`data-ind` pasa a «vivo» en el cuadro siguiente).
 */
function colocarIndicador() {
  const nav = $('pestanas'), ico = nav.querySelector('[aria-current="true"] .pe-ico');
  if (!ico || !enDock()) return;
  const n = nav.getBoundingClientRect(), r = ico.getBoundingClientRect();
  if (!n.width || !r.width) return;
  const x = Math.round((r.left + r.width / 2 - n.left) * 2) / 2;
  const ancho = ico.closest('button').offsetWidth;
  ponerFarolero(nav);
  // El farolero mira hacia donde va y anda mientras llega (el CSS le da el paso; aquí solo se dice hacia dónde y cuánto dura).
  if (cambio && indX != null && Math.abs(x - indX) > 4 && nav.dataset.ind === 'vivo') {
    nav.dataset.mira = x < indX ? 'izq' : 'der';
    nav.dataset.anda = '';
    clearTimeout(andaT);
    andaT = setTimeout(() => delete nav.dataset.anda, MS_ANDA);
  }
  cambio = false;
  indX = x;
  nav.style.setProperty('--ind-ancho', `${ancho}px`);
  nav.style.setProperty('--ind-x', `${x}px`);
  if (!nav.dataset.ind) { nav.dataset.ind = '1'; requestAnimationFrame(() => { nav.dataset.ind = 'vivo'; }); }
  colocarInvita();
}
/**
 * (Campamentos 69 y 440) El farolero: un osito con su farol, asomado al canto de la barra, que camina hasta la pestaña que tocas; la luz del
 * farol es la píldora del 68, que ahora llega con él. Decorativo (la pestaña activa la dice `aria-current`): va al final de la barra,
 * fuera del flujo, y no se toca. Se dibuja una sola vez; el ancla del dibujo (su farol) queda sobre el centro del dibujo de la pestaña.
 */
const MS_ANDA = 560;
let indX = null, andaT = 0, cambio = false; // `cambio`: solo anda cuando cambias de pestaña (no si la barra se reacomoda)
function ponerFarolero(nav) {
  if (nav.querySelector('.pe-oso')) return;
  const caja = document.createElement('i');
  caja.className = 'pe-oso'; caja.setAttribute('aria-hidden', 'true');
  // (440) Es un retrato en 3D: `farolero.webp` lleva sus veinte cuadros en fila (quieto, parpadea, mira, ocho pasos y ocho de saludo;
  // salen de `valle3d/retratos.mjs`). El CSS corre la tira detrás de una ventana del ancho de un cuadro: solo `transform`.
  caja.innerHTML = '<i class="pe-oso-g"><i class="pe-oso-v"><i class="pe-oso-tira"></i></i><i class="oso-llama"></i></i>';
  nav.append(caja);
}
/**
 * (Campamento 69, idea 3) La primera vez: con el libro sin compras, a quien anota el farolero lo espera junto a «Anotar», alzando su
 * farol hacia el botón (la luz de la pestaña activa se queda en su sitio). Se va a su pestaña en cuanto hay una compra. `--inv-x` es
 * dónde cae su farol: pegado al borde izquierdo del botón, sin taparlo.
 */
let invita = false;
export function invitarAnotar(si) {
  invita = Boolean(si);
  colocarInvita();
}
function colocarInvita() {
  const nav = $('pestanas'), a = $('anotar');
  const cabe = invita && enDock() && !a.hidden;
  // Con compras o sin botón, el farolero no necesita medir la barra al repintar el saldo.
  const n = cabe ? nav.getBoundingClientRect() : null;
  const r = cabe ? a.getBoundingClientRect() : null;
  if (!r?.width || !n?.width) { if ('invita' in nav.dataset) { delete nav.dataset.invita; cambio = true; } return; }
  ponerFarolero(nav);
  nav.style.setProperty('--inv-x', `${Math.round(r.left - n.left + 3 - nav.querySelector('.pe-oso-g').offsetWidth * 0.18)}px`);
  nav.dataset.invita = '';
}
let turnoEntrada = 0;
/** (Campamento 68) Lo que llega al cambiar de pestaña entra desde su lado (el CSS lo anima según los efectos; aquí solo se dice de dónde). */
function entrar(de, a) {
  const cuerpo = $('principal');
  cuerpo.dataset.entra = PESTANAS.indexOf(a) < PESTANAS.indexOf(de) ? 'izq' : 'der';
  const turno = ++turnoEntrada;
  window.libroEfectos.alTerminar(cuerpo, ['pe-entra','pe-saludo','cota-llega'], () => {
    if (turno === turnoEntrada) delete cuerpo.dataset.entra;
  });
}

function aplicar() {
  const cuerpo = $('principal');
  if (porPestanas) cuerpo.dataset.pestana = actual; else delete cuerpo.dataset.pestana;
  document.documentElement.toggleAttribute('data-pestanas', porPestanas);
  $('pestanas').hidden = !porPestanas;
  $('historia').hidden = !porPestanas && !historiaPedida; // con pestañas, el CSS la esconde cuando no es su turno
  for (const b of $('pestanas').querySelectorAll('button')) {
    if (b.dataset.pestana === actual) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  }
  colocarAnotar();
  colocarRed();
  colocarTarjetas();
  if (enDock()) ponerFarolero($('pestanas'));
  if (!$('principal').inert || !('ResizeObserver' in window)) solicitarIndicador();
  if (graficosVisible()) document.dispatchEvent(new Event('libro:mostrar-graficos'));
  if (!porPestanas || actual === 'movimientos') document.dispatchEvent(new Event('libro:mostrar-movimientos'));
  if (historiaVisible()) refrescarHistoria();
}

/** Cambia de pestaña. Con `desplazar` trae la sección elegida hasta la barra. */
export function irAPestana(cual, { desplazar = true } = {}) {
  if (!PESTANAS.includes(cual)) return;
  if (porPestanas && cual !== actual) { entrar(actual, cual); cambio = true; }
  if (!porPestanas && cual === 'historia') historiaPedida = true;
  actual = cual;
  guardar(CLAVE_PESTANA, cual === 'resumen' ? null : cual);
  aplicar();
  document.dispatchEvent(new CustomEvent('libro:pestana', { detail: { pestana: cual } })); // quien lee en voz alta (el Diario) se calla
  if (desplazar && porPestanas) subirAlInicio();
}

/**
 * (Campamento 24) Para la prueba de «Medir este aparato»: enseña una pestaña un rato sin recordarla, sin moverse y sin avisar a nadie
 * (no es una visita). Devuelve cómo volver a la de antes. En «Todo junto» no cambia nada.
 */
export function verPestanaUnRato(cual) {
  const antes = actual;
  if (!porPestanas || cual === actual || !PESTANAS.includes(cual)) return () => {};
  actual = cual;
  aplicar();
  return () => { actual = antes; aplicar(); };
}

DOCK.addEventListener('change', colocarAnotar);
ISLA.addEventListener('change', () => solicitarIndicador());
MEDIA_RED.addEventListener('change', colocarRed);
MEDIA_ESCRITORIO.addEventListener('change', colocarTarjetas);
MEDIA_ANCHA.addEventListener('change', colocarTarjetas);
// El farol sigue a su pestaña si la barra o sus casillas cambian de ancho (girar el teléfono, la letra, el hueco de «Anotar» que
// llega con la cuenta, la fuente que termina de cargar): se miran la barra y cada pestaña.
let solicitudIndicador=0;
function solicitarIndicador(){
  if(solicitudIndicador)return;
  solicitudIndicador=requestAnimationFrame(()=>{
    solicitudIndicador=0;
    colocarIndicador();
  });
}
if ('ResizeObserver' in window) {
  // Al resolver los tamaños ya están calculados el centro de la pestaña
  // y el hueco de Anotar. Aprovechar ese cuadro antes de que cambie la
  // escena. El farol es absoluto y no altera las cajas que se observan.
  const ro = new ResizeObserver(() => {
    if (solicitudIndicador) return;
    colocarIndicador();
  });
  for (const e of [$('pestanas'), ...$('pestanas').children]) ro.observe(e);
}

// Cuatro marcapáginas en memoria. Solo la barra y el gesto los usan.
// Los atajos a una compra o a una medalla tienen su propio destino.
const lecturas = new Map();
// La mini-cabecera ya incluye el área segura y el tamaño de letra.
// Usar el mismo borde al entrar y al recuperar el punto de lectura.
function altoCabecera() {
  return $('minicab').offsetHeight || 48;
}
function recordarLectura() {
  const margen = enDock() ? altoCabecera() : 132;
  const principal = $('principal');
  const desde = margen - principal.getBoundingClientRect().top;
  if (desde <= 88) {
    lecturas.delete(actual);
    return;
  }
  // Al girar el teléfono una tarjeta puede cambiar de columna o crecer.
  // Preferir la que se estaba leyendo. La distancia al comienzo sirve
  // de respaldo si desapareció o si se ha movido el contenido.
  let punto = null, distancia = Infinity;
  for (const el of principal.querySelectorAll(`[data-p="${actual}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.height < 8 || r.bottom < margen || r.top > innerHeight) continue;
    const diferencia = Math.abs(r.top - margen);
    if (diferencia < distancia) {
      punto = { el, desplazamiento: r.top - margen };
      distancia = diferencia;
    }
  }
  lecturas.set(actual, { desde, punto });
}

function cambiarVista(cual, gesto = false) {
  recordarLectura();
  const marca = lecturas.get(cual);
  const foco = document.activeElement;
  const darFoco = gesto && (foco?.closest('[data-p]') || $('pestanas').contains(foco));
  irAPestana(cual, { desplazar: !marca });
  if (darFoco) $('pestanas').querySelector('[aria-current]')?.focus({preventScroll:true});
  if (!marca || actual !== cual) return;
  const margen = enDock() ? altoCabecera() : 132;
  const { punto, desde } = marca;
  const r = punto?.el.getBoundingClientRect();
  const recorrido = r?.height && punto.el.dataset.p === actual
    ? r.top - Math.max(punto.desplazamiento, 8 - r.height)
    : $('principal').getBoundingClientRect().top + desde;
  // Recolocar antes de que se dibuje la nueva página. La animación de
  // entrada sigue la dirección del cambio y respeta el nivel de efectos.
  window.scrollBy({top:recorrido - margen, behavior:'instant'});
}

/** La barra puede ser pegajosa (no sirve para saber hasta dónde se bajó): se compara con el inicio natural del cuerpo. */
function subirAlInicio() {
  const arriba = $('principal').getBoundingClientRect().top;
  // En el dock, la barra está abajo y no marca dónde empieza el contenido: la pestaña nueva se enseña desde su principio (bajo la
  // mini-cabecera), también si se estaba arriba del todo (si no, tocar «Gráficos» no cambiaría nada a la vista).
  if (enDock()) {
    if (ISLA.matches && actual === 'resumen' && arriba > 0) return; // desde el valle, el Resumen ya es lo que se ve
    const destino = Math.max(0, Math.round(window.scrollY + arriba - altoCabecera()));
    if (Math.abs(destino - window.scrollY) > 2) window.scrollTo({ top: destino, behavior: reducido() ? 'auto' : 'smooth' });
    return;
  }
  // Se deja un margen arriba: al bajar sale la mini-cabecera y la barra (pegajosa) se coloca bajo ella; sin ese margen la barra
  // quedaba unos píxeles encima del primer título de la pestaña.
  // También desde la portada, donde solo asoma la barra y la curva queda fuera de la pantalla.
  if (arriba < 0 || (actual !== 'resumen' && arriba > 72)) window.scrollTo({ top: window.scrollY + arriba - 36, behavior: reducido() ? 'auto' : 'smooth' });
}

/** «Tu historia y medallas» de «Tu cuenta»: lleva a la pestaña (o, en «Todo junto», baja hasta la sección). */
export function verHistoria() {
  if (porPestanas) {
    irAPestana('historia', { desplazar: false });
    const arriba = $('principal').getBoundingClientRect().top;
    window.scrollTo({ top: Math.max(0, window.scrollY + arriba - (enDock() ? altoCabecera() : 0)), behavior: reducido() ? 'auto' : 'smooth' }); // en el dock, bajo la mini-cabecera
  } else {
    historiaPedida = true;
    $('historia').hidden = false;
    refrescarHistoria();
    $('historia').scrollIntoView({ block: 'start', behavior: reducido() ? 'auto' : 'smooth' });
  }
}

export function fijarModoPestanas(si) {
  if (si !== porPestanas) lecturas.clear();
  porPestanas = si;
  guardar(CLAVE_MODO, si ? null : 'todo');
  aplicar();
  document.dispatchEvent(new CustomEvent('libro:pestana', { detail: { pestana: si ? actual : null } }));
}
export const etiquetaModo = () => `Pantalla: ${porPestanas ? 'por pestañas' : 'todo junto'}`;

$('pestanas').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-pestana]');
  if (b && b.dataset.pestana !== actual) cambiarVista(b.dataset.pestana);
  // En el dock, tocar la pestaña en la que ya estás sube hasta arriba del todo (la escena), como en las apps.
  else if (b && enDock() && window.scrollY > 0) window.scrollTo({ top: 0, behavior: reducido() ? 'auto' : 'smooth' });
});
// El menú es fijo en el móvil y pegajoso en escritorio. Al mover solo
// el foco debe quedarse en su lugar, sin centrar el botón en la página.
$('pestanas').addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const i = PESTANAS.indexOf(document.activeElement?.dataset?.pestana);
  if (i < 0) return;
  const n = PESTANAS.length;
  const destino = { ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n, Home:0, End:n-1 }[e.key];
  if (!Number.isInteger(destino)) return;
  e.preventDefault();
  $('pestanas').querySelectorAll('button[data-pestana]')[destino].focus({preventScroll:true});
});
/**
 * (Campamento 69 · 29) Deslizar entre pestañas con el dedo, en el dock. Escuchas pasivas (el desplazamiento vertical sigue siendo el
 * del navegador): el gesto solo se toma cuando es claramente horizontal, y lo que hay a la vista acompaña al dedo con resistencia
 * (solo `transform`, por `--arr`; nunca se pintan dos pestañas a la vez: se arrastra, se suelta y entonces se cambia). No empieza en
 * los bordes de la pantalla (el gesto de «atrás» del sistema), ni sobre un campo, ni sobre algo que ya se desliza de lado o tiene su
 * propio gesto (una fila deslizable, una tabla ancha, el gráfico). Las pestañas de abajo siguen siendo el camino de siempre.
 */
const cuerpoG = $('principal');
let gesto = null, sueltaT = 0;
const soltarArrastre = () => {
  if (!('arrastra' in cuerpoG.dataset)) return;
  delete cuerpoG.dataset.arrastra;
  cuerpoG.dataset.suelta = '';
  cuerpoG.style.removeProperty('--arr');
  delete $('pestanas').dataset.arrastra; $('pestanas').style.removeProperty('--ind-arr'); // (78) la luz y el osito vuelven a su pestaña (o siguen a la nueva)
  clearTimeout(sueltaT);
  sueltaT = setTimeout(() => delete cuerpoG.dataset.suelta, 220);
};
cuerpoG.addEventListener('touchstart', (e) => {
  gesto = null;
  if (!enDock() || e.touches.length !== 1 || document.querySelector('dialog[open], .hoja.abierta')) return;
  const t = e.touches[0];
  if (t.clientX < 24 || t.clientX > window.innerWidth - 24) return;
  for (let el = e.target; el && el !== cuerpoG; el = el.parentElement) {
    if (el.matches?.('input, textarea, select, [contenteditable], [data-no-desliza]')) return;
    const c = getComputedStyle(el);
    if (c.touchAction !== 'auto' || (/auto|scroll/.test(c.overflowX) && el.scrollWidth > el.clientWidth + 4)) return;
  }
  gesto = { x: t.clientX, y: t.clientY, t: e.timeStamp, dx: 0, activo: false };
}, { passive: true });
cuerpoG.addEventListener('touchmove', (e) => {
  if (!gesto) return;
  if (e.touches.length !== 1) { gesto = null; soltarArrastre(); return; }
  const t = e.touches[0], dx = t.clientX - gesto.x, dy = t.clientY - gesto.y;
  if (!gesto.activo) {
    if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { gesto = null; return; } // es un desplazamiento: no se toca
    if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
    gesto.activo = true;
    clearTimeout(sueltaT); delete cuerpoG.dataset.suelta;
    cuerpoG.dataset.arrastra = '';
  }
  gesto.dx = dx;
  const i = PESTANAS.indexOf(actual), hay = dx < 0 ? i < PESTANAS.length - 1 : i > 0;
  if (!reducido()) cuerpoG.style.setProperty('--arr', `${Math.round(Math.max(-96, Math.min(96, dx * (hay ? 0.36 : 0.1))))}px`);
  // (Campamento 69, idea 78) La luz del dock y el osito siguen al dedo hacia la pestaña a la que vas (solo `transform`, sin medir nada).
  if (!reducido()) { const nav = $('pestanas'); nav.dataset.arrastra = ''; nav.style.setProperty('--ind-arr', `${hay ? Math.round(Math.max(-40, Math.min(40, -dx * 0.24))) : 0}px`); }
}, { passive: true });
const finGesto = (e) => {
  const g = gesto;
  gesto = null;
  if (!g?.activo) return;
  soltarArrastre();
  if (e.type === 'touchcancel') return;
  const i = PESTANAS.indexOf(actual), a = i + (g.dx < 0 ? 1 : -1), rapido = Math.abs(g.dx) / Math.max(1, e.timeStamp - g.t) > 0.45;
  if (a >= 0 && a < PESTANAS.length && (Math.abs(g.dx) > 64 || (rapido && Math.abs(g.dx) > 28))) cambiarVista(PESTANAS[a], true);
};
cuerpoG.addEventListener('touchend', finGesto, { passive: true });
cuerpoG.addEventListener('touchcancel', finGesto, { passive: true });


// Solo preferencias del aparato, con lista cerrada. Los nombres salen de
// los cinco controles, nunca de una respuesta del servidor ni del libro.
function prepararTarjetas() {
  const clave = 'libro.tarjetas';
  const controles = [...$('rt-panel').querySelectorAll('input')];
  const ocultas = new Set((leer(clave) || '').split(','));
  for (const c of controles) c.checked = !ocultas.has(c.value);
  const panel = $('rt-panel'), boton = $('rt-abrir');
  const enCompacto = c => c.value === 'rep-ganancia';
  const texto = $('rt-aviso').textContent;

  function reflejar(guardarCambio) {
    const omitidas = [];
    for (const c of controles) {
      $(c.value).toggleAttribute('data-omitida', !c.checked);
      if (!c.checked) omitidas.push(c.value);
    }
    $('rt-todas').setAttribute('aria-pressed', String(!omitidas.length));
    $('rt-compacto').setAttribute('aria-pressed', String(controles.every(c => c.checked === enCompacto(c))));
    if (!guardarCambio) return;
    const valor = omitidas.length ? omitidas.join(',') : null;
    guardar(clave, valor);
    $('rt-aviso').textContent = leer(clave) === valor ? texto : 'El cambio solo durará esta visita.';
    colocarMedallas();
  }
  function cambiar(todo) {
    // El panel está tras las tarjetas. Mantener el mando bajo el dedo,
    // incluso en los navegadores que no anclan el foco al quitar contenido.
    const y = panel.getBoundingClientRect().top;
    if (todo != null) for (const c of controles) c.checked = todo || enCompacto(c);
    reflejar(true);
    window.scrollBy({top: panel.getBoundingClientRect().top - y, behavior: 'instant'});
  }
  function desplegar(abrir) {
    panel.hidden = !abrir;
    boton.setAttribute('aria-expanded', String(abrir));
    if (abrir) boton.scrollIntoView({block:'start',behavior:'instant'});
  }
  boton.addEventListener('click', () => desplegar(panel.hidden));
  panel.addEventListener('change', () => cambiar(null));
  $('rt-compacto').addEventListener('click', () => cambiar(false));
  $('rt-todas').addEventListener('click', () => cambiar(true));
  boton.closest('footer').addEventListener('keydown', e => {
    if (e.key !== 'Escape' || panel.hidden) return;
    e.stopPropagation();
    desplegar(false);
    boton.focus({preventScroll:true});
  });
  $('rt-volver').addEventListener('click', () => {
    desplegar(false);
    const destino = $('tramo').hidden ? $('principal') : $('t-tramo');
    destino.focus({preventScroll:true});
    subirAlInicio();
  });
  reflejar(false);
}
prepararTarjetas();

$('res-historia').addEventListener('click', () => { irAPestana('historia'); verMedallas(); }); // con sus medallas abiertas (campamento 20)
aplicar();
