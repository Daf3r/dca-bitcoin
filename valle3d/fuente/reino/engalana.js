// (654) El reino en fiestas: lo que se cuelga en las seis fiestas grandes. Sale de la fecha, no del turno: dura el día entero y no aparece ni se quita a media tarde. Qué fiesta toca lo dice la app
// (dia-3d.js: `galaDelDia`), que lo saca de cielo.js. (721) Aquí va solo cuándo entra y cuándo se va, más la calma de los días santos y la ronda de los libros, que son de la obra; las piezas, en
// fiestas-reino.js, se piden con el valle ya pintado (aparte.js). Mientras no llegan, o si no llegan, las murallas quedan sin adorno, y se intenta otra vez en el siguiente cambio de hora.
import * as T from 'three';
import { hay, trae } from './aparte.js';
import { U } from './materiales.js';
import { paso } from './util.js';

const PIEZAS = 'fiestas-reino';
/** Cuánto tarda en colgarse lo de una fiesta, y en subir los libros, en segundos. */
const TARDA = 2.6;
/**
 * `pon({ de, meta }, deUna)`: la fiesta del día y si se cruzó una meta; `mueve(dt)`, lo que se está colgando o descolgando; `baja()`, las piezas, si hoy hacen falta.
 * `compila` prepara unas piezas sin detener la pantalla; `calma()`, si hay que saltarse las animaciones; `vive()`, si el valle sigue ahí.
 */
export function engalana({ compila = async () => {}, calma = () => false, vive = () => true, pide = () => {} } = {}) {
  const G = new T.Group(), puestas = new Map(), va = { calla: 0, meta: 0 }, hacia = { calla: 0, meta: 0 };
  let taller = hay(PIEZAS), vienen = false, directa = false, piden = [], q = {};
  const suelta = (k, g) => { g.traverse((h) => { h.geometry?.dispose(); h.material?.dispose(); }); G.remove(g); puestas.delete(k); };
  const anima = () => { U.uCalla.value = paso(0, 1, va.calla); U.uGala.value = paso(0, 1, va.meta); };
  /** Cuelga lo de hoy y descuelga lo que ya no toca. */
  const acomoda = (deUna) => {
    for (const [k, g] of puestas) if (!piden.some(([p]) => p === k)) { g.va = 0; if (deUna) suelta(k, g); }
    if (taller) for (const [k, c] of piden) {
      let g = puestas.get(k);
      if (!g) {
        g = taller.arma(c, q); puestas.set(k, g); G.add(g); g.pasa(0);
        if (!deUna) { const suyo = g; suyo.visible = false; suyo.espera = true; compila(suyo.children).then(() => { if (puestas.get(k) !== suyo) return; suyo.visible = true; suyo.espera = false; pide(); }); }
      }
      g.va = 1;
      if (deUna) { g.visible = true; g.espera = false; g.pasa(1); }
    }
  };
  return {
    grupo: G,
    pon({ de = '', meta = false }, deUna) {
      const cual = de === 'calla' || de === 'pascua' ? 'santa' : de;
      piden = [[cual && `${de}|${meta}`, cual], [meta && `meta|${cual}`, 'meta']].filter(([k]) => k); q = { de: cual, calla: de === 'calla', pascua: de === 'pascua' };
      Object.assign(hacia, { calla: q.calla ? 1 : 0, meta: meta ? 1 : 0 });
      directa = deUna;
      acomoda(deUna);
      if (deUna) { Object.assign(va, hacia); anima(); }
    },
    mueve(dt) {
      const d = dt / TARDA, hasta = (x, y) => x + Math.sign(y - x) * Math.min(d, Math.abs(y - x));
      if (va.calla !== hacia.calla || va.meta !== hacia.meta) { for (const k of ['calla', 'meta']) va[k] = hasta(va[k], hacia[k]); anima(); }
      for (const [k, g] of puestas) if (!g.espera && g.entra.value !== g.va) { g.pasa(hasta(g.entra.value, g.va)); if (!g.entra.value) suelta(k, g); }
    },
    // La foto espera el taller sin cambiar la fiesta de la escena mientras llega.
    prepara() {
      if (!taller) return trae(PIEZAS).then((m) => { if (vive()) taller = m; });
    },
    baja() {
      if (taller || vienen || !piden.length) return;
      vienen = true;
      trae(PIEZAS).then((m) => { taller = m; if (vive()) { acomoda(directa || calma()); pide(); } }).catch(() => {}).finally(() => { vienen = false; });
    },
  };
}
