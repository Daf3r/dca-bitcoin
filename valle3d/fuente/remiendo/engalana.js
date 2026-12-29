// (669) El mundo remendado en fiestas. En cada fiesta cambia el hilo: todas las costuras, el camino y los hilos de las islas toman otra luz, sin sumar un dibujo. Y la figura grande se viste: eso
// son las piezas de fiestas-remiendo.js, que van en su propio archivo y se piden con el valle ya pintado (aparte.js). Sale de la fecha, no del turno: dura el día entero. Toma el lugar de ../engalana.js.
import * as T from 'three';
import { hay, trae } from './aparte.js';
import { U } from './materiales.js';
import { paso, tope } from './util.js';

const PIEZAS = 'fiestas-remiendo';
/** Dos colores que se turnan por el hilo, y cuánto corre por segundo (vueltas enteras por hora, que `uReloj` vuelve a cero en punto). */
const HILOS = {
  navidad: [[1, 0.66, 0.2], [1, 0.16, 0.13], 0], santa: [[0.62, 0.36, 1], [0.86, 0.76, 1], 0], pascua: [[1, 0.93, 0.68], [1, 0.70, 0.82], 0], agosto: [[0.22, 0.88, 0.94], [1, 0.40, 0.66], 0.10],
  patria: [[0.20, 0.46, 1], [0.92, 0.96, 1], 0], difuntos: [[1, 0.50, 0.08], [0.74, 0.36, 1], 0], meta: [[1, 0.76, 0.22], [1, 0.93, 0.62], 0.16], nuevo: [[1, 0.78, 0.26], [1, 0.97, 0.86], 0],
};
HILOS.calla = HILOS.santa;
const VERDE = [0.3, 1, 0.6], NAVIDAD = [1, 0.4, 0.17], ARRIBA = 72, FUERA = 130; // la cumbre del hilo, y lo que ya no alcanza nada
/** En segundos: lo que tardan en juntarse los dos colores y en abrirse los que siguen; lo que tarda el oro de una meta en subir; lo que tarda en colgarse lo de una fiesta. */
const JUNTA = 1.2, ABRE = 1.8, SUBE = 12, TARDA = 3.6;
const pinta = (v, a, b = a, k = 0) => { for (let i = 0; i < 3; i++) v.setComponent(i, a[i] + (b[i] - a[i]) * k); };
const medio = (a, b) => a.map((v, i) => (v + b[i]) / 2), rgb = (v) => [v.x, v.y, v.z];

/** Los dos colores que tocan ahora, y hasta dónde llegan. `cuando`: los segundos desde las doce, si hoy es 31 y si hay que saltarse las animaciones. */
function toca(cual, { doce: s, vispera, calma }) {
  const [a, b] = HILOS[cual], N = HILOS.navidad;
  if (cual !== 'nuevo') return { a, b, y: 999 };
  // La noche del 31 los dos colores de Navidad se juntan en uno y, con cada campanada (fin-de-ano.js: una cada tres segundos), el oro y blanco sube un doceavo de la montaña. El 1 es de oro todo el día.
  if (vispera && (s < -14 || s > 7200)) return { a: N[0], b: N[1], y: 999 };
  if (s < 0 && s >= -14) { const k = calma ? 0 : paso(-14, -2, s), en = (c) => c.map((v, i) => v + (NAVIDAD[i] - v) * k); return { a: en(N[0]), b: en(N[1]), y: 999 }; }
  if (s < 0 || s >= 40 || calma) return { a, b, y: 999 };
  const k = tope(s / 3, 0, 12), n = Math.floor(k);
  return { a, b, y: s < 36 ? ((n + paso(0, 0.5, k - n)) / 12) * (ARRIBA - 6) - 2 : ARRIBA - 8 + (FUERA - ARRIBA + 8) * paso(36, 40, s) };
}
/** El hilo de luz: de qué colores va hoy y cómo pasa de unos a otros. */
function hilo() {
  const A = U.uHiloA.value, B = U.uHiloB.value, C = U.uHiloC.value;
  let va = '', vel = 0, t = 1e9, de = null;
  A.w = B.w = 0; C.w = 999; // (692) los colores son de todo el archivo: un valle que se arma otra vez no hereda la fiesta del anterior
  return {
    pon(cual, deUna) {
      // El 31, `nuevo` empieza con los mismos colores de Navidad, y el jueves santo sigue con los del miércoles: ahí no hay nada que cambiar.
      if (cual !== va) { de = { a: rgb(A), b: rgb(B), w: A.w, junto: A.w > 0.02 ? medio(rgb(A), rgb(B)) : cual === 'meta' ? VERDE : null }; t = (va === 'navidad' && cual === 'nuevo') || (va && HILOS[va] === HILOS[cual]) ? 1e9 : 0; va = cual; }
      if (deUna) t = 1e9;
    },
    mueve(dt, cuando) {
      if (!de) return;
      const listo = JUNTA + ABRE + (va === 'meta' ? SUBE : 0);
      if (cuando.calma) t = 1e9; else if (t < listo) t += dt;
      if (C.w < 999 && va !== 'meta' && !(va === 'nuevo' && t >= listo)) C.w = C.w < FUERA ? C.w + dt * 50 : 999; // lo que quedara a medio subir, acaba de subir
      if (!va) A.w = de.w * (1 - paso(0, JUNTA + ABRE, t)); // se va: vuelve el verde
      else {
        const { a, b, y } = toca(va, cuando), k = paso(0, JUNTA, t);
        if (de.junto && t < JUNTA) { pinta(A, de.w > 0.02 ? de.a : de.junto, de.junto, k); pinta(B, de.w > 0.02 ? de.b : de.junto, de.junto, k); A.w = de.w + (1 - de.w) * k; }
        else {
          const abre = de.junto && va !== 'meta' ? paso(JUNTA, JUNTA + ABRE, t) : 1;
          pinta(A, de.junto ?? a, a, abre); pinta(B, de.junto ?? b, b, abre); A.w = de.junto ? 1 : paso(0, JUNTA + ABRE, t); vel = HILOS[va][2];
          // La meta: el oro sube de la plaza a la cumbre, y por encima queda el color que había.
          if (va === 'meta') { const q = tope((t - JUNTA) / SUBE); C.set(...de.junto, q < 1 ? q * (ARRIBA + 2) - 2 : 999); } else if (va === 'nuevo' && t >= listo) C.set(...NAVIDAD, y);
        }
      }
      B.w = (U.uReloj.value * vel) % 1;
    },
  };
}

