// (553) Sentarse en la cumbre con los tres a mirar el valle: lo que dice el cartel, según la hora. Vale para el recorrido y para el Modo ambiental, así
// que no habla del saldo ni de quién mira.

import { AL_MAS_CHICO, EL_MAS_CHICO, ElMasChico, EN_LA_PLAZA_LOS_CINCO, RONDAS_DEL_PRADO } from './hermanos-3d.js';

/** (681) Los tres hermanos cuando salen de su nieve: [qué andan haciendo, dicho desde la cumbre; el título de su cartel; lo que pasa; desde dónde se oye].
 * @type {Record<string, [string, string, string, string]>} */
const ANDAN = {
  saludan: ['salieron al camino a saludar', 'Una visita en el camino', 'Salieron a saludar, y el chiquitín va en hombros del guía para que lo vean primero.', 'tu'],
  lleva: ['andan jugando en el prado', 'La lleva', 'Quien la lleva cuenta con los ojos tapados y corre detrás del que sigue. Juegan los cinco: Puppy también.', 'orilla'],
  aro: ['andan jugando en el prado', 'El aro de colores', `Puppy pasa de un salto. ${ElMasChico} lo mira bien, toma carrera y salta también.`, 'orilla'],
  cesta: ['andan jugando en el prado', 'Dos asas para la merienda', `Puppy y ${EL_MAS_CHICO} levantan la cesta a la vez. Van despacio para que no se caiga la fruta.`, 'orilla'],
  ola: ['andan jugando en el prado', 'La ola del prado', 'El salto empieza con Puppy y va de uno en uno hasta el otro extremo. A la vuelta saltan los cinco.', 'orilla'],
  espejo: ['andan jugando en el prado', '¿Quién me copia?', 'El guía levanta una pata y los demás lo imitan. Puppy lo intenta con una oreja, con la otra y al final con las dos.', 'orilla'],
  alas: ['andan jugando en el prado', 'De nariz en nariz', `Se posa una mariposa en el hocico de Puppy. ${ElMasChico} se queda muy quieto por si le toca a él.`, 'orilla'],
  pelota: ['andan jugando en el prado', 'La pelota', 'Se la pasan de mano en mano y al último siempre se le va. Puppy corre por ella y la trae de vuelta.', 'orilla'],
  bandeja: ['andan jugando en el prado', 'Como los meseros', `Puppy le enseña ${AL_MAS_CHICO} a llevar la bandeja en la cabeza sin que se le caiga. Los demás los siguen.`, 'orilla'],
  carrera: ['andan jugando en el prado', 'Una carrera', `De una punta del prado a la otra. Los grandes van pisándole los talones y siempre gana ${EL_MAS_CHICO}.`, 'orilla'],
  escondidas: ['andan jugando en el prado', 'Las escondidas', `Cuenta el de la camisita. ${ElMasChico} se tapa los ojos en medio del prado: si él no ve, nadie lo ve.`, 'orilla'],
  hombros: ['andan jugando en el prado', 'El avioncito', `${ElMasChico} vuela en las manos del guía, con los brazos abiertos. Después sigue de la mano del de la camisita.`, 'orilla'],
  barrilete: ['andan jugando en el prado', 'El barrilete', `El chiquitín lo suelta y el guía corre con el hilo. Se lo presta ${AL_MAS_CHICO}, y el viento casi se lo lleva.`, 'orilla'],
  cuerda: ['andan jugando en el prado', 'A saltar la cuerda', `La mueven el guía y el chiquitín. Salta primero ${EL_MAS_CHICO}, después con Puppy y al final con el de la camisita, más aprisa.`, 'orilla'],
  espadas: ['andan jugando en el prado', 'Espadas de madera', 'Puppy da la salida. Siempre ganan los chicos, y al final juntan las espadas en alto.', 'orilla'],
  retazos: ['andan jugando en el prado', 'De retazo en retazo', 'Van brincando en ronda de una tela a otra, y a media vuelta se quedan como estatuas.', 'orilla'],
  surf: ['andan jugando en el prado', 'Ahí viene la ola', `Practican surf en la arena. Puppy avisa cuándo viene la ola, y al final ${EL_MAS_CHICO} le presta su tabla.`, 'orilla'],
  senales: ['andan jugando en el prado', 'Señal a la vista', 'El guía levanta una figura y los demás la buscan en su caja. Cuando todos la encuentran, Puppy toca la campana.', 'orilla'],
  pesca: ['andan en el muelle', 'En el muelle', 'El de la camisita cuenta de qué tamaño era el pescado. El guía no le cree.', 'laguna'],
  escuela: ['andan en la escuela', '¿Cuánto creció?', 'El guía marca al chiquitín en la puerta de la escuela. El de la camisita se mide solo.', 'escuela'],
  cartero: ['andan entregando cartas', 'Una carta por entregar', 'El guía carga el paquete. Su hermano toca el timbre y el chiquitín pide que lo carguen a él.', 'plaza'],
  libreria: ['andan entregando la última carta', 'La última carta', 'Era para la maestra, que se la lee a los cinco delante de su librería.', 'plaza'],
  comen: ['están almorzando en la plaza', 'El almuerzo en la plaza', 'Puppy les sirve pupusas y se sienta con ellos.', 'plaza'],
  siesta: ['están en la plaza con la abuela', 'Una siesta con la abuela', 'El chiquitín se le durmió encima, y Puppy a su lado. El de la camisita no tiene sueño.', 'plaza'],
  flota: ['andan jugando en la plaza', 'Los barquitos', 'Cada quien llega con su barquito de sombrero y lo pone a navegar en la fuente. Puppy sopla demasiado fuerte y los moja a todos.', 'plaza'],
  rayuela: ['andan jugando en la plaza', 'La rayuela', `Puppy la salta con las orejas al aire. ${ElMasChico} cae fuera de la casilla, y se ríe más que nadie.`, 'plaza'],
  tina: ['andan jugando en la plaza', 'El baño de Puppy', `Uno lo cepilla, otro le echa agua y ${EL_MAS_CHICO} hace pompas. Puppy se sacude, y terminan mojados los cinco.`, 'plaza'],
  serenata: ['andan jugando en la plaza', 'La serenata', 'El músico les enseña una canción, y cada quien toca lo suyo. Puppy entra tarde, cuando ya se acabó.', 'plaza'],
  patita: ['andan jugando en la plaza', 'Da la patita', `El de la camisita le enseña a Puppy. Cuando por fin le sale, ${EL_MAS_CHICO} lo abraza y ya no lo suelta.`, 'plaza'],
  arrullo: ['andan jugando en la plaza', 'El arrullo', 'A Puppy le ganó el sueño. El chiquitín le presta su bufanda y el guía lo carga: todos hablan bajito.', 'plaza'],
  gato: ['andan buscando al gato', '¿Y el gato?', 'Lo buscan por todos lados menos arriba. El chiquitín ya lo vio, y nadie le hace caso.', 'escuela'],
  atardecer: ['se fueron a ver el atardecer', 'El atardecer', 'Se sentaron a ver cómo se va el sol, con el chiquitín en hombros del guía.', 'playa'],
  ronda: ['andan de ronda con el guardia', 'La ronda del castillo', 'Van detrás del guardia. El chiquitín lleva una escoba por lanza y marcha con más ganas que nadie.', 'cumbre'],
  castillo: ['están en la puerta del castillo', 'El rey de la corona de papel', 'Manda el de la camisita, el guía le hace una reverencia y el chiquitín cuida la puerta con su escoba.', 'cumbre'],
  telar: ['andan en el telar', 'Un remiendo para el mundo', 'El guía y el de la camisita se pasan la lanzadera. El chiquitín brinca en el pedal para que baje el peine.', 'escuela'],
  capitas: ['andan entre las capitas tendidas', 'Cu-cú', 'El chiquitín se escondió detrás de la capa más grande, pero se le ven los pies. El guía ya lo sabe.', 'escuela'],
  pozas: ['andan en la poza de la marea', 'La poza que deja la marea', `El de la camisita toca la anémona, y se encoge. Sale el cangrejo: el chiquitín alza los pies y ${EL_MAS_CHICO} lo saluda.`, 'orilla'],
  nacen: ['andan en la playa, junto al nido', 'Ya salieron las tortuguitas', 'Las esperan sentados en un tronco que trajo el mar, les hacen porras y les dicen adiós cuando llegan al agua.', 'playa'],
  cartas: ['andan entregando cartas', 'Cartas en el castillo', 'El guía carga el paquete, el de la camisita toca la puerta y el chiquitín quiere que lo carguen a él.', 'cumbre'],
};
/** (768) A estos ratos van siempre los cinco, en todos los mapas; a los demás, Puppy o el más chico a veces se quedan arriba. Lo comprueba `los_cinco_juntos`. */
export const VAN_LOS_CINCO = [...EN_LA_PLAZA_LOS_CINCO, ...RONDAS_DEL_PRADO, 'lleva', 'pelota', 'bandeja', 'cuerda', 'espadas', 'surf', 'senales', 'pesca', 'pozas', 'escuela', 'cartero', 'libreria', 'comen', 'siesta'];
/** Los títulos de los juegos, los del prado y los de la plaza (941). */
export const TITULOS_DE_JUEGOS = Object.values(ANDAN).filter(([andan]) => andan.startsWith('andan jugando en ')).map(([, titulo]) => titulo);
/** @typedef {{ rato: string, van: boolean, fuera: boolean, mira: string, cena?: boolean } | null | undefined} Tres en qué andan ahora y si Puppy está arriba con la cena (montar.js: `hermanos`) */
/** (731) El cartel de la cumbre mientras cenan. @type {[string, string]} */
export const CENA = ['La cena en la cumbre', 'Puppy les subió la cena: un tazón para cada uno, y él se queda a comer con ellos.'];
/** Lo que se dice en la cumbre cuando no están, o cuando cenan; vacío si están como siempre. @param {Tres} q */
export const cumbreSola = (q) => (q?.cena ? CENA[1] : !q?.mira ? '' : q.van ? (q.fuera ? 'Los hermanos van de camino y dejaron la manta tendida.' : 'La manta está tendida: los hermanos ya vienen de regreso.') : `Los ${VAN_LOS_CINCO.includes(q.rato) ? 'cinco' : 'hermanos'} ${ANDAN[q.rato][0]} y dejaron la manta tendida.`);
/** El cartel de donde andan los tres. @param {Tres} q @returns {[string, string]} */
export function cartelDeLosTres(q) {
  if (!q?.mira) return ['De vuelta en la cumbre', 'Los hermanos ya están en su sitio.'];
  if (q.van) return q.fuera ? ['Van de camino', 'Los hermanos, uno detrás de otro.'] : ['Ya van de regreso', 'Suben por su atajo, uno detrás de otro.'];
  const [, titulo, linea] = ANDAN[q.rato];
  return [titulo, linea];
}
/** Desde qué lugar se oye el valle mirándolos a ellos. @param {Tres} q */
export function seOyeDesde(q) {
  const donde = ANDAN[q?.mira ?? '']?.[3] ?? 'cumbre';
  return document.documentElement.dataset.mundo === 'reino' && (donde === 'escuela' || donde === 'playa') ? 'cumbre' : donde; // ahí, el gato y el atardecer son en la calle del castillo
}

