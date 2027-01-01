// Lo que el valle en 3D necesita saber del día, y lo que se cuenta de él. Lo usan la portada (paisaje-3d.js), el recorrido (recorrido.js) y
// el Modo ambiental (ambiente-3d.js), que no conoce el libro: aquí no entra ningún dato suyo.
import { circoDelDia, huertoDelDia, obraDelDia, semanaDelCirco, turnoDelCirco, visitaDelDia } from './en-el-pueblo.js';
import { diaDePintar, mural, seMide, sePinta } from './escuela-3d.js';
import { acampada, frente, invierno, laLuz, luces, momentoEn, tardeLibre, tiempoDelValle } from './fechas-3d.js';
import { dondeEstaElGato } from './gato.js';
import { globoDelDia } from './globo.js';
import { cocinaDesde, conEllos, gatoCon, ratosDe } from './hermanos-3d.js';
import { CARTELES, programaDe } from './programa-plaza.js';
import { cuentoDe, TITULOS } from './noches-de-cuento.js';

/** La luz del 3D para cada franja de `cielo.js`. */
export const HORA = { noche: 'noche', amanecer: 'amanecer', dia: 'dia', atardecer: 'tarde' };

/** Lo que `cielo.js` y la fiesta de una meta dejan en `<html>`: si cambia algo de esto, el valle también. */
export const CAMBIAN = ['data-cielo', 'data-navidad', 'data-festivo', 'data-flor', 'data-cohetes', 'data-turno', 'data-mueve', 'data-mueve2', 'data-hora-valle', 'data-media-hora', 'data-rato-plaza', 'data-tiempo', 'data-viento', 'data-arcos', 'data-suelo', 'data-animo', 'data-fiesta-hito', 'data-mar-niebla'];

/** Lo que toca según el calendario (`cielo.js` lo deja en `<html>`). Los regalos de la cumbre llegan con los cohetes del 24 y se quedan el 25.
 * @param {{ fauna?: string, traje?: string, cumple?: boolean, llegadas?: () => string[], cumbres?: () => string[], familia?: any[], sopla?: string }} suyo quién visita el claro (`arte-fauna.js`), el traje del guía, si alguien
 * cumple años, qué días se llegó a una meta y cuáles de ellos fue a una cumbre (555). `capsula`: el cofre de las cartas (fechas-3d.js: cofre), que solo manda la portada
 * @param {{ cintas: number[], abre: number, abierto: boolean }} [capsula] */
export function diaDelValle({ fauna = '', traje, cumple = false, llegadas = () => [], cumbres = () => [], familia = [], sopla } = {}, capsula) {
  const raiz = document.documentElement, C = window.libroCielo, oscuras = () => laLuz(C, C.dia(), C.hora(), cumple || Boolean(capsula?.abre) || Boolean(raiz.dataset.fiestaHito));
  return {
    ...arma(C.dia(), C.hora(), { ...raiz.dataset, navidad: C.navidad(C.dia()), cohetes: raiz.hasAttribute('data-cohetes') }, cumple, capsula?.abre), fauna, traje, familia, sopla, capsula: capsula && { ...capsula, hora: () => C.hora() },
    // Cambia con los minutos, no con los turnos: la escena lo vuelve a preguntar.
    invierno: () => ({ ...invierno(C.dia(), C.hora()), geminidas: C.geminidas(C.dia(), C.hora()), frente: frente(raiz.dataset.tiempo, C.hora()), luces: luces(C.dia(), C.hora(), raiz.dataset.turno, oscuras()) }),
    acampa: () => acampada(llegadas(), C.dia(), C.hora()), cumbre: () => cumbres().includes(C.dia()),
  };
}
/** (484) Lo mismo para otro día y a otra hora, sin mover la fecha de la app: la película del ascenso y «El mismo lugar» miran el valle de entonces.
 * @param {string} f @param {number} h */
export function otroDia(f, h) {
  const C = window.libroCielo, aire = C.tiempo(f, h), turno = C.turno(f, h), hoy = { ...invierno(f, h), frente: frente(aire.estado, h), luces: luces(f, h, turno, laLuz(C, f, h)) };
  return {
    ...arma(f, h, { festivo: C.festivo(f), turno, mueve: C.mueve(f, h), mueve2: C.mueve2(f, h), flor: C.flor(f), navidad: C.navidad(f), cohetes: C.cohetes(f, h), tiempo: aire.estado, viento: aire.viento, arcos: String(aire.arcos), suelo: aire.suelo }),
    fauna: '', invierno: () => hoy, acampa: '',
  };
}
/**
 * (561) Quién va en la cabina amarilla, o false si el teleférico descansa. En 3D anda de 6:00 a 22:00: es lento, queda lejos de la plaza y de
 * noche se ve el pueblo encendido desde arriba. Descansa con aguacero y mientras pasan los azacuanes, que cruzan detrás del cable.
 * @param {number} h @param {string} mueve @param {string} tiempo
 */
export function cabinaDelDia(h, mueve, tiempo) {
  if (h < 6 || h >= 22 || mueve === 'azacuanes' || tiempo === 'aguacero') return false;
  return h < 17 ? 'tallador' : 'astronomo';
}
/** (561) A qué segundos del día para y arranca el teleférico, y si lo para el aguacero: con eso los tres oseznos se bajan y se van a pie, y por la mañana
 * vuelven (valle3d/fuente/ultimo-viaje.js). Se mira cada cuarto de hora, que es como cambian el tiempo y los azacuanes. @type {[string, any[]]} */
