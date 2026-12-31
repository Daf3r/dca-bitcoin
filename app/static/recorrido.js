// (446) Recorrer el valle en 3D: la escena ocupa toda la pantalla y la cámara vuela de un lugar a otro, con un cartel que cuenta qué pasa
// ahí. Se pide al tocar el pueblo (puertas.js) y solo existe con el valle en 3D encendido. Lo que ocurre lo decide el valle de siempre.
import { CRUZA, PARCELA, REINO } from './mapa.js';
import { todas } from './arte-fauna.js';
import { $, R, S, reducido, rutaCercana, vozLibro } from './estado.js';
import { aFecha, entero, escalaMontana, fechaLarga, nombreHito, textoMeta } from './lib.js';
import { paseosDelRecorrido } from './paseos.js';
import { quienEsQuien } from './ositos-familia.js';
import { cartelDeEscuela, cartelDeLaguna, cartelDeMilpa, GEMINIDAS } from './dia-3d.js';
import { cartelConCine } from './cine-del-valle.js';
import { aLaCasa, alCofre, etapasPasadas, mudar } from './paisaje-3d.js';
import { cartelDeArriba, cartelDeLosTres, cumbreSola, seOyeDesde } from './arriba-3d.js';
import { cartelDeLaCueva } from './cueva-3d.js';
import { TELEFONO, fraseDelCartel } from './frase-paseo.js'; // (877)
import { maquetaDelRecorrido } from './maqueta-3d.js';
import { cartelDePlaya } from './playa-3d.js';
import { pescaDelRecorrido } from './pesca-juego.js';
import { rockolaDelRecorrido } from './rockola-hoja.js';
import { sonidoValle } from './sonidos-valle.js';
import { orquesta } from './orquesta.js';
import { abrirVentanita, hayVentanita } from './ventanita.js';

