// La escena de Resumen solo necesita los datos de la portada y cuatro
// lecturas del libro. El resto de los módulos puede seguir descargándose.
import { $, R, S, esAdmin, reducido, rutaCercana, vozLibro } from './estado.js';
import './casa.js';
import { abrirMontana, subir } from './montana.js';
import { trajeDeRuta } from './arte-paradas.js';
import { colocaLetrero } from './letrero.js';
import {
  aniosDelLibro, aniversario, bosqueFamiliar, chocolateDelHito, cumpleHoy, eco, farolDeLaRed,
  farolDelHito, fiestaPorVer, hayAurora, hoyISO, llevaTu, lluviaEstrellas, mesesDelLibro, primeraCompra,
} from './lib.js';

export const MS_ENTRADA = 2400;
export const diaVista = () => { try { return localStorage.getItem('libro.dia') || hoyISO(); } catch { return hoyISO(); } };
export const CLAVE_VISTAS = 'libro.fiestas';
export const vistas = () => { try { return localStorage.getItem(CLAVE_VISTAS) ?? ''; } catch { return ''; } };

function chocolateHoy(fiesta) {
  try { if (localStorage.getItem('libro.chocolate') === '1') return true; } catch { /* sin almacenamiento */ }
  return chocolateDelHito(fiesta, vistas(), hoyISO());
}

export function bajoSaldo() {
  return document.querySelector('.saldo').getBoundingClientRect().bottom - (Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tv-dy')) || 0);
}

export function medidasValle(host) {
  const techo = bajoSaldo() - host.getBoundingClientRect().top;
  const pie = Number.parseFloat(getComputedStyle(host).getPropertyValue('--pie')) || 104;
  return { ancho: host.clientWidth, alto: host.clientHeight, techo, pie };
}

// Un solo plano para la apertura, las compras y los cambios de tamaño.
// El adelanto nunca publica S.cargado ni escribe en las listas del libro.
export function opcionesValle({ techo, pie }, inicio, plantar, traje, datos = S) {
  const { compras, fiesta, familia, mensajes, firmas, cumples } = datos;
  const libro = vozLibro(), dia = diaVista(), ruta = rutaCercana();
  return {
    techo, pie, inicio, plantar, libro, tocable: true,
    // En el dibujo, el letrero va a la izquierda del animal que visita; con el valle en 3D o su foto, donde siempre (letrero.js).
    letrero: (W, H, fauna, lago) => {
      const dibujo = !document.documentElement.matches('[data-tresd], [data-espera3d], [data-fija]'), toque = Math.min(lago.cy - 24, (fauna.alLado ? H : fauna.y - 1) - 48);
      const l = colocaLetrero(W, H, dibujo && W >= 700 ? { x: fauna.x - 10 } : null, dibujo && W < 1100 ? { x0: lago.cx - lago.rx, x1: lago.cx + lago.rx, y0: Math.min(toque, lago.cy - lago.ry), y1: Math.max(toque + 48, lago.cy + lago.ry * 0.8) } : null);
      const x = dibujo && l && W < 700 && l.caja[3] > fauna.y ? Math.min(fauna.x, l.caja[0] - 8 - fauna.lado) : fauna.x;
      // Hasta dónde llega la zona de la calle: ni el animal ni el letrero quedan debajo.
      // Si el letrero se queda delante de la laguna, el agua se toca hasta donde empieza la tabla. Y en el dibujo, ningún rótulo se le encima.
      const moja = dibujo && l && l.caja[0] < lago.cx + lago.rx && l.caja[2] > lago.cx - lago.rx && l.caja[3] > toque && l.caja[1] < toque + 48;
      return { ...fauna, x, agua: moja ? Math.max(l.caja[1], toque + 20) : Infinity, caja: dibujo && l ? l.caja : null, calle: (y) => dibujo && l && l.caja[1] < y + 48 && l.caja[3] > y ? Math.min(x, l.caja[0]) : x };
    },
    sats: R.sats, meta: R.meta, etapa: R.etapa, compras: R.nCompras, ventas: R.nVentas,
    fechas: Object.fromEntries(R.camino.map(h => [h.m, h.fecha])),
    plantas: bosqueFamiliar(R.items, R.nCompras), mensajes, firmas, puedeEscribir: esAdmin(),
    cumples: cumpleHoy(cumples, dia), aurora: hayAurora(R.racha), eco: eco(compras, R.sats),
    aniv: Boolean(aniversario(compras, dia)), lluvia: lluviaEstrellas(dia)?.fuerza ?? 0,
    memoria: R.sats <= 0 ? Math.max(0, ...R.items.map(c => c.satsAcum ?? 0)) : 0,
    personas: familia?.personas ?? 0, iniciales: familia?.iniciales ?? '',
    primera: primeraCompra(compras), meses: mesesDelLibro(compras, dia), anios: aniosDelLibro(compras, dia),
    farolHito: (farolDelHito(fiesta, hoyISO()) && !fiestaPorVer(fiesta, vistas(), hoyISO())) || farolDeLaRed(S.red, vistas()),
    tazas: chocolateHoy(fiesta), lleva: { ...llevaTu(R, dia, { libro }), traje: traje(ruta) },
  };
}

let anticipo;
const habilitar = permitir => {
  for (const id of ['m-parada', 'm-banderas', 'm-agua', 'm-pueblo', 'm-fauna']) $(id).inert = !permitir;
};

export function adelantarValle(yo, compras, detalles) {
  const raiz = document.documentElement;
  const host = $('montana');
  if (S.cargado || document.hidden || !$('principal').inert || raiz.matches('[data-discreto],[data-tv]')) return;
  const medidas = medidasValle(host);
  if (!medidas.ancho || !medidas.alto) return;
  const opciones = opcionesValle(medidas, 0, false, trajeDeRuta, { compras, familia: yo.familia, ...detalles });
  habilitar(false);
  const previo = { medidas, compras, yo, detalles, dia: diaVista(), sats: R.sats };
  anticipo = previo;
  previo.dibujo = abrirMontana(host, opciones).then(vigente => {
    if (!vigente) return null;
    const hasta = performance.now() + (reducido() || !opciones.sats ? 0 : MS_ENTRADA);
    if (opciones.sats) subir(0, opciones.sats, MS_ENTRADA, null, true);
    return hasta;
  }).catch(error => {
    // Se vuelve a intentar con la ruta normal de entrada del libro.
    console.warn('No se pudo adelantar el valle.', error.name);
    return false;
  });
}

// Los datos y la geometría tienen que seguir siendo los mismos. El dibujo
// normal invalida la generación anterior si llegó un giro o una corrección.
export function recibirValle(medidas, animar) {
  const a = anticipo;
  if (!a) return null;
  anticipo = null;
  habilitar(true);
  if (!animar || a.compras !== S.compras || a.sats !== R.sats || a.dia !== diaVista() ||
      a.yo.rol !== S.rol || a.yo.usuario !== S.usuario || (a.yo.familia ?? null) !== S.familia ||
      Object.entries(a.detalles).some(([k, v]) => S[k] !== v) ||
      Object.entries(medidas).some(([k, v]) => Math.abs(v - a.medidas[k]) > 1)) return null;
  return a.dibujo;
}