let suDia = ['', []];
function cambiosDeCabina(f, C) {
  const clave = `${f} ${C.climaElegido(f)}`;
  if (suDia[0] === clave) return suDia[1];
  const l = [];
  for (let q = 1, antes = false; q < 96; q++) {
    const h = q / 4, si = Boolean(cabinaDelDia(h, C.mueve(f, h), C.tiempo(f, h).estado));
    if (si !== antes) l.push({ s: q * 900, ...(si ? { sale: true } : {}), ...((si ? C.tiempo(f, h - 0.25) : C.tiempo(f, h)).estado === 'aguacero' ? { moja: !si } : {}) });
    antes = si;
  }
  suDia = [clave, l];
  return l;
}
/** (554) A qué hora se vuelven de la playa los que hoy fueron: a las cinco, o antes si a la plaza le toca otra cosa. */
const finDePlaya = (f, h, cumple, carta) => {
  let x = Math.floor(h * 4) / 4 + 0.25;
  while (x < 17 && momentoEn(window.libroCielo, f, x, { cumple, carta }) === 'playa') x += 0.25;
  return x;
};
/**
 * (654) De qué fiesta grande se viste la montaña ese día, de la mañana a la noche; '' si de ninguna. Es del día entero: los turnos son de la plaza.
 * `calla`, el jueves y el viernes santo. En el valle de siempre no cambia nada; en el reino, lo que se cuelga de las murallas.
 * @param {string} f
 */
export function galaDelDia(f) {
  const C = window.libroCielo, md = f.slice(5), p = C.pascua(Number(f.slice(0, 4))), santa = Math.round((Date.parse(`${p}T12:00:00Z`) - Date.parse(`${f}T12:00:00Z`)) / 864e5);
  if (C.navidad(f)) return 'navidad';
  if (santa >= 0 && santa <= 7) return santa === 0 ? 'pascua' : santa === 2 || santa === 3 ? 'calla' : 'santa';
  if (C.fiesta(f) === 'agostinas') return 'agosto';
  if (md >= '09-07' && md <= '09-15') return 'patria';
  return md === '11-01' || md === '11-02' ? 'difuntos' : '';
}
/** (665) Lo que decide qué toca en la plaza además del turno: hay mapas con ratos suyos (valle3d/fuente/guiones-mundo.js). @param {string} f @param {number} h */
export const delCalendario = (f, h) => {
  const gala = galaDelDia(f);
  return { hoy: f, hora: h, escuela: window.libroCielo.escuela(f), gala, plazaViva: programaDe(f, h, gala, MUNDO) };
};
const MUNDO = globalThis.document?.documentElement?.dataset.mundo ?? '';
/** (670, 684) Los tres hermanos andan por todos los mapas. Con `?hermanos=0` se quedan en la cumbre, para comparar. */
const ANDAN = typeof location !== 'undefined' && new URLSearchParams(location.search).get('hermanos') !== '0';
/** (778) En el viaje se consulta el día entero. Resolver una vez los paseos de los hermanos
 * evita tanto anunciar una obra encima de la cocina de Puppy como calcular la cena 228 veces.
 * @param {string} f */
export function turnosParaViaje(f) {
  const C = window.libroCielo, ellos = ANDAN ? ratosDe(C, f, {}, MUNDO) : null;
  return (/** @type {number} */ h) => {
    const base = momentoEn(C, f, h);
    return ellos ? conEllos(base, ellos, h, MUNDO) : base;
  };
}
/** @param {string} f @param {number} h @param {Record<string, any>} marcas lo que `cielo.js` dice de ese día */
function arma(f, h, marcas, cumple = false, carta = 0) {
  const { festivo, turno, mueve, animo, fiestaHito, navidad, cohetes, tiempo } = marcas, C = window.libroCielo;
  const md = f.slice(5), n = Number(md.slice(3)) + (md < '02' ? 7 : -24);
  // Del 25 de diciembre (1) al 6 de enero (13): el trencito da vueltas al árbol y los Reyes se acercan al portal.
  const fiestas = md >= '12-25' || md <= '01-06', dePlaza = momentoEn(C, f, h, { turno, cumple, tiempo, carta }), ellos = ANDAN ? ratosDe(C, f, { cumple, carta }, MUNDO) : null, momento = ellos ? conEllos(dePlaza, ellos, h, MUNDO) : dePlaza;
  return {
    ...delCalendario(f, h), vinieron: C.visitaDelDia, // la escuela: la talla de los oseznos, sus rayitas y el mural (escuela-3d.js)
    animal: C.animalDelPueblo(f, h), gato: ellos ? gatoCon(dondeEstaElGato(f), ellos, h, MUNDO) : dondeEstaElGato(f), teleferico: cabinaDelDia(h, mueve, tiempo), cabinas: cambiosDeCabina(f, C), globo: globoDelDia(f),
    navidad, regalos: festivo === 'navidad' || (festivo === 'nochebuena' && cohetes), cohetes, tren: fiestas, reyes: fiestas ? (n - 1) / 12 : null,
    // El momento de la plaza: la fiesta de una meta, lo que toca en el calendario o, si es un día cualquiera, el ánimo del precio.
    turno: momento, trasCuento: momento === 'apagon' && momentoEn(C, f, 20.4) === 'cuentos', animo: animo ?? '', meta: fiestaHito ?? '', flor: marcas.flor ?? '', anio: f.slice(0, 4), cuento: cuentoDe(f), cocina: momento === 'cocina' && ellos ? cocinaDesde((x) => conEllos(momentoEn(C, f, x, { cumple, carta }), ellos, x, MUNDO), MUNDO) : 0, playaHasta: momento === 'playa' ? finDePlaya(f, h, cumple, carta) : 0,
    // La milpa del mes (recién sembrada en mayo y crecida en junio), quién la trabaja y los azacuanes de octubre y abril.
    temporada: { milpa: C.milpa(f), brote: md < '05-01' || md > '06-30' ? 1 : (Number(md.slice(3)) + (md < '06-01' ? 0 : 31)) / 61, faena: C.temporadaDelPueblo(f, h).milpa, azacuanes: mueve === 'azacuanes' ? (md < '06-01' ? 'norte' : 'sur') : '' },
    tiempo: { ...tiempoDelValle(marcas, C.marNiebla(h, f)), frente: frente(tiempo, h) }, seca: C.sequia(f), plata: C.plata(f, h), cobre: C.cobre(f, h), geminidas: C.geminidas(f, h), luna: C.faseLunar(f === C.dia() ? undefined : new Date(`${f}T18:00:00Z`)),
    obra: obraDelDia(f, h), // (540) la biblioteca, tarde a tarde
    huerto: huertoDelDia(f, h, tardeLibre(C)), // (541) lo que hay sembrado este mes y si ya se cortó
    circo: circoDelDia(f, h), circense: semanaDelCirco(f), // (542) la carpa del prado, y cuánto lleva subida; esa semana entera, los animales se corren hacia el pueblo
    visita: visitaDelDia(f, h), // (543) quienes llegaron en el tren, y si está en el andén
    santo: ['jueves', 'viernes'].includes(C.fiestaDelAnio(f)), // la campana calla
    ...(ellos && { hermanos: { f, ratos: ellos, circo: semanaDelCirco(f), portal: navidad } }),
  };
}

