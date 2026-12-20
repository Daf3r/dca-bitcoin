import { aFecha, fechaCorta, muestrear } from './lib.js';

// Una ventana apunta a los cierres existentes. El último puede ser la
// cotización viva. Los días se calculan en UTC como el eje de la curva.
const DIA = 864e5;
const limitar = (n, a, b) => Math.max(a, Math.min(n, b));

const formatoMes = new Intl.DateTimeFormat('es-SV', { month: 'short', year: 'numeric' });
export const mesDelEje = (fecha) => formatoMes.format(aFecha(fecha)).replace('.', '');

// Las marcas indican tiempo transcurrido. No dependen de cuántos puntos
// tenga una semana ni de si el muestreo retuvo más cierres en un extremo.
// Las series y sus huecos se siguen dibujando con sus puntos originales.
export function ejeTemporal(t0, t1, W, H, margen) {
  const dias = Math.round((t1 - t0) / DIA);
  const ancho = W - margen.l - margen.r;
  const cantidad = Math.min(dias + 1, ancho >= 440 ? 5 : ancho >= 210 ? 3 : 2);
  let eje = '';
  for (let k = 0; k < cantidad; k++) {
    const dia = Math.round(dias * k / Math.max(1, cantidad - 1));
    const fecha = new Date(t0 + dia * DIA).toISOString().slice(0, 10);
    const texto = dias <= 182 ? fechaCorta(fecha) : mesDelEje(fecha);
    const x = (margen.l + ancho * (dias ? dia / dias : .5)).toFixed(1);
    const ancla = cantidad === 1 ? 'middle' : k === 0 ? 'start' : k === cantidad - 1 ? 'end' : 'middle';
    if (cantidad > 1 && ancla === 'middle') eje += `<path class="g-division" d="M${x} ${margen.t}V${H - margen.b}"/>`;
    eje += `<text class="g-t g-fecha" x="${x}" y="${H - 8}" text-anchor="${ancla}">${texto}</text>`;
  }
  return eje;
}

// Ancho de las cifras a 12 px más separación para que el punto de una
// compra quede libre. Sin medidas de DOM durante el cambio de vista.
export function margenCifras(ticks, formato) {
  return 18 + 7 * Math.max(0, ...ticks.map(v => formato(v).length));
}

export function rangoInicial(serie, hoy, rango) {
  if (serie.length < 2) return null;
  const corte = rango && new Date(Date.parse(hoy) - rango * DIA).toISOString().slice(0, 10);
  const desde = corte ? serie.findIndex(p => p.fecha >= corte) : 0;
  if (desde < 0 || desde >= serie.length - 1) return null;
  return { desde, hasta: serie.length - 1 };
}

// Al abrir los dedos conservar bajo ellos el día señalado. Al moverlos
// a la vez recorrer el histórico con el mismo ancho de ventana.
export function encuadrar(n, v, factor, origen = .5, destino = origen) {
  if (n < 2 || !v || !(factor > 0)) return v;
  const pasos = v.hasta - v.desde;
  const ancho = limitar(Math.round(pasos / factor), Math.min(n - 1, 7), n - 1);
  const ancla = v.desde + pasos * origen;
  const desde = limitar(Math.round(ancla - ancho * destino), 0, n - 1 - ancho);
  return { desde, hasta: desde + ancho };
}

// Separar antes de muestrear. Tras reducir la curva, dos puntos seguidos
// pueden representar días lejanos aunque haya cierres para todo el periodo.
export function tramosDePrecio(serie, tope) {
  if (!serie.length) return [];
  const tramos = [];
  let inicio = 0, anterior = Date.parse(serie[0].fecha);
  for (let i = 1; i <= serie.length; i++) {
    if (i < serie.length) {
      const fecha = Date.parse(serie[i].fecha);
      const seguido = fecha === anterior + DIA;
      anterior = fecha;
      if (seguido) continue;
    }
    const tramo = i - inicio === serie.length ? serie : serie.slice(inicio, i);
    const cantidad = Math.max(1, Math.round(tope * tramo.length / serie.length));
    const muestra = muestrear(tramo, cantidad);
    // muestrear conserva el último cierre. Aquí también interesa el primero.
    if (muestra[0] !== tramo[0]) muestra.unshift(tramo[0]);
    tramos.push(muestra);
    inicio = i;
  }
  return tramos;
}

export function periodoAnterior(serie, v) {
  if (!v || !serie[v.desde] || !serie[v.hasta] || v.desde >= v.hasta) return null;
  const limite = Date.parse(serie[v.desde].fecha);
  const dias = (Date.parse(serie[v.hasta].fecha) - limite) / DIA;
  if (!Number.isInteger(dias) || dias < 1) return null;
  // La misma duración real aunque falten cierres entre los extremos.
  // Nunca tomar el precio del día vecino como referencia.
  const base = limite - dias * DIA;
  const inicio = serie.findIndex(p => Date.parse(p.fecha) === base);
  if (inicio < 0 || inicio >= v.desde) return null;
  let ultimo = base - DIA;
  for (let i = inicio; i <= v.hasta; i++) {
    const { fecha, p } = serie[i];
    const t = Date.parse(fecha);
    if (!(p > 0) || !Number.isFinite(p) || !(t > ultimo) || (t - base) % DIA !== 0) return null;
    ultimo = t;
  }
  return {
    dias,
    anterior: serie.slice(inicio, v.desde + 1),
    huecos: v.hasta - inicio < 2 * dias,
    variacion: (serie[v.desde].p / serie[inicio].p - 1) * 100,
    variacionActual: (serie[v.hasta].p / serie[v.desde].p - 1) * 100,
  };
}
