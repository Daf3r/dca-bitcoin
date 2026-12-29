// (513) El recibo sale de la caja: al guardar una compra, la panadera da vuelta a la manivela, sube la moneda y el comprobante sale por la ranura. Dura
// segundo y medio, el monto se lee al medio segundo [643], no tapa nada que se pueda tocar y se salta con cualquier toque o tecla. La compra ya está guardada cuando empieza.
import { hoyISO, diaDe, satsConUnidad, usd } from './lib.js';
import { reducido } from './estado.js';
import { CAMBIA, CORTO, LLEGA, VA } from './movimiento.js';

const nuevo = (etiqueta, clase, texto = '') => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });
/** La escena, armada al abrir la hoja: así la foto ya llegó cuando se guarda. */
let caja = null;
export function preparaRecibo() {
  if (caja || reducido()) return;
  caja = nuevo('div', 're-caja');
  caja.setAttribute('aria-hidden', 'true'); // el aviso de «Anotado» ya lo dice
  const foto = nuevo('div', 're-foto'), tira = nuevo('i', '');
  foto.append(tira);
  caja.append(foto, nuevo('div', 're-ranura'));
  document.body.append(caja);
}
/** El papel. El monto, solo si se anotó. */
function papel({ sats, monto, fecha }) {
  const p = nuevo('div', 're-papel');
  p.append(nuevo('small', '', 'Comprobante'), nuevo('strong', '', `+${satsConUnidad(sats)}`));
  if (monto) p.append(nuevo('span', '', usd(monto)));
  p.append(nuevo('small', 're-dia', fecha === hoyISO() ? 'Hoy' : diaDe(fecha)));
  return p;
}
const FIN = 1600;
/**
 * @param {{ sats: number, monto: number, fecha: string }} compra
 * @returns {Promise<boolean>} al cerrarse, si ya se está pulsando «Anotar» para abrir otra hoja
 */
export function saleElRecibo(compra) {
  if (reducido() || document.hidden) return Promise.resolve(false);
  preparaRecibo();
  const esta = caja, ranura = esta.lastElementChild, sale = papel(compra), crece = papel(compra);
  caja = null; // la próxima compra arma la suya
  ranura.append(sale);
  crece.classList.add('re-suelto');
  esta.append(crece);
  esta.dataset.ver = '';
  const mueve = (el, cuadros, op) => el.animate(cuadros, { fill: 'both', easing: LLEGA, ...op });
  mueve(esta, [{ opacity: 0, transform: 'translate(-50%, 26px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], { duration: 200 });
  mueve(esta.querySelector('i'), [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 1, delay: 150 });
  mueve(sale, [{ transform: 'translateY(-50.5%) scale(0.5)' }, { transform: 'translateY(0) scale(0.5)' }], { duration: 330, delay: 170, easing: CAMBIA });
  // Ya fuera, se acerca para leerse.
  mueve(sale, [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: 500 });
  mueve(crece, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: 500 });
  mueve(crece, [{ transform: 'translate(-50%, 0) scale(0.5)' }, { transform: 'translate(-50%, -58%) scale(1) rotate(-2deg)' }], { duration: 280, delay: 500 });
  return new Promise((listo) => {
    let ya = false;
    const acaba = (e = null) => {
      if (ya) return;
      ya = true;
      clearTimeout(reloj);
      for (const e of ['pointerdown', 'keydown', 'wheel']) removeEventListener(e, acaba, true);
      const va = mueve(esta, [{ opacity: 1, transform: 'translate(-50%, 0)' }, { opacity: 0, transform: 'translate(-50%, 18px)' }], { duration: CORTO, easing: VA });
      va.onfinish = () => esta.remove();
      setTimeout(() => esta.remove(), 600); // con la pestaña al fondo no hay cuadros
      // El botón recibe el clic al soltar. Si nos vamos al lago al bajar el dedo (o la barra de espacio), el botón desaparece entre ambos.
      const pulsa = e?.type === 'pointerdown' || (e?.type === 'keydown' && (e.key === ' ' || e.key === 'Enter'));
      listo(Boolean(pulsa && e.target?.closest?.('#anotar')));
    };
    const reloj = setTimeout(acaba, FIN);
    for (const e of ['pointerdown', 'keydown', 'wheel']) addEventListener(e, acaba, { capture: true, passive: true });
  });
}
