import { leerCuenta } from './apertura.js';
import { abrirVisitas } from './privacidad.js';
import { usdMovimiento, satsConUnidad, unidadSats, cumpleHoy, entero, fechaLarga, haceRato, hoyISO, nombreHito, nombreWallet, primeraCompra, saludoTalDia, sumarDias, talDiaComoHoy, textoCumple, textoMeta, usd0 } from './lib.js';
import { montarAvisos } from './avisos.js';
import { cambiosPendientes, mostrarCambios, ultimoCambio } from './cambios.js';
import { fijarSonido, sonar, sonidoActivo } from './sonido.js';
import { enTV, entrarTV, fijarTeleDuerme, historiaEnTele, teleDuermeActiva } from './tv.js';
import { pintarSesiones, vigilarCompartida } from './sesiones.js';
import { abrirInvitacion, guardarInvitacion } from './invitar.js';
import { pintarEnlaces } from './enlaces.js';
import { pintarWallets } from './wallets.js';
import { pintarSistema } from './sistema.js';
import { enMedir } from './medir.js';
import { etiquetaModo, fijarModoPestanas, enPestanas, verHistoria } from './pestanas.js';
import { actualizarMarca, retomarAlbum } from './historia.js';
import { abrirCumple, etiquetaCumple } from './cumple.js';
import { abrirMontana, etiquetaMontana } from './bautizo.js';
import { avatar, ico } from './iconos.js';
import { OSITOS } from './ositos-familia.js';
import { osito } from './ositos.js';
import { LISTOS, MAPAS } from './mapa.js';
import { fijarValleSiguePrecio, valleSiguePrecio } from './montana.js';
import { avisar } from './avisar.js';
import { $, R, S, ajustarRol, api, vozLibro } from './estado.js';
import { trazoCuenta } from './arte-cuenta.js';
import { accionAcceso, prepararAccesos, sincronizarAccesos } from './accesos-cuenta.js';
import { abrirRuta } from './ruta.js';
import { abrirPueblo } from './puertas.js';
import { conAmbiente, sinMovimiento } from './movimiento.js';
import { esperaSolas, fijarSolas, fijarTresD, tresD } from './tresd.js';
import { novedadesMostradas } from './novedades.js';
import { atajosActivos, fijarAtajos } from './atajos.js';
import { cumpleDeHoy, fijarTituloConSaldo, pintar, tituloConSaldo } from './pintar.js';