/**
 * El mundo remendado en fiestas. `pon({ de, meta, hoy, turno }, deUna)`: la fiesta del día y si se cruzó una meta; `mueve(dt, doce, tu)`, lo que va entrando o saliendo, con los segundos que van desde
 * las doce y por dónde va «Tú», para hacerle sitio; `baja()`, las piezas, si hoy hacen falta. Mientras no llegan, o si no llegan, la montaña queda sin adorno, y se intenta otra vez en el siguiente cambio de hora.
 * `compila` prepara unas piezas sin detener la pantalla; `calma()`, si hay que saltarse las animaciones; `vive()`, si el valle sigue ahí.
 */
export function engalana({ compila = async () => {}, calma = () => false, vive = () => true, pide = () => {} } = {}) {
  const G = new T.Group(), puestas = new Map(), h = hilo();
  let taller = hay(PIEZAS), vienen = false, directa = false, cual = '', calla = 0, vispera = false;
  const suelta = (k, g) => { g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); G.remove(g); puestas.delete(k); };
  /** Cuelga lo de hoy y descuelga lo que ya no toca. */
  const acomoda = (deUna) => {
    for (const [k, g] of puestas) if (k !== cual) { g.va = 0; if (deUna) suelta(k, g); }
    if (!cual || !taller) return;
    let g = puestas.get(cual);
    if (!g) {
      g = taller.arma(cual); puestas.set(cual, g); G.add(g); g.pasa(0);
      if (!deUna) { const k = cual; g.visible = false; g.espera = true; compila(g.children).then(() => { if (puestas.get(k) !== g) return; g.visible = true; g.espera = false; pide(); }); }
    }
    g.va = 1;
    if (deUna) { g.visible = true; g.espera = false; g.pasa(1); }
  };
  return {
    grupo: G,
    pon({ de = '', meta = false, hoy = '', turno = '' }, deUna) {
      cual = de || (meta ? 'meta' : ''); // con una fiesta puesta, la meta solo cambia el hilo
      vispera = hoy.endsWith('12-31');
      h.pon(meta ? 'meta' : hoy.endsWith('01-01') || (vispera && `${turno}`.startsWith('f31')) ? 'nuevo' : de, deUna);
      if (deUna) calla = de === 'calla' ? 1 : 0;
      directa = deUna;
      acomoda(deUna);
    },
    mueve(dt, doce = -600, tu = null) {
      const d = dt / TARDA, hasta = (x, y) => x + Math.sign(y - x) * Math.min(d, Math.abs(y - x));
      h.mueve(dt, { doce, vispera, calma: calma() });
      calla = hasta(calla, cual === 'calla' ? 1 : 0); U.uCalla.value = paso(0, 1, calla);
      for (const [k, g] of puestas) {
        if (tu) g.cede(tu);
        if (!g.espera && (g.entra.value !== g.va || !g.va)) { g.pasa(hasta(g.entra.value, g.va)); if (!g.entra.value && !g.va) suelta(k, g); }
      }
    },
    // La foto espera el taller sin cambiar la fiesta de la escena mientras llega.
    prepara() {
      if (!taller) return trae(PIEZAS).then((m) => { if (vive()) taller = m; });
    },
    baja() {
      if (taller || vienen || !cual) return;
      vienen = true;
      trae(PIEZAS).then((m) => { taller = m; if (vive()) { acomoda(directa || calma()); pide(); } }).catch(() => {}).finally(() => { vienen = false; });
    },
  };
}
