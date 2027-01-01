// (691) El equipo donde el paisaje no es el dibujo: ahí «Tú» va vestido de su mapa, y las perchas son los recuerdos de la mochila, uno por parada. Al tocar uno,
// el guía se da la vuelta y se ve colgado en su sitio. Las fotos salen de valle3d/equipo.mjs y equipo.py, que dice las medidas de aquí. Lo trae la orilla y lo usa equipo.js.
import { $, rutaCercana } from './estado.js';
import { fechaLarga } from './lib.js';
import { MAPA } from './mapa.js';
import { mochila, REGION_PROPIA, regionDe } from './orilla.js';

/** Lo que deja cada lugar que ya tiene su recuerdo propio; los demás, el de su clase. */
const PROPIO = { faro: 'Un farito', molino: 'Un rehilete', embarcadero: 'Un barquito de vela', garzas: 'Una pluma de garza', vado: 'Tres piedras del río', ninfas: 'Una ninfa del lago',
  alfiletero: 'Un alfiletero', telar: 'Un tapete del telar', relojes: 'Un reloj', gata: 'Un ovillo', cierre: 'Un cierre', jardin: 'Una hoja de dos estaciones',
  hamaca: 'Medio coco con su pajilla', golfina: 'Un cepillito', vela: 'Un velero de concha', tortuguitas: 'Una tortuguita', rayas: 'Una raya con pintas', poza: 'Un frasquito que brilla',
  redmar: 'Un nudo de la red', veleria: 'Un retazo de vela', botadura: 'Una lanchita', cofagaviotas: 'Un periódico del correo', barriles: 'Un aro de barril', pozonubes: 'Un frasquito de nube' };
const DE_CLASE = { descanso: 'Una taza', oficio: 'Un martillo', viaje: 'Un boleto', animales: 'Una huella', cruce: 'Un puentecito', naturaleza: 'Una hoja' };
/** El renglón de cada región en la hoja de recuerdos, que es la de este mapa si tiene una suya (834): el penúltimo es el de su región propia; en el último, las cuentas, en el mismo orden y con la de oro al final. */
const RENGLON = ['lago', 'bosque', 'cafetal', 'talleres', 'canon', 'cerro', REGION_PROPIA, 'oro'];
/** (834) En la tortuga las aletas de buceo tapan la tapa de la mochila: tres cuelgan de los costados, y el cordón va por el borde de abajo. */
const BAJO = MAPA.id === 'tortuga';
/** Dónde cuelga cada clase y dónde va cada cuenta del cordón, en % de la foto de espaldas. */
const DONDE = BAJO ? { descanso: [31.35, 69.4], oficio: [31.45, 79.8], viaje: [62.55, 72.7], animales: [41.25, 77.9], cruce: [47.4, 79.5], naturaleza: [53.7, 77.5] } : { descanso: [38.5, 69.9], oficio: [48.9, 69.9], viaje: [59.4, 69.7], animales: [43.2, 79.4], cruce: [49.1, 79.4], naturaleza: [55.1, 79.2] };
const SITIOS = BAJO ? [[42.1, 90], [44.8, 90.5], [47.4, 90.8], [50, 90.8], [52.6, 90.8], [55.2, 90.7], [57.8, 90.6], [60.3, 90.2], [62.8, 89.6],
  [42.1, 92.7], [44.8, 93], [47.4, 93.2], [50, 93.3], [52.6, 93.3], [55.2, 93.2], [57.7, 93], [60.3, 92.7], [62.8, 92.3]] : [[42.3, 65.2], [45, 65.7], [47.6, 66.1], [50.2, 66.4], [52.9, 66.4], [55.5, 66.3], [58.1, 66], [60.6, 65.6], [63.1, 65.1],
  [42.3, 67.9], [45, 68.5], [47.6, 68.8], [50.2, 69.1], [52.8, 69.2], [55.4, 69], [58, 68.8], [60.6, 68.3], [63.1, 67.8]];

const hecha = (etiqueta, clase, ...dentro) => { const n = document.createElement(etiqueta); n.className = clase; n.append(...dentro); return n; };
/** Un recuerdo de la hoja. */
function cosa(l) {
  const b = hecha('b', '');
  b.style.backgroundPosition = `${regionDe(l.region).lugares.findIndex((x) => x.id === l.id) * 20}% ${(RENGLON.indexOf(l.region) * 100) / 7}%`;
  return hecha('i', 'mo-cosa', b);
}
function cuenta(c) {
  const i = hecha('i', 'mo-cuenta');
  i.style.backgroundPositionX = `${(RENGLON.indexOf(c.de) * 100) / 11}%`;
  return i;
}
const enSitio = (n, [x, y], i) => { Object.assign(n.style, { left: `${x}%`, top: `${y}%` }); n.style.setProperty('--i', String(i)); return n; };

let elegido = '', puesto = '';
/** Lo que hay que saber para pintar: los seis lugares de la región donde va, con lo que ya se tiene. */
function lee() {
  const ruta = rutaCercana(), { cuentas, van } = mochila(ruta), proxima = mochila({ pasadas: ruta.paradas.filter((p) => !p.permanente) }).van[0];
  const region = van[0]?.region ?? proxima?.region ?? 'lago', { nombre, lugares } = regionDe(region);
  const vienen = mochila({ pasadas: ruta.paradas }).van;
  return { region: nombre, cuentas, van, sitios: lugares.map((l) => ({ ...l, tiene: van.find((p) => p.id === l.id), viene: vienen.find((p) => p.id === l.id && p.region === region) })) };
}
const enLetras = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]);
/** De qué son las cuentas del cordón. */
function deQue(cuentas) {
  const regiones = [...new Set(cuentas.filter((c) => c.de !== 'oro').map((c) => regionDe(c.de).nombre))].map((n) => n[0].toLowerCase() + n.slice(1)), oro = cuentas.filter((c) => c.de === 'oro').length;
  return [regiones.length && `Una por región caminada: ${enLetras(regiones)}.`, oro && (oro > 1 ? `Las ${oro} de oro son de etapas cruzadas.` : 'La de oro es de una etapa cruzada.')].filter(Boolean).join(' ');
}