let avisosOfrecidos = false; // la oferta de avisos sale una sola vez por visita (y una por dispositivo, ver avisos.js)
// ---------------------------------------------------------------- arranque
// ------------------------------------------------------------------ cuenta
const dfAudit = new Intl.DateTimeFormat('es-SV', { timeZone: 'America/El_Salvador', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const dCuenta = $('d-cuenta');
let filaQueAbrio = null; // (Campamento 62) la fila del menú que abrió una vista: al volver, el foco regresa a ella
let grupo = null, filaGrupo = null; // (441) el grupo de ajustes abierto y el botón que lo abrió
const TITULO_GRUPO = { apariencia: 'Apariencia', aparato: 'Este aparato', libro: 'El libro y el pueblo', seguridad: 'Seguridad y datos', tele: 'La tele' };
/** Sin tildes ni mayúsculas: «música» se encuentra con «musica». */
const llano = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/**
 * (441) El menú tiene tres caras: la portada con los grupos, un grupo por dentro y lo que encuentra el buscador. Las filas son siempre las
 * mismas; aquí solo se decide cuáles se ven. `hidden` en una fila sigue siendo «esta cuenta no la usa»; el buscador marca `data-fuera`.
 */
function caraDelMenu() {
  const busca = grupo ? [] : llano($('dc-busca').value).split(/\s+/).filter(Boolean), buscando = busca.length > 0;
  $('dc-inicio').hidden = Boolean(grupo);
  $('dc-quien').hidden = $('dc-accesos').hidden = buscando;
  $('dc-sec-salir').hidden = Boolean(grupo) || buscando;
  $('dc-lista').hidden = !grupo && !buscando;
  const hallada = (b, de) => !buscando || busca.every((p) => llano(`${b.textContent} ${b.dataset.busca ?? ''} ${de}`).includes(p));
  let n = 0;
  for (const sec of $('dc-lista').children) {
    let suyas = 0;
    for (const b of sec.children) {
      if (!b.matches('button, .dc-op')) continue;
      const va = hallada(b, TITULO_GRUPO[sec.dataset.de]);
      b.toggleAttribute('data-fuera', !va);
      if (va && !b.hidden) suyas++;
    }
    sec.hidden = buscando ? !suyas : sec.dataset.de !== grupo;
    n += buscando ? suyas : 0;
  }
  // Avisos tiene su propia vista: mientras se busca, su botón es una fila más.
  for (const b of $('dc-grupos').children) {
    const va = !buscando || (b.id === 'dc-avisos-btn' && hallada(b, 'avisos'));
    b.toggleAttribute('data-fuera', !va);
    n += buscando && va ? 1 : 0;
  }
  $('dc-grupos').hidden = buscando && !$('dc-grupos').querySelector(':scope > :not([data-fuera])');
  $('dc-nada').textContent = !buscando ? '' : n ? `${n} ${n === 1 ? 'ajuste' : 'ajustes'}` : 'Ningún ajuste con esas palabras.';
}
$('dc-busca').addEventListener('input', caraDelMenu);
function vistaCuenta(cual) {
  // (Campamento 62) La cabecera pegada arriba: el título en el menú; en las vistas de dentro, «‹ Tu cuenta». «Cerrar», siempre.
  // Aquí y no en `irA`: `abrirSistema()` entra directo en una vista. Cada vista empieza desde arriba.
  if (cual !== 'menu') {
    const id = { clave: 'f-clave', historial: 'dc-hist' }[cual] ?? `dc-${cual}`;
    const titulo = $(id).querySelector('h2');
    if (titulo && !titulo.querySelector('.dc-trazo')) titulo.insertAdjacentHTML('afterbegin',trazoCuenta(cual));
    if (cual === 'sistema' && !$('dc-previa').querySelector('svg')) {
      const dibujos = {
        compra:ico('sumar'), paso:trazoCuenta('montana'), etapa:ico('cima-alcanzada'),
        hito:trazoCuenta('novedades'), epico:ico('monedas'), constancia:ico('fecha'),
        halving:trazoCuenta('halving'), millon:trazoCuenta('millon'),
      };
      for (const b of $('dc-previa').querySelectorAll('[data-previa]')) {
        b.insertAdjacentHTML('afterbegin', dibujos[b.dataset.previa] ?? '');
      }
    }
    if (cual === 'datos') {
      for (const b of $('dc-datos').querySelectorAll('.enlace-boton')) {
        if (!b.querySelector('.dc-trazo')) b.insertAdjacentHTML('afterbegin',trazoCuenta(b.id === 'dd-zip' ? 'archivo' : b.htmlFor ? 'importar' : 'exportar'));
      }
    }
  }
  if (cual === 'menu') caraDelMenu();
  // «‹ Tu cuenta», o «‹ Seguridad y datos» si la vista se abrió desde un grupo.
  const dentro = cual !== 'menu' || grupo;
  $('dc-t').hidden = Boolean(dentro);
  $('dc-volver').hidden = !dentro;
  $('dc-volver-a').textContent = cual !== 'menu' && grupo ? TITULO_GRUPO[grupo] : 'Tu cuenta';
  dCuenta.toggleAttribute('data-inicio', !dentro);
  dCuenta.scrollTop = 0;
  $('dc-menu').hidden = cual !== 'menu';
  $('f-clave').hidden = cual !== 'clave';
  $('dc-hist').hidden = cual !== 'historial';
  $('dc-avisos').hidden = cual !== 'avisos';
  $('dc-datos').hidden = cual !== 'datos';
  $('dc-sistema').hidden = cual !== 'sistema';
  $('dc-sesiones').hidden = cual !== 'sesiones';
  $('dc-enlaces').hidden = cual !== 'enlaces';
  $('dc-invitar').hidden = cual !== 'invitar';
  if (cual !== 'invitar') guardarInvitacion();
}
/**
 * Cambia de vista dentro de «Tu cuenta»: lo nuevo entra por la derecha y, al volver (`va = 'sale'`), por la izquierda. `despues` corre
 * cuando la vista ya está a la vista. (441) Sin la transición nativa: fotografiaba la página entera y paraba el valle, que sigue vivo detrás.
 */
// (Campamento 62) Al entrar en una vista sin un campo que pida el foco, el foco va a «‹ Tu cuenta» (la fila que se tocó ya no se ve).
function irA(cual, despues, va = 'entra') {
  delete dCuenta.dataset.va;
  vistaCuenta(cual);
  void dCuenta.offsetWidth; // que la animación empiece de nuevo aunque se repita el sentido
  dCuenta.dataset.va = va;
  despues?.();
  const f = document.activeElement; // la fila tocada sigue «enfocada» hasta que el navegador note que se escondió
  if (!$('dc-volver').hidden && (!f || f === document.body || !dCuenta.contains(f) || f.closest('[hidden]'))) $('dc-volver').focus();
}
/** (Campamento 24) «Ver en Estado del sistema» tras medir este aparato: «Tu cuenta» abierta directo en esa vista. */
export function abrirSistema() {
  $('cuenta-btn').click();
  grupo = 'seguridad';
  vistaCuenta('sistema');
  pintarSistema();
}
/** El avatar de la persona y su texto (con `textContent`: el nombre nunca se interpreta como HTML). */
function conAvatar(el, nombre, texto, opciones) {
  el.innerHTML = avatar(nombre, opciones);
  const t = document.createElement('span');
  t.textContent = texto;
  el.append(t);
}
// El nombre accesible del botón de la cuenta es su texto visible más una aclaración en `.sr` (con `aria-label` axe marca
// `label-content-name-mismatch`).
const aclararCuenta = () => $('cuenta-btn').insertAdjacentHTML('beforeend', '<span class="sr"> (tu cuenta)</span>');
export async function cargarYo() {
  try {
    const yo = await leerCuenta();
    vigilarCompartida(yo);
    Object.assign(S, { usuario: yo.usuario, rol: yo.rol, visto: yo.visto ?? null, cambios: yo.cambios ?? null });
    S.plan = yo.plan ?? null;
    S.espacioLectura = yo.espacio_lectura ?? null;
    S.borradores = yo.borradores ?? null;
    S.familia = yo.familia ?? null; // el valle (campamento 22): cuántas cuentas hay y sus iniciales, sin nombres
    document.body.dataset.rol = yo.rol;
    document.body.dataset.mant = yo.mantenimiento ? '1' : ''; // modo solo lectura de emergencia (SOLO_LECTURA=1 en el servidor)
    $('mant').hidden = !yo.mantenimiento;
    // (Campamento 27) El grande duerme junto al aviso: el libro descansa un rato (una vez: el dibujo no cambia).
    if (yo.mantenimiento && !$('mant').querySelector('.oso-ilu')) $('mant').insertAdjacentHTML('afterbegin', osito('duerme', { tam: 52, cumple: cumpleDeHoy() }));
    // ¿Flota el botón «Anotar» en este dispositivo? El CSS lo usa para el alto de la escena (campamento 17). El rol se recuerda
    // (`libro.rol`) para que la próxima vez la escena salga ya con su alto (efectos.js). Solo es una pista de diseño: no da permisos.
    ajustarRol(yo);
    try { localStorage.setItem('libro.rol', yo.rol === 'admin' ? 'admin' : 'lector'); } catch { /* vale para esta visita */ }
    conAvatar($('cuenta-btn'), yo.usuario, yo.usuario);
    aclararCuenta();
    $('cuenta-btn').hidden = false;
    S.cumple = yo.cumple ?? null;
    pintarSaludo(yo.usuario);
    conAvatar($('dc-quien'), yo.usuario, yo.usuario, { grande: true });
    const rol = document.createElement('small');
    rol.textContent = yo.rol === 'admin' ? 'administrador' : 'solo lectura';
    $('dc-quien').lastElementChild.insertAdjacentHTML('beforeend', '<span class="dc-separa"> · </span>');
    $('dc-quien').lastElementChild.append(rol);
    $('dc-quien').insertAdjacentHTML('beforeend', '<i class="dc-tu" aria-hidden="true"><i></i></i>'); // «Tú», el del valle, saluda desde la portada
    $('dc-r-seguridad').textContent = yo.rol === 'admin' ? 'Contraseña, sesiones y respaldo' : 'Contraseña y sesiones';

    $('dc-historial').hidden = yo.rol !== 'admin';
    $('dc-datos-btn').hidden = yo.rol !== 'admin';
    $('dc-sistema-btn').hidden = yo.rol !== 'admin';
    $('dc-enlaces-btn').hidden = yo.rol !== 'admin';
    $('dc-invitar-btn').hidden = yo.rol !== 'admin';
    $('dc-montana').hidden = yo.rol !== 'admin'; // bautizar la montaña: solo quien anota
    $('fc-usuario').value = yo.usuario;
    pintar();
  } catch { /* el 401 ya redirige; si falla la red, la app sigue en solo lectura */ }
}
/**
 * (695) El saludo solo sale el día que dice algo; tu nombre ya está al lado, en el botón de la cuenta. El día de tu cumpleaños, «Feliz cumpleaños»
 * (campamento 15B). (Campamento 23) Un día como hoy en que el libro llegó a un campamento o a una etapa, hace uno o más años, lo recuerda («Daf3r, hoy
 * hace un año llegaste a 1M sats»): uno por día, el más grande (`lib.talDiaComoHoy`). El cumpleaños gana; el día de la primera compra ya tiene su aviso
 * (`pintarDelDia`). Se mira cada 5 minutos y al volver a la pestaña. `pintar()` lo llama al llegar las compras con `forzar: false`: así no mide nada en
 * cada repintado del precio si el saludo no cambió.
 */
let nombreSaludo = '', formasSaludo = [], claveSaludo = '', primeraMedida = 'ResizeObserver' in window;
export function pintarSaludo(nombre = nombreSaludo, { forzar = true } = {}) {
  nombreSaludo = nombre;
  const cielo = window.libroCielo;
  if (!cielo || !nombre) return;
  const dia = cielo.dia();
  const cumple = S.cumple && cumpleHoy([{ nombre, cumple: S.cumple }], dia).length;
  const tal = !cumple && S.cargado && R?.camino ? talDiaComoHoy(R.camino, dia, primeraCompra(S.compras)) : null;
  const formas = cumple ? [textoCumple(nombre)]
    : tal ? saludoTalDia(tal, nombre, vozLibro()) : [];
  const clave = formas.join('|');
  if (!forzar && clave === claveSaludo) return;
  claveSaludo = clave;
  formasSaludo = formas;
  if (!formas.length) {
    $('saludo').hidden = true;
    $('saludo').textContent = '';
    return;
  }
  // Antes de la primera medida, el observador de la cabecera ya va a
  // comprobar el encaje. Escribir el saludo no requiere forzar todo el
  // diseño del libro entre la cabecera y el resto de la cuenta.
  if (primeraMedida) {
    $('saludo').textContent = formas[0];
    $('saludo').hidden = false;
  } else encajarSaludo();
}
/**
 * Si la marca y el botón de la cuenta no caben en un renglón (teléfonos de 360 px, letra grande, un nombre largo), el saludo baja
 * un renglón y caía encima del rótulo del saldo. En ese caso no se enseña (el nombre ya está en el botón de la cuenta). Se mide en
 * el mismo fotograma (mostrar, leer, decidir): no parpadea. Se revisa al cambiar el tamaño de la cabecera.
 * (Campamento 23) Un día como hoy hay varias formas. Se enseña la más larga que cabe en su renglón.
 * Si la cotización deja poco espacio incluso para la más corta, el aniversario sigue en el Diario. No cambiar de mensaje
 * cada vez que se actualiza la hora del precio.
 */
function encajarSaludo() {
  const s = $('saludo'), k = $('t-saldo');
  s.hidden = false;
  // Si solo hay una forma, basta medir el saludo después de escribirlo.
  const lh = formasSaludo.length > 1 ? Number.parseFloat(getComputedStyle(s).lineHeight) || 20 : 0;
  for (const t of formasSaludo.slice(0, -1)) {
    s.textContent = t;
    const r = s.getBoundingClientRect();
    if (r.height <= lh * 1.5 && s.scrollWidth <= s.clientWidth + 1 && r.bottom <= k.getBoundingClientRect().top + 2) return;
  }
  const corto = formasSaludo.at(-1);
  if (s.textContent !== corto) s.textContent = corto;
  // En horizontal el saludo cede espacio a la cuenta sin pasar a otra línea.
  if (s.getBoundingClientRect().bottom > k.getBoundingClientRect().top + 2 || s.scrollWidth > s.clientWidth + 1) s.hidden = true;
}
// Mostrar u ocultar el saludo cambia la altura de la misma cabecera
// observada. Dejar el ajuste para el cuadro siguiente evita que WebKit
// pierda avisos al pasar de Resumen a Gráficos con la letra grande.
let ajusteSaludo = 0;
if ('ResizeObserver' in window) {
  const espacio = new ResizeObserver(() => {
    primeraMedida = false;
    if (!formasSaludo.length || ajusteSaludo) return; // casi todos los días no hay saludo y no se mide nada
    ajusteSaludo = requestAnimationFrame(() => {
      ajusteSaludo = 0;
      encajarSaludo();
    });
  });
  espacio.observe(document.querySelector('header.cima'));
  // El precio puede cambiar de ancho sin cambiar el alto de la cabecera.
  espacio.observe($('cotizacion'));
}
setInterval(() => document.visibilityState === 'visible' && pintarSaludo(), 300_000);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && pintarSaludo());

// Tema: automático (como el teléfono), claro u oscuro. `tema.js` lo aplica antes de pintar; aquí solo se elige.
const NOMBRE_TEMA = { auto: 'automático', claro: 'claro', oscuro: 'oscuro' };
const SIGUIENTE_TEMA = { auto: 'claro', claro: 'oscuro', oscuro: 'auto' };
/** Los colores se funden (0.35 s) solo al cambiar el tema a mano; nunca en la carga, para no tener parpadeo. */
let fundidoTimer = 0;
function fundirTema() {
  if (sinMovimiento()) return;
  const raiz = document.documentElement;
  raiz.classList.add('tema-fundido');
  clearTimeout(fundidoTimer);
  fundidoTimer = setTimeout(() => raiz.classList.remove('tema-fundido'), 450);
}
/** Un ajuste de encender y apagar: «Nombre: valor» y, a la derecha, su interruptor (es un dibujo: el estado lo dice el valor). */
function llave(id, nombre, si, valor = si ? 'encendido' : 'apagado') {
  $(id).textContent = `${nombre}: ${valor}`;
  $(id).dataset.llave = si ? 'si' : 'no';
  $(id).toggleAttribute('data-simple', /^(?:encendido|apagado|activados|apagados|sí|no)$/.test(valor)); // el interruptor ya lo dice
}
// (Campamento 62) Las horas van en el valor cuando está encendido: la etiqueta corta cabe en su renglón.
const etiquetaMadrugada = () => { const si = Boolean(window.libroCielo?.madrugadaPref()); llave('dc-madrugada', 'Modo madrugada', si, si ? 'de 22:00 a 5:00' : 'apagado'); };
// (Campamento E) El valle según la semana del precio (otros repartos de los mismos vecinos): por aparato; apagado, siempre la calma.
const etiquetaValle = () => llave('dc-valle', 'El valle sigue al precio', valleSiguePrecio(), valleSiguePrecio() ? 'sí' : 'no');
const etiquetaSonido = () => llave('dc-sonido', 'Sonido al guardar', sonidoActivo());
// (Campamento 21B) La tele duerme de 23:00 a 5:00; por dispositivo se puede dejar despierta toda la noche.
const etiquetaTeleDuerme = () => llave('dc-tv-duerme', 'La tele duerme de noche', teleDuermeActiva(), teleDuermeActiva() ? 'sí' : 'no');
// (809) La historia completa se ve en la tele con el valle en 3D, desde que hay algo de hace un mes que recordar.
const etiquetaHistoria = () => { const hace = sumarDias(hoyISO(), -30); $('dc-tv-historia').hidden = !tresD() || !conAmbiente() || !(R.items ?? []).some((c) => c.fecha <= hace); };
const etiquetaTitulo = () => llave('dc-titulo', 'Título de la pestaña', tituloConSaldo(), tituloConSaldo() ? 'saldo y precio' : 'sin saldo');
document.addEventListener('libro:titulo', () => { if (dCuenta.open) etiquetaTitulo(); });
// (441) El valle en 3D tarda un momento en llegar; si este aparato no puede o los efectos están bajos, se dice.
let tresdFallo = false;
function etiquetaTresD() {
  const si = tresD(), visto = document.documentElement.hasAttribute('data-tresd');
  llave('dc-tresd', 'Valle en 3D', si, !si ? 'apagado' : visto ? 'encendido' : !conAmbiente() ? 'espera a «Todos» los efectos' : tresdFallo ? 'este aparato no puede' : enTV() ? 'encendido' : 'preparando…');
}
// (465) Va con el 3D y con una pantalla ancha: donde no puede pasar, no se ofrece.
function etiquetaSolas() {
  $('dc-solas').hidden = !tresD() || Math.max(screen.width, innerWidth) < 1000;
  llave('dc-solas', 'El valle a solas', esperaSolas() > 0, esperaSolas() ? 'tras 4 minutos sin tocar nada' : 'apagado');
}
window.addEventListener('libro:tresd-listo', ({ detail }) => { tresdFallo = !detail; etiquetaTresD(); });
// Tamaño de letra (normal → grande → muy grande) y contraste (automático → alto → normal): `accesibilidad.js` los aplica antes de pintar.
const NOMBRE_LETRA = { '': 'normal', grande: 'grande', 'muy-grande': 'muy grande' };
const SIGUIENTE_LETRA = { '': 'grande', grande: 'muy-grande', 'muy-grande': '' };
const NOMBRE_CONTRASTE = { auto: 'automático', alto: 'alto', normal: 'normal' };
const SIGUIENTE_CONTRASTE = { auto: 'alto', alto: 'normal', normal: 'auto' };
/** (441) Un ajuste de varias opciones: el nombre con su valor arriba y las opciones debajo; la elegida, en tinta. */
function opcion(id, texto, elegida) {
  $(`${id}-t`).textContent = texto;
  $(`${id}-t`).toggleAttribute('data-nota', texto.includes('(')); // solo se enseña si dice algo que las opciones no dicen
  for (const b of $(id).querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', String(b.dataset.op === elegida));
}
function etiquetasAccesibilidad() {
  const acc = window.libroAcc;
  opcion('dc-letra', `Tamaño de letra: ${NOMBRE_LETRA[acc?.letra() ?? '']}`, acc?.letra() ?? '');
  const c = acc?.contraste() ?? 'auto';
  opcion('dc-contraste', `Contraste: ${NOMBRE_CONTRASTE[c]}${c === 'auto' && acc?.contrasteAlto() ? ' (alto, como pide el sistema)' : ''}`, c);
  llave('dc-atajos', 'Atajos de teclado', atajosActivos(), atajosActivos() ? 'activados' : 'apagados');
  llave('dc-ganancia', 'Colores de ganancia', Boolean(acc?.ganancia()), acc?.ganancia() ? 'verde y rojo' : 'neutros');
  resumenApariencia();
}
/** Bajo «Apariencia», lo que está puesto: «Automático · letra normal». */
function resumenApariencia() {
  const tema = NOMBRE_TEMA[window.libroTema?.preferencia() ?? 'auto'];
  $('dc-r-apariencia').textContent = `Tema ${tema}, letra ${NOMBRE_LETRA[window.libroAcc?.letra() ?? '']}`;
}
/** El cambio de tema con la tecla T (atajos.js) pasa por aquí para tener el mismo fundido. */
export function siguienteTema() {
  fundirTema();
  window.libroTema?.fijar(SIGUIENTE_TEMA[window.libroTema.preferencia()]);
}
function etiquetaTema() {
  const t = window.libroTema?.preferencia() ?? 'auto';
  opcion('dc-tema', `Tema: ${NOMBRE_TEMA[t]}`, t);
  resumenApariencia();
}
// Efectos: automático (según el teléfono y el sistema), todos, esenciales o ninguno. `efectos.js` lo aplica antes de pintar.
const SIGUIENTE_EFECTOS = { auto: 'todos', todos: 'esenciales', esenciales: 'ninguno', ninguno: 'auto' };
function etiquetaEfectos() {
  const ef = window.libroEfectos;
  const pref = ef?.preferencia() ?? 'auto';
  let txt = pref === 'auto' ? 'automático' : pref;
  if (pref === 'auto' && ef) {
    if (ef.efectivo() === 'ninguno') txt += ' (sin movimiento)';
    else if (ef.efectivo() === 'esenciales') txt += ' (modo ligero)';
  }
  opcion('dc-efectos', `Efectos: ${txt}`, pref);
  etiquetaTresD();
  etiquetaSolas();
}
/** (441) Lo que se elige se aplica al momento: en el monitor, el valle se ve detrás del panel. */
const suya = (n) => { const u = new URL(n, import.meta.url); u.search = new URL(import.meta.url).search; return u.href; };
/** (656) El mapa de este aparato: una tarjeta por cada uno de la lista, con su foto. */
function etiquetaMapa(cual = document.documentElement.dataset.mapa ?? 'valle') {
  const caja = $('dc-mapa').lastElementChild;
  if (!caja.childElementCount) {
    for (const { id, nombre } of LISTOS) {
      const b = document.createElement('button'), foto = document.createElement('i'), t = document.createElement('span');
      Object.assign(b, { type: 'button' }).dataset.op = id;
      foto.setAttribute('aria-hidden', 'true');
      foto.style.backgroundImage = `url("${suya(`./mapa-${id}.webp`)}")`;
      t.textContent = nombre;
      b.append(foto, t);
      caja.append(b);
    }
  }
  opcion('dc-mapa', `Mapa: ${MAPAS.find((m) => m.id === cual)?.nombre}`, cual);
}
async function eligeMapa(cual) {
  if ($('dc-mapa').querySelector('[aria-pressed="true"]')?.dataset.op === cual) return;
  etiquetaMapa(cual);
  dCuenta.close();
  const si = await import(suya('./nubes.js')).then((m) => m.cambiaMapa(cual), () => { avisar('No se pudo cambiar de mapa. Revisa la conexión.', null, true); return false; });
  if (!si) etiquetaMapa();
}
const ELIGE = {
  mapa: eligeMapa,
  tema: (v) => { fundirTema(); window.libroTema?.fijar(v); etiquetaTema(); },
  efectos: (v) => { window.libroEfectos?.fijar(v); etiquetaEfectos(); },
  letra: (v) => { window.libroAcc?.fijarLetra(v); etiquetasAccesibilidad(); },
  contraste: (v) => { window.libroAcc?.fijarContraste(v); etiquetasAccesibilidad(); },
};
// (642) Su foto se pide al acercarse al botón, no al abrir: así la ventana llega ya con ella.
const pideFoto = () => {
  for (const e of ['pointerenter', 'pointerdown', 'focus']) $('cuenta-btn').removeEventListener(e, pideFoto);
  for (const el of [$('dc-quien'), $('dc-quien').querySelector('.dc-tu > i')]) {
    const url = el && /url\("([^"]+)"\)/.exec(getComputedStyle(el).backgroundImage)?.[1];
    if (url) new Image().src = url;
  }
};
for (const e of ['pointerenter', 'pointerdown', 'focus']) $('cuenta-btn').addEventListener(e, pideFoto, { passive: true });
$('cuenta-btn').addEventListener('click', () => {
  grupo = filaGrupo = filaQueAbrio = null;
  $('dc-busca').value = '';
  etiquetaMapa(); etiquetaTema(); etiquetaEfectos(); etiquetaTitulo(); etiquetaSonido(); etiquetaValle(); etiquetaTeleDuerme(); etiquetaHistoria(); etiquetaMadrugada();
  $('dc-pestanas').textContent = etiquetaModo();
  $('dc-cumple').textContent = etiquetaCumple();
  etiquetaOsito();
  etiquetaMontana();
  etiquetasAccesibilidad();
  prepararAccesos();
  delete dCuenta.dataset.va;
  vistaCuenta('menu');
  dCuenta.showModal();
});

const txCorto = (t) => (t ? `${t.slice(0, 8)}…${t.slice(-6)}` : 'sin TXID');
/** Describe un movimiento de la auditoría: «20,000 sats ($15.52) del 4 nov 2026 · TXID 01234567…abcdef · «nota»». */
function textoMov(x) {
  if (!x?.sats) return '';
  return `${satsConUnidad(x.sats)} (${usdMovimiento(x.monto)}) del ${fechaLarga(x.fecha)}` +
    (x.extra ? ' · compra extra' : '') + (x.destino === 'billetera' ? ` · ${x.tipo === 'venta' ? 'desde' : 'en'} «${nombreWallet(S.wallets, x.wallet_id ?? 0)}»` : '') + (x.txid ? ` · TXID ${txCorto(x.txid)}` : '') + (x.nota ? ` · «${x.nota}»` : '') +
    (x.etiquetas?.length ? ` · etiquetas: ${x.etiquetas.join(', ')}` : '');
}
/** Qué cambió en una edición: solo los campos que difieren. */
function cambiosEdicion(antes, despues) {
  if (!antes || !despues) return '';
  const c = [];
  if (antes.sats !== despues.sats) c.push(`${entero(antes.sats)} → ${entero(despues.sats)} ${unidadSats(despues.sats)}`);
  if (antes.monto !== despues.monto && usdMovimiento(antes.monto) !== usdMovimiento(despues.monto)) c.push(`${usdMovimiento(antes.monto)} → ${usdMovimiento(despues.monto)}`);
  // El precio de BTC del movimiento: se puede corregir solo él (la hoja lo deja escribir) y, con pocos sats, los dólares casi no se mueven.
  if (antes.precio > 0 && despues.precio > 0 && usd0(antes.precio) !== usd0(despues.precio)) c.push(`precio ${usd0(antes.precio)} → ${usd0(despues.precio)}`);
  if (antes.fecha !== despues.fecha) c.push(`fecha ${fechaLarga(antes.fecha)} → ${fechaLarga(despues.fecha)}`);
  if ((antes.txid ?? null) !== (despues.txid ?? null)) c.push(`TXID ${txCorto(antes.txid)} → ${txCorto(despues.txid)}`);
  if (!!antes.extra !== !!despues.extra) c.push(despues.extra ? 'marcada como extra' : 'ya no es extra');
  if ((antes.nota ?? null) !== (despues.nota ?? null)) c.push(`nota ${antes.nota ? `«${antes.nota}»` : 'vacía'} → ${despues.nota ? `«${despues.nota}»` : 'vacía'}`);
  // Método de compra: un registro viejo no lleva el campo (era Quantfury, el exchange).
  // (23) Con la wallet: «Mi wallet» si no lleva ninguna (un registro del campamento 70 no lleva `wallet_id`).
  const lugar = (x) => ((x.destino ?? 'exchange') === 'billetera' ? `«${nombreWallet(S.wallets, x.wallet_id ?? 0)}»` : 'Quantfury');
  if (('destino' in antes || 'destino' in despues) && lugar(antes) !== lugar(despues)) c.push(`${despues.tipo === 'venta' ? 'de dónde salen' : 'dónde quedan'} ${lugar(antes)} → ${lugar(despues)}`);
  const eA = (antes.etiquetas ?? []).join(', '), eD = (despues.etiquetas ?? []).join(', ');
  if (eA !== eD) c.push(`etiquetas ${eA || 'ninguna'} → ${eD || 'ninguna'}`);
  return c.join(' · ') || 'sin cambios visibles';
}
function textoAuditoria(a) {
  const d = a.despues || a.antes || {};
  // Mensajes y cartas (campamento 15A): se arman aparte porque el diccionario de abajo evalúa todas sus líneas con cada fila.
  if (a.accion === 'mensaje_bandera') return a.despues ? `dejó un mensaje en el campamento ${nombreHito(a.entidad_id)}` : `quitó el mensaje del campamento ${nombreHito(a.entidad_id)}`;
  if (a.accion === 'capsula_sellada') return `selló una carta para ${d.abre_fecha ? `el ${fechaLarga(d.abre_fecha)}` : `cuando llegue a ${textoMeta(d.abre_sats)}`}`;
  if (a.accion === 'capsula_anulada') return 'anuló una carta aún sellada';
  // El libro de cumbre (campamento 19)
  if (a.accion === 'firma') return a.antes ? `cambió su firma en el campamento ${nombreHito(a.entidad_id)}: «${a.despues?.texto ?? ''}»` : `firmó el libro de cumbre del campamento ${nombreHito(a.entidad_id)}: «${a.despues?.texto ?? ''}»`;
  if (a.accion === 'wallet_renombrada') return `cambió el nombre de la wallet «${a.antes?.nombre ?? ''}» a «${a.despues?.nombre ?? ''}»`;
  if (a.accion === 'montana_nombre') return a.despues ? (a.antes ? `cambió el nombre de la montaña: «${a.antes.nombre}» → «${a.despues.nombre}»` : `le puso a la montaña el nombre «${a.despues.nombre}»`) : 'quitó el nombre de la montaña';
  if (a.accion === 'resguardo_revisado') return 'anotó que revisó el respaldo de su wallet y la nota para su familia'; // campamento 24: solo la fecha
  if (a.accion === 'firma_borrada') return a.antes?.de && a.antes.de !== a.usuario ? `quitó la firma de ${a.antes.de} del campamento ${nombreHito(a.entidad_id)}` : `quitó su firma del campamento ${nombreHito(a.entidad_id)}`;
  if (a.entidad === 'traslado') {
    // (70) Entre wallets: «anotó un traslado de 50,000 sats de Mi wallet a Ledger y pagó 1,500 sats de comisión».
    const dir = d.sentido === 'entre_wallets' ? `de ${nombreWallet(S.wallets, d.wallet_id ?? 0)} a ${nombreWallet(S.wallets, d.wallet_destino_id ?? 0)}${d.comision ? ` y ${a.accion === 'alta' ? 'pagó' : 'su comisión de'} ${satsConUnidad(d.comision)}${a.accion === 'alta' ? ' de comisión' : ''}` : ''}`
      : d.sentido === 'a_exchange' ? 'de su wallet al exchange' : 'a su wallet';
    return a.accion === 'alta' ? `anotó un traslado de ${satsConUnidad(d.sats)} ${dir}` : `anuló el traslado de ${satsConUnidad(d.sats)} ${dir}`;
  }
  const venta = d.tipo === 'venta';
  const mov = venta ? 'la venta' : 'la compra';
  return {
    alta: venta ? `registró una venta de ${textoMov(d)}` : `anotó ${textoMov(d)}`,
    edicion: `corrigió ${mov} del ${a.antes ? fechaLarga(a.antes.fecha) : ''}: ${cambiosEdicion(a.antes, a.despues)}`,
    anulacion: `anuló ${mov} de ${textoMov(d)}`,
    importacion: `importó ${d.nuevas} ${d.nuevas === 1 ? 'movimiento' : 'movimientos'}`,
    login: 'entró', logout: 'salió', logout_todas: 'salió en todos los dispositivos',
    login_fallido: a.entidad === 'ip' ? 'falló varias veces al entrar desde una misma red' : 'falló al entrar',
    bloqueo: a.entidad === 'ip' ? 'quedó bloqueado desde una red por demasiados intentos' : 'quedó bloqueado unos minutos por demasiados intentos',
    clave_cambiada: `cambió la contraseña de ${d.nombre}`,
    cuenta_creada: `creó la cuenta ${d.nombre} (${d.rol})`,
    cuenta_activada: `activó la cuenta ${d.nombre}`, cuenta_desactivada: `desactivó la cuenta ${d.nombre}`,
    valle_invitado: 'creó una invitación al paisaje de 24 horas', valle_anulado: 'anuló la invitación al paisaje',
    token_creado: `creó el enlace de solo lectura «${d.nombre}»`, token_revocado: `revocó el enlace de solo lectura «${d.nombre}»`,
    sesion_cerrada: 'cerró una de sus sesiones abiertas',
    tele_codigo: `creó un código para conectar una tele con la cuenta de ${d.usuario}`, tele_entro: 'entró en una tele con un código',
    wallet_creada: `añadió la wallet «${d.nombre}»`, wallet_archivada: `archivó la wallet «${d.nombre}»`,
    sesiones_cerradas: `cerró las sesiones de ${d.nombre}`, desbloqueo: `desbloqueó la cuenta ${d.nombre}`,
  }[a.accion] ?? a.accion;
}
let histUltimo = null;
async function cargarHistorial(mas = false) {
  const lista = $('hist-lista');
  if (!mas) { lista.textContent = ''; histUltimo = null; }
  try {
    const filas = await api(`/api/auditoria${histUltimo ? `?antes=${histUltimo}` : ''}`);
    for (const a of filas) {
      const li = document.createElement('li');
      const t = document.createElement('time');
      t.textContent = dfAudit.format(new Date(a.ts * 1000)).replace('.', '');
      const p = document.createElement('p');
      const b = document.createElement('b');
      const neutro = a.usuario === 'cli' || a.usuario === '?';
      b.textContent = a.usuario === 'cli' ? 'Servidor' : a.usuario === '?' ? 'Alguien' : a.usuario;
      p.append(b, ` ${textoAuditoria(a)}`);
      li.insertAdjacentHTML('beforeend', avatar(b.textContent, { neutro }));
      li.append(t, p);
      lista.append(li);
    }
    histUltimo = filas.at(-1)?.id ?? histUltimo;
    $('hist-mas').hidden = filas.length < 100;
    if (!lista.children.length) lista.innerHTML = `<li class="vacio con-ilu">${osito('lee', { cumple: cumpleDeHoy() })}Aún no hay nada en el historial.</li>`;
  } catch (e) {
    lista.innerHTML = '';
    const li = document.createElement('li'); li.className = 'vacio'; li.textContent = e.message; lista.append(li);
  }
}
$('hist-mas').addEventListener('click', () => cargarHistorial(true));
const avisosUI = montarAvisos(api);
/**
 * (Campamento 69, idea 66) La bandeja de avisos: lo último que el servidor le mandó a esta cuenta (`GET /api/avisos`: categoría, texto y
 * cuándo), del más nuevo al más viejo. Solo lo suyo; el aparato no guarda nada. El texto entra con `textContent`.
 */
const TIPO_AVISO = { movimiento: 'Movimiento', hito: 'Etapa', recordatorio: 'Recordatorio', txid: 'TXID', respaldo: 'Respaldo', resguardo: 'Revisión', diario: 'Diario', wallet: 'Wallet' };
async function pintarBandeja() {
  const caja = $('av-bandeja'), ul = $('av-b-lista');
  let lista = null;
  try { lista = (await api('/api/avisos')).avisos; } catch { /* sin conexión: la bandeja no sale; lo demás de la vista sigue */ }
  caja.hidden = !Array.isArray(lista);
  if (caja.hidden) return;
  const ahora = Date.now() / 1000;
  ul.replaceChildren(...lista.slice(0, 12).map((a) => {
    const li = document.createElement('li'), t = document.createElement('span'), m = document.createElement('small');
    t.textContent = a.texto;
    m.textContent = `${TIPO_AVISO[a.categoria] ?? 'Aviso'} · ${haceRato(ahora - a.ts)}`;
    li.append(m, t);
    return li;
  }));
  ul.hidden = !lista.length;
  $('av-b-vacia').hidden = Boolean(lista.length);
}
/** (514) Un aviso dentro de la app: con el valle en 3D lo trae el cartero; sin él, o si no se puede pedir, se abre como siempre. */
export function traeCarta(carta) {
  if (!tresD()) { carta.abre(); return; }
  const url = new URL('./cartero.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href).then((m) => m.llegaCarta(carta), () => { if (!document.querySelector('dialog[open]')) carta.abre(); });
}
/** (574) El osito de cada quien: qué dice su botón y cómo se abre. */
function etiquetaOsito() {
  const yo = S.ositos.find((o) => o.nombre === S.usuario);
  $('dc-osito').textContent = `Mi osito: ${yo ? OSITOS[yo.quien] : 'sin escoger'}`;
}
function abrirMiOsito() {
  const url = new URL('./osito-mio.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href).then((m) => { dCuenta.close(); setTimeout(m.abrirOsito, 120); }, () => avisar('No se pudo abrir. Revisa la conexión.', null, true));
}
// Tras entrar: una sola vez por dispositivo se ofrece activar los avisos. Los lectores primero ven su bienvenida.
export async function ofrecerAvisos() {
  if (avisosOfrecidos || !S.rol || !S.cargado || document.querySelector('dialog[open]') || enTV() || enMedir()) return;
  if (S.rol === 'lector' && !novedadesMostradas) return;
  if (cambiosPendientes()) { // «Qué hay de nuevo»: antes de la oferta de avisos
    traeCarta({ id: ultimoCambio, titulo: 'Qué hay de nuevo en la app', abre: mostrarCambios });
    return;
  }
  avisosOfrecidos = true;
  if (await avisosUI.ofrecer(S.rol)) avisar('Avisos activados en este dispositivo.', null, true);
}

/** Tocar el valle, fuera del panel, lo cierra (como en la hoja de anotar). */
function fueraDelPanel({ clientX: x, clientY: y }) {
  const r = dCuenta.getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) dCuenta.close();
}
dCuenta.addEventListener('click', async (e) => {
  const op = e.target.closest('[data-op]');
  if (op) { ELIGE[op.closest('[data-ajuste]').dataset.ajuste](op.dataset.op); return; }
  const g = e.target.closest('[data-grupo]');
  if (g) { filaGrupo = g; grupo = g.dataset.grupo; irA('menu'); return; }
  if (e.target === dCuenta) { fueraDelPanel(e); return; }
  const b = e.target.closest('[data-cuenta], [data-acceso]');
  if (!b) return;
  const accion = b.dataset.cuenta ?? accionAcceso(b);
  if (!accion) return;
  if (b.closest('#dc-menu')) filaQueAbrio = b;
  if (accion === 'cerrar') dCuenta.close();
  else if (accion === 'metas') { dCuenta.close(); abrirRuta(); }
  else if (accion === 'pueblo') { dCuenta.close(); abrirPueblo(); }
  else if (accion === 'novedades') { dCuenta.close(); mostrarCambios(); } // (69 · 67) la última y, plegadas, las de antes
  else if (accion === 'letra') { window.libroAcc?.fijarLetra(SIGUIENTE_LETRA[window.libroAcc.letra()]); etiquetasAccesibilidad(); }
  else if (accion === 'contraste') { window.libroAcc?.fijarContraste(SIGUIENTE_CONTRASTE[window.libroAcc.contraste()]); etiquetasAccesibilidad(); }
  else if (accion === 'atajos') { fijarAtajos(!atajosActivos()); etiquetasAccesibilidad(); }
  else if (accion === 'ganancia') { window.libroAcc?.fijarGanancia(window.libroAcc.ganancia() ? '' : 'color'); etiquetasAccesibilidad(); }
  else if (accion === 'madrugada') { window.libroCielo?.fijarMadrugada(!window.libroCielo.madrugadaPref()); etiquetaMadrugada(); }
  else if (accion === 'tresd') { tresdFallo = false; fijarTresD(!tresD()); etiquetaTresD(); etiquetaSolas(); }
  else if (accion === 'solas') { fijarSolas(!esperaSolas()); etiquetaSolas(); }
  else if (accion === 'sonido') { fijarSonido(!sonidoActivo()); etiquetaSonido(); if (sonidoActivo()) sonar('compra'); } // al encenderlo suena una muestra
  else if (accion === 'valle') { fijarValleSiguePrecio(!valleSiguePrecio()); etiquetaValle(); }
  else if (accion === 'tv') { dCuenta.close(); entrarTV(); }
  else if (accion === 'tv-historia') { dCuenta.close(); historiaEnTele(); }
  else if (accion === 'ambiente') { dCuenta.close(); abrirVisitas(); }
  else if (accion === 'tv-duerme') { fijarTeleDuerme(!teleDuermeActiva()); etiquetaTeleDuerme(); }
  else if (accion === 'titulo') { fijarTituloConSaldo(!tituloConSaldo()); etiquetaTitulo(); }
  else if (accion === 'tema') { fundirTema(); window.libroTema?.fijar(SIGUIENTE_TEMA[window.libroTema.preferencia()]); etiquetaTema(); }
  else if (accion === 'efectos') { window.libroEfectos?.fijar(SIGUIENTE_EFECTOS[window.libroEfectos.preferencia()]); etiquetaEfectos(); }
  else if (accion === 'volver') {
    // De una vista se vuelve a su grupo; de un grupo, a la portada.
    const enGrupo = !$('dc-menu').hidden, f = enGrupo ? filaGrupo : filaQueAbrio;
    if (enGrupo) grupo = filaGrupo = null;
    filaQueAbrio = null;
    irA('menu', () => f?.focus(), 'sale');
  }
  else if (accion === 'clave') irA('clave', () => { limpiarClave(); $('fc-actual').focus(); });
  else if (accion === 'historial') irA('historial', cargarHistorial);
  else if (accion === 'historia') { dCuenta.close(); setTimeout(verHistoria, 120); } // «Tu historia» ahora es una pestaña de la página
  else if (accion === 'retomar' && actualizarMarca()) {
    dCuenta.close();
    verHistoria();
    requestAnimationFrame(retomarAlbum);
  }
  else if (accion === 'cumple') { dCuenta.close(); setTimeout(abrirCumple, 120); }
  else if (accion === 'osito') abrirMiOsito();
  else if (accion === 'montana') { dCuenta.close(); setTimeout(abrirMontana, 120); }
  else if (accion === 'pestanas') { fijarModoPestanas(!enPestanas()); $('dc-pestanas').textContent = etiquetaModo(); }
  else if (accion === 'datos') irA('datos', pintarWallets);
  else if (accion === 'sistema') irA('sistema', pintarSistema);
  else if (accion === 'sesiones') irA('sesiones', pintarSesiones);
  else if (accion === 'invitar') irA('invitar', abrirInvitacion);
  else if (accion === 'enlaces') irA('enlaces', () => { $('en-nuevo').hidden = true; pintarEnlaces(); });
  else if (accion === 'avisos') irA('avisos', () => { avisosUI.refrescar(); pintarBandeja(); });
  else if (accion === 'salir' || accion === 'salir-todas') {
    try { await api('/api/logout', { metodo: 'POST', cuerpo: { todas: accion === 'salir-todas' } }); } catch { /* da igual: se sale */ }
    location.replace('/login');
  }
});
const formularioClave = $('f-clave');
function limpiarClave() {
  $('fc-error').textContent = '';
  for (const campo of formularioClave.querySelectorAll('[aria-invalid]')) campo.removeAttribute('aria-invalid');
}
function revisarClave(id, mensaje) {
  $('fc-error').textContent = mensaje;
  const campo = $(id);
  campo.setAttribute('aria-invalid','true');
  if (dCuenta.open && !formularioClave.hidden) {
    campo.focus({preventScroll:true});
    campo.scrollIntoView({block:'center',behavior:'instant'});
  }
}
formularioClave.addEventListener('input',limpiarClave);
formularioClave.addEventListener('submit', async (e) => {
  e.preventDefault();
  const guardar = formularioClave.querySelector('[type="submit"]');
  if (guardar.disabled) return;
  limpiarClave();
  const actual = $('fc-actual').value, nueva = $('fc-nueva').value;
  if (!actual) return revisarClave('fc-actual','Escribe la contraseña actual.');
  if (nueva.length < 12) return revisarClave('fc-nueva','La nueva necesita al menos 12 caracteres.');
  if (nueva !== $('fc-nueva2').value) return revisarClave('fc-nueva2','Las dos nuevas no coinciden.');
  guardar.disabled = true;
  guardar.setAttribute('aria-busy','true');
  guardar.textContent = 'Guardando…';
  const campos = formularioClave.querySelectorAll('input[type="password"]');
  for (const c of campos) c.readOnly = true;
  try {
    await api('/api/clave', { metodo: 'POST', cuerpo: { actual, nueva } });
    e.target.reset();
    if (!formularioClave.hidden) dCuenta.close();
    avisar('Contraseña cambiada. Tus otras sesiones se cerraron.', null, true);
  } catch (err) {
    if (err.status === 400 && /contraseña actual/i.test(err.message)) revisarClave('fc-actual',err.message);
    else $('fc-error').textContent = err.message;
  } finally {
    for (const c of campos) c.readOnly = false;
    guardar.disabled = false;
    guardar.removeAttribute('aria-busy');
    guardar.textContent = 'Guardar';
  }
});

// (Rediseño Fable) Los ajustes de «Tu cuenta» que dicen «Nombre: valor» se visten en dos partes: el nombre a la izquierda y el
// valor, resaltado, a la derecha. El texto del botón no cambia («Tema: automático»): los dos puntos siguen ahí, solo que no se ven.
// Lo hace un observador porque cada etiqueta se escribe con `textContent` desde varios sitios (aquí, tv.js, pestanas.js…).
function vestirAjuste(b) {
  if (b.firstElementChild || b.dataset.cuenta === 'datos' || !b.textContent.includes(': ')) return; // ya vestido, con icono, sin valor o un título con dos puntos
  const t = b.textContent, i = t.lastIndexOf(': ');
  const parte = (clase, txt) => { const e = document.createElement('span'); e.className = clase; e.textContent = txt; return e; };
  b.replaceChildren(parte('dc-k', t.slice(0, i)), parte('dc-dp', ': '), parte('dc-v', t.slice(i + 2)));
}
{
  const lista = $('dc-lista');
  const vestir = () => {
    for (const b of lista.querySelectorAll('button[data-cuenta], .dc-op > p')) {
      vestirAjuste(b);
      if (dCuenta.open && b.dataset.cuenta && !b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', trazoCuenta(b.dataset.cuenta));
    }
    sincronizarAccesos();
  };
  // «Tú» saluda solo mientras se ve la portada.
  new IntersectionObserver((avisos) => $('dc-quien').toggleAttribute('data-visible', avisos.at(-1).isIntersecting), { root: dCuenta }).observe($('dc-quien'));
  $('cuenta-btn').addEventListener('click', () => {
    actualizarMarca();
    for (const b of $('dc-grupos').children) if (!b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', trazoCuenta(b.dataset.grupo ?? b.dataset.cuenta));
    vestir();
  });
  new MutationObserver(vestir).observe(lista, { childList: true, subtree: true, characterData: true });
  vestir();
}
