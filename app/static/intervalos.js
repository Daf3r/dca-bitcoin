// Una ventana apunta a los cierres existentes. El último puede ser la
// cotización viva. Los días se calculan en UTC como el eje de la curva.
const DIA = 864e5;
const limitar = (n, a, b) => Math.max(a, Math.min(n, b));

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

export function periodoAnterior(serie, v) {
  if (!v) return null;
  const dias = v.hasta - v.desde;
  const inicio = v.desde - dias;
  if (dias < 1 || inicio < 0 || v.hasta >= serie.length) return null;
  const base = Date.parse(serie[inicio].fecha);
  for (let i = inicio; i <= v.hasta; i++) {
    const { fecha, p } = serie[i];
    if (!(p > 0) || !Number.isFinite(p) || Date.parse(fecha) !== base + (i - inicio) * DIA) return null;
  }
  // El precio del límite común es el cierre de la primera variación y
  // el punto de partida de la segunda. Aquí no se cuentan operaciones.
  return {
    dias,
    anterior: serie.slice(inicio, v.desde + 1),
    variacion: (serie[v.desde].p / serie[inicio].p - 1) * 100,
    variacionActual: (serie[v.hasta].p / serie[v.desde].p - 1) * 100,
  };
}