/**
 * Los segundos desde las doce de la noche (negativos antes): con ellos el pueblo come sus uvas el 31 a la hora en punto (fin-de-ano.js), y
 * la campana da la hora. Con la hora puesta a mano (`libro.hora`), el segundero corre desde que se abrió la app. Con la luz elegida en el
 * Modo ambiental se queda quieto: esa hora no pasa, y la campana no la da.
 */
const abierta = performance.now();
export function desdeLasDoce() {
  const h = window.libroCielo.hora();
  let fija = false;
  try { fija = localStorage.getItem('libro.hora') !== null; } catch { /* sin almacenamiento */ }
  const s = h * 3600 + (window.libroCielo.horaPrestada() ? 0 : fija ? (performance.now() - abierta) / 1000 : (Date.now() % 60000) / 1000);
  return s > 43200 ? s - 86400 : s;
}

/** Quién está en la laguna. `pesca`: si el pescador se ve de verdad en el muelle; en una fiesta baja a la plaza. `momento`: el de la plaza, por si se vino al agua.
 * @returns {[string, string]} */
export function cartelDeLaguna(pesca = true, momento = '') {
  const C = window.libroCielo;
  if (momento === 'gloria') return ['Todos al agua', 'Hay clavados, sandía y un flotador al que siguen los patitos. El pescador dice que así no pica nada.'];
  if (momento === 'canicula') return ['Canícula en la laguna', 'Los oseznos se bañan toda la tarde y la panadera llevó sandía. El pescador ya se quejó del ruido.'];
  if (C.temporadaDelPueblo(C.dia(), C.hora()).milpa) return ['La laguna', MUNDO === 'reino' ? 'Hoy el muelle está solo. El pescador anda en el trigal y los patos aprovechan.' : MUNDO === 'tortuga' ? 'Hoy el muelle está solo: el pescador anda en las salinas. Los patos aprovechan.' : 'Hoy el muelle está solo: el pescador anda en la milpa. Los patos aprovechan.'];
  if (!pesca) return ['La laguna', 'Ahora el muelle está solo. Los patos aprovechan y, si tocas el agua, salta un pez.'];
  return ['La laguna', 'El pescador tantea la caña desde el muelle. Los patos pasan de largo y, si tocas el agua, salta un pez.'];
}
/** (532) La cumbre, la noche de las Gemínidas: los tres están en el prado. @type {[string, string]} */
export const GEMINIDAS = ['Las Gemínidas', 'Los tres bajaron de la cumbre a contar estrellas fugaces. El chiquitín dice que van cien.'];
/** Qué se ve en la milpa este mes, y quién la trabaja. @returns {[string, string]} */
export function cartelDeMilpa() {
  const C = window.libroCielo, f = C.dia(), h = C.hora(), faena = C.temporadaDelPueblo(f, h).milpa;
  // En el reino la carpa ocupa el trigal entero. En los otros dos se ve también la milpa.
  if (MUNDO === 'reino') {
    if (circoDelDia(f, h)) {
      const turno = turnoDelCirco(f, h);
      return ['El circo en el trigal', {
        carpa: 'La panadera y los vecinos se reparten las cuerdas y las estacas de la carpa.',
        ensayo: 'Los artistas del circo ensayan sus números antes de que llegue el público.',
        funcion: 'Se encendieron las luces de la carpa. Desde la plaza se oyen los aplausos.',
        '': 'La carpa del circo ocupa el prado donde crecía el trigo.',
      }[turno]];
    }
    if (faena) return ['El trigal', {
      siembra: 'El pescador abre un surco y deja caer los granos de trigo.',
      dobla: 'El pescador revisa las espigas que se van dorando al sol.',
      tapisca: 'Es tiempo de siega. El pescador reúne los tallos en gavillas.',
    }[faena]];
    return ['El trigal', {
      siembra: 'Asoman los primeros brotes de trigo. El espantapájaros ya tiene trabajo.',
      jilote: 'Las espigas verdes se asoman por encima del muro de piedra.',
      doblada: 'Las espigas ya están doradas y se inclinan con el peso del grano.',
      tapisca: 'Avanza la siega y ya hay gavillas junto al muro de piedra.',
      rastrojo: 'Terminó la siega. Quedan gavillas de trigo en el rastrojo.',
    }[C.milpa(f)]];
  }
  // (834) En la montaña tortuga son salinas, con el calendario de la milpa: en los meses secos dan sal y, con las lluvias, camarón.
  if (MUNDO === 'tortuga') return ['Las salinas', faena ? {
    siembra: 'El pescador abre la compuerta para que entre el mar, y con el agua vienen los camaroncitos.',
    dobla: 'El pescador vino temprano a ver cuánto han crecido los camarones.',
    tapisca: 'Hoy se saca el camarón: el canasto ya va por la mitad.',
  }[faena] : {
    siembra: 'Los estanques se llenaron con las primeras lluvias. Ya nadan los camaroncitos.',
    jilote: 'Los camarones crecen en el agua quieta. La red espera colgada.',
    doblada: 'El agua está honda y verde. Falta poco para sacar el camarón.',
    tapisca: 'Es el mes del camarón: hay canastos llenos junto al bordo.',
    rastrojo: 'El sol seca el agua del mar y deja la sal. Los montoncitos esperan sus sacos.',
  }[C.milpa(f)]];
  if (faena) return ['La milpa', { siembra: 'Hoy se siembra: el pescador abre la tierra con el chuzo y cuenta los granos.', dobla: 'El pescador vino temprano a doblar la caña, para que la lluvia no entre en la mazorca.', tapisca: 'Es la tapisca: el canasto ya va por la mitad y sobran ayotes.' }[faena]];
  return ['La milpa', { siembra: 'El maíz apenas asoma. El espantapájaros ya tiene trabajo.', jilote: 'Está más alta que el pescador y ya tiene jilotes.', doblada: 'La caña está doblada y la mazorca se seca al sol. Entre los surcos crecen los ayotes.', tapisca: 'Quedan pocas mazorcas por recoger.', rastrojo: 'Ya se recogió la cosecha. La caña seca descansa en manojos hasta mayo.' }[C.milpa(f)]];
}

