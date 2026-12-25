// (606) Pescar un minuto, en «Recorrer el valle»: el lugar «Laguna» lo ofrece cuando el pescador está en su muelle. Aquí va lo que se lee y el botón;
// las reglas están en `pesca.js` y lo que se ve, en el valle (`valle3d/fuente/pesca.js`). Tocar la laguna hace lo mismo que el botón.
import { apunta, DURA, IDS, partida, pescados, PIEZAS } from './pesca.js';

const nace = (tag, mas = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), mas); n.append(...hijos); return n; };
/** La foto de lo que salió, de la tira `foto-peces.webp`. */
export const fotoDe = (id, tag = 'i') => { const n = nace(tag, { className: 'pez-foto' }); n.style.setProperty('--n', String(IDS.indexOf(id))); return n; };
const GRANDE = { lista: 'Lanzar', lanza: 'Ahí va…', espera: 'Espera…', tantea: 'Espera…', muerde: '¡Jala!', escapa: 'Espera…', vacio: 'Muy pronto', sale: '¡Salió!' };
const DICE = {
  lista: ['', 'Lanza y espera a que la boya se hunda.'], lanza: ['', 'Ahí va el hilo.'], espera: ['', 'Sin hacer ruido. Ya viene alguno.'], tantea: ['', 'Anda tanteando. Todavía no.'],
  muerde: ['¡Picó!', '¡Jala!'], escapa: ['Se soltó', 'Deja el hilo ahí, que ya viene otro.'], vacio: ['Muy pronto', 'Espera a que la boya se hunda del todo.'],
};
/** Cada cosa con su nombre y cuántas veces salió. */
const lista = (saco) => {
  const l = [...new Set(saco)].map((id) => { const n = saco.filter((x) => x === id).length, t = PIEZAS[id].nombre; return t.charAt(0).toLowerCase() + t.slice(1) + (n > 1 ? ` (${n} veces)` : ''); });
  return l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0];
};

