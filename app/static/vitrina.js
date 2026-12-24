// El taller de la vitrina (487): la próxima medalla se va tallando con tus compras y con tus meses. No hay barra ni porcentaje: se mira la
// pieza. Los cinco pasos son los de lib.js: pasoDeTalla; el dibujo de cada uno, iconos.js: medalla.
import { $, vozLibro } from './estado.js';
import { medalla } from './iconos.js';
import { pasoDeTalla } from './lib.js';

const PASOS = {
  compras: ['Todavía es madera, con el dibujo a lápiz.', 'Ya tiene el canto.', 'Ya se le ve el cerro.', 'Ya tiene su número.', 'Tallada y encerada: solo espera el oro.'],
  tiempo: ['Todavía es madera, con el dibujo a lápiz.', 'Ya tiene el canto.', 'Ya se le ven los pinos.', 'Ya tiene su número.', 'Tallada y encerada: solo espera el oro.'],
};
const cuanto = (m) => `${vozLibro() ? (m.falta === 1 ? 'Falta' : 'Faltan') : m.falta === 1 ? 'Te falta' : 'Te faltan'} ${m.falta} ${m.tipo === 'compras' ? (m.falta === 1 ? 'compra' : 'compras') : m.falta === 1 ? 'mes' : 'meses'}.`;
let elegida = '';

/** Pone en el atril la más adelantada, o la que eligió quien mira. @param {any[]} ms lib.js: medallas() */
export function pintarTaller(ms) {
  const espera = ms.filter((m) => !m.ganada).sort((a, b) => b.avance - a.avance), caja = $('vi-elige');
  $('vi-taller').hidden = !espera.length;
  if (!espera.length) return;
  const pon = (m) => {
    $('vi-pieza').innerHTML = medalla(m);
    $('vi-nombre').textContent = m.titulo;
    $('vi-paso').textContent = `${PASOS[m.tipo][pasoDeTalla(m.avance)]} ${cuanto(m)}`;
    for (const b of caja.children) b.setAttribute('aria-pressed', String(b.dataset.pieza === m.clave));
  };
  caja.replaceChildren(...(espera.length > 1 ? espera.map((m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.pieza = m.clave;
    b.innerHTML = medalla(m);
    b.append(m.titulo);
    b.addEventListener('click', () => { elegida = m.clave; pon(m); });
    return b;
  }) : []));
  pon(espera.find((m) => m.clave === elegida) ?? espera[0]);
}
