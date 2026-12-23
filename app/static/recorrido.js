// (446) Recorrer el valle en 3D: la escena ocupa toda la pantalla y la cámara vuela de un lugar a otro, con un cartel que cuenta qué pasa
// ahí. Se pide al tocar el pueblo (puertas.js) y solo existe con el valle en 3D encendido. Lo que ocurre lo decide el valle de siempre.
import { R, reducido, rutaCercana, vozLibro } from './estado.js';
import { entero, escalaMontana, nombreHito, textoMeta } from './lib.js';
import { mudar } from './paisaje-3d.js';

/** Qué se ve en la plaza: el título y una línea por cada momento (`valle3d/fuente/momentos.js` y `guiones.js`). La prueba comprueba que no falta
 * ninguno. Lo del precio cuenta solo lo que hacen, nunca por qué. @type {Record<string, [string, string]>} */
export const MOMENTOS = {
  '': ['La plaza', 'Cada quien anda en lo suyo: hay pan recién hecho, globos y una carta por entregar.'],
  amanece: ['Pan francés y café', 'La panadera sale con la primera canasta. Alguien todavía bosteza.'],
  clases: ['La clase en la plaza', 'La maestra señala la pizarra y los oseznos levantan la patita por turnos.'],
  mercado: ['Día de mercado', 'Tomates, guineos, elotes y naranjas en su manta. Los oseznos escogen.'],
  siesta: ['La hora de la siesta', 'El osezno duerme en la hamaca y la abuela lo mece. El cartero cabecea de pie.'],
  trompo: ['Tarde de trompos', 'Dos trompos bailan en el suelo. Gana el que cae de último.'],
  fresca: ['Chocolate y plática', 'Los mayores conversan y los oseznos persiguen luciérnagas. No alcanzan ninguna.'],
  noche: ['La ronda de la noche', 'Casi todos duermen. El cartero da la vuelta con su farolito.'],
  pupusas: ['Pupusas al comal', 'La panadera palmea la masa y el comal humea. Todos esperan con su vaso.'],
  cuentos: ['Cuentos a la luz de la luna', 'La maestra lee entre velitas y nadie hace ruido.'],
  mejenga: ['La mejenga del domingo', 'Partido con la pelota nueva. Los mayores animan desde la orilla.'],
  atolada: ['Atol de elote', 'La olla está lista y hay un vaso para cada quien.'],
  lluvia: ['Llueve en el valle', 'Los oseznos miran desde el kiosco. Los demás abrieron su paraguas.'],
  charcos: ['Después de la lluvia', 'Carrerita, salto y al charco. La abuela señala el arcoíris.'],
  fresco: ['Algo calentito', 'La abuela reparte tazas y la plaza se junta a conversar.'],
  abrigo: ['Alrededor del brasero', 'Extienden las patitas al fuego mientras la maestra lee.'],
  aire: ['Piscuchas al viento', 'Dos piscuchas en el aire y mucho hilo por soltar.'],
  plaza: ['Baile en la plaza', 'Suena la guitarra, dos parejas bailan y las piscuchas miran desde arriba.'],
  meta: ['¡Fiesta en el valle!', 'Repica la campana: el libro llegó a una meta y la plaza entera baila.'],
  posada: ['Las posadas', 'María y José van en su burrito de puerta en puerta, y todos cantan.'],
  compras: ['Los preparativos', 'El cartero cuelga los últimos adornos del árbol.'],
  tamales: ['Los tamales', 'La abuela cuida la olla y llega otra tanda envuelta en hoja.'],
  cena: ['La cena', 'La mesa larga, seis velas y un brindis que va pasando de uno en uno.'],
  misa: ['La misa de gallo', 'Cada quien con su vela frente a la iglesia, y la campana.'],
  doce: ['¡Las doce!', 'Abrazos, cohetes en el cielo y la campana sin parar.'],
  estrena: ['Los estrenos', 'La pelota nueva ya está en el suelo. No duró ni la mañana en su caja.'],
  recalentado: ['El recalentado', 'La misma mesa de anoche, con más calma.'],
  limpia: ['Barriendo la plaza', 'La panadera y el cartero recogen lo que dejó la fiesta.'],
  espera: ['Casi Año Nuevo', 'Todos miran la torre y cuentan los minutos.'],
  guarda: ['Se guarda la Navidad', 'El árbol se desarma con cuidado. Las cajas, hasta diciembre.'],
  domingo: ['Camino a la iglesia', 'La puerta está abierta y van llegando de a poco.'],
  ramos: ['Domingo de Ramos', 'Cada quien trae su palma trenzada.'],
  silencio: ['Días de silencio', 'Una alfombra de aserrín y pocos pasos en la plaza.'],
  mananitas: ['Las mañanitas', 'Serenata y ramos para las mamás del valle.'],
  almuerzo: ['La mesa larga', 'Hoy se come en la plaza y cabe todo el mundo.'],
  adorna: ['Papel picado', 'De poste a poste, con la escalera y mucho cuidado.'],
  elotes: ['Elotes asados', 'Del brasero a la mano. Queman un poquito.'],
  baile: ['Las fiestas agostinas', 'Tres parejas, música y la plaza llena de color.'],
  patria: ['Mes de la patria', 'Banderitas azul y blanco por todas partes.'],
  antorcha: ['La antorcha', 'El cartero la lleva corriendo y los demás van detrás.'],
  farolitos: ['Los farolitos', 'Una vuelta a la plaza en fila, cada quien con su luz.'],
  desfile: ['El desfile', 'Tambor, banderas y paso marcado.'],
  cuelga: ['Día de los niños', 'Primero hay que colgar la piñata.'],
  pinata: ['¡Dale a la piñata!', 'Uno por turno. Todavía no se rompe.'],
  dulces: ['Lluvia de dulces', 'Se rompió la piñata y nadie se queda sin nada.'],
  difuntos: ['Flores para los que no están', 'Papel de colores, flores frescas y mucha calma.'],
  velitas: ['Las velitas', 'Una luz por cada recuerdo.'],
  mangos: ['Temporada de mangos', 'El canasto ya está lleno y siguen cayendo.'],
  padre: ['Día del padre', 'Un abrazo bien apretado para el cartero.'],
  paletero: ['Llegó el paletero', 'Suena la campanita y todos escogen sabor.'],
  cine: ['Cine en la plaza', 'Una sábana entre dos varas y una película de sombras.'],
  telescopio: ['Noche de telescopio', 'Sin luna se ven más estrellas. Se mira por turnos.'],
  globos: ['Un globo para cada quien', 'El truco está en no soltarlo.'],
  fotografo: ['La foto del pueblo', 'Quietos, sonrían… y uno que parpadeó.'],
  boda: ['Hay boda', 'Los novios bajo el arco de flores, y papelillos para todos.'],
  genesis: ['El primer bloque', 'Un 3 de enero, en 2009, empezó la cadena. La osezna señala los tres primeros eslabones.'],
  abuelos: ['Día de los abuelos', 'Flores y una tarjeta hecha a mano.'],
  cafe: ['El café al sol', 'Tres tendidos en la plaza. Hay que moverlo con el rastrillo.'],
  amistad: ['Día de la amistad', 'Tarjetas, corazones y un abrazo por cabeza.'],
  lectura: ['El día del libro', 'Cada quien con el suyo, a la sombra de la ceiba.'],
  cruz: ['El día de la cruz', 'La cruz de mayo con su papel de China y su fruta.'],
  cumple: ['Hoy hay cumpleaños', 'Cantan alrededor del pastel. Cuando se apagan las velas, todos aplauden.'],
  pizza: ['Las dos pizzas', 'Un 22 de mayo, en 2010, dos pizzas costaron 10,000 bitcoins. Aquí se comparten.'],
  arbol: ['Un árbol nuevo', 'Lo siembran entre todos y la osezna lo riega.'],
  maestro: ['Día del maestro', 'Una manzana y muchas flores para la maestra.'],
  moneda: ['La moneda en la plaza', 'Un 7 de septiembre, en 2021, bitcoin empezó a circular en El Salvador.'],
  cartas: ['Hoy hay carta', 'El cartero vació el bolso: una para cada quien.'],
  calabiuza: ['La Calabiuza', 'Ayotes con luz y ayote en miel junto al fuego.'],
  musicos: ['Día del músico', 'Guitarra, tambor y dos parejas que no se sientan.'],
};

