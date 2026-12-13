// 82 · El almanaque solo recibe el año, el calendario y el libro que
// ya está disponible. No mezcla una estimación del nodo con una fecha real.
import { HALVING_CADA, aniversario, entero } from './lib.js';

const fechaSV = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/El_Salvador' });
const diasAntes = (f, n) => new Date(Date.parse(f) - n * 864e5).toISOString().slice(0,10);
const fechaAnual = (anio, mesDia) => {
  if (!/^\d\d-\d\d$/.test(mesDia)) return null;
  const f = `${anio}-${mesDia}`;
  if (!Number.isFinite(Date.parse(f))) return null;
  if (new Date(f).toISOString().slice(0,10) === f) return f;
  return mesDia === '02-29' ? `${anio}-02-28` : null;
};

// 229 · El almanaque y la plaza comparten el mismo día salvadoreño.
// Las fechas estimadas de los bloques futuros solo se usan en Gráficos.
export function fiestasConfirmadas(red) {
  if (!red?.configurado || red.estado !== 'al-dia' || !Array.isArray(red.hoy) ||
      !Number.isSafeInteger(red.bloque?.altura) || !Number.isFinite(red.ahora)) return [];
  const eventos = [];
  for (const b of red.hoy) {
    if (!Number.isSafeInteger(b?.altura) || b.altura <= 0 || red.bloque.altura < b.altura ||
        !Number.isSafeInteger(b.ts) || b.ts <= 0 || b.ts > red.ahora || b.ts > 864e10) continue;
    if (b.tipo === 'millon' ? b.altura !== 1_000_000 : b.tipo !== 'halving' || b.altura % HALVING_CADA) continue;
    if (eventos.some(e => e.id === b.tipo)) continue;
    eventos.push({id:b.tipo, altura:b.altura, dia:fechaSV.format(new Date(b.ts * 1000))});
  }
  return eventos;
}

export function diasDelValle(anio, pascua, compras = [], cumples = [], red = null) {
  const f = (md) => `${anio}-${md}`;
  const dias = [];
  const poner = (id, desde, titulo, relato, hasta = desde) => dias.push({ id, desde, hasta, titulo, relato });
  poner('nuevo', f('01-01'), 'Año Nuevo', 'A medianoche el último cohete del año deja un camino de colores en el lago.');
  poner('flor', f('02-01'), 'El maquilishuat en flor', 'Las ramas se cubren de rosa. Al pasar el viento, los pétalos forman una alfombra a los pies de los osos.', diasAntes(f('03-01'), 1));
  poner('amistad', f('02-14'), 'Día de la Amistad', 'La casa del correo recibe sobres con sellos de corazón. Los pequeños llevan las cartas hasta la plaza.');
  poner('santa', diasAntes(pascua, 7), 'Semana Santa', 'El domingo llegan las palmas. El jueves y el viernes la plaza guarda silencio junto a las alfombras de aserrín.', pascua);
  poner('madre', f('05-10'), 'Día de la Madre', 'Con las primeras luces suenan las mañanitas. Al salir el sol llegan los ramos a la plaza.');
  poner('pizza', f('05-22'), 'Bitcoin Pizza Day', 'El 22 de mayo de 2010, Laszlo Hanyecz pagó 10,000 BTC por dos pizzas. Hoy los osos las comparten junto al horno.');
  poner('padre', f('06-17'), 'Día del Padre', 'Desde los hombros de papá, hasta la campana parece estar al alcance de una patita.');
  poner('feria', f('08-01'), 'Fiestas agostinas', 'La rueda asoma detrás de los tejados. El 5 y el 6 la familia se reúne en la plaza para compartir elotes.', f('08-06'));
  poner('patria', f('09-14'), 'Independencia', 'La tarde del 14 llega la antorcha. El 15, los tambores y las banderas azul y blanco acompañan el desfile.', f('09-15'));
  poner('nino', f('10-01'), 'Día del Niño', 'Por la mañana preparan la piñata. A las tres de la tarde empieza el juego en la plaza.');
  poner('difuntos', f('11-01'), 'Día de los Difuntos', 'El 1 de noviembre preparan las flores. Al anochecer del día 2, las velas acompañan los recuerdos en silencio.', f('11-02'));
  poner('mercado', f('12-01'), 'Mercado navideño', 'Huele a canela y a café recién hecho. Una estrella en lo alto del puesto anuncia la llegada de las posadas.', f('12-24'));
  const fechas = new Set(cumples.map((c) => fechaAnual(anio, c.cumple)).filter(Boolean));
  for (const fecha of fechas) poner('cumple', fecha, 'Cumpleaños en el valle', 'La familia enciende las velas del pastel y en lo alto de la sierra aparece un farol.');
  const primera = compras.reduce((a, c) => c.tipo !== 'venta' && (!a || c.fecha < a) ? c.fecha : a, '');
  const fecha = primera && fechaAnual(anio, primera.slice(5));
  const an = fecha && aniversario(compras, fecha);
  if (an) poner('libro', fecha, 'Aniversario del libro', an.anios === 1 ? 'Hace un año empezó el camino. Hoy florece una nueva rama en la sierra.' :
    `Han pasado ${an.anios} años desde la primera compra. Los osos abren el libro por su primera página.`);
  for (const b of fiestasConfirmadas(red)) {
    if (!b.dia.startsWith(`${anio}-`)) continue;
    if (b.id === 'millon') poner('millon',b.dia,'Bloque 1,000,000',
      'El nodo confirmó el bloque un millón. Un globo de la plaza lleva la noticia por el valle.');
    else poner('halving', b.dia, 'Halving de Bitcoin',
      `El nodo confirmó el bloque ${entero(b.altura)}. Desde ese bloque, el subsidio por cada bloque nuevo se reduce a la mitad.`);
  }
  return dias.sort((a,b) => a.desde.localeCompare(b.desde));
}

// Las fechas puntuales tienen prioridad visual sobre los periodos largos.
// El almanaque conserva todas las que coincidan ese día.
export function celebracionesDe(dias, hoy) {
  return dias.filter((e) => e.desde <= hoy && e.hasta >= hoy)
    .sort((a,b) => Number(b.desde===b.hasta) - Number(a.desde===a.hasta));
}