/** (572) El módulo de la pizarra, que se pide el domingo por la tarde y nunca antes. @type {typeof import('./semana-3d.js') | null} */
let semanas = null;
/** Le pone a un día sus tres renglones, si toca pizarra. Con `items`, el primero es la semana del libro: solo lo pasa la portada. `llega`: a quién avisar
 * cuando el módulo esté. @param {any} dia @param {() => void} llega @param {any[]} [items] */
export function conPizarra(dia, llega, items) {
  if (dia.turno !== 'pizarra' || dia.meta) return dia;
  if (semanas) return { ...dia, pizarra: items ? semanas.renglonesDelLibro(dia.hoy, window.libroCielo, items) : semanas.renglonesDelPueblo(dia.hoy, window.libroCielo) };
  const url = new URL('./semana-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href).then((m) => { semanas = m; llega(); }).catch(() => {});
  return dia;
}
/** El cartel de la plaza: el momento que se ve; si hay pizarra, lo que dice, y en las noches de cuento, cuál toca (584). @param {{ momento: string, renglones?: string[] }} valle @returns {[string, string]} */
export const cartelDePlaza = ({ momento, renglones, asoma }) => (asoma ? [(MOMENTOS[momento] ?? MOMENTOS[''])[0], `${asoma} anda de visita: vive en la calle nueva.`] : momento === 'pizarra' && renglones ? [MOMENTOS.pizarra[0], `${renglones.join('. ')}.`]
  : momento === 'cuentos' ? [MOMENTOS.cuentos[0], delArbol(`Hoy toca «${TITULOS[cuentoDe(window.libroCielo.dia())]}». Alguien con un sombrerote lo oye desde la ceiba.`)] : MOMENTOS[momento] ?? MOMENTOS['']);

const NUMERO = ['', 'un dibujo', 'dos dibujos', 'tres dibujos', 'cuatro dibujos', 'cinco dibujos', 'seis dibujos', 'siete dibujos', 'ocho dibujos', 'nueve dibujos', 'diez dibujos', 'once dibujos', 'doce dibujos'];
/** (570, 571) La escuela: las rayitas de la puerta y cómo va el mural. @returns {[string, string]} */
export function cartelDeEscuela() {
  const C = window.libroCielo, f = C.dia(), h = C.hora();
  if (seMide(f, h) || sePinta(f, h)) return MOMENTOS[seMide(f, h) ? 'mide' : 'pinta'];
  const { dibujos, va, anio } = mural(f, h, C.visitaDelDia), n = dibujos.length - (va < 1 ? 1 : 0), falta = Math.round((Date.parse(`${diaDePintar(f.slice(0, 7))}T12:00:00Z`) - Date.parse(`${f}T12:00:00Z`)) / 864e5);
  const sigue = va || falta > 7 ? '' : falta < 1 ? ' Hoy pintan el que sigue.' : falta === 1 ? ' Mañana pintan el que sigue.' : ` En ${falta} días pintan el que sigue.`;
  return ['La escuela', `En el marco de la puerta están las rayitas de los oseznos. ${n === 12 ? `El mural de ${anio} ya está completo.` : n ? `El mural lleva ${NUMERO[n]}.` : 'La pared está recién encalada: el mural empieza a fin de mes.'}${sigue}`];
}

/** Qué se ve en la plaza: el título y una línea por cada momento (`valle3d/fuente/momentos.js` y `guiones.js`). La prueba comprueba que no falta
 * ninguno. Lo del precio cuenta solo lo que hacen, nunca por qué. @type {Record<string, [string, string]>} */
export const MOMENTOS = {
  ...CARTELES,
  '': ['La plaza', 'Cada quien anda en lo suyo: hay pan recién hecho, globos y una carta por entregar.'],
  amanece: ['Pan francés y café', 'La panadera sale con la primera canasta. Alguien todavía bosteza.'],
  arribaCartas: ['El cartero subió al castillo', 'Hoy le ayudan los tres de la cumbre, y uno quiere que lo carguen a él.'],
  reparten: ['Una carta por entregar', 'Los hermanos ayudan al cartero junto al buzón. El chiquitín quiere que lo carguen a él.'],
  comen: ['El almuerzo en la plaza', 'Puppy les sirve a los hermanos de la cumbre y se sienta a comer con ellos.'],
  siestaTres: ['Una siesta con la abuela', 'El chiquitín se le durmió en el hombro, y Puppy a su lado. El de la camisita no tiene sueño.'],
  flota: ['Barquitos en la fuente', 'Cada quien trae el suyo de sombrero y lo pone a navegar. Puppy sopla demasiado fuerte.'],
  rayuela: ['La rayuela', 'Saltan por turnos y los demás aplauden. El que cae afuera es el que más se ríe.'],
  tina: ['Puppy se baña', 'Hay espuma, un cepillo y una toalla lista. Cuando se sacude, todos se tapan.'],
  serenata: ['La serenata', 'El músico dejó su esquina para tocar con los hermanos. Puppy espera su turno con los platillos.'],
  patita: ['Da la patita', 'El de la camisita le enseña a Puppy, con mucha paciencia. Los oseznos no se lo pierden.'],
  arrullo: ['Puppy se durmió', 'El guía lo carga y el músico toca bajito. A los oseznos les piden silencio.'],
  clases: ['La clase en la plaza', 'La maestra señala la pizarra y los oseznos levantan la patita por turnos.'],
  mide: ['¡Cuánto crecieron!', 'La maestra mide a los oseznos y hace una rayita nueva en el marco de la puerta, junto a las de otros años.'],
  pinta: ['El mural de la escuela', 'Los oseznos pintan en la pared lo que pasó este mes en el pueblo. Cada quien tiene su bote.'],
  pizarra: ['La pizarra del domingo', 'La maestra cuenta la semana en tres renglones.'],
  capsula: ['La cápsula del tiempo', 'Hoy se abre una carta: el cartero saca el cofre de la ceiba y el pueblo se junta a oírla.'],
  mercado: ['Día de mercado', 'Uno pregunta, la abuela lo piensa y cierran con un apretón de manos. La osezna solo trae una moneda.'],
  sombra: ['El sol de mediodía', 'La abuela se pasó a la sombra de la ceiba y se echa aire con su soplador.'],
  siesta: ['La hora de la siesta', 'El osezno duerme en la hamaca y la abuela lo mece. El cartero cabecea de pie.'],
  trompo: ['Tarde de trompos', 'Dos trompos bailan en el suelo. Gana el que cae de último.'],
  rockola: ['Suena la rockola', 'El músico la sigue con su guitarra y los que andan cerca bailan.'],
  voceador: ['El periódico del domingo', 'El osezno anuncia la primera plana. Los mayores ya van por la segunda página.'],
  fogata: ['La fogata del viernes', 'La abuela cuenta algo que da un poquito de miedo. Los oseznos asan bombones.'],
  fresca: ['Chocolate y plática', 'Los mayores conversan y los oseznos persiguen luciérnagas. No alcanzan ninguna.'],
  gloria: ['Todos en la laguna', 'La plaza se quedó sola. La abuela dice que alguien tiene que cuidar las bancas.'],
  playa: ['Se fueron a la playa', 'Medio pueblo tomó el tren tempranito. El músico se quedó cuidando la plaza.'],
  canicula: ['Tarde de canícula', 'Los oseznos se fueron a la laguna. Los demás aprovechan el silencio.'],
  luna: ['La noche de luna llena', 'Se ve sin farol. El músico dijo que solo una más, y de eso hace rato.'],
  apagon: ['Se fue la luz', 'Salieron las candelas y se ven más estrellas que nunca. El farolero ya va de poste en poste.'],
  heroe: ['El héroe de la noche', 'Volvió la luz y le aplauden al farolero, que dice que no fue para tanto.'],
  noche: ['La ronda de la noche', 'Casi todos duermen. El cartero da la vuelta con su farolito.'],
  cocina: ['Cocina Puppy', 'Puppy revuelve la olla y llena los tazones. Al rato les sube la cena a los hermanos.'],
  pupusas: ['Pupusas al comal', 'La panadera palmea la masa y el comal humea. Todos esperan con su vaso.'],
  cuentos: ['Noche de cuento', 'La maestra lee entre velitas y nadie hace ruido.'],
  mejenga: ['La mejenga del domingo', 'Partido con la pelota nueva. Los mayores animan desde la orilla.'],
  atolada: ['Atol de elote', 'La olla está lista y hay un vaso para cada quien.'],
  chubasco: ['Ya viene el agua', 'La abuela y la maestra doblan la sábana y el viento se la vuelve a abrir. Al cartero se le voló una carta.'],
  lluvia: ['Llueve en el valle', 'La abuela y la osezna comparten paraguas. El osezno mira llover desde el kiosco.'],
  charcos: ['Después de la lluvia', 'Carrerita, salto y al charco. La abuela señala el arcoíris.'],
  fresco: ['Algo calentito', 'La abuela reparte tazas y la plaza se junta a conversar.'],
  abrigo: ['Alrededor del brasero', 'Extienden las patitas al fuego mientras la maestra lee.'],
  aire: ['Piscuchas al viento', 'Dos piscuchas en el aire y mucho hilo por soltar.'],
  plaza: ['Baile en la plaza', 'Suena la guitarra, dos parejas bailan y las piscuchas miran desde arriba.'],
  meta: ['¡Fiesta en el valle!', 'Repica la campana: el libro llegó a una meta y la plaza entera baila.'],
  posada: ['Las posadas', 'María y José van en su burrito de puerta en puerta, y todos cantan.'],
  compras: ['Los preparativos', 'El cartero cuelga los últimos adornos del árbol.'],
  tamales: ['Los tamales', 'La abuela cuida la olla y llega otra tanda envuelta en hoja.'],
  cena: ['La cena', 'La mesa larga, seis velas y el pan, que pasa de mano en mano después de cada brindis.'],
  misa: ['La misa de gallo', 'Cada quien con su vela frente a la iglesia, y la campana.'],
  doce: ['¡Las doce!', 'Abrazos, cohetes en el cielo y la campana sin parar.'],
  estrena: ['Los estrenos', 'La pelota nueva ya está en el suelo. No duró ni la mañana en su caja.'],
  recalentado: ['El recalentado', 'La misma mesa de anoche, con más calma.'],
  limpia: ['Barriendo la plaza', 'La panadera y el cartero recogen lo que dejó la fiesta.'],
  finde: ['Las doce uvas', 'Una con cada campanada, y después los abrazos.'],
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
  antorcha: ['La antorcha', 'Va de mano en mano, dando la vuelta a la plaza. Cada quien la corre un tramo.'],
  farolitos: ['Los farolitos', 'Una vuelta a la plaza en fila, cada quien con su luz.'],
  visten: ['Se están cambiando', 'En la plaza quedan las banderitas. Casi todos están en casa, con el traje.'],
  guardan: ['Acabó el desfile', 'Unos ya van a cambiarse. Los demás esperan su turno, con los tambores callados.'],
  vistiendose: ['Se están cambiando', 'En la plaza quedan las banderitas. Casi todos están en casa, con el traje.'],
  palmas: ['Flores y Palmas', 'Las palmas van cargadas de flores, de la iglesia al pie de la montaña, como en Panchimalco.'],
  concurso: ['Concurso de piscuchas', 'Hay diez en el aire. La del osezno se enreda en la ceiba, y la abuela ya tiene lista la cinta.'],
  desfile: ['El desfile', 'La bandera, las cachiporristas, la banda de paz y los trajes de Panchimalco, Nahuizalco y volcaneña.'],
  cuelga: ['Día de los niños', 'Primero hay que colgar la piñata.'],
  pinata: ['¡Dale a la piñata!', 'Uno por turno. Todavía no se rompe.'],
  dulces: ['Lluvia de dulces', 'Se rompió la piñata y nadie se queda sin nada.'],
  difuntos: ['Flores para los que no están', 'Papel de colores, flores frescas y mucha calma.'],
  velitas: ['Las velitas', 'Una luz por cada recuerdo.'],
  mangos: ['Temporada de mangos', 'El canasto ya está lleno y siguen cayendo.'],
  padre: ['Día del padre', 'Un abrazo bien apretado para el cartero y, después, una ronda tomados de las manos.'],
  paletero: ['Llegó el paletero', 'Suena la campanita y todos escogen sabor.'],
  cine: ['Cine en la plaza', 'Una sábana entre dos varas y una película de sombras.'],
  telescopio: ['Noche de telescopio', 'Sin luna se ven más estrellas. Se mira por turnos.'],
  globos: ['Un globo para cada quien', 'El truco está en no soltarlo.'],
  fotografo: ['La foto del pueblo', 'Quietos, sonrían… y uno que parpadeó.'],
  retrato: ['La foto de fin de año', 'El fotógrafo la pone a contar y corre a su lugar. Siempre hay alguien que parpadea.'],
  boda: ['Hay boda', 'Los novios bajo el arco de flores, y papelillos para todos.'],
  aniversario: ['Hoy hay aniversario', 'Un vals frente al corazón de rosas, y la plaza entera aplaude.'],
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
  ahuachapan: ['La noche de los farolitos', 'Como en Ahuachapán: esta noche no se prende ningún poste. Alumbra el papel de colores.'],
  cartas: ['Hoy hay carta', 'El cartero vació el bolso: una para cada quien.'],
  calabiuza: ['La Calabiuza', 'Ayotes con luz y ayote en miel junto al fuego.'],
  obra: ['La obra del pueblo', 'Una cadena de patitas y la biblioteca sube un poco más cada tarde.'],
  inaugura: ['La biblioteca abre sus puertas', 'La abuela corta el listón y el pueblo entero aplaude.'],
  carpa: ['El circo en el prado', 'Dos tiran de las cuerdas, la panadera clava las estacas y la carpa se mueve poquito a poco.'],
  ensayo: ['Ensayo general', 'Unos practican los malabares, otros la pelota y el aro. A veces algo se cae, y otra vez.'],
  funcion: ['Función de circo', 'Con las luces encendidas, cada quien hace su número y el pueblo aplaude.'],
  barquitos: ['Barquitos de papel', 'Bajan con la corriente hasta la laguna y el pescador los manda de vuelta.'],
  anden: ['El tren se paró', 'Trae visitas: una maestra de otro pueblo y un abuelo que vende sombreros.'],
  bienvenida: ['Llegó visita', 'Las dos maestras se dan la mano, y el osezno se prueba un sombrero que le queda enorme.'],
  sombreros: ['Sombreros a la medida', 'Uno muy grande, otro muy chiquito… y el que le queda.'],
  despedida: ['Hasta la próxima', 'Se van en el tren de las cuatro. El osezno se queda con su sombrero.'],
  siembra: ['La abuela siembra', 'Ya cayeron las primeras lluvias: ella abre el hoyo, la osezna echa la semilla y el osezno riega.'],
  cosecha: ['La cosecha de la abuela', 'Cada mes su huerto da algo distinto. Hoy toca cortar.'],
  reparte: ['Alcanza para todos', 'La abuela pasa con el canasto y a cada vecino le deja algo de su huerto.'],
  musicos: ['Día del músico', 'Guitarra, tambor y dos parejas que no se sientan.'],
  // (666) Los ratos del mundo remendado, el de `?mundo=remiendo`.
  primercafe: ['El primer café', 'La canasta llega tibia y el de las garras la huele antes de saludar. Su taza va primero.'],
  ciencias: ['Clase de ciencias', 'El inventor escribe en la pizarra sin levantarse de su sitio: le basta con estirar el brazo.'],
  travesura: ['Hoy hay travesura', 'El de los cuernos esconde algo tras la espalda y el osezno aguanta la risa.'],
  paso: ['Alto, que cruzan', 'El del escudo detiene la bicicleta y los oseznos pasan juntos. Después les hace una reverencia.'],
  torres: ['Carta para las torres', 'El cartero la alza y el que trepa la recibe de cabeza. Sube con ella y vuelve con las manos vacías.'],
  poda: ['Dos setos con forma', 'El de las garras los recorta sin tijeras. A uno todavía le falta una oreja.'],
  trono: ['El rey toma asiento', 'Trajo su trono a la plaza. El osezno le ofrece una flor y él la acepta, muy serio.'],
  rasgadura: ['Se descosió el aire', 'Cada tanto se abre una rendija llena de estrellas. El hechicero la vuelve a coser, puntada por puntada.'],
  faroles: ['Hora de los faroles', 'El farolero prende dos con su vara y el del visor, los otros cuatro con la mirada.'],
  martillo: ['Nadie lo levanta', 'El osezno tira del mango con todas sus fuerzas. El dueño lo mira y se toma su café.'],
  trueno: ['Truena en el valle', 'El del martillo lo alza y le cae un rayo. El agua ya venía: él solo le puso ruido.'],
  // (720) Los ratos del reino, con sus diez vecinos.
  abrepuertas: ['Se abren las puertas', 'El heraldo toca y empieza el día. La aguadora trae el agua y el pan ya está caliente.'],
  leccion: ['Un libro llegó tarde', 'Entró volando a media clase. Quien pesca libros lo persigue con la red, y la maestra espera.'],
  vidrio: ['Un vidrio para el castillo', 'La vidriera lo pone en su hueco y el cantero lo asienta: tres toques de mazo, ni uno más.'],
  anuncio: ['Atención, atención', 'El heraldo anuncia a la reina, y la vuelve a anunciar. Ella ya repartió medio canasto de pan.'],
  feria: ['Día de mercado', 'Hay miel de lavanda, fruta y tres pelotas en el aire. La reina hace fila como todos.'],
  domingoreal: ['Hoy nadie trabaja', 'Se saludan, estrenan sombrero y suena la guitarra.'],
  guardia: ['La ronda de la muralla', 'La escudera le da la vuelta a la fuente en su caracol. Tarda, pero no se salta ni una almena.'],
  comereal: ['Almuerzo con función', 'Puppy les sirve a los hermanos y el juglar lanza tres pelotas. Ninguna cae en la sopa.'],
  siestareal: ['La siesta del caracol', 'El caracol se metió en su concha y el pueblo habla bajito.'],
  sobremesa: ['Tres hermanos dormidos', 'Los del reino siguen en lo suyo, de puntillas. Hasta el halcón agacha la cabeza.'],
  malabares: ['Tres pelotas en el aire', 'El juglar las lanza, las recoge y saluda. Los oseznos piden otra vez.'],
  vuelo: ['El vuelo del halcón', 'Sale del guante, da una vuelta sobre la plaza y regresa. Todos lo siguen con la mirada.'],
  aguacero: ['Agua para todos', 'A la aguadora se le llenan solas las cubetas. El caracol no puede estar más contento.'],
  libros: ['Vuelven a su torre', 'Los libros regresan en fila a la biblioteca. Todos menos uno, el de siempre.'],
  comal: ['Pupusas en el reino', 'La panadera palmea y el cantero espera la suya con la paciencia de una piedra.'],
  velada: ['Velada en la plaza', 'Guitarra, faroles y el castillo encendido. La reina marca el compás con el pie.'],
  villancico: ['Villancicos en el portal', 'El heraldo da la nota y el coro entra casi a tiempo.'],
  cenareal: ['Nochebuena en el reino', 'La reina saluda con su canasta mientras el pan pasa de mano en mano.'],
  misareal: ['Misa del gallo', 'El pueblo entero frente al portón, con la campana y las estrellas.'],
  docereal: ['Las doce', 'Suena la trompeta, suben las pelotas y todos miran al cielo.'],
  // (831) Los ratos de la montaña tortuga, con sus diez vecinos.
  nidos: ['La primera ronda de la playa', 'La nidera cuenta los nidos con su farol. La primera lancha ya volvió y el pan está caliente.'],
  marea: ['Suena el caracol', 'Es que la marea va subiendo. La maestra la dibuja en la pizarra para los que preguntan.'],
  vivero: ['Coral de vivero', 'Pegan un brote, lo miden y le tienen paciencia. Cuando crezca, vuelve al mar.'],
  equilibrio: ['Clase de tabla en la arena', 'Los oseznos abren los brazos y aguantan. El de la tabla se cae sentado y vuelve a empezar.'],
  cocofrio: ['Almuerzo con coco frío', 'Hay pescado frito, tortillas del comal y un coco recién abierto con su pajilla.'],
  hamaca: ['La hamaca de red', 'El osezno se durmió y la abuela lo mece. La redera remienda sin hacer ruido.'],
  cepillada: ['A cepillar la tortuga', 'Practican con una hecha de lancha. La de verdad les queda un poco más alta.'],
  tendedero: ['Vidrio de mar', 'El vidriero cuelga lo que las olas pulieron. Con la brisa de la tarde, suena.'],
  plancha: ['Pupusas en la plancha', 'Salen de una lancha volteada y se sirven en hoja de huerta. Nadie pide plato.'],
  frascos: ['Luces en frascos', 'La nidera cuenta de la noche en que la tortuga salió del mar. La osezna ya se sabe el final.'],
  conchatecho: ['Todos bajo la concha', 'Llueve, y la concha gigante hace de techo. La cuidadora se quedó afuera porque quiso.'],
  lanchas: ['Mercado de lanchas', 'Cada puesto es una lancha volteada. La osezna viene con su moneda en la mano.'],
  misadeplaya: ['Domingo en la playa', 'Van llegando a la iglesia de dos en dos. Las redes y la tabla se quedaron en casa.'],
  correo: ['Cartas en la playa', 'Los hermanos le ayudan al cartero. La redera teje y la buza enseña lo que halló en el fondo.'],
  almuerzoplaya: ['Almuerzo junto al mar', 'Puppy les sirve a los hermanos y la coquera les abre un coco.'],
  siestaplaya: ['Siesta junto al mar', 'El chiquitín se durmió con la abuela. El de la tabla baila su trompo despacito.'],
  cantomar: ['Cantos junto al portal', 'La abuela y el cartero traen su vela. El músico empieza y los demás se le unen.'],
  cenamar: ['Nochebuena en la playa', 'Es la mesa de siempre con más manos. El lanchero llegó a tiempo.'],
  misamar: ['Misa del gallo frente al mar', 'Está abierto el portón. Entre un canto y otro se oyen las olas.'],
  docemar: ['Las doce en la playa', 'Se abrazan, alzan los brazos y miran al cielo.'],
  // (901) Las tres visitas de la tripulación a la plaza, en las islas del cielo.
  reglaDelMuelle: ['Hasta dónde llegó el agua', 'Ferran bajó del barco a clavar la marca en la regla del muelle. El de la camisita la sostiene.'],
  panDeTurno: ['El último pan de la hornada', 'El cocinero del barco bajó con su masa. Puppy le da la vuelta al último pan y se lo devuelve.'],
  cuentoDeBruma: ['La última página vuela', 'Runa hizo una avioneta con el marcapáginas. Puppy bate las patas para que llegue más lejos.'],
};
/** (848) La tortuga: el árbol de su plaza es un almendro, y el 31 barre el lanchero. */
const delArbol = (t) => (MUNDO === 'tortuga' ? t.replace('de la ceiba', 'del almendro').replace('la ceiba', 'el almendro') : t);
for (const k of ['capsula', 'sombra', 'concurso', 'lectura']) MOMENTOS[k][1] = delArbol(MOMENTOS[k][1]);
if (MUNDO === 'tortuga') MOMENTOS.limpia[1] = 'La panadera y el lanchero recogen lo que dejó la fiesta.';

/** (490) El hilo que prepara, para cada pieza del valle, los triángulos que se ven desde lejos: así la escena no pierde un cuadro. */
export function hiloDelDetalle() {
  const url = new URL('./detalle-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  return new Worker(url.href, { type: 'module' });
}
