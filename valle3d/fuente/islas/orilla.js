// La plaza no espera al paseo. Si falta la red, abre el prado tras tres intentos.
// Las obras se incorporan al volver a entrar, nunca a mitad de una caminata.
import { hay, trae } from './aparte.js';
import { orilla as paseo } from '../orilla.js';
import { LUGARES } from './orilla-lugares.js';
export { X0, Z0 } from '../orilla.js';

const PIEZAS = 'orilla-islas';
export function orilla(op) {
  const piezas = hay(PIEZAS);
  if (piezas) Object.assign(LUGARES, piezas.LUGARES);
  const o = paseo(op);
  if (piezas) return o;
  const { pon, prepara, llego, destruye } = o;
  const { get } = Object.getOwnPropertyDescriptor(o, 'alcanzado');
  let datos, llegada, pendiente, cargando, cerrada, lista, abierta, fallos = 0, reintento = 0;
  function arma() {
    if (!pendiente || lista || cerrada || (abierta && o.grupo.visible)) return;
    Object.assign(LUGARES, pendiente);
    lista = true;
    if (datos) {
      const [d, nav] = datos;
      pon(d, !nav);
      pon(d, nav);
      llego(llegada);
    }
  }
  async function baja() {
    if (pendiente) return arma();
    if (cargando || cerrada || performance.now() < reintento) return;
    cargando = true;
    try {
      const m = await trae(PIEZAS);
      if (!m?.LUGARES) throw new Error('Faltan las paradas de las islas');
      pendiente = m.LUGARES;
      arma();
    } catch {
      reintento = performance.now() + 1500 * 2 ** Math.min(fallos++, 5);
    } finally { cargando = false; }
  }
  return Object.defineProperty(Object.assign(o, {
    pon(...a) { datos = a; pon(...a); arma(); },
    llego(m) { llegada = m; llego(m); },
    prepara(ms) {
      if (!lista) { baja(); abierta ||= fallos >= 3; }
      return (lista || abierta) && prepara(ms);
    },
    destruye() { cerrada = true; datos = pendiente = null; destruye(); },
  }), 'alcanzado', { get: () => lista || abierta ? get() : null });
}
