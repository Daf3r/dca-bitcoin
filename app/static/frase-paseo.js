// (877) En el teléfono, la frase del cartel del paseo se lee y se va sola: quedan el título y los botones. Vuelve al tocar el título. Para quien usa un lector
// de pantalla nunca se va: solo deja de verse. Con los efectos en «ninguno», fija.
import { CORTO, LLEGA, MEDIO, interfazQuieta, sinMovimiento } from './movimiento.js';

/** Las mismas medidas que pide el CSS para esconderla. */
export const TELEFONO = matchMedia('(max-width: 480px), (max-width: 680px) and (min-height: 521px), (max-height: 520px) and (max-width: 1000px)');
const DURA = 5000;
let teclado = false; // lo último que se usó: mientras sea el teclado, la frase espera
document.addEventListener('keydown', () => { teclado = true; }, true);
document.addEventListener('pointerdown', () => { teclado = false; }, true);

/** @param {HTMLElement} cartel */
export function fraseDelCartel(cartel) {
  let reloj = 0, dice = '', breve = false, dedo = false;
  const caja = () => /** @type {HTMLElement | null} */ (cartel.querySelector(':scope > .rv-lee'));
  const espera = () => { clearTimeout(reloj); reloj = window.setTimeout(seVa, DURA); };
  function seVa() {
    if (!caja() || breve) return;
    if (document.hidden || teclado || dedo) { espera(); return; }
    cambia(true);
  }
  const deja = (/** @type {HTMLElement} */ c) => {
    c.toggleAttribute('data-breve', breve);
    c.querySelector('h2 button').setAttribute('aria-expanded', String(!breve));
  };
  /** El alto no se anima: se corren lo de abajo y un trozo de placa del mismo color, y la caja cambia cuando no se nota. */
  function cambia(/** @type {boolean} */ si) {
    const c = /** @type {HTMLElement} */ (caja()), ps = /** @type {HTMLElement[]} */ ([...c.querySelectorAll(':scope > p')]);
    breve = si;
    if (!si) espera();
    if (!ps.length || interfazQuieta() || document.hidden) { deja(c); return; }
    const era = c.hasAttribute('data-breve'), alto = c.offsetHeight;
    c.toggleAttribute('data-breve', !era);
    const d = Math.abs(alto - c.offsetHeight), pie = /** @type {HTMLElement[]} */ ([...c.children].filter((n) => n.tagName !== 'H2' && n.tagName !== 'P'));
    c.toggleAttribute('data-breve', era);
    c.style.setProperty('--rv-d', `${d}px`);
    const corre = (/** @type {number} */ de, /** @type {number} */ a) => {
      const pasos = { translate: [`0 ${de}px`, `0 ${a}px`] }, modo = /** @type {KeyframeAnimationOptions} */ ({ duration: MEDIO, easing: LLEGA, fill: 'forwards' });
      c.setAttribute('data-mueve', '');
      const van = [c.animate(pasos, { ...modo, pseudoElement: '::before' }), ...pie.map((n) => n.animate(pasos, modo))];
      return Promise.all(van.map((x) => x.finished)).then(() => { c.removeAttribute('data-mueve'); return () => van.forEach((x) => x.cancel()); });
    };
    const sigue = () => c.isConnected && breve === si;
    if (si) Promise.all(ps.map((p) => p.animate({ opacity: [1, 0] }, { duration: CORTO, fill: 'forwards' }).finished)).then(() => {
      for (const p of ps) p.getAnimations().forEach((x) => x.cancel());
      if (!sigue()) return;
      deja(c);
      corre(d, 0).then((quita) => quita(), () => {});
    }, () => {});
    else corre(0, d).then((quita) => {
      if (sigue()) { deja(c); for (const p of ps) p.animate({ opacity: [0, 1] }, { duration: MEDIO }); }
      quita();
    }, () => {});
  }
  cartel.addEventListener('pointerdown', () => { dedo = true; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (dedo) { dedo = false; if (!breve && caja()) espera(); } });
  return {
    /** El cartel se rehace: `texto`, su caja nueva, con el título y la frase ya puestos; `clave`, lo que dice. */
    pon(/** @type {HTMLElement} */ texto, /** @type {string} */ clave) {
      if (!TELEFONO.matches || sinMovimiento()) { this.para(); return; }
      const h = texto.querySelector('h2'), b = Object.assign(document.createElement('button'), { type: 'button', textContent: h.textContent });
      b.addEventListener('click', () => cambia(!breve));
      if (caja()?.querySelector('h2 button') === document.activeElement) queueMicrotask(() => b.focus({ preventScroll: true })); // el cartel se rehace: sigue en el título
      h.replaceChildren(b);
      texto.classList.add('rv-lee');
      if (clave !== dice) { dice = clave; breve = false; espera(); }
      deja(texto);
    },
    para() { clearTimeout(reloj); dice = ''; breve = false; },
  };
}
