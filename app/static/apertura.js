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
