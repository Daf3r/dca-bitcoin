import { leerCuenta } from './apertura.js';
import { abrirVisitas } from './privacidad.js';
import { usdMovimiento, satsConUnidad, unidadSats, cumpleHoy, entero, fechaLarga, haceRato, nombreHito, nombreWallet, primeraCompra, saludoTalDia, talDiaComoHoy, textoCumple, textoMeta, usd0 } from './lib.js';
import { montarAvisos } from './avisos.js';
import { cambiosPendientes, mostrarCambios } from './cambios.js';
import { fijarSonido, sonar, sonidoActivo } from './sonido.js';
import { enTV, entrarTV, fijarTeleDuerme, teleDuermeActiva } from './tv.js';
import { pintarSesiones } from './sesiones.js';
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
import { pose } from './arte-osos-poses.js';
import { fijarValleSiguePrecio, valleSiguePrecio } from './montana.js';
import { avisar } from './avisar.js';
import { $, R, S, ajustarRol, api, vozLibro } from './estado.js';
import { portadaCuenta, trazoCuenta } from './arte-cuenta.js';
import { accionAcceso, prepararAccesos, sincronizarAccesos } from './accesos-cuenta.js';
import { abrirRuta } from './ruta.js';
import { abrirPueblo } from './puertas.js';
import { conTransicion, sinMovimiento } from './movimiento.js';
import { novedadesMostradas } from './novedades.js';
import { atajosActivos, fijarAtajos } from './atajos.js';
import { cumpleDeHoy, fijarTituloConSaldo, pintar, tituloConSaldo } from './pintar.js';

