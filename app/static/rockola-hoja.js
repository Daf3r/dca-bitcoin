// (601) La rockola en «Recorrer el valle»: el cartel de la plaza deja poner una canción, y al tocar el mueble se abre lo mismo. Al elegir una se
// enciende el altavoz (nadie la elige sin querer), el músico la toca y los que andan cerca bailan. Al acabar, o al parar, todo queda como estaba.
import { diaDelValle } from './dia-3d.js';
import { CANCIONES, rockolaCalla } from './rockola.js';
import { diaSanto } from './sonidos-valle.js';

const nace = (tag, mas = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), mas); n.append(...hijos); return n; };
const boton = (texto, alTocar, clase = 'enlace') => { const b = nace('button', { type: 'button', className: clase, textContent: texto }); b.addEventListener('click', alTocar); return b; };

/** @param {{ valle: () => any, sonido: any, altavoz: (si: boolean) => void, pinta: () => void }} de */
export function rockolaDelRecorrido({ valle, sonido, altavoz, pinta }) {
  let abierta = false, aviso = '', prendio = false, pide = 0, latido = 0, /** @type {any} */ banda = null;
  /** Por qué no puede sonar ahora mismo, o vacío. */
  const calla = () => { const v = valle(); return v ? rockolaCalla({ momento: v.sinRockola, h: v.suena.h ?? 12, santo: diaSanto(), lluvia: diaDelValle().tiempo?.lluvia ?? 0 }) : ''; };
  function para() {
    clearInterval(latido);
    pide++;
    if (!banda) return;
    banda = null;
    sonido.callaRockola();
    valle()?.rockola('');
    // Si el altavoz estaba apagado, apagado se queda.
    if (prendio && sonido.activo()) { sonido.parar(); altavoz(false); }
  }
  async function pon(id) {
    const turno = ++pide, v = valle();
    aviso = calla();
    if (aviso || !v) { pinta(); return; }
    if (!banda) prendio = !sonido.activo();
    altavoz(true);
    let nueva = null;
    try { nueva = await sonido.rockola(id); } catch { /* sin sonido no hay baile */ }
    if (turno !== pide || valle() !== v) { if (!banda && prendio && sonido.activo()) sonido.parar(); return; }
    if (!nueva) { altavoz(sonido.activo()); aviso = 'Aquí no se pudo encender el sonido.'; pinta(); return; }
    banda = nueva;
    abierta = false;
    v.rockola(id, nueva.va);
    clearInterval(latido);
    // Acaba sola; y si la plaza se va a otra cosa (llueve, llaman a misa), se calla.
    latido = window.setInterval(() => { if (!banda || banda.acabo || valle()?.momento !== 'rockola') { para(); pinta(); } }, 400);
    pinta();
    document.querySelector('.rv-cartel [data-para]')?.focus({ preventScroll: true });
  }
  const abre = (si = true) => { abierta = si; aviso = si ? calla() : ''; pinta(); /** @type {HTMLElement | null} */ (document.querySelector(si ? '.rv-canciones button:not(:disabled), .rv-cartel [data-cierra]' : '.rv-cartel [data-rockola]'))?.focus({ preventScroll: true }); };
  return {
    para, abre,
    /** La canción que suena, o vacío. */
    get suena() { return banda?.id ?? ''; },
    get abierta() { return abierta; },
    cierra() { abierta = false; aviso = ''; },
    /** Lo que identifica lo que se enseña, para no rehacer el cartel sin motivo. */
    get clave() { return `${abierta}${banda?.id ?? ''}${aviso}`; },
    /** El cartel de la plaza mientras suena. @returns {[string, string]} */
    cartel() { return [CANCIONES[banda.id].nombre, `${CANCIONES[banda.id].dice}. El músico la sigue con su guitarra.`]; },
    /** Los botones que van al pie del cartel de la plaza. */
    botones() {
      if (!banda) { const b = boton('Poner una canción', () => abre()); b.dataset.rockola = ''; return [b]; }
      const p = boton('Parar la música', () => { para(); pinta(); /** @type {HTMLElement | null} */ (document.querySelector('.rv-cartel [data-rockola]'))?.focus({ preventScroll: true }); }), o = boton('Otra canción', () => abre());
      p.dataset.para = '';
      o.dataset.rockola = '';
      return [o, p];
    },
    /** La lista de canciones. */
    hoja() {
      const l = nace('div', { className: 'rv-canciones', role: 'group' });
      l.setAttribute('aria-label', 'Canciones de la rockola');
      for (const [id, c] of Object.entries(CANCIONES)) {
        const b = boton('', () => pon(id), '');
        b.append(nace('b', { textContent: c.nombre }), nace('span', { textContent: c.dice }));
        b.setAttribute('aria-pressed', String(banda?.id === id));
        b.disabled = Boolean(aviso) && !banda;
        l.append(b);
      }
      const vuelve = boton('Volver a la plaza', () => abre(false));
      vuelve.dataset.cierra = '';
      return nace('div', {}, nace('h2', { textContent: 'La rockola del pueblo' }), nace('p', { textContent: aviso || 'Elige una: el músico la toca y los que andan cerca bailan. Dura un minuto.' }), l, vuelve);
    },
  };
}
