// (622) La maqueta: el valle entero sobre una mesa, para darle la vuelta. La arma valle3d/fuente/maqueta.js; aquí van sus mandos en «Recorrer el valle»,
// el teclado y la manera de entrar y de salir; ambiente-3d.js usa lo mismo. No dice nada del libro.
import { sinMovimiento } from './movimiento.js';

const conDedo = () => matchMedia('(pointer: coarse)').matches;
/** @returns {[string, string]} */
export const cartelDeMaqueta = () => ['La maqueta', conDedo() ? 'Dale la vuelta con el dedo y acércate con dos dedos.' : 'Dale la vuelta con el ratón o las flechas y acércate con la rueda.'];

const espera = (/** @type {number} */ ms) => new Promise((f) => { setTimeout(f, ms); });
/** Dos cuadros: el primero, ya con lo nuevo puesto. */
const pintado = () => new Promise((f) => { requestAnimationFrame(() => requestAnimationFrame(f)); });
let turno = 0;
/**
 * Cambia lo que se ve con el lienzo apagado: de una vista a otra que no se puede volar. Si llega otro cambio a medias, lo enciende el último, cuando su
 * vista ya está puesta: el primero lo destaparía antes de tiempo.
 * @param {HTMLElement} lienzo @param {() => unknown} cambia
 */
export async function fundido(lienzo, cambia) {
  const quieto = sinMovimiento(), mio = String(++turno);
  lienzo.dataset.funde = mio;
  if (!quieto) await espera(280);
  try {
    await cambia();
    if (!quieto) await pintado();
  } finally {
    if (lienzo.dataset.funde === mio) {
      delete lienzo.dataset.funde;
      lienzo.dataset.llega = '';
      setTimeout(() => { delete lienzo.dataset.llega; }, 400);
    }
  }
}

/** Lo que mueve cada tecla: hacia los lados, hacia arriba y cuántas veces más lejos. @type {Record<string, [number, number, number]>} */
export const TECLAS = { ArrowLeft: [-0.26, 0, 1], ArrowRight: [0.26, 0, 1], ArrowUp: [0, -0.11, 1], ArrowDown: [0, 0.11, 1], '+': [0, 0, 0.78], '=': [0, 0, 0.78], '-': [0, 0, 1.28], _: [0, 0, 1.28] };
const MANDOS = [
  ['ArrowLeft', 'Girar a la izquierda', 'M7.6 16.9C4.7 16 3 14.6 3 12.9c0-2.9 4-5 9-5s9 2.1 9 5c0 2.6-3.2 4.5-7.6 4.9M4.5 20.2l3.2-3.3-3.6-2.7'], ['ArrowRight', 'Girar a la derecha', 'M16.4 16.9c2.9-.9 4.6-2.3 4.6-4 0-2.9-4-5-9-5s-9 2.1-9 5c0 2.6 3.2 4.5 7.6 4.9M19.5 20.2l-3.2-3.3 3.6-2.7'],
  ['+', 'Acercar', 'M12 5v14M5 12h14'], ['-', 'Alejar', 'M5 12h14'],
];

/** @param {{ ventana: HTMLDialogElement, valle: () => any, vuelve: (lugar: string) => void }} op */
export function maquetaDelRecorrido({ ventana, valle, vuelve }) {
  const mandos = document.createElement('div');
  mandos.className = 'rv-mesa';
  mandos.setAttribute('role', 'group');
  mandos.setAttribute('aria-label', 'Mover la maqueta');
  mandos.hidden = true;
  mandos.innerHTML = `${MANDOS.map(([k, n, d]) => `<button type="button" data-tecla="${k}" aria-label="${n}" title="${n}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg></button>`).join('')}<button type="button" class="rv-vuelve" aria-label="Volver al valle">Volver<span>&nbsp;al valle</span></button>`;
  ventana.append(mandos);
  const salir = /** @type {HTMLButtonElement} */ (mandos.querySelector('.rv-vuelve'));
  const lienzo = () => /** @type {HTMLElement} */ (ventana.querySelector('.valle-3d'));
  let dentro = false, de = 'plaza', vez = 0, tMantiene = 0;
  const mueve = (/** @type {string} */ k) => { if (dentro) valle()?.maqueta.mueve(...TECLAS[k]); };
  function pon(/** @type {boolean} */ si) {
    dentro = si;
    ventana.toggleAttribute('data-maqueta', si);
    mandos.hidden = !si;
    clearInterval(tMantiene);
  }
  async function vuelta() {
    if (!dentro) return;
    const mia = ++vez;
    await fundido(lienzo(), () => { if (mia === vez) valle()?.ve('portada', 0.01); });
    if (mia !== vez || !valle()) return;
    vuelve(de);
    /** @type {HTMLElement | null} */ (ventana.querySelector('[data-lugar="maqueta"]'))?.focus({ preventScroll: true });
  }
  salir.addEventListener('click', vuelta);
  for (const b of /** @type {NodeListOf<HTMLButtonElement>} */ (mandos.querySelectorAll('[data-tecla]'))) {
    // Un toque da un paso; con el botón apretado sigue girando.
    b.addEventListener('pointerdown', () => { clearInterval(tMantiene); tMantiene = window.setInterval(() => mueve(b.dataset.tecla), 190); });
    b.addEventListener('click', () => mueve(b.dataset.tecla));
  }
  for (const e of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(e, () => clearInterval(tMantiene));
  ventana.addEventListener('keydown', (e) => {
    if (!dentro || !TECLAS[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    mueve(e.key);
  });
  // Escape sale primero de la maqueta; otra vez, del recorrido.
  ventana.addEventListener('cancel', (e) => { if (dentro) { e.preventDefault(); vuelta(); } });
  return {
    get dentro() { return dentro; },
    get alto() { return dentro ? mandos.offsetHeight : 0; },
    /** Lo que dejan libre arriba el cartel y abajo la barra, con 24 px de aire. A lo ancho, también hasta dónde llega el cartel, para que no pise la pieza del faro. De pie, la pieza va
     * al centro entre los dos; si los botones van en columna, baja lo justo para que no pisen la esquina del lago, que queda casi a un tercio del ancho por encima del centro. */
    margen() {
      if (!dentro) return undefined;
      const W = ventana.clientWidth, H = ventana.clientHeight, abajo = (/** @type {string} */ q) => ventana.querySelector(q)?.getBoundingClientRect().bottom ?? 0;
      if (W >= H) return [24, 16, (ventana.querySelector('.rv-cartel > div')?.getBoundingClientRect().right ?? 0) + 24];
      return [Math.max(abajo('.rv-cartel') + 12, 2 * (abajo('.rv-mandos') + 8 + W * 0.3) - (H - mandos.offsetHeight - 18)), 16];
    },
    cartel: cartelDeMaqueta,
    /** @param {string} [desde] el lugar donde se estaba, para volver a él */
    async entra(desde = 'plaza') {
      if (dentro) return;
      const v = valle(), mia = ++vez;
      de = desde === 'maqueta' ? 'plaza' : desde;
      pon(true);
      salir.focus({ preventScroll: true });
      const lista = v.maqueta.prepara(); // se arma por pasos mientras el lienzo se apaga
      await fundido(lienzo(), async () => {
        await lista;
        if (mia !== vez || !dentro || valle() !== v) return;
        v.mide();
        v.ve('maqueta');
      });
    },
    /** Se va a otro lugar o se cierra el recorrido. */
    para() { if (dentro) { vez++; pon(false); } },
  };
}
