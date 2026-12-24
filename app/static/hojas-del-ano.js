// Las doce hojas del calendario para imprimir (508): qué va en cada día. Solo cuentas, sin página; las fechas son las del almanaque.
import { diasDelValle } from './dias-del-valle.js';

const dos = (n) => String(n).padStart(2, '0');
const mueve = (f, n) => new Date(Date.parse(f) + n * 864e5).toISOString().slice(0, 10);
const { sin, PI } = Math;

/** Las lunas llenas de un año, en fechas de El Salvador (Meeus, cap. 49, con los términos que mueven más de media hora). */
export function lunasLlenas(anio) {
  const r = PI / 180, dias = [];
  for (let k = Math.floor((anio - 2000) * 12.3685) - 1.5; dias.length < 16; k++) {
    const t = k / 1236.85, m = (2.5534 + 29.1053567 * k) * r, l = (201.5643 + 385.81693528 * k + 0.0107582 * t * t) * r, f = (160.7108 + 390.67050284 * k) * r, e = 1 - 0.002516 * t;
    const jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * t * t - 0.40614 * sin(l) + 0.17302 * e * sin(m) + 0.01614 * sin(2 * l) + 0.01043 * sin(2 * f) + 0.00734 * e * sin(l - m) - 0.00515 * e * sin(l + m);
    dias.push(new Date((jde - 2440587.5 - 0.0008 - 0.25) * 864e5).toISOString().slice(0, 10)); // −70 s de tiempo dinámico y −6 h
  }
  return dias.filter((d) => d.startsWith(`${anio}-`));
}

/** Los asuetos nacionales (Código de Trabajo, art. 190). */
export const asuetos = (anio, pascua) => [mueve(pascua, -3), mueve(pascua, -2), mueve(pascua, -1), ...['01-01', '05-01', '05-10', '06-17', '08-06', '09-15', '11-02', '12-25'].map((d) => `${anio}-${d}`)];

/** Lo que se escribe en cada día: { 'AAAA-MM-DD': ['Día de la Madre'] }. */
export function fiestasPorDia(anio, pascua, compras = [], cumples = [], red = null) {
  const dias = {}, poner = (f, t) => { dias[f] ??= []; dias[f].push(t); };
  for (const [d, t] of [['01-06', 'Reyes'], ['05-01', 'Día del Trabajo'], ['05-03', 'Día de la Cruz'], ['08-01', 'Fiestas agostinas'], ['08-06', 'El Salvador del Mundo'], ['09-14', 'La antorcha'], ['09-15', 'Independencia'],
    ['11-01', 'Todos los Santos'], ['11-02', 'Día de los Difuntos'], ['12-01', 'Mercado navideño'], ['12-24', 'Nochebuena'], ['12-25', 'Navidad'], ['12-31', 'Fin de año']]) poner(`${anio}-${d}`, t);
  for (const [n, t] of [[-7, 'Domingo de Ramos'], [-3, 'Jueves Santo'], [-2, 'Viernes Santo'], [-1, 'Sábado de Gloria'], [0, 'Domingo de Pascua']]) poner(mueve(pascua, n), t);
  // Lo de un solo día sale del almanaque; los cumpleaños llevan aquí su nombre.
  for (const e of diasDelValle(anio, pascua, compras, [], red)) if (e.desde === e.hasta) poner(e.desde, e.titulo);
  for (const c of cumples) {
    if (!/^\d\d-\d\d$/.test(c.cumple)) continue;
    const bisiesto = new Date(Date.UTC(anio, 1, 29)).getUTCMonth() === 1;
    poner(`${anio}-${c.cumple === '02-29' && !bisiesto ? '02-28' : c.cumple}`, `Cumpleaños de ${c.nombre}`);
  }
  return dias;
}

/** Las semanas de un mes, de domingo a sábado: cada día es su fecha, o nulo si es de otro mes. */
export function semanas(anio, mes) {
  const hueco = new Date(Date.UTC(anio, mes, 1)).getUTCDay(), n = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((hueco + n) / 7) }, (_, s) => Array.from({ length: 7 }, (_, d) => { const x = s * 7 + d - hueco + 1; return x > 0 && x <= n ? `${anio}-${dos(mes + 1)}-${dos(x)}` : null; }));
}

/** La escena del valle y la frase de cada mes. La alfombra de Semana Santa va en el mes de la Pascua, marzo o abril; el otro lleva el amanecer. */
export function escenas(pascua) {
  const santa = ['santa', 'La plaza guarda silencio junto a la alfombra de aserrín.'], alba = ['alba', 'Amanece en el valle, con la neblina todavía sobre el río.'], enMarzo = pascua.slice(5, 7) === '03';
  return [
    ['nuevo', 'Los primeros cohetes del año sobre la plaza.'], ['flor', 'El maquilishuat se cubre de rosa.'], enMarzo ? santa : alba, enMarzo ? alba : santa,
    ['madre', 'Con las primeras luces suenan las mañanitas.'], ['padre', 'En la plaza, un abrazo para papá.'], ['lluvia', 'Llueve en el valle, y bajo la sombrilla caben todos.'],
    ['feria', 'Fiestas agostinas: hay elotes en la plaza.'], ['patria', 'Banderas azul y blanco para el desfile.'], ['nino', 'La piñata ya cuelga; el juego empieza a las tres.'],
    ['viento', 'Vientos de noviembre: vuelan las piscuchas.'], ['mercado', 'Huele a canela y a café recién hecho.'],
  ];
}
