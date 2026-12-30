// (506) La calidad se ajusta sola: mira a cuántos cuadros por segundo va el aparato y baja o sube el detalle. Solo cuenta números, para poder probarlo sin navegador
// (tests/calidad_sola.mjs); lo que cambia en cada nivel lo aplica montar.js.

/** De todo a lo justo: [resolución, cada cuántos cuadros se rehacen el espejo y las sombras, cuánto más se simplifica lo lejano, cuánto se nota la textura de cada material (869)]. */
export const NIVELES = { pc: [[1, 2, 1, 1], [0.85, 3, 1.5, 1], [0.7, 4, 2.2, 0], [0.55, 6, 3, 0]], telefono: [[1, 4, 1, 1], [0.85, 5, 1.5, 0], [0.7, 6, 2.2, 0], [0.55, 8, 3, 0]] };

/** Lo que espera para volver a subir, en segundos: si al subir se ahoga, la próxima vez espera el triple. */
const ESPERA = 30, ESPERA_MAX = 900;

/**
 * @param {{ nivel?: number, ligero?: boolean, ultimo?: number }} op el nivel con que empieza (el que le fue bien la última vez) y si es un teléfono, que va a treinta
 */
export function ajuste({ nivel = 0, ligero = false, ultimo = 3 } = {}) {
  const MINIMO = ligero ? 26 : 42, SOBRA = ligero ? 28.5 : 48, AGUANTA = ligero ? 2 : 3;
  let n = Math.min(ultimo, Math.max(0, Math.round(nivel) || 0)), malos = 0, bien = 0, espera = ESPERA, prueba = 0, de = null, enVano = false;
  const pasa = (a) => { n = a; malos = bien = 0; return n; };
  return {
    get nivel() { return n; },
    /** Si bajar no sirvió de nada: el freno no es el dibujo (un ahorro de batería que lo deja todo a treinta, por ejemplo). */
    get enVano() { return enVano; },
    /**
     * Lo que se midió en un rato. Devuelve el nivel nuevo, o `null` si se queda como está.
     * @param {number} fps @param {number} segundos lo que duró ese rato
     */
    mide(fps, segundos) {
      if (fps >= MINIMO) {
        malos = 0;
        de = null;
        prueba = Math.max(0, prueba - segundos);
        if (!prueba && !n) espera = ESPERA;
        bien = fps >= SOBRA ? bien + segundos : 0;
        if (enVano) { if (bien > ESPERA) enVano = false; return null; } // se acabó el freno: otra vez a mirar
        if (!n || bien < espera) return null;
        prueba = 20;
        return pasa(n - 1);
      }
      bien = 0;
      if (enVano || ++malos < AGUANTA) return null;
      if (prueba) { // acababa de subir y no pudo
        prueba = 0;
        espera = Math.min(ESPERA_MAX, espera * 3);
        return n < ultimo ? pasa(n + 1) : null;
      }
      de ??= { n, fps };
      if (n < ultimo) return pasa(n + 1);
      malos = 0;
      if (de.n === n || fps > de.fps * 1.15) return null;
      enVano = true;
      const vuelve = de.n;
      de = null;
      return pasa(vuelve);
    },
  };
}