const I = {
  plaza: '<path d="M4 10 12 4l8 6M6 10v9m12-9v9M4 19.5h16M9.5 19v-5h5v5"/>',
  tu: '<path d="M12 21s6-5.6 6-10a6 6 0 0 0-12 0c0 4.4 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
  cumbre: '<path d="M2.5 20 10 8l3.6 5.6L16 10.5 21.5 20ZM10 8V2.8l5 1.8-5 1.8"/>',
  laguna: '<path d="M3 15.5c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0M3 20c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0M8 11.5h8l-1.6-3H12V4"/>',
  tren: '<rect x="5" y="4" width="14" height="12.5" rx="3"/><path d="M5 10.5h14M8.6 13.6h.01M15.4 13.6h.01M8 20l1.6-3.5M16 20l-1.6-3.5"/>',
  gira: '<path d="M20 11a8 8 0 0 0-14.3-3.6L3.5 9.6M3.5 4.6v5h5M4 13a8 8 0 0 0 14.3 3.6l2.2-2.2m0 5v-5h-5"/>',
};
const dibujo = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[k]}</svg>`;
/** Cada lugar: su botón, su cartel y lo que dice. @type {[string, string, () => [string, string]][]} */
const LUGARES = [
  ['plaza', 'Plaza', () => MOMENTOS[valle.momento] ?? MOMENTOS['']],
  ['tu', '', () => {
    const p = rutaCercana().paradas[0];
    return [vozLibro() ? 'Aquí vamos' : 'Aquí vas', p ? `${entero(R.sats)} sats. La próxima parada es ${textoMeta(p.m)}, y ya tiene su carpa.` : `${entero(R.sats)} sats en el camino.`];
  }],
  ['cumbre', 'Cumbre', () => [`La cumbre: ${nombreHito(escalaMontana(R.sats, 3).campos.at(-1))}`, 'El guía, el de la camisita y el chiquitín guardan el lugar desde el primer día.']],
  ['laguna', 'Laguna', () => ['La laguna', 'El pescador tantea la caña desde el muelle. Los patos pasan de largo.']],
  ['tren', 'Tren', () => ['El viaducto', 'El tren cruza sobre el lago y silba antes de entrar al túnel.']],
  ['gira', 'Girar', () => ['Mira por donde quieras', matchMedia('(pointer: coarse)').matches ? 'Arrastra para girar y pellizca para acercarte.' : 'Arrastra para girar y usa la rueda para acercarte.']],
];

const ventana = document.createElement('dialog');
ventana.id = 'd-recorrido';
ventana.setAttribute('aria-label', 'Recorrer el valle');
ventana.innerHTML = `<div class="rv-cartel" aria-live="polite"></div>
  <button type="button" class="cierre-libro rv-cerrar" aria-label="Volver al libro"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-cerrar"/></svg></button>
  <div class="rv-barra" role="group" aria-label="Lugares del valle">${LUGARES.map(([k, n]) => `<button type="button" data-lugar="${k}" aria-pressed="false">${dibujo(k)}<span>${n}</span></button>`).join('')}</div>`;
document.body.append(ventana);
const cartel = ventana.querySelector('.rv-cartel'), barra = /** @type {HTMLElement} */ (ventana.querySelector('.rv-barra')), botones = [...barra.children].map((b) => /** @type {HTMLButtonElement} */ (b));
let valle, dicho = '';

/** El cartel cambia si cambia lo que pasa: la hora sigue corriendo mientras se mira. */
function cuenta() {
  const lugar = LUGARES.find(([k]) => k === ventana.dataset.lugar);
  if (!valle || !lugar) return;
  const [titulo, linea] = lugar[2]();
  if (dicho === titulo + linea) return;
  dicho = titulo + linea;
  const texto = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p');
  h.textContent = titulo;
  p.textContent = linea;
  texto.append(h, p);
  if (lugar[0] === 'plaza') {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: 'Entrar a las casas' });
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => import('./puertas.js').then((m) => m.abrirPueblo()));
    texto.append(b);
  }
  cartel.replaceChildren(texto);
}
function ir(k) {
  if (!valle) return;
  if (k === 'gira') { if (!valle.libre) valle.suelta(); } else valle.ve(k, 1.7);
  ventana.dataset.lugar = k;
  for (const b of botones) b.setAttribute('aria-pressed', String(b.dataset.lugar === k));
  cuenta();
}
for (const b of botones) b.addEventListener('click', () => ir(b.dataset.lugar));
barra.addEventListener('keydown', (e) => {
  const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key], i = botones.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
  if (!paso || i < 0) return;
  e.preventDefault();
  const b = botones[(i + paso + botones.length) % botones.length];
  b.focus();
  ir(b.dataset.lugar);
});
ventana.querySelector('.rv-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  clearInterval(reloj);
  document.documentElement.removeAttribute('data-recorre');
  // El lienzo vuelve a su sitio y la cámara regresa sola a la portada.
  if (valle) { const v = valle; valle = null; mudar(null); v.ve('portada', 1.3); }
});
let reloj = 0;
new ResizeObserver(() => valle?.mide()).observe(ventana);

export function recorrer(lugar = 'plaza') {
  if (ventana.open) return;
  const raiz = document.documentElement;
  botones[1].lastElementChild.textContent = vozLibro() ? 'Sendero' : 'Tú';
  // Primero se retiran las cifras y los botones; después la escena pasa a ocuparlo todo.
  raiz.setAttribute('data-recorre', '');
  setTimeout(() => {
    dicho = '';
    ventana.showModal();
    valle = mudar({ marco: ventana, pie: () => barra.offsetHeight + 26, alApagar: () => ventana.close() });
    if (!valle) { ventana.close(); return; }
    ir(lugar);
    botones.find((b) => b.dataset.lugar === lugar)?.focus({ preventScroll: true });
    reloj = window.setInterval(cuenta, 2000);
  }, reducido() ? 0 : 260);
}
