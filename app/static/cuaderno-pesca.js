// (606) Lo que ha salido de la laguna, en el cuaderno de campo: una foto de cada cosa y, de lo que falta, su pista. Se pide al abrirlo.
import { fechaLarga } from './lib.js';
import { IDS, pescados, PIEZAS } from './pesca.js';
import { fotoDe } from './pesca-juego.js';

/** @param {HTMLElement} caja @param {() => void} cierra */
export function pintaPesca(caja, cierra) {
  const v = pescados(), van = Object.keys(v).length, hay = document.documentElement.hasAttribute('data-tresd');
  // Sin el valle en 3D no hay dónde pescar: la hoja sale solo si ya hay algo en ella.
  caja.hidden = !hay && !van;
  if (caja.hidden) return;
  caja.innerHTML = `<div class="ga-cab"><h3 id="pe-t">Pesca en la laguna</h3><span>${van} de ${IDS.length}</span></div>
    <p>${hay ? 'Un minuto con el pescador, desde su muelle.' : 'Se pesca en el valle en 3D, desde el muelle.'}</p>
    <button type="button" class="secundario" id="pe-va"${hay ? '' : ' hidden'}>Ir a la laguna</button>
    <div id="pe-fotos" role="group" aria-label="Lo que hay en la laguna"></div>
    <p id="pe-dice" role="status"></p>`;
  const el = (id) => /** @type {HTMLElement} */ (caja.querySelector(`#${id}`)), fotos = el('pe-fotos'), dice = el('pe-dice');
  for (const id of IDS) {
    const b = document.createElement('button'), foto = fotoDe(id);
    b.type = 'button';
    b.dataset.pez = id;
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', v[id] ? PIEZAS[id].nombre : 'Falta por salir');
    // Lo que falta se ve como una sombra bajo el agua.
    if (!v[id]) b.dataset.falta = '';
    b.append(foto);
    b.addEventListener('click', () => {
      for (const o of fotos.children) o.setAttribute('aria-pressed', String(o === b));
      dice.textContent = v[id] ? `${PIEZAS[id].nombre}. ${PIEZAS[id].dice} Salió el ${fechaLarga(v[id])}.` : `Falta por salir. ${PIEZAS[id].pista}`;
    });
    fotos.append(b);
  }
  dice.textContent = van ? 'Toca una sombra y te digo la pista.' : 'Toca una sombra y te digo la pista. Se guarda en este dispositivo.';
  el('pe-va').addEventListener('click', () => {
    cierra();
    const url = new URL('./recorrido.js', import.meta.url);
    url.search = new URL(import.meta.url).search;
    import(url.href).then((m) => m.recorrer('laguna')).catch(() => {});
  });
}
