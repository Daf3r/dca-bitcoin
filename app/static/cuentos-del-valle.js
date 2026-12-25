// (584) Los cuentos que la maestra lee en la plaza, para leerlos aquí también. Se pide al tocar «Leer el cuento». Son de esta app: nadie más los
// tiene. Cada uno son sus párrafos, en el orden de `TITULOS` (noches-de-cuento.js).
import { momentoEn } from './fechas-3d.js';
import { cuentoDe, TITULOS } from './noches-de-cuento.js';
import { callar, leer, vozEspanol } from './escuchar.js';

export const CUENTOS = [
  [
    'Todas las noches, un conejo subía a la piedra más alta del prado y decía: «Buenas noches, luna». La luna nunca contestaba. «Será que está ocupada», pensaba él, y se iba a dormir.',
    'Una noche se resfrió y no pudo subir. Entonces oyó unos golpecitos en la ventana. Era un rayito de luz, muy delgado, que venía desde arriba.',
    '—Disculpe —dijo el rayito—. Manda a preguntar la luna si usted está bien. Dice que sin su saludo no sabe a qué hora empezar.',
    'El conejo se sonó la nariz, se asomó y saludó. Esa noche la luna empezó un poquito tarde.',
  ],
  [
    'En una esquina vivía un farol al que le daba pena apagarse por la mañana. «¿Y si alguien todavía me necesita?», decía. Y se quedaba prendido a pleno sol, sin que nadie se diera cuenta.',
    'El farolero sí se dio cuenta. No lo regañó: se sentó a su lado a tomar café.',
    '—Cuando usted se apaga —le contó—, el sol sabe que ya puede subir. Hoy lo está esperando.',
    'El farol miró hacia el cerro. Detrás asomaba una orillita dorada, muy educada, haciendo fila.',
    '—Ah —dijo—. Entonces, buenos días.',
    'Y se apagó, muy orgulloso.',
  ],
  [
    'Una piscucha roja quería llevarle una nube a su osito, que nunca había tocado ninguna. Subió hasta que el hilo dijo:',
    '—Hasta aquí llego yo.',
    '—Solo un poquito más —pidió ella.',
    'El hilo se estiró, se estiró, y la piscucha rozó la nube más gorda con la punta de la cola.',
    'Cuando bajó, el osito la revisó por todos lados. No traía ninguna nube. Pero la cola venía mojada, y al exprimirla le cayeron tres gotas en la patita.',
    '—Es una nube chiquita —dijo él.',
    'Y la cuidó toda la tarde, hasta que se secó.',
  ],
  [
    'En la laguna vivía un pez que guardaba lluvias. Tenía la de mayo, que hacía cosquillas. Tenía la de septiembre, que llegaba con tambores. Tenía una de un martes, que duró cuatro gotas.',
    '—¿Y dónde las guarda? —le preguntó una rana, que no veía ninguna.',
    'El pez señaló con la aleta: arriba, abajo, a los lados. Agua por todas partes.',
    'La rana se quedó pensando. Llevaba toda la vida nadando en la colección y nunca había pagado entrada.',
  ],
  [
    'El Cipitío tenía un sombrero tan grande que, cuando llovía, se mojaban todos menos él. Un día se le metió debajo una gallina. Después, dos perros. Después, una señora con sus compras y un músico con su guitarra.',
    '—Aquí cabe uno más —decía siempre el Cipitío.',
    'Cuando escampó, nadie quería salir. El músico ya iba por la cuarta canción y la señora había repartido el pan.',
    'El Cipitío asomó la cara y miró para arriba, muy serio, contando nubes. Hacía falta otra lluvia para el día siguiente.',
  ],
  [
    'Invitaron a la tortuga a una fiesta el domingo. Como se conocía, salió el lunes.',
    'El martes ayudó a una hormiga con una hoja. El miércoles se quedó oyendo un río. El jueves aprendió una canción y el viernes se la enseñó a un grillo.',
    'El sábado por la tarde llegó. Todavía no había nadie.',
    '—Llegué temprano —dijo, sin poder creerlo.',
    'Al otro día le preguntaron qué tal estuvo la fiesta.',
    '—Muy bonita —contestó la tortuga—. Empezó el lunes.',
  ],
  [
    'Había un tren que pasaba por el pueblo a medianoche y le preocupaba despertar a la gente. Probó a silbar con la boca cerrada, y le salió un estornudo. Probó a pasar de puntillas, y eso es muy difícil con tantas ruedas.',
    'Al final le pidió consejo al búho.',
    '—Silbe como quien arrulla —le dijo.',
    'Desde entonces, cuando el tren pasa, los que están despiertos se duermen. Y los que están dormidos sueñan que van de viaje.',
  ],
  [
    'El torogoz tiene en la cola dos plumas largas que se mueven como un péndulo: tic, tac. Un día, los animales le preguntaron la hora.',
    'El torogoz no sabía de horas. Miró para un lado y miró para el otro.',
    '—Es la hora de la fruta —dijo. Y todos fueron a comer.',
    'Más tarde le preguntaron otra vez.',
    '—La hora de la sombra.',
    'Y cuando el cielo se puso anaranjado:',
    '—La hora de volver a casa.',
    'Nadie llegó tarde a nada. Dicen que es el reloj más exacto del país.',
  ],
  [
    'Un lunes, la campana de la iglesia amaneció con hipo. En vez de dar las seis, dio las seis y un poquito. Después, las ocho y ¡hip!',
    'La gente empezó a llegar a todo en otro momento: a la panadería, cuando el pan iba saliendo. A la plaza, cuando empezaba la música. A la esquina, justo cuando pasaba un amigo.',
    'El miércoles, la abuela le hizo cosquillas y se le quitó. Volvió a dar las horas en punto.',
    'Pero algunos domingos, si el día está bonito, se le escapa un hip. Y parece que es a propósito.',
  ],
  [
    'El gato de la plaza puso un rótulo: «Se venden siestas». Las había de sombra, de sillón y de canasta.',
    'El primero en llegar fue el cartero, que andaba cansado. Pidió una de sombra, de las cortas.',
    '—Pague cuando despierte —dijo el gato.',
    'El cartero durmió diez minutos bajo la ceiba y se levantó como nuevo. Buscó al gato para pagarle.',
    'El gato estaba detrás de su rótulo, panza arriba y con los ojos cerrados. Probando la mercadería.',
  ],
  [
    'La ceiba del pueblo juega al escondite con el viento. Ella cuenta y él se esconde. Pero la ceiba cuenta a su paso: un número cada año.',
    'El viento se escondió en una flauta, en una botella y en una sábana tendida. Se aburrió de esperar y se fue de viaje. Le ha dado la vuelta al mundo muchas veces.',
    'Cada vez que pasa por el pueblo, le mueve las hojas para ver por dónde va.',
    '—Ciento ochenta y tres —contesta la ceiba—. Y no se vale asomarse.',
  ],
  [
    'La abuela tomaba chocolate en el patio cuando algo hizo ¡plin! En el fondo de la taza brillaba una estrella, muy chiquita y muy apenada.',
    '—Me asomé demasiado —explicó.',
    'La abuela la sacó con una cuchara, la secó con el delantal y la puso en la ventana. ¿Cómo subirla? Con una escalera no alcanzaba. Con un brinco, tampoco.',
    'Al final la abuela sopló, como se sopla el chocolate caliente. Y la estrella subió, despacito, hasta su lugar.',
    'Si alguna noche huele a chocolate, es ella, que pasa a saludar.',
  ],
  [
    'Un osito hizo un barco con una hoja de su cuaderno y lo soltó en la quebrada. El barquito no sabía adónde iba. Le preguntó a un sapo.',
    '—Para abajo —dijo el sapo.',
    'Le preguntó a una garza.',
    '—Más abajo —dijo la garza.',
    'Cuando llegó a la laguna ya era de noche, y el agua estaba llena de estrellas. El barquito pensó que se había equivocado de camino y había llegado al cielo.',
    '—No es mala equivocación —dijo.',
    'Y se quedó a dormir en el mero centro.',
  ],
  [
    'A una nube pequeña le tocaba llover por primera vez y estaba nerviosa. Apretó los ojos, apretó la panza, y no salió nada.',
    '—No se apriete —le dijo una nube vieja—. Piense en alguien que tenga sed.',
    'La nube miró para abajo. Vio una milpa con las hojas dobladas y a un señor que miraba el cielo con el sombrero en la mano.',
    'Se le salió la primera gota sin querer. Después, la segunda. Después, todas.',
    'Abajo, el señor se puso el sombrero para bailar.',
  ],
  [
    'Una luciérnaga se equivocó de hora y salió de día. Prendía su luz y nadie la veía.',
    '—¿No sirve? —le preguntó a una mariquita.',
    '—Sí sirve —dijo la mariquita, que era muy amable—. Es que hay mucho sol alrededor.',
    'La luciérnaga se sentó a esperar. Pasó la tarde y se fue el sol. Entonces la mariquita, que en lo oscuro no veía bien, no encontraba su hoja.',
    '—Por aquí —dijo la luciérnaga, y prendió la luz.',
    'Esa vez se vio clarito.',
  ],
  [
    'El cartero encontró en su bolsa una carta sin nombre. Preguntó de casa en casa y nadie la esperaba.',
    'Cansado, se sentó en la fuente y la abrió, por si adentro había una pista. Decía: «Gracias por venir hasta aquí con tanto sol. Siéntese un rato».',
    'El cartero miró a los lados. No había nadie. Solo la fuente, que se hacía la distraída.',
    'Se quedó un rato, claro. Y al irse dejó la carta en la orilla, bien doblada, por si pasaba otro cansado.',
  ],
  [
    'Un cusuco hacía casas muy bonitas bajo la tierra, con tantos cuartos que se perdía buscando su cama.',
    'Una noche abrió una puerta y encontró a un ratón durmiendo. Abrió otra, y había dos grillos jugando a las cartas. Abrió otra, y una familia de escarabajos estaba cenando.',
    '—Disculpe —dijeron todos—. Es que estaba abierto.',
    'El cusuco lo pensó un momento. Después trajo más sillas.',
    'Todavía se pierde. Pero ahora, en cualquier cuarto donde acabe, alguien le guardó la cena.',
  ],
  [
    'Un cerro había oído hablar del mar y quería verlo. Pero los cerros no caminan. Se paró de puntillas y solo vio otros cerros.',
    '—Yo se lo cuento —le dijo una gaviota perdida. Y le contó que el mar era azul, que no se quedaba quieto y que siempre decía lo mismo: shhh.',
    'Esa noche sopló el viento entre los pinos del cerro. Shhh, hicieron las ramas. Shhh.',
    'El cerro cerró los ojos.',
    '—Ya sé cómo es —dijo.',
    'Y durmió oyendo las olas.',
  ],
  [
    'Todas las flores del jardín salieron en marzo. Una no.',
    '—¿Qué espera? —le decían.',
    '—Todavía no sé qué color ponerme.',
    'Pensó en el amarillo, pero ese era del cortez. Pensó en el rosado, pero ese era del maquilishuat. Y así se le fue abril.',
    'La primera tarde de mayo cayó un aguacero, y al escampar salió un arcoíris enorme. La flor abrió un pétalo de cada color, antes de que se borrara.',
    '—¿Y ese color cómo se llama? —preguntaron las demás.',
    '—Paciencia —dijo ella.',
  ],
  [
    'El Cipitío tiene los pies al revés: los talones adelante y los dedos atrás. Por eso, quien quiere encontrarlo y sigue sus huellas llega siempre al lugar de donde él salió.',
    'Una vez, un osito siguió las huellas toda la tarde. Pasó por el río, por el guayabal y por la cocina de la abuela. Al final no encontró al Cipitío. Encontró un huacal con guayabas, todavía frescas, y un hueco en la hojarasca, como de alguien que se estuvo riendo.',
    'Una guayaba tenía una mordida. Era para que se supiera que estaban buenas.',
  ],
  [
    'Había un búho que a las ocho de la noche ya tenía sueño. Le daba pena, porque los otros búhos apenas se estaban peinando.',
    'Una madrugada se despertó antes que nadie y vio algo que ningún búho le había contado. El cielo se puso morado, después rosado y después color de mango.',
    'Lo contó esa noche, bostezando. Los demás no le creyeron, así que se quedaron despiertos para ver.',
    'Desde entonces, al amanecer, hay siete búhos en fila en la misma rama. El de en medio es el único que no tiene ojeras.',
  ],
  [
    'Una mariposa muy educada pedía permiso para todo. «¿Puedo posarme aquí?», les preguntaba a las flores. «Pase adelante», decían ellas, y le hacían lugar.',
    'Un día se posó en la nariz de un osito dormido. Pidió permiso y, como nadie contestó, se quedó.',
    'El osito se despertó y la vio, con los ojos muy juntos. No se movió. No estornudó, aunque tenía muchas ganas. Pasaron así un buen rato, mirándose.',
    '—Muchas gracias —dijo la mariposa, y se fue volando.',
    'Y entonces sí: ¡achís!',
  ],
  [
    'Un paraguas azul solo conocía los días grises. Cada vez que salía, llovía.',
    '—¿Siempre es así afuera? —preguntó un día en el paragüero.',
    'El bastón, que salía a diario, se rio y le contó del sol.',
    'La abuela lo oyó, porque la abuela lo oye todo. Una mañana clara lo sacó y lo abrió en medio de la plaza. El paraguas dio una sombra redonda y azul, y en ella cupieron un perro, dos oseznos y un helado que ya se estaba derritiendo.',
    'Esa noche, en el paragüero, no hubo quien lo callara.',
  ],
  [
    'A la abuela se le cayó un botón y rodó por debajo de la puerta. El botón quería conocer el mundo.',
    'Fue rueda de un carrito. Fue plato de una hormiga, el día de su cumpleaños. Fue escudo de un grillo, y fue el sol en un dibujo hecho en la arena.',
    'Volvió cuando empezó el frío, un poco rayado. La abuela lo reconoció enseguida y lo cosió en su lugar.',
    '—¿Y qué tal el mundo? —le preguntó.',
    '—Muy grande —dijo el botón—. Pero el suéter es más calientito.',
  ],
  [
    'Al ponerse el sol, todos los oseznos se fueron a casa con su sombra. La de uno se quedó en la plaza, jugando a estirarse.',
    'El osezno cenó sin ella. Se lavó los dientes sin ella. Cuando su mamá encendió la vela, en la pared no había nadie.',
    '—Ya va a venir —dijo la mamá, y dejó la puerta entreabierta.',
    'La sombra llegó de puntillas, cansada y contenta, y se acomodó en su sitio, detrás de él.',
    'El osezno bostezó. Un poquito después, la sombra también.',
  ],
  [
    'Al caracol le dieron trabajo de cartero. Le entregaron una carta para la vecina de enfrente, y salió.',
    'Por el camino floreció el patio, se cayeron las hojas y volvió a florecer. Por fin llegó, muy derecho, y tocó la puerta.',
    'La vecina abrió el sobre. «Feliz cumpleaños», decía.',
    '—¡Y es hoy! —gritó ella, muy contenta.',
    'La carta tenía dos años, pero había llegado el día exacto. El caracol no dijo nada. Pidió un vasito de agua y la siguiente carta.',
  ],
];

