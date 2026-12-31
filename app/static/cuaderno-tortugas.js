// (853) Las tortugas de la montaña tortuga, en el cuaderno de campo: las siete con su foto y cuándo viene cada una, y arriba, cuál sube hoy. Es una hoja para
// mirar: no hay nada que llenar. Se pide al abrir el cuaderno, y solo en ese mapa.
import { desdeLasDoce } from './dia-3d.js';
import { foto } from './foto.js';
import { avisoDePlaya, PAPELES, QUIENES, TORTUGAS } from './tortugas.js';

/** @param {HTMLElement} caja @param {(lugar: string) => void} lleva cierra el cuaderno y lleva la cámara a ese lugar */
export function pintaTortugas(caja, lleva) {
  // Lo de hoy pasa en el valle en 3D: sin él quedan las fotos.
  const hay = document.documentElement.hasAttribute('data-tresd'), aviso = avisoDePlaya(window.libroCielo.dia(), (desdeLasDoce() + 86400) % 86400);
  caja.hidden = false;
  caja.innerHTML = `<h3 id="tt-t">Las tortugas</h3>
    ${hay ? '<p id="tt-hoy"><i class="pz pz-luna" aria-hidden="true"></i><span></span></p>' : ''}
    <ul id="tt-fotos">${PAPELES.map((k) => `<li>${foto(`tortuga-${k}`, [5, 4])}<div><b>${TORTUGAS[k]}</b><span>${QUIENES[k][0]}</span><p>${QUIENES[k][1]}</p></div></li>`).join('')}</ul>
    ${hay ? '<button type="button" class="secundario" id="tt-ver">Verlas en el valle</button>' : ''}`;
  if (!hay) return;
  /** @type {HTMLElement} */ (caja.querySelector('#tt-hoy span')).textContent = aviso.dice;
  /** @type {HTMLElement} */ (caja.querySelector('#tt-ver')).addEventListener('click', () => lleva(aviso.ahora ? 'claro' : 'laguna'));
}
