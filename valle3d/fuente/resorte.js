// (563) De una pestaña a otra la cámara no hace un vuelo con principio y fin: va como si un resorte tirara de ella hacia su lugar. Arranca y frena
// suave, y si se cambia de pestaña a medio camino, dobla hacia la nueva con la velocidad que ya lleva, sin pararse ni dar un salto.
import * as T from 'three';

/** Cuánto tira (por segundo): a medio segundo lleva tres cuartos del camino, y al segundo ya se da por llegada. `ARRANCA`: lo que tarda en agarrar impulso. */
const TIRA = 5.8, ARRANCA = 17;
const { atan, atan2, cos, exp, hypot, log, max, min, PI, sin, tan } = Math;
const cerca = (a) => atan2(sin(a), cos(a));

/** Una toma, en números: dónde está, hacia dónde mira, a cuántos metros y con qué lente. */
function cifras({ p, o, fov, aire = 0 }) {
  const x = o.x - p.x, y = o.y - p.y, z = o.z - p.z;
  return [p.x, p.y, p.z, atan2(x, z), atan2(y, hypot(x, z)), log(hypot(x, y, z)), log(tan((fov * PI) / 360)), aire];
}
function toma([x, y, z, g, c, l, f, aire]) {
  const p = new T.Vector3(x, y, z), d = exp(l);
  return { p, o: new T.Vector3(sin(g) * cos(c), sin(c), cos(g) * cos(c)).multiplyScalar(d).add(p), fov: (atan(exp(f)) * 360) / PI, aire };
}

export function resorte() {
  let x = null, v = null, meta = null, w = TIRA;
  return {
    /** Si está llevando la cámara. */
    get va() { return x !== null; },
    /** Empieza desde `pose`, o sigue con lo que llevaba. `calma`: cuántas veces más despacio. */
    empieza(pose, calma = 1) {
      w = TIRA / calma;
      if (x) return;
      x = cifras(pose);
      v = x.map(() => 0);
      meta = [...x];
    },
    deja() { x = v = meta = null; },
    /** La toma de `dt` segundos después, camino de `hacia`. Al llegar suelta la cámara. */
    da(dt, hacia) {
      const b = cifras(hacia), e = exp(-w * dt), sigue = 1 - exp(-ARRANCA * dt);
      b[3] = x[3] + cerca(b[3] - x[3]);
      meta[3] = x[3] + cerca(meta[3] - x[3]);
      let falta = 0;
      for (let i = 0; i < x.length; i++) {
        meta[i] += (b[i] - meta[i]) * sigue;
        // Resorte sin rebote, resuelto entero: a cualquier número de cuadros por segundo hace el mismo camino.
        const a = x[i] - meta[i], k = v[i] + w * a;
        x[i] = meta[i] + (a + k * dt) * e;
        v[i] = (k - w * (a + k * dt)) * e;
        // En metros los tres primeros; los ángulos y la lente pesan como lo que mueven a esa distancia.
        falta = max(falta, (Math.abs(b[i] - x[i]) + Math.abs(v[i]) * 0.1) * (i < 3 ? 1 : i < 7 ? min(60, exp(x[5])) : 0));
      }
      if (falta < 0.06) { this.deja(); return hacia; }
      return toma(x);
    },
  };
}