const C = window.libroCielo;
const noche = (/** @type {string} */ f) => [20.2, 20.8].some((h) => /cuentos$/.test(momentoEn(C, f, h) ?? ''));
const antesDe = (/** @type {string} */ f) => new Date(Date.parse(`${f}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
/** La última noche de cuento hasta `f`, sin contarla si aún no son las ocho. */
function ultima(f, conHoy) {
  let d = conHoy ? f : antesDe(f);
  for (let i = 0; i < 40 && !noche(d); i++) d = antesDe(d);
  return d;
}
const cuando = (/** @type {string} */ f) => (f === C.dia() ? 'El cuento de esta noche' : `El cuento del ${new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${f}T12:00:00Z`))}`);

const ventana = document.createElement('dialog');
ventana.id = 'd-cuento';
ventana.setAttribute('aria-labelledby', 'cn-t');
ventana.innerHTML = `<button type="button" class="cierre-libro cn-cerrar" aria-label="Cerrar el cuento" autofocus><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-cerrar"/></svg></button>
  <div class="cn-foto" aria-hidden="true"></div>
  <article class="cn-hoja" tabindex="-1"><p class="cn-cuando"></p><h2 id="cn-t"></h2><div class="cn-texto"></div>
  <div class="cn-pie"><button type="button" class="enlace cn-oir" aria-pressed="false">Escuchar</button><button type="button" class="enlace cn-antes">El cuento anterior</button></div></article>`;
document.body.append(ventana);
const el = (/** @type {string} */ q) => /** @type {HTMLElement} */ (ventana.querySelector(q));
let dia = '', oyendo = false;
function calla() {
  if (oyendo) callar();
  oyendo = false;
  el('.cn-oir').textContent = 'Escuchar';
  el('.cn-oir').setAttribute('aria-pressed', 'false');
}
function pinta(/** @type {string} */ f) {
  calla();
  dia = f;
  const i = cuentoDe(f);
  el('.cn-cuando').textContent = cuando(f);
  el('#cn-t').textContent = TITULOS[i];
  el('.cn-texto').replaceChildren(...CUENTOS[i].map((t) => Object.assign(document.createElement('p'), { textContent: t })));
  el('.cn-hoja').scrollTop = 0;
}
el('.cn-antes').addEventListener('click', () => { pinta(ultima(dia, false)); el('.cn-hoja').focus({ preventScroll: true }); });
el('.cn-oir').addEventListener('click', () => {
  if (oyendo) { calla(); return; }
  const i = cuentoDe(dia);
  oyendo = leer([TITULOS[i], ...CUENTOS[i]], { alTerminar: calla });
  if (!oyendo) return;
  el('.cn-oir').textContent = 'Dejar de escuchar';
  el('.cn-oir').setAttribute('aria-pressed', 'true');
});
el('.cn-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', calla);
document.addEventListener('visibilitychange', () => { if (document.hidden) calla(); });

/** Abre el cuento de esta noche o, si no hay, el último que se leyó. */
export function abrirCuento() {
  if (ventana.open) return;
  el('.cn-oir').hidden = !vozEspanol();
  pinta(ultima(C.dia(), C.hora() >= 20));
  ventana.showModal();
}
