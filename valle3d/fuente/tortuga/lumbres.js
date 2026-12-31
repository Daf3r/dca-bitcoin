// (830) Los valores que la montaña tortuga suma a los que comparten los sombreadores (materiales.js: `U`). Toma el lugar de ../lumbres.js.
import * as T from 'three';

export const DECLARA = '', LUMBRES = '';
/** `uLlega`: cuánto se abrió cada campamento (x, la casa caracola; y, la almeja; z, la cumbre), de 0 a 1. `uDuerme`: cuánto duerme ella, de 0 a 1 (respira.js). `uCara`: a dónde mira (x, y), cuánto cierra los ojos (z) y la boca (w); `uGiro`: cuánto levanta la cabeza y cuánto la gira (cara-viva.js). */
export const PROPIOS = { uLlega: { value: new T.Vector3(1, 1, 1) }, uDuerme: { value: 0 }, uCara: { value: new T.Vector4() }, uGiro: { value: new T.Vector2() } };
