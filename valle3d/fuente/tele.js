// (680) Lo que el valle pone de más cuando es la tele de la sala: el letrero del prado (letrero-tele.js) y el vuelo hasta «Tú» al entrar una compra (vuelo-tele.js).
// Nada de esto existe hasta que se entra en ella: la portada, el Modo ambiental y las visitas no lo ven ni les pesa.
import { letreroTele } from './letrero-tele.js';
import { U } from './materiales.js';
import { mezcla } from './util.js';
import { DE_PIE, haciaTu } from './vuelo-tele.js';

/** Cuánto baja la mirada de la portada, en partes del alto de la pantalla: el letrero acaba así por encima del 5 % que recortan muchas teles. */
const BAJA = 82 / 1080, FRENTE = 0.26;

/** @param {{ e: any, sinEspejo: (...l: any[]) => void, cosas: () => number[][], gorro: () => number }} valle `cosas`: los letreros del camino, que cambian con cada libro; `gorro`: lo que mide «Tú»
 * con lo que hoy lleva en la cabeza */
export function enLaTele({ e, sinEspejo, cosas, gorro }) {
  /** @type {any} */
  let letrero = null, lado = null, frente = FRENTE, si = false;
  return {
    /** A qué altitud va «Tú» con esta compra. @type {number | undefined} */
    meta: undefined,
    /** Cuánto baja la mirada. */
    get baja() { return si ? BAJA : 0; },
    /** Hacia dónde se queda mirando «Tú»: a la plaza o, cuando la cámara viene a verlo, a ella. */
    get frente() { return frente; },
    get letrero() { return letrero; },
    /** Entra o sale; devuelve si cambió. */
    pon(va) {
      if (va === si) return false;
      si = va;
      U.uTele.value = si ? 1 : 0;
      if (si && !letrero) { letrero = letreroTele(); sinEspejo(letrero.grupo); e.add(letrero.grupo); }
      if (!si) letrero.ve(null, true);
      return true;
    },
    /** La cámara de la compra, con «Tú» en ese punto del camino. */
    toma(tu, as) { lado = haciaTu(tu.p, tu.s, as, cosas(), gorro()); return lado; },
    /** Dónde queda la cifra: `lado`, 1 si «Tú» está a la derecha; `cielo`, si detrás de ella no hay montaña; `libre`, cuánto de la pantalla hay hasta él, de 0 a 1. */
    get donde() { return lado && { lado: lado.lado, cielo: lado.cielo, libre: lado.libre }; },
    /** Los letreros del camino que se guardan mientras tanto. */
    get guarda() { return lado?.guarda ?? []; },
    /** `cerca`, de 0 a 1: cuánto ha llegado la cámara a «Tú». Devuelve si hay que volver a ponerlo. */
    mueve(dt, { deUna, cerca }) {
      letrero?.mueve(dt, deUna);
      const g = cerca && lado ? mezcla(FRENTE, FRENTE + (lado.giro - DE_PIE.giro) * 0.85, cerca) : FRENTE;
      if (g === frente) return false;
      frente = g;
      return true;
    },
  };
}