let avisosOfrecidos = false; // la oferta de avisos sale una sola vez por visita (y una por dispositivo, ver avisos.js)
// ---------------------------------------------------------------- arranque
// ------------------------------------------------------------------ cuenta
const dfAudit = new Intl.DateTimeFormat('es-SV', { timeZone: 'America/El_Salvador', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const dCuenta = $('d-cuenta');
let filaQueAbrio = null; // (Campamento 62) la fila del menú que abrió una vista: al volver, el foco regresa a ella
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
  $('dc-t').hidden = cual !== 'menu';
  $('dc-volver').hidden = cual === 'menu';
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
/** Cambia de vista dentro de «Tu cuenta» con la transición nativa; `despues` corre cuando la vista ya está a la vista. */
// (Campamento 62) Al entrar en una vista sin un campo que pida el foco, el foco va a «‹ Tu cuenta» (la fila que se tocó ya no se ve).
const irA = (cual, despues) => conTransicion(() => {
  vistaCuenta(cual);
  despues?.();
  const f = document.activeElement; // la fila tocada sigue «enfocada» hasta que el navegador note que se escondió
  if (cual !== 'menu' && (!f || !dCuenta.contains(f) || f.closest('[hidden]'))) $('dc-volver').focus();
});
/** (Campamento 24) «Ver en Estado del sistema» tras medir este aparato: «Tu cuenta» abierta directo en esa vista. */
export function abrirSistema() {
  $('cuenta-btn').click();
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
    Object.assign(S, { usuario: yo.usuario, rol: yo.rol, visto: yo.visto ?? null, cambios: yo.cambios ?? null });
    S.plan = yo.plan ?? null;
    S.espacioLectura = yo.espacio_lectura ?? null;
    S.borradores = yo.borradores ?? null;
    S.familia = yo.familia ?? null; // el valle (campamento 22): cuántas cuentas hay y sus iniciales, sin nombres
    document.body.dataset.rol = yo.rol;
    document.body.dataset.mant = yo.mantenimiento ? '1' : ''; // modo solo lectura de emergencia (SOLO_LECTURA=1 en el servidor)
    $('mant').hidden = !yo.mantenimiento;
    // (Campamento 27) El grande duerme junto al aviso: el libro descansa un rato (una vez: el dibujo no cambia).
    if (yo.mantenimiento && !$('mant').querySelector('.oso-ilu')) $('mant').insertAdjacentHTML('afterbegin', pose('duerme', { tam: 52, cumple: cumpleDeHoy() }));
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
 * «Buenas noches, Daf3r»: según la hora de El Salvador (cielo.js). Se renueva cada 5 minutos y al volver a la pestaña.
 * El día de tu cumpleaños, «Feliz cumpleaños» (campamento 15B). (Campamento 23) Un día como hoy en que el libro llegó a un campamento o
 * a una etapa, hace uno o más años, el saludo lo recuerda («Daf3r, hoy hace un año llegaste a 1M sats»): uno por día, el más grande
 * (`lib.talDiaComoHoy`). El cumpleaños gana; el día de la primera compra ya tiene su aviso (`pintarDelDia`). `pintar()` lo llama al
 * llegar las compras con `forzar: false`: así no mide nada en cada repintado del precio si el saludo no cambió.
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
    : tal ? saludoTalDia(tal, nombre, vozLibro()) : [`${cielo.saludo(cielo.hora())}, ${nombre}`];
  const clave = formas.join('|');
  if (!forzar && clave === claveSaludo) return;
  claveSaludo = clave;
  formasSaludo = formas;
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
  const corto = formasSaludo.at(-1) ?? '';
  if (s.textContent !== corto) s.textContent = corto;
  // En horizontal el saludo cede espacio a la cuenta sin pasar a otra línea.
  if (s.textContent && (s.getBoundingClientRect().bottom > k.getBoundingClientRect().top + 2 ||
      s.scrollWidth > s.clientWidth + 1)) s.hidden = true;
}
// Mostrar u ocultar el saludo cambia la altura de la misma cabecera
// observada. Dejar el ajuste para el cuadro siguiente evita que WebKit
// pierda avisos al pasar de Resumen a Gráficos con la letra grande.
let ajusteSaludo = 0;
if ('ResizeObserver' in window) {
  const espacio = new ResizeObserver(() => {
    primeraMedida = false;
    if (!formasSaludo.length || ajusteSaludo) return;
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
// (Campamento 62) Las horas van en el valor cuando está encendido: la etiqueta corta cabe en su renglón.
const etiquetaMadrugada = () => { $('dc-madrugada').textContent = `Modo madrugada: ${window.libroCielo?.madrugadaPref() ? 'de 22:00 a 5:00' : 'apagado'}`; };
// (Campamento E) El valle según la semana del precio (otros repartos de los mismos vecinos): por aparato; apagado, siempre la calma.
const etiquetaValle = () => { $('dc-valle').textContent = `El valle sigue al precio: ${valleSiguePrecio() ? 'sí' : 'no'}`; };
const etiquetaSonido = () => { $('dc-sonido').textContent = `Sonido al guardar: ${sonidoActivo() ? 'encendido' : 'apagado'}`; };
// (Campamento 21B) La tele duerme de 23:00 a 5:00; por dispositivo se puede dejar despierta toda la noche.
const etiquetaTeleDuerme = () => { $('dc-tv-duerme').textContent = `La tele duerme de noche: ${teleDuermeActiva() ? 'sí' : 'no'}`; };
const etiquetaTitulo = () => { $('dc-titulo').textContent = `Título de la pestaña: ${tituloConSaldo() ? 'saldo y precio' : 'sin saldo'}`; };
// Tamaño de letra (normal → grande → muy grande) y contraste (automático → alto → normal): `accesibilidad.js` los aplica antes de pintar.
const NOMBRE_LETRA = { '': 'normal', grande: 'grande', 'muy-grande': 'muy grande' };
const SIGUIENTE_LETRA = { '': 'grande', grande: 'muy-grande', 'muy-grande': '' };
const NOMBRE_CONTRASTE = { auto: 'automático', alto: 'alto', normal: 'normal' };
const SIGUIENTE_CONTRASTE = { auto: 'alto', alto: 'normal', normal: 'auto' };
function etiquetasAccesibilidad() {
  const acc = window.libroAcc;
  $('dc-letra').textContent = `Tamaño de letra: ${NOMBRE_LETRA[acc?.letra() ?? '']}`;
  const c = acc?.contraste() ?? 'auto';
  $('dc-contraste').textContent = `Contraste: ${NOMBRE_CONTRASTE[c]}${c === 'auto' && acc?.contrasteAlto() ? ' (alto, como pide el sistema)' : ''}`;
  $('dc-atajos').textContent = `Atajos de teclado: ${atajosActivos() ? 'activados' : 'apagados'}`;
  $('dc-ganancia').textContent = `Colores de ganancia: ${acc?.ganancia() ? 'verde y rojo' : 'neutros'}`;
}
/** El cambio de tema con la tecla T (atajos.js) pasa por aquí para tener el mismo fundido. */
export function siguienteTema() {
  fundirTema();
  window.libroTema?.fijar(SIGUIENTE_TEMA[window.libroTema.preferencia()]);
}
const etiquetaTema = () => { $('dc-tema').textContent = `Tema: ${NOMBRE_TEMA[window.libroTema?.preferencia() ?? 'auto']}`; };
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
  $('dc-efectos').textContent = `Efectos: ${txt}`;
}
// (Campamento 62 · 301) «Más ajustes de este aparato»: plegado en el teléfono y la tablet (recuerda si lo dejaste abierto, por
// dispositivo); en escritorio, abierto y sin resumen (dos columnas: cabe todo). El estado forzado del escritorio no se recuerda.
const CLAVE_MAS = 'libro.cuenta.mas';
const ANCHO_CUENTA = window.matchMedia('(min-width: 1100px)');
function ajustarMas() {
  let pref = false;
  try { pref = localStorage.getItem(CLAVE_MAS) === '1'; } catch { /* sin almacenamiento: plegado */ }
  $('dc-mas').open = ANCHO_CUENTA.matches || pref;
}
$('dc-mas').addEventListener('toggle', () => {
  if (ANCHO_CUENTA.matches) return;
  try { if ($('dc-mas').open) localStorage.setItem(CLAVE_MAS, '1'); else localStorage.removeItem(CLAVE_MAS); } catch { /* vale esta visita */ }
});
ANCHO_CUENTA.addEventListener('change', ajustarMas);
ajustarMas();
/**
 * (Campamento 68) Los grupos de «Tu cuenta» son listas unidas (una sola pieza por grupo, con sus filas separadas por un hilo): se marca
 * la primera y la última fila a la vista de cada grupo (las escondidas no cuentan: cambian con la cuenta y el aparato) para redondear
 * solo los extremos.
 */
function bordesCuenta() {
  for (const g of document.querySelectorAll('#dc-menu .dc-sec, #dc-menu .dc-mas-lista')) {
    // (lo que el CSS esconde, como los atajos en un aparato táctil, tampoco cuenta; lo de dentro del plegado se mira por `hidden`)
    const filas = [...g.children].filter((e) => !e.hidden && e.matches('button, details') && (g.matches('.dc-mas-lista') || e.getClientRects().length));
    for (const [i, f] of filas.entries()) f.dataset.borde = filas.length === 1 ? 'solo' : i === 0 ? 'pri' : i === filas.length - 1 ? 'ult' : 'med';
  }
}
$('cuenta-btn').addEventListener('click', () => { ajustarMas(); vistaCuenta('menu'); etiquetaTema(); etiquetaEfectos(); etiquetaTitulo(); etiquetaSonido(); etiquetaValle(); etiquetaTeleDuerme(); etiquetaMadrugada(); $('dc-pestanas').textContent = etiquetaModo(); $('dc-cumple').textContent = etiquetaCumple(); etiquetaMontana(); etiquetasAccesibilidad(); prepararAccesos(); dCuenta.showModal(); bordesCuenta(); });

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
    if (!lista.children.length) lista.innerHTML = `<li class="vacio con-ilu">${pose('lee', { cumple: cumpleDeHoy() })}Aún no hay nada en el historial.</li>`;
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
// Tras entrar: una sola vez por dispositivo se ofrece activar los avisos. Los lectores primero ven su bienvenida.
export async function ofrecerAvisos() {
  if (avisosOfrecidos || !S.rol || !S.cargado || document.querySelector('dialog[open]') || enTV() || enMedir()) return;
  if (S.rol === 'lector' && !novedadesMostradas) return;
  if (cambiosPendientes()) { mostrarCambios(); return; } // «Qué hay de nuevo»: antes de la oferta de avisos
  avisosOfrecidos = true;
  if (await avisosUI.ofrecer(S.rol)) avisar('Avisos activados en este dispositivo.', null, true);
}

dCuenta.addEventListener('click', async (e) => {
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
  else if (accion === 'sonido') { fijarSonido(!sonidoActivo()); etiquetaSonido(); if (sonidoActivo()) sonar('compra'); } // al encenderlo suena una muestra
  else if (accion === 'valle') { fijarValleSiguePrecio(!valleSiguePrecio()); etiquetaValle(); }
  else if (accion === 'tv') { dCuenta.close(); entrarTV(); }
  else if (accion === 'ambiente') { dCuenta.close(); abrirVisitas(); }
  else if (accion === 'tv-duerme') { fijarTeleDuerme(!teleDuermeActiva()); etiquetaTeleDuerme(); }
  else if (accion === 'titulo') { fijarTituloConSaldo(!tituloConSaldo()); etiquetaTitulo(); }
  else if (accion === 'tema') { fundirTema(); window.libroTema?.fijar(SIGUIENTE_TEMA[window.libroTema.preferencia()]); etiquetaTema(); }
  else if (accion === 'efectos') { window.libroEfectos?.fijar(SIGUIENTE_EFECTOS[window.libroEfectos.preferencia()]); etiquetaEfectos(); }
  else if (accion === 'volver') { const f = filaQueAbrio; filaQueAbrio = null; irA('menu', () => f?.focus()); }
  else if (accion === 'clave') irA('clave', () => { limpiarClave(); $('fc-actual').focus(); });
  else if (accion === 'historial') irA('historial', cargarHistorial);
  else if (accion === 'historia') { dCuenta.close(); setTimeout(verHistoria, 120); } // «Tu historia» ahora es una pestaña de la página
  else if (accion === 'retomar' && actualizarMarca()) {
    dCuenta.close();
    verHistoria();
    requestAnimationFrame(retomarAlbum);
  }
  else if (accion === 'cumple') { dCuenta.close(); setTimeout(abrirCumple, 120); }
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
  const lista = document.querySelector('#d-cuenta .dc-lista');
  if (lista) {
    const vestir = () => {
      for (const b of lista.querySelectorAll('button[data-cuenta]')) {
        vestirAjuste(b);
        if (dCuenta.open && !b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', trazoCuenta(b.dataset.cuenta));
      }
      sincronizarAccesos();
    };
    new IntersectionObserver((avisos) => $('dc-quien').toggleAttribute('data-visible', avisos.at(-1).isIntersecting),
      { root: dCuenta }).observe($('dc-quien'));
    $('cuenta-btn').addEventListener('click', () => {
      actualizarMarca();
      if (!$('dc-quien').querySelector('.dc-risco')) $('dc-quien').insertAdjacentHTML('beforeend', portadaCuenta());
      vestir();
    });
    new MutationObserver(vestir).observe(lista, { childList: true, subtree: true, characterData: true });
    vestir();
  }
}
