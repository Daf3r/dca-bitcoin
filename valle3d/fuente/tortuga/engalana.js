// (837) La tortuga en fiestas. Lo que se pone va en su propio archivo (`fiestas-mar.js`) y se pide con el valle ya pintado, solo el día que hay fiesta (aparte.js). Sale de la fecha, no del turno: dura el día entero. Toma el lugar de ../engalana.js.
import * as T from 'three';
import { hay, trae } from './aparte.js';
import { criaQueLlega } from './cria-llega.js';
import { esElDia } from './cria-rutas.js';
import { porAqui } from './fiesta-que-llega.js';
import { U } from './materiales.js';
import { saludo } from './saludo.js';
import { paso } from './util.js';

const PIEZAS = 'fiestas-mar';
porAqui({ hay, trae });
/** Lo que tarda en ponerse una fiesta, en segundos. La meta se toma su tiempo: las placas se encienden una por una y después el arrecife. */
const TARDA = (cual) => (cual === 'meta' ? 14 : 4.4);

/**
 * `pon({ de, meta, hoy, turno }, deUna)`: la fiesta del día y si se cruzó una meta; `mueve(dt, doce, tu)`, lo que va entrando o saliendo, con los segundos que van desde las doce y por dónde va «Tú», para hacerle sitio;
 * `baja()`, las piezas, si hoy hacen falta. Mientras no llegan, o si no llegan, la montaña queda sin adorno, y se intenta otra vez en el siguiente cambio de hora.
 * `compila` prepara unas piezas sin detener la pantalla; `calma()`, si hay que saltarse las animaciones; `vive()`, si el valle sigue ahí.
 */
export function engalana({ compila = async () => {}, calma = () => false, vive = () => true, pide = () => {} } = {}) {
  const G = new T.Group(), puestas = new Map(), nina = criaQueLlega({ hay, trae, compila, vive, pide });
  G.add(nina.grupo);
  let taller = hay(PIEZAS), vienen = false, directa = false, tocan = [], dia = '', calla = 0;
  /** El nombre con que se guarda: septiembre cambia cada día, porque cada día llega una lancha. */
  const llave = (q) => (q === 'patria' ? `patria ${dia}` : q);
  const suelta = (k, g) => { g.traverse((o) => { o.geometry?.dispose(); o.material?.uniforms?.uDib?.value.dispose(); o.material?.dispose(); }); G.remove(g); puestas.delete(k); if (k === 'meta') U.uGala.value = 0; };
  /** Cuelga lo de hoy y descuelga lo que ya no toca. */
  const acomoda = (deUna) => {
    const van = new Set(tocan.map(llave));
    for (const [k, g] of puestas) if (!van.has(k)) { g.va = 0; if (deUna) suelta(k, g); }
    if (!taller) return;
    for (const q of tocan) {
      const k = llave(q);
      let g = puestas.get(k);
      if (!g) {
        g = taller.arma(q, dia);
        g.tarda = TARDA(q);
        puestas.set(k, g);
        G.add(g);
        g.pasa(0);
        // Mientras la tarjeta gráfica las prepara no se ven: así el primer cuadro no se detiene.
        if (!deUna) { g.visible = false; g.espera = true; compila(g.children).then(() => { if (puestas.get(k) !== g) return; g.visible = true; g.espera = false; pide(); }); }
      }
      g.va = 1;
      if (deUna) { g.visible = true; g.espera = false; g.pasa(1); }
    }
  };
  return {
    grupo: G,
    pon({ de = '', meta = false, hoy = '', turno = '' }, deUna) {
      const nuevo = hoy.endsWith('01-01') || (hoy.endsWith('12-31') && `${turno}`.startsWith('f31')) || (!hoy && turno === 'f31-doce');
      dia = hoy; esElDia(hoy);
      tocan = [de, nuevo && 'nuevo', meta && 'meta'].filter(Boolean); // si una meta cae en una fiesta, se suman
      if (deUna) calla = de === 'calla' ? 1 : 0;
      directa = deUna;
      acomoda(deUna);
    },
    mueve(dt, doce = -600, tu = null) {
      const hasta = (x, y, d) => x + Math.sign(y - x) * Math.min(d, Math.abs(y - x));
      calla = hasta(calla, tocan.includes('calla') ? 1 : 0, dt / 4);
      U.uCalla.value = paso(0, 1, calla);
      nina.mueve(U.uReloj.value, doce, tu);
      if (!puestas.size) return;
      const s = U.uReloj.value, ala = saludo(s, Math.max(U.uDuerme.value, U.uCalla.value));
      for (const [k, g] of puestas) {
        if (tu) g.cede(tu);
        g.mueve(s, doce, ala);
        if (!g.espera && (g.entra.value !== g.va || !g.va)) { g.pasa(hasta(g.entra.value, g.va, dt / g.tarda)); if (!g.entra.value && !g.va) suelta(k, g); }
      }
    },
    /** Tocaron una tortuga: contesta, y su nombre sale en el letrero. `cerca(p, r)`: si el dedo cae a menos de `r` metros de ese punto. */
    toca: (cerca) => nina.toca(cerca, U.uReloj.value),
    /** Dónde tiene la cabeza la de ese nombre, para ponerle ahí su letrero. */
    cabeza: (nombre) => nina.cabeza(nombre),
    // La foto espera el taller sin cambiar la fiesta de la escena mientras llega.
    prepara() {
      if (!taller) return trae(PIEZAS).then((m) => { if (vive()) taller = m; });
    },
    baja() {
      nina.baja();
      if (taller || vienen || !tocan.length) return;
      vienen = true;
      trae(PIEZAS).then((m) => { taller = m; if (vive()) { acomoda(directa || calma()); pide(); } }).catch(() => {}).finally(() => { vienen = false; });
    },
  };
}