/** La espalda del guía, con lo que lleva. */
function espalda({ cuentas, sitios }) {
  const n = hecha('i', 'mo-espalda');
  for (let v = 0; v * 9 < cuentas.length; v++) n.append(hecha('i', `mo-cordon mo-vuelta-${v}`));
  cuentas.forEach((c, i) => n.append(enSitio(cuenta(c), SITIOS[i], i / 3)));
  sitios.forEach((l, i) => {
    const c = enSitio(cosa(l), DONDE[l.clase], i);
    c.dataset.lugar = l.id;
    c.toggleAttribute('data-falta', !l.tiene);
    n.append(c);
  });
  return n;
}

/** Pone los botones y la mochila, si algo cambió desde la última vez. @param {HTMLElement} perchas @param {HTMLElement} retrato */
export function cuelga(perchas, retrato) {
  const d = lee(), clave = JSON.stringify([d.region, d.cuentas.map((c) => c.de), d.sitios.map((l) => Boolean(l.tiene))]);
  if (clave !== puesto || !perchas.childElementCount) {
    puesto = clave;
    const foco = /** @type {HTMLButtonElement} */ (document.activeElement)?.parentElement === perchas ? /** @type {HTMLButtonElement} */ (document.activeElement).value : null;
    perchas.setAttribute('aria-label', 'Recuerdos de la mochila');
    perchas.replaceChildren(...d.sitios.map((l) => Object.assign(hecha('button', '', cosa(l)), { type: 'button', value: l.id })));
    if (d.cuentas.length) perchas.append(Object.assign(hecha('button', 'mo-cuentas', hecha('span', 'mo-hilo', ...d.cuentas.map(cuenta)), `${d.cuentas.length} ${d.cuentas.length > 1 ? 'cuentas' : 'cuenta'}`), { type: 'button', value: 'cuentas' }));
    if (foco) /** @type {HTMLElement} */ (perchas.querySelector(`[value="${foco}"]`) ?? perchas.firstElementChild).focus();
    if (elegido && !perchas.querySelector(`[value="${elegido}"]`)) elegido = '';
    retrato.querySelector('.mo-espalda')?.remove();
    retrato.querySelector('.eq-lugar').append(espalda(d));
  }
  for (const b of perchas.querySelectorAll('button')) {
    const l = d.sitios.find((x) => x.id === b.value);
    b.setAttribute('aria-pressed', String(b.value === elegido));
    if (!l) continue;
    const nombre = PROPIO[l.id] ?? DE_CLASE[l.clase], estado = l.tiene ? 'en la mochila' : l.viene ? 'en la ruta' : 'por visitar';
    b.toggleAttribute('data-visitado', Boolean(l.tiene));
    b.setAttribute('aria-label', `${nombre}, ${l.nombre}, ${estado}`);
    b.title = `${l.nombre} · ${estado}`;
  }
  for (const c of retrato.querySelectorAll('.mo-cosa')) c.toggleAttribute('data-mira', /** @type {HTMLElement} */ (c).dataset.lugar === elegido);
  retrato.querySelector('.mo-espalda').toggleAttribute('data-cuentas', elegido === 'cuentas');
  if (elegido || retrato.dataset.vuelto) retrato.dataset.vuelto = elegido ? 'si' : 'no';
  const l = d.sitios.find((x) => x.id === elegido), tengo = d.van.length;
  const [arriba, titulo, abajo] = l ? [l.nombre, PROPIO[l.id] ?? DE_CLASE[l.clase], l.tiene ? `En la mochila desde el ${fechaLarga(l.tiene.fecha)}.` : l.viene ? 'En la ruta. Se consigue al llegar.' : 'Se consigue al visitar este lugar.']
    : elegido ? ['El cordón de la tapa', d.cuentas.length > 1 ? `${d.cuentas.length} cuentas` : 'Una cuenta', deQue(d.cuentas)]
      : [d.region, tengo ? `${tengo} de 6 recuerdos` : 'La mochila, lista', 'Cada parada deja un recuerdo. Los seis de una región se vuelven una cuenta de su color.'];
  $('eq-lugar').textContent = arriba;
  $('eq-nombre').textContent = titulo;
  $('eq-uso').textContent = abajo;
  const m = l?.tiene?.m ?? l?.viene?.m;
  $('eq-usar').hidden = true;
  $('eq-pista').hidden = false;
  $('eq-pista').textContent = m ? 'Ver ese lugar' : 'Listo';
  $('eq-auto').hidden = !elegido;
  $('eq-auto').textContent = 'Volver al guía';
  return m;
}
/** Se toca un recuerdo; el mismo otra vez, y el guía vuelve a mirar. */
export function elige(cual) { elegido = cual === elegido ? '' : cual; }
export function descuelga(retrato) { elegido = puesto = ''; delete retrato.dataset.vuelto; }