/** @param {{ h?: number, estrellas?: boolean, cumbre?: boolean, tres?: Tres }} d la hora, si los tres bajaron al prado a contar estrellas (532), si hoy se
 * llegó a la cumbre (555) y en qué andan los tres (681) @returns {[string, string]} */
export function cartelDeArriba({ h = window.libroCielo.hora(), estrellas = false, cumbre = false, tres = null } = {}) {
  if (cumbre) return ['La montaña que sigue', 'Hoy se llegó a la cumbre y se abrieron las nubes: ahí está, más alta que esta. Su camino todavía no tiene ni un farol.'];
  const linea = estrellas ? 'Esta noche los tres bajaron al prado a contar estrellas y dejaron el sitio libre.'
    : tres?.cena ? 'Puppy subió con la cena, y mientras comen el pueblo enciende sus luces.'
    : tres?.mira ? cumbreSola(tres).replace('la manta tendida', 'el sitio libre')
    : h >= 22 || h < 4.5 ? 'El pueblo duerme. Al otro lado del lago, el último tren y la montaña que sigue.'
    : h < 7 ? 'Amanece sobre el pueblo, el cafetal y el lago.'
    : h < 17 ? 'Abajo, el pueblo y el cafetal; enfrente, la montaña que sigue. Las nubes la destapan conforme se sube esta.'
    : h < 18.6 ? 'Se va el sol, y abajo el pueblo empieza a encender sus luces.'
    : 'El pueblo ya encendió sus ventanas, y al otro lado del lago también hay luces.';
  return ['Desde la cumbre', linea];
}
