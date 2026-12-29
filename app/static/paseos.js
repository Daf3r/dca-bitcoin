// (560 a 562) Los paseos de «Recorrer el valle»: a la altura del gato, en el teleférico y en globo. Cada uno sale de un lugar, y ahí mismo, en su cartel, está el botón que lo
// empieza; mientras dura, el cartel cuenta por dónde se va y deja volver. Lo que se ve lo hace el valle (valle3d/fuente); aquí no se guarda nada.
import { REINO } from './mapa.js';
import { PASEO_CALLE } from './el-pueblo.js'; // (637)

/** Lo que se cuenta en cada tramo, según quién va en la cabina. @type {Record<string, Record<string, string>>} */
const CABINA = {
  tallador: {
    sube: 'De subida con el tallador, que va por madera para sus medallas.', arriba: 'En la estación de arriba. Dice el tallador que aquí crecen los mejores pinos.',
    baja: 'De bajada con el tallador. Al fondo se ven la laguna y el pueblo.', abajo: 'En la estación de la laguna. La cabina sale otra vez en un momento.',
  },
  astronomo: {
    sube: 'De subida con el astrónomo, que va a ver las estrellas desde más cerca.', arriba: 'En la estación de arriba. Dice el astrónomo que aquí el cielo se ve más grande.',
    baja: 'De bajada con el astrónomo. Al fondo se ven la laguna y el pueblo.', abajo: 'En la estación de la laguna. La cabina sale otra vez en un momento.',
  },
};
/** Lo que se cuenta en cada tramo del globo. @type {Record<string, string>} */
const GLOBO = {
  tierra: 'En el prado. La aeronauta le da un poco de fuego y ya casi sale.', pueblo: 'Pasa frente al pueblo. Abajo, alguien siempre levanta la patita.',
  vuelta: 'Da la vuelta por detrás del pueblo, despacio y sin ruido.', montana: 'Junto a la montaña. Desde aquí se ve la cumbre casi de frente.', baja: 'De regreso al prado. El chiquitín ya pregunta si hay otra vuelta.',
};
/**
 * `en`: el lugar de donde sale; `vista`: la cámara del valle; `hay`: si ahora se puede; `cartel`: título y línea, según por dónde va.
 * @type {{ id: string, en: string, vista: string, boton: string, vuelve: string, hay: (v: any) => boolean, cartel: (v: any) => [string, string] }[]}
 */
const PASEOS = [
  {
    id: 'gato', en: 'plaza', vista: 'gato', boton: 'Seguir al gato', vuelve: 'Volver a la plaza', hay: () => true,
    cartel: (v) => ['A la altura del gato', v.aGatas.fase === 'llama' ? 'Ya viene: va a asomar por el callejón.' : v.aGatas.sienta > 0.9 ? 'Se sentó a mirar. Desde aquí abajo, todo se ve enorme.' : 'Anda de vuelta por la plaza. Desde aquí abajo, todo se ve enorme.'],
  },
  {
    id: 'teleferico', en: 'laguna', vista: 'teleferico', boton: 'Subir al teleférico', vuelve: 'Volver a la laguna', hay: (v) => v.enCabina.anda,
    cartel: (v) => ['En el teleférico', CABINA[v.enCabina.quien]?.[v.enCabina.en] ?? ''],
  },
  {
    id: 'globo', en: 'milpa', vista: 'globo', boton: 'Subir al globo', vuelve: REINO ? 'Volver al trigal' : 'Volver a la milpa', hay: (v) => v.enGlobo.hay,
    cartel: (v) => ['En globo', GLOBO[v.enGlobo.tramo] ?? ''],
  },
  PASEO_CALLE,
];

/** @param {{ valle: () => any, pinta: () => void, vuelve: (lugar: string) => void }} de */
export function paseosDelRecorrido({ valle, pinta, vuelve }) {
  /** @type {typeof PASEOS[number] | null} */
  let va = null;
  const enlace = (texto, dato, alTocar) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace', textContent: texto });
    b.dataset.paseo = dato;
    b.addEventListener('click', alTocar);
    return b;
  };
  const enfoca = (dato) => /** @type {HTMLElement | null} */ (document.querySelector(`.rv-cartel [data-paseo="${dato}"]`))?.focus({ preventScroll: true });
  const paseos = {
    /** El que se está dando, o vacío. */
    get va() { return va?.id ?? ''; },
    /** Los botones que salen del cartel de un lugar. */
    botones: (lugar) => PASEOS.filter((p) => p.en === lugar && p.hay(valle())).map((p) => enlace(p.boton, p.id, () => paseos.empieza(p.id))),
    /** Lo que identifica esos botones, para no rehacer el cartel sin motivo. */
    clave: (lugar) => PASEOS.filter((p) => p.en === lugar && p.hay(valle())).map((p) => p.id).join(),
    empieza(id) {
      const p = PASEOS.find((q) => q.id === id), v = valle();
      if (!p || !v) return;
      va = p;
      v.ve(p.vista, 2.2);
      pinta();
      enfoca('vuelve');
    },
    /** Se deja sin mover la cámara: ya va a otro lugar. */
    para() { va = null; },
    /** @returns {[string, string]} */
    cartel: () => /** @type {NonNullable<typeof va>} */ (va).cartel(valle()),
    regreso() {
      const p = /** @type {NonNullable<typeof va>} */ (va);
      return enlace(p.vuelve, 'vuelve', () => { vuelve(p.en); enfoca(p.id); });
    },
  };
  return paseos;
}