const I = {
  plaza: '<path d="M4 10 12 4l8 6M6 10v9m12-9v9M4 19.5h16M9.5 19v-5h5v5"/>',
  tu: '<path d="M12 21s6-5.6 6-10a6 6 0 0 0-12 0c0 4.4 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
  cumbre: '<path d="M2.5 20 10 8l3.6 5.6L16 10.5 21.5 20ZM10 8V2.8l5 1.8-5 1.8"/>',
  cueva: '<path d="M3 20c0-9 3.4-15 9-15s9 6 9 15M8.6 20v-5l1.7-2.6L12 15v5m0-3.4 1.9-2.2 1.8 2.2V20M6.5 20h11"/>',
  laguna: '<path d="M3 15.5c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0M3 20c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0M8 11.5h8l-1.6-3H12V4"/>',
  playa: '<path d="M11.6 20.5c.2-4.7.9-8.5 2.3-11.5M13.9 9c-2.3-3-5.7-3.1-8-.7 2.9-.7 5.5-.3 8 .7ZM13.9 9c-.8-3.5 1-5.8 4-6-1.2 1.8-2.5 3.8-4 6ZM13.9 9c2.7-1.8 5.7-1 7 1.8-2.3-1.3-4.6-1.9-7-1.8ZM13.9 9c1.8 1.7 2.2 4 1.2 6.2-.2-2.2-.5-4.2-1.2-6.2ZM3 20.5h18"/>',
  milpa: '<path d="M12 21V5m0 4.5C8.6 9.5 7 7.4 7 4.5c3 0 5 1.6 5 5Zm0 5c3.4 0 5-2.1 5-5-3 0-5 1.6-5 5Zm0 5c-3.4 0-5-2.1-5-5 3 0 5 1.6 5 5ZM12 5c-1-.8-1-2.2 0-3 1 .8 1 2.2 0 3Z"/>',
  escuela: '<path d="M4 20V11l8-5 8 5v9ZM12 6V2.5l4 1.3-4 1.4M10 20v-5h4v5M7.2 13.5h.01M16.8 13.5h.01M12 10.4h.01"/>',
  tren: '<rect x="5" y="4" width="14" height="12.5" rx="3"/><path d="M5 10.5h14M8.6 13.6h.01M15.4 13.6h.01M8 20l1.6-3.5M16 20l-1.6-3.5"/>',
  maqueta: '<path d="m3 13.5 9-4 9 4-9 4zM3 13.5V17l9 4 9-4v-3.5M12 17.5V21M8.4 11.1 12 4l3.4 7"/>',
  gira: '<path d="M20 11a8 8 0 0 0-14.3-3.6L3.5 9.6M3.5 4.6v5h5M4 13a8 8 0 0 0 14.3 3.6l2.2-2.2m0 5v-5h-5"/>',
};
const dibujo = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[k]}</svg>`;
/** (489) El letrero que se mira en el sendero, contando desde abajo, o -1: donde va «Tú». */
let aviso = -1;
const pasadas = () => { const l = etapasPasadas(); return valle ? valle.letreros.map((q) => l[q.i]).filter(Boolean) : []; };
/** @returns {[string, string]} */
function cartelDelLetrero({ m, fecha }) {
  const libro = vozLibro(), dias = Math.round((aFecha(fecha).getTime() - aFecha(R.items[0].fecha).getTime()) / 864e5);
  return [textoMeta(m), `${libro ? 'Por aquí pasó el libro' : 'Pasaste por aquí'} el ${fechaLarga(fecha)}, ${dias > 0 ? `a ${entero(dias)} ${dias === 1 ? 'día' : 'días'} de empezar` : 'el primer día'}.`];
}
/** Cada lugar: su botón, su cartel y lo que dice. @type {[string, string, () => [string, string]][]} */
const LUGARES = [
  ['plaza', 'Plaza', () => (rocola.suena ? rocola.cartel() : cartelConCine(valle))],
  ['escuela', 'Escuela', cartelDeEscuela],
  ['tu', '', () => {
    const q = pasadas()[aviso];
    if (q) return cartelDelLetrero(q);
    const p = rutaCercana().paradas[0];
    return [vozLibro() ? 'Aquí vamos' : 'Aquí vas', p ? `${entero(R.sats)} sats. La próxima parada es ${textoMeta(p.m)}, y ya tiene su carpa.` : `${entero(R.sats)} sats en el camino.`];
  }],
  ['cumbre', 'Cumbre', () => valle.suena.estrellas ? GEMINIDAS : [`La cumbre: ${nombreHito(escalaMontana(R.sats, 3).campos.at(-1))}`, cumbreSola(valle.hermanos) || 'Los hermanos guardan el lugar desde el primer día.']],
  ['cueva', 'Cueva', cartelDeLaCueva],
  ['milpa', PARCELA[0], cartelDeMilpa],
  ['laguna', 'Laguna', () => cartelDeLaguna(valle.suena.pesca, valle.momento)],
  ['playa', 'Playa', () => cartelDePlaya(valle.momento)],
  ['tren', 'Tren', () => ['El viaducto', `El tren cruza sobre ${CRUZA} y silba antes de entrar al túnel.`]],
  ['gira', 'Girar', () => ['Mira por donde quieras', matchMedia('(pointer: coarse)').matches ? 'Arrastra para girar y pellizca para acercarte.' : 'Arrastra para girar y usa la rueda para acercarte.']],
  ['maqueta', 'Maqueta', () => mesa.cartel()],
];

/** (553) Sentado en la cumbre: no tiene botón en la barra, se llega desde el cartel de la cumbre o tocándola. @type {typeof LUGARES[number]} */
const ARRIBA = ['arriba', '', () => cartelDeArriba({ ...valle.suena, tres: valle.hermanos })];
/** (681) Donde andan los tres hermanos cuando salen de su nieve: se llega tocando «Cumbre» otra vez o desde su cartel. @type {typeof LUGARES[number]} */
const ELLOS = ['tres', '', () => valle.mirador?.prado ?? cartelDeLosTres(valle.hermanos)];
/** (853) El claro del prado, con el animal que anda ahí a esta hora: se llega desde el cuaderno de campo. @type {typeof LUGARES[number]} */
const CLARO = ['claro', '', () => { const [quien, , hace] = todas[$('m-fauna').dataset.visita] ?? []; return !quien ? ['El claro del prado', 'Cada rato viene un animal distinto. El que andaba aquí ya se fue.'] : [quien, valle.animalCerca ? hace : 'De camino al claro. Un momento.']; }];
/** @type {typeof LUGARES[number]} */
const MIRADOR = ['mirador', '', () => valle.mirador.cartel];

const ventana = document.createElement('dialog');
ventana.id = 'd-recorrido';
ventana.setAttribute('aria-label', 'Recorrer el valle');
ventana.innerHTML = `<div class="rv-cartel" aria-live="polite"></div>
  <div class="rv-mandos">
    <button type="button" class="cierre-libro rv-sonido" aria-label="Sonidos del valle" title="Sonidos del valle" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 9H7L12 5V19L7 15H3Z"/><path class="rv-no" d="M16 10l5 5M21 10l-5 5"/><path class="rv-si" d="M16 9Q19 12 16 15M19 6Q24 12 19 18"/></svg></button>
    <button type="button" class="cierre-libro rv-mini" aria-label="Verlo en una ventanita" title="Verlo en una ventanita" hidden><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 11V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h5"/><rect x="13" y="14" width="8" height="6" rx="1.6"/></svg></button>
    <button type="button" class="cierre-libro rv-toda" aria-label="Pantalla completa" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>
    <button type="button" class="cierre-libro rv-cerrar" aria-label="Volver al libro"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-cerrar"/></svg></button>
  </div>
  <div class="rv-barra" role="group" aria-label="Lugares del valle">${LUGARES.map(([k, n]) => `<button type="button" data-lugar="${k}" aria-pressed="false">${dibujo(k)}<span>${n}</span></button>`).join('')}</div>`;
document.body.append(ventana);
const cartel = ventana.querySelector('.rv-cartel'), barra = /** @type {HTMLElement} */ (ventana.querySelector('.rv-barra')), botones = [...barra.children].map((b) => /** @type {HTMLButtonElement} */ (b));
let valle, dicho = '';
const frase = fraseDelCartel(cartel);
TELEFONO.addEventListener('change', () => { if (ventana.open) { dicho = ''; cuenta(); } });
let peticionTaller = 0;

/** En el cartel existente. Al cambiar el texto de estado se conservan el
 * foco de la tecla y el desplazamiento de la fila en el teléfono. */
function diceTaller() {
  const id = valle?.talleres?.actual;
  if (!id) return;
  const linea = cartel.querySelector('.rv-oficio p');
  const texto = valle.talleres.estado(id);
  if (linea && texto && linea.textContent !== texto) linea.textContent = texto;
  for (const b of cartel.querySelectorAll('[data-nota]')) b.toggleAttribute('data-suena', b.textContent === texto);
}
const mandosTaller = ventana.querySelector('.rv-mandos');
function cabeCartel() {
  if ((valle?.talleres?.actual && cartel.querySelector('.rv-oficio')) || (valle && ventana.dataset.lugar === 'mirador')) {
    valle.talleres.cartel(cartel.offsetLeft + cartel.offsetWidth, cartel.offsetTop + cartel.offsetHeight, mandosTaller.offsetTop + mandosTaller.offsetHeight);
  }
}
const mideTaller = new ResizeObserver(cabeCartel);
mideTaller.observe(cartel);
mideTaller.observe(mandosTaller);
function muestraTaller(i) {
  const lista = valle.talleres.lista, actual = lista[i];
  if (!actual || !valle.talleres.mira(actual.id)) return;
  dicho = '';
  frase.para();
  const texto = document.createElement('div'), fila = document.createElement('div');
  texto.className = 'rv-oficio';
  fila.className = 'rv-puertas rv-tira';
  const boton = (nombre, haz) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: nombre });
    b.addEventListener('click', haz);
    fila.append(b);
    return b;
  };
  const toca = (tecla) => { valle.talleres.pulsa(actual.id, tecla); diceTaller(); };
  const accion = boton(actual.tocar, () => toca(0));
  if (lista.length > 1) {
    const otro = (i + 1) % lista.length;
    boton('Siguiente', () => muestraTaller(otro)).setAttribute('aria-label', 'Siguiente juguete, ' + lista[otro].titulo);
  }
  boton('Plaza', () => {
    ir('plaza');
    cartel.querySelector('[data-talleres]')?.focus({ preventScroll: true });
  }).setAttribute('aria-label', 'Volver a la plaza');
  texto.append(Object.assign(document.createElement('h2'), { textContent: actual.titulo }), document.createElement('p'));
  if (actual.notas) {
    const teclas = document.createElement('div');
    teclas.className = 'rv-notas';
    teclas.setAttribute('role', 'group');
    teclas.setAttribute('aria-label', 'Las cinco teclas');
    actual.notas.forEach((nombre, j) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: nombre });
      b.dataset.nota = String(j + 1);
      b.addEventListener('click', () => toca(j + 1));
      teclas.append(b);
    });
    texto.append(teclas);
  }
  texto.append(enFila(fila));
  cartel.replaceChildren(texto);
  diceTaller();
  cabeCartel();
  accion.focus({ preventScroll: true });
}

async function abreTaller(boton) {
  if (boton.hasAttribute('aria-busy')) return;
  const intento = ++peticionTaller;
  boton.setAttribute('aria-busy', 'true');
  try {
    await valle.talleres.prepara();
    if (intento === peticionTaller && ventana.open && boton.isConnected) muestraTaller(0);
  } catch {
    if (intento === peticionTaller) boton.textContent = 'Reintentar juguetes';
  } finally {
    boton.removeAttribute('aria-busy');
  }
}

/** (573) El cofre de la ceiba: hoy se abrió una carta, o cuántas guarda. */
function cofreDeLaPlaza() {
  const n = S.capsulas.filter((c) => !c.abierta).length;
  return valle.cofre?.abierto ? 'Leer la carta' : n ? `${n} ${n === 1 ? 'carta' : 'cartas'} en el cofre` : '';
}
/** (637) En el teléfono, los botones del cartel van en una sola fila que se desliza, con su nombre corto. Se lee entero en voz alta. @type {Record<string, string>} */
const CORTO = {
  'Otra función': 'Otra', 'Ver duelo': 'Duelo', 'Volver a la cumbre': 'Cumbre',
  'Poner una canción': 'Canción', 'Otra canción': 'Otra', 'Parar la música': 'Parar', 'Leer el cuento': 'Cuento', 'Seguir al gato': 'Gato', 'Ir a la calle nueva': 'Calle nueva',
  'Entrar a las casas': 'Casas', 'Leer la carta': 'La carta', 'Pescar un minuto': 'Pescar', 'Subir al teleférico': 'Teleférico', 'Subir al globo': 'Globo',
};
function enFila(/** @type {HTMLElement} */ fila) {
  for (const b of fila.children) {
    const todo = b.textContent ?? '', corto = CORTO[todo] ?? todo.replace(' en el cofre', '');
    if (corto === todo) continue;
    b.setAttribute('aria-label', todo);
    b.replaceChildren(...[['rv-todo', todo], ['rv-breve', corto]].map(([className, textContent]) => Object.assign(document.createElement('span'), { className, textContent })));
  }
  // El que tiene el foco se trae a la vista: al volver de un paseo puede quedar fuera de la fila.
  fila.addEventListener('focusin', (e) => {
    const b = /** @type {HTMLElement} */ (e.target).getBoundingClientRect(), f = fila.getBoundingClientRect();
    if (b.left < f.left || b.right > f.right) fila.scrollLeft += b.left - f.left - (f.width - b.width) / 2;
  });
  return fila;
}
/** El cartel cambia si cambia lo que pasa: la hora sigue corriendo mientras se mira. */
function cuenta() {
  if (valle?.talleres?.actual) { diceTaller(); return; }
  if (valle && ventana.dataset.lugar === 'tres' && !valle.hermanos?.mira) marca('cumbre'); // (681) ya volvieron a su nieve, y la cámara con ellos
  const lugar = [...LUGARES, ARRIBA, ELLOS, MIRADOR, CLARO].find(([k]) => k === ventana.dataset.lugar);
  if (!valle || !lugar) return;
  // (606) Mientras se pesca, el cartel es suyo y no se rehace.
  if (pesca.activa) { if (dicho !== 'pesca') { dicho = 'pesca'; frase.para(); cartel.replaceChildren(pesca.hoja); } return; }
  const plaza = lugar[0] === 'plaza', [titulo, linea] = paseos.va ? paseos.cartel() : lugar[2](), pescar = lugar[0] === 'laguna' ? pesca.boton() : null;
  const cartas = plaza ? cofreDeLaPlaza() : '', ellos = plaza && !paseos.va && !rocola.suena ? quienEsQuien(S.ositos) : '', clave = lugar[0] + titulo + linea + cartas + ellos + rocola.clave + Boolean(pescar) + paseos.va + paseos.clave(lugar[0]) + Boolean(lugar[0] === 'cumbre' && valle.mirador);
  if (dicho === clave) return; // el mismo texto puede salir en la plaza y en la escuela
  dicho = clave;
  if (rocola.abierta) { frase.para(); cartel.replaceChildren(rocola.hoja()); return; }
  const texto = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p');
  const conFoco = /** @type {HTMLElement | null} */ (document.activeElement)?.dataset.paseo, iba = cartel.querySelector('.rv-tira')?.scrollLeft ?? 0;
  h.textContent = titulo;
  p.textContent = linea;
  texto.append(h, p, ...(ellos ? [Object.assign(document.createElement('p'), { className: linea.length + ellos.length > 100 ? 'rv-ellos rv-largo' : 'rv-ellos', textContent: ellos })] : []));
  if (lugar === MIRADOR) frase.para(); else frase.pon(texto, lugar[0] + titulo + linea); // en el mirador, la cámara mide el cartel
  if (paseos.va) {
    texto.append(paseos.regreso());
    cartel.replaceChildren(texto);
    if (conFoco) /** @type {HTMLElement} */ (texto.lastElementChild).focus({ preventScroll: true });
    return;
  }
  if (lugar[0] === 'plaza') {
    const abre = (/** @type {string} */ que, /** @type {() => void} */ fn) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: que });
      b.setAttribute('aria-haspopup', 'dialog');
      b.addEventListener('click', fn);
      return b;
    }, puertas = document.createElement('div');
    puertas.className = 'rv-puertas rv-tira';
    if (valle.momento === 'cuentos') puertas.append(abre('Leer el cuento', () => { import('./cuentos-del-valle.js').then((m) => m.abrirCuento()).catch(() => {}); }));
    puertas.append(...rocola.botones());
    // Mientras suena una canción, el pie es de la rockola.
    if (!rocola.suena) puertas.append(...paseos.botones('plaza'), abre('Entrar a las casas', () => { calla(); import('./puertas.js').then((m) => m.abrirPueblo()); }));
    if (cartas && !rocola.suena) {
      const q = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: cartas });
      q.addEventListener('click', () => { calla(); alCofre(); });
      puertas.append(q);
    }
    if (!rocola.suena && valle.talleres) {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: 'Juguetes' });
      b.dataset.talleres = '';
      b.addEventListener('click', () => abreTaller(b));
      puertas.append(b);
    }
    texto.append(enFila(puertas));
  }
  // (575) En el sendero está la cabaña: se entra por aquí o tocando su puerta.
  if (lugar[0] === 'tu' && aviso < 0) {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: vozLibro() ? 'Entrar a la casa' : 'Entrar a tu casa' });
    b.addEventListener('click', () => { calla(); aLaCasa(); });
    texto.append(b);
  }
  // (553) A sentarse arriba y de vuelta. (681) Si los tres andan fuera, desde la cumbre también se va con ellos.
  if (lugar === ELLOS || lugar === ARRIBA || lugar === MIRADOR || lugar[0] === 'cumbre') {
    const fila = document.createElement('div'), lleva = (/** @type {string} */ que, /** @type {string} */ paso, /** @type {string} */ k) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: que });
      b.dataset.paso = paso;
      b.addEventListener('click', () => ir(k));
      fila.append(b);
    }, { estrellas, cumbre } = valle.suena, fuera = valle.hermanos?.mira;
    fila.className = 'rv-pie';
    if (lugar === MIRADOR) {
      if (valle.mirador.indice >= 0) {
        const funcion = (/** @type {string} */ etiqueta, /** @type {string} */ paso) => {
          const otro = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: etiqueta });
          otro.dataset.paso = paso;
          otro.addEventListener('click', () => valle?.otraFuncion(paso === 'duelo'));
          fila.append(otro);
        };
        funcion('Otra función', 'otra');
        if (!valle.mirador.duelo) funcion('Ver duelo', 'duelo');
      }
      lleva('Volver a la cumbre', 'cima', 'cumbre');
      fila.classList.add('rv-tira');
      enFila(fila);
    }
    else if (lugar === ELLOS) lleva('Volver a la cumbre', 'cima', 'cumbre');
    else if (lugar === ARRIBA) lleva('Verla de frente', 'cima', 'cumbre');
    else {
      if (fuera) lleva('Ir con ellos', 'tres', 'tres');
      if (REINO && valle.mirador) lleva('Ver el mirador', 'mirador', 'mirador');
      lleva(estrellas ? 'Subir a mirar' : cumbre ? 'Ver la que sigue' : fuera ? 'Sentarse aquí' : 'Sentarse con ellos', 'cima', 'arriba');
    }
    texto.append(fila);
  }
  if (lugar[0] !== 'plaza') {
    const pie = document.createElement('div'), van = [...(pescar ? [pescar] : []), ...paseos.botones(lugar[0])];
    pie.className = 'rv-pie rv-tira';
    pie.append(...van);
    if (van.length) texto.append(enFila(pie));
  }
  // De letrero en letrero, sendero abajo; pasado el último, se vuelve a donde va «Tú».
  const n = lugar[0] === 'tu' ? pasadas().length : 0, tenia = /** @type {HTMLElement | null} */ (document.activeElement)?.dataset.paso;
  if (n) {
    const pasos = document.createElement('div');
    pasos.className = 'rv-pasos';
    pasos.innerHTML = aviso < 0 ? '<button type="button" class="enlace" data-paso="-1">Ver los letreros del camino</button>'
      : `<button type="button" data-paso="-1" aria-label="El letrero de antes"${aviso ? '' : ' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5 8 12l7 7"/></svg></button>
        <span>${aviso + 1} de ${n}</span>
        <button type="button" data-paso="1" aria-label="${aviso < n - 1 ? 'El letrero que sigue' : vozLibro() ? 'Volver a donde vamos' : 'Volver a donde vas'}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7"/></svg></button>`;
    for (const b of pasos.querySelectorAll('button')) b.addEventListener('click', () => {
      const i = (aviso < 0 ? n : aviso) + Number(b.dataset.paso);
      ir('tu', i < n ? i : -1);
    });
    texto.append(pasos);
  }
  cartel.replaceChildren(texto);
  if (lugar === MIRADOR) cabeCartel();
  const fila = texto.querySelector('.rv-tira');
  if (fila && iba) fila.scrollLeft = iba; // cambió la línea, no la fila: sigue donde se dejó
  if (tenia) (texto.querySelector(`[data-paso="${tenia}"]:not(:disabled)`) ?? texto.querySelector('[data-paso]:not(:disabled)'))?.focus({ preventScroll: true });
}
function ir(k, letrero = -1) {
  if (k === 'mirador' && !valle?.mirador) k = 'cumbre';
  if (!valle) return;
  peticionTaller++;
  rocola.cierra();
  pesca.para(true);
  paseos.para();
  if (k !== 'maqueta') mesa.para();
  aviso = letrero;
  if (aviso >= 0) valle.veLetrero(aviso, 1.3);
  else if (k === 'maqueta') mesa.entra(ventana.dataset.lugar); else if (k === 'gira') { if (!valle.libre) valle.suelta(); } else valle.ve(k, 1.7);
  marca(k);
  cuenta();
}
function marca(k) {
  ventana.dataset.lugar = k;
  const suyo = k === 'arriba' || k === 'tres' || k === 'mirador' ? 'cumbre' : k === 'claro' ? 'plaza' : k;
  for (const b of botones) b.setAttribute('aria-pressed', String(b.dataset.lugar === suyo));
  // En el teléfono la barra se desliza: el elegido, al centro.
  const b = botones.find((q) => q.dataset.lugar === suyo);
  barra.scrollTo({ left: b.offsetLeft - (barra.clientWidth - b.offsetWidth) / 2, behavior: reducido() ? 'instant' : 'smooth' });
}
// (681) «Cumbre» lleva a la cumbre; si ya se está ahí y los tres andan fuera, a donde estén.
for (const b of botones) b.addEventListener('click', () => ir(b.dataset.lugar === 'cumbre' && ventana.dataset.lugar === 'cumbre' && valle?.hermanos?.mira ? 'tres' : b.dataset.lugar));
barra.addEventListener('keydown', (e) => {
  const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key], i = botones.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
  if (!paso || i < 0) return;
  e.preventDefault();
  const b = botones[(i + paso + botones.length) % botones.length];
  b.focus();
  ir(b.dataset.lugar);
});
// La pantalla completa es de la página (una ventana no puede pedirla): el recorrido sigue encima.
const toda = /** @type {HTMLButtonElement} */ (ventana.querySelector('.rv-toda'));
toda.hidden = !document.fullscreenEnabled;
toda.addEventListener('click', () => {
  const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  p?.catch(() => { toda.hidden = true; });
});
document.addEventListener('fullscreenchange', () => {
  const si = Boolean(document.fullscreenElement);
  toda.setAttribute('aria-pressed', String(si));
  toda.setAttribute('aria-label', si ? 'Salir de pantalla completa' : 'Pantalla completa');
});
// (478) Se cierra el recorrido y el valle sigue en una ventana pequeña, encima de las demás.
/** Cierra y espera a que el lienzo haya vuelto a la portada. @returns {Promise<void>} */
const cerrado = () => new Promise((f) => { ventana.addEventListener('close', () => f(), { once: true }); ventana.close(); });
const mini = /** @type {HTMLButtonElement} */ (ventana.querySelector('.rv-mini'));
mini.hidden = !hayVentanita();
mini.addEventListener('click', async () => {
  const lugar = ventana.dataset.lugar; // desde un letrero, la ventanita se queda con «Tú»
  try { if (await abrirVentanita(lugar === 'gira' || lugar === 'maqueta' ? 'plaza' : lugar, cerrado)) return; } catch { /* el navegador no la abrió */ }
  mini.hidden = true;
});
// (465) El mismo altavoz del Modo ambiental: apagado hasta que se toca, y otra vez al salir o al dejar la página.
const altavoz = /** @type {HTMLButtonElement} */ (ventana.querySelector('.rv-sonido')), sonido = sonidoValle(() => (valle ? { lugar: ventana.dataset.lugar === 'tres' ? seOyeDesde(valle.hermanos) : ventana.dataset.lugar, momento: valle.momento, ...valle.suena } : {}));
// (601) La rockola: suena por el mismo altavoz, y calla con él.
const rocola = rockolaDelRecorrido({ valle: () => valle, sonido, altavoz: (si) => altavoz.setAttribute('aria-pressed', String(si)), pinta: () => { dicho = ''; cuenta(); } });
const pesca = pescaDelRecorrido({ ventana, valle: () => valle, sonido, pinta: () => { dicho = ''; cuenta(); } }); // (606)
const paseos = paseosDelRecorrido({ valle: () => valle, pinta: () => { dicho = ''; cuenta(); }, vuelve: (k) => ir(k) }); // (560)
const mesa = maquetaDelRecorrido({ ventana, valle: () => valle, vuelve: (k) => ir(k) }); // (622)
document.addEventListener('libro:rockola', () => { if (ventana.open && !paseos.va) rocola.abre(); });
function calla() {
  rocola.para();
  sonido.parar();
  altavoz.setAttribute('aria-pressed', 'false');
}
altavoz.addEventListener('click', async () => {
  if (sonido.activo()) { calla(); cuenta(); return; }
  altavoz.setAttribute('aria-pressed', 'true');
  try { await sonido.empezar(); } catch { altavoz.hidden = true; }
  if (!sonido.activo() || document.hidden || !ventana.open) calla();
});
document.addEventListener('libro:instrumento', (evento) => {
  if (!ventana.open || !valle) return;
  const { tipo, nota } = /** @type {CustomEvent} */ (evento).detail;
  if (sonido.activo()) sonido.instrumento(tipo, nota, orquesta);
  if (tipo === 'marimba') diceTaller();
});
document.addEventListener('libro:gato', () => sonido.sonido('gato'));
document.addEventListener('visibilitychange', () => { if (document.hidden) calla(); });
ventana.querySelector('.rv-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  peticionTaller++;
  clearInterval(reloj);
  frase.para();
  pesca.para(true);
  paseos.para();
  mesa.para();
  calla();
  document.documentElement.removeAttribute('data-recorre');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  // El lienzo vuelve a su sitio y la cámara regresa sola a la portada.
  if (valle) { const v = valle; valle = null; mudar(null); v.ve('portada', 1.3); }
});
let reloj = 0;
new ResizeObserver(() => valle?.mide()).observe(ventana);

/** @param {string} [lugar] @param {string} [paseo] si además se empieza un paseo de ese lugar (paseos.js) */
export function recorrer(lugar = 'plaza', paseo = '') {
  if (ventana.open) {
    if (!paseo) { if (!paseos.va) ir(lugar); return; }
    if (!valle || pesca.activa || paseos.va === paseo) return;
    rocola.cierra();
    mesa.para(); // desde la maqueta también se sube
    aviso = -1;
    marca(lugar);
    paseos.empieza(paseo);
    return;
  }
  const raiz = document.documentElement;
  if (raiz.hasAttribute('data-recorre')) return; // ya se está abriendo: cuenta el primer toque
  botones.find((b) => b.dataset.lugar === 'tu').lastElementChild.textContent = vozLibro() ? 'Sendero' : 'Tú';
  // Primero se retiran las cifras y los botones; después la escena pasa a ocuparlo todo.
  raiz.setAttribute('data-recorre', '');
  setTimeout(() => {
    dicho = '';
    ventana.showModal();
    valle = mudar({ marco: ventana, pie: () => (pesca.activa ? pesca.alto : mesa.alto || barra.offsetHeight) + 26, margen: () => mesa.margen(), alApagar: () => ventana.close() });
    if (!valle) { ventana.close(); return; }
    ir(lugar);
    botones.find((b) => b.getAttribute('aria-pressed') === 'true')?.focus({ preventScroll: true });
    if (paseo) paseos.empieza(paseo);
    reloj = window.setInterval(cuenta, 2000);
  }, reducido() ? 0 : 260);
}
