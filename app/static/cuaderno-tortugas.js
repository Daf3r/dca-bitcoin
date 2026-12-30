// (853) Las tortugas de la montaña tortuga, en el cuaderno de campo: a cuáles ya conoces, con su foto, y cuándo sube la próxima. Se pide al abrirlo, y solo en ese mapa.
import { desdeLasDoce } from './dia-3d.js';
import { foto } from './foto.js';
import { fechaLarga } from './lib.js';
import { avisoDePlaya, conocidas, PAPELES, SENAS, TORTUGAS } from './tortugas.js';

let cual = '';
/** @param {HTMLElement} caja @param {() => void} cierra */
export function pintaTortugas(caja, cierra) {
  const v = conocidas(), van = Object.keys(v).length, hay = document.documentElement.hasAttribute('data-tresd');
  // Sin el valle en 3D no hay a quién tocar: la hoja sale solo si ya conoce a alguna.
  caja.hidden = !hay && !van;
  if (caja.hidden) return;
  const nombre = (/** @type {string} */ k) => (v[k] ? TORTUGAS[/** @type {keyof typeof TORTUGAS} */ (k)] : SENAS[k][0]);
  caja.innerHTML = `<div class="ga-cab"><h3 id="tt-t">Las tortugas</h3><span>${van} de ${PAPELES.length}</span></div>
    <p id="tt-hoy"></p>
    <div id="tt-fotos" role="group" aria-label="Las tortugas de este mapa">${PAPELES.map((k) => `<button type="button" data-cual="${k}" aria-pressed="false"${v[k] ? ' data-visto' : ''}><i>${v[k] ? foto(`tortuga-${k}`, [5, 4]) : '?'}</i><span>${nombre(k)}</span></button>`).join('')}</div>
    <p id="tt-dice" role="status"></p>
    <button type="button" class="secundario" id="tt-busca"${hay ? '' : ' hidden'}>Buscarlas en el valle</button>`;
  const el = (/** @type {string} */ id) => /** @type {HTMLElement} */ (caja.querySelector(`#${id}`)), botones = /** @type {HTMLButtonElement[]} */ ([...caja.querySelectorAll('[data-cual]')]);
  el('tt-hoy').textContent = avisoDePlaya(window.libroCielo.dia(), (desdeLasDoce() + 86400) % 86400, (k) => (v[k] ? nombre(k) : `l${SENAS[k][0].slice(1)}`));
  const dice = () => { el('tt-dice').textContent = !cual ? 'Tócalas cuando las veas en el valle y su nombre y su foto se quedan aquí. Se guarda en este dispositivo.'
    : v[cual] ? `${nombre(cual)}, ${SENAS[cual][0].charAt(0).toLowerCase()}${SENAS[cual][0].slice(1)}. La conociste el ${fechaLarga(v[cual])}. ${SENAS[cual][1]}` : `Todavía no la conoces. ${SENAS[cual][1]}`; };
  const elige = () => { for (const b of botones) b.setAttribute('aria-pressed', String(b.dataset.cual === cual)); dice(); };
  for (const b of botones) b.addEventListener('click', () => { cual = cual === b.dataset.cual ? '' : b.dataset.cual ?? ''; elige(); });
  elige();
  el('tt-busca').addEventListener('click', () => {
    cierra();
    const url = new URL('./recorrido.js', import.meta.url);
    url.search = new URL(import.meta.url).search;
    import(url.href).then((m) => m.recorrer('laguna')).catch(() => {});
  });
}