/** @param {{ ventana: HTMLElement, valle: () => any, sonido: any, pinta: () => void }} de `pinta` vuelve a poner el cartel del lugar. */
export function pescaDelRecorrido({ ventana, valle, sonido, pinta }) {
  let /** @type {ReturnType<typeof partida> | null} */ j = null, /** @type {any} */ con = null, cuadro = 0, latido = 0;
  // El cartel y el botón se hacen una vez por partida: solo cambia lo que dicen, para no perder el foco en el momento de jalar.
  const titulo = nace('h2'), dice = nace('p'), nuevo = nace('b', { className: 'pe-nuevo', textContent: 'Nuevo en el cuaderno' }), saco = nace('div', { className: 'pe-saco' }), tiempo = nace('div', { className: 'pe-tiempo' }, nace('i'));
  const hoja = nace('div', { className: 'pe-hoja' }, titulo, dice, nuevo, saco, tiempo);
  const grande = nace('button', { type: 'button', className: 'pe-grande' }), deja = nace('button', { type: 'button', className: 'pe-deja' }), mando = nace('div', { className: 'pe-mando', hidden: true }, deja, grande);
  tiempo.setAttribute('aria-hidden', 'true');
  ventana.append(mando);
  grande.addEventListener('click', () => { if (!j) return; if (j.fase === 'fin') empieza(); else j.toca(); });
  deja.addEventListener('click', () => para());

  function cambia(f) {
    if (!j) return;
    ventana.dataset.pesca = f;
    const id = f === 'sale' ? j.pieza : '';
    if (id) { apunta(id, window.libroCielo.dia()); const x = fotoDe(id); x.dataset.id = id; saco.append(x); }
    const [t, d] = id ? [PIEZAS[id].nombre, PIEZAS[id].dice] : f === 'fin' ? fin() : DICE[f];
    titulo.textContent = t || 'Pesca en la laguna';
    dice.textContent = d;
    nuevo.hidden = !(id ? j.nuevas.at(-1) === id && j.saco.indexOf(id) === j.saco.length - 1 : f === 'fin' && j.nuevas.length);
    nuevo.textContent = f === 'fin' ? `Nuevo en el cuaderno: ${lista(j.nuevas)}.` : 'Nuevo en el cuaderno';
    grande.textContent = f === 'fin' ? 'Otra vez' : GRANDE[f];
    // Sigue siendo el mismo botón y se queda con el foco: cuando no toca hacer nada solo se ve más apagado.
    grande.toggleAttribute('data-espera', !['lista', 'muerde', 'fin'].includes(f));
    deja.textContent = f === 'fin' ? 'Volver' : 'Dejarlo';
    // Las fotos cuentan lo que salió; a quien no las ve se lo dicen al final, de una vez.
    if (f === 'fin' && j.saco.length) { saco.removeAttribute('aria-hidden'); saco.setAttribute('role', 'img'); saco.setAttribute('aria-label', lista(j.saco)); }
    if (sonido.activo() && ['espera', 'muerde', 'sale'].includes(f) && !(f === 'espera' && antes === 'escapa')) sonido.sonido('chapuzon');
    antes = f;
  }
  let antes = '';
  /** @returns {[string, string]} */
  function fin() {
    const van = Object.keys(pescados()).length, n = j?.saco.length ?? 0;
    if (!n) return ['Hoy no picó nada', 'Pasa seguido, dice el pescador. Por eso trae café.'];
    const peces = j?.saco.some((id) => PIEZAS[id].nada !== false);
    return [n === 1 ? 'Salió una cosa' : `Salieron ${n}`, `${peces ? 'Todo lo que nada vuelve al agua. ' : ''}Van ${van} de ${IDS.length} en el cuaderno.`];
  }
  function late() {
    if (!j) return;
    /** @type {HTMLElement} */ (tiempo.firstElementChild).style.transform = `scaleX(${(j.queda / DURA).toFixed(4)})`;
    cuadro = requestAnimationFrame(late);
  }
  function empieza() {
    const v = valle();
    if (!v?.muelle) { para(); return; }
    con = v;
    antes = '';
    saco.replaceChildren();
    saco.removeAttribute('role');
    saco.removeAttribute('aria-label');
    saco.setAttribute('aria-hidden', 'true');
    j = partida({ h: v.suena.h ?? 12, vistas: { ...pescados() }, alCambiar: cambia });
    mando.hidden = false;
    v.pesca(j);
    cambia('lista');
    pinta();
    v.mide();
    cancelAnimationFrame(cuadro);
    late();
    clearInterval(latido);
    // Si al pescador lo llaman (llueve, hay fiesta) o el valle se apagó, se acaba bien.
    latido = window.setInterval(() => { if (valle() !== con || !con?.muelle) para(); }, 400);
    grande.focus({ preventScroll: true });
  }
  /** Se acabó: la cámara vuelve a la laguna, salvo que ya vaya a otro sitio (`queda`). */
  function para(queda = false) {
    if (!j) return;
    j = null;
    cancelAnimationFrame(cuadro);
    clearInterval(latido);
    mando.hidden = true;
    delete ventana.dataset.pesca;
    const v = valle();
    if (v && v === con) { v.pesca(null, queda); v.mide(); }
    con = null;
    if (queda) return;
    pinta();
    /** @type {HTMLElement | null} */ (ventana.querySelector('.rv-cartel [data-pescar], .rv-barra [aria-pressed="true"]'))?.focus({ preventScroll: true });
  }
  return {
    para, hoja,
    get activa() { return Boolean(j); },
    /** Lo que mide el mando, para que la cámara no ponga nada debajo. */
    get alto() { return mando.offsetHeight; },
    /** El botón del cartel de la laguna, si se puede. */
    boton() {
      if (!valle()?.muelle) return null;
      const b = nace('button', { type: 'button', className: 'enlace', textContent: 'Pescar un minuto' });
      b.dataset.pescar = '';
      b.addEventListener('click', empieza);
      return b;
    },
  };
}
