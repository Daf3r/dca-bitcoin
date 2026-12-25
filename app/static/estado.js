import { resumen, hoyISO } from './calculos-portada.js';
import { rumboDelLibro } from './rumbo.js';
import { sinMovimiento } from './movimiento.js';

export const $ = (id) => document.getElementById(id);
export const reducido = sinMovimiento; // sin animación (nivel «ninguno» de efectos.js, que también atiende el ajuste del sistema)

/** (522) Pide un módulo de los que se bajan solo al usarse, con la versión de la página. */
export const traer = (nombre) => { const url = new URL(`./${nombre}.js`, import.meta.url); url.search = new URL(import.meta.url).search; return import(url.href); };

export const S = {
  compras: [], cargado: false, errorCarga: false, plan: null,
  redRecibida: 0, // cuándo llegó la respuesta vigente del nodo
  precio: null, precioTs: 0, precioRecibido: 0, reconectandoPrecio: false, fuente: '', viejo: false, errorPrecio: false,
  historico: [], histEstado: 'cargando', histDesde: null, histPendiente: false, histError: false, animoDia: null, rango: null,
  traslados: [],
  wallets: [], walletsLeidas: false, // una respuesta vacía también confirma que solo existe «Mi wallet»
  piedritas: [], // las piedritas de los lectores en las compras (15B): { compra_id, quien, creado }
  cumples: [], // los cumpleaños que puso la familia (15B): { nombre, cumple: 'MM-DD' }
  cumple: null, // el tuyo
  ositos: [], // el osito de cada quien (574): { nombre, quien, ropa, casa }, con los nombres cortos de ositos-familia.js
  mensajes: [], // las frases de las banderas (15A): { hito, texto, sellado, por }
  firmas: [], // el libro de cumbre (19): { id, hito, quien, texto, creado, editado, mia }
  montana: null, // el nombre de la montaña (19), si quien anota le puso uno
  fiesta: null, // (59) la fiesta de hoy (`/api/fiesta`): { dia, hito: { meta, rango, id } | null, halving }
  capsulas: [], // las cartas selladas (15A): { id, abre_fecha, abre_sats, abierta, autor, mia, anota, texto (solo si ya se abrió), … }
  usuario: null, rol: null, borradores: null,
  espacioLectura:null, lecturaIntegra:false, visita:0,
  familia: null, // el valle (22): { personas, iniciales } de las cuentas activas (llega con /api/yo)
};
export let R = resumen([], null);
// La portada y el mapa comparten el mismo recorrido. Solo se calcula
// si se va a mostrar. Una cotización actualizada no cambia las paradas.
let recorrido=null, fechaRuta='';
export function rutaCercana() {
  const hoy=hoyISO();
  if (!recorrido || fechaRuta!==hoy) {
    recorrido=rumboDelLibro(R,hoy);
    fechaRuta=hoy;
  }
  return recorrido;
}

// apertura.js entrega el mismo arreglo de la lectura inicial a la
// cabecera y a cargarCompras. Solo se comparte ese primer informe.
// Una edición, el cambio de día o una cotización nueva invalidan el pase.
let anticipo;
export function adelantarResumen(compras, precio, hoy = hoyISO()) {
  fijarR(resumen(compras, precio, hoy));
  anticipo = {compras, precio, hoy};
}
export function actualizarResumen(compras, precio, hoy = hoyISO()) {
  const a = anticipo;
  anticipo = undefined;
  if (a && a.compras === compras && a.precio === precio && a.hoy === hoy) return;
  fijarR(resumen(compras, precio, hoy));
}

/** R se reasigna solo desde aquí: los demás módulos la leen (enlace vivo) pero no la pueden asignar. */
export function fijarR(nuevo) {
  anticipo = undefined;
  if (recorrido && (R.sats!==nuevo.sats || R.n!==nuevo.n || R.items.some((c,i)=>{
    const o=nuevo.items[i];
    return !o || c.fecha!==o.fecha || c.sats!==o.sats || c.tipo!==o.tipo || c.extra!==o.extra || c.monto!==o.monto;
  }))) recorrido=null;
  R=nuevo;
}

export { api, normalizar } from './api.js';

// Ni recuperar la red ni recibir otro histórico renueva la cotización.
// Tres lecturas de 30 segundos sin respuesta también apagan la señal.
export function avisoPrecio(ahora = Date.now()) {
  if (navigator.onLine === false) return 'Sin conexión';
  if (S.errorPrecio || S.viejo || (S.precioRecibido && ahora - S.precioRecibido >= 90_000)) {
    return S.precio ? 'Sin actualizar' : 'Precio no disponible';
  }
  return S.reconectandoPrecio ? 'Reconectando' : '';
}

/** Los cierres del gráfico no se sustituyen con una cotización de reserva. */
export const precioVigente = () => S.viejo || S.errorPrecio ? null : S.precio;
// Hasta saber el rol, la interfaz se muestra como solo lectura.
export const esAdmin = () => S.rol === 'admin';
// La altura del valle depende del espacio del botón flotante. Confirmar
// la pista local antes de medir, también al abrir con otra cuenta.
export function ajustarRol({ rol, mantenimiento }) {
  document.documentElement.toggleAttribute('data-boton', rol === 'admin' && !mantenimiento);
  document.documentElement.toggleAttribute('data-lector', rol !== 'admin');
}
/**
 * ¿Se habla «del libro» y no de «ti»? (campamento 17) Sí para quien solo mira: el saldo no es suyo ni el punto del sendero es él.
 * Mientras no llega la cuenta vale la pista del dispositivo (`html[data-lector]`, efectos.js) para que el rótulo no cambie al cargar.
 */
export const vozLibro = () => (S.rol ? S.rol !== 'admin' : document.documentElement.hasAttribute('data-lector'));
/**
 * Quién lleva el libro, si el navegador ya lo sabe: sale de sus cartas (`anota`, 573: las escribe cada quien) y de los mensajes de las banderas. No se le pregunta nada nuevo al servidor: sin ese dato, quien lo use dice «quien lleva el libro».
 */
export const quienAnota = () => S.capsulas?.findLast?.((c) => c.anota)?.autor ?? S.mensajes?.findLast?.((m) => m.por)?.por ?? null;
