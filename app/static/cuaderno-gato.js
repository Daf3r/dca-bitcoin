// (600) «¿Dónde está el gato?», en el cuaderno de campo: la pista de hoy y las fotos de los sitios donde ya apareció. Se pide al abrirlo.
import { DE_MAPA, dondeEstaElGato, encontrados, ESCONDITES, SITIOS } from './gato.js';
import { fechaLarga } from './lib.js';
import { MAPA } from './mapa.js';

let cual = '';
/** Un escondite, como se dice en este mapa. */
const sitio = (id) => ({ ...ESCONDITES[id], ...DE_MAPA[MAPA.id]?.[id] });
/** Qué se cuenta hoy: la pista o, si ya apareció ahí, dónde está. */
function deHoy(hoy, vistos) {
  const C = window.libroCielo, h = C.hora(), s = sitio(hoy);
  if (h >= 12 && h < 13) return 'Es mediodía y se fue a estirarse al claro del prado. A la una vuelve a su escondite.';
  if (document.documentElement.hasAttribute('data-gato-paseo')) return 'Los hermanos de la cumbre lo andan buscando junto a la escuela. Han mirado por todos lados, menos arriba. A las cinco vuelve a su escondite.';
  if (document.documentElement.dataset.suelo === 'saltos' && !s.techo) return `${s.pista} Ahora llueve y no quiere mojarse: volverá cuando escampe.`;
  return vistos[hoy] === C.dia() ? `Hoy ya lo encontraste. ${s.nombre}: ahí se queda hasta mañana.` : `La pista de hoy: ${s.pista.charAt(0).toLowerCase()}${s.pista.slice(1)}`;
}
/** @param {HTMLElement} caja @param {() => void} cierra */
export function pintaGato(caja, cierra) {
  const v = encontrados(), van = Object.keys(v).length, hay = document.documentElement.hasAttribute('data-tresd');
  // Sin el valle en 3D no hay dónde buscarlo: la hoja sale solo si ya tiene fotos.
  caja.hidden = !hay && !van;
  if (caja.hidden) return;
  cual = v[cual] ? cual : '';
  caja.innerHTML = `<div class="ga-cab"><h3 id="ga-t">¿Dónde está el gato?</h3><span>${van} de ${SITIOS.length}</span></div>
    <p id="ga-pista"></p>
    <button type="button" class="secundario" id="ga-busca"${hay ? '' : ' hidden'}>Buscarlo en el valle</button>
    <div id="ga-fotos" role="group" aria-label="Sitios donde apareció">${SITIOS.map((id, i) => (v[id] ? `<button type="button" data-sitio="${id}" data-n="${i}" aria-pressed="false" aria-label="${sitio(id).nombre}"><i></i></button>` : '<span aria-hidden="true">?</span>')).join('')}</div>
    <p id="ga-dice" role="status"></p>`;
  const el = (id) => /** @type {HTMLElement} */ (caja.querySelector(`#${id}`)), botones = /** @type {HTMLButtonElement[]} */ ([...caja.querySelectorAll('[data-sitio]')]);
  el('ga-pista').textContent = hay ? deHoy(dondeEstaElGato(window.libroCielo.dia()), v) : 'Cada día amanece en otro sitio del valle en 3D.';
  for (const b of botones) {
    b.style.setProperty('--n', b.dataset.n);
    b.addEventListener('click', () => {
      cual = b.dataset.sitio;
      for (const o of botones) o.setAttribute('aria-pressed', String(o === b));
      el('ga-dice').textContent = `${sitio(cual).nombre}. Lo encontraste el ${fechaLarga(v[cual])}.`;
    });
  }
  el('ga-dice').textContent = van ? '' : 'Tócalo cuando lo veas y su foto se queda aquí. Se guarda en este dispositivo.';
  el('ga-busca').addEventListener('click', () => {
    cierra();
    const url = new URL('./recorrido.js', import.meta.url);
    url.search = new URL(import.meta.url).search;
    import(url.href).then((m) => m.recorrer('plaza')).catch(() => {});
  });
}
