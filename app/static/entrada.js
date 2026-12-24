// Entrada escalonada de las tarjetas al abrir (solo con efectos «todos»).
// Cada tarjeta se desplaza una vez con el texto a plena opacidad.
import { conAmbiente } from './movimiento.js';

export function entradaTarjetas() {
  if (!conAmbiente()) return;
  const cuerpo = document.querySelector('.cuerpo');
  // La pestaña y el atributo hidden ya determinan las tarjetas que
  // entran. Medir offsetParent aquí obligaba a maquetar toda la página
  // otra vez antes de iniciar la primera transición.
  const pestana = cuerpo.dataset.pestana;
  const hijos = [...cuerpo.querySelectorAll(':scope > :not([hidden]), :scope > .col-principal > :not([hidden]), .graf-r > :not([hidden]), :scope > .col-lateral > :not([hidden])')]
    .filter(el => !el.matches('.anotar, .graf, .col-principal, .col-lateral, [data-cerrada]') &&
      !el.querySelector('.anotar') && (!pestana || (el.closest('[data-p]')?.dataset.p ?? pestana) === pestana));
  hijos.slice(0, 9).forEach((el, i) => el.style.setProperty('--entra', String(i)));
  cuerpo.classList.add('entra');
  setTimeout(() => cuerpo.classList.remove('entra'), 1400);
  // La escena «despierta» (pulido visual): el resplandor del horizonte se enciende, las sierras se asientan desde abajo y
  // aparece «Tú». Solo con la propiedad `translate` y opacidad, una vez por carga; nunca oculta nada al terminar.
  const raiz = document.documentElement;
  raiz.classList.add('escena-abre');
  setTimeout(() => raiz.classList.remove('escena-abre'), 1800);
}
