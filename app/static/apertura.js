// Solo el libro arranca estas tres consultas. La cabecera y el resto de
// la página comparten sus respuestas, incluso si llegan en otro orden.
// Cada lector consume la primera promesa una vez. Las actualizaciones y
// los reintentos siguientes vuelven al servidor mediante api().
import { api, normalizar } from './api.js';

function primera(consultar) {
  let pendiente = consultar();
  // La conexión puede fallar antes de que se evalúe el segundo módulo.
  // El consumidor recibe el rechazo original para gestionar el error.
  pendiente.catch(() => {});
  return {
    ver: () => pendiente,
    tomar() {
      const p = pendiente;
      pendiente = null;
      return p ?? consultar();
    },
  };
}

const yo = primera(() => api('/api/yo',{lecturaLocal:true}));
const precio = primera(() => api('/api/precio'));
const compras = primera(async () => (await api('/api/compras')).map(normalizar));

export const leerCuenta = yo.tomar;
export const leerPrecio = precio.tomar;
export const leerCompras = compras.tomar;
export const primerasLecturas = () => Promise.all([yo.ver(), precio.ver(), compras.ver()]);

/** Desde la primera compra (o un año, si es más reciente), con el tope de 10 años del servidor. */
export function inicioHistorico(primera) {
  const hoy = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  const anio = iso(new Date(hoy - 365 * 864e5));
  const tope = iso(new Date(hoy - 3650 * 864e5));
  return primera && primera < anio ? (primera < tope ? tope : primera) : anio;
}

// El saldo ya apareció. La consulta puede avanzar mientras termina la
// descarga del valle. La primera lectura usa el resultado una sola vez
// y solo si el intervalo coincide, también si cambia el día.
let cierres;
const solicitar = desde => api(`/api/historico?desde=${desde}`);
export function adelantarHistorico(primera) {
  if (cierres) return;
  const desde = inicioHistorico(primera);
  const lectura = solicitar(desde);
  lectura.catch(() => {}); // El consumidor de datos.js trata el rechazo.
  cierres = { desde, lectura };
}

export function leerHistorico(desde) {
  const previa = cierres;
  cierres = null;
  return previa?.desde === desde ? previa.lectura : solicitar(desde);
}

// Los detalles que necesita la montaña viajan durante la carga de los
// interiores. La primera lectura del libro recoge esas mismas promesas.
const detalles = ['mensajes', 'cumples', 'firmas', 'fiesta'];
let pendientes;
async function cargarDetalles() {
  const pares = await Promise.all(detalles.map(async k => {
    try { return [k, await api('/api/' + k)]; }
    catch { return null; } // Conservar el último valor de esa lectura en el libro.
  }));
  return Object.fromEntries(pares.filter(Boolean));
}

export async function adelantarDetalles() {
  pendientes ??= cargarDetalles();
  const datos = await pendientes;
  return detalles.every(k => k in datos) ? datos : null;
}

export function leerDetalles() {
  const lecturas = pendientes ?? cargarDetalles();
  pendientes = null;
  return lecturas;
}
